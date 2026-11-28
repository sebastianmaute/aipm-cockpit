import { afterEach, describe, expect, it, vi } from "vitest";
import { LOST_DRAFT_KEY } from "../scheduled-jobs/lost-draft";
import { act, renderHook } from "@testing-library/react";
import { JobSourceChangedError } from "../scheduled-jobs/schedule";
import { useInstructionDraft } from "./use-instruction-draft";
import type { ScheduledJob } from "../scheduled-jobs/types";

const job = (over: Partial<ScheduledJob> = {}): ScheduledJob => ({
  id: 1, name: "J", type: "portfolioAnalysis", cadence: { kind: "daily", timeOfDay: "09:00" }, enabled: true,
  projectId: "p1", timeZone: "UTC", key: "k1", instruction: "b", lastRunAt: null, history: [], ...over,
});

/** The portfolio the row's list was read from (`acceptanceScope`); kept texts are per portfolio. */
const SCOPE = "https://a.example";
const ID = `${SCOPE}|k1`;

afterEach(() => sessionStorage.clear());

describe("useInstructionDraft — lost texts add no render of their own", () => {
  it("mounting, and the stored text changing, re-render no more than the change itself needs", () => {
    let renders = 0;
    const onUpdate = vi.fn();
    const { rerender } = renderHook(({ j }: { j: ScheduledJob }) => {
      renders += 1;
      return useInstructionDraft(j, onUpdate, SCOPE);
    }, { initialProps: { j: job() } });
    expect(renders).toBe(1); // the mount-time removal of the stored text from the kept ones changes nothing
    const before = renders;
    rerender({ j: job({ instruction: "y" }) });
    // The rerender, plus the render-phase reconcile of the new stored text: nothing more.
    expect(renders - before).toBeLessThanOrEqual(2);
  });

  it("a kept text equal to the stored instruction is dropped at mount in the first render, with no other", () => {
    sessionStorage.setItem(LOST_DRAFT_KEY, JSON.stringify({ [ID]: [{ text: "c", reason: "notSaved" }] }));
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useInstructionDraft(job({ instruction: "c" }), vi.fn(), SCOPE);
    });
    expect(result.current.lostText).toBeNull();
    expect(renders).toBe(1);
    expect(sessionStorage.getItem(LOST_DRAFT_KEY)).toBeNull();
  });

  it("a text kept between the first render and the subscription is shown newest first", () => {
    sessionStorage.setItem(LOST_DRAFT_KEY, JSON.stringify({ [ID]: [{ text: "early", reason: "dropped" }] }));
    const realGet = Storage.prototype.getItem;
    let injected = false;
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (this: Storage, k: string) {
      const value = realGet.call(this, k);
      if (k === LOST_DRAFT_KEY && !injected) {
        injected = true; // a newer text lands right after the row's first read
        Storage.prototype.setItem.call(this, LOST_DRAFT_KEY, JSON.stringify({ [ID]: [{ text: "late", reason: "notSaved" }, { text: "early", reason: "dropped" }] }));
      }
      return value;
    });
    try {
      const { result } = renderHook(() => useInstructionDraft(job({ instruction: "x" }), vi.fn(), SCOPE));
      expect(result.current.lostText).toBe("late\n\nearly");
    } finally {
      spy.mockRestore();
    }
  });
});

describe("useInstructionDraft — a save refused by a portfolio switch (§816)", () => {
  it("offers both the refused text and what was typed while it was in flight, and resets the field", async () => {
    let reject: (e: unknown) => void = () => {};
    const onUpdate = vi.fn(() => new Promise<void>((_, rej) => { reject = rej; }));
    const { result } = renderHook(() => useInstructionDraft(job(), onUpdate, SCOPE));
    act(() => result.current.onChange("first"));
    act(() => result.current.onBlur()); // the save of "first" is in flight
    act(() => result.current.onChange("first, then more"));
    await act(async () => { reject(new JobSourceChangedError()); });
    expect(result.current.lostText).toBe("first, then more\n\nfirst");
    expect(result.current.draft).toBe("b");
  });
});

describe("useInstructionDraft — kept texts belong to one portfolio (§816)", () => {
  it("a text kept for the same job key in another portfolio (a cloned database) is not offered", () => {
    sessionStorage.setItem(LOST_DRAFT_KEY, JSON.stringify({ ["https://clone.example|k1"]: [{ text: "theirs", reason: "notSaved" }] }));
    const { result } = renderHook(() => useInstructionDraft(job({ instruction: "x" }), vi.fn(), SCOPE));
    expect(result.current.lostText).toBeNull();
    const other = renderHook(() => useInstructionDraft(job({ instruction: "x" }), vi.fn(), "https://clone.example"));
    expect(other.result.current.lostText).toBe("theirs");
  });
});
