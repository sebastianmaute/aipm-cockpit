import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { cleanup, configure } from "@testing-library/react";
import { server } from "./src/test/msw-server";
import { parseClockOffsetDays, registerClockOffset } from "./src/test/clock-offset";
import { __resetSettingsReloadSeal } from "./src/app/settings-reload-seal";
import { __resetTursoTokenState } from "./src/app/turso-token-marker";
import { __resetMoveToTursoGuard } from "./src/app/move-to-turso-guard";
import { __setAiStatusRequestForTests } from "./src/app/ai-status-request";
import { answerAiStatusDirect } from "./src/test/ai-status-fetch";

// §149 — off unless VITEST_CLOCK_OFFSET_DAYS is set (the weekly
// `unit-future-clock` job); then every test runs with `Date` moved that many
// days ahead. See src/test/clock-offset.ts.
const clockOffsetDays = parseClockOffsetDays(process.env.VITEST_CLOCK_OFFSET_DAYS);
if (clockOffsetDays !== null) registerClockOffset(clockOffsetDays, { beforeEach, afterEach }, vi);

// ★★ Vitest 5.1.2's jsdom environment cannot read a jsdom 31.1 Blob's bytes, so
// its `URL.createObjectURL` throws "Vitest cannot read the bytes of a jsdom
// Blob" for every Blob. Any component that mints an object URL in a test (the
// asset preview, via `assetBytesToObjectUrl`) then dies in an async load and
// fails the run with an unhandled rejection. Only that exact error falls back
// to an opaque `blob:` URL; anything else still throws, and a test that stubs
// URL itself is untouched. Remove this once Vitest reads jsdom 31.1 Blobs.
const vitestCreateObjectUrl = URL.createObjectURL;
let blobShimCount = 0;
URL.createObjectURL = (obj: Blob | MediaSource): string => {
  try {
    return vitestCreateObjectUrl.call(URL, obj);
  } catch (err) {
    if (err instanceof TypeError && err.message.includes("cannot read the bytes of a jsdom Blob")) {
      blobShimCount += 1;
      return `blob:vitest-jsdom-shim/${blobShimCount}`;
    }
    throw err;
  }
};

// ★★ Testing Library's async budget (`waitFor`, `findBy*`) is SEPARATE from
// vitest's `testTimeout`, and raising one does not raise the other. This suite
// already sets testTimeout/hookTimeout to 20s in vitest.config.ts because the
// fast-check property suites plus fake-indexeddb setup can starve a worker
// under full parallel load — but `asyncUtilTimeout` was left at its 1000ms
// default, so any waitFor unlucky enough to be scheduled during that starvation
// failed while the test itself had 19 seconds to spare.
//
// That was not hypothetical: `timelog-panel.test.tsx > surfaces a
// partial-failure toast when Refresh drops some projects` timed out at 1129ms
// on CI and took roughly 3 of every 10 main pipelines down with it, while
// passing 12/12 locally in isolation. The assertion was always correct; only
// the wait budget was wrong.
//
// ★★★ RAISED 5s -> 15s WHEN THE RICH-TEXT EDITOR MOVED BEHIND `next/dynamic`.
// Every editor surface now awaits a `dynamic()` payload, and the FIRST test in a
// worker to reach it pays Tiptap + ProseMirror's whole transform. Measured, not
// anticipated: a full sharded run went 4 failed / 3840 passed across three files
// (`change-edit-modal`, `note-log-panel`, `task-form-modal`), every failure a
// `findByRole` for an editor that had not arrived — and all three files passed
// 62/62 when run alone moments later. Same commit, same tree. That is the
// starvation shape this block already existed for, with a new and much larger
// first-hit cost on top.
//
// ★★ This is the ONLY place the Tiptap-transform wait budget is written. The
// Tiptap-mounting suites used to restate it at each wait; every copy was removed
// together in 0.251.0 because each one merely re-stated this line
// (docs/open-followups.md §193, closed).
//
// ★★ That is a claim about THIS budget, NOT about the literal. `timelog-panel.test.tsx`
// spells 15000 at its own `waitFor` calls, for an unrelated reason it documents
// in place (docs/open-followups.md §39, and at the call sites themselves). They are
// deliberately NOT swept in here. ★ A sweep for the `15_000` spelling cannot see
// them, which is how they survived the one that removed the copies above:
//   grep -rn "15000" src --include=*.tsx | grep timeout
//
// ★★★ DO NOT REINTRODUCE A COUNT HERE. The wording this replaced
// named one ("the four lazy-editor suites") and it had already rotted: the suites
// were not four and were not all lazy-editor suites. The set moves whenever a
// Tiptap-mounting test is added, so any number written here is wrong on a schedule.
// The 15s sits under the 20s testTimeout,
// but the margin is thinner than it was: a test with TWO failing waits will now
// hit the test timeout rather than reporting a clean assertion failure. If that
// starts happening, split the test rather than trimming this back — the waits
// are not the problem, the cold transform is.
configure({ asyncUtilTimeout: 15000 });

// jsdom lacks IntersectionObserver (used by the Help scroll-spy) and
// Element.scrollIntoView (used by TOC/deep-link scroll). Provide no-op stubs so
// components that mount these in an effect/handler don't throw under vitest.
if (typeof globalThis.IntersectionObserver === "undefined") {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = IO as unknown as typeof IntersectionObserver;
}
if (typeof Element !== "undefined" && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

// Mock Service Worker: intercept real network calls in tests. `error` on an
// unhandled request surfaces accidental live requests / missing handlers.
// Tests that still replace fetch via `vi.stubGlobal` bypass msw entirely and
// are unaffected.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  // A handful of server-route tests override `// @vitest-environment node`
  // (jsdom's Blob/FormData/Request don't interoperate with Node's undici
  // multipart parser) — localStorage doesn't exist there, so guard it like
  // the IntersectionObserver stub above.
  if (typeof localStorage !== "undefined") localStorage.clear();
  server.resetHandlers();
  // debounced-save.ts keeps a module-level "page is hiding" flag from a
  // `pagehide` until the next `pageshow` (§185). jsdom never fires `pageshow`,
  // so a test that dispatches `pagehide` would otherwise make every later save
  // in the same file flush at once instead of debouncing.
  if (typeof window !== "undefined") window.dispatchEvent(new Event("pageshow"));
  // §740 — a portfolio switch or reset seals settings writes until a reload jsdom never
  // performs, so without this every later settings write in the same file is skipped.
  __resetSettingsReloadSeal();
  // §715 — the Turso token marker and seals in flight are module state, so no test may inherit another's.
  __resetTursoTokenState();
  // §715 — a test that parks a Move to Turso would otherwise drop every later move in its file.
  __resetMoveToTursoGuard();
});

afterAll(() => server.close());

// Every AI send first asks the status route for the deployment's AI setting (ai-transport.ts). Answer
// it with the direct state here, once, so a test stubbing fetch for one Anthropic call sees only that
// call. ai-transport.test.ts restores the real request to test the check itself.
// ★ The stub always answers route "direct": a test that sets the page to route "gateway" and then sends
// is refused as a changed route, so it must answer the status request itself (pass `null` to
// `__setAiStatusRequestForTests` and stub the status fetch, as ai-transport.test.ts does).
beforeEach(() => __setAiStatusRequestForTests(answerAiStatusDirect));

// §615 hedge: `@tiptap/react` destroys the editor in a real `setTimeout(…, 1)` on
// unmount, and jsdom is torn down per file. If that timer is still pending when
// this file's `window` goes away, the deferred `Editor.destroy()` throws
// "window is not defined" as an unhandled error blamed on whatever file happens
// to be running when the timer fires. Flush it here, once per file, before
// vitest's own environment teardown.
//
// ★ Bail out under fake timers. A file that leaves `vi.useFakeTimers()` active
// into its own teardown (e.g. never calls `vi.useRealTimers()` in an
// `afterEach`/`afterAll`) makes TipTap's `setTimeout(…, 1)` fake too, so it
// never fires on its own — a real `setTimeout` here would hang the hook for
// its full timeout. There is no race to wait out in that case: a fake timer
// cannot fire after this file's real jsdom `window` is torn down either, since
// nothing ever advances it past that point. (Hit in CI run 35914406183 —
// `src/app/use-arrangement.test.tsx` and `src/app/use-dashboard-layout.test.tsx`
// both end with fake timers still active.)
afterAll(async () => {
  if (vi.isFakeTimers()) return;
  await new Promise((resolve) => setTimeout(resolve, 10));
});
