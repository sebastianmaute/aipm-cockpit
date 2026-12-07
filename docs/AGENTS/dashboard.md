<!-- Split out of AGENTS.md, which is the always-loaded file (CLAUDE.md is `@AGENTS.md`).
     THIS file is NOT auto-loaded — open it when you work on this subsystem.
     Same conventions: ★ = a non-obvious rule, ★★ = has already caused a bug,
     ★★★ = has caused the same bug more than once.
     `npm run docs:symbols:check` gates this file exactly as it gates AGENTS.md:
     it proves a backticked NAME is real, never that a CLAIM about it is true.
     Every claim here was true when written and some have outlived their code —
     grep before relying on one, and correct what you disprove in the same commit. -->

# Dashboard landing cockpit

[← AGENTS.md](../../AGENTS.md) · [doc set](../../AGENTS.md#the-doc-set--what-lives-where)

### Dashboard landing cockpit

**Layout = an ORDERED, user-arrangeable grid. NOT masonry any more, and NOT coordinates.**
`dashboard-panel.tsx` stays a thin orchestrator (data derivation + the `computeDashboard` memo) and
renders, top to bottom (spec C; the two rows are presentational in `dashboard-rows.tsx`): ROW 1
(`DashboardTopRow`) — `DashboardDeltaStrip` in the free width, `DigestCardConnected` beside it at about
a third (its slot is `empty:hidden`, so a self-hidden digest hands the delta strip the whole row) and
the right-hand control stack, a 2×2 grid — `PrintButton` | `ResetLayoutButton` over `ResetSizeButton` |
`DashboardHiddenBadge`, each PINNED to its cell (`col-start-*`/`row-start-*`) so a popout, which lacks the
right-hand pair, keeps Reset size under Print; DOM order is unchanged, so Tab order reads row by row; the hidden-tiles TRAY (`DashboardShelf`) directly under row 1, shown only while
open; ROW 2 (`DashboardStatusRow`) — the Next-Actions `ActionHeroCard` beside `DashboardHero` (Overall
status), equal height by stretch, the hero absent when there is no Now/Soon group; then
`NarrativeSummary` · `DashboardCoachingCard` · `DashboardTipCard` → the arrangeable tile grid
(`DashboardGrid`). There is NO footer any more: the folded `NarrativeEditor` that sat below the grid
was deleted, and the one status summary above the grid is edited in place. Both rows stack below `lg`. ★★ `ResetLayoutButton` MOVED INTO that stack (0.277.0+) from a ghost text
button that used to sit between the grid and the shelf; this line named it in the middle zone until
then. It is the only member of the stack carrying its own `!arrangement.readOnly` guard — the stack is
gated only on `print:hidden`, and a popout is read-only by design. ★ The footer was described here as `NarrativeEditor` **plus a
Recent-activity `<details>`** — nothing has rendered one since 0.151.0. `dashboard.ts` still computes
`recentActivity` and both dictionaries still carry `dashboardRecentActivity`, but no component consumes
either (`grep -rln "dashboardRecentActivity" src/app --include="*.tsx"` returns nothing). A dead claim
outlived its markup by ~87 releases, which is what the header of this file warns about.

★★★ **ORDER IS THE ENTIRE PLACEMENT MODEL.** `DashboardGrid` renders `grid grid-cols-1 lg:grid-cols-2
xl:grid-cols-4 grid-flow-row-dense`, so an ordered list of `PlacedTile` `{id,w,h}` resolves into cells
and there are no coordinates to store — every operation in `dashboard-layout.ts` (`moveTile` ·
`hideTile` · `restoreTile` · `resizeTile` · `reconcile`) is an array operation. ★★ THE FIRST FOUR
return the SAME object reference on a no-op, so a caller can skip a persist cheaply; **`reconcile` DOES
NOT** and never did — it allocates a fresh `{v, board, hidden}` on every non-null input, identical
content or not. A persist-skip written against `next !== stored` would therefore fire on every load.
This sentence used to lump all five together, which is exactly the claim someone would build that skip
on.

★★ **WIDTHS RUN 1–4 AND HEIGHTS 1–8, AS TWO TYPES (spec C).** `BlockWidth` (the four-column grid)
and `BlockHeight` replaced the one shared union, so an 8-wide block cannot type-check; `H_CLASS`
carries literal `row-span-5` … `row-span-8`. Only the Dashboard's catalogue reaches past 4 — `burn` is
`w:2 h:8`, FIRST in `DEFAULT_LAYOUT`, with `kpi` second at `w:2 h:3` (§585) so that on xl dense packing puts it in
columns 3–4 BESIDE burn rather than below its eight rows (h:3 keeps a strip that wraps to two rows at half
width inside the tile body — measured in both densities by `e2e/dashboard-grid.spec.ts`) — and Reports caps itself through its own `maxH`, pinned in
`report-blocks.test.ts`. The 8-row box is measured by `e2e/dashboard-grid.spec.ts`.

★★ **A STORED LAYOUT CARRIES AN OPTIONAL `upgrades` LIST, NOT A NEW VERSION (spec C).** `v` stays 1
(a bump is a lockstep decision across every surface — `arrangement-store.ts`). `useArrangement` takes
an optional `upgrade` that runs on a stored `ok` read BEFORE `reconcile`; a different object back marks
that read dirty, so the upgraded layout is written back once. The Dashboard passes
`upgradeDashboardLayout` (`dashboard-layout-upgrade.ts`), which is a COMPOSER over independently gated
STEPS, each keyed on its own id in `upgrades` — a step whose id is already recorded returns its input BY
REFERENCE, so adding a step never re-runs an earlier one and never skips a later one for a layout that
already has an earlier id. Two steps today, run in this order:
  - `burnUpgradeStep` (`DASHBOARD_BURN_UPGRADE`): Budget burn to the front at 2×8 unless hidden,
    Completion trend's height clamped into 2–4, and — only alongside that burn move, each axis only from
    exactly its old default (`w:4`, `h:2`) — the KPI tile resized to `w:2 h:3` (§585; any other stored
    width or height is the user's and stays).
  - `progressRemovalStep` (`DASHBOARD_PROGRESS_REMOVAL_UPGRADE`): drops the retired `"progress"` tile
    (compared as a string — it is no longer in the `DashboardTileId` union) from `board` and `hidden`,
    and records its id only when it actually removed something; a layout that never held `progress` is
    returned unchanged, unrecorded. ★★ The id gate is load-bearing here for a reason the burn step
    doesn't share: while `"progress"` was still in the catalogue, `reconcile` (which runs AFTER this
    composer, on every load) would have re-inserted any catalogue tile absent from both `board` and
    `hidden` — a presence-only gate would remove it and have it put straight back, appending one more id
    each load. With `progress` gone from `DASHBOARD_TILES` a presence check alone would now terminate,
    but the id gate stays so this step matches the burn step's contract.
    ★★ Its FILTER duplicates `reconcile`, which drops any id with no catalogue spec from both lists; what
    the step is load-bearing for is returning a NEW reference. `useArrangement` marks a read dirty only when
    `upgrade` changed it (`upgraded: upgradedStored !== stored`), and only a dirty read writes the reconciled
    layout back. Delete the step and a layout that already carries the burn id keeps `progress` in storage
    for good — measured: skipping the step fails `use-dashboard-layout.test.tsx`'s "drops a stored progress
    tile…" on the STORED board, while removing only the two filter lines leaves it green.
Nothing else is touched by either step.
★ `DEFAULT_LAYOUT` HIDES `completionTrend` (it starts in the tray): its line is reconstructed from the activity
log and easy to misread, so it is opt-in, and its header carries a `hintKey` tooltip (`dashboardCompletionTrendHint`)
saying what it shows — rendered by `ArrangementTile`'s optional `hint`, in the HEADER because a tile body is often
one big button and a tooltip trigger nested in it is an axe nested-interactive failure. DEFAULT only: a stored layout
keeps the tile where the user left it (no upgrade step), and the tray offers it only while it has data (`shelfHidden`
filters on `isRenderable`), so a project with a series shows "1 hidden tile" on a fresh board.
★★★ `DEFAULT_LAYOUT` already carries the burn id and must — a fresh or reset board is persisted from it,
and without the id its next load would drag burn back to the front. `readArrangement` sanitises the list
(junk is dropped, never a rejection) and `reconcile` carries it. ★ An older build's `reconcile` drops the
list, so a layout it rewrites is upgraded once more — accepted in the spec.

★★★ **ALL FIVE OF THOSE WRAPPERS ARE NOW TEST-ONLY, and two successive revisions of this paragraph
got that wrong in different ways.** The first said `reconcile`'s "ONE production call site is a load —
`readLayout` in `use-dashboard-layout.ts`"; the second moved `readLayout` to `use-arrangement.ts` and
left the COUNT attached to a function that no longer has one. Both were false: since the hook was
extracted, `use-arrangement.ts` calls the ENGINE's `reconcile` (`arrangement-layout.ts`) directly and
bypasses this wrapper entirely, and `dashboard-panel.tsx` never called any of the five. The Dashboard
binding is retained under the Phase F export-stability rule, and its fate is a Phase F close-out
decision, not something to tidy away here.

★★★ **THE RULE IS RETIRED, AND §425 BROKE THE PROPERTY DELIBERATELY — this paragraph used to state
it as live ("every `dashboard-*` module keeps its current export signature so no Dashboard test
needs editing") and BOTH halves are now false.** `DashboardTile` is typed
`Omit<ArrangementTileProps, "testIdPrefix"> & { id: DashboardTileId }`, so making `keyboardReorder`
REQUIRED on the generic props added a required prop to the Dashboard adapter's own exported
signature — which is exactly what forced three call-site edits in `dashboard-grid.test.tsx`, plus
the `grip()` helper in `dashboard-panel.test.tsx`. That was the right trade (a required prop is
what puts the whole mislabelled-grip class out of reach rather than its two instances), but it IS
an export-stability break and is recorded here rather than only in §425.
★★ No gate can see any of this: `DashboardTile`, `ArrangementTileProps` and `reorderHandle` all
still resolve, and "Phase F" is not a backticked symbol, so `docs:symbols:check` is silent.
Enumerate what still asserts the rule with `grep -rn "Phase F" src/app docs/AGENTS` and read the
hits — several are justifications that remain correct in their conclusion while resting on a rule
that no longer holds. `DEFAULT_LAYOUT` and the `PlacedTile` / `DashboardLayout`
types ARE still live.

★★ Enumerate the consumers rather than the call sites, because a call-site grep matches this very
paragraph and every other doc that mentions the word:
```
grep -rn 'from "./dashboard-layout"' src/app --include=*.ts --include=*.tsx | grep -v '\.test\.'
```
Three non-test importers today: `dashboard-layout-store.ts` and `dashboard-panel.tsx` take a TYPE
only, and `use-dashboard-layout.ts` takes `DEFAULT_LAYOUT` only. None imports an operation. ★ A
recipe matching its own text is a real hazard here and was shipped once already: the replacement
`grep -rn "reconcile(\|reconcileWith(" src/app --include=*.ts --include=*.tsx | grep -v '\.test\.'`
returns a large majority of PROSE hits — source comments quoting the grep, this paragraph's own
siblings — around the two real calls, which are `dashboard-layout.ts` and `use-arrangement.ts`. ★★ NO
TALLY IS QUOTED HERE AND RESTORING ONE IS A REGRESSION: this spot carried "nine hits, of which two were
calls, six were prose, and one was a source comment quoting that grep", and it was stale before the
branch that measured it ended — every prose mention added anywhere moves it, this sentence included.
Name the CALL SITES, which a reader can check, never the total.

★★ DENSE PACKING IS WHY AN ORDERED LIST SUFFICES, and a user therefore CANNOT
leave a deliberate hole: `dense` backfills it with the next tile that fits. ★★ That is also why the
panel renders the reorder hook's `previewOrder` rather than the stored board and draws NO edge drop
indicator — dense re-places everything after a move, so an edge marker would routinely point at a slot
the tile does not land in. Drag comes from the shared `useListReorderDnd` primitive; the ⋮ menu's move
commands are this surface's keyboard path (the primitive's own arrow-key option is off — `keyboard:
false`).

★★★ **`W_CLASS`/`H_CLASS` MUST STAY WHOLE LITERAL STRINGS, AND NO *RENDERED* ASSERTION CAN SEE A
VIOLATION.** Tailwind v4 builds its stylesheet by scanning source for class-name candidates, so an
interpolated `col-span-${w}` emits NO CSS and every tile silently renders one column wide. jsdom has no
layout engine, so a rendered assertion can only say that a class STRING was produced, never that
Tailwind emitted a rule for it — and the interpolated form produces a byte-identical string.

★★★ **THEY LIVE IN `arrangement-grid.tsx` NOW, NOT `dashboard-grid.tsx`**, which is a thin adapter
re-exporting them. Two claims here were wrong and are corrected together. The tables moved when the grid
was extracted for Reports; and "NO UNIT TEST CAN SEE A VIOLATION" was false even before that, because a
SOURCE SCAN can see exactly this — `arrangement-grid.test.tsx`'s "span class tables (source form)"
describe reads the file back, strips comments and scans the two table bodies. It is the unit-layer
detector, and it moved with the tables for a measured reason: under a
`` 2: `col-span-1 lg:col-span-${2}` `` mutant in `arrangement-grid.tsx`, **the relocated scan goes RED
while `dashboard-grid.test.tsx` stays GREEN** — so a scan left pointed at the adapter would pass forever
regardless of what the real tables did, while still reading as coverage. ★ Direction, not totals, is
deliberate here: both files' test counts move the moment either gains a test. Re-run the mutant if you
need numbers.
★ `e2e/dashboard-grid.spec.ts` remains the only detector of the *emitted CSS* — it reads computed
geometry (`getComputedStyle` on the container, `getBoundingClientRect` on real tiles) and deliberately
makes no class-string assertion at all. The two layers catch the same defect by different means; neither
is redundant, and calling either one "the ONLY detector" is what went stale here.

★ **The WIDTH responsive clamp lives ENTIRELY in the width table** — `W_CLASS`'s literal `lg:`/`xl:`
variants plus the container's own `lg:grid-cols-2 xl:grid-cols-4`. No width measurement, no
`ResizeObserver`, no JavaScript in that clamp — it is pure CSS at every breakpoint.
★★ **HEIGHT IS NO LONGER LIKE THIS.** This bullet used to say flatly "height does not clamp, so a tall
tile stays tall", which held before tile heights were measured and is false now: an unflagged tile's
height IS clamped, to its own `[minH, maxH]`, by `useMeasuredHeights`/`rowsForHeight` (see the
measured-heights paragraph below) — JavaScript, not CSS, and driven by measured CONTENT height, never by
width or a breakpoint. A tile past its `maxH` scrolls inside itself rather than growing further.

★★ **The row unit is a density class, and only ONE of its two values is GATED.** `dc.tileRow` is
`auto-rows-[80px]` comfortable / `auto-rows-[72px]` compact (`dashboard-density.ts`). The e2e geometry
spec pins the 80px value twice — the container's `grid-auto-rows` AND a real h:2 tile's box, since
`H_CLASS` is a second literal table Tailwind must also have emitted. The 72px compact value is pinned
only as a class STRING by `dashboard-density.test.ts`, i.e. in the layer that cannot see CSS — so a
compact-only Tailwind emission failure is caught by nothing. ★★ Both values are now MEASURED, which is
a different property from gated: 72 replaced a provisional 64 on 2026-08-15 after a seeded Chromium
measurement of every tile at 64/72/80/88. `dashboard-density.ts`'s own test carries the numbers and
the two rejected alternatives — read it before moving either value.

★★★ **TILE HEIGHTS ARE MEASURED, NOT JUST STORED.** `useMeasuredHeights` (`use-measured-heights.ts`)
measures every UNFLAGGED tile's content once per TRIGGER — mount, a density change, the rendered tile
SET changing (a hide, a restore, a gate opening or closing), any tile's `hSet` flag changing, or a
Reset layout. ★★ Reset is a trigger in its OWN right, through a `resetNonce` the panel bumps on every
press: the flag alone does not cover it, because a board that differs from the default only in widths
or order has no flag to clear, and would otherwise keep every stale reading after Reset. A width change
(the ⋮ menu) or a breakpoint change (resizing the window) is deliberately NOT a trigger — content height
depends on width, so a tile widened or narrowed either way keeps its measured height until the NEXT
TRIGGER of any kind, and may scroll inside itself until then. ★ That next trigger can be unrelated:
another tile's FIRST height pick, a hide or a restore re-measures EVERY unflagged tile, so a tile
widened earlier in the session can change height then. (A later pick on a tile whose flag is already
set does not re-trigger — the key holds the flag, not the height, and the flag only flips once.) That
is the width ruling's accepted consequence, not a defect. ★ A trigger that fires while web fonts are still loading gets ONE more pass once
`document.fonts.ready` resolves: the landing view is measured on its first frame, which can come before
the `next/font` swap re-wraps its text. Once the fonts are loaded no extra pass is scheduled, and a
resolution after unmount or after a newer trigger schedules nothing. `rowsForHeight`
(`arrangement-measure.ts`) converts the reading — the vertical extent of the tile body's IN-FLOW element
children plus the body's padding, never the body's `scrollHeight` (which can only grow a tile, never
shrink it) — into the smallest row count that holds it, clamped to the tile's own `[minH, maxH]`.
★★ "In flow" is enforced: a `position: fixed` or `position: absolute` child, and a child whose rect
is all zero (`display: none`), are skipped. Any of them, taken into the min-top/max-bottom extent,
stretched the reading towards `maxH`. `e2e/dashboard-grid.spec.ts`'s `tileReading` mirrors the same
filter, so its expected rows follow the hook's.
★★ **Never persisted.** A stored measurement would read as a user's choice on the next open and freeze
the board — the same gate-decides-render-never-store rule this file states elsewhere for gated tiles.
★★ **Applied ONLY where `hSet` is absent.** A tile the user has explicitly sized through the ⋮ menu
keeps that height regardless of what it measures to.
★★★ **`renderedH` (`dashboard-panel.tsx`) IS THE ONE PLACE A TILE'S DISPLAYED HEIGHT IS DECIDED** — the
tile itself, the ⋮ menu's current value and the resize announcement spoken after a change all read it,
never the stored `h` directly, which would show the catalogue default on a measured tile (the menu
reporting a stale value would make a real resize look like a no-op to the user; the announcement would
speak the wrong height after a width change).
★ `burn`'s chart is an SVG sized by its own width (`viewBox`, no fixed height), so it has a natural
height and measures to it — typically well under its 2×8 catalogue default — rather than filling the
tile the way a naive "the chart is the body" reading would assume. `kpi` widened from a fixed
`minH:3,maxH:3` to `minH:2,maxH:4` for exactly this: a stored or chosen h:2 put its second row of cells
(wrapped at half width on xl, §585) behind an inner scroll, and the tile is now measured to whatever its
cells need at the current width instead.

★★★ **DO NOT READ A SCROLLBAR ON A COMPACT TILE AS A ROW-UNIT DEFECT.** The tile body is
`min-h-0 flex-1 overflow-auto p-2` (`arrangement-tile.tsx` since the chrome was extracted;
`dashboard-tile.tsx` is a thin adapter), so nothing ever clips or spills — over-tall
content becomes an inner scroll container. Measuring to content removes that scroll up to each tile's
own `maxH`; a tile already at its `maxH` still scrolls, because there is no more row to give it, and
per-axis resize through the ⋮ menu is the user's way past a `maxH` that is still too tight for their
content. That is this design's normal mode, not a regression.

★★ **The `burn` tile is CHART-ONLY (spec C decision 7).** Its body is the compact
`BurndownChartPanel` (the component the Budget report mounts, with the device settings
`budgetChartView` / `budgetChartUnit`), or `dashboardNoBudget` with no burn-down series. ★ So the chart is not
pushed down, the chain warning is a chip (`BurndownChainChip`, the full sentence on hover or focus) in the
switches' row, passed in through the panel's `toolbarEnd` beside an "Open in Budget" button (`dashboardOpenBudget`,
only when `onNavigate` is wired, so never in a popout; with no budget to draw it sits beside `dashboardNoBudget`);
the full `BurndownChainWarning` banner still renders for print only. ★ The chip's and the notes trigger's
accessible names carry the full sentence after their visible text: on screen it exists only in the bubble. `compact` also sets the chart's `notesAsInfo`, which puts the notes under the legend behind one ⓘ
beside the caption and keeps them as lines in print. The Budget view keeps the banner and the note lines. The forecast headline, the Spent and hours tiles, the FX rollup notice, the caption
and the Effort SPI/CPI tiles all left it; `ForecastHeadline` (`budget-forecast-headline.tsx`) is now
DELETED — its only production caller was this tile's headline — along with its test and four i18n keys
(`forecastTileActuals`, `forecastTileRange`, `forecastTileSingle`, `forecastTileRunsOut`) that had no
other reader.
★★ Effort SPI and Effort CPI moved into the KPI tile (`DashboardKpiStrip`), keeping `evmSpi`/`evmCpi`
and their hints: they are the only figures on the dashboard that explain a Schedule or Budget badge gone
amber on the index alone. Neither is gated on the Budget module — `showSpi`/`showCpi` inside the strip
key on `model.evm.spi`/`model.evm.cpi` alone, never `showBudget` — because SPI feeds the Schedule RAG
unconditionally and CPI feeds the Budget RAG, which reaches the dashboard's own delta-strip flip badges,
the AI `get_dashboard_snapshot` tool, Trends' persisted `budgetRag` and the Portfolio health table with
the Budget module off, none of them gated either. That RAG comes from the MODEL —
`evmIndexHealth(evm.spi)` into Schedule, `evmIndexHealth(evm.cpi)` into Budget (`dashboard.ts`) — never
from a tile, and a characterization test in `dashboard-panel.test.tsx` pins that moving the tiles moved
no badge. `dashboard.ts`'s `budgetComputed` still reads the budget RAG from `paceVacHealth` once the pace
forecast exists and falls back to `computeBudgetStatus`; Trends' persisted `budgetRag` reads the same
`model.budget.effective`.

★ **Chart/table split and EV availability (§549):** `BurndownChartPanel`'s `compact` prop (always true here) suppresses
the recorded-change table and its variance footer entirely — spec §5.2, "the dashboard tile shows the headline only",
whose D7 names "tile carries the split too" as the rejected alternative. ★★ THAT QUOTED CLAIM IS NOW FALSE (spec C):
the headline left the tile along with `ForecastHeadline` itself, now DELETED (see
the CHART-ONLY paragraph above) — `compact` now suppresses the table AND leaves no headline behind it, so
the tile shows the chart only, not "the headline only". The chart, its BAC markers and the EV line all
stay. ★★ The tile is too narrow to have carried the table anyway: at its DEFAULT width (`w: 2`, spec C) it is full pane width
at `lg`'s 2-column grid and half at `xl`'s 4-column grid (`arrangement-grid.tsx`), and a user may widen it to
`maxW: 4` (`dashboard-tiles.ts`) — and the
panel's own `2xl:flex-row` breakpoint reads the VIEWPORT, not that box, so on a viewport of 1536px or wider it would have fired
whatever the tile's own width was. `computeEvHistory` (`budget-ev-history.ts`) marks history
unavailable only when at least one budgeted bucket exists and none has a known value AT TODAY: a bucket is unknown
there when it has neither a hand-entered percent nor any resolvable task link and is not closed (`bucketPercentComplete`
returns null — no `taskIds` at all, or every linked task deleted; a CLOSED bucket in that state is 100 instead, and
joins the history at today, never back-dated). Its snapshot input (`bucketProgressSeries`) is Turso-only, so in a
file-mode project a hand-entered bucket (it has no recorded progress there) is known-zero before its `startDate`
(when it has one), partial from then (from the first point, without one) until today, and known at today's point from its current percent
(`valueFn` in `budget-ev-history.ts`).

★ **The Budget report's forecast row (forecast-switch spec B):** the report has ONE Forecast section.
`ForecastSection` reads the device setting `budgetForecastView` (validated on load in `use-settings.ts`
beside `budgetChartView`) and `ForecastCards` renders ONE card, picked by a `SegmentedControl` that heads
the card COLUMN — never the card itself, because the two cards are different components and a switch inside
either would unmount on every change, dropping keyboard focus to `<body>`. The chosen card's title carries
a `RagBadge` from `paceVacHealth` over that card's own VAC, with NO `title` prop, so its accessible name is
the health word. The report passes the chart column in as `chart`, with `BurndownChartPanel`'s
`detachChangeTable` set, and mounts `BurndownChangeTableBlock` as `belowRow`, so the recorded-change table
spans the section under the row; both go through one `changeTableFor` rule. The dashboard tile mounts no
`ForecastSection` and never sets `detachChangeTable` (it passes `compact`, which already builds no
table), so it is unchanged. ★ jsdom has no layout: the 30/70 split and the `xl` breakpoint are pinned
only by class assertions in `budget-forecast-section.test.tsx` and `budget-report-panel.test.tsx`. The
chart capture's width in the Reports visual spec (1440px only) pins the chart column, and the
change-table capture pins the table outside it. The card column, the switch and the stacking below `xl`
are photographed by nothing, so check them by eye.

★ **The chart's hover/keyboard readout:** hovering, tapping or
focusing the chart's trigger `<button>` and pressing an arrow key opens a box naming every drawn
series' value at one "stop". `readoutStops` (`burndown-readout.ts`) only ever lands on a RECORDED
date — each series' own points, today, the plan end, every budget-change marker and the run-out,
minus any of those where `readoutAt` finds no row (a stop must have something to say) —
never an arbitrary calendar day, because `actual` and the earned-value spans carry one point per
plan period (a value between two of them would be invented) and the two forecast segments are
already straight lines, so reading along one at a stop is exactly what the chart draws.
`burndown-readout.ts` is pure and formatter/i18n-free by design; `chart-readout.tsx` owns every
word the box or the live region speaks. The box is portaled through the shared `TooltipSurface`
(`tooltip-surface.tsx`) — the SAME component `InfoTooltip` renders through, lifted out on purpose
so the app keeps one tooltip look — so a style change there moves every tooltip in the app, not
just this one. ★★ The box itself and its SVG decorations (`[data-readout-guide]` and
`[data-readout-dot]`) are `aria-hidden`; the polite `[data-readout-live]` region is the ONLY
accessible channel for a value, so it must never be allowed to lag or drop what the box shows —
a word added to the box without a matching word in the live region's sentence is invisible to a
screen-reader user. ★★★ The box's `aria-hidden` sits on `TooltipSurface`'s ROOT node, via its
`decorative` prop, not on a child inside it — an axe scan opening the readout is what caught the
narrower shape (`aria-tooltip-name`, serious): a `role="tooltip"` node whose content is hidden is
itself a nameless ARIA tooltip, which is a violation whether or not anything inside it is
announced. `decorative` therefore drops the `role` entirely rather than merely hiding the content;
`InfoTooltip` passes no such prop and keeps `role="tooltip"`, since IT is the accessible content.
A component reaching for `role="tooltip"` on a node it also means to `aria-hidden` should use
`TooltipSurface`'s `decorative` prop instead of hand-rolling the combination. ★★ **Accepted trade-off:** the SVG keeps its own `role="img"` with the chart's
full, unshortened `aria-label`, and the trigger button ALSO folds that same label in as its
`aria-describedby` — so a screen-reader user who both Tabs to the trigger (hearing the
`burndownReadoutTrigger` name plus the described summary) and separately browses into the nested
image hears the summary twice. Accepted deliberately: it only costs the secondary
object-navigation path, while the Tab-and-arrow path this widget exists for previously got NO
chart summary at all. ★★★ TEST TRAP for anyone unit-testing the pointer math: jsdom's
`getBoundingClientRect` returns an all-zero rect, so a test exercising `use-chart-readout.ts`'s
pointer-position arithmetic without stubbing it is measuring a zero-width chart and will pass
against almost any formula — stub the rect (`use-chart-readout.test.tsx` does) or the test proves
nothing.

★★ **TWO CHROMIUM MEASUREMENTS FROM THIS BRANCH'S REVIEW, both about assertions that LOOK sufficient:**
• `grid-auto-flow: row dense` COMPUTES as `"dense"`, not `"row dense"` — a `toHaveCSS("grid-auto-flow",
"row dense")` would fail against correct code. The spec's `gridMetrics` still collects `autoFlow` but
asserts nothing on it (`grep -n autoFlow e2e/dashboard-grid.spec.ts` → ONE hit, the collection); dense is
proved by measuring a backfill instead.
• dropping `xl:grid-cols-4` still yields FOUR `gridTemplateColumns` entries, as IMPLICIT tracks — so a
length-only `toHaveLength(4)` passes against that mutant. Measured under it:
`"19.3594px 19.3594px 575.641px 575.641px"`. The template does not collapse to one track, because the
w:4 tile's own `xl:col-span-4` reaches past the two explicit `lg:grid-cols-2` tracks and grid
MANUFACTURES two implicit ones to hold it. What kills the mutant is the EQUAL-WIDTH loop in the same
test (delta 556.28px), plus the w:2 half-width assertion in "emitted the width-span utilities" — TWO of
the five tests, each on its second assertion. ★★★ AND THE TRACKS-PLUS-GAPS SUM DOES **NOT** KILL IT,
which is the surprise and which an earlier revision of this bullet got wrong in both directions: implicit
tracks are content-sized, so the row still tiles the content box exactly — 1238.0008px against a 1238px
box, a 0.0008px delta well inside the spec's 1.5 tolerance. That assertion is kept because it pins a
DIFFERENT failure (four tracks that do not fill the box), never as a second detector for this one.
★★ The spec used to carry an inline comment claiming the opposite ("a `grid-cols-4` that Tailwind failed
to emit would leave a single implicit `auto` track, which the length check already catches") and this
file then declared the contradiction unsettled and told the reader to go run the mutant. It was settled
by running it; the spec's comments now carry the measurement at each assertion, and the work does not
need redoing.

★★ **HIDE→RESTORE DISCARDS A RESIZE, ON PURPOSE — it is a decision, not an oversight, and nothing but
this paragraph says so.** `restoreTile` splices the tile back at its CATALOGUE default `{w, h}`
(`spec.w`/`spec.h`), never at the size it carried when it was hidden, because `hideTile` drops the whole
`PlacedTile` and keeps only the id on the shelf — the size is gone before restore is reached. So a user
who narrows `burn` to w:1, hides it and restores it gets its catalogue 2×8 back. `dashboard-layout.test.ts` pins this
("appends a hidden tile to the board at its catalogue default size"), so a change of mind has to go
through that test rather than sliding in. ★ Preserving it would mean shelving the `PlacedTile` instead
of the id, which changes the stored shape (`hidden: DashboardTileId[]`) and therefore
`arrangement-store.ts`'s validation, `reconcile`'s de-duplication and every stored blob in the
field. Not worth it for a lost span — but say so out loud, because "I resized that and it came back
wrong" reads as a bug to whoever hits it.

★★★ **A GATE DECIDES WHAT RENDERS, NEVER WHAT IS STORED.** `reconcile` takes ONE argument for exactly
that reason, and `dashboard-layout.test.ts` pins its arity so the parameter cannot creep back: a
gated-off tile KEEPS its stored position, so switching Budget off and on again does not lose the burn
tile's place. `useDashboardLayout` has no `gate` option either. Filtering happens at RENDER, in
`dashboard-panel.tsx`, against each tile's own `gate` from the catalogue, through ONE shared
`isRenderable` predicate consumed by the board AND the shelf. ★★ IT WAS INLINE IN TWO PLACES AND THEY
DRIFTED — this bullet said "INLINE, with no shared helper" and went on saying it after the drift was
fixed. The shelf tested only that the id was a KNOWN tile, so a gated-off HIDDEN tile still listed a
chip, counted toward "N hidden", and offered a Restore that made the chip vanish with nothing appearing
— the board's own filter dropped it again. ★ The visible consequence of the fix is that the shelf's
count now SHRINKS when a module is switched off: a hidden tile whose gate is off leaves the shelf too,
and comes back the moment the module returns (storage is still gate-free, so it keeps its place).
★★ There was an earlier shared helper too: a catalogue-order `liveTiles(gate)` export in `dashboard-tiles.ts`, which
three comments here named as "the render layer filter" while NOTHING called it. It is DELETED. The
claim survived review because `liveTiles` was a real export and `docs:symbols:check` only proves a
backticked NAME exists, never that a claim about it is true — a green symbol gate is not coverage of a
claim. ★ Do not reintroduce it: the panel filters PLACEMENTS in board order and additionally requires
a rendered body, so a catalogue-order list is a different function, not a shareable one.
★★ THAT SECOND CONJUNCT IS REDUNDANT AT EVERY TILE TODAY — it is not, as this file and the predicate's
own docstring both used to say, a safety net. `buildTileBodies` builds TEN of its eleven bodies as
React ELEMENTS (`burn` chooses between two elements), and an element whose component renders `null` is still non-null, so
`bodies[id] != null` cannot see it; the other, `completionTrend` (no ordinal — list the keys in source order with
`awk '/^export function buildTileBodies/,0' src/app/dashboard-tile-bodies.tsx | grep -oE '^    [a-zA-Z]+:'`), is the one ternary that can be null, and its gate
(`hasCompletionTrend` = `completionSeries.length >= 2 && !noActiveScope`) is STRICTLY STRONGER than the
body's own `length >= 2`, so the gate has already excluded every null case. Count the two shapes:
`awk '/^export function buildTileBodies/,0' src/app/dashboard-tile-bodies.tsx | grep -cE '^    [a-zA-Z]+: '`
returns 11 keys (measured 2026-10-16, after the `forecast` tile joined), and the same awk piped to
`grep -c ') : null'` returns 1, the `completionTrend` ternary; the stricter `: \(` shape matches only 8, because
`burn` and `completionTrend` open with a ternary and `forecast` is a one-line element. It is KEPT as the other half of a two-sided contract
— a body that turns conditional without its gate following would otherwise render empty tile chrome —
but NOTHING enforces the redundancy, so a new tile still has to get its gate right.

★★ **THE TILE CHROME OWNS THE FRAME AND THE TITLE** — `arrangement-tile.tsx` draws the bordered
`<section>` and renders the `<h3>` (`dashboard-tile.tsx` is now a thin adapter that only binds
`testIdPrefix="tile"` and the Dashboard's id union) — so a body in `dashboard-tile-bodies.tsx` must be UNBOXED and
UN-TITLED, or it stacks two borders and two identical headings. The catalogue's `labelKey`s were chosen
to match the headings these cards used to carry themselves. ★★ THE TEST IS THE TEXT, NOT THE COMPONENT:
`RaidRegisterCard` keeps its `Section` heading because "Top open RAID" DIFFERS from its chrome title
"RAID register", while `InsightsCard`'s heading was byte-identical to `dashboardInsights` in BOTH
dictionaries and was removed. ★★ That header used to record a "ONE DOCUMENTED EXCEPTION" for
`InsightsCard`, on the grounds that `insights-panel.tsx` renders it too. It does not — that panel
renders its own list and merely shares the `insightsCardTitle` string — and the tile double-titled on an
axe-scanned view for as long as the false premise stood.

★★ **THE ARRANGEMENT IS PER-DEVICE, PER-PROJECT localStorage — NOT a `Workspace` field**, so none of the
six write paths change and no codec, DDL or golden fixture is touched. ★★ THE STORE IS SHARED AND
`dashboard-layout-store.ts` IS NOW A THIN ADAPTER — it keeps no map, applies no cap, validates
nothing and does not import `device-store` at all; it holds `DASHBOARD_LAYOUT_KEY`, re-exports
`MAX_PROJECTS`, and casts down to `DashboardLayout`. ★★★ ONLY THE FIRST OF THOSE THREE HAS A
PRODUCTION CONSUMER, and reading that sentence as a description of live plumbing is the mistake:
`use-dashboard-layout.ts` imports `DASHBOARD_LAYOUT_KEY` and nothing else from here, the
`MAX_PROJECTS` re-export is imported by NOTHING, and the casting wrappers `loadLayout`/`saveLayout`
are exercised only by `dashboard-layout-store.test.ts` and `use-dashboard-layout.test.tsx`. That is
the same test-only status the five `dashboard-layout.ts` operations carry above, arrived at the same
way — the hook extraction routed production through `useArrangement` →
`loadArrangement`/`saveArrangement`, leaving both wrappers orphaned. Enumerate rather than trust this
paragraph: `grep -rn "dashboard-layout-store" src/app e2e --include=*.ts --include=*.tsx`. The map
itself lives in `arrangement-store.ts`
(`loadArrangement`/`saveArrangement`), which keeps one `{[projectId]: layout}` map PER KEY, capped at
`MAX_PROJECTS` with insertion-order recency, over `device-store.ts`'s `readDeviceJson`/`writeDeviceJson`
envelope — the same shape as `landing-state.ts`, so `clearAppConfig`'s `aipm-cockpit:*` sweep already
clears it. Validation is its exported `isArrangementLayout`, which is what `reconcile`'s ★★★
precondition demands and which no longer has a Dashboard-only copy. A write failure (quota, private
mode) is swallowed on purpose: the arrangement is a preference, not data.
★ Popout is READ-ONLY (`readOnly` from `useDashboardLayout`) — no grips, no ⋮, no shelf, no persist.

★★ **PER-TILE CONTROL NAMES MUST BE TILE-UNIQUE, AND THE AXE GATE CANNOT SEE A COLLISION AT ANY SEED
SIZE** (AGENTS.md carries the measurement: no rule under the four tags `e2e/a11y.spec.ts` requests flags
two controls sharing an accessible name). Every tile renders the same grip, the same ⋮ and the same size
chooser, so each of those names carries the tile title; and inside ONE ⋮ menu both axes offer a value
labelled "2", so `optionAriaLabel` has to carry the axis as well as the tile. Dashboard IS in axe
`A11Y_VIEWS`, and the unit tests are still the only possible detector for this class.

★★★ **EVERY ⋮ COMMAND THAT CLOSES THE POPOVER MUST SAY WHERE FOCUS GOES, AND THE DESTINATION IS NOT THE
SAME FOR ALL OF THEM.** `PopoverPanel` focuses the first control on OPEN and restores focus to nothing on
close — there is no focus-restore in it, `use-dismissable.ts` or `dismissal-stack.ts` — so a command that
unmounts the panel drops focus on `<body>` unless the panel puts it somewhere. That stranded a keyboard
user at the top of the document after using the menu that IS this surface's keyboard path (the drag
primitive's own arrow keys are off here, `keyboard: false`). Three cases, each measured:
• **Hide** → the hidden-tiles badge (`DashboardHiddenBadge`, spec C). The ⋮ trigger it was anchored to
  goes with the tile, and the badge is the route back. ★★ It is a POST-COMMIT focus request (the same
  effect as Move below), never a synchronous `.focus()`: the badge is absent at a count of 0, so hiding
  the FIRST tile MOUNTS it in the very commit the hide causes.
• **Restore** → the badge again while tiles remain hidden; the restored tile's own ⋮ trigger when the
  restore empties the tray, because the badge unmounts at 0. The chip's own Restore button is removed by
  the click that restores and the remaining chips shift, so the chip list is the wrong target.
• **Move** (earlier / later / first) → **the moved tile's own ⋮ trigger**, so a second press needs no
  re-navigation. ★★ TWO THINGS MAKE THIS DIFFERENT FROM THE OTHER TWO. It fires from a `useEffect` keyed
  on a fresh request object, NOT from the handler: React reorders a keyed list by MOVING the existing DOM
  nodes and moving a focused element blurs it, so a synchronous focus would be undone by the very
  re-render the move causes. And it resolves the trigger by TILE ID through a ref map
  (`menuButtonRef` on `DashboardTile`), never through `menuAnchorRef` — that holds a node captured
  BEFORE the reorder, and focusing a stale node is a silent no-op, i.e. the same defect one level down.
  ★★★ jsdom CANNOT TELL THE TWO APART: the synchronous version passes the unit test. Measured, so do not
  "simplify" it back on the strength of a green suite.
★★ **THE ⋮ MENU AND THE SHELF ARE GENERIC NOW, and the names below are the Dashboard's ADAPTERS.**
`ArrangementBlockMenu` / `AxisGroup` (`arrangement-block-menu.tsx`) and `ArrangementShelf`
(`arrangement-shelf.tsx`) hold the behaviour; `dashboard-tile-menu.tsx` and `dashboard-shelf.tsx` keep
`DashboardTileMenu` / `TileAxisGroup` / `DashboardShelf` as thin bindings (★ since spec C `DashboardShelf`
binds only the TRAY, `ArrangementShelfTray`; the toggle is the Dashboard's own `DashboardHiddenBadge`,
while Reports keeps the combined `ArrangementShelf`), so every claim below is still
true of the Dashboard — read it in the generic file before changing it. ★★★ The one real design change:
the menu takes its four span BOUNDS as props and no longer calls `tileById` itself. That lookup and its
`return null` moved to the Dashboard adapter, so the shared component can no longer render NOTHING —
a state indistinguishable from a menu that failed to open.

★★ **RESIZE IS NOT IN THAT LIST AND MUST NOT BE ADDED TO IT.** `TileAxisGroup`'s `onPick` calls
`onResize` and nothing else, so the size radios do NOT close the popover; the pressed control stays
mounted and keeps focus by itself, and the panel is portaled so the tile re-rendering at its new span
cannot disturb it. Verified before the move fix was written, precisely so no machinery was added for a
defect that is not there, and pinned by a test that goes red if a future change makes resize close the
menu.

★ **An axis where `min === max` renders NO chooser** — `TileAxisGroup` shows a static "fixed at N" line,
because a row of values with all but one disabled reads as a broken control. No catalogue tile pins an
axis today, so that branch is reachable ONLY through the exported `TileAxisGroup`, which is why it is
exported. ★ Values outside a tile's own limits are not rendered rather than disabled: `SegmentedControl`
has no per-option `disabled`, and forking it would have cost the APG roving, the sole tab stop and the
non-colour selected state.

★ **The abandoned bento is still worth knowing**, because it is why dense packing matters: a fixed
`lg:grid-cols-2` grid with `items-start` and wildly uneven card heights trapped large wide-screen voids
under the short KPI/Progress cards. The multicolumn masonry that replaced it killed the voids but owned
the order; the arrangeable grid keeps dense packing AND hands the order to the user.

The Trends widget (`props.tursoActive`-gated `VarianceSummary`) is now the `trends` tile and is still a
click-through button → navigates to the Trends view (`onNavigate("trends")`).
★ Tip-of-the-day (`DashboardTipCard`, `dashboard-tip-card.tsx` + pure English-only `tips.ts`)
is a dismissable headline card that rotates one tip per day; per-device `aipm-cockpit:tip-state` (next/dismiss),
popout read-only, day captured via lazy `useState` (purity — no `Date.now()` in render).
★★ **Digest email (`use-digest.ts` + `digest/digest-mail-sender.ts`):** `createDigestMailSender`'s CONTRACT is
resolve ONLY on a mail Graph actually accepted, THROW on every other outcome — the hook treats a resolved
promise as "sent" and confirms it to the user, so reporting a failure and then resolving produced a false
"Digest email sent." with nothing in the mailbox. All user feedback lives in the HOOK (success toast, no-account
guidance via `reportCapabilityGap`, failure via `reportSilentFailure`); the sender only throws, and its message
must stay free of the recipient and token (it reaches the diagnostics ring). ★★ `generate()` takes THREE independent flags — `advance` (reschedule the cadence), `notify` (desktop
notification), `narrative` (a BILLED AI call). They were one flag, so emailing had to advance the cadence just
to get its narrative: clicking Email with the feature disabled pushed the next digest out a full week. Email
passes `advance:false, narrative:true`; a not-due remount passes all false. Never re-couple them — the
narrative is billed and must never ride along with something else. ★★ The duplicate-send guard is a
`sendingRef`, NOT the `busy` state: `emailDigest` awaits `generate()`, whose own `finally` clears `busy`, so
between that and the next `setBusy(true)` the flag is false and two clicks in one tick BOTH sent (verified —
it really sent twice). `busy` stays for the disabled/visual state only. ★ `generate()` is deliberately OUTSIDE
the send's `catch` so one of ITS failures can't surface as "digest email failed".
The presentational slices:
- `dashboard-sections/dashboard-hero.tsx` (`DashboardHero`) — now ONLY the compact Overall RAG band +
  Adjust-health `<details>`; OWNS the `OverrideSelect` helper. Props trimmed to
  `{lang, today, model, status, setStatus, showBudget?, showChanges?, dc}` — `trends`/`topActions`/
  `onOpenAction`/`onNavigate` were REMOVED (they moved with the KPI/Top-actions cards).
- `dashboard-sections/dashboard-kpi-strip.tsx` (`DashboardKpiStrip`) — the "at a glance" KPI tiles
  (complete % with its `dashboardCompletedOf` count · R/A/G · overdue · open RAID, plus Effort SPI · Effort CPI whenever `model.evm.spi`/
  `model.evm.cpi` is non-null — spec C, independent of the Budget module; when `trends` is passed,
  overdue and open-RAID carry a `TrendArrow` and completion carries one only outside the
  no-active-scope state below). The body of the Dashboard's `kpi` tile AND of Reports' `stats`
  block, which passes no `trends` (the arrows compare against the last DASHBOARD visit) and no
  `onNavigate`. Its `model` is a `KpiStripModel` from `computeKpiStripModel`, which
  `computeDashboard` also reads, so the two surfaces cannot disagree. Uses a
  `dc.kpiPad` card wrapper (NOT `<Section boxed>`, which hardcodes `p-4` and ignores compact density).
  ★ `kpiPad`, not `cardPad` (§585): same horizontal padding, but compact drops the vertical padding — with
  it, a wrapped strip overflowed its h:3 tile body by 3px at the 72px row unit.
  ★ The count and the R/A/G cell came from the retired `progress` tile, merged here so completion renders once; the
  Progress caption split into the two cells' tooltips (`dashboardCompleteHint` · `dashboardRagSplitHint`).
  ★★ Its columns come from `KPI_STRIP_COLS`, keyed on the VISIBLE cell count (every member of `KpiCellCount` — so no count leaves
  an empty cell) and read as CONTAINER queries off that wrapper, which is the `@container`: they size to the
  tile, not the viewport (§581). The breakpoints are measured label widths; the derivation sits on the constant.
  ★★★ **NEVER RE-DERIVE "is this project all cancelled" — call `hasNoActiveScope(progress)`
  (`dashboard.ts`), or `tasksHaveNoActiveScope(tasks)` when you hold only tasks.** Both go through the
  one `scopeCounts`, so a surface gated on either cannot drift from the tiles. This rule exists
  because the predicate WAS re-derived: the Progress tile got the state and the KPI card did not, and
  for four commits one dashboard showed "No active scope" beside "Complete 0%". THREE more surfaces
  then turned out to render the same metric — the completion sparkline, and the Trends variance row
  in both of its consumers (gated in `use-snapshots.ts`, the hook that PRODUCES `variance`, not at
  either render site). In that state the completion tile drops its `TrendArrow`, `KpiGradientBar` and
  `hint` together, since each explains a percentage it no longer shows. ★ `total === 0` is
  DELIBERATELY excluded — an empty project keeps 0%, and a test pins that exclusion.
  ★★ DROPPING `hint` CHANGES THE TILE'S BOX: `Tile` only wraps itself in the
  `relative h-full w-full` div when `hint` is present, so the completion tile is a DIFFERENT element
  in the grid between the two states. Harmless in the `grid` strip (cells stretch), but jsdom has no
  layout so no test here can see it — eye-verify this tile in both states, and never assume the
  wrapper is there when writing a `.parentElement` walk against it.
  ★ The R/A/G cell beside it leaves closed-but-never-delivered work out of its counts and discloses it
  as a ✕ count (`outOfScope`; `docs/open-followups.md` §66, closed), so an all-cancelled project reads
  "No active scope" beside zero R/A/G counts and the cancelled count.
- `dashboard-sections/dashboard-top-actions.tsx` (`DashboardTopActions`) — the ranked Top-actions queue;
  returns `null` when `!topActions?.length`. ★★ The panel no longer gates a wrapper on that: the old
  `break-inside-avoid` masonry wrapper is gone and the condition moved into `TileGateInput`
  (`hasTopActions`), so an empty queue means the whole `topActions` TILE does not render. The other
  inline masonry conditions moved the same way (`hasInsights`, `hasCompletionTrend`). ★ Since spec C its
  `topActions` prop is no longer the raw `computeNextActions` list — `workspace-section.tsx` feeds it
  `topGroupPrimaries(nextActionGroups, 5)` (`next-actions/group.ts`), one primary action per GROUP, capped
  at 5. That is the same grouping the hero and `ActionsPanel` read, so a snoozed/escalated signal that
  merges into another action's group disappears from this tile too, not just from the Now/Soon rows.
- `dashboard-sections/registers-band.tsx` — split into `RaidRegisterCard` (gated on `showRaid`) +
  `UpcomingCard`, the bodies of the `raid` and `upcoming` tiles; the old combined `RegistersBand` wrapper
  was RETIRED.
- `dashboard-sections/dashboard-narrative.tsx` — `NarrativeSummary` (the ONE status summary: saved text
  plus an Edit button (a pencil `IconButton` in the card's top-right corner, beside the text, its name on `label` + `title`), or a TEXT Add button when empty, that swaps in `NarrativeEditor` in place; it ALWAYS
  renders, because it is the only UI writer of `status.narrative`, except read-only AND empty, which
  renders null; a popout gets no button) + `NarrativeEditor` (owns the draft + the render-time reconcile +
  the Clear nonce; the rich-text surface is named by its `label`, NOT a placeholder — axe). ★★ The editor
  closes on Save, on Escape, or when focus leaves its whole region, decided from `relatedTarget`.
  ★★ Escape COMMITS the draft (it never discards) and returns focus to Edit. It goes through
  `useDismissable` as a `layer` gated by `useClaimsWhenFocusWithin`, so the heading menu (opened later)
  takes the first Escape and a surface opened before the editor never sees the one it consumed. The
  focus return uses `preventScroll` (a click on tile text far down the page also
  closes with focus on `<body>`), and its frame is cancelled on unmount. A popover the
  region opened (the heading menu, portaled to `document.body`) counts as inside through its trigger's
  `aria-controls`, and a null `relatedTarget` with `document.hasFocus()` false (leaving the window)
  keeps it open. A toolbar-button
  CLICK never blurs the editor, so the Bold test cannot pin that rule — the keyboard Tab/Shift+Tab tests
  in `dashboard-narrative.test.tsx` do. ★ Inline, Save is never disabled: pressing it blurs the editor,
  the blur commits, and a Save disabled by that commit swallowed the click. ★★ The editor region is
  `print:hidden` and a print from the BROWSER menu leaves it open (that is leaving the window), so while
  editing `NarrativeSummary` also renders a `hidden print:block` copy of the STORED summary — without it
  that printout has no status summary at all. The in-app Print button never reaches this state: pressing
  it moves focus out of the region, which closes the editor first.
★ ALL tier/card spacing uses `dc.*` density classes, never literal `gap-*`/`space-y-*`/`p-*`/`mb-*`.
`DashboardPanelProps` is unchanged by the reorg (the ~30 test/caller sites were untouched).
★★ `DensityClasses` has SIX fields — `{outer, kpiGap, cardPad, kpiPad, sectionGap, tileRow}`; `kpiPad` is the
KPI strip's own padding (§585). An earlier sixth,
`cardGap` (`mb-4`/`mb-2`), was the masonry's inter-card margin and is REMOVED along with it. It
outlived the masonry for one release because `dashboard-density.test.ts` still asserted its value, so
nothing went red — a test over a dead field is not evidence the field is used. ★ The two surviving
`toEqual` assertions pin the WHOLE object, so re-adding a field there is a red test rather than silent
regrowth; keep them exact-shape rather than per-key. Re-derive the count, don't trust it:
`grep -c ": string;" src/app/dashboard-density.ts`.

The Dashboard (`dashboard-panel.tsx`, owns `computeDashboard`) opens with a greeting + "since you last
looked" delta strip, with the four RAG `OverrideSelect`s folded into a `<details>` "Adjust health
ratings" disclosure inside `DashboardHero`. ★★ This used to add "then the ranked top-actions queue
(promoted ABOVE the health band)" — top-actions is a TILE now, so it sits in the grid BELOW the hero,
and a user can move it anywhere or hide it. ★ Since spec C row 2 carries the Next-Actions HERO
(`pickHeroGroup`, the rule the Next-actions page uses) beside Overall status — the one ranked item above
the grid; the Top-actions tile keeps listing that action too, by decision, and the hero's CTA names carry
a section segment so the two never collide. Dashboard
IS in axe `A11Y_VIEWS`. Built as slices:

- **Delta strip:** pure i18n-free `dashboard-delta.ts` (`computeDelta` diffs the activity log by
  `timestamp > lastVisitAt` + a prior RAG snapshot → `DeltaResult`; `buildGreeting`); per-project
  localStorage store `landing-state.ts`; hook `use-landing-delta.ts`; presentational
  `dashboard-delta-strip.tsx`. ★★ `landing-state.ts` is a per-BROWSER, per-PROJECT store (single key
  `aipm-cockpit:landing-state` → `{[projectId]: LandingState}` map, capped 50 most-recent) — NOT a Workspace
  field (zero backend write paths), OUT of exports/Turso, cleared by `clearAppConfig`'s `aipm-cockpit:*` sweep.
  Keyed off workspace-section's `currentProjectId ?? "default"`. ★★ `use-landing-delta` captures the delta
  ONCE at mount via a LAZY `useState(() => computeDelta(loadPrior, …))` (reads the PRIOR snapshot before
  advancing) and advances the stored snapshot in a DEBOUNCED (4s) `useEffect` that ONLY writes localStorage
  (a side-effect, NOT setState) — both shapes are deliberate to pass the react-hooks PURITY +
  `set-state-in-effect` bans; `new Date()` lives in the timeout callback. Popout = read-only (no advance).
  ★★ CHIP CLICK ROUTING: deep-links RAID/milestone/change to the SPECIFIC item via `requestOpen(view, id)`
  (wired in `workspace-section.tsx`, same channel as the Action Center) — `onOpenRaid`/`onOpenMilestone`/
  `onOpenChange` carry their id arg. Only the AGGREGATE delta-strip milestone/change chips + the
  milestone-horizon "+N more" affordance stay view-LEVEL (pass sentinel `-1` → target panel's `pendingOpen`
  effect finds no item → view switch only). `onOpenTask` OPENS A SPECIFIC EDITOR by id (`tasks.find(id)`),
  so it MUST be gated on a real `repTaskId` (first overdue/due-soon) or the chip is a DEAD `-1` no-op button
  (the strip downgrades a handler-less chip to a non-interactive `<span>`). ★ `DashboardPanel.projectId` is
  OPTIONAL (defaults `"default"`) so the ~30 existing test render sites don't break. ★ greeting hour via
  lazy `useState(() => new Date().getHours())` (purity — no `Date` in render body). ★ `newOverdue` lower
  bound is INCLUSIVE (`dueDate >= sinceDate && < today`): a task due ON the last-visit date wasn't overdue
  then (due end-of-day) but is now. ★ strip chips are real `<button>`s (text = accessible name), flip labels
  are `<span>`s; the `<details>` is keyboard-native and keeps the override `<select>`s in the DOM (so
  `getByText("Overall")` still resolves).
- **Milestone horizon strip ("what's coming"):** pure engine `bucketMilestonesByHorizon` (in
  `milestones.ts`) buckets NON-achieved milestones into `overdue`/`thisWeek`/`next2Weeks`/`later` by
  CALENDAR days (`HORIZON_THIS_WEEK_DAYS=7`, `HORIZON_NEXT_DAYS=21`; UTC-midnight `Date.parse`, no
  `new Date()` of now — `today` passed in); overdue-first, a `d < 0` safety net also routes to overdue, an
  unparseable date → `later` (never crashes, never false-overdues). Each `HorizonEntry` carries its
  `milestoneStatus`. Presentational `milestone-horizon-strip.tsx` REPLACED the old flat dashboard
  Milestones list (same `showMilestones`-gated `Section` slot; buckets via a `useMemo` over
  `props.milestones`+`props.tasks`+`today`+`holidaySet`; `onOpenMilestone` ignores its arg → routes to the
  milestones view). ★ The ENGINE is uncapped (full + testable); the STRIP caps each bucket at
  `MAX_PER_BUCKET = 5` rendered chips with a "+N more" affordance (bucket header still shows the TRUE
  total) — without the cap a large portfolio's `later` bucket floods the cell. ★★ REUSABLE a11y LANDMINE: a
  `RagBadge` (renders `<span role="img" aria-label="Red"/"Amber">`) placed INSIDE a `<button>`/clickable
  chip BLEEDS its label into the element's computed accessible name (→ "Red ⚠ M1 · date"). Wrap it in
  `<span aria-hidden="true">` whenever the visible ⚠/text already conveys the meaning — applies to ANY
  RagBadge-in-button. ★★ INVERSE trap (same class): an `aria-label` on a NON-interactive BARE `<div>`/wrapper
  (no `role`) is NOT announced by screen readers — dead markup. To name a decorative graphic (SVG
  sparkline/chart), put `role="img"` + `aria-label` ON THE GRAPHIC element itself (mirrors
  `trend-chart.tsx`), NOT on a wrapper div. axe does NOT flag the dead-label case, so it passes the gate
  while the meaning is invisible.
- **Coaching CTAs (first-open story):** pure i18n-free `dashboard-coaching.ts`
  `computeCoaching({taskCount,milestoneCount,budgetCount,showMilestones,showBudget,aiConfigured})` →
  ordered `CoachingCta[]` (`{key,labelKey,view}`, keys+`AppView` only). ★ GATED on `taskCount === 0`
  (blank project) → returns `[]` once any task exists, so the card SELF-HIDES (no dismiss control). Order:
  Add task(`open-points`) · Configure AI(`settings`) · Add milestone(`milestones`) · Set budget(`budget`),
  each gated on its module/empty condition. Presentational `dashboard-coaching-card.tsx` (returns null when
  empty); rendered right after the delta strip. ★★ NAV from the dashboard uses a single `onNavigate` prop
  wired to `useWorkspaceTab().setActiveTab` (the SINGLE active-view source — routes to `open-points`
  correctly even though tasks render in a separate `TasksSection`, not WorkspaceSection). ★★ The
  Anthropic-key "configured" signal is `settings.ai.apiKey` (NOT top-level `settings.apiKey` — that does
  not exist; `apiKey` lives on the nested `AiConfig`); use `!!settings.ai.apiKey?.trim()` (in-memory
  hydrated value, blanked on disk by `writeSettings`, passphrase-locked → `""` → unconfigured). ★ New
  `DashboardPanel` props `onNavigate?`/`aiConfigured?` are OPTIONAL (back-compat with ~30 test sites).
  ★★ EXHAUSTIVE-DEPS LANDMINE: a `?.length`/`obj.member`/any complex expression INSIDE a `useMemo` dep array
  is a react-hooks/exhaustive-deps WARNING. ★★★ IT IS FATAL, AND THIS LINE HAS NOW BEEN WRONG IN BOTH DIRECTIONS — do not
  trust the next revision of it either. The rule is severity 1, which did NOT fail the build while
  `npm run lint` was bare `eslint`; §214 changed that script to `eslint --max-warnings=0`, so all 25
  severity-1 rules now fail it. Check both halves rather than this sentence: `npx eslint
  --print-config src/app/icons.ts` for the severity, and `node -e "console.log(require('./package.json').scripts.lint)"`
  for the flag. Fix it anyway — HOIST it to a scalar local (`const milestoneCount =
  props.milestones?.length ?? 0`) and depend on that. ★ The greeting summary is suppressed when
  `needsYou===0 && milestonesSoon===0` (avoids "0 items need you" on a blank project). ★ The live demo seeds
  a POPULATED project so the coaching card is ABSENT at scan time (buttons eye/unit-verified, not axe-gated).
- **KPI trend arrows ("which way is it moving"):** the "at a glance" KPI strip's completion % · overdue
  · open RAID cells, each with a trend arrow (↑/↓/→) + signed delta vs LAST VISIT.
  Pure i18n-free `dashboard-trends.ts` `computeMetricTrends(prior, current)` → `Record<MetricKey,
  MetricTrend>` (`{value, delta, direction, improved}`); per-metric `HIGHER_IS_BETTER` (completion up = good;
  overdue/openRaid up = bad). ★ `delta===null ⟺ improved===null ⟺ no prior value` → arrow renders NOTHING;
  exactly-flat `delta===0` → `improved:false` + `direction:"flat"` ("unchanged", muted, NOT worsened).
  Presentational `trend-arrow.tsx` returns `null` when `improved===null || delta===null`; glyph + signed
  delta are `aria-hidden`, the WRAPPER carries the full `aria-label` (label-bleed class — never let the glyph
  become the accessible name). ★★ REUSES the per-project `landing-state` snapshot — `LandingState.metrics?:
  MetricSnapshot` rides the SAME `aipm-cockpit:landing-state` map (zero new backend paths); guard accepts an
  optional metrics object. `use-landing-delta` returns `{delta, trends}` — trends mount-captured in the SAME
  lazy `useState` (reads `prior.metrics` before advancing), `metrics` written in the SAME debounced 4s
  advance (popout read-only). ★ The KPI tile VALUE reads LIVE `model`
  (`progress.percent`/`overdue.length`/`openRaidCount`); the arrow is mount-captured vs prior — same
  mount-snapshot asymmetry as the delta strip (a mid-visit reload can briefly diverge value vs arrow;
  accepted). ★ `DashboardModel.openRaidCount` is the TRUE open (non-terminal) RAID count — `topRaid` is
  capped at 5 so can't be the source; REQUIRED field but the only literal `DashboardModel` construction
  (`snapshot.test`) is an `as unknown as` cast. ★ `complete` KPI is a PERCENTAGE → `TrendArrow` takes a
  `unit` prop (`"%"`) so the visible delta (`+5%`) + aria-label aren't ambiguous; counts pass `""`. ★ `Tile`
  (`report-table.tsx`) gained an optional `trend` slot, rendered at the RIGHT END OF THE VALUE ROW (not a
  line of its own), sharing that end with `rag` — wrapped together only when both are passed, since
  `justify-between` would centre the middle one. ★ Every KPI cell is as tall as the tallest (Complete, with
  bar + count): the strip's grid is `auto-rows-fr` (equal rows even when it wraps) and each `Tile` takes
  `fill` (`h-full`, and `flex flex-col` on the button — a stretched `<button>` otherwise centres its content
  vertically). jsdom sees only the classes; the heights are measured in `e2e/dashboard-grid.spec.ts`'s
  KPI-strip fit test. Trend templates are i18n EN+DE.
- **Completion-trend sparkline ("trajectory"):** compact DATED line of % complete over time (first/last value above it, first/last date below it — "Today" when the
  last point is today's figure; `CompletionTrendBody` in `dashboard-tile-bodies.tsx`), in a
  self-hiding card below the KPI strip. Pure i18n-free `completion-trend.ts`
  `computeCompletionTrend({snapshots, activity, currentDone, currentTotal, today})` → `CompletionPoint[]`
  (`{date,label,percent}` — `date` is the full "YYYY-MM-DD" day on BOTH paths, what the line is spaced by). ★★ SOURCE PRIORITY: if `snapshots` yields ≥2 points → exact
  `SnapshotRecord.pctComplete` series (Turso path) — ★ `pctComplete` is null for a capture taken while
  nothing was in scope (§64): `fromSnapshots` keeps it as a null point, `Sparkline` breaks the line there,
  `CompletionTrendBody` reads its edges from the first/last point WITH a figure, and fewer than two figures
  falls back to the log; ELSE reconstruct done/total from the LOCAL activity log —
  anchor at the live counts and walk `task.created/completed/reopened/deleted` BACKWARD per day (deleted
  task's done-state unknown → assumed NOT done; documented approximation, like `newOverdue`). Neither ≥2 →
  `[]` (card hidden). Pure: `today`+counts passed in; percents clamped 0–100; future-dated + non-task events
  ignored; trailing cap `MAX_POINTS=12`. ★ ALWAYS-ON, no `tursoConfig` guard — on file/IDB `snapshots` is
  `[]` so the log path runs automatically (reads snapshots opportunistically, never WRITES). Presentational
  `sparkline.tsx` (pure SVG `<polyline>` plus one dot per point, `stroke-ui-dark-blue`, null for <2 points; ★ X is TIME —
  points placed by `date`, so a three-week gap between activity days looks like one (even spacing only as a fallback
  for an unparseable or single-day series); ★ Y is a FIXED 0–100 scale, never min–max-stretched, so a 5-point move
  looks like 5 points; each dot is a zero-length round-capped path with `vector-effect: non-scaling-stroke`, because
  the SVG is stretched non-uniformly and a `<circle>` would draw as an ellipse; optional `ariaLabel`
  prop → SVG gets `role="img"`+`aria-label`, else `aria-hidden` decorative — name rides the GRAPHIC, not the
  bare card div). ★ New optional `DashboardPanel` prop `snapshots?` threaded from `trends.snapshots`; the
  panel reads `activity` straight off `useWorkspace()`'s `activityLog` slice (no activity prop —
  the log is workspace data, not a per-device load). ★ series `useMemo` deps hoisted
  to scalar locals (`snapCount`/`activityCount`/`currentDone`/`currentTotal`/`today`). `model.progress`
  exposes `completed`+`total`. i18n EN+DE.
- **Density toggle ("fit more on screen"):** per-device Comfortable/Compact, SPACING ONLY (no
  font/palette/contrast change). Pure i18n-free `dashboard-density.ts` `densityClasses(d)` →
  `{outer,kpiGap,cardPad,kpiPad,sectionGap,tileRow}` class strings — comfortable REPRODUCES the original
  literals (`space-y-4`/`gap-2`/`p-3`/`gap-4`, a no-op for existing users), compact tightens
  (`space-y-2`/`gap-1`/`p-2`/`gap-2`). ★★ `sectionGap` NO LONGER drives "the two-column section grids
  (Progress+Budget, Milestones+Changes)" — those grids went with the masonry, and its ONLY consumer today
  is the tile grid's gap (`grep -rn "dc.sectionGap" src` → one hit, `dashboard-grid.tsx`). `tileRow` is
  the newer key and drives that same grid's row unit; `cardGap` is REMOVED (see above). ★ Any NEW
  spacing on a cockpit slice MUST use a `dc.*` class,
  NOT a literal `gap-*`/`space-y-*`/`p-*` — a literal ignores compact mode (it bit the two section
  grids of the day: they stayed `gap-4` while everything else compressed).
  `DashboardPanel` takes `density?` (default `"comfortable"`). ★★ ONE control now (the on-panel toggle was
  REMOVED): the SOLE density control is a `SegmentedControl<DashboardDensity>` in `AppearanceSection`
  (Settings→General), writing `settings.dashboardDensity?` (per-device, persisted via
  `setSettings`→`writeSettings` SPREAD — no allowlist edit, mirrors `tasksViewMode`). The panel just reads
  the `density` prop. ★ Settings→General is axe-scanned — SegmentedControl's `ariaLabel` keeps the gate
  green. ★ Compact-test asserts `.space-y-2` PRESENCE only (container-only; a global-absence check is
  brittle). i18n EN+DE.
- **Click-through:** `Tile` (`report-table.tsx`) gained an optional `onActivate`/`activateLabel` clickable
  variant (renders a real `<button>` — axe-safe name via `activateLabel`); KPI/progress/burn tiles + the
  completion sparkline launch their view via `onNavigate`, Top Changes rows + RAID register rows + horizon
  chips deep-link the item. ★ Activity-log rows have NO click-through: the kind→view mapper that once served
  them lost its only caller when the folded Recent-activity disclosure was removed (0.151.0), and was then
  deleted as dead code (§104). Wiring row navigation again is a feature, not a revert.
- **`Tile` `hint` tooltip (★★):** `Tile` (`report-table.tsx`) has an optional `hint?: string` that renders an
  `InfoTooltip` as a DOM **SIBLING** of the tile (`<div className="relative h-full w-full">{tile}<span absolute>
  InfoTooltip</span></div>`), NOT inside the `label`. Embedding an `InfoTooltip` (role=button) inside a CLICKABLE
  tile's label (Tile `onActivate` → `<button>`) is a **nested-interactive axe FAIL** — Dashboard is axe-scanned, so
  the dashboard cockpit tiles (which are click-through) MUST use `hint`, never a label-embedded tooltip. The wrapper
  needs `w-full` or hinted tiles shrink-to-content in flex rows (grid rows stretch regardless; flex rows don't). A
  NON-clickable tile can still embed a tooltip in its label node (budget-report pattern), but `hint` is the safe
  default. ★ tests that walk `getByText(...).closest("div.rounded-lg").parentElement` to reach a tile's row need one
  extra `.parentElement` hop when `hint` adds the wrapper.

- **Deep-link row flash:** shared `use-deeplink-row-flash.ts` — `useDeepLinkRowFlash(view)` (render-time
  reconcile sets `flashId` + a monotonic `flashSeq` nonce; an effect keyed on `[flashId, flashSeq]` does the
  rAF `scrollIntoView({block:"center"})` + a `DEEPLINK_FLASH_MS=1800` auto-clear; the nonce makes a same-id
  re-request re-fire) + `flashOutlineClass(isFlashed)`. Each deep-linkable panel
  (eight files on 2026-10-16, including documents, the resource directory and the Forecast view's milestone
  chances table through `ForecastPanelDeepLinked` — this line said "five" for a while; enumerate with `grep -rln "useDeepLinkRowFlash(" src/app --include=*.tsx | grep -v test`) attaches `containerRef` to its `overflow-auto` scroll
  container (the Forecast view: a plain wrapper around the chances table, which has no scroll container of its own) and adds `data-deeplink-row={id}` + `flashOutlineClass(flashId===id)` to rows; static
  `outline-ui-green` (no bg → never fights row `bg-*` state classes; palette-safe). Fires ALONGSIDE the
  editor-open effect and does NOT clear `pendingOpen` (the panel's own effect does — both fire in the same
  commit; the side-effect is keyed on `flashId` NOT `pendingOpen` so `clearPendingOpen` can't cancel the
  scroll/auto-clear). ★ The Kanban **board** is ALSO wired: `tasks-section.tsx` threads the SAME
  `containerRef`+`flashId` into `<TaskKanban>` (only one of table/board mounts at a time, so the single ref
  is free); `task-kanban-board.tsx` attaches `containerRef` to the outer `overflow-x-auto` div and adds
  `data-deeplink-row`+`flashOutlineClass` to each card `<article>` (card scroll works because the per-column
  vertical scroller is a descendant of the outer ref). ★ Graceful no-ops (no scroll/outline, never crashes;
  editor still opens): tasks **modern full-page edit** (list unmounted) + any row/card hidden by an active
  filter/search (`hideFinishedTasks`, milestone filters). ★ By-design limit: toggling tasks table↔board
  WITHIN the 1.8s window re-points the shared `containerRef` so the OUTLINE shows on the new view, but the
  scroll won't re-fire (`flashId`/`flashSeq` unchanged). ★★ v0.190.0: the modern task editor is now the
  FLOATING `TaskFormModal` (the full-page `TaskEditView` was retired), so the list/board stays MOUNTED under
  the editor and the IMMEDIATE `requestOpen`/`pendingOpen` render-reconcile + rAF scroll flash path covers
  `open-points` deep-links too (no editor-return special case). The old flash-only `pendingFlash`/
  `requestFlash`/`clearPendingFlash` return-path channel on `WorkspaceTabContext` + `task-manager`'s
  `flashOnEditReturnRef` were REMOVED (dead once the editor became a modal) — do NOT reintroduce them; there
  is no `pendingFlash` channel and no reserved `"edit"` AppView anymore. Classic/popout also uses the
  immediate path; all five panels show the flash in modern the same way.
- **Global search:** pure i18n-free `global-search.ts` (`searchWorkspace(ws, query)` → ranked
  `SearchResult[]`; id-exact > title-hit > body-hit tiers, per-type cap `SEARCH_MAX_PER_TYPE`
  round-robin-merged under `SEARCH_MAX_RESULTS`, `SEARCH_MIN_QUERY=2` with pure-numeric `#id` queries exempt
  from the min). Presentational `global-search-box.tsx` uses `combobox-shared`
  (`role=combobox/listbox/option`); module-level `GlobalSearchConnected` wraps `useWorkspace`+
  `useWorkspaceTab`, mounted in BOTH headers (modern `topBarMenus`/`search` slot + classic `AppHeader
  trailing`, not popout). Result select → `requestOpen(view,id)` → deep-link + row flash. ★ The search input
  is a top-bar control → scanned in EVERY axe view; keep its combobox a11y (aria-label + roles) intact. ★
  i18n key is `searchGlobalPlaceholder` (`searchPlaceholder` was taken by the task-table search). ★ Document
  keydown FOCUS SHORTCUT (⌘K/Ctrl-K always; "/" only when no INPUT/TEXTAREA/SELECT/contentEditable is active;
  Escape blurs). Pure `search-highlight.ts` `splitHighlight(text,query)` (indexOf-based, NOT a RegExp from
  input → no metachar/`/s`-flag traps) renders matched segments as `<mark class="bg-ui-green/20
  text-inherit">` in result title+subtitle, query-mode only. Pure `search-recents.ts` (per-device
  `aipm-cockpit:search-recents`, `MAX_RECENTS=8`, validated load, pure `pushRecent` dedupe+cap) — recents shown
  when the box is focused with an EMPTY query, FILTERED to items still present in the live workspace; OUT of
  exports/Turso, cleared by `clearAppConfig`. Unified `items` list (recents on empty, results otherwise)
  drives the combobox; "Recent" header is a non-option `<div>` outside the `<ul>`. ★ PERF: `buildSearchIndex(ws)`
  scans+lowercases the 5 arrays ONCE (query-independent, memoized on the arrays); `searchIndex(index, query)`
  runs per keystroke. `searchWorkspace` kept as a thin back-compat wrapper. Gantt uses the same shape — a
  `Map<taskId,haystack>` memo keyed on `[tasks]` ONLY (do NOT bundle the search text into the prefs memo, or
  every keystroke busts the whole `visible` memo).
- **RAID edit modal map:** `RaidEditModal` (`raid-edit-modal.tsx`) owns draft, query state, derived option
  lists, add/remove handlers; presentational `raid-risk-matrix.tsx` (`RiskMatrix` 5×5 picker, Risk items
  only) and `raid-edit-fields.tsx` (`RaidLinkedTasksField`, `RaidCausedByField` — the two chip-picker
  sections, threaded handlers/state as props). RAID IS in axe `A11Y_VIEWS`.
- **Shared edit-modal chrome (`edit-modal-chrome.tsx`):** three presentational atoms the change/raid/
  stakeholder edit modals repeated verbatim (top cross-file jscpd clones, TD-6): `ModalFieldError` (the
  `<p role="alert">` ui-pink banner — caller keeps the `{error && …}` guard), `StakeholderChipPicker` (the
  linked-stakeholders checkbox chip list — caller keeps its own field-visibility gate; change + raid),
  `ModalEditFooter` (bordered footer, destructive delete left + cancel/submit right — change + stakeholder;
  takes `deleteConfirmKey`/`deleteLabelKey`/`deleteAriaLabelKey?`/`deleteDisabled`/`saveDisabled`/
  `saveLabelKey`). ★ RAID's footer stays BESPOKE (border-less + `InfoTooltip`, no submit-disabled) — divergent,
  deliberately NOT folded in. Presentational only; edit shared modal markup/a11y HERE.
  ★ `EditModalShell` (the resizable/draggable panel + `ModalHeader` + backdrop, in `modal.tsx`) is now used by ALL
  SIX edit-modals — change/raid/stakeholder + absence/milestone/resource (adopted 0.190.39). It takes defaulted
  `widthClassName`/`formClassName` (defaults = the wide 720px two-column form), so a modal overrides ONLY when it
  diverges — today that is every one but stakeholder: absence/resource still pass the narrower 560px width,
  while change/raid/milestone now pass a wide 1280px width (change/raid used to rely on the 720px default;
  milestone used to pass the narrower 560px, and still keeps its single-column form). Changing a default here
  shifts every non-overriding adopter — keep the defaults == the pre-0.190.39 hardcoded values.
- **Stakeholder Influence/Interest map drag:** `stakeholder-map-panel.tsx` chips drag between the 2×2 quadrants
  (native HTML5 DnD, no lib). Pure i18n-free `applyQuadrantMove(s, quadrant)` in `stakeholders.ts` uses
  **preserve-Medium**: high side → "High"; low side demotes only a "High" → "Medium", keeps existing Medium/Low;
  returns `null` on a no-op drop. ★ round-trips are NOT identity (Low → keep-satisfied → monitor yields Medium — the
  2×2 can't express Medium so a demotion out of the high band lands there). Gated on the panel's `onSaveStakeholder`
  prop (omitted → read-only popout mirror, chips not draggable); reuses `handleSaveStakeholder` (functional setter +
  `localModifiedAt` stamp + `stakeholder.updated` log). Chips stay plain (no level badge). The map is NOT in axe
  `A11Y_VIEWS` — drag is a mouse enhancement; the edit modal's High/Med/Low selects are the keyboard path.
  ★★★ **THE DROP-TARGET HIGHLIGHT MUST BE CLEARED ON `relatedTarget`, NEVER ON `target`.** `dragleave`
  mirrors `mouseout`, NOT `mouseleave`: moving the pointer from a quadrant's own padding onto one of its
  CHILDREN fires `dragleave` ON THE QUADRANT with `target === currentTarget` — by those two fields alone it
  is byte-identical to leaving the quadrant for good. A `currentTarget === target` guard therefore drops the
  ring over every chip and over the quadrant label, so the region that LOOKS droppable is the cell MINUS its
  content. Measured in Chromium against the seeded sample workspace, not reasoned: the ring survived on 37%
  of the keep-satisfied quadrant's area against 60 / 49 / 48% for its three siblings, and a real
  Playwright-driven drag logged `dragleave target=DIV[quadrant-keep-satisfied] related=P`. ★★ The DROP was
  never affected — `dragover` bubbles from the child and the cell cancels it, measured accepting at 100/100
  sampled points in all four quadrants — so this reads to a user as "the drop area is much smaller here"
  while every drop they actually attempt works. ★★ Real Chromium DOES populate `relatedTarget` on
  `dragleave`; that is the load-bearing fact and it was measured with a real drag, because a synthesised
  `new DragEvent("dragleave")` carries none and a probe built that way "confirms" the bug is unfixed.
  Same guard as `gantt-rows.tsx`'s row drop indicator — those two are the only `onDragLeave` in `src/app`
  (`grep -rn "onDragLeave" src/app --include=*.tsx | grep -v "\.test\."`).
  ★★ **jsdom implements no `DragEvent`**, so RTL falls back to plain `Event` and an init's `relatedTarget`
  is DROPPED — `fireEvent.dragLeave(el, { relatedTarget })` silently delivers `undefined` and collapses
  every case into one. `stakeholder-map-panel.test.tsx` attaches it to a `createEvent.dragLeave` instead.
  ★★ **`grid-rows-2` on the 2×2 is load-bearing, not decoration.** Without it the implicit rows are `auto`
  and size to their CONTENT, so the row holding the fewer or shorter chips collapses and its two quadrants
  become smaller drop targets than the other two — measured 95px/71px rows before, 83px/83px after. Each
  cell already carries `overflow-auto`, so the trade is deliberate: a quadrant with more chips than fit
  now SCROLLS (measured `scrollHeight` 90 against `clientHeight` 81 at the pane's default half height)
  rather than stretching its row. jsdom has no layout, so the class is the only detector a unit test has.
  ★ It also makes the PRINTED map taller — 676px against 456px under the print overrides, because the
  sparse quadrants pad up to the tallest. Nothing is clipped (every cell measured `scrollHeight` ==
  `clientHeight` there, so the `minmax(0,1fr)`-in-an-auto-height-grid collapse hazard does not
  materialise in Chromium); it is whitespace, and it is the cost of the equal-quadrant guarantee.
  ★★★ **THE LEAVE HANDLER MUST USE A FUNCTIONAL SETTER, because it runs LAST.** `dragenter` on the new
  element precedes `dragleave` on the old, so a pointer jumping straight from one quadrant to its
  neighbour — fast enough to skip the 8px `gap-2` — sets the NEW quadrant and is then nulled by the OLD
  quadrant's own leave, and `onDragOver` never re-sets `dragOverQ`, so nothing recovers it: the
  highlight stays lost for as long as the pointer sits in the new quadrant. `setDragOverQ(prev => prev
  === q.id ? null : prev)` clears only a highlight this cell still owns. ★★ This is INDEPENDENT of the
  `relatedTarget` guard above and survived it — the guard fixes crossing into a cell's own children, and
  this fixes crossing between two cells. Fixing one and declaring the highlight correct is the trap: the
  first shipped fix did exactly that, and a cold review found this one. Both are pinned by
  `stakeholder-map-panel.test.tsx`, and the pins are mutation-proved separately.
- **OOXML export map:** hand-rolled Office export (no lib; own `zip.ts` writer) split by format:
  `export-docx.ts` (`buildDocx`), `export-xlsx.ts` (`buildXlsx`), `export-pptx.ts` (`buildPptx`) over shared
  `export-ooxml-shared.ts` (brand palette consts, `xmlEscape`, `todayHuman`, `PPTX_MAX_ROWS_PER_SECTION`).
  `export-ooxml.ts` is a BARREL re-exporting the 3 builders — `export.ts` consumes them via `await
  import("./export-ooxml")` and `export-ooxml.test.ts` imports from the barrel, so keep those three names
  exported there. (Sections come from `export-sections.ts`.)
- **Sanitize module map:** `sanitize.ts` is a BARREL (`export *`) — keep importing from
  `./sanitize` (**63** importers on 2026-08-04 — `grep -rl 'from "\./sanitize"' src/app --include=*.ts
  --include=*.tsx | wc -l`; a long-stale "≈37" sat here, so re-derive rather than trust the number).
  Pure i18n-free, one-way deps (core ← entities ← records): `sanitize-core.ts`
  (primitives + length caps: `sanitizeText`/`sanitizeMultiline`/`toNumber` EXPORTED, plus the
  field/date/email/label/dependency sanitizers), `sanitize-entities.ts`
  (Absence/Shift/Resource/Role/Discipline/Grade/Plan/Budget/allocations/FxRates), `sanitize-records.ts`
  (Milestone/Change/RAID/Stakeholder/ProjectMeta/SteeringCommittee/timezone — imports only
  `BUDGET_NAME_MAX`+`AMOUNT_MAX`+`sanitizeIdList` from entities; it holds the five DENYLIST merge-site guard tables).
  `sanitize-allowlist-guards.ts` holds the two ALLOWLIST merge-site guards (`ABSENCE_FIELD_GUARDS`,
  `CALENDAR_EVENT_FIELD_GUARDS` and their `dropUnaccepted*Fields`), moved out of records for size headroom
  (§447). The barrel also re-exports `absence-email.ts` and `record-email-guards.ts` — read the barrel
  itself for the current list. ★ A NEW entity sanitizer goes in entities or records
  (whichever cluster); a new shared primitive goes in core. Each `*_SET`/`*_RE` const stays in the file with
  its consumers. Golden byte-stability + `sanitize.test`/`.property` + the 63 importers guard behavior.
- **Codec module maps:** `csv-codecs.ts` and `markdown-codecs.ts` are BARRELS (`export *`) — keep importing
  from `./csv-codecs` / `./markdown-codecs`. Pure i18n-free, byte-stable (golden-workspace pins exact bytes).
  One-way deps:
  • CSV (core ← config ← decode): `csv-codecs-core.ts` (leaf — `*_CSV_COLUMNS` registries, parse helpers,
  the `fieldToString` family + `build*FromObj` decoders shared with the MD codec & Turso schema, csv
  escaping, per-section entity encoders, the low-level `parseCsv` tokenizer), `csv-codecs-config.ts`
  (status/field-visibility/features/steering config-blob codecs + ProjectMeta codecs + the `workspaceToCsv`
  ENCODER assembler), `csv-codecs-decode.ts` (`splitCsvSections` + row→object helpers + entity decoders +
  `decodeRatesMap` + the `csvToWorkspace` assembler).
  • MD (core ← decode): `markdown-codecs-core.ts` (leaf — `*_MD_COLUMNS`, `mdEscape`/`mdUnescape`, per-entity
  table encoders, config/project MD codecs, the THREE self-contained table decoders
  `markdownToMilestones`/`Changes`/`Stakeholders`, the `workspaceToMarkdown` encoder, the shared row
  primitives `splitMdRow`+`markdownTableToObjects`), `markdown-codecs-decode.ts` (`splitMarkdownSections` +
  remaining entity decoders + `markdownToWorkspace`). ★★ `parseCsv` (CSV) and
  `splitMdRow`+`markdownTableToObjects` (MD) were HOISTED into the respective CORE so the config-blob / early
  table decoders share them WITHOUT a config↔decode / core↔decode cycle. ★ Cross-module-referenced core
  internals (the `CSV_SECTION_*` consts, entity encoders, `csvCellEscape`; `mdUnescape`, the row primitives,
  the three MD table decoders) are EXPORTS. A new per-section codec goes in core; a new config-blob codec in
  `csv-codecs-config`; a new assembler stays with its peer.
- **useStorageBackend module map:** `use-storage-backend.ts` keeps the PERSISTENCE core (backend memo,
  reactive refs, `applyWorkspace`, the load/save debounce effects, broadcast sync, the storage-file controls
  `onPick`/`onGrantWriteAccess`/`onOpen`/`onRequestStorageSwitch`, and shared helpers
  `backendFor`/`currentWorkspace`/`commitRegistry`/`persistBackendHandle`/`tursoConfigNow`/
  `reportProjectError`). The two project-operation clusters live in hook factories it composes:
  `use-storage-file-ops.ts` `useFileProjectOps` (switchToProject / createProject / loadProjectFromFile /
  createDemoProject) and `use-storage-turso-ops.ts` `useTursoProjectOps`
  (switch/create/migrate/archive/restore/hardDelete Turso portfolio projects). Each takes a typed `deps`
  object (the live render-scope closure values + shared helpers) and returns the handlers. ★★ These handlers
  MUST NOT be memoized — they read live render-scope state every call (the same reason the originals were
  bare `function` declarations). ★★ The factories are named `use*` and called UNCONDITIONALLY (before the
  single `return`, no early-return precedes them) because the react-hooks PURITY rule REJECTS passing a ref
  object into a plain function call during render — a `use*` hook may receive the hook's refs, a plain
  `createX(deps)` cannot. ★ A new project flow goes in file-ops or turso-ops; a new persistence concern or
  shared helper stays in `use-storage-backend.ts` and is threaded into the deps. Public return shape is
  unchanged.
- **Workspace-section module map:** `workspace-section.tsx` is the view ROUTER (the tabpanel switch); it
  imports the lazy panels from `workspace-panels.tsx` (the **23** `dynamic(ssr:false)` view-panel `export
  const`s, `grep -c "ssr: false" src/app/workspace-panels.tsx` — it read "20" for long enough that the
  count was wrong in two places at once) and the props contract `WorkspaceSectionProps` from
  `workspace-section-types.ts`, which it RE-EXPORTS. Static (non-lazy) panels
  (Dashboard/Milestones/SteeringCommittee/ResourceDirectory) stay imported directly. Routes the axe-scanned
  views, so changes there re-scan them. ★ The two tab-navigation strips (primary tablist + sub-tablist)
  live in `workspace-section-chrome.tsx` (`WorkspaceTabStrip`, presentational, move-only Phase 3 split);
  the router file keeps only the tabpanel switch. Routing pinned by `workspace-section.characterization.test.tsx`.
- **RAID panel module map (gantt pattern):** `raid-panel.tsx` is the orchestrator (state, derivation, edit
  modal); the toolbar is `raid-panel-toolbar.tsx` (`RaidToolbar`), the table is `raid-panel-rows.tsx`
  (`RaidTable`), shared column metadata is the leaf `raid-panel-columns.ts` (`RAID_COL_WIDTHS`/`RAID_CONFIG_COLS`).
  Both presentational pieces are PURE (data + handlers as props). ★ Two brittle source-scan guard tests read
  the file the markup MOVED to: the add-before-search order test → `raid-panel-toolbar.tsx`; `table-head-sweep`
  → `raid-panel-rows.tsx` (same precedent as `gantt-chrome`).
- **Shared calendar toolbar controls:** the two-way Outlook toggle+push+pull toolbar block (duplicated
  verbatim across the RAID / Change / Absence toolbars — only the entity aria-label differed) is one shared
  `CalendarSyncControls` (`calendar-sync-controls.tsx`), keyed by an i18n `entityLabelKey`. Renders null
  unless `m365Configured && !isPopout && onToggleCalendar`. Milestone push/pull stays SEPARATE (manual-only,
  no enable toggle). ★ Tasks (Open Points) hand-rolled its OWN copy of this whole block (enable control + push
  + pull) rather than consuming the shared component, and its control used the bare `calendarSyncEnable` name
  with no entity qualifier — until the 0.211.0 toolbar-polish batch, which moved it onto `CalendarSyncControls`
  (`entityLabelKey="calendarSyncEntityTask"`) like every other calendar-capable pane. The enable control now
  carries the same per-entity accessible name the other panes do ("… – Tasks (due dates)"), which is what
  makes N panes' identically-labelled controls distinguishable under WCAG 2.4.6.
  ★★ IT IS A `ToggleButton`, NOT A CHECKBOX, since 0.212.0 — in all four panes AND in the four Settings rows,
  labelled "Add to Outlook". This bullet said "checkbox" four times after that stopped being true. Query it by
  `role="button"`. The toolbars carry ONLY the enable control; Settings additionally has the auto-sync
  control, which is a `ToggleButton` too — so neither surface has a calendar checkbox left to find.
- **Portfolio health (Turso-only cross-project rollup):** view `portfolio-health` (`portfolio-health-panel.tsx`,
  lazy). Uses the STANDARD resizable content-pane shell (`VIEW_PANE_RESIZABLE_CLASS` +
  `useResizable("aipm-cockpit:portfolio-health-size")` + `ResetSizeButton`; header OUTSIDE the bordered scroller,
  `print-root print-landscape`) — the empty/loading/error states stay full-fill (`VIEW_PANE_FILL_CLASS`).
  Pure `portfolio-rollup.ts` (`aggregatePortfolio`/`deriveMilestoneHealthBucket`) + hook
  `use-portfolio-health.ts`: for each portfolio project it does `new TursoBackend(cfg, projectId).load()` then
  runs the pure `computeDashboard` → per-project RAG/completion/openRAID/milestone rows + aggregate KPIs.
  ★★ Loads SEQUENTIALLY — `TursoBackend.load()` embeds `CREATE TABLE IF NOT EXISTS` DDL OUTSIDE the write
  lock, so parallel loads contend → `SQLITE_BUSY` (the "read-only load" assumption is FALSE). ★★ total
  failure (every project errors) surfaces an error (`PORTFOLIO_LOAD_FAILED`), NOT the empty state (else an
  outage reads as "no projects"). ★ budget RAG needs a REAL plan (period-key alignment) → pass budgets ONLY
  when `ws.plan` exists, never against the placeholder `FALLBACK_PLAN`. ★ effect deps: `configKey` must
  include the authToken (token rotation reloads); `holidaySet` (a Set) via a derived content key. ★ all four
  `computeDashboard` call sites (this hook, dashboard-panel, task-manager snapshot + render model) assemble
  their input via the shared `buildDashboardInput(entities, ctx)` in `dashboard.ts` (one place for the
  14-field shape + `?? []` array defaults); callers do their OWN gating (feature-off / no-plan budgets)
  BEFORE building — pass `[]` for a gated-off entity.

### KPI strip simulation cells (§502)

`DashboardKpiStrip` takes an optional `simulation` (`KpiSimulation`, from `kpiSimulation` in `kpi-simulation.ts`)
and `onOpenHelp`. Absent — switch off, or the strip on Reports — it renders exactly the old cells. Present, it adds
a P80 finish cell and, when `chanceOnTime` is not null, a chance-on-time cell, each a `SimValue` with its own
`SimExplainer`; a line under the grid states the estimate coverage (absent when `estimateCoverage` is null, i.e. nothing
is open) and, when `divergent`, the divergence line.
With the switch on but `simulation` null, the panel passes `simulationGap` (`kpiSimulationGap`) instead and the
strip adds ONE muted, non-sim-styled line under the unchanged cells: "Not enough history to simulate yet: N
finished, needs 10." (or the window-days variant), or "The simulated finish is beyond the 1300-working-day
horizon." The panel computes neither while the switch is off, so the off strip stays exactly the old one. EN
writes the cells' percent unspaced (`kpiSimPercent` `"{0}%"`, like the "62%" completion cell); DE keeps `"{0} %"`.
See [`forecast.md`](forecast.md) "Simulation across the app — part 1" for the forecast, the switch and the rules.

- ★★ `KpiCellCount` is 4 | 5 | 6 | 7 | 8 (`grep -n "type KpiCellCount" src/app/dashboard-sections/dashboard-kpi-strip.tsx`): the fixed four, plus SPI and/or CPI, plus one or two simulated cells. The
  7- and 8-cell column breakpoints (`@[59rem]`, `@[68rem]`) are ARITHMETIC from 127px cells and 8px gaps, never
  measured, and `e2e/dashboard-grid.spec.ts` does NOT cover them. Eye-verify before trusting them.
- ★★ The KPI tile's height changes when the cells wrap or the divergence line appears, with no change in density,
  tiles or flags, so `useMeasuredHeights` takes a `contentKey`; `dashboard-panel.tsx` passes `kpiContentKey` (`kpi-simulation.ts`): `divergent`, whether the chance cell exists and whether the
  coverage line exists (`estimateCoverage` is null once nothing is open), or the switch state plus the gap's `kind` while the simulation is
  null (so the tile re-measures when the gap line appears or changes). ★ It encodes only those inputs: another future simulated element
  that changes height must extend the key, or the tile will not re-measure.
- The "Use Monte Carlo forecasting" switch (`SimulationSwitch`, a `ToggleButton`) sits in the Budget burn tile,
  directly left of "Open in Budget", in both the chart and the no-budget layout: `dashboard-panel.tsx` builds it
  (its wrapper is the intro's Escape anchor) and hands it to `buildTileBodies` as `simSwitch`. ★ The burn tile
  exists only with the Budget module on, and the user can also put it on the shelf; either way the Dashboard has
  no switch, so Edit project (`project-edit-modal.tsx`: a "Forecasting" field beside
  Project manager, through `ProjectForm`'s `projectManagerAside` slot, applied on Save) carries the same switch. The one-time `SimulationIntro` renders while the switch is on, hydrated, not
  seen and not a popout — with or without the burn tile. Its text names both places while the tile is on the
  board (`burnTileShown`, read from the rendered board ids) and Edit project alone when it is not; then "Got it"
  hands focus to the nearest control that takes it, after the note or else before it, instead of the switch. ★ Both, and
  the simulated KPI cells, also need `isViewEnabled("forecast", features)` (`isSimulationActive`). The Forecast is a
  core view, so since it shipped (§502) that is always true unless `RELEASE_HIDDEN_VIEWS` holds it back again.

### Forecast tile and milestone chips (§502 part 2)

Both are simulated surfaces, so both need `isSimulationActive` (switch on AND the Forecast view enabled); the
rules and the run they share are in [`forecast.md`](forecast.md) "Simulation across the app — part 2".

- ★★ **The `forecast` tile** is the last row of `DASHBOARD_TILES` (`grep -n '"forecast"' src/app/dashboard-tiles.ts`):
  default size `w: 2, h: 3` (min 1 x 2, max 4 x 4), gated on `TileGateInput.simulationActive`. Because it is last,
  a stored layout gains it after every existing tile. ★ THE GATE DECIDES WHAT RENDERS, NOT WHAT IS STORED: with the
  switch off the tile is on neither the board nor the shelf, but `useDashboardLayout` still takes no gate, so its
  stored placement stays and returns when the switch does. `DashboardForecastTile`
  (`dashboard-sections/dashboard-forecast-tile.tsx`) is presentational and unboxed (the tile chrome owns the frame and
  the "Forecast" heading); its body is `forecast` in `buildTileBodies`, fed by the panel's single forecast run.
  Contents: the P80 headline as ONE `SimValue` with the one explainer; the change since last week (`weeklyChange`,
  `forecast-tile-model.ts`); `ForecastRangeBar`; the open-task count (calculated, NOT sim-styled); the up-to-3
  milestones most at risk (`milestonesAtRisk`, `AT_RISK_LIMIT`, row-unique names through `buildRowTokens`/`rowLabel`); and
  "Open Forecast". Only a comparison of two simulated dates (later / earlier / same) and the range bar wear the sim
  marking, and the change's ▲/▼ sits INSIDE that outline (`SimValue`'s `glyph`, `aria-hidden`: the words carry the
  direction); the "Change shown from <date>" and "beyond the horizon" forms of the change line are statements about the data
  and stay plain, like the gap line. An insufficient forecast shows the KPI strip's gap line ALONE, not sim-styled.
- ★★ **Holidays pending** (`holidaysReady === false` with the switch on): the panel computes no forecast, so the KPI
  cells, the tile's simulated slots and each chip are `SimPlaceholder` (`sim-value.tsx`): empty, `aria-hidden`, the
  height of a `SimValue`, no text, so a placeholder never reads as a figure. Without it the first render ran the forecast
  before the holiday calendar arrived and flashed the gap line. `kpiContentKey` takes a `pending` flag for the same reason.
- **The tile's measured content key.** `dashboard-panel.tsx` passes `useMeasuredHeights` a `contentKey` joined from three
  parts: `kpiContentKey(...)`, `forecastTileContentKey(forecast, showMilestones ? atRisk.length : null, forecastChange)`
  (`kpi-simulation.ts`: pending, insufficient, or P80 beyond / present, whether P95 exists, the at-risk row count — or
  "off" when the Milestones module hides the section, which is not the same height as "0 at risk" — and whether the
  weekly change shows as a simulated value or a plain line; `forecastChange` is the same `weeklyChange` call the tile
  makes) and `milestonesContentKey` (`milestone-horizon-strip.tsx`: the chips that draw AND, while holidays are
  pending, the `SimPlaceholder`s that hold their place, both inside the bucket cap). ★ It
  encodes only those inputs: a new simulated element that changes a tile's height must extend it.
- **Milestone chips.** `MilestoneHorizonStrip` draws a chip (percent plus the decorative "sim" badge) beside each
  milestone in `chances`, which `buildTileBodies` builds with `chancesById` from the SAME run (only `state: "chance"`
  rows). There is ONE explainer for the whole strip, "About these chances" (`SimExplainer` `kind="milestone"`, no
  histogram), and it renders only when a chip draws: `visibleChipCount` counts the entries inside each bucket's
  `MAX_PER_BUCKET` cap, so a chance on a "+N more" milestone leaves neither a chip nor an explainer. ★ The accessible
  name lives on the chip's host (the button's `aria-label` or the sr-only span), not on the chip.
