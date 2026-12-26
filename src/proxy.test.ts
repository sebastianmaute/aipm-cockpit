import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { CSP_CONNECT_HOSTS, CSP_FRAME_HOSTS, config, proxy } from "./proxy";

function cspFor(url = "http://localhost:3000/"): string {
  const res = proxy(new NextRequest(new Request(url)));
  return res.headers.get("Content-Security-Policy") ?? "";
}

/** ★ `IS_DEV` is read ONCE at module scope, so flipping the branch needs a
 *  fresh module instance — a plain `vi.stubEnv` after import changes nothing. */
async function cspForNodeEnv(nodeEnv: string): Promise<string> {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", nodeEnv);
  const mod = await import("./proxy");
  const res = mod.proxy(new NextRequest(new Request("http://localhost:3000/")));
  return res.headers.get("Content-Security-Policy") ?? "";
}

/** Extract a single directive's value from a CSP string. */
function directive(csp: string, name: string): string {
  const part = csp.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${name} `));
  return part ?? "";
}

describe("proxy CSP — connect-src", () => {
  it("allowlists the Turso libSQL host so the browser can reach the backend", () => {
    // Regression: connect-src once only allowed 'self' + Anthropic, which
    // blocked every Turso fetch with a TypeError that surfaced as
    // "storage-unreachable". The Turso backend AND snapshot store both POST to
    // https://<db>-<org>.aws-<region>.turso.io/v2/pipeline from the browser.
    const connect = directive(cspFor(), "connect-src");
    expect(connect).toContain("https://*.turso.io");
  });

  it("allows a local/self-hosted tursodb over loopback http", () => {
    const connect = directive(cspFor(), "connect-src");
    expect(connect).toContain("http://localhost:*");
    expect(connect).toContain("http://127.0.0.1:*");
  });

  it("keeps the existing self + Anthropic sources", () => {
    const connect = directive(cspFor(), "connect-src");
    expect(connect).toContain("'self'");
    expect(connect).toContain("https://api.anthropic.com");
  });

  it("allowlists Microsoft Graph + login for the M365 integrations", () => {
    // SharePoint backend + Outlook calendar/contacts call graph.microsoft.com;
    // MSAL's PKCE token exchange calls login.microsoftonline.com. Both are
    // browser fetches and were blocked by the original connect-src.
    const connect = directive(cspFor(), "connect-src");
    expect(connect).toContain("https://graph.microsoft.com");
    expect(connect).toContain("https://login.microsoftonline.com");
  });
});

describe("proxy CSP — SharePoint download hosts (§4)", () => {
  it("allowlists the hosts of the pre-authenticated @microsoft.graph.downloadUrl", () => {
    // The SharePoint backend's load asks Graph for the item metadata, then GETs the file bytes from
    // `@microsoft.graph.downloadUrl` — a pre-authenticated URL on a SharePoint host (or, on OneDrive,
    // files.1drv.com). Without these two sources every SharePoint load is blocked in a real browser;
    // unit tests and MSW never apply the CSP, so only this pin can see it.
    const connect = directive(cspFor(), "connect-src");
    expect(connect).toContain("https://*.sharepoint.com");
    expect(connect).toContain("https://*.files.1drv.com");
  });

  it("adds them to connect-src ONLY", () => {
    const csp = cspFor();
    for (const name of ["default-src", "script-src", "img-src", "frame-src", "font-src"]) {
      const value = directive(csp, name) ?? "";
      expect(value).not.toContain("sharepoint.com");
      expect(value).not.toContain("1drv.com");
    }
  });
});

describe("proxy CSP — worker-src", () => {
  it("allows the PWA service worker (/sw.js) via an explicit worker-src 'self'", () => {
    // script-src uses 'strict-dynamic', which makes browsers ignore 'self' for
    // script loads — so the SW needs its own worker-src or registration is blocked.
    const worker = directive(cspFor(), "worker-src");
    expect(worker).toContain("'self'");
  });
});

describe("proxy CSP — img-src", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("allows blob: so document asset images can render from object URLs", () => {
    // Regression: img-src was "'self' data:" and `attachAssetImages` assigns a
    // URL.createObjectURL(blob) to img.src. 'self' does NOT match blob:, so
    // Chromium blocked EVERY document image with
    // "Loading the image 'blob:http://…' violates … img-src 'self' data:".
    const img = directive(cspFor(), "img-src");
    expect(img).toContain("blob:");
  });

  it("allows blob: in the production branch too, not just dev", async () => {
    // IS_DEV branches only script-src and style-src-elem — img-src is shared.
    // Assert the branch actually FLIPPED first, or this test is vacuous: a
    // failed env stub would silently re-measure the dev build.
    const prodCsp = await cspForNodeEnv("production");
    expect(directive(prodCsp, "style-src-elem")).toContain("'nonce-");
    expect(directive(prodCsp, "style-src-elem")).not.toContain("'unsafe-inline'");
    expect(directive(prodCsp, "img-src")).toContain("blob:");

    const devCsp = await cspForNodeEnv("development");
    expect(directive(devCsp, "style-src-elem")).toContain("'unsafe-inline'");
    expect(directive(devCsp, "img-src")).toContain("blob:");
  });

  it("keeps img-src otherwise tight — no wildcard, no remote hosts", () => {
    const img = directive(cspFor(), "img-src");
    expect(img).toBe("img-src 'self' data: blob:");
  });

  it("keeps object-src 'none' — the guard against blob: escalation", () => {
    expect(directive(cspFor(), "object-src")).toContain("'none'");
  });
});

describe("proxy CSP — frame-src", () => {
  it("allows the MSAL silent-token-renewal iframe to load the login host", () => {
    // acquireTokenSilent renews tokens via a hidden iframe pointed at
    // login.microsoftonline.com — frame-src 'none' blocked it.
    const frame = directive(cspFor(), "frame-src");
    expect(frame).toContain("https://login.microsoftonline.com");
    expect(frame).not.toContain("'none'");
  });
});

describe("proxy CSP — follows the AI deployment", () => {
  const ANTHROPIC = " https://api.anthropic.com";
  afterEach(() => vi.unstubAllEnvs());

  it("direct mode keeps api.anthropic.com", () => {
    expect(directive(cspFor(), "connect-src")).toContain("https://api.anthropic.com");
  });

  it("drops api.anthropic.com when the ai switch is off, and nothing else changes", () => {
    const direct = cspFor();
    vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", "ai");
    const off = cspFor();
    expect(off).not.toContain("api.anthropic.com");
    expect(off.replace(/nonce-[^']+/g, "N")).toBe(direct.replace(ANTHROPIC, "").replace(/nonce-[^']+/g, "N"));
  });

  it("drops it in gateway mode without ever naming the gateway host", () => {
    const direct = cspFor();
    vi.stubEnv("AIPM_AI_GATEWAY_URL", "https://gateway.example.net/v1/acct/gw/anthropic");
    vi.stubEnv("AIPM_AI_GATEWAY_TOKEN", "secret-token");
    const gw = cspFor();
    expect(gw).not.toContain("api.anthropic.com");
    expect(gw).not.toContain("gateway.example.net");
    expect(gw).not.toContain("secret-token");
    expect(gw.replace(/nonce-[^']+/g, "N")).toBe(direct.replace(ANTHROPIC, "").replace(/nonce-[^']+/g, "N"));
  });

  it("drops it for an invalid gateway setting (fails closed)", () => {
    vi.stubEnv("AIPM_AI_GATEWAY_URL", "http://not-https.example.net");
    expect(cspFor()).not.toContain("api.anthropic.com");
    vi.unstubAllEnvs();
    vi.stubEnv("AIPM_AI_GATEWAY_TOKEN", "orphan");
    expect(cspFor()).not.toContain("api.anthropic.com");
    vi.unstubAllEnvs();
    vi.stubEnv("AIPM_AI_GATEWAY_URL", "https://gateway.example.net/v1/acct/gw/anthropic");
    vi.stubEnv("AIPM_AI_GATEWAY_TOKEN", "two words");
    expect(cspFor()).not.toContain("api.anthropic.com");
  });
});

describe("proxy CSP — follows the key restriction", () => {
  const ORG = "11111111-2222-3333-4444-555555555555";
  afterEach(() => vi.unstubAllEnvs());

  it("drops api.anthropic.com on the relay route, without naming the ids", () => {
    vi.stubEnv("AIPM_AI_ORGANIZATION_ID", ORG);
    const csp = cspFor();
    expect(csp).not.toContain("api.anthropic.com");
    expect(csp).not.toContain(ORG);
  });

  it("drops it for a gateway with a restriction", () => {
    vi.stubEnv("AIPM_AI_GATEWAY_URL", "https://gateway.example.net/v1/acct/gw/anthropic");
    vi.stubEnv("AIPM_AI_ORGANIZATION_ID", ORG);
    expect(cspFor()).not.toContain("api.anthropic.com");
  });

  it("drops it for an invalid restriction (fails closed)", () => {
    vi.stubEnv("AIPM_AI_ORGANIZATION_ID", "nope");
    expect(cspFor()).not.toContain("api.anthropic.com");
    vi.unstubAllEnvs();
    vi.stubEnv("AIPM_AI_WORKSPACE_IDS", ORG);
    expect(cspFor()).not.toContain("api.anthropic.com");
  });

  it("drops it for a misspelled setting name (fails closed), without naming the value", () => {
    vi.stubEnv("AIPM_AI_ORGANISATION_ID", ORG);
    const csp = cspFor();
    expect(csp).not.toContain("api.anthropic.com");
    expect(csp).not.toContain(ORG);
  });

  it("keeps it when no restriction is set and AI is not off", () => {
    vi.stubEnv("AIPM_AI_ORGANIZATION_ID", "");
    vi.stubEnv("AIPM_AI_WORKSPACE_IDS", "");
    expect(directive(cspFor(), "connect-src")).toContain("https://api.anthropic.com");
  });
});

describe("proxy CSP — host constants", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const COMMON_TAIL =
    "https://*.turso.io https://graph.microsoft.com https://*.sharepoint.com https://*.files.1drv.com https://login.microsoftonline.com http://localhost:* http://127.0.0.1:*";
  const STATIC_TAIL = [
    "font-src 'self'",
    "__CONNECT__",
    "frame-src https://login.microsoftonline.com",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  function expected(dev: boolean, ai: boolean): string {
    const connect = `connect-src 'self'${ai ? " https://api.anthropic.com" : ""} ${COMMON_TAIL}`;
    return [
      "default-src 'self'",
      `script-src 'self' 'nonce-N' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
      "worker-src 'self'",
      dev ? "style-src-elem 'self' 'unsafe-inline'" : "style-src-elem 'self' 'nonce-N'",
      "style-src-attr 'unsafe-inline'",
      "img-src 'self' data: blob:",
      ...STATIC_TAIL.map((d) => (d === "__CONNECT__" ? connect : d)),
    ].join("; ");
  }

  it.each([
    ["production", false, true],
    ["production", false, false],
    ["development", true, true],
    ["development", true, false],
  ] as const)("buildCsp header is byte-identical to the pre-refactor policy (%s, ai=%s)", async (nodeEnv, dev, ai) => {
    if (!ai) vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", "ai");
    const csp = await cspForNodeEnv(nodeEnv);
    expect(csp.replace(/nonce-[^']+/g, "nonce-N")).toBe(expected(dev, ai));
  });

  it("CSP_CONNECT_HOSTS lists api.anthropic.com only under ai-direct", () => {
    const anthropic = CSP_CONNECT_HOSTS.filter((h) => /^https:\/\/(?:[\w-]+\.)*anthropic\.com$/.test(h.source));
    expect(anthropic).toEqual([{ source: "https://api.anthropic.com", when: "ai-direct" }]);
    expect(CSP_CONNECT_HOSTS.filter((h) => h.when === "always").length).toBe(CSP_CONNECT_HOSTS.length - 1);
    expect(CSP_FRAME_HOSTS).toEqual([{ source: "https://login.microsoftonline.com", when: "always" }]);
  });

  it("every connect-src host in the header comes from CSP_CONNECT_HOSTS", () => {
    const sources = directive(cspFor(), "connect-src").split(" ").slice(1).filter((x) => x !== "'self'");
    expect(sources).toEqual(CSP_CONNECT_HOSTS.map((h) => h.source));
    vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", "ai");
    const off = directive(cspFor(), "connect-src").split(" ").slice(1).filter((x) => x !== "'self'");
    expect(off).toEqual(CSP_CONNECT_HOSTS.filter((h) => h.when === "always").map((h) => h.source));
  });
});

// §800: a deployment may name its own Turso and SharePoint hosts, and the policy then lists exactly those in place of
// the wildcards. Unset, the wildcards stay; an invalid value keeps them too. Tested on the built header.
describe("proxy CSP — named hosts replace the wildcards (§800)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  const connectSources = () => directive(cspFor(), "connect-src").split(" ").slice(1);

  it("unset: the five wildcards are in connect-src", () => {
    expect(connectSources()).toEqual(expect.arrayContaining([
      "https://*.turso.io", "https://*.sharepoint.com", "https://*.files.1drv.com", "http://localhost:*", "http://127.0.0.1:*",
    ]));
  });

  it("AIPM_CSP_TURSO_HOSTS replaces the Turso and loopback wildcards with the named hosts, in place", () => {
    vi.stubEnv("AIPM_CSP_TURSO_HOSTS", "mydb-myorg.aws-eu-west-1.turso.io, localhost:8080");
    expect(connectSources()).toEqual([
      "'self'",
      "https://api.anthropic.com",
      "https://mydb-myorg.aws-eu-west-1.turso.io",
      "http://localhost:8080",
      "https://graph.microsoft.com",
      "https://*.sharepoint.com",
      "https://*.files.1drv.com",
      "https://login.microsoftonline.com",
    ]);
  });

  it("AIPM_CSP_SHAREPOINT_HOSTS replaces the SharePoint and OneDrive wildcards, leaving the Turso ones", () => {
    vi.stubEnv("AIPM_CSP_SHAREPOINT_HOSTS", "contoso.sharepoint.com,contoso-my.sharepoint.com");
    expect(connectSources()).toEqual([
      "'self'",
      "https://api.anthropic.com",
      "https://*.turso.io",
      "https://graph.microsoft.com",
      "https://contoso.sharepoint.com",
      "https://contoso-my.sharepoint.com",
      "https://login.microsoftonline.com",
      "http://localhost:*",
      "http://127.0.0.1:*",
    ]);
  });

  // The same replacement when the browser may not call Anthropic (AI switched off): the named hosts still take the
  // Turso group's place, and nothing else moves.
  it("with AI switched off, AIPM_CSP_TURSO_HOSTS still replaces the group in place", () => {
    vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", "ai");
    vi.stubEnv("AIPM_CSP_TURSO_HOSTS", "a-org.turso.io");
    expect(connectSources()).toEqual([
      "'self'",
      "https://a-org.turso.io",
      "https://graph.microsoft.com",
      "https://*.sharepoint.com",
      "https://*.files.1drv.com",
      "https://login.microsoftonline.com",
    ]);
  });

  // A local server on IPv6 loopback cannot be named: CSP has no host syntax for an IPv6 literal (see the parser).
  it("an IPv6 loopback entry is invalid, so the wildcards stay", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("AIPM_CSP_TURSO_HOSTS", "[::1]:8080");
    expect(connectSources()).toContain("https://*.turso.io");
  });

  it("both set: no wildcard is left in connect-src, and frame-src is unchanged", () => {
    vi.stubEnv("AIPM_CSP_TURSO_HOSTS", "a-org.turso.io");
    vi.stubEnv("AIPM_CSP_SHAREPOINT_HOSTS", "contoso.sharepoint.com");
    const csp = cspFor();
    expect(directive(csp, "connect-src")).not.toContain("*");
    expect(directive(csp, "frame-src")).toBe("frame-src https://login.microsoftonline.com");
  });

  it("an invalid value keeps the wildcards and changes nothing else in the header", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const before = cspFor().replace(/nonce-[^']+/g, "nonce-N");
    vi.stubEnv("AIPM_CSP_TURSO_HOSTS", "mydb.turso.io; script-src *");
    vi.stubEnv("AIPM_CSP_SHAREPOINT_HOSTS", "*.sharepoint.com");
    const after = cspFor().replace(/nonce-[^']+/g, "nonce-N");
    expect(after).toBe(before);
    expect(after).not.toContain("script-src *");
  });
});

describe("proxy matcher — API routes stay outside the proxy", () => {
  // A matched request has its body buffered by Next up to its proxyClientMaxBodySize setting (10 MB by
  // default), which would cut off the AI relay's larger bodies before its own 32 MB cap applies.
  it.each(["/api/ai/messages", "/api/ai/models", "/api/ai/status"])("does not match %s", (path) => {
    expect(unstable_doesMiddlewareMatch({ config, url: `http://localhost:3000${path}` })).toBe(false);
  });

  it("matches a page the browser loads in advance, but not a router prefetch", () => {
    const matches = (headers: Record<string, string>) =>
      unstable_doesMiddlewareMatch({ config, url: "http://localhost:3000/", headers });
    expect(matches({ purpose: "prefetch" })).toBe(true);
    expect(matches({ "sec-purpose": "prefetch" })).toBe(true);
    expect(matches({ "next-router-prefetch": "1" })).toBe(false);
  });

  it("still matches a page (the matcher is not vacuous)", () => {
    expect(unstable_doesMiddlewareMatch({ config, url: "http://localhost:3000/" })).toBe(true);
  });
});
