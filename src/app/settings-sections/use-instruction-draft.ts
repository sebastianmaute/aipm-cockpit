// src/app/settings-sections/use-instruction-draft.ts — the standing instruction of a scheduled job as a draft against the
// stored job. It saves on blur and on unmount; each save is conditional, judged when it runs against the stored text
// the field showed before that edit (or what this row wrote since), so it does not write over another device's change.
// A refusal drops the draft, and every save this row queued before it is refused too, whatever the stored text has
// done since; an edit made after a refusal starts from the text then shown. A failed save keeps the draft and the
// next blur retries. Text this row could not save is offered read-only for copying, never put back into the job.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ScheduledJob } from "../scheduled-jobs/types";
import type { UpdateJobOptions, UseScheduledJobsResult } from "../use-scheduled-jobs";
import { JobChangedError, JobGoneError, JobNotEditableError, JobSourceChangedError, jobSaveId } from "../scheduled-jobs/schedule";
import {
  addLostText, peekLostDrafts, removeLostTexts, subscribeLostTexts, withLostDraft, type LostText,
  lostDraftId,
} from "../scheduled-jobs/lost-draft";

/** The fields `updateJob` accepts — exactly its patch type, so a row can never write a project or key. */
export type JobPatch = Parameters<UseScheduledJobsResult["updateJob"]>[1];

/** A job write from the row; the instruction draft waits for it, so a failed save keeps the draft. The draft's save
 *  passes a precondition (`UpdateJobOptions`) so it never writes over a change made elsewhere. */
export type JobUpdate = (id: number, patch: JobPatch, options?: UpdateJobOptions) => Promise<void> | void;

/** Where the instruction draft stands against the stored job: in step, kept after a failed save (`notSaved`, the
 *  only status that blocks the answer buttons), dropped because its save found the job changed elsewhere (`dropped`),
 *  or showing on mount a text a closed editor could not save (`lostNotSaved`). */
export type DraftStatus = "ok" | "notSaved" | "dropped" | "lostNotSaved";

/** What a draft save needs, kept current by the handlers and an effect (never written during render). */
interface DraftRefs {
  latest: {
    current: { jobId: number; saveId: string; foreign: boolean; draft: string; base: string; onUpdate: JobUpdate };
  };
  /** Saves this row has sent and not yet seen settle, oldest first, each with the refusal generation it started in. */
  pending: { current: readonly { text: string; gen: number }[] };
  /** The stored text this row expects when its next save of the current generation RUNS: the text the field showed
   *  when the generation's first save started, then each text this row's save wrote (set inside the write chain). */
  expected: { current: string };
  /** Bumped by a refusal: every save started in an earlier generation is refused when it runs, whatever the stored
   *  text has done since. */
  generation: { current: number };
  mounted: { current: boolean };
  setStatus: (update: (s: DraftStatus) => DraftStatus) => void;
  setDraft: (value: string) => void;
  setBase: (value: string) => void;
  setHasPending: (value: boolean) => void;
  /** Offers a text this row could not save read-only (and keeps it for later, where allowed). */
  offerLost: (text: LostText) => void;
  /** A saved text is not lost: removes the offered texts equal to it, and only those. */
  savedLost: (text: string) => void;
}

/** A refusal resets the field: text typed into it after the refused save started (still unsaved, never blurred) is
 *  offered as well, unless it is the refused text or what the job holds. Only while the editor is open. */
function offerTypedSince(r: DraftRefs, since: string, typed: string, stored: string | null, reason: LostText["reason"]): void {
  if (!r.mounted.current) return;
  const current = since.trim();
  if (current === "" || current === typed || current === stored) return;
  r.offerLost({ text: current, reason });
}

/** The conditional save's options for one save of generation `gen`, and whether its refusal started the new
 *  generation (as opposed to a save refused as stale). */
function conditionalSave(r: DraftRefs, gen: number, typed: string): { options: UpdateJobOptions; startedGeneration: () => boolean } {
  let started = false;
  const options: UpdateJobOptions = {
    expectInstruction: () => (gen === r.generation.current ? r.expected.current : null),
    onWritten: () => { r.expected.current = typed; },
    // Inside the write chain, before the next queued save is judged: a refusal of the current generation starts a new
    // one, so no save this row queued before it can pass, however late the rejection reaches this row.
    onRefused: () => {
      if (gen !== r.generation.current) return;
      r.generation.current = gen + 1;
      started = true;
    },
  };
  return { options, startedGeneration: () => started };
}

/** What a failed save's handler needs: the refs, the text it tried to save, and `offer`, which offers a text only
 *  while no later save of the same generation (a newer text of the same edit) is pending. */
interface FailedSave {
  r: DraftRefs;
  typed: string;
  offer: (text: LostText) => void;
}

/** The save wrote: `typed` is the stored text now (`base`), and no longer lost. */
function onSaved(r: DraftRefs, typed: string): void {
  r.latest.current = { ...r.latest.current, base: typed };
  r.savedLost(typed);
  if (!r.mounted.current) return;
  r.setBase(typed);
  r.setStatus((st) => (st === "notSaved" ? "ok" : st));
}

/** `JobSourceChangedError`: the portfolio changed before the save ran, so nothing was written (never into the
 *  portfolio switched to). The text is kept for copying under this job: offered again when its row next shows. Text
 *  typed into the field while this save was in flight is offered too, since the field is reset (§816). */
function onSourceChanged({ r, typed, offer }: FailedSave): void {
  offer({ text: typed, reason: "notSaved" });
  const now = r.latest.current;
  offerTypedSince(r, now.draft, typed, now.base, "notSaved");
  r.latest.current = { ...now, draft: now.base };
  if (!r.mounted.current) return;
  r.setDraft(now.base);
  r.setStatus(() => "ok");
}

/** `JobNotEditableError`: a newer version rewrote the job. The text is offered while the row is shown, never kept for
 *  later. */
function onNotEditable({ r, typed, offer }: FailedSave): void {
  offer({ text: typed, reason: "newerVersion" });
  offerTypedSince(r, r.latest.current.draft, typed, null, "newerVersion");
  const now = r.latest.current;
  r.latest.current = { ...now, draft: now.base };
  if (!r.mounted.current) return;
  r.setDraft(now.base);
  r.setStatus(() => "ok");
}

/** Any other failure once the editor has closed: nothing here can tell the user, so the text is kept for the next time
 *  the row mounts. */
function onFailedClosed({ r, typed, offer }: FailedSave, err: unknown): void {
  offer({ text: typed, reason: err instanceof JobChangedError ? "dropped" : "notSaved" });
  if (err instanceof JobChangedError) r.latest.current = { ...r.latest.current, draft: err.stored, base: err.stored };
}

/** `JobChangedError` while the editor is open. When this save's refusal started the new generation, another device
 *  changed the job since this row last wrote it: drop the draft, never write over that change (the new generation
 *  refuses every save of this row started before). Otherwise it is a save from before the refusal, refused as stale:
 *  its text is offered too (when it is the newest of its edit), and the field follows the store only while it holds
 *  no edit made since the refusal. */
function onChanged({ r, typed, offer }: FailedSave, err: JobChangedError, startedGeneration: boolean): void {
  if (startedGeneration) {
    const since = r.latest.current.draft;
    r.latest.current = { ...r.latest.current, draft: err.stored, base: err.stored };
    r.setDraft(err.stored);
    r.setBase(err.stored);
    r.setStatus(() => "dropped");
    offer({ text: typed, reason: "dropped" }); // read-only, to copy from
    offerTypedSince(r, since, typed, err.stored, "dropped");
    return;
  }
  offer({ text: typed, reason: "dropped" });
  const now = r.latest.current;
  if (now.draft.trim() !== now.base) return;
  r.latest.current = { ...now, draft: err.stored, base: err.stored };
  r.setDraft(err.stored);
  r.setBase(err.stored);
}

/** Any other failure while the editor is open: the draft is kept ("not saved", while it still differs) and the next
 *  blur retries. */
function onNotSaved(r: DraftRefs): void {
  const now = r.latest.current;
  if (now.draft.trim() !== now.base) r.setStatus(() => "notSaved");
}

/** Saves the trimmed draft, unless it equals what the store will hold: the last text this row is still saving in the
 *  current refusal generation, or else the text the field showed (`base`). The save is conditional and judged when it
 *  RUNS: a save of the current generation writes only while the stored instruction is the text the field showed
 *  before the generation's first edit or what this row wrote since, or already equals the text being saved; a save
 *  from an older generation is refused outright. A refusal starts a new generation inside the write chain
 *  (`onRefused`), so every save this row queued before it is refused too, and the row drops the draft and says so.
 *  The draft counts as saved only once the write succeeds: a failed save keeps it ("not saved", while it still
 *  differs) and the next blur retries. Each outcome has its own handler above, one per error class. */
function flushDraft(r: DraftRefs): void {
  const d = r.latest.current;
  const typed = d.draft.trim();
  const gen = r.generation.current;
  const live = r.pending.current.filter((p) => p.gen === gen);
  const willHold = live.length > 0 ? live[live.length - 1].text : d.base;
  if (typed === willHold) {
    if (r.pending.current.length === 0) r.setStatus((st) => (st === "notSaved" ? "ok" : st));
    return;
  }
  // The generation's first save is judged against the stored text the field showed before this edit.
  if (live.length === 0) r.expected.current = d.base;
  const entry = { text: typed, gen };
  r.pending.current = [...r.pending.current, entry];
  r.setHasPending(true);
  const settle = () => {
    r.pending.current = r.pending.current.filter((p) => p !== entry);
    if (r.mounted.current) r.setHasPending(r.pending.current.length > 0);
  };
  const { options, startedGeneration } = conditionalSave(r, gen, typed);
  Promise.resolve(d.onUpdate(d.jobId, { instruction: typed === "" ? undefined : typed }, options)).then(
    () => {
      settle();
      onSaved(r, typed);
    },
    (err: unknown) => {
      // A later save of this generation carries a newer text of the same edit: only the newest one is offered.
      const later = r.pending.current.slice(r.pending.current.indexOf(entry) + 1);
      const offer = (text: LostText) => { if (!later.some((p) => p.gen === gen)) r.offerLost(text); };
      settle();
      const failed: FailedSave = { r, typed, offer };
      // The job was deleted on another device: its row goes away; the section says so.
      if (err instanceof JobGoneError) return;
      if (err instanceof JobSourceChangedError) onSourceChanged(failed);
      else if (err instanceof JobNotEditableError) onNotEditable(failed);
      else if (!r.mounted.current) onFailedClosed(failed, err);
      else if (err instanceof JobChangedError) onChanged(failed, err, startedGeneration());
      else onNotSaved(r);
    },
  );
}

/** The notice for texts offered on mount: the newest one's reason. */
const restoreStatus = (lost: readonly LostText[]): DraftStatus =>
  lost.length === 0 ? "ok" : lost[0].reason === "dropped" ? "dropped" : "lostNotSaved";

type LostUpdate = (prev: readonly LostText[]) => readonly LostText[];

/** The offered texts and the draft's status, in ONE state, so a removal that empties the offer can end its notice in
 *  the same update (a notice never outlives its texts). */
interface LostAndStatus {
  lost: readonly LostText[];
  status: DraftStatus;
}
type LostAndStatusAction =
  | { kind: "status"; update: (s: DraftStatus) => DraftStatus }
  | { kind: "lost"; update: LostUpdate; endsNotice?: boolean };

function lostAndStatus(state: LostAndStatus, action: LostAndStatusAction): LostAndStatus {
  if (action.kind === "status") {
    const status = action.update(state.status);
    return status === state.status ? state : { ...state, status };
  }
  const lost = action.update(state.lost);
  if (lost === state.lost) return state;
  const ends = action.endsNotice === true && lost.length === 0 && (state.status === "dropped" || state.status === "lostNotSaved");
  return { lost, status: ends ? "ok" : state.status };
}

/** The two lost-text writes a save makes, through `lost-draft.ts` (one text at a time; every open row of that job is
 *  told). Only a keyed job's row ever saves: a legacy job's field is read-only (`scheduled-job-row.tsx`). */
function lostActions(latest: DraftRefs["latest"]): Pick<DraftRefs, "offerLost" | "savedLost"> {
  return {
    // Kept for later only for a job this version can edit.
    offerLost: (text) => addLostText(latest.current.saveId, text, { keep: !latest.current.foreign }),
    savedLost: (text) => removeLostTexts(latest.current.saveId, [text]),
  };
}

/** The refs a draft save needs, with the two lost-text writes added. */
function draftRefs(core: Omit<DraftRefs, "offerLost" | "savedLost">): DraftRefs {
  return { ...core, ...lostActions(core.latest) };
}

/** Follows every change to a keyed job's lost texts, one text at a time (never a whole list written over another).
 *  Subscribing also reads what is kept now, so a text kept between the first render's read and this effect is shown. */
function useFollowLostTexts(saveId: string, setLost: (update: LostUpdate) => void, removeLost: (update: LostUpdate) => void): void {
  useEffect(() => {
    const stop = subscribeLostTexts((id, change) => {
      if (id !== saveId) return;
      if ("added" in change) {
        const { added } = change;
        setLost((prev) => (prev[0]?.text === added.text && prev[0]?.reason === added.reason ? prev : withLostDraft(prev, added)));
        return;
      }
      if ("kept" in change) {
        const { kept } = change;
        setLost((prev) => withMissing(prev, kept));
        return;
      }
      const removed = change.removed;
      removeLost((prev) => (removed === "all" ? (prev.length === 0 ? prev : []) : withoutTexts(prev, removed)));
    }, saveId);
    return stop;
  }, [saveId, setLost, removeLost]);
}

/** `list` without the texts equal (trimmed) to any of `texts` — the same array when none is there (no render). */
function withoutTexts(list: readonly LostText[], texts: readonly string[]): readonly LostText[] {
  const gone = new Set(texts.map((x) => x.trim()));
  const left = list.filter((d) => !gone.has(d.text.trim()));
  return left.length === list.length ? list : left;
}

/** `list` merged with `kept` (newest first): the kept texts in their own order, and the texts only this row holds
 *  (in memory) at their place in `list` — the same array when `kept` adds nothing. */
function withMissing(list: readonly LostText[], kept: readonly LostText[]): readonly LostText[] {
  if (kept.every((d) => list.some((p) => p.text === d.text))) return list;
  const keptTexts = new Set(kept.map((d) => d.text));
  const merged: LostText[] = kept.map((d) => list.find((p) => p.text === d.text) ?? d);
  list.forEach((p, i) => {
    if (!keptTexts.has(p.text)) merged.splice(Math.min(i, merged.length), 0, p);
  });
  return merged;
}

/** The standing instruction as a draft against the stored job. It saves on blur and on unmount (closing the dialog
 *  fires no blur on a focused node that unmounts); see `flushDraft`. When the stored instruction changes: a stored
 *  text equal to the draft rebases it (no notice); with no unsaved change AND no save of this row pending, the draft
 *  follows the store; otherwise the draft is kept and its conditional save decides.
 *  Text this row could not save (`lost`) is never put back into the job or the field: the field always starts from the
 *  stored text, and the lost texts are offered read-only for copying, newest first. They are added and removed one at
 *  a time through `lost-draft.ts` (kept per tab, so they are offered again after the editor closes), and the row
 *  follows every change it is told of — including a text a closed editor lost after this row mounted. A text the job
 *  holds is removed; a successful save removes only the texts equal to what it saved; Dismiss removes the texts shown.
 *  A job turned foreign keeps none for later. A job without a key never has a draft here: its field is read-only. */
/** `scope` is the portfolio the row's list was read from (`acceptanceScope`): kept texts are per portfolio. */
export function useInstructionDraft(job: ScheduledJob, onUpdate: JobUpdate, scope: string) {
  const stored = job.instruction ?? "";
  const saveId = lostDraftId(scope, jobSaveId(job));
  const foreign = job.foreign !== undefined;
  // A state updater (not useReducer): an update that changes nothing bails out before rendering at all.
  const [{ lost, status }, setLostAndStatus] = useState((): LostAndStatus => {
    const initial = peekLostDrafts(saveId).filter((d) => d.text.trim() !== stored);
    return { lost: initial, status: restoreStatus(initial) };
  });
  const dispatch = useCallback((action: LostAndStatusAction) => setLostAndStatus((prev) => lostAndStatus(prev, action)), []);
  const setLost = useCallback((update: LostUpdate) => dispatch({ kind: "lost", update }), [dispatch]);
  // A removal reported by another writer: emptying the offer ends its notice.
  const removeLost = useCallback((update: LostUpdate) => dispatch({ kind: "lost", update, endsNotice: true }), [dispatch]);
  const setStatus = useCallback((update: (s: DraftStatus) => DraftStatus) => dispatch({ kind: "status", update }), [dispatch]);
  const [draft, setDraft] = useState(stored);
  const [base, setBase] = useState(stored);
  const [seen, setSeen] = useState(stored);
  const [hasPending, setHasPending] = useState(false);
  if (stored !== seen) {
    setSeen(stored);
    const typed = draft.trim();
    if (typed === stored) {
      setBase(stored);
      setStatus((st) => (st === "notSaved" ? "ok" : st));
    } else if (!hasPending && typed === base) {
      setDraft(stored);
      setBase(stored);
    }
    const left = lost.filter((d) => d.text.trim() !== stored);
    if (left.length !== lost.length) {
      // The job now holds a lost text after all: it is not lost any more.
      setLost(() => left);
      if (left.length === 0) setStatus((st) => (st === "dropped" || st === "lostNotSaved" ? "ok" : st));
    }
  }
  const latest = useRef({ jobId: job.id, saveId, foreign, draft, base, onUpdate });
  const pending = useRef<readonly { text: string; gen: number }[]>([]);
  const expected = useRef(stored);
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    latest.current = { jobId: job.id, saveId, foreign, draft, base, onUpdate };
  });
  const lostRef = useRef(lost);
  useEffect(() => { lostRef.current = lost; }, [lost]);
  // A text the job holds is not lost (at mount too): remove it from what is kept. Before the subscription below, so its
  // replay never shows (and then removes) such a text: no render cascade at mount.
  useEffect(() => {
    removeLostTexts(saveId, [stored]);
  }, [saveId, stored]);
  useFollowLostTexts(saveId, setLost, removeLost);
  const refs = (): DraftRefs =>
    draftRefs({ latest, pending, expected, generation, mounted, setStatus, setDraft, setBase, setHasPending });
  // Mount and unmount only: the setters are stable (`useCallback` over a state setter).
  useEffect(() => {
    mounted.current = true;
    const unmountRefs = draftRefs({ latest, pending, expected, generation, mounted, setStatus, setDraft, setBase, setHasPending });
    return () => {
      mounted.current = false;
      flushDraft(unmountRefs);
    };
  }, [setStatus]);
  const endNotice = () => setStatus((st) => (st === "dropped" || st === "lostNotSaved" ? "ok" : st));
  return {
    draft,
    status,
    /** The texts this row could not save, newest first, as one read-only text (or null). */
    lostText: lost.length === 0 ? null : lost.map((d) => d.text).join("\n\n"),
    onChange: (value: string) => {
      latest.current = { ...latest.current, draft: value };
      setDraft(value);
      // A draft typed back to the stored text has nothing left unsaved; a new edit ends a dropped or restore notice.
      setStatus((st) => (value.trim() === base || st === "dropped" || st === "lostNotSaved" ? "ok" : st));
    },
    onBlur: () => flushDraft(refs()),
    /** An answer ends the dropped or restore notice; the offered text stays until dismissed. */
    clearDropped: endNotice,
    /** Removes the texts shown (a text kept since, and not shown yet, stays). */
    dismissLost: () => {
      const shown = lost.map((d) => d.text);
      removeLostTexts(saveId, shown);
      setLost((prev) => withoutTexts(prev, shown));
      endNotice();
    },
  };
}
