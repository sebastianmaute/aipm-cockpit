"use client";

/**
 * The BODY of every arrangeable Dashboard tile, keyed by catalogue id.
 *
 * ★★ THE TILE CHROME OWNS THE FRAME AND THE TITLE. `dashboard-tile.tsx` draws
 * the border and renders `<h3>{t(lang, spec.labelKey)}</h3>`, and the catalogue's
 * label keys were chosen to MATCH the headings these cards used to carry
 * themselves (`dashboardBudgetBurn`, `dashboardMilestones`,
 * `dashboardChangesHeading`, `dashboardCompletionTrend`, `dashboardTrends` =
 * `navTrends`). So a body must NOT re-render its own `Section`/`Card` box or its
 * own heading — doing both stacks two identical `<h3>`s inside two nested
 * borders, and it also makes `getByText("Budget burn")` ambiguous in the panel's
 * own suite. The plan asked for the old JSX verbatim; that is the one place it
 * was wrong about the shipped components.
 *
 * ★★ THERE IS NO EXCEPTION, and this header claimed one. It read "`InsightsCard`
 * keeps its own `Card` + heading, because `insights-panel.tsx` renders it too" —
 * `insights-panel.tsx` renders its OWN list and only shares the
 * `insightsCardTitle` string, so `buildTileBodies` was and is the component's
 * sole call site (`grep -rn "InsightsCard" src --include="*.tsx" |
 * grep -v "\.test\."`). The card is unboxed and un-titled like every other body.
 *
 * ★ The ONE body that still carries a heading is `RaidRegisterCard`, and the
 * test is the TEXT, not the component: its "Top open RAID" differs from its
 * chrome title "RAID register", so it disambiguates. `InsightsCard`'s heading
 * was byte-identical to its chrome title in both dictionaries, so it went.
 *
 * ★ A PLAIN BUILDER, not a `use*` hook: it calls nothing, it only assembles JSX
 * from live render-scope values (same shape as `buildShellChrome`). It lives in
 * its own module so `dashboard-panel.tsx` stays clear of the 800-line ratchet.
 */

import type { ReactNode } from "react";
import { RagBadge } from "./rag-badge";
import { changeImpactRag } from "./change-log";
import { BurndownChartPanel } from "./burndown-chart-panel";
import { Button } from "./button";
import { BurndownChainChip, BurndownChainWarning, isChainBroken } from "./budget-chain-warning";
import { VarianceSummary } from "./variance-summary";
import { MilestoneHorizonStrip, chancesById } from "./milestone-horizon-strip";
import { SimExplainer } from "./sim-explainer";
import { Sparkline } from "./sparkline";
import { formatDayMonth } from "./forecast-format";
import { localeFor } from "./date-format";
import { EmptyState } from "./empty-state";
import { DashboardKpiStrip } from "./dashboard-sections/dashboard-kpi-strip";
import { DashboardTopActions } from "./dashboard-sections/dashboard-top-actions";
import { RaidRegisterCard, UpcomingCard } from "./dashboard-sections/registers-band";
import { InsightsCard } from "./dashboard-sections/insights-card";
import { t, type Lang, type TranslationKey } from "./i18n";
import type { DashboardModel } from "./dashboard";
import type { ForecastBundle } from "./budget-forecast-bundle";
import type { DashboardTileId } from "./dashboard-tiles";
import type { DensityClasses } from "./dashboard-density";
import type { MetricKey, MetricTrend } from "./dashboard-trends";
import type { MilestoneHorizonBuckets } from "./milestones";
import type { CompletionPoint } from "./completion-trend";
import type { VarianceRow } from "./snapshot";
import type { SuggestedAction } from "./next-actions/types";
import type { Insight, InsightActions, InsightEntityRef } from "./insights/insight";
import type { AppView } from "./nav-config";
import type { ChangeStatus } from "./types";
import { buildRowTokens } from "./row-tokens";
import { CELL_BUTTON, CELL_BUTTON_LOOK } from "./control-classes";
import { TRANSITION } from "./interaction-styles";
import type { KpiSimulation, KpiSimulationGap } from "./kpi-simulation";
import type { AppForecast } from "./forecast/app-forecast";
import { DashboardForecastTile, type DashboardForecastTileProps } from "./dashboard-sections/dashboard-forecast-tile";

const CHANGE_STATUS_KEY: Record<ChangeStatus, TranslationKey> = {
  Proposed: "changeStatusProposed",
  "Under Review": "changeStatusUnderReview",
  Approved: "changeStatusApproved",
  Rejected: "changeStatusRejected",
  Implemented: "changeStatusImplemented",
  Deferred: "changeStatusDeferred",
};

/** A card body that is also a jump-to-view button when `onActivate` is wired.
 *  ★★ WCAG 2.5.3 (label in name): the button is EMPTY and laid over the body,
 *  never wrapped around it. Wrapped, every figure in the body ("20%", "55%",
 *  "Jun 10", the variance rows) was visible text of a button named "Open the
 *  tasks list", which contains none of it — axe 4.14's
 *  label-content-name-mismatch, and the name hid the figures from screen
 *  readers. The tile's title lives in the arrangement chrome, outside the body,
 *  so there is nothing in the body to wrap: the body stays plain text, the
 *  overlay keeps it all clickable, and the body box draws the focus ring. One
 *  tab stop. ★ That chrome title IS what a speech-input user sees for this
 *  control, so callers start `ariaLabel` with it ("Completion trend – Open the
 *  tasks list"). */
function ActivateBody({
  onActivate, ariaLabel, className, children,
}: {
  onActivate?: () => void;
  ariaLabel: string;
  className: string;
  children: ReactNode;
}) {
  return onActivate ? (
    <div
      data-activate-body
      className={`relative ${CELL_BUTTON_LOOK} ${TRANSITION} has-[button:focus]:ring-2 has-[button:focus]:ring-ui-green has-[button:active]:translate-y-px ${className}`}
    >
      {children}
      {/* Last in the DOM, so it paints above any positioned content in the body. */}
      <button
        type="button"
        aria-label={ariaLabel}
        title={ariaLabel}
        onClick={onActivate}
        className="absolute inset-0 rounded-md focus:outline-none"
      />
    </div>
  ) : (
    <div className={className}>{children}</div>
  );
}

export interface TileBodyArgs {
  lang: Lang;
  dc: DensityClasses;
  model: DashboardModel;
  trends: Record<MetricKey, MetricTrend>;
  /** Simulated KPI cells (§502); absent while the switch is off. */
  simulation?: KpiSimulation;
  /** Why the switch is on but there are no simulated cells; absent while the switch is off. */
  simulationGap?: KpiSimulationGap;
  /** Switch on, holidays still loading: the simulated cells render as placeholders (§502). */
  simulationPending?: boolean;
  /** Opens Help at a concept id; the simulated cells' explainers link to it. */
  onOpenHelp?: (conceptId: string) => void;
  /** The "Use Monte Carlo forecasting" switch (§502), placed left of "Open in Budget" in the burn
   *  tile. Built by the panel, which owns its intro anchor; absent in a popout and while the Forecast view is disabled. */
  simSwitch?: ReactNode;
  /** Currency label for the burn-down axis — the baseline (`plan.currency`): the engine's burn-down series
   *  is `budgetHours × role.rates.external` and converts nothing — see the
   *  `currency` argument in `dashboard-panel.tsx`. */
  currency: string;
  completionSeries: readonly CompletionPoint[];
  milestoneBuckets: MilestoneHorizonBuckets;
  varianceRows: readonly VarianceRow[];
  allInsights: readonly Insight[];
  openInsightEntity: (ref: InsightEntityRef) => void;
  topActions?: readonly SuggestedAction[];
  showRaid: boolean;
  tursoActive: boolean;
  isPopout?: boolean;
  insightActions?: InsightActions;
  insightGeneratingId?: number | null;
  onCancelInsightRecommendation?: () => void;
  insightAiEnabled?: boolean;
  /** Whether Timelog is on for the project; `false` withholds Generate, and Apply on a proposed
   *  recommendation, on a TimeLog guardrail insight (see `InsightRecommendationControls`). */
  insightTimelogEnabled?: boolean;
  onNavigate?: (view: AppView) => void;
  onOpenRaid?: (id: number) => void;
  onOpenTask?: (id: number) => void;
  onOpenMilestone?: (id: number) => void;
  onOpenChange?: (id: number) => void;
  onOpenAction?: (a: SuggestedAction) => void;
  /** The ONE forecast run the panel shares with the KPI strip (§502); null while off or pending. */
  forecast: AppForecast | null;
  /** `model.forecastBundle`, with the budget simulation from that same run attached while it is on
   *  (`withBudgetSim`, §502). The tiles read this in place of the model's; the model and the budget
   *  RAG never see the simulation. */
  forecastBundle: ForecastBundle | null;
  /** The rest of the Forecast tile's props, built whatever the switch says; its gate decides whether it renders. */
  forecastTile: Omit<DashboardForecastTileProps, "lang" | "forecast">;
}

/**
 * Every tile body the catalogue knows about. Gating is the CALLER's job — a body
 * is built here whether or not its tile currently renders, so the map stays a
 * pure function of the model.
 */
export function buildTileBodies(a: TileBodyArgs): Partial<Record<DashboardTileId, ReactNode>> {
  const { lang, dc, model } = a;
  // §502 — the strip's chance chips come from the SAME run as the KPI strip and the Forecast tile;
  // `a.forecast` is null while the switch is off, the Forecast view is disabled or holidays are pending.
  const milestoneChances = a.forecast?.kind === "forecast" ? chancesById(a.forecast.milestones) : undefined;
  // §316 — two pending changes can share a title, so each row button is named
  // by a row-unique token.
  const changeTokens = buildRowTokens(model.topChanges.map((c) => ({ id: c.id, name: c.title })));
  // The Budget burn tile's way to the full Budget view, with or without a chart to draw. Only
  // where navigation is wired, so never in a popout.
  const openBudget = a.onNavigate && (
    <Button variant="secondary" size="xs" onClick={() => a.onNavigate!("budget")}>
      {t(lang, "dashboardOpenBudget")}<span aria-hidden="true"> →</span>
    </Button>
  );
  // The simulation switch sits directly left of "Open in Budget"; the pair is pushed right as one.
  const burnActions = (a.simSwitch || openBudget) && (
    <div className="ml-auto flex flex-wrap items-center gap-2">
      {a.simSwitch}
      {openBudget}
    </div>
  );

  return {
    kpi: (
      <DashboardKpiStrip lang={lang} model={model} trends={a.trends} onNavigate={a.onNavigate} dc={dc} simulation={a.simulation} simulationGap={a.simulationGap} simulationPending={a.simulationPending} onOpenHelp={a.onOpenHelp} />
    ),

    topActions: (
      <DashboardTopActions lang={lang} topActions={a.topActions} onOpenAction={a.onOpenAction} dc={dc} />
    ),

    insights: (
      <InsightsCard
        insights={a.allInsights}
        lang={lang}
        dc={dc}
        actions={a.insightActions}
        generatingId={a.insightGeneratingId}
        onCancelGenerate={a.onCancelInsightRecommendation}
        aiEnabled={a.insightAiEnabled}
        timelogEnabled={a.insightTimelogEnabled}
        onOpen={a.openInsightEntity}
        isPopout={a.isPopout}
      />
    ),

    raid: (
      <RaidRegisterCard lang={lang} topRaid={model.topRaid} onOpenRaid={a.onOpenRaid} showRaid={a.showRaid} />
    ),

    upcoming: (
      <UpcomingCard lang={lang} overdue={model.overdue} dueSoon={model.dueSoon} onOpenTask={a.onOpenTask} />
    ),

    // Turso-only. Clicking jumps to the Trends view.
    trends: (
      <ActivateBody
        onActivate={a.onNavigate ? () => a.onNavigate!("trends") : undefined}
        ariaLabel={`${t(lang, "dashboardTrends")} – ${t(lang, "dashboardOpenTrendsView")}`}
        className={dc.cardPad}
      >
        {a.varianceRows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t(lang, "dashboardTrendsNoBaseline")}</p>
        ) : (
          <VarianceSummary variance={a.varianceRows} lang={lang} />
        )}
      </ActivateBody>
    ),

    // ★★ Spec C decision 7: CHART-ONLY. The forecast headline, the Spent and
    // hours tiles, the FX rollup notice and the Effort SPI/CPI tiles all left:
    // the indices moved to the KPI tile (decision 8); the rest live on the
    // Budget view and report. `compact` still suppresses the change table and
    // puts the chart's notes behind an info trigger. The chain warning stays
    // because it qualifies the chart it heads, but as a chip in the switches' row
    // so the chart is not pushed down; the full banner is the printed copy.
    burn: model.burndown ? (
      <>
        <div className="hidden print:block">
          <BurndownChainWarning lang={lang} chain={model.bucketChain} />
        </div>
        <BurndownChartPanel
          lang={lang}
          series={model.burndown}
          bundle={a.forecastBundle}
          today={model.chartDates.today}
          planEnd={model.chartDates.planEnd}
          planStart={model.chartDates.planStart}
          currency={a.currency}
          compact
          // Undefined when neither control renders, so the panel draws no empty row.
          toolbarEnd={isChainBroken(model.bucketChain) || burnActions ? (
            <>
              <BurndownChainChip lang={lang} chain={model.bucketChain} />
              {burnActions}
            </>
          ) : undefined}
        />
      </>
    ) : (
      // The button on its own row above the line, as the panel places it when neither unit has a budget.
      <div className="flex flex-col gap-2">
        {burnActions && <div className="flex flex-wrap items-center gap-2 print:hidden">{burnActions}</div>}
        <p className="text-sm text-muted-foreground">{t(lang, "dashboardNoBudget")}</p>
      </div>
    ),

    milestones: (
      <MilestoneHorizonStrip
        lang={lang}
        buckets={a.milestoneBuckets}
        onOpenMilestone={a.onOpenMilestone}
        chances={milestoneChances}
        simPending={a.simulationPending}
        explainer={a.forecast?.kind === "forecast" && milestoneChances ? (
          <SimExplainer
            lang={lang}
            kind="milestone"
            windowDays={a.forecast.windowDays}
            label={t(lang, "milestoneChancesAbout")}
            onOpenHelp={a.onOpenHelp}
          />
        ) : undefined}
      />
    ),

    changes: (
      <>
        <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
          {t(lang, "dashboardChangesPending", String(model.changes.pending))}
        </p>
        {model.topChanges.length === 0 ? (
          <EmptyState compact title={t(lang, "dashboardChangesEmpty")} />
        ) : (
          <ul className="space-y-1 text-sm">
            {model.topChanges.map((c) => {
              const content = (
                <>
                  <RagBadge value={changeImpactRag(c.impact)} lang={lang} />
                  <span className="text-muted-foreground">#{c.id}</span>
                  <span className="font-medium">{c.title}</span>
                  <span className="text-muted-foreground">· {t(lang, CHANGE_STATUS_KEY[c.status])}</span>
                </>
              );
              return (
                <li key={c.id}>
                  {a.onOpenChange ? (
                    <button
                      type="button"
                      aria-label={t(lang, "dashboardOpenChangeItem", changeTokens.get(c.id) ?? c.title)}
                      onClick={() => a.onOpenChange!(c.id)}
                      className={`${CELL_BUTTON} flex w-full items-center gap-2 px-2 py-0.5 text-left`}
                    >
                      {content}
                    </button>
                  ) : (
                    <span className="flex items-center gap-2">{content}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </>
    ),

    // ★ Gated on `>= 2 points AND active scope` — see `hasCompletionTrend` in
    // the panel. An all-cancelled project would otherwise show a flat 0%
    // trajectory beside a completion tile reading "No active scope". The
    // snapshot-fed series does NOT go to zero on its own (`fromSnapshots` reads
    // each record's stored `pctComplete` and never consults `inScope`), so the
    // suppression is real on that path, not a guard dressed up as one.
    completionTrend: a.completionSeries.length >= 2 ? (
      <ActivateBody
        onActivate={a.onNavigate ? () => a.onNavigate!(a.tursoActive ? "trends" : "open-points") : undefined}
        ariaLabel={`${t(lang, "dashboardCompletionTrend")} – ${t(lang, a.tursoActive ? "dashboardOpenTrendsView" : "dashboardOpenTasksView")}`}
        className={dc.cardPad}
      >
        <CompletionTrendBody lang={lang} points={a.completionSeries} today={a.model.chartDates.today} />
      </ActivateBody>
    ) : null,

    forecast: <DashboardForecastTile lang={lang} forecast={a.forecast} {...a.forecastTile} />,
  };
}

/** The Completion trend line with the context that makes it a trend: the first
 *  and last values above it, and their dates below it ("Today" when the last
 *  point is today's figure). ★ The dates are the point of this component — a
 *  line with no time axis says nothing. The accessible name carries the same
 *  four facts, dated, for a screen reader. */
function CompletionTrendBody({ lang, points, today }: {
  lang: Lang;
  points: readonly CompletionPoint[];
  today: string;
}) {
  // §64 — the edges and the accessible name read the first and last points
  // that HAVE a figure; a null point is a gap in the line, never "null%".
  const measured = points.filter((p): p is CompletionPoint & { percent: number } => p.percent !== null);
  if (measured.length < 2) return null;
  const first = measured[0];
  const last = measured[measured.length - 1];
  const locale = localeFor(lang);
  const firstDate = formatDayMonth(first.date, locale);
  const lastDate = formatDayMonth(last.date, locale);
  const edge = "flex justify-between text-xs text-muted-foreground tabular-nums";
  return (
    <>
      <div className={`mb-1 ${edge}`} aria-hidden="true">
        <span>{first.percent}%</span>
        <span>{last.percent}%</span>
      </div>
      <Sparkline
        points={points}
        ariaLabel={t(lang, "dashboardCompletionTrendAria", last.percent, lastDate, first.percent, firstDate)}
      />
      <div className={`mt-1 ${edge}`} aria-hidden="true">
        <span>{firstDate}</span>
        <span>{last.date === today ? t(lang, "dashboardCompletionTrendToday") : lastDate}</span>
      </div>
    </>
  );
}

