// Shared server-side checks on an incoming /api/* request, before anything is counted, parsed or sent on.

export const CROSS_SITE = "cross-site";
export const PAYLOAD_TOO_LARGE = "payload-too-large";

/** The most a JSON body may hold (Jira, Confluence, TimeLog). The largest real one is a Jira issue with a long
 *  description, a small part of this. */
export const MAX_JSON_BODY_BYTES = 2 * 1024 * 1024;

/**
 * Whether a browser sent this for ANOTHER website. A page can make a visitor's browser call these routes without a
 * CORS preflight, and such a call would use up the request count the app's own calls share.
 * `Sec-Fetch-Site` decides when present; a browser sends it only to https and localhost. On plain http the fallback
 * is `Origin`, compared by host only, since a TLS-terminating proxy changes the protocol. `X-Forwarded-Host` counts
 * as our own host because a proxy may rewrite `Host`, and a page cannot set either header on a cross-site call.
 * ★ A call with neither header passes: it does not come from another website's page (a health check, a script, an
 * http GET from our own page). The AI relay is stricter (`isSameOrigin` in `api/ai/_relay.ts`), because its calls
 * carry the deployment's gateway token. Like that check, this is NOT access control.
 */
export function isCrossSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null) return site !== "same-origin" && site !== "none";
  const origin = request.headers.get("origin");
  if (origin === null) return false;
  const own = [new URL(request.url).host, request.headers.get("host"), request.headers.get("x-forwarded-host")];
  try {
    return !own.includes(new URL(origin).host);
  } catch {
    return true; // "null": a sandboxed frame or a local file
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
