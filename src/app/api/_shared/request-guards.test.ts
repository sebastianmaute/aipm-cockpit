// @vitest-environment node
import { describe, expect, it } from "vitest";
import { OWN_CALL_HEADER } from "../../own-call-header";
import { isCrossSite, MAX_JSON_BODY_BYTES, readCappedBody, readJsonBody } from "./request-guards";

const URL_ = "http://cockpit.example/api/x";
const withHeaders = (headers: Record<string, string>) => new Request(URL_, { method: "POST", headers });

describe("isCrossSite", () => {
  it.each<[boolean, Record<string, string>]>([
    [false, {}],
    [false, { "sec-fetch-site": "same-origin" }],
    [false, { "sec-fetch-site": "none" }],
    [true, { "sec-fetch-site": "cross-site" }],
    [true, { "sec-fetch-site": "same-site" }],
    // Sec-Fetch-Site decides, whatever Origin says.
    [true, { "sec-fetch-site": "cross-site", origin: "http://cockpit.example" }],
    [false, { origin: "http://cockpit.example" }],
    [false, { origin: "https://cockpit.example" }],
    [true, { origin: "https://evil.example" }],
    [true, { origin: "http://cockpit.example:8080" }],
    [true, { origin: "null" }],
    [false, { origin: "https://public.example", "x-forwarded-host": "public.example" }],
    [false, { origin: "https://public.example", host: "public.example" }],
    [false, { origin: "https://public.example", "x-forwarded-host": "public.example, inner:3000" }],
    // A local file has an empty host, and so has a missing or half-empty list
    [true, { origin: "file://" }],
    [true, { origin: "file://", "x-forwarded-host": "public.example," }],
    // The app's own header settles it, whatever a proxy did to the host.
    [false, { [OWN_CALL_HEADER]: "1", origin: "https://public.example", host: "10.0.0.5:3000" }],
  ])("%s for %j", (expected, headers) => {
    expect(isCrossSite(withHeaders(headers))).toBe(expected);
  });
});

describe("isCrossSite for a GET, which carries no Origin", () => {
  const get = (headers: Record<string, string>) => isCrossSite(new Request(URL_, { headers }));
  it("refuses one that nothing marks as ours: another page's image over plain http", () => {
    expect(get({})).toBe(true);
  });
  it("a tab opened before the header existed still names our host as Referer", () => {
    expect(get({ referer: "http://cockpit.example/" })).toBe(false);
    expect(get({ referer: "http://evil.example/cockpit.example" })).toBe(true);
    expect(get({ referer: "not a url" })).toBe(true);
  });
  it("accepts the app's own", () => {
    expect(get({ [OWN_CALL_HEADER]: "1" })).toBe(false);
    expect(get({ "sec-fetch-site": "same-origin" })).toBe(false);
  });
});

/** A body that never says how big it is, counting how much of it was read. */
function chunked(megabytes: number) {
  const read = { mb: 0 };
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      if (read.mb >= megabytes) return c.close();
      read.mb += 1;
      c.enqueue(new Uint8Array(1024 * 1024).fill(32));
    },
  });
  return { read, request: new Request(URL_, { method: "POST", body, duplex: "half" } as RequestInit) };
}

describe("body caps", () => {
  it("stops reading an undeclared body soon after the cap", async () => {
    const { read, request } = chunked(50);
    expect(await readCappedBody(request, 3 * 1024 * 1024)).toBeNull();
    expect(read.mb).toBeLessThan(10);
  });

  it("refuses a declared size over the cap", async () => {
    expect(await readCappedBody(withHeaders({ "content-length": "11" }), 10)).toBeNull();
  });

  it("a body exactly at the cap passes, one byte more does not", async () => {
    const of = (n: number) => new Request(URL_, { method: "POST", body: "x".repeat(n) });
    expect((await readCappedBody(of(10), 10))?.byteLength).toBe(10);
    expect(await readCappedBody(of(11), 10)).toBeNull();
  });

  it("readJsonBody parses, and answers 413 and 400", async () => {
    const post = (body: string) => readJsonBody(new Request(URL_, { method: "POST", body }));
    expect(await post('{"a":"ü"}')).toEqual({ body: { a: "ü" } });
    const status = async (body: string) => {
      const r = await post(body);
      return "error" in r ? r.error.status : 200;
    };
    expect(await status("{")).toBe(400);
    expect(await status("")).toBe(400);
    expect(await status(JSON.stringify("x".repeat(MAX_JSON_BODY_BYTES)))).toBe(413);
  });
});
