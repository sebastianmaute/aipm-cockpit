// @vitest-environment node
// Finds every API route on disk, so a new one cannot miss the shared guards: each must refuse another website's
// call, and each must refuse when the deployment switched its integration off, in both cases before it counts the
// call or sends anything on. A route that needs neither is listed below with the reason.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INTEGRATION_IDS } from "../../integration-switches";
import { OWN_CALL_HEADERS } from "../../own-call-header";
import { rateLimit } from "../jira/_rate-limit";
import { CROSS_SITE } from "./request-guards";

vi.mock("../jira/_rate-limit", async (original) => {
  const actual = await original<typeof import("../jira/_rate-limit")>();
  return { ...actual, rateLimit: vi.fn(actual.rateLimit) };
});

const API_DIR = path.resolve(__dirname, "..");
const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] as const;

/** Routes without the cross-site refusal. */
const OWN_ORIGIN_CHECK: Record<string, string> = {
  "ai/messages": "the relay's stricter isSameOrigin (_relay.test.ts)",
  "ai/models": "the relay's stricter isSameOrigin (_relay.test.ts)",
  "ai/status": "public by design: sends nothing on, counts nothing, and says only whether AI is available",
};
/** Routes no switch closes. */
const NO_SWITCH: Record<string, string> = {
  "ai/status": "answers in every state, so the client can learn why AI is off",
};

type Handler = (request: Request) => Promise<Response> | Response;
const APP_DIR = path.resolve(API_DIR, "..");
const posix = (f: string) => f.replaceAll("\\", "/");
const files = globSync("**/route.{ts,tsx,js,jsx,mjs}", { cwd: APP_DIR }).map(posix);
const names = files.map((f) => f.replace(/^api\//, "").replace(/\/route\.ts$/, ""));

async function handlersOf(name: string): Promise<[string, Handler][]> {
  const mod = (await import(/* @vite-ignore */ path.join(API_DIR, name, "route.ts"))) as Record<string, unknown>;
  return METHODS.filter((m) => typeof mod[m] === "function").map((m) => [m, mod[m] as Handler]);
}

function call(name: string, method: string, headers: Record<string, string> = {}): Request {
  const hasBody = method !== "GET" && method !== "HEAD";
  return new Request(`http://localhost/api/${name}`, { method, headers, ...(hasBody ? { body: "{}" } : {}) });
}

let fetchSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.mocked(rateLimit).mockClear();
  fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("no upstream in this test"));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("every API route", () => {
  it("is a route.ts under src/app/api, where this test can load it", () => {
    expect(files.filter((f) => !/^api\/.+\/route\.ts$/.test(f))).toEqual([]);
  });

  it("is found, and the exceptions name real routes", () => {
    expect(names).toContain("jira/search");
    expect(names).toContain("ecb");
    expect(names).toEqual(expect.arrayContaining([...Object.keys(OWN_ORIGIN_CHECK), ...Object.keys(NO_SWITCH)]));
  });

  it("the limiter is watched: an own call is counted", async () => {
    for (const [method, handler] of await handlersOf("jira/test")) await handler(call("jira/test", method, OWN_CALL_HEADERS));
    expect(rateLimit).toHaveBeenCalledTimes(1);
  });

  it.each(names.filter((n) => !(n in OWN_ORIGIN_CHECK)))("%s refuses another website's call, uncounted", async (name) => {
    const handlers = await handlersOf(name);
    expect(handlers.length).toBeGreaterThan(0);
    for (const [method, handler] of handlers) {
      for (const marker of [["sec-fetch-site", "cross-site"], ["origin", "https://evil.example"]] as const) {
        const res = await handler(call(name, method, { [marker[0]]: marker[1], "x-stt-key": "k" }));
        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ error: CROSS_SITE });
      }
    }
    expect(rateLimit).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each(names.filter((n) => !(n in NO_SWITCH)))("%s refuses when its own integration is switched off, uncounted", async (name) => {
    const own = name.split("/")[0]!;
    expect(INTEGRATION_IDS).toContain(own);
    vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", own);
    const handlers = await handlersOf(name);
    expect(handlers.length).toBeGreaterThan(0);
    for (const [method, handler] of handlers) {
      const res = await handler(call(name, method, OWN_CALL_HEADERS));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "integration-disabled" });
    }
    expect(rateLimit).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  // Without the header a call still passes where the browser sends Sec-Fetch-Site (https and localhost), so a missing
  // one would show only on plain http.
  it.each(["confluence-api", "jira-api", "stt-engine", "timelog-api", "use-fx-rates"])("%s sends the app's own header", (file) => {
    const source = readFileSync(path.join(APP_DIR, `${file}.ts`), "utf8");
    const calls = source.match(/\bfetch\(/g) ?? [];
    expect(calls).toHaveLength(1);
    expect(source).toMatch(/\bfetch\([\s\S]{0,120}headers: (?:OWN_CALL_HEADERS|\{[^}]*\.\.\.OWN_CALL_HEADERS \})/);
  });
});
