import { type NextRequest, NextResponse } from "next/server";
import { parseAiGatewayConfig } from "./app/ai-gateway-config";
import { parseAiKeyRestriction } from "./app/ai-key-restriction-config";
import { DISABLED_INTEGRATIONS_ENV, parseDisabledIntegrations } from "./app/integration-switches";
import { readCspHostSettings, type CspHostGroup } from "./app/csp-host-settings";

// Per-request nonce-based Content-Security-Policy.
//
// Why this lives in proxy.ts (not next.config.ts):
//   The nonce must be unique per request; next.config.ts `headers()` only
//   supports static values. Next.js 16 reads the CSP from the incoming
//   request header, extracts `nonce-{value}` from script-src, and attaches
//   that nonce to all framework scripts, page bundles, and SSR-injected
//   <style> blocks (including next/font and Tailwind). See
//   node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md.
//
// Directive notes:
//   script-src       'nonce-X' 'strict-dynamic' — no 'unsafe-inline'.
//                    'strict-dynamic' lets nonce-trusted scripts load
//                    additional bundles without each one carrying a nonce.
//   style-src-elem   covers <link rel="stylesheet"> and <style> blocks.
//                    Nonce-protected so injected <style> tags (next/font,
//                    SSR critical CSS) are trusted, arbitrary ones are not.
//   style-src-attr   'unsafe-inline' — the only remaining unsafe-inline.
//                    Required because React renders style={{...}} props as
//                    style="..." HTML attributes (Gantt/table use dynamic
//                    px math). Low risk because every untrusted-HTML sink
//                    SANITIZES — not because no sink exists. ★★ This said
//                    "no dangerouslySetInnerHTML anywhere" until 2026-08-09
//                    and `docs/security/threat-model.md` cited that wording
//                    as its mitigation. There are EIGHT real JSX sinks, not
//                    the six this comment used to claim, plus three
//                    document.write calls — eleven untrusted-HTML sinks in
//                    all. Enumerate them; never trust the count written here:
//                      grep -rn "dangerouslySetInnerHTML={" src --include=*.tsx
//                      grep -rnE "document\.write\(" src
//                    (each filtered through `grep -v "\.test\."`). The eight:
//                    rich-text-view, comm-send-preview-modal and
//                    meeting-report-panel wrap the value in sanitizeRichHtml
//                    at the sink; document-block-notices and document-editor
//                    wrap theirs in sanitizeDocumentHtml; document-preview
//                    and documents-history-modal render doc-render-html
//                    output; layout injects an app-authored constant. Every
//                    one sanitizes, so the risk argument above stands — only
//                    the enumeration was wrong.
//                    ★★★ THE OLD `={{` FILTER IS WHAT HID TWO OF THEM, and
//                    it was cited as the authority for a list that NAMED
//                    both: document-preview and documents-history-modal
//                    memoize a `{ __html }` object for referential identity
//                    and pass it as `={bodyHtml}` / `={previewHtml}`, which
//                    `={{` cannot match. Match on `={` instead.
//                    ★★ ESCAPE THE DOT in the document.write sweep. A plain
//                    "document.write" lets the dot match a space and returns
//                    19 rows against the real 3 (document-download twice,
//                    export once).
//                    ★ Do NOT quote a number for the unfiltered grep: most of
//                    its rows are prose and several are THIS comment, so it
//                    grows every time someone restates it. A
//                    security note that overstates the mitigation is the
//                    kind that stops a reviewer checking the real one.
//   connect-src      api.anthropic.com — chat panel calls Anthropic from
//                    the browser, ONLY in direct mode. It is dropped when the
//                    ai switch is off or the gateway setting is invalid, and in
//                    gateway mode the browser calls same-origin /api/ai/*
//                    ('self'), so the gateway host never appears here. Read
//                    per request from the environment. Jira goes through /api/jira/* (self).
//                    *.turso.io — the Turso storage backend and snapshot
//                    store call the libSQL HTTP /v2/pipeline API directly
//                    from the browser. http://localhost|127.0.0.1 cover a
//                    local/self-hosted tursodb (see turso-config.ts
//                    toHttpUrl, which allows loopback over plaintext http).
//                    graph.microsoft.com — SharePoint backend + Outlook
//                    calendar/contacts. login.microsoftonline.com — MSAL
//                    PKCE token exchange (acquireTokenSilent).
//                    *.sharepoint.com + *.files.1drv.com — the SharePoint
//                    backend's load reads the item metadata from Graph, then
//                    fetches the file bytes from `@microsoft.graph.downloadUrl`,
//                    a pre-authenticated URL on one of these hosts (no Graph
//                    token is sent to it). Blocked without them in a real
//                    browser; unit tests never apply the CSP.
//                    §800: AIPM_CSP_TURSO_HOSTS replaces *.turso.io and the two
//                    loopback wildcards (group "turso"), AIPM_CSP_SHAREPOINT_HOSTS
//                    the SharePoint and OneDrive ones (group "sharepoint"), with
//                    exactly the hosts they name (`csp-host-settings.ts`). Unset
//                    or invalid, the wildcards stay. Read per request.
//   frame-src        login.microsoftonline.com — MSAL acquireTokenSilent
//                    renews tokens in a hidden iframe pointed at the login
//                    host. (Sign-in/out + interactive consent use popups,
//                    which are window.open and not governed by frame-src.)
//   font-src 'self'  next/font/google self-hosts at build time.
//   'unsafe-eval'    dev only — React DevTools / error reconstruction.

const IS_DEV = process.env.NODE_ENV !== "production";

/** "ai-direct" = present only when the browser may call Anthropic directly. */
export type CspHostCondition = "always" | "ai-direct";
export interface CspHost {
  source: string;
  when: CspHostCondition;
  /** §800: the wildcard family this source belongs to; a deployment that names its hosts for the group gets those
   *  hosts in place of every source of the group. */
  group?: CspHostGroup;
}

/** connect-src sources after 'self', in header order. */
export const CSP_CONNECT_HOSTS: readonly CspHost[] = [
  { source: "https://api.anthropic.com", when: "ai-direct" },
  { source: "https://*.turso.io", when: "always", group: "turso" },
  { source: "https://graph.microsoft.com", when: "always" },
  { source: "https://*.sharepoint.com", when: "always", group: "sharepoint" },
  { source: "https://*.files.1drv.com", when: "always", group: "sharepoint" },
  { source: "https://login.microsoftonline.com", when: "always" },
  { source: "http://localhost:*", when: "always", group: "turso" },
  { source: "http://127.0.0.1:*", when: "always", group: "turso" },
];

/** frame-src sources, in header order. */
export const CSP_FRAME_HOSTS: readonly CspHost[] = [
  { source: "https://login.microsoftonline.com", when: "always" },
];

type NamedHosts = Readonly<Record<CspHostGroup, readonly string[] | null>>;
const NO_NAMED_HOSTS: NamedHosts = { turso: null, sharepoint: null };

/** The sources, in header order. A group the deployment names hosts for is replaced by those hosts, placed where
 *  the group's first source stood; every other source of that group is left out. */
function hostSources(hosts: readonly CspHost[], allowAnthropic: boolean, named: NamedHosts = NO_NAMED_HOSTS): string {
  const out: string[] = [];
  const placed = new Set<CspHostGroup>();
  for (const h of hosts) {
    if (h.when !== "always" && !allowAnthropic) continue;
    const list = h.group === undefined ? null : named[h.group];
    if (h.group === undefined || list === null) {
      out.push(h.source);
    } else if (!placed.has(h.group)) {
      placed.add(h.group);
      out.push(...list);
    }
  }
  return out.join(" ");
}

function buildCsp(nonce: string, allowAnthropic: boolean, named: NamedHosts): string {
  const scriptExtras = IS_DEV ? " 'unsafe-eval'" : "";
  // Dev: omit the nonce from style-src-elem so 'unsafe-inline' actually works.
  // When a nonce is present the browser ignores 'unsafe-inline' (CSP Level 2),
  // which blocks Next.js HMR and next/dynamic CSS injections in the dev server.
  // Prod keeps strict nonce-only; scripts are still nonce-gated in both modes.
  const styleElem = IS_DEV
    ? "style-src-elem 'self' 'unsafe-inline'"
    : `style-src-elem 'self' 'nonce-${nonce}'`;
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${scriptExtras}`,
    // Service worker (/sw.js, PWA installability). Explicit so it is not subject
    // to script-src's 'strict-dynamic' (which ignores 'self' for script loads).
    "worker-src 'self'",
    styleElem,
    "style-src-attr 'unsafe-inline'",
    // ★★ blob: is LOAD-BEARING, not tidy-away-able. Document asset images are
    // rendered from object URLs — `document-asset-images.ts` attachAssetImages
    // mints URL.createObjectURL(blob) and assigns it to img.src — and CSP
    // 'self' does NOT match a blob: URL. Without this every document image is
    // blocked ("Loading the image 'blob:http://…' violates … img-src"), in dev
    // and prod alike (IS_DEV branches only script/style, never img-src).
    // jsdom enforces no CSP, so the unit suite is structurally blind here. The
    // real guard is e2e/documents-images.spec.ts, which renders a seeded image
    // and asserts naturalWidth > 0 — presence and a set src BOTH pass under the
    // bug, so only a decode check can see it.
    // ★ object-src 'none' below remains the guard against the usual blob:
    // escalation (a blob: <object>/<embed> executing as a document); img-src
    // can only ever decode an image.
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${hostSources(CSP_CONNECT_HOSTS, allowAnthropic, named)}`,
    `frame-src ${hostSources(CSP_FRAME_HOSTS, allowAnthropic)}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

export function proxy(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const allowAnthropic =
    parseAiGatewayConfig(process.env).kind === "direct" &&
    parseAiKeyRestriction(process.env).kind === "none" &&
    !parseDisabledIntegrations(process.env[DISABLED_INTEGRATIONS_ENV]).includes("ai");
  const csp = buildCsp(nonce, allowAnthropic, readCspHostSettings(process.env));

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

// Skip static assets, image optimization, API routes, the favicon, and
// router prefetches — none of them render HTML, so they don't need a CSP
// and re-running this for every prefetch wastes work.
// `/api` must stay excluded: Next buffers the body of every request the proxy
// matches, up to its proxyClientMaxBodySize setting (10 MB by default), and passes on only
// that much. The AI relay (`api/ai/_relay.ts`) accepts bodies up to its own
// 32 MB cap, which relies on its route receiving the body unbuffered.
// `proxy.test.ts` pins that the API routes are not matched.
export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      // Only Next.js itself sends this header, for parts of pages. A page the BROWSER loads in advance (`Purpose:
      // prefetch`) is a whole document it may show later, so it needs the policy like any other.
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
