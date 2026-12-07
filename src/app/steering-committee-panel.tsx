"use client";

// Steering-committee editor surface (SP-E). i18n-aware (it is a surface — pure
// date math lives in steering-reminders.ts). All edits are immutable: every
// handler spreads a new SteeringCommittee. Mounted by workspace-section.tsx for
// both the modern and classic shells.

import { useMemo, useState } from "react";
import { type Lang, t, tPlural } from "./i18n";
import { ViewCallout } from "./view-callout";
import { ResourcePicker } from "./resource-picker";
import { resourceDisplayName } from "./resource-foundation";
import { dueInfoReminders, type InfoReminder, type ReminderTier } from "./steering-reminders";
import { ColumnResizeHandle, PrintButton, ResetColWidthsButton, ResetSizeButton } from "./task-manager-ui";
import { useResizable } from "./use-resizable";
import { useColumnResize } from "./use-column-resize";
import { VIEW_PANE_RESIZABLE_CLASS } from "./view-styles";
import { DataTable } from "./data-table";
import type { CommitteeMeeting, InfoSchedule, Resource, SteeringCommittee } from "./types";
import { Modal } from "./modal";
import { committeePushKey, type CommitteeReconcileTarget } from "./committee-calendar-reconcile";
import { MeetingReportPanel, type MeetingReportVersionUi } from "./meeting-report-panel";
import { committeeMemberEmails } from "./committee-report/report-recipients";
import type { MeetingReportBag } from "./use-meeting-report-actions";
import { Button } from "./button";
import { Input } from "./form-controls";
import { ROW_RULE_CLASS } from "./table-styles";
import { useRowTokens } from "./use-row-tokens";
import { RING_ROOM } from "./interaction-styles";

const MEETING_COL_WIDTHS = { date: 150, title: 240, location: 200 } as const;
type MeetingCol = keyof typeof MEETING_COL_WIDTHS;
const SCHEDULE_COL_WIDTHS = { label: 260, leadDays: 120 } as const;
type ScheduleCol = keyof typeof SCHEDULE_COL_WIDTHS;

const EMPTY_COMMITTEE: SteeringCommittee = {
  name: "",
  memberResourceIds: [],
  meetings: [],
  infoSchedules: [],
};

const nameOfMeeting = (m: CommitteeMeeting) => m.title || m.date;
const nameOfSchedule = (s: InfoSchedule) => s.label || String(s.id);

function nextMaxId(items: ReadonlyArray<{ id: number }>): number {
  return items.reduce((max, x) => Math.max(max, x.id), 0) + 1;
}

function DeleteCell({ lang, onClick, label }: { lang: Lang; onClick: () => void; label: string }) {
  return (
    <td className="text-right">
      <Button
        variant="secondary"
        size="xs"
        onClick={onClick}
        aria-label={`${t(lang, "delete")} – ${label}`}
      >
        {t(lang, "delete")}
      </Button>
    </td>
  );
}

/** Per-row "Push" cell — scopes an Outlook push to this one meeting/schedule.
 *  Row-unique accessible name (WCAG 2.4.6): "Push to Outlook – <label>".
 *  `busy` (this row is in-flight) drives the label; `disabled` (ANY push in
 *  flight) blocks the click so a concurrent-target press can't hit the hook's
 *  silent inFlightRef no-op. */
function PushRowCell({
  lang,
  onClick,
  label,
  busy,
  disabled,
}: {
  lang: Lang;
  onClick: () => void;
  label: string;
  busy: boolean;
  disabled: boolean;
}) {
  return (
    <td className="text-right print:hidden">
      <Button
        variant="secondary"
        size="xs"
        onClick={onClick}
        disabled={disabled}
        aria-label={`${t(lang, "committeePushOutlook")} – ${label}`}
      >
        {t(lang, busy ? "committeePushBusy" : "committeePushRow")}
      </Button>
    </td>
  );
}

const REMINDER_TIER_KEY: Record<ReminderTier, "committeeReminderOverdue" | "committeeReminderSoon" | "committeeReminderUpcoming"> = {
  now: "committeeReminderOverdue",
  soon: "committeeReminderSoon",
  upcoming: "committeeReminderUpcoming",
};

export interface SteeringCommitteePanelProps {
  lang: Lang;
  committee: SteeringCommittee | undefined;
  onChange: (next: SteeringCommittee | undefined) => void;
  resources: readonly Resource[];
  today: string;
  /** The Outlook push. When absent the button is hidden.
   *  Errors surface via toast (not inline), so no `error` field is threaded.
   *  `onPushRow` (optional) scopes a push to a single meeting / info-schedule
   *  row — when absent the per-row "Push" buttons are hidden. `pushingTarget` is
   *  the `committeePushKey` of the row currently pushing (or null when idle), so
   *  only the in-flight button shows busy — the rest stay enabled. */
  outlookPush?: { onPush: () => void; pushingTarget: string | null; onPushRow?: (target: CommitteeReconcileTarget) => void };
  /** Per-meeting status-report actions (save/email + AI/versions). When absent
   *  the per-meeting "Status report" button is hidden. */
  report?: MeetingReportBag;
  showHints?: boolean;
  isPopout?: boolean;
  onLearnMore?: (conceptId: string) => void;
}

export function SteeringCommitteePanel({
  lang,
  committee,
  onChange,
  resources,
  today,
  outlookPush,
  report,
  showHints,
  isPopout,
  onLearnMore,
}: SteeringCommitteePanelProps) {
  const c = committee ?? EMPTY_COMMITTEE;
  const [reportMeetingId, setReportMeetingId] = useState<number | null>(null);
  const [reportVersions, setReportVersions] = useState<readonly MeetingReportVersionUi[]>([]);
  const { ref: paneRef, reset: resetSize } = useResizable("aipm-cockpit:steering-size");
  const { ref: reportPaneRef, reset: resetReportSize } = useResizable("aipm-cockpit:committee-report-size");
  const closeReport = () => {
    setReportMeetingId(null);
    setReportVersions([]);
  };
  const meetingCols = useColumnResize<MeetingCol>("committeeMeetings", MEETING_COL_WIDTHS);
  const scheduleCols = useColumnResize<ScheduleCol>("committeeSchedules", SCHEDULE_COL_WIDTHS);
  const startMeetingResize = meetingCols.startColResize as (col: string, e: React.MouseEvent) => void;
  const startScheduleResize = scheduleCols.startColResize as (col: string, e: React.MouseEvent) => void;
  const resetCols = () => {
    meetingCols.resetColWidths();
    scheduleCols.resetColWidths();
  };

  // New-meeting / new-schedule draft state (kept local; commit on Add).
  const [meetingDraft, setMeetingDraft] = useState<{ date: string; title: string; agenda: string; location: string }>({
    date: today,
    title: "",
    agenda: "",
    location: "",
  });
  const [scheduleDraft, setScheduleDraft] = useState<{ label: string; leadDays: number }>({ label: "", leadDays: 0 });

  function update(patch: Partial<SteeringCommittee>) {
    onChange({ ...c, ...patch });
  }

  // --- Members ---------------------------------------------------------------
  // Re-validate ids against live resources; drop dangling ones from display.
  // Memoised so the member-token map below keeps its identity between renders.
  const memberRows = useMemo(
    () =>
      c.memberResourceIds
        .map((id) => resources.find((r) => r.id === id))
        .filter((r): r is Resource => !!r),
    [c.memberResourceIds, resources],
  );

  // §316 — row-unique names. A recurring committee meeting usually keeps one
  // title, two schedules can share a label, and two people can share a name, so
  // every per-row control is named by a token, never by the raw value.
  const memberTokens = useRowTokens(memberRows, resourceDisplayName);
  const meetingTokens = useRowTokens(c.meetings, nameOfMeeting);
  const scheduleTokens = useRowTokens(c.infoSchedules, nameOfSchedule);
  const meetingToken = (m: CommitteeMeeting) => meetingTokens.get(m.id) ?? nameOfMeeting(m);
  const scheduleToken = (s: InfoSchedule) => scheduleTokens.get(s.id) ?? nameOfSchedule(s);

  function addMember(id: number) {
    if (c.memberResourceIds.includes(id)) return;
    update({ memberResourceIds: [...c.memberResourceIds, id] });
  }

  function removeMember(id: number) {
    update({ memberResourceIds: c.memberResourceIds.filter((m) => m !== id) });
  }

  // --- Meetings --------------------------------------------------------------
  function addMeeting() {
    if (!meetingDraft.date) return;
    const meeting: CommitteeMeeting = {
      id: nextMaxId(c.meetings),
      date: meetingDraft.date,
      title: meetingDraft.title,
    };
    if (meetingDraft.agenda.trim()) meeting.agenda = meetingDraft.agenda;
    if (meetingDraft.location.trim()) meeting.location = meetingDraft.location;
    update({ meetings: [...c.meetings, meeting] });
    setMeetingDraft({ date: today, title: "", agenda: "", location: "" });
  }

  function patchMeeting(id: number, patch: Partial<CommitteeMeeting>) {
    update({ meetings: c.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  }

  function deleteMeeting(id: number) {
    const gone = c.meetings.find((m) => m.id === id);
    const meetings = c.meetings.filter((m) => m.id !== id);
    // A deleted meeting leaves `meetings`, so its pushed Outlook event id can no
    // longer be reconciled — stash it for the next push to delete + clear.
    if (gone?.outlookEventId) {
      update({ meetings, pendingDeleteEventIds: [...(c.pendingDeleteEventIds ?? []), gone.outlookEventId] });
    } else {
      update({ meetings });
    }
  }

  // --- Info schedules --------------------------------------------------------
  function addSchedule() {
    const schedule: InfoSchedule = {
      id: nextMaxId(c.infoSchedules),
      label: scheduleDraft.label,
      leadDays: Math.max(0, Math.round(scheduleDraft.leadDays || 0)),
    };
    update({ infoSchedules: [...c.infoSchedules, schedule] });
    setScheduleDraft({ label: "", leadDays: 0 });
  }

  function patchSchedule(id: number, patch: Partial<InfoSchedule>) {
    update({ infoSchedules: c.infoSchedules.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  }

  function deleteSchedule(id: number) {
    update({ infoSchedules: c.infoSchedules.filter((s) => s.id !== id) });
  }

  // --- Reminders -------------------------------------------------------------
  const reminders = dueInfoReminders(committee, today);
  const byTier: Record<ReminderTier, InfoReminder[]> = { now: [], soon: [], upcoming: [] };
  for (const r of reminders) byTier[r.tier].push(r);

  return (
    <div ref={paneRef} className={`${reportMeetingId === null ? "print-root " : ""}${VIEW_PANE_RESIZABLE_CLASS}`}>
      {onLearnMore && (
        <ViewCallout
          view="steering-committee"
          lang={lang}
          showHints={showHints !== false}
          isPopout={!!isPopout}
          onLearnMore={onLearnMore}
        />
      )}
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <h2 className="text-lg font-medium text-foreground">{t(lang, "committeeTitle")}</h2>
        <div className="flex items-center gap-2 print:hidden">
          <PrintButton lang={lang} />
          <ResetColWidthsButton onClick={resetCols} lang={lang} />
          <ResetSizeButton onClick={resetSize} lang={lang} />
        </div>
      </div>

      <div className="min-h-[240px] flex-1 overflow-auto">
        <div className="flex flex-col gap-6 p-3">
        {/* Name */}
        <section>
          <label htmlFor="committee-name" className="mb-1 block text-sm font-medium text-foreground">
            {t(lang, "committeeName")}
          </label>
          <Input
            id="committee-name"
            type="text"
            size="xs"
            value={c.name}
            maxLength={200}
            onChange={(e) => update({ name: e.target.value })}
            aria-label={t(lang, "committeeName")}
            className="w-full max-w-md"
          />
        </section>

        {/* Members */}
        <section>
          <h3 className="mb-2 text-sm font-medium text-foreground">{t(lang, "committeeMembers")}</h3>
          {memberRows.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {memberRows.map((r) => {
                const name = resourceDisplayName(r);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-2 rounded-md border border-line bg-surface px-2.5 py-1.5">
                    <span className="text-sm text-foreground">{name}</span>
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => removeMember(r.id)}
                      aria-label={`${t(lang, "remove")} – ${memberTokens.get(r.id) ?? name}`}
                    >
                      {t(lang, "remove")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="max-w-md">
            <ResourcePicker
              lang={lang}
              value={{ name: "", email: "", resourceId: null }}
              resources={resources}
              contacts={[]}
              placeholder={t(lang, "committeeAddMember")}
              aria-label={t(lang, "committeeAddMember")}
              onChange={(next) => {
                if (next.resourceId != null) addMember(next.resourceId);
              }}
            />
          </div>
        </section>

        {/* Meetings */}
        <section>
          <h3 className="mb-2 text-sm font-medium text-foreground">{t(lang, "committeeMeetings")}</h3>
          {c.meetings.length > 0 && (
            <DataTable className="mb-2 w-full text-sm" head={<>
                <tr className="text-left">
                  <th className="relative px-3 py-2" style={{ width: meetingCols.colWidths.date, minWidth: meetingCols.colWidths.date }}>
                    {t(lang, "committeeMeetingDate")}
                    <ColumnResizeHandle col="date" onMouseDown={startMeetingResize} />
                  </th>
                  <th className="relative px-3 py-2" style={{ width: meetingCols.colWidths.title, minWidth: meetingCols.colWidths.title }}>
                    {t(lang, "committeeMeetingTitle")}
                    <ColumnResizeHandle col="title" onMouseDown={startMeetingResize} />
                  </th>
                  <th className="relative px-3 py-2" style={{ width: meetingCols.colWidths.location, minWidth: meetingCols.colWidths.location }}>
                    {t(lang, "committeeMeetingLocation")}
                    <ColumnResizeHandle col="location" onMouseDown={startMeetingResize} />
                  </th>
                  {report && !isPopout && <th className="px-3 py-2" />}
                  {outlookPush?.onPushRow && <th className="px-3 py-2 print:hidden" />}
                  <th className="px-3 py-2" />
                </tr>
              </>}>
                {c.meetings.map((m) => (
                  <tr key={m.id} className={ROW_RULE_CLASS}>
                    <td className="py-1">
                      <Input
                        type="date"
                        size="xs"
                        value={m.date}
                        onChange={(e) => patchMeeting(m.id, { date: e.target.value })}
                        aria-label={`${t(lang, "committeeMeetingDate")} – ${meetingToken(m)}`}
                      />
                    </td>
                    <td>
                      <Input
                        type="text"
                        size="xs"
                        value={m.title}
                        maxLength={200}
                        onChange={(e) => patchMeeting(m.id, { title: e.target.value })}
                        aria-label={`${t(lang, "committeeMeetingTitle")} – ${meetingToken(m)}`}
                        className="w-full"
                      />
                    </td>
                    <td>
                      <Input
                        type="text"
                        size="xs"
                        value={m.location ?? ""}
                        maxLength={300}
                        onChange={(e) => patchMeeting(m.id, { location: e.target.value })}
                        aria-label={`${t(lang, "committeeMeetingLocation")} – ${meetingToken(m)}`}
                        className="w-full"
                      />
                    </td>
                    {report && !isPopout && (
                      <td className="text-right">
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={async () => {
                            setReportMeetingId(m.id);
                            setReportVersions(report.tursoActive ? await report.loadVersions(m.id) : []);
                          }}
                          aria-label={`${t(lang, "reportStatusReport")} – ${meetingToken(m)}`}
                        >
                          {t(lang, "reportStatusReport")}
                        </Button>
                      </td>
                    )}
                    {outlookPush?.onPushRow && (
                      <PushRowCell
                        lang={lang}
                        onClick={() => outlookPush.onPushRow!({ kind: "meeting", id: m.id })}
                        label={meetingToken(m)}
                        busy={outlookPush.pushingTarget === committeePushKey({ kind: "meeting", id: m.id })}
                        disabled={outlookPush.pushingTarget !== null}
                      />
                    )}
                    <DeleteCell lang={lang} onClick={() => deleteMeeting(m.id)} label={meetingToken(m)} />
                  </tr>
                ))}
            </DataTable>
          )}
          <div className="flex flex-wrap items-end gap-2">
            <Input
              type="date"
              size="xs"
              value={meetingDraft.date}
              onChange={(e) => setMeetingDraft((d) => ({ ...d, date: e.target.value }))}
              aria-label={t(lang, "committeeMeetingDate")}
            />
            <Input
              type="text"
              size="xs"
              value={meetingDraft.title}
              maxLength={200}
              placeholder={t(lang, "committeeMeetingTitle")}
              onChange={(e) => setMeetingDraft((d) => ({ ...d, title: e.target.value }))}
              aria-label={t(lang, "committeeMeetingTitle")}
              className="min-w-[12rem]"
            />
            <Input
              type="text"
              size="xs"
              value={meetingDraft.location}
              maxLength={300}
              placeholder={t(lang, "committeeMeetingLocation")}
              onChange={(e) => setMeetingDraft((d) => ({ ...d, location: e.target.value }))}
              aria-label={t(lang, "committeeMeetingLocation")}
              className="min-w-[10rem]"
            />
            <Button size="xs" onClick={addMeeting}>
              + {t(lang, "committeeAddMeeting")}
            </Button>
          </div>
        </section>

        {/* Info schedules */}
        <section>
          <h3 className="mb-2 text-sm font-medium text-foreground">{t(lang, "committeeInfoSchedules")}</h3>
          {c.infoSchedules.length > 0 && (
            <DataTable className="mb-2 w-full text-sm" head={<>
                <tr className="text-left">
                  <th className="relative px-3 py-2" style={{ width: scheduleCols.colWidths.label, minWidth: scheduleCols.colWidths.label }}>
                    {t(lang, "committeeScheduleLabel")}
                    <ColumnResizeHandle col="label" onMouseDown={startScheduleResize} />
                  </th>
                  <th className="relative px-3 py-2" style={{ width: scheduleCols.colWidths.leadDays, minWidth: scheduleCols.colWidths.leadDays }}>
                    {t(lang, "committeeScheduleLeadDays")}
                    <ColumnResizeHandle col="leadDays" onMouseDown={startScheduleResize} />
                  </th>
                  {outlookPush?.onPushRow && <th className="px-3 py-2 print:hidden" />}
                  <th className="px-3 py-2" />
                </tr>
              </>}>
                {c.infoSchedules.map((s) => (
                  <tr key={s.id} className={ROW_RULE_CLASS}>
                    <td className="py-1">
                      <Input
                        type="text"
                        size="xs"
                        value={s.label}
                        maxLength={200}
                        onChange={(e) => patchSchedule(s.id, { label: e.target.value })}
                        aria-label={`${t(lang, "committeeScheduleLabel")} – ${scheduleToken(s)}`}
                        className="w-full"
                      />
                    </td>
                    <td>
                      <Input
                        type="number"
                        size="xs"
                        min={0}
                        value={s.leadDays}
                        onChange={(e) => patchSchedule(s.id, { leadDays: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
                        aria-label={`${t(lang, "committeeScheduleLeadDays")} – ${scheduleToken(s)}`}
                        className="w-24"
                      />
                    </td>
                    {outlookPush?.onPushRow && (
                      <PushRowCell
                        lang={lang}
                        onClick={() => outlookPush.onPushRow!({ kind: "schedule", id: s.id })}
                        label={scheduleToken(s)}
                        busy={outlookPush.pushingTarget === committeePushKey({ kind: "schedule", id: s.id })}
                        disabled={outlookPush.pushingTarget !== null}
                      />
                    )}
                    <DeleteCell lang={lang} onClick={() => deleteSchedule(s.id)} label={scheduleToken(s)} />
                  </tr>
                ))}
            </DataTable>
          )}
          <div className="flex flex-wrap items-end gap-2">
            <Input
              type="text"
              size="xs"
              value={scheduleDraft.label}
              maxLength={200}
              placeholder={t(lang, "committeeScheduleLabel")}
              onChange={(e) => setScheduleDraft((d) => ({ ...d, label: e.target.value }))}
              aria-label={t(lang, "committeeScheduleLabel")}
              className="min-w-[12rem]"
            />
            <Input
              type="number"
              size="xs"
              min={0}
              value={scheduleDraft.leadDays}
              onChange={(e) => setScheduleDraft((d) => ({ ...d, leadDays: Math.max(0, Math.round(Number(e.target.value) || 0)) }))}
              aria-label={t(lang, "committeeScheduleLeadDays")}
              className="w-24"
            />
            <Button size="xs" onClick={addSchedule}>
              + {t(lang, "committeeAddSchedule")}
            </Button>
          </div>
        </section>

        {/* Reminders (read-only) */}
        <section>
          <h3 className="mb-2 text-sm font-medium text-foreground">{t(lang, "committeeReminders")}</h3>
          {reminders.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t(lang, "committeeRemindersNone")}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {(["now", "soon", "upcoming"] as const).map((tier) =>
                byTier[tier].length === 0 ? null : (
                  <div key={tier}>
                    <h4 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {t(lang, REMINDER_TIER_KEY[tier])}
                    </h4>
                    <ul className="flex flex-col gap-1">
                      {byTier[tier].map((r) => (
                        <li
                          key={`${r.meetingId}:${r.scheduleId}`}
                          className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-foreground"
                        >
                          {t(lang, "actionCommitteeInfoTitle", r.label, r.meetingTitle)}
                          {" — "}
                          {tPlural(lang, "actionCommitteeInfoWhy", r.daysLeft, r.dueDate, r.meetingTitle, r.daysLeft)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
              )}
            </div>
          )}
        </section>

        {/* Push to Outlook (hidden while the prop is absent) */}
        {outlookPush ? (
          <section>
            <Button
              variant="secondary"
              size="xs"
              onClick={outlookPush.onPush}
              disabled={outlookPush.pushingTarget !== null}
            >
              {t(lang, outlookPush.pushingTarget === committeePushKey() ? "committeePushBusy" : "committeePushOutlook")}
            </Button>
          </section>
        ) : null}
        </div>
      </div>

      {report && reportMeetingId !== null
        ? (() => {
            const m = c.meetings.find((mm) => mm.id === reportMeetingId);
            if (!m) return null;
            const title = `${t(lang, "reportStatusReport")} – ${meetingToken(m)}`;
            return (
              // appUndoOff: the app undo hotkey stays out of the WHOLE report dialog, its root included (AI-04) —
              // a Ctrl+Z on one of its buttons, or on the root a click focuses, would otherwise undo a stored
              // report under the draft.
              <Modal open onClose={closeReport} ariaLabel={title} align="center" appUndoOff>
                {/* print-root so @media print isn't blank; the panel behind drops
                    its own print-root while this modal is open (see root div) so
                    only the report prints. Resizable + reset/print/cancel chrome. */}
                <div
                  ref={reportPaneRef}
                  className="print-root flex h-[600px] min-h-[320px] max-h-[85vh] min-w-[320px] w-[min(90vw,720px)] resize flex-col overflow-auto rounded-lg border border-line bg-surface p-4"
                >
                  <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
                    {/* ★★ NO help icon, deliberately — and this one was a WIRE
                        candidate downgraded on re-review, so the evidence is
                        recorded rather than the verdict alone. The candidate was
                        feature-steering, whose subject is the committee RECORD:
                        name, members, the meeting schedule (date, title, agenda,
                        location), the information-schedule lead-days, the Action
                        Center pack reminders and the Outlook push. This dialog is
                        none of that — it is a per-meeting STATUS REPORT editor:
                        rich-text body, recipients seeded from committee members,
                        Send via M365, AI Generate, and a version list with a line
                        diff and Restore.
                        Measured over all 69 help bodies at 69/69 resolved,
                        "status report" matches 0. The broader "report" matches 12,
                        every one a different sense (the Reports nav entry, the
                        Reports tab, task statistics, Planning's utilization
                        pop-out, and several as a plain verb) — none this dialog's.
                        ★★ THE TRAP: feature-steering's one adjacent noun is the
                        "information pack" that circulates N working days before a
                        meeting. That is the lead-day REMINDER RULE (an
                        InfoSchedule is a label plus leadDays, nothing more), NOT
                        the stored MeetingReport, and no code connects the two.
                        Conflating them is the mistake this comment exists to
                        prevent.
                        Also rejected, each for its own reason: concept-steering
                        (the governance CONCEPT, equally silent on any report);
                        feature-version-history (append-only FULL-WORKSPACE
                        versions — a different subject from this dialog's
                        per-meeting report snapshots; ★ note both are Turso-gated,
                        so backend availability does NOT separate them and an
                        earlier draft of this comment wrongly said it did —
                        loadVersions here is called only when report.tursoActive);
                        feature-rich-text (it enumerates the seven rich fields and
                        a meeting report body is not one of them); feature-reports
                        (Reports is a read-mostly view — only the forecast's
                        scenarios, target and proposal edit anything there, the
                        opposite of this dialog).
                        See docs/open-followups.md §456. */}
                    <h2 className="text-sm font-semibold text-foreground">{title}</h2>
                    <div className="flex items-center gap-2 print:hidden">
                      <PrintButton lang={lang} />
                      <ResetSizeButton onClick={resetReportSize} lang={lang} />
                      <Button variant="secondary" size="xs" onClick={closeReport}>
                        {t(lang, "cancel")}
                      </Button>
                    </div>
                  </div>
                  <div className={`min-h-0 flex-1 overflow-auto ${RING_ROOM}`}>
                    <MeetingReportPanel
                      lang={lang}
                      report={m.report}
                      recipients={committeeMemberEmails(c, resources)}
                      onSave={(html, opts) => report.onSaveReport(m.id, html, opts)}
                      onSend={(recips) => report.onSendReport(m.id, recips)}
                      m365Configured={report.m365Configured}
                      sendBusy={report.sendBusyMeetingId === m.id}
                      isPopout={isPopout}
                      aiConfigured={report.aiConfigured}
                      onGenerate={() => report.onGenerateReport(m.id)}
                      onCancelGenerate={report.onCancelGenerateReport}
                      generateBusy={report.generateBusyMeetingId === m.id}
                      versions={reportVersions}
                      onRestore={(versionId) => report.onRestore(m.id, versionId)}
                      restoreBusyId={report.restoreBusyId}
                      // AI-04 — the proposal is held by the report hook, so it survives this dialog closing.
                      proposal={report.getProposal(m.id)}
                      onTaken={(indices) => report.markTaken(m.id, indices)}
                      onDiscardProposal={() => report.discardProposal(m.id)}
                      onRestorePrevious={() => report.onRestorePrevious(m.id)}
                    />
                  </div>
                </div>
              </Modal>
            );
          })()
        : null}
    </div>
  );
}
