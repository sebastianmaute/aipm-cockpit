// Shared server-side checks on an incoming /api/* request, before anything is counted, parsed or sent on.

import { OWN_CALL_HEADER } from "../../own-call-header";

export const CROSS_SITE = "cross-site";
export const PAYLOAD_TOO_LARGE = "payload-too-large";

/** The most a JSON body may hold (Jira, Confluence, TimeLog). The largest real one is a Jira issue with a long
 *  description, a small part of this. */
export const MAX_JSON_BODY_BYTES = 2 * 1024 * 1024;

/**
 * Whether a browser may have sent this for ANOTHER website. A page can make a visitor's browser call these routes
 * without a CORS preflight, and such a call would use up the request count the app's own calls share.
 * 1. The app's own calls carry `OWN_CALL_HEADER`, which such a page cannot send. This is what makes the check work
 *    on plain http and behind any proxy.
 * 2. Without it (a tab opened before the header existed, a script), `Sec-Fetch-Site` decides. A browser sends it only
 *    to https and localhost.
 * 3. Then `Origin`, compared by host only, since a TLS-terminating proxy changes the protocol. A browser sends it
 *    with every cross-site POST.
 * 4. A GET with none of these passes only with a `Referer` of our own host. An image on another page looks the same
 *    over plain http, and that page can leave the `Referer` out but not forge it. Any other method without one of
 *    these is a script or a health check.
 * NOT access control: a script can send any header. The AI relay has its own check (`api/ai/_relay.ts`).
 */
export function isCrossSite(request: Request): boolean {
  if (request.headers.has(OWN_CALL_HEADER)) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site !== null) return site !== "same-origin" && site !== "none";
  const origin = request.headers.get("origin");
  if (origin !== null) return !isOwnHost(request, origin);
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  return !isOwnHost(request, request.headers.get("referer") ?? "");
}

/** Whether `url` is on a host this request was sent to. Chained proxies list several in `X-Forwarded-Host`. */
function isOwnHost(request: Request, url: string): boolean {
  const forwarded = (request.headers.get("x-forwarded-host") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  const own = [new URL(request.url).host, request.headers.get("host"), ...forwarded];
  try {
    return own.includes(new URL(url).host);
  } catch {
    return false; // none, or "null": a sandboxed frame or a page that hides where it is
  }
}

/** ★★ 400, never 401/403: the Jira and TimeLog clients read those as a rejected token and store that. */
export function refuseCrossSite(request: Request): Response | null {
  return isCrossSite(request) ? Response.json({ error: CROSS_SITE }, { status: 400 }) : null;
}

/** The request body, or null when it is over `cap`, declared or counted. A body that does not declare its size is
 *  dropped as soon as it passes the cap, never held whole. */
export async function readCappedBody(request: Request, cap: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > cap) return null;
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** The parsed JSON body, or the refusal: 413 over the cap, 400 when it is not JSON or cannot be read. */
export async function readJsonBody(request: Request): Promise<{ body: unknown } | { error: Response }> {
  try {
    const bytes = await readCappedBody(request, MAX_JSON_BODY_BYTES);
    if (bytes === null) return { error: Response.json({ error: PAYLOAD_TOO_LARGE }, { status: 413 }) };
    return { body: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return { error: Response.json({ error: "invalid-json" }, { status: 400 }) };
  }
}
