// @vitest-environment node
// Finds every API route on disk, so a new one cannot miss the shared guards: each must refuse another website's
// call, and each must refuse when the deployment switched its integration off, in both cases before it counts the
// call or sends anything on. A route that needs neither is listed below with the reason.
import { globSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INTEGRATION_IDS } from "../../integration-switches";
import { rateLimit } from "../jira/_rate-limit";
import { CROSS_SITE } from "./request-guards";

vi.mock("../jira/_rate-limit", async (original) => {
  const actual = await original<typeof import("../jira/_rate-limit")>();
  return { ...actual, rateLimit: vi.fn(actual.rateLimit) };
});

const API_DIR = path.resolve(__dirname, "..");
const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"] as const;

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
const files = globSync("**/route.ts", { cwd: API_DIR }).map((f) => f.replaceAll("\\", "/"));
const names = files.map((f) => f.replace(/\/route\.ts$/, ""));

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
  it("is found, and the exceptions name real routes", () => {
    expect(names).toContain("jira/search");
    expect(names).toContain("ecb");
    expect(names).toEqual(expect.arrayContaining([...Object.keys(OWN_ORIGIN_CHECK), ...Object.keys(NO_SWITCH)]));
  });

  it("the limiter is watched: an own call is counted", async () => {
    for (const [method, handler] of await handlersOf("jira/test")) await handler(call("jira/test", method));
    expect(rateLimit).toHaveBeenCalledTimes(1);
  });

  it.each(names.filter((n) => !(n in OWN_ORIGIN_CHECK)))("%s refuses another website's call, uncounted", async (name) => {
    const handlers = await handlersOf(name);
    expect(handlers.length).toBeGreaterThan(0);
    for (const [method, handler] of handlers) {
      const res = await handler(call(name, method, { "sec-fetch-site": "cross-site", "x-stt-key": "k" }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: CROSS_SITE });
    }
    expect(rateLimit).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each(names.filter((n) => !(n in NO_SWITCH)))("%s refuses when its integration is switched off", async (name) => {
    vi.stubEnv("AIPM_DISABLED_INTEGRATIONS", INTEGRATION_IDS.join(","));
    const handlers = await handlersOf(name);
    expect(handlers.length).toBeGreaterThan(0);
    for (const [method, handler] of handlers) {
      const res = await handler(call(name, method));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "integration-disabled" });
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
