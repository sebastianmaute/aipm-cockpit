"use client";

// Projects management view — a presentational portfolio panel.
//
// Lists every registered project and exposes per-project actions:
//   • current row     → Edit (opens the shared ProjectForm prefilled) +
//                       Export (a small menu of the real export formats).
//   • non-current row → Switch (loads that project) + the destructive action:
//                       Delete on a file backend, Archive on Turso.
//
// Edit/Export are offered ONLY on the current project because only its
// workspace is in memory — non-current rows get Switch instead.
//
// ★★ THE DESTRUCTIVE ACTION IS ON THE NON-CURRENT ROWS, NOT THE CURRENT ONE
// (see the guard comment beside the buttons below): you must not be able to
// delete or archive the project you are working in out from under yourself.
// This comment claimed the exact opposite — "current row → … Delete" — until
// 2026-08-06, and a Help entry was written FROM it, telling users to look for
// Delete on the row that does not have it and describing the rows that do as
// offering "Switch alone". A stale comment is a source that reads as
// authoritative; correct it where you disprove it.
//
// This component is purely presentational: every side-effect (switch, create,
// update, delete, export, load-from-file) is delegated to a callback prop. The
// create/edit ProjectForm is hosted internally in a shared Modal; the only
// local state is which modal is open and (in create mode) the chosen file
// format for the new project.

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { type Contact } from "./contacts";
import { CreateProjectWizard } from "./create-project-wizard";
import { type ExportFormat } from "./export";
import { useExportExtras } from "./export-extras-context";
import type { ForecastDecisionSource } from "./forecast-decision";
import { type FeatureModuleId } from "./feature-modules";
import { type NewProjectOpts } from "./new-project-workspace";
import { t, type Lang } from "./i18n";
import { ProjectEditModal, ProjectModalShell } from "./project-edit-modal";
import { browserProjectIn, type ProjectRegistryEntry } from "./projects-registry";
import { buildRowTokens, rowLabel } from "./row-tokens";
import { type Settings } from "./settings-types";
import { getTursoConfig } from "./turso-config";
import { TursoProjectPicker } from "./turso-project-picker";
import { ResetSizeButton } from "./task-manager-ui";
import { TypeToConfirmDialog } from "./type-to-confirm-dialog";
import { useConfirm } from "./confirm-dialog";
import { useFsaSupported } from "./use-fsa-supported";
import { useResizable } from "./use-resizable";
import { CENTERED_WIDE_PANE_CLASS } from "./view-styles";
import { PopoverPanel } from "./popover-panel";
import { EmptyState } from "./empty-state";
import { Button } from "./button";
import { ToggleButton } from "./toggle-button";
import { type ProjectMeta, type Resource } from "./types";
import { KEY_FACT_IDS, keyFactCompleteness } from "./project-key-facts";
import { loadKeyFactsSnapshots } from "./project-key-facts-cache";
import { KeyFactsBanner, KeyFactsMeter, type KeyFactsRowState } from "./project-key-facts-meter";

/** File formats a brand-new project's workspace can be created in.
 *  The create flow is delegated to CreateProjectForm which owns this list. */
type CreateFormat = "json" | "csv" | "md";

/** Real export formats offered for the current project (export.ts ExportFormat). */
const EXPORT_FORMATS: ExportFormat[] = ["csv", "md", "pdf", "docx", "xlsx", "pptx"];

const EXPORT_FORMAT_LABEL: Record<ExportFormat, string> = {
  csv: "CSV",
  md: "Markdown",
  pdf: "PDF",
  docx: "Word (.docx)",
  xlsx: "Excel (.xlsx)",
  pptx: "PowerPoint (.pptx)",
};

export interface ProjectsPanelProps {
  projects: ProjectRegistryEntry[];
  currentProjectId: string | null;
  /** The active project's metadata (for edit prefill + richer display). */
  currentProject?: ProjectMeta;
  /** Suggestions for the ProjectForm key-stakeholder inputs. */
  stakeholderNames: string[];
  /** Address book for the ProjectForm contact picker. */
  addressBook: Contact[];
  /** Registry resources for the link-only contact-person picker. */
  resources: readonly Resource[];
  /** Current settings (for the backend-config modal opened from the selector). */
  settings: Settings;
  /** Persist edited settings (IntegrationsSection emits a full next value). */
  onChangeSettings: (s: Settings) => void;
  lang: Lang;
  onSwitch: (id: string) => void;
  onCreate: (meta: ProjectMeta, format: CreateFormat, opts?: NewProjectOpts) => void;
  /** Save edited metadata back to the current project. */
  onUpdateCurrent: (meta: ProjectMeta) => void;
  /** The current project's enabled functions (feature modules). */
  features: readonly FeatureModuleId[];
  /** Commit an edited functions set — called only when Save changed it. */
  onCommitFeatures: (features: FeatureModuleId[]) => void;
  /** The stored Monte Carlo switch (§502); absent hides it in Edit project (Forecast view disabled, or a popout). */
  simulation?: boolean;
  /** Commit an edited switch — called only when Save changed it. */
  onCommitSimulation?: (on: boolean) => void;
  /** De-register a project (the confirm dialog is handled here). */
  onDelete: (id: string) => void;
  /** Export the CURRENT project's workspace in the given format, with this window's forecast decision source (§502). */
  onExportCurrent: (format: string, forecastDecision?: ForecastDecisionSource) => void;
  onLoadFromFile: () => void;
  /** File mode + Turso configured: copy the current project into a new Turso
   *  project and switch the portfolio to Turso. */
  onMigrateToTurso: () => void;
  /** Storage backend kind. In "turso" mode the destructive per-row action is
   *  Archive (soft-delete) and an "Archived projects" subsection becomes
   *  available; in "file" mode the panel behaves exactly as in Phase 1. */
  mode: "file" | "turso";
  /** Turso-mode only: archived projects to reveal under "Show archived". */
  archivedProjects?: ProjectRegistryEntry[];
  onArchive?: (id: string) => void;
  onRestore?: (id: string) => void;
  onHardDelete?: (id: string) => void;
  /** Turso-mode only: each listed project's LIVE metadata, keyed by project id.
   *  The shared DB's project list already carries full meta, so a non-current
   *  row found here is measured from it instead of from the per-device
   *  key-facts cache. Absent (file mode) → non-current rows read the cache. */
  liveMetaById?: ReadonlyMap<string, ProjectMeta>;
  /** Loads the demo project. The entry renders only when this is passed, so a
   *  caller that must not offer it (a popout) simply omits it. */
  onLoadDemo?: () => void;
  /** §706 — Settings -> Functions asks for Edit project, focused on Functions: a monotonic number,
   *  `null`/absent = no request. See the reconcile in the body for why the last-seen value is seeded
   *  with a sentinel. */
  projectFunctionsRequest?: number | null;
  /** Called once per request after it was acted on, so the owner clears it back to `null`. */
  onProjectFunctionsRequestConsumed?: () => void;
}

type ModalState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit" };

// The customer `<dt>`/`<dd>` pair is shared between the current-row and
// non-current-row `<dl>` blocks, one reading `currentProject.customer` live
// and the other reading the cached `keyFacts.customer` — same markup, two
// call sites. One small component picks the value; the caller decides which
// source it is (live meta vs. cached snapshot) and gates on blankness
// exactly as each did before, so there is no visual change.
function CustomerFact({ lang, customer }: { lang: Lang; customer: string }) {
  if (!customer) return null;
  return (
    <div className="flex gap-1">
      <dt className="font-medium">{t(lang, "projectCustomer")}:</dt>
      <dd>{customer}</dd>
    </div>
  );
}

export function ProjectsPanel({
  projects,
  currentProjectId,
  currentProject,
  stakeholderNames,
  addressBook,
  resources,
  settings,
  onChangeSettings,
  lang,
  onSwitch,
  onCreate,
  onUpdateCurrent,
  features,
  onCommitFeatures,
  simulation,
  onCommitSimulation,
  onDelete,
  onExportCurrent,
  onLoadFromFile,
  onMigrateToTurso,
  mode,
  archivedProjects,
  onArchive,
  onRestore,
  onHardDelete,
  liveMetaById,
  onLoadDemo,
  projectFunctionsRequest = null,
  onProjectFunctionsRequestConsumed,
}: ProjectsPanelProps) {
  // §502 part 4 — this window's decision source (main window or popout); absent with the simulation off.
  const { forecastDecision } = useExportExtras();
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  // §706 — a Functions request. ★ This panel MOUNTS FRESH when the view switches to it, so the
  // last-seen request is seeded `null`, NEVER the live prop: seeding the live value would make a
  // pending request look already handled and the dialog would silently never open (AGENTS.md
  // "Remount-swallow"). Reconciled during render (set-state-in-effect is banned); the consume
  // callback calls a prop, so it may run in an effect.
  const [handledFunctionsRequest, setHandledFunctionsRequest] = useState<number | null>(null);
  const [focusFunctions, setFocusFunctions] = useState(false);
  if (projectFunctionsRequest !== null && projectFunctionsRequest !== handledFunctionsRequest) {
    setHandledFunctionsRequest(projectFunctionsRequest);
    if (currentProject) {
      setFocusFunctions(true);
      setModal({ mode: "edit" });
    }
  }
  const consumedFunctionsRequestRef = useRef<number | null>(null);
  useEffect(() => {
    if (projectFunctionsRequest === null || consumedFunctionsRequestRef.current === projectFunctionsRequest) return;
    consumedFunctionsRequestRef.current = projectFunctionsRequest;
    onProjectFunctionsRequestConsumed?.();
  }, [projectFunctionsRequest, onProjectFunctionsRequestConsumed]);

  // Per-row key-fact state (spec §5.3/§5.4). The CURRENT project is measured live
  // from memory and never reads the cache. A non-current row is measured live
  // too when `liveMetaById` carries its meta (Turso mode — the shared project
  // list holds every project's meta); otherwise (file mode) it reads its
  // per-device snapshot, and a missing snapshot is UNKNOWN — never "0 of 11".
  // ★ read the whole device cache ONCE per render (`loadKeyFactsSnapshots`)
  // rather than once per non-current row — each read parses and validates the
  // entire stored map, so a per-row call re-did that work N times.
  // ★ while the CURRENT row's meta hasn't loaded yet, it is simply left out
  // of the map (no "unknown" entry) — rendering "Key facts not measured here"
  // there would misleadingly imply a per-device gap; it is really just not
  // loaded YET, and the current row never reads the cache either way.
  const keyFactsByRow = useMemo(() => {
    const snapshots = loadKeyFactsSnapshots();
    const byId = new Map<string, { state: KeyFactsRowState; customer: string }>();
    for (const p of projects) {
      if (p.id === currentProjectId) {
        if (currentProject) {
          const c = keyFactCompleteness(currentProject);
          byId.set(p.id, { state: { kind: "measured", ...c }, customer: currentProject.customer });
        }
        continue;
      }
      const live = liveMetaById?.get(p.id);
      if (live) {
        const c = keyFactCompleteness(live);
        byId.set(p.id, { state: { kind: "measured", ...c }, customer: live.customer });
        continue;
      }
      const snap = snapshots[p.id];
      byId.set(
        p.id,
        snap
          ? { state: { kind: "measured", filled: snap.filled, total: KEY_FACT_IDS.length, missing: snap.missing }, customer: snap.customer }
          : { state: { kind: "unknown", total: KEY_FACT_IDS.length }, customer: "" },
      );
    }
    return byId;
  }, [projects, currentProjectId, currentProject, liveMetaById]);
  const confirm = useConfirm();
  const tursoConfigured = !!getTursoConfig(
    settings.integrations?.turso?.databaseUrl,
    settings.integrations?.turso?.authToken,
  );
  const { ref: paneSizeRef, reset: resetPaneSize } = useResizable("aipm-cockpit:projects-pane-size");
  const [exportMenuId, setExportMenuId] = useState<string | null>(null);
  // Portaled + `fixed` (PopoverPanel) so the project list's `overflow-auto`
  // scroller cannot clip the lower formats, and it flips above the trigger when
  // there is no room below. `onClose` must be stable for PopoverPanel.
  const exportTriggerRef = useRef<HTMLButtonElement>(null);
  const closeExportMenu = useCallback(() => setExportMenuId(null), []);
  const [showArchived, setShowArchived] = useState(false);
  const [hardDeleteTarget, setHardDeleteTarget] =
    useState<ProjectRegistryEntry | null>(null);
  const [tursoPickerOpen, setTursoPickerOpen] = useState(false);
  // ★★ Ids for the two Turso buttons' `aria-describedby` targets. Minted with
  // `useId` rather than hand-rolled strings: this panel renders TWO of them and
  // can itself appear more than once in a tree, so a literal id would collide
  // and point every button at whichever node the document happened to hold
  // first. See the hint block beside each button for what they describe.
  const loadFromTursoHintId = useId();
  const migrateToTursoHintId = useId();
  // One source per hint, consumed by BOTH the wrapper's `title` (the sighted
  // mouse user's tooltip) and the `sr-only` description node — so the two can
  // never drift apart.
  const loadFromTursoHint = tursoConfigured
    ? t(lang, "projectLoadFromTursoHint")
    : t(lang, "projectTursoNotConfigured");
  const migrateToTursoHint = tursoConfigured
    ? t(lang, "projectMigrateToTursoHint")
    : t(lang, "projectTursoNotConfigured");
  // §574 — Firefox/Safari have no File System Access open picker. Disable
  // "Load from file" there and name the BROWSER limitation, same wrapper
  // contract as the two Turso buttons above.
  const fsaSupported = useFsaSupported();
  const fsaHintId = useId();
  // The local demo rewrites the ONE browser store, so it is disabled while a listed project
  // already uses it (the create refuses then too). Turso-mode rows are Turso projects, which the
  // demo never touches there. Same wrapper contract as the two Turso buttons above.
  const demoBlocker = browserProjectIn(projects);
  const demoHint = demoBlocker ? t(lang, "demoLocalBlocked", demoBlocker.name) : undefined;
  const demoHintId = useId();
  // Archived-row control names (Restore / Delete permanently) collide
  // unconditionally otherwise — every archived row emits the identical bare
  // verb (§276). ProjectRegistryEntry.id is a string, so `useRowTokens`
  // (constrained to `{ id: number }`) doesn't fit here; call `buildRowTokens`
  // (generic over `Id`) directly and own the memo.
  const archivedTokens = useMemo(
    () => buildRowTokens((archivedProjects ?? []).map((p) => ({ id: p.id, name: p.name }))),
    [archivedProjects],
  );
  // ★ The ACTIVE list needs its own map (§309). Two active projects can share a
  // display name exactly as two archived ones can — both lists are fed from the
  // same registry — so the raw `p.name` qualifier these three controls used was
  // a conditional collision. `ProjectRegistryEntry.id` is a string, so
  // `useRowTokens` (constrained to `{ id: number }`) does not fit; call
  // `buildRowTokens` directly, exactly as the archived half does.
  const activeTokens = useMemo(
    () => buildRowTokens(projects.map((p) => ({ id: p.id, name: p.name }))),
    [projects],
  );

  const isTurso = mode === "turso";

  const closeModal = () => {
    setFocusFunctions(false);
    setModal({ mode: "closed" });
  };

  const openCreate = () => setModal({ mode: "create" });

  const handleDelete = async (id: string) => {
    if (await confirm({ message: t(lang, "projectsDeleteConfirm") })) onDelete(id);
  };

  const handleArchive = async (id: string) => {
    if (await confirm({ message: t(lang, "projectsArchiveConfirm") })) onArchive?.(id);
  };

  const handleCreate = (
    meta: ProjectMeta,
    format: CreateFormat,
    opts: NewProjectOpts,
  ) => {
    onCreate(meta, format, opts);
    closeModal();
  };

  const handleEditSubmit = (meta: ProjectMeta, nextFeatures: FeatureModuleId[] | null, nextSimulation: boolean | null) => {
    onUpdateCurrent(meta);
    if (nextFeatures !== null) onCommitFeatures(nextFeatures);
    if (nextSimulation !== null) onCommitSimulation?.(nextSimulation);
    closeModal();
  };

  const handleExport = (format: ExportFormat) => {
    setExportMenuId(null);
    onExportCurrent(format, forecastDecision);
  };

  return (
    <div ref={paneSizeRef} className={`${CENTERED_WIDE_PANE_CLASS} text-foreground`}>
      {/* Header --------------------------------------------------------- */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <h2 className="text-lg font-semibold text-ui-dark-blue dark:text-ui-light-grey">
          {t(lang, "projectsTitle")}
        </h2>
        <div className="flex items-center gap-2">
          {isTurso && (
            // Label PINNED to what pressed=true enables (archived shown), so
            // aria-pressed announces the correct state — WCAG 4.1.2 (the
            // pin-the-enabled-label rule ToggleButton bakes in).
            <ToggleButton lang={lang} pressed={showArchived} onToggle={() => setShowArchived((v) => !v)}>
              {t(lang, "projectsShowArchived")}
            </ToggleButton>
          )}
          {!isTurso && (
            // Same wrapper contract as Load-from-Turso below — read the block
            // comment there for why the hint, the cursor and the pointer-events
            // opt-out all sit at the call site rather than on `button.tsx`.
            <span
              className={`inline-flex${fsaSupported ? "" : " cursor-not-allowed"}`}
              title={fsaSupported ? undefined : t(lang, "storageFsaUnsupported")}
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={!fsaSupported}
                onClick={onLoadFromFile}
                aria-describedby={fsaSupported ? undefined : fsaHintId}
                className="disabled:pointer-events-none"
              >
                {t(lang, "projectSwitcherLoadFile")}
              </Button>
              {!fsaSupported && (
                <span id={fsaHintId} className="sr-only">
                  {t(lang, "storageFsaUnsupported")}
                </span>
              )}
            </span>
          )}
          {!isTurso && (
            // ★★ The hint rides this WRAPPER, not the Button. A `disabled`
            // button dispatches no mouse events, so a `title` on it never
            // surfaces — the explanation of why it is disabled would be
            // unreachable on the control it explains. Rendering disabled rather
            // than hiding is deliberate: a hidden button never teaches the user
            // the capability exists. `aria-disabled` is NOT a substitute — it
            // still fires onClick.
            //
            // ★★★ THE WRAPPER ONLY WORKS BECAUSE OF `disabled:pointer-events-none`
            // ON THE BUTTON. The span has ZERO uncovered hit area (its only
            // child is the button), and a disabled button is still hit-testable
            // by default — so whether the pointer ever reaches the title-bearing
            // span is left to each browser's own title lookup. Dropping the
            // button out of hit-testing makes it fall through deterministically.
            // ★ CONSEQUENCE: an element with no pointer events cannot style a
            // cursor either, so `button.tsx`'s `disabled:cursor-not-allowed`
            // goes INERT here — the wrapper carries the cursor instead, gated on
            // the same condition. Both changes are made HERE, never in the
            // shared primitive, which every other disabled button rides.
            // ★ Nothing in the unit suite can verify the reachability itself:
            // jsdom has no layout and renders no native tooltips. The tests
            // below pin the CLASSES and the `aria-describedby` wiring only; the
            // hover behaviour is owed a browser eye-verify.
            //
            // ★★ And `title` is mouse-hover-only — a disabled button is not
            // focusable, so there is no keyboard route to it at all, and it is
            // unreachable on touch. `aria-describedby` IS exposed on a disabled
            // control and OUTRANKS `title` as the accessible description, so the
            // sr-only node below is what actually reaches AT. The `title` stays
            // for the sighted mouse user.
            <span
              className={`inline-flex${tursoConfigured ? "" : " cursor-not-allowed"}`}
              title={loadFromTursoHint}
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={!tursoConfigured}
                onClick={() => setTursoPickerOpen(true)}
                aria-describedby={loadFromTursoHintId}
                className="disabled:pointer-events-none"
              >
                {t(lang, "projectLoadFromTurso")}
              </Button>
              <span id={loadFromTursoHintId} className="sr-only">
                {loadFromTursoHint}
              </span>
            </span>
          )}
          {/* `currentProject` stays a RENDER gate: with no project there is
              nothing to move, so a permanently disabled control is noise. */}
          {!isTurso && currentProject && (
            // Same wrapper contract as Load-from-Turso above — read the block
            // comment there for why the hint, the cursor and the pointer-events
            // opt-out all sit at the call site rather than on `button.tsx`.
            <span
              className={`inline-flex${tursoConfigured ? "" : " cursor-not-allowed"}`}
              title={migrateToTursoHint}
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={!tursoConfigured}
                onClick={onMigrateToTurso}
                aria-describedby={migrateToTursoHintId}
                className="disabled:pointer-events-none"
              >
                {t(lang, "projectMigrateToTurso")}
              </Button>
              <span id={migrateToTursoHintId} className="sr-only">
                {migrateToTursoHint}
              </span>
            </span>
          )}
          <Button variant="primary" onClick={openCreate}>
            + {t(lang, "projectsNew")}
          </Button>
          {onLoadDemo && (
            <span className={`inline-flex${demoBlocker ? " cursor-not-allowed" : ""}`} title={demoHint}>
              <Button
                variant="secondary"
                disabled={!!demoBlocker}
                onClick={onLoadDemo}
                aria-describedby={demoBlocker ? demoHintId : undefined}
                className="disabled:pointer-events-none"
              >
                {t(lang, "tourLoadDemo")}
              </Button>
              {demoBlocker && (
                <span id={demoHintId} className="sr-only">
                  {demoHint}
                </span>
              )}
            </span>
          )}
          <ResetSizeButton onClick={resetPaneSize} lang={lang} />
        </div>
      </header>

      {/* List ----------------------------------------------------------- */}
      <div className="min-h-0 flex-1 overflow-auto pr-2 pt-4">
        {projects.length === 0 ? (
          <EmptyState compact title={t(lang, "projectsEmptyTitle")} />
        ) : (
          <ul className="flex flex-col gap-2">
            {projects.map((p) => {
              const isCurrent = p.id === currentProjectId;
              const keyFacts = keyFactsByRow.get(p.id);
              return (
                <li
                  key={p.id}
                  className={`flex flex-col gap-2 rounded-lg border p-3 ${
                    isCurrent
                      ? "border-ui-dark-blue bg-ui-dark-blue/5"
                      : "border-line bg-surface"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">{p.name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {p.code || "—"}
                        </span>
                        {isCurrent && (
                          <span className="rounded bg-ui-dark-blue px-2 py-0.5 text-xs font-medium text-white">
                            {t(lang, "projectCurrentLabel")}
                          </span>
                        )}
                      </div>
                      {!isCurrent && keyFacts?.customer && (
                        <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                          <CustomerFact lang={lang} customer={keyFacts.customer} />
                        </dl>
                      )}
                      {isCurrent && currentProject && (
                        <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                          <CustomerFact lang={lang} customer={currentProject.customer} />
                          {currentProject.startDate && currentProject.endDate && (
                            <div className="flex gap-1">
                              <dd>
                                {currentProject.startDate} – {currentProject.endDate}
                              </dd>
                            </div>
                          )}
                        </dl>
                      )}
                    </div>

                    {/* Per-row actions ----------------------------------- */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {isCurrent ? (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setModal({ mode: "edit" })}
                          >
                            {t(lang, "projectsEdit")}
                          </Button>

                          <Button
                            ref={exportTriggerRef}
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              setExportMenuId((cur) => (cur === p.id ? null : p.id))
                            }
                            aria-haspopup="menu"
                            aria-expanded={exportMenuId === p.id}
                          >
                            {t(lang, "projectsExport")}
                          </Button>
                          <PopoverPanel
                            open={exportMenuId === p.id}
                            anchorRef={exportTriggerRef}
                            onClose={closeExportMenu}
                            role="menu"
                            ariaLabel={t(lang, "projectsExport")}
                            className="flex w-40 flex-col overflow-hidden py-1 shadow-[var(--shadow-control)]"
                          >
                            {EXPORT_FORMATS.map((fmt) => (
                              <Button
                                key={fmt}
                                variant="ghost"
                                size="sm"
                                role="menuitem"
                                onClick={() => handleExport(fmt)}
                                className="block w-full text-left"
                              >
                                {EXPORT_FORMAT_LABEL[fmt]}
                              </Button>
                            ))}
                          </PopoverPanel>

                        </>
                      ) : (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onSwitch(p.id)}
                            aria-label={rowLabel(t(lang, "projectsSwitch"), activeTokens.get(p.id) ?? p.name)}
                          >
                            {t(lang, "projectsSwitch")}
                          </Button>
                          {/* Destructive actions live on NON-current rows only: the
                              active/non-archived project you are in must not be
                              archivable/deletable from under you (switch away first). */}
                          {isTurso ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleArchive(p.id)}
                              aria-label={rowLabel(t(lang, "projectsArchive"), activeTokens.get(p.id) ?? p.name)}
                              title={t(lang, "projectsArchiveHint")}
                            >
                              {t(lang, "projectsArchive")}
                            </Button>
                          ) : (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(p.id)}
                              aria-label={rowLabel(t(lang, "projectsDelete"), activeTokens.get(p.id) ?? p.name)}
                            >
                              {t(lang, "projectsDelete")}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  {keyFacts && <KeyFactsMeter lang={lang} state={keyFacts.state} />}
                  {isCurrent && keyFacts?.state.kind === "measured" && (
                    <KeyFactsBanner
                      lang={lang}
                      missing={keyFacts.state.missing}
                      onComplete={() => setModal({ mode: "edit" })}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* Archived projects (turso mode only) ----------------------- */}
        {isTurso && showArchived && (
          <div className="mt-6 border-t border-line pt-4">
            <h3 className="mb-2 text-sm font-semibold text-ui-dark-blue dark:text-ui-light-grey">
              {t(lang, "projectsArchived")}
            </h3>
            {(archivedProjects ?? []).length === 0 ? (
              <EmptyState compact title={t(lang, "projectsEmptyTitle")} />
            ) : (
              <ul className="flex flex-col gap-2">
                {(archivedProjects ?? []).map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">{p.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {p.code || "—"}
                      </span>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onRestore?.(p.id)}
                        aria-label={rowLabel(
                          t(lang, "projectsRestore"),
                          archivedTokens.get(p.id) ?? p.name,
                        )}
                      >
                        {t(lang, "projectsRestore")}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setHardDeleteTarget(p)}
                        aria-label={rowLabel(
                          t(lang, "projectsDeletePermanently"),
                          archivedTokens.get(p.id) ?? p.name,
                        )}
                      >
                        {t(lang, "projectsDeletePermanently")}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Permanent (hard) delete confirmation -------------------------- */}
      {hardDeleteTarget && (
        <TypeToConfirmDialog
          lang={lang}
          title={t(lang, "projectsHardDeleteTitle")}
          message={t(lang, "projectsHardDeleteMessage")}
          confirmValue={hardDeleteTarget.name}
          confirmLabel={t(lang, "projectsDeletePermanently")}
          onConfirm={() => {
            onHardDelete?.(hardDeleteTarget.id);
            setHardDeleteTarget(null);
          }}
          onCancel={() => setHardDeleteTarget(null)}
        />
      )}

      {tursoPickerOpen && (
        <TursoProjectPicker
          lang={lang}
          settings={settings}
          onClose={() => setTursoPickerOpen(false)}
        />
      )}

      {/* Create / edit modal ------------------------------------------- */}
      {modal.mode === "create" && (
        <ProjectModalShell
          lang={lang}
          title={t(lang, "projectsNew")}
          sizeKey="aipm-cockpit:create-modal-size"
          onClose={closeModal}
        >
          <CreateProjectWizard
            lang={lang}
            stakeholderNames={stakeholderNames}
            addressBook={addressBook}
            resources={resources}
            settings={settings}
            onChangeSettings={onChangeSettings}
            onCreate={handleCreate}
            onCancel={closeModal}
            hideFormat={isTurso}
          />
        </ProjectModalShell>
      )}
      {modal.mode === "edit" && currentProject && (
        <ProjectEditModal
          lang={lang}
          initial={currentProject}
          stakeholderNames={stakeholderNames}
          addressBook={addressBook}
          resources={resources}
          features={features}
          focusFunctions={focusFunctions}
          simulation={onCommitSimulation ? simulation : undefined}
          sizeKey="aipm-cockpit:create-modal-size"
          onSubmit={handleEditSubmit}
          onCancel={closeModal}
        />
      )}
    </div>
  );
}
