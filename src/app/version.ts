// Application version metadata: version, build date, milestone codename,
// repo/license links, and the Version-popover highlight keys.
// Per-version history lives in CHANGELOG.md (repo root) — the authoritative
// changelog. APP_BUILD_DATE is the date of the last build.
export const APP_VERSION = "1.23.2";
export const APP_BUILD_DATE = "2026-12-26"; // 1.23.2: a security release — AI people protection catches names, e-mail addresses, phone numbers and IBANs with invisible characters inside; the integration routes refuse calls a browser sends from another site before counting them and hold their size limits when an upload states no size; pages loaded in advance carry the CSP; the AI features work over plain http with a gateway or an organisation restriction (Munro)
// 1.23.1: a maintenance release — updated libraries (Electron 45.7.0, Next.js 16.5.0, DOMPurify 3.5.1, MSAL 5.31.2, Tiptap 3.35.2 and others) and a patched semver in the desktop app's updater (GHSA-rfgr-cjwv-66j6); no change to how the app works (Munro)
// 1.23.0: a feature release — the Monte Carlo schedule forecast ships: Reports → Forecast gives 50/80/95 % finish dates from the project's own completed-task pace, how many tasks fit by a date, each milestone's chance of landing, What-if and saved scenarios, a target confidence and "What it would take"; a per-project switch brings simulated figures, each marked as such, to the Dashboard, milestones, Next actions, the Budget forecast, the Gantt, Trends, Reports and documents, and the AI assistant can read and explain the forecast and draft a proposal; versions before 1.20.0 drop the forecast's saved data; a scheduled job deleted on another device no longer leaves its unsaved instruction text behind; the desktop app runs Electron 45.5.0 and DOMPurify 3.5.0 is in (Munro)
// 1.22.0: a feature release — a shared scheduled job runs on a device only after it is accepted there, and a device keeps a fingerprint of its answer instead of the job's text; AI requests have a 5-minute time limit and retry a rate limit or overload, a retired or unknown model is named with a pointer to Settings, and the Activity view shows which AI feature made a change and, on Turso, links a chat change to its chat; undoing an Optimize with AI work breakdown removes the created tasks nothing has changed or linked since; the Gantt chart, the RACI matrix and the Resources views get setup checklists; Claude Sonnet 5.5 is the default model; the forecast import sends Claude only the top of the sheet without e-mail addresses, links in chat replies show where they go, and the AI data notice names everything each message sends, so everyone accepts it once more; the SignPath pipeline is gone and installers stay unsigned; update every device that shares a portfolio, since older versions still run shared jobs without asking (Flynn)
// 1.21.1: a release fix — 1.21.0 was tagged but never published, because GitHub's SBOM attestation refused the release's SBOM for lacking a serial number; 1.21.1 ships 1.21.0's changes with an SBOM that carries one, and the release check now refuses an SBOM without it (French)
// 1.21.0: a feature release — AI can be controlled per project and per deployment: People protection (on by default) redacts names, e-mail addresses, phone numbers and IBANs before a request leaves the browser; background AI, review of every AI write and keeping hourly rates out of the AI can each be switched off or forced on, and a deployment can switch AI off, send it through an AI gateway or restrict it to its own Anthropic organisation's keys; saved AI chats are private to their writer, encrypted and deleted after a retention period (set AIPM_AI_CHAT_RECOVERY_PUBLIC_KEY before upgrading, since no chat is saved until then); documents the AI wrote or changed, and a digest mail with an AI summary, are marked as AI-generated; AI usage counts every feature with an optional weekly cap; Claude respects absences, Plan with AI sees the project and a person's load in other projects, reassigning a task moves its planned hours, Draft with AI in the meeting report is a proposal that keeps a previous version, and Suggest RACI reads the work; every release lists what it ships, installers can be code-signed, and a public compliance pack comes in English and German; fixes close AI privacy gaps (request limits, Jira text, dictation address ranges, factory reset) and cover undo of AI project updates, bulk-edit owners, History comparison and Knowledge search; update every device that shares a database first, since older versions drop the new settings (French)
// 1.20.1: a maintenance release — AI features need one consent, given on the AI master switch, which lists every AI feature and what it sends, and everyone is asked once; background AI needs a separate acceptance; speech-to-text dictation needs AI on and the consent; the AI sees absences only as "absent" and no e-mail addresses in its lists, inline AI edit leaves out e-mails, notes and personal fields, and history search leaves out changes to them; switching AI off or withdrawing a consent reaches every tab and window, and Help and settings texts say what the AI sends (Indridason)
// 1.20.0: a feature release — a scheduled AI job analyses one named project, can carry its own instruction and keeps every run as a report under Portfolio → Scheduled reports; a deployment can switch integrations off with AIPM_DISABLED_INTEGRATIONS; a forecast import chooses its target bucket, Claude fills every field it can when it proposes a project, and Gantt milestones can be dragged and task bars moved from the keyboard; Add task comes first in Open Points and an absence's person is picked from a searchable list; the narrated video guides are on YouTube and linked from Help, and the top bar's bell is named for Next actions, which it opens; and fixes cover false "changed elsewhere" notices after a Turso reload, Action Center learning erased by the app's own saves, templates starting overdue, the steering report draft, six desktop flows, one-shot AI features on the newest models and saves before a project is chosen; Next.js 16.4.2, DOMPurify 3.4.17 and Zod 4.6.7 close advisories; the Monte Carlo schedule forecast stays held back; update every device that shares a portfolio, since older versions neither show nor run the new scheduled jobs (Indridason)
// 1.19.0: a feature release — each project keeps its budget in EUR, USD, GBP or INR, chosen at creation and switchable later; an empty Budget view walks through four setup steps; Import forecast reads planned hours from a spreadsheet into a bucket; TimeLog months can be closed and later changes to them are flagged, the TimeLog connection works for any region and matches people on any of their email addresses; Help, the demo banner, the Turso setup steps and the desktop start screen make the first steps easier; the dashboard's Budget burn tile no longer scrolls and its chart labels are no longer covered by its lines; and fixes cover a day-rate role losing its hourly rate, a plan starting in the wrong month around midnight, and Ask Claude naming the page; the Monte Carlo schedule forecast is built but held back; update every device that shares a project before switching its currency (Nesbø)
// 1.18.0: a feature release — Optimize with AI in Open Points proposes splits, regroups, missing tasks, estimates and links for you to pick from; operating guides reach eleven AI actions as well as the chat, with eight built-in method guides; a fifth TimeLog guardrail flags time booked while absent; and fixes cover resize-corner clicks saving a size, a Jira sync overwriting changes made while it runs, dialogs losing the cursor on open, names with $ sequences or {1}, and AI allocation planning hiding skipped changes; while older versions share the same Turso database they ignore a guide's "Applies to" choice and can reset or drop it, so every device should be updated (Larsson)
// 1.17.0: a feature release — the start screen offers a guided demo project, which comes with a gap-free weekly Trends history when Turso is connected; Trends labels only as many points as fit the axis; the desktop update window shows formatted release notes, and installing and updating say that they take a while; icon buttons, fields, menus and badges follow the app standard; and the version-name field in History has an accessible name (Mankell)
// 1.16.0: a feature release — long task lists, Gantt charts, swimlanes, activity logs and Kanban boards stay responsive on large projects; exports and documents gain the budget forecast, and Word files get the project branding, real lists and readable tables; the AI assistant can read RACI assignments and the budget forecast, its proposed tasks carry an owner, priority and group, and voice commands it does not know go to it; screen readers tell same-named rows apart in 32 more places; most small buttons now use the app's one standard button; Next.js 16.3.8 closes six advisories; and a large batch of defect fixes covers templates, Turso images, notes, Jira sync, Word export and the activity-log download (Rankin)
// 1.15.0: a feature release — Indian rupee (INR) is a supported budget and plan currency, a task's blockers become a dated log with a counting badge, the guided tour grows to a full catalogue of tours, the AI assistant can read a scoped slice of the allocation plan, Jira responses are validated before use, and a large batch of defect fixes covers saving between windows, undo, exports, plurals and documents; projects that use INR, the end-to-end contract type or the blocker log should only be opened in this release or later, because older builds misread or drop them (Cornwell)
// 1.14.3: a maintenance release — a tab saving over a newer version of the project now pauses with Reload, Overwrite and Download instead of overwriting it, and a window on a local file keeps saving to that file (tested in the browser with browser storage; SharePoint and Turso not yet verified live), tabs on different projects no longer overwrite each other, a rejected or unreadable AI key is named, Turso saves are all or nothing, SharePoint names with # or % work, chat attachments are limited per batch, plus Next.js 16.3.6 for a critical advisory, moment, Electron 44.4.5 and React 19.3.0 (Deaver)
// 1.14.2: a maintenance release — typed-but-unsaved text is kept when the window closes or reloads, with a local copy restored on the next open (verified in the browser with browser storage; desktop and file, SharePoint and Turso projects not yet), data this version cannot read pauses saving instead of being overwritten, undo and staged AI chat plans no longer reach into a project you have left, German exports translate repeat patterns and insight labels, plus fixes to layout, dialog sizes, bulk edit, Trends, exports and documents (Deaver)
// 1.14.1: a maintenance release bundling three merged PRs — the update dialog explains the install wait and release notes flow as paragraphs; defect fixes across the AI Assistant, storage, Outlook calendar sync (a per-item opt-out), the dashboard, Trends, TimeLog and exports (a styled, page-fitting desktop PDF); code-scanning hardening (markdown links stay on the app's origin); Vitest 5, jest-dom 7 and Playwright 1.63 (Deaver)
// 1.14.0: the first release built and published by GitHub Actions — the desktop app updates itself from GitHub Releases, asking before it downloads and again before it restarts; the Version panel links to GitHub Sponsors; SECURITY.md says how to report a vulnerability; and the GitLab release pipeline is gone (Deaver)
// 1.14.0-rc.1: a release pipeline rehearsal, not for use — the first build published by the GitHub Actions release workflow, as a prerelease that the desktop auto-updater ignores; it also ships ask-then-install auto-update from GitHub Releases (Deaver)
// 1.13.2: a sanitising patch — no built-in AI-usage policy (build variables or Settings), a neutral export footer with a build-variable override, an empty Timelog tenant a build variable can fill, a new desktop app identity, Releases links on GitHub, fictional sample data, and a leak check that keeps internal identifiers out of the tree (Connelly)
// 1.12.7: a backlog-sweep patch — the TimeLog cap threshold field accepts a fractional value (§365); Enter-submitting the stakeholder editor caps and trims its text fields the same way blur does (§541); a calendar event's date fields no longer accept a day past its month's end and roll it over (§542) — new and edited dates are refused, while a stored one is kept, reported and still renders rolled over; a calendar-invalid TimeLog day such as 2026-02-30 no longer lands in a real month by one reading and a different real ISO week by another (§544); diagnostics redaction now catches an opaque token that mixes case and a digit with no vendor prefix (§564); clearing a stored secret now removes it instead of resealing an empty string, at four sites across three files — jira-settings.tsx, timelog-settings.tsx and two Turso paths in integrations-section.tsx (§565); the Jira proxy no longer logs the raw fetch-rejection object server-side (§566); the chart readout's spoken tip no longer reads as a capitalised word mid-sentence (§570); the chart-box clamp now fires at exactly its boundary width (§571); an FX rates snapshot now round-trips through JSON byte-stable (§576); §391 is closed as a record, correcting a stale review-card comment about which staged tools the descriptor engine cannot diff; the assistant's review card shows a recurring meeting's end the way an update saves it when a stored end date that is not a real calendar day is re-sent with a repeat count (§605); diagnostics redaction catches a base64-shaped secret containing a `+`, or a `/`-split one ending in `=` padding (§606); and the Timelog and ECB proxies no longer log a raw error object server-side either (§607) (Child)
// 1.12.5: a deep-link patch — a link to a specific item now opens that item's view and keeps its id in the address bar, where a fresh page load could land on the Dashboard and drop the id (§535); a repeated link to the person whose editor is already open no longer resets what you have typed into it (§540); and a leftover view-only address is no longer judged against the default set of modules before your settings have loaded, so a link to a module you have switched off is decided once, against the modules you actually have (§595) — switching from the classic layout to modern mid-session still applies the stale-address rule to an address left over from classic, filed open as follow-up 536 (Child)
// 1.12.4: an edit made while a project is still loading, or while it is being swapped, can no longer be lost — the main window shows a loading screen for the whole load, every load now ends (a hung settings load, a SharePoint file that stops responding, and a database upgrade blocked by an older tab all fail instead of hanging), and calendar sync, insight recommendations and undo stay off until the project is in place (§548); changing the Turso URL or token, or the SharePoint file, now replaces the activity log and budget history of the project you left instead of merging them into the new target (§591); on Turso storage the URL and token are applied with an explicit Apply button — in passphrase mode Apply and "Save & switch" first check the passphrase you type against the stored one — and the SharePoint file URL is applied the same way instead of on leaving the field; a calendar or AI request still in flight when you switch project no longer writes its result into the project you switched to; the budget variance insight compares hours booked up to today against the budget up to today (§577); and the screenshot comparison tests no longer drift with the calendar (§573) (Child)
// 1.12.3: a test-infrastructure patch, no production code changes — every timed unit test now judges the median of per-pair ratios from expectLinearScaling (n vs 4n) against a limit of 8 instead of a wall-clock ceiling, so machine load can no longer fail a correct build while a real quadratic regression still fails at a ratio of about 16; 22 call sites across 9 test files were converted, each guard proven against its historical regression at a ratio of at least 12 (§592, §593); the document-asset-patterns "one huge tag" row is filed open with no known regression to prove its guard against (§594) (Child)
// 1.12.2: a data-loss patch — applying an assistant proposal now writes exactly the fields its review card showed, leaving out a refused field instead of losing the whole change, and an insight recommendation whose changes are all refused says nothing was applied (§534); the TimeLog Apply dialog lists the hand-typed hours a dated Apply removes from the other granularity's period total (§546); and every sealed secret id is read back from the one SECRET_IDS list, so an id missing from a hand-kept copy can no longer be dropped on read (§567) (Child)
// 1.12.1: a data-loss hotfix — no save of any kind reaches a backend until a load for that backend has been applied, so the startup autosave can no longer write the still-empty workspace over the stored project (§586) and a Turso URL/token edit or a SharePoint target change can no longer save the open project into the new target before its own data loads (§587); a pause caused by a failed or empty load now stays on the saving-paused banner, a storage-type switch made before anything loaded switches without copying, and §588–§590 are filed open (Child)
// 1.11.0: a new project can be created from a workspace JSON file — given to the create wizard's first step, or picked with "Import workspace file…" on its details step, which works without an AI key — with the file's content becoming the project and the wizard's details replacing the file's own; the AI Assistant accepts .json files and files dropped onto it, and takes at most 10 attachments and 30 MB per message, naming each file it leaves out; and "Explore a demo project" now opens a project in mid-flight, its dates moved by whole plan periods so today falls where the demo was written, with current budget, activity, insight, knowledge and TimeLog content, while a demo file that cannot be read now shows an error instead of creating an empty project. Four follow-ups are filed and open: "Load project from file" throwing in Firefox/Safari (§574), chat history re-sending earlier turns' attachments (§575), an FX snapshot that is not byte-stable through JSON (§576) and the budget variance insight comparing full-window budget against to-date actuals (§577) (Grisham)
// 1.10.1: the 2026-09 security audit follow-ups — a hostile docx, xlsx or pptx file with repetitive unclosed markup no longer stalls document ingest; the Jira and TimeLog proxies now refuse to follow an upstream redirect instead of hopping it to a host the allowlist never validated; the packaged desktop app's server now launches via utilityProcess.fork with the RunAsNode and Node-inspect fuses off; and an imported RAID item with an oversized name no longer costs seconds to load. Two follow-ups from the same audit are filed and still open: quadratic regexes outside the OOXML extractors (§578) and an xlsx whose rows each reach column XFD (§579) (Leonard)
// 1.10.0: the Budget forecast now shows one card at a time — a switch above it picks "At current pace" or "At current efficiency", remembered per device, and hidden when printing so the printout shows the chosen card — with a red/amber/green badge from that card's own variance at completion; on the Budget report, Forecast and Burn-down are now one Forecast section, with the card beside the chart on wide screens and stacked below 1280px, and the recorded-change table full width below both; and the gap line now names both readings it is comparing (Leonard)
// 1.9.0: the budget report and dashboard burn-down and cumulative charts now let you hover, tap or use a pen over a plotted point — or reach one with the keyboard, using arrow keys, Home, End and Escape on the chart's own tab stop — to see a readout box naming that stop's date, each series' value there and a one-line explanation of what it means, with the same content spoken to a screen reader through a live region; the box stays clamped inside both the chart and the browser window, a stop with nothing to report is skipped instead of shown empty, and the app's info-hint bubble now shares its box styling with the chart readout instead of drawing its own (James)
// 1.8.0: the budget chart now shows where the budget moved — every saved budget edit that changes the project's budget at completion is recorded with its date, bucket and amount, starting from the budget as it stood before the first one; in the cumulative view the budget line steps at each change with a marker naming the bucket, the change table lists every recorded change with the added scope to date, and each forecast card splits its variance at completion into performance, added scope and any unexplained budget change; on Turso, snapshots now keep each bucket's percent complete, so the earned-value line also covers buckets whose percent complete is typed in by hand, and any stretch the line cannot fully cover is dashed and labelled; the dashboard budget tile keeps the chart alone, and the change table sits below the chart until the screen is wide enough for both side by side (Rendell)
// 1.7.1: closing a budget bucket that passes its remaining budget to a successor no longer makes the project look better off — that leftover budget was being counted twice, which raised the project's budget at completion and, through it, flattered every forecast figure: variance at completion, the date the budget runs out, the burn-down's budget line, and the percentage of budget consumed. Earned value moved onto the same footing, so a project could no longer report having earned more than its whole budget, being more than 100% complete, or costing less to finish than it had already spent. Any project with a closed bucket feeding a successor will see its forecast figures move — the new numbers are the honest ones (Sayers)
// 1.7.0: the Budget Report and the dashboard burn tile now share ONE burn-down chart, with Burn-down/Cumulative and €/Hours switches that each device remembers, drawing both forecast lines and — in the cumulative view — the earned value actually delivered to date; each forecast card gains an "In hours" line carrying its own estimate at completion, variance and run-out, so an overrun in effort is visible even where the money still looks fine; and when cheaper roles burn more hours than planned the report says so in one voice — a banner, a "Where the hours went" role table, a booked rate per hour beside the other figures, and a chip on both cards and on the dashboard tile — with every rate figure covering hourly buckets only and naming the fixed-price hours it leaves out (Sayers)
// 1.6.1: the desktop app now runs on Electron 44 (Chromium 152, Node 24); Help → Version opens the app's own Version panel with the same content as in the app, in the app's language, plus a desktop section naming the log file and how to get updates, instead of a separate native dialog; links to other websites open in the system browser while pop-outs, PDF export and Microsoft sign-in stay in the app; and the CI desktop-package job pins its build image — the desktop sign-in popup's state handling has no unit tests, filed as follow-up 547, and an edit made while a project's first load is still pending is overwritten when that load lands, filed as follow-up 548 (Ishiguro)
// 1.6.0: the Budget Report gains a Forecast section — a facts row of budget, actuals, remaining budget and earned value, and two forecast cards, at current pace and at current efficiency, each with its estimate at completion, variance at completion and estimate to complete, the pace card adding the burn rate and the day the budget runs out, and a line saying how far the two forecasts differ — with banners saying when a forecast cannot be calculated yet and a tooltip on every term; the dashboard Budget burn tile shows the forecast headline, its spend box reads "Spent", and the Budget rating follows the current-pace variance at completion once that forecast exists, still combined with the effort cost index, so a Trends snapshot captured from this release on can change colour without the budget changing; the Budget view shows a forecast line linking to the Budget Report; the task-effort indices read "Effort CPI" and "Effort SPI" everywhere and the "Cost recovery" tile is now "Internal cost index"; and a dated TimeLog Apply removes the overlapping period total of the other granularity (follow-up 543) — that removal also deletes hand-typed hours on days the Apply never routed, without the confirm dialog saying so, filed as follow-up 546 (Ishiguro)
// 1.5.1: an email field refuses a changed address that is not valid or holds a comma or semicolon — in every record editor, bulk edit, the AI tools and the Jira and TimeLog settings, which keep the last valid address while you type — while addresses already stored keep loading; a stored "Name <address>" loads as the bare address, opening a file or switching to a project that is not on Turso, applying a template or creating a project from a seed names the records still holding an unsafe address, an AI seed leaves such an address blank, and Jira and Outlook contact sync blank one; correcting a person's email carries the correction to the linked tasks, RAID items, absences, shifts, stakeholders and contact persons still holding the old copy, as one undo step; a popout can no longer create a person, record an undo step or replay one; permanently deleting a Turso project also removes its chat threads, committee report versions, snapshots and version history; and a date that is not on the calendar, such as 2026-02-30, is no longer stored on save, while a file or Turso load blanks an optional one and keeps a required one — the stakeholder editor still saves name, organization, title and notes uncapped when submitted with Enter, filed as follow-up 541 (Highsmith)
// 1.5.0: TimeLog actuals keep their booking days — Apply writes each person's hours per booking day into a budget line and replaces a covered period whole, the budget report, burn-down and Budget view count those days into whichever month or week holds them, so switching the plan between monthly and weekly after a fetch or an Apply no longer strands applied hours under keys the report never reads (follow-up 169); a period holding TimeLog day hours is read-only in the Budget view; and the per-device TimeLog cache packs its day cells so a large project fits, with a warning in the TimeLog panel when the browser still refuses the save — an older build drops day keys on load, so do not roll back past this release once TimeLog hours are applied, and a period key of the other granularity, typed by hand or written by an Apply before 1.5.0, is added to the day hours after switching back, filed as follow-up 543 (Highsmith)
// 1.4.0: the Version panel shows a one-line pitch and five highlights of what makes the app different instead of a per-release history, and its employer footer gives way to the EUPL-1.2 licence, an author line built with Claude Code and links to GitHub and LinkedIn; the start window shows the transparent beacon banner, the classic header logo is 300×70 and the modern sidebar logo spans the sidebar; a guardrail insight's person link opens that person's editor in the Resources directory; Outlook Push and Pull buttons name their entity; the chat attach button no longer clicks a display:none input; a Kanban task with no resource link lands in its person's lane by email, never an external's; and the Gantt no longer numbers a milestone it cannot draw — repeating a person link while that person's editor is open re-runs the open, filed as follow-up 540 (Hammett)
// 1.3.3: an info hint beside a field is no longer read as part of that field's name — in the task and project forms, the absence, change, RAID, resource and stakeholder editors, Jira settings and four settings sections — and dictation mics no longer sit inside field labels; a dialog opened on top of another names its close button after its own title, so "Close" no longer means two different buttons; the AI absence tools refuse a malformed assignee email as the task tools do, and the absence editor refuses one you type while still saving an absence that already holds one; switching from the classic layout back to the modern one keeps the view you were on; and the TimeLog picker resets when you switch between two projects that have no code (Chandler)
// 1.3.2:rich text that merely opens with a bracketed phrase such as <a note about pricing> is no longer read as HTML and emptied, because a tag now counts as HTML only when every attribute carries a value; a run of carriage returns before a line break no longer loses one on every Markdown save; a meeting report over 100,000 characters falls back to plain text instead of being cut inside a tag or character, and one that opens with plain text keeps its markup; the resource editor, the AI resource tools and the AI inline edit refuse a new email address holding a comma or semicolon through one shared rule while keeping addresses already stored; and a TimeLog cache entry too large for browser storage drops its user and project lists instead of being lost (Chandler)
// 1.3.1: the Budget burn-down values a fixed-price bucket from its contract amount, so its planned and remaining lines match the budget report and an overrun shows in the period it happens; a non-EUR bucket with no exchange rate still converts at 1:1 but now says so on its currency, and the project total on the Budget panel, the budget report and the Dashboard budget tile names how many fixed-price contract amounts it counted that way; the FX override keeps four decimals in the editor and on load, so its advertised minimum of 0.0001 is no longer rounded to 0 and refused; the bucket editor no longer offers or saves an FX override on an EUR bucket; Help no longer promises a burn-down forecast; and the sidebar and classic top bar show the AI PM Cockpit banner by default (Chandler)
// 1.3.0: Insights and Next actions can log a signal as a RAID item through the RAID editor, and saving from an insight marks it acted and links the two; Escalate now records who was escalated to and when on the RAID item itself, with a note naming the recipient, an activity entry and the severity raise, shown in a hidden-by-default "Last escalated" column and a read-only list in the RAID editor; the AI assistant can record an escalation the same way — append-only, undoable, authored "AI created", with no mail; and Markdown storage keeps a literal <br> in any cell instead of reading it back as a line break, which had wiped an item's note log or escalation history (Chandler)
// 1.2.0: every project row in the Projects list now shows how many of its eleven key facts are set — a meter plus "N of 11" text — with a row for a project not yet opened on this device reading as not measured rather than as 0 of 11; the current project also carries a banner naming its missing facts with a "Complete them" button that opens the edit form, and non-current rows show their cached customer; Next actions groups the current project's missing key facts into one row, always ranked below the Now tier, that opens the Projects view; snoozing any grouped Next-actions row now snoozes every signal folded into it instead of only the top one, so the row no longer reappears immediately with the next reason promoted; and a Next-actions "open" action whose id is not a number no longer writes #<view>/NaN into the address bar (Hodgell)
// 1.1.0: a project can be created and saved with nothing but a name — code, project manager, customer, products, profit center, NACE section, deployment, start date, contacts and regulatory classification may all stay blank, on every storage backend, where before a blank key fact made the loader discard the whole project; a blank code shows as a dash in the project lists and the Turso picker, and a TimeLog fetch for a project with no start date falls back to its 90-day window; the follow-up register is now checked by a blocking register-only gate on each open entry's Work item line and a warn-only comparison against the open GitLab issues — do not roll back past this release once a name-only project exists, because an older build drops it on load, and two projects without a code give the TimeLog picker the same switch signal, filed as follow-up 532 (Doyle)
// 1.0.3: the app opens on the Dashboard instead of wherever the last session ended — a view-only address left over from the previous session is ignored on a fresh start while a link to a specific item still opens it, and relaunching the desktop app brings its window back to the Dashboard; the Ask Claude button no longer sits unclickable behind the search field at common laptop widths; and a toggle's check mark takes no room while the toggle is off, except in the seven places where that would move a control under the pointer — switching from the classic layout back to the modern one also lands on the Dashboard for now, filed as follow-up 478 (Pratchett)
// 1.0.2: every money figure the budget engine produces is EUR and the surfaces say so — a fixed-price bucket held in another currency is converted before it is compared against its cost, where before the contract amount was read as if it were EUR and the bucket reported a healthier margin than it had; an FX rate stored against a EUR bucket is now ignored rather than divided by, which repairs buckets that kept a stale rate after their currency was switched back and had been shrinking an 80,000 EUR contract to 72,727 on the project rollup and throughout the Budget report; four budget surfaces now say EUR instead of the plan's symbol, the money ratio is no longer called CPI (which is EVM's term for a different number), and three hints are corrected in English and German — a non-EUR PLAN stays unsupported and its margin is now wrong where it used to be right, filed as follow-up 473 (Pratchett)
// 1.0.1: the desktop app can print and can check for a newer version — File → Print… (Ctrl+P) prints the window you are actually looking at, driven from the main process because Electron refuses a page's own print call, which is the same reason the in-pane Print buttons no longer appear in the desktop app instead of doing nothing when clicked; Help → "Check for updates…" and the Version dialog both open the Releases page, the app shipping no auto-updater on purpose; cancelling the print dialog no longer writes a failure line into launch.log; Help → Help and the print route now share one liveness decision, so neither can throw at a window the user has closed; and a failure during startup is logged and shown in a dialog rather than leaving no window and no trace — PDF export from Documents and the export menu stays inert in the packaged app, filed as follow-up 468 (Pratchett)
// 1.0.0: AI PM Cockpit's first release published as an installer package — it replaces the 0.303.0 GitLab Release, which is being withdrawn along with its tag; the Windows installer no longer carries sharp's Linux binaries that a Linux CI runner had been installing into the bundled server though the app never loads them, measured about 6.1 MiB smaller (103,565,559 B → 97,186,650 B) against v0.303.0's installer, with the desktop-package CI jobs now failing if a sharp package reappears; and a spike write-up records what the first CI builds and the first GitLab Release actually measured — image pull times, artifact sizes and contents, and that a signed-in non-member can download the installer — leaving a new open follow-up for a Linux installer (Pratchett)
// 0.303.0: AI PM Cockpit now ships as a per-user Windows desktop app that needs no admin rights, no Node.js and no terminal — it runs the app's own server on 127.0.0.1:17300 only, never on the machine's network address, keeps that port fixed because the saved data belongs to it, and says so in a dialog rather than a blank window when it cannot start; it names itself "AI PM Cockpit" with its own icon, author and branded installer instead of Electron's; a v-tag now drives the release, checking the tag against the app version, building the installer as a kept artifact and creating a GitLab Release that links to it, though no tag pipeline has run yet; and the README became an entry point, with its detail moved into docs of their own (Christie)
// 0.302.0: the toolchain moves to ESLint 10 with the package that blocked it — eslint-plugin-react 7.37.5, which still calls an API ESLint 10 removed — left entirely unpatched, unforked and unvendored; pinning settings.react.version from react/package.json keeps the config off the only path that reached the removed call, so all 17 react rules still load and the resolved rule set stays byte-identical to ESLint 9, at the price of one silent degradation (a component declared by JSDoc tag alone stops being detected) that a new guard test is the sole detector for (Blaylock)
// 0.300.0: a developer harness that measures whether the assistant still reads each part of its prompt, so the next round of cost work can be checked instead of assumed — it plants a unique nonsense token in one prompt block and a decoy in another, asks the model to return the target, and runs five arms including a negative control and two drift references, so a score move can be blamed on the change rather than on the model shifting underneath it; it refuses to report success on a run that measured nothing, and refuses to spend when it detects CI. Help and the in-app feature guide no longer describe the token-counting multiplier that 0.298.0 retired, and the README's feature table moved to docs/features.md (Mohanraj)
// 0.299.0: nineteen dialogs now carry a help icon in their header that opens the matching Help entry in a popover over the dialog, instead of sending you to the Help view behind it — the popover floats free of the dialog so a long explanation is no longer cut off at the dialog's edge, it scrolls when it needs to, and Tab stays inside the dialog while it is open; the AI settings dialog now offers the AI entry rather than nothing, and two dialogs whose only candidate entry described a different surface were left with no icon rather than a misleading one (Yefremov)
// 0.298.0: the AI usage caps now measure what a request costs instead of counting every token the same — a cached read bills at a tenth of an input token and an output token at five times one — so the cap warning that used to fire in the first two messages of every session now fires when it means something; Settings shows output separately and explains the change, the counting-multiplier setting is retired, and the assistant's task list no longer carries note logs the guide told it never to use, cutting a quarter off what that request ships (Malzberg)
// 0.297.0: the assistant can no longer put fields it was never offered into a new project's starter content — eighteen were reachable across risks, changes, milestones and stakeholders — a seeded risk's owner links to the team directory again by name or email, and a change's decision date is no longer something the assistant can set at all (Gentle)
// 0.296.0: the AI assistant's always-on operating guides are split into their own cached prompt block, so moving between views mid-conversation no longer re-sends ~13,300 tokens of identical prompt text — measured at roughly half the cost over a conversation that switches view (McHugh)
// 0.295.0: the AI assistant's chat transcript is now sent as a stable cacheable prefix instead of being rebuilt every turn, the usage meter counts every token class Anthropic bills — including cached reads and writes — instead of only input and output, Settings shows the session's cache breakdown and hit rate, and a one-time toast explains why a usage-cap warning may now arrive earlier with no setting changed (Borges)
// 0.294.0: the assistant can no longer write fields it was never given — eight undisclosed writes closed, and every create tool now runs through the same guard its edit path already used (Jimenez)
// 0.293.1: the activity log no longer says "AI planned 1 allocation cells" — the two AI planning entries pick the singular wording at a count of one, in both languages (Vandermeer)
// 0.293.0: the AI assistant can now read and write resource absences and calendar meetings, every staged write is described on the review card before it lands, and any write that would email attendees is forced through that card however small the turn (Vandermeer)
// 0.292.0: an overdue-trend insight is no longer crowded out of the list by a run of time-booking guardrail findings, booked hours that carry no usable date are named separately and given the one remedy that works, switching a bucket between planning modes stops warning about hours that are not there, and the per-device booking cache is now bounded by what it actually stores (Yoshimoto)
// 0.291.1: a Reports arrangement saved in a form the app can no longer read now falls back to the standard set of blocks, instead of being replaced by a layout carried over from older settings (Hoban)
// 0.291.0: a task or reminder that says "1 change" now says it in both languages and in every place it is counted, an overdue steering reminder no longer reads as if it were due tomorrow, a bulk edit of one row stops calling it "1 tasks", and a link to a task that has been deleted says so instead of showing a bare number (Hoban)
// 0.290.0: the Reports view can be rearranged the way the Dashboard already could — drag a block into a new order, resize it, put one away on a shelf and bring it back, with the whole arrangement remembered per project; "Move to Turso" now refuses unless a connection test has actually reached the database, from every button that offers it; and a drag handle no longer offers arrow keys on a surface that never listened for them (Holdstock)
// 0.289.0: the assistant's inline edit preview now matches what it will actually store — a field the assistant refuses is named instead of the edit reporting "no changes", a newly created item's links are shown and labelled with the row they belong to, an email list previews exactly as it will be saved, and cost and schedule figures you saved yourself are no longer quietly rounded or capped when the project loads (Mirrlees)
// 0.288.0: Turso can be set up from Settings again when a deployment variable holds an unusable URL, a "Test connection" button proves the database answers before you commit to it, each of the three Test-connection buttons now says which service it tests and announces its result to a screen reader, a failed connection is described in your own language instead of an internal message, and a task's changes badge reads "1 change" rather than "1 changes" (Duchamp)
// 0.287.0: controls that cannot act now say so instead of vanishing — the Turso buttons stay visible but disabled with a hint you can reach by pointer and by screen reader, the RAID badge shows a count with the breakdown in its tooltip, an asset's name opens its preview, an open document's body collapses when you click its name again, and the Knowledge "Attach to" field becomes a searchable picker that no longer hides most of your project (Tiptree)
// 0.286.0: the assistant’s change preview now shows every field it can actually write — including the relationship lists whose edits replace rather than merge — names each field readably, says which changes it will refuse, and no longer clears a stored value a refused edit was never meant to touch (Sladek)
// 0.285.0: the edit-task dialog is reorganised — Status & Notes moves up, predecessors and successors share a row, group and labels share a row, the budget bucket joins Effort & Classification, and Time spent becomes a Jira-style Time tracking dialog opened from the progress bar, with a remaining-work override that is stored only when you pin it (Barnhill)
// 0.284.0: a row a staged plan could not write now says which of the three things went wrong instead of a single flat refusal, one unreadable row no longer takes the rest of the plan down with it, and an inline AI edit’s preview of a numeric field shows the number that would actually be stored (Kornbluth)
// 0.283.0: when the assistant is about to delete something, or to change more than one row at once, it now shows you the plan first — every row with what it would change — and writes nothing until you approve it; the rows you keep are applied as ONE step you can undo in one press (Lessing)
// 0.282.0: TimeLog bookings are now reviewed against four optional guardrails — a per-entry cap, a daily cap, work booked on holidays or weekends, and hours beyond a person's contracted day — each surfaced as an insight rather than blocking anything (Zamyatin)
// 0.281.0: the assistant can now read Outlook mail you attach — .msg, .eml and saved .mhtml — pulling the real text out of the message and out of the files attached to it, instead of naming them and stopping (Womack)
/** Minor-series milestone codename (an author's surname). The
 *  1.23.x line is "Munro" (Alice Munro, Canadian short-story writer, author of
 *  "Dance of the Happy Shades", 1968), taken by the SELECTION procedure below as
 *  the first name in the candidate list. Swept BEFORE the 1.23.0 header was
 *  written, in one run with its controls, all word-bounded: `grep -ciw munro
 *  CHANGELOG.md` 0, the header pattern `^## [?[0-9]+.[0-9]+.[0-9]+]?[^"]*"[^"]+"`
 *  (447 named headers before the 1.23.0 one, backslashes omitted here) 0 hits for
 *  munro, `git log --all --format=%s | grep -ciw munro` 0 and 0 files in `src`.
 *  Positive control `flynn` 1 in CHANGELOG.md, 1 on the header pattern and 1 in
 *  commit subjects, negative control `zzznotaname` 0 in CHANGELOG.md and commit
 *  subjects.
 *  The 1.22.x line was "Flynn" (Gillian Flynn, American crime novelist, author of
 *  "Gone Girl", 2012), taken by the SELECTION procedure below as the first name
 *  in the candidate list. Swept BEFORE the 1.22.0 header was written, in one run
 *  with its controls, all word-bounded: `grep -ciw flynn CHANGELOG.md` 0, `grep -ci
 *  '"flynn"' CHANGELOG.md` 0, the header pattern `^## [?[0-9]+.[0-9]+.[0-9]+]?[^"]*"[^"]+"`
 *  (446 named headers before the 1.22.0 one, backslashes omitted here) 0 hits for
 *  flynn, `git log --all --format=%s | grep -ciw flynn` 0 and 0 files in `src`.
 *  Positive control `french` 2 in CHANGELOG.md, 2 on the header pattern and 2 in
 *  commit subjects, negative control `zzznotaname` 0 in CHANGELOG.md and commit
 *  subjects.
 *  The 1.21.x line was "French" (Tana French, Irish crime novelist, author of
 *  "In the Woods", 2007, the first Dublin Murder Squad novel), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.21.0 header was written, in one run with its controls, all
 *  word-bounded: `grep -ciw french CHANGELOG.md` 0, `grep -ci '"french"'
 *  CHANGELOG.md` 0, the header pattern `^## [?[0-9]+.[0-9]+.[0-9]+]?[^"]*"[^"]+"`
 *  (444 named headers) 0 hits for french, `git log --all --format=%s | grep -ciw
 *  french` 0; `grep -rliw french src` finds 3 files, all the ordinary word for the
 *  language in a comment, none the codename. Positive control `indridason` 2 in
 *  CHANGELOG.md, 2 on the header pattern and 2 in commit subjects, negative
 *  control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.20.x line was "Indridason" (Arnaldur Indriðason, Icelandic crime novelist,
 *  author of "Jar City", 2000, an Inspector Erlendur novel), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.20.0 header was written, in one run with its controls, all
 *  word-bounded: `grep -ciw indridason CHANGELOG.md` 0, `grep -ciw indriðason
 *  CHANGELOG.md` 0, 0 in `git log --all --format=%s` for both spellings and 0
 *  files in `src`; positive control `nesbø` 1 in CHANGELOG.md, 1 in commit
 *  subjects and 1 file in `src`, negative control `zzznotaname` 0 in
 *  CHANGELOG.md and commit subjects.
 *  The 1.19.x line was "Nesbø" (Jo Nesbø, Norwegian crime novelist, author of
 *  "The Bat", 1997, the first Harry Hole novel), taken by the SELECTION
 *  procedure below as the first name in the candidate list. Swept BEFORE the
 *  1.19.0 header was written, in one run with its controls, all word-bounded:
 *  `grep -ciw nesbø CHANGELOG.md` 0, `grep -ciw nesbo CHANGELOG.md` 0,
 *  `git log --all --format=%s | grep -ciw nesbø` 0 and 0 files in `src`;
 *  positive control `larsson` 1 in CHANGELOG.md, 1 in commit subjects and 1
 *  file in `src`, negative control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.18.x line was "Larsson" (Stieg Larsson, Swedish crime novelist, author of
 *  "The Girl with the Dragon Tattoo", 2005, the first Millennium novel), taken by
 *  the SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.18.0 header was written, in one run with its controls, all
 *  word-bounded: `grep -ciw larsson CHANGELOG.md` 0, `grep -ci '"larsson"'
 *  CHANGELOG.md` 0, `git log --all --format=%s | grep -ciw larsson` 0 and 0
 *  files in `src`; positive control `mankell` 1 in CHANGELOG.md and 1 in commit
 *  subjects, negative control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.17.x line was "Mankell" (Henning Mankell, Swedish crime novelist, author of
 *  "Faceless Killers", 1991, the first Kurt Wallander novel), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.17.0 header was written, in one run with its controls, all
 *  word-bounded: `grep -ciw mankell CHANGELOG.md` 0, `grep -ci '"mankell"'
 *  CHANGELOG.md` 0, `git log --all --format=%s | grep -ciw mankell` 0 and 0
 *  files in `src`; positive control `rankin` 1 in CHANGELOG.md and 2 in commit
 *  subjects, negative control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.16.x line was "Rankin" (Ian Rankin, Scottish crime novelist, author of
 *  "Knots and Crosses", 1987, the first Inspector Rebus novel), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.16.0 header was written, in one run with its controls, all
 *  word-bounded because a bare `rankin` also matches "ranking" (6 such hits in
 *  CHANGELOG.md and 6 in commit subjects): `grep -ciw rankin CHANGELOG.md` 0,
 *  `grep -ci '"rankin"' CHANGELOG.md` 0, `git log --all --format=%s | grep
 *  -ciw rankin` 0 and 0 files in `src`; positive control `cornwell` 1 in
 *  CHANGELOG.md and 2 in commit subjects, negative control `zzznotaname` 0 in
 *  CHANGELOG.md and commit subjects.
 *  The 1.15.x line was "Cornwell" (Patricia Cornwell, American crime novelist, author
 *  of "Postmortem", 1990), taken by the SELECTION procedure below as the first
 *  name in the candidate list. Swept BEFORE the 1.15.0 header was written, in one
 *  run with its controls: `grep -ci cornwell CHANGELOG.md` 0, `grep -ci
 *  '"cornwell"' CHANGELOG.md` 0, the bracketed and bracketless header patterns 0,
 *  `git log --all --format=%s | grep -ci cornwell` 0 and 0 files in `src`;
 *  positive control `cadigan` 2 in CHANGELOG.md and 1 in commit subjects,
 *  negative control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.14.x line was "Deaver" (Jeffery Deaver, American crime novelist, author
 *  of "The Bone Collector", 1997), taken by the SELECTION procedure below as
 *  the first name in the candidate list. Swept BEFORE the 1.14.0-rc.1 header
 *  was written, in one run with its controls: `grep -ciw deaver CHANGELOG.md`
 *  0, `grep -ci '"deaver"' CHANGELOG.md` 0, `git log --all --format=%s | grep
 *  -ciw deaver` 0 and 0 files in `src`; positive control `connelly` 3/3/3,
 *  negative control `zzznotaname` 0 in CHANGELOG.md and commit subjects.
 *  The 1.13.x line was "Connelly" (Michael Connelly, American crime novelist, author
 *  of "The Black Echo", 1992, and "The Lincoln Lawyer", 2005), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.13.0 header was written, in one run with its controls:
 *  `grep -ciw connelly CHANGELOG.md` 0, `grep -c '"Connelly"' CHANGELOG.md` 0,
 *  `git log --all --format=%s | grep -ciw connelly` 0 and 0 hits in `src`;
 *  positive control `grep -c '"Child"' CHANGELOG.md` 8, negative control
 *  `zzznotaname` 0 — all measured on 1.13.0's parent; on 1.13.0 itself "Child" reads 7, because
 *  the release renamed the 1.12.8 "Child" header. 1.13.0 was prepared as the 1.12.8 patch and became a minor
 *  release when the Dashboard, Reports and branding work joined it.
 *  The 1.12.x line was "Child" (Lee Child, British thriller novelist, author of
 *  "Killing Floor", 1997, and "Persuader", 2003), taken by the SELECTION
 *  procedure below as the first name in the candidate list. Swept BEFORE the
 *  1.12.0 header was written, in one run with its controls: `grep -ciw child
 *  CHANGELOG.md` 6, `grep -c '"Child"' CHANGELOG.md` 0, and `git log --all
 *  --format=%s | grep -ciw child` 4; positive control `grep -c '"Grisham"'
 *  CHANGELOG.md` 1, negative control `zzznotaname` 0. The six CHANGELOG.md
 *  hits and four commit-subject hits are all the ordinary English word
 *  ("child"/"children"/"server-child.ts") or the unrelated `mountedRef`-style
 *  "child prop" usage, never the codename `"Child"` — inspected individually;
 *  none is this codename.
 *  The 1.11.x line was "Grisham" (John Grisham, American legal-thriller novelist,
 *  author of "A Time to Kill", 1989, and "The Firm", 1991), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.11.0 header was renamed to it, in one run with its controls:
 *  `grep -ciw grisham CHANGELOG.md` 0, `grep -c '"Grisham"' CHANGELOG.md` 0,
 *  and `git log --all --format=%s | grep -ciw grisham` 0; positive control
 *  `grep -c '"Leonard"' CHANGELOG.md` 2, negative control `zzznotaname` 0.
 *  The 1.10.x line was "Leonard" (Elmore Leonard, American crime novelist, author of
 *  "Get Shorty", 1990, and "Rum Punch", 1992), taken by the SELECTION procedure
 *  below as the first name in the candidate list. Swept BEFORE the 1.10.0
 *  header was written, in one run with its controls: `grep -ci leonard
 *  CHANGELOG.md` 0, `grep -c '"Leonard"' CHANGELOG.md` 0, and `git log
 *  --format=%s | grep -ci leonard` 0; positive control `grep -c '"James"'
 *  CHANGELOG.md` 1.
 *  The 1.9.x line was "James" (P. D. James, British crime novelist, author of
 *  "Cover Her Face", 1962, and "The Children of Men", 1992), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.9.0 header was written, in one run with its controls: `james`
 *  0 hits anywhere in CHANGELOG.md, 0 against the header lines, and 0 in every
 *  commit subject in the history; positive control `rendell` 1 header hit,
 *  negative control `zzznotaname` 0.
 *  The 1.8.x line was "Rendell" (Ruth Rendell, British crime novelist, author of "A
 *  Judgement in Stone", 1977, and the Inspector Wexford novels beginning with
 *  "From Doon with Death", 1964), taken by the SELECTION procedure below as the
 *  first name in the candidate list. Swept BEFORE the 1.8.0 header was written,
 *  in one run with its controls: `rendell` 0 hits anywhere in CHANGELOG.md, 0
 *  against the header lines, and 0 in every commit subject in the history;
 *  positive control `sayers` 2 on each axis, negative control `zzznotaname` 0.
 *  The 1.7.x line was "Sayers", taken as the first name in the candidate list
 *  (it was entry 5 there). The 1.7.0 release commit did not update this
 *  docstring, so no sweep for it was recorded here and this lead went on naming
 *  1.6.x through two releases.
 *  The 1.6.x line was "Ishiguro" (Kazuo Ishiguro, British novelist and 2017 Nobel
 *  laureate, author of "The Remains of the Day", 1989, and "Never Let Me Go",
 *  2005), chosen after the first candidate turned out to be taken by 0.16.0.
 *  Swept BEFORE the 1.6.0 header was written, in one run with its controls:
 *  `ishiguro` 0 hits anywhere in CHANGELOG.md, 0 against the header lines, and 0
 *  in every commit subject in the history; positive control `chandler` 4 on each
 *  axis, negative control `zzznotaname` 0.
 *  The 1.5.x line was "Highsmith" (Patricia Highsmith, American crime novelist, author
 *  of "Strangers on a Train", 1950, and "The Talented Mr. Ripley", 1955), taken by
 *  the SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.5.0 header was written, in one run with its controls:
 *  `highsmith` 0 hits anywhere in CHANGELOG.md, 0 against the header lines, and 0
 *  in every commit subject in the history; positive control `chandler` 4 on each
 *  axis, negative control `zzznotaname` 0.
 *  The 1.4.x line was "Hammett" (Dashiell Hammett, American crime novelist, author of
 *  "Red Harvest", 1929, and "The Maltese Falcon", 1930), taken by the SELECTION
 *  procedure below as the first name in the candidate list. Swept BEFORE the
 *  1.4.0 header was written, in one run with its controls: `hammett` 0 hits
 *  anywhere in CHANGELOG.md, 0 against the header pattern at any position, and
 *  0 in every commit subject in the history; positive control `chandler` 4,
 *  negative control `zzznotaname` 0.
 *  The 1.3.x line was "Chandler" (Raymond Chandler, American crime novelist of the
 *  Philip Marlowe novels, beginning with "The Big Sleep", 1939), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.3.0 header was written, in one run with its controls:
 *  `chandler` 0 hits anywhere in CHANGELOG.md, 0 against the bracketed header
 *  pattern, 0 against the bracketless one, and 0 in every commit subject in
 *  the history; positive control `cadigan` 2, negative control `zzznotaname` 0.
 *  The 1.2.x line was "Hodgell" (P.C. Hodgell, American fantasy author of the
 *  Kencyrath series, beginning with "God Stalk", 1982) — provided directly
 *  rather than drawn from the SELECTION procedure's candidate list: it is
 *  absent from BOTH sections of `docs/release-codenames.md` (the "Already
 *  Used" list and the "Candidate Names Not Yet Used" list), so this is an
 *  explicit pick outside the usual procedure, the same shape as "Pratchett"
 *  for the 1.0.x line further down. Swept BEFORE the 1.2.0 header was
 *  written: `hodgell` 0 hits anywhere in CHANGELOG.md, 0 against the
 *  bracketed header pattern, 0 against the bracketless one, and 0 in every
 *  commit subject in the history; positive control `cadigan` 2, negative
 *  control `zzznotaname` 0.
 *  The 1.1.x line was "Doyle" (Arthur Conan Doyle, Scottish author of the Sherlock
 *  Holmes stories, beginning with "A Study in Scarlet", 1887), taken by the
 *  SELECTION procedure below as the first name in the candidate list. Swept
 *  BEFORE the 1.1.0 header was written, in one run with its controls: `doyle`
 *  0 anywhere in CHANGELOG.md and 0 in the named headers, with the bracketed
 *  `\[[0-9]+\.` pattern and the bracketless `## 0.124.0` shape both read;
 *  positives `pratchett` 6 (four 1.0.x headers, 0.51.0 and the bracketless
 *  0.124.0) and `cadigan` 2; negative `zzznotaname` 0. It is also absent
 *  from every commit subject in the history, so it is unused anywhere, not
 *  merely legal for its minor line.
 *  The 1.0.x line was "Pratchett" (Terry Pratchett, British author of the Discworld
 *  novels, beginning with "The Colour of Magic", 1983) — the user's explicit
 *  choice for the 1.0 release, deliberately REUSING a name already spent
 *  twice before (0.51.0 and 0.124.0, both also "Pratchett"). That is legal:
 *  uniqueness is per MINOR LINE, not across history (see the ★★★ note below),
 *  and the 0.51.x/0.124.x lines are unrelated to 1.0.x, so this is not a
 *  collision. The docstring elsewhere on this point (the "Banks"/"Chiang"
 *  history) says this repo normally PREFERS a name unused anywhere in the
 *  history and has rejected a legal reuse on that ground alone — this one
 *  is the exception, made on the user's explicit instruction rather than by
 *  the usual candidate-list sweep, and is recorded here for that reason. A
 *  PATCH release keeps its minor line's
 *  name, as 0.293.1 kept "Vandermeer" like 0.293.0, exactly as 0.291.1 kept
 *  "Hoban". Only a MINOR bump needs the sweep below.
 *  SELECTION: take the FIRST name in `docs/release-codenames.md`'s
 *  "Candidate Names Not Yet Used" list and, in the same release commit, move
 *  it to the FRONT of that file's "Already Used" list (newest first). That
 *  list does not name every shipped codename, so CHANGELOG.md stays the
 *  record: still run the sweep below on the pick, and if it collides, drop it
 *  from the candidates and take the next.
 *  ★★ Updated at the 0.294.0 bump. This sentence is the trap the paragraph
 *  below describes, and it has now been left stale THREE times; it is ungated,
 *  so nothing but a reader will ever catch it. "Jimenez" (Simon Jimenez,
 *  American author of "The Vanished Birds", 2020) was swept against the FULL
 *  history before use: 285 distinct codenames across 388 named version headers,
 *  matched with `"[^"]+"` at ANY position — an end-of-line anchor cannot see
 *  the headers that put the codename before the date, and an `[A-Za-z]+` class
 *  silently drops "Le Guin", "Nevala-Lee" and "García". Positive controls
 *  Vandermeer, Chiang, Banks and Le Guin all read TAKEN in the same run.
 *  ★★ This lead sentence still opened "The 0.291.x line is Hoban" through
 *  0.292.0 and 0.293.0 — two minor bumps that moved the constant and left the
 *  prose, which is the ungated-lead-sentence trap this docstring warns about
 *  further down, recurring twice after being written up. Corrected again at
 *  the 0.295.0 bump (2026-09-08) — update this sentence IN THE SAME COMMIT as
 *  the constant, every time.
 *  ★★★ 0.296.0 REPEATED THE "Chiang" MISTAKE BELOW, ONE RELEASE LATER, FROM
 *  THE SAME CAUSE — and the paragraph warning against it was already sitting
 *  here when it happened. It was bumped as "Kowal", which passed the
 *  per-minor-line LEGALITY check (0.296.x was empty) while having one prior
 *  use at 0.37.0, so it failed the zero-anywhere DESIRABILITY bar. The author
 *  had told himself in-session that reuse in an unrelated minor line was
 *  fine — verbatim the pre-authorisation the "Chiang" note calls WRONG. Caught
 *  by re-reading this docstring while fixing something else, not by any gate;
 *  nothing checks this, and that is the point. Renamed to "McHugh" before
 *  anything was pushed.
 *  0.296.x sweep for "McHugh", run BEFORE the rename by BOTH commands this
 *  docstring prescribes: `grep -ic mchugh CHANGELOG.md` returned 0 (a true
 *  zero-anywhere absence, the stronger DESIRABILITY bar) and the dash-agnostic
 *  header pattern returned nothing. Controls fired in the SAME run: positives
 *  `borges` 1, `chiang` 1, `moorcock` 1 and `kowal` 2 (its 0.37.0 header plus
 *  the 0.296.0 one being renamed — the collision this sweep existed to find),
 *  and negative `zzznotaname` 0. The header pattern also demonstrably matched
 *  BOTH dash shapes, `0.296.0` with a hyphen and `0.37.0` with an EM DASH.
 *  ★★ "Gentle" was clear in the same run and was SPENT on 0.297.0 — this line
 *  said "remains unspent" until that bump, which is the shape to watch for: a
 *  note recording a name as available is falsified by the next release that
 *  takes it, and nothing gates it. "McHugh" is a single ASCII word, so it is
 *  not exposed to the `[^"]+` vs `[A-Za-z]+` character-class trap below.
 *  ★★★ 0.297.0's OWN SWEEP FOUND A BROKEN CONTROL IN THE PRESCRIBED RECIPE, and
 *  the bug is in the pattern, never in the name. Use ALTERNATION for a
 *  dash-agnostic header regex — `(-|–|—)` — never a BRACKET CLASS.
 *  ★★ WHY, in the smallest statement that survives testing. Under a BYTE
 *  locale a multibyte character inside a `grep -E` bracket expression is
 *  byte-decomposed, so `[-–—]` is not three characters but the byte set
 *  {2D, E2, 80, 93, 94}. BARE, it then matches every U+20xx punctuation mark
 *  through the shared `E2` lead byte — `…` and `•` included, neither of them a
 *  dash. ANCHORED, where the class must consume a whole position, it matches
 *  ONE byte of a three-byte dash and the surrounding match fails. A UTF-8
 *  locale masks both. Alternation is correct in all four cells.
 *  ★★★ AN EARLIER REVISION OF THIS NOTE SAID ONLY "does not match the EM DASH",
 *  which is true of the ANCHORED form alone — a reader running the BARE form
 *  sees it match and concludes the warning is stale, which is the exact failure
 *  the note exists to prevent. It took a peer challenging it and four measured
 *  cells to get a wording that holds; the peer's own replacement ("depending on
 *  environment") was wrong the other way, since both cells are reachable on ONE
 *  machine and the axis is the pattern's SHAPE. Measured on GNU grep 3.0 with
 *  LC_ALL/LANG/LC_CTYPE unset:
 *    anchored `[-–—]` vs the 0.37.0 header  -> 0   (under-match)
 *    bare     `[-–—]` vs a file of … and •  -> 2   (false positives)
 *    both, under LC_ALL=C.UTF-8             -> 1 and 0   (correct)
 *    `(-|–|—)` in every combination         -> correct
 *  ★★★ THE TWO DIRECTIONS ARE NOT EQUALLY DANGEROUS. The over-match is LOUD.
 *  The anchored under-match returns 0, which is EXACTLY what a clean sweep
 *  returns, so it cannot be told from the answer you were hoping for. Treat any
 *  past clean sweep run with the bracket form as UNVERIFIED — "Gentle" included.
 *  The zero-anywhere `grep -ic <name> CHANGELOG.md` bar is byte-safe and is why
 *  0.297.0's sweep still stands: a plain ASCII substring, no class, no
 *  multibyte, so it cannot enter any of these cells.
 *  ★★ A control that silently fails to fire makes every 0 beside it worthless,
 *  which is the whole point of running controls in the same invocation.
 *  ★★★ 0.295.0 SHIPPED ONCE ALREADY AS "Chiang" AND WAS RENAMED WITHIN THE
 *  SAME DAY, and the rename is the useful part of this record — not the name.
 *  "Chiang" passed the LEGALITY check below (uniqueness is per-minor-line, and
 *  its one prior use at 0.120.0 is an unrelated line, so it was not a
 *  collision) but was rejected anyway on DESIRABILITY: this docstring's own
 *  ★★ note a few paragraphs down says the repo *prefers* a name unused
 *  anywhere in the history and has rejected a legal reuse ("Banks") on that
 *  ground alone. An instruction that pre-authorised "don't worry about reuse in
 *  unrelated minor lines" was WRONG to do so — legality is not the same
 *  question as desirability, and only the second one is what this repo
 *  actually enforces by convention. Passing the per-minor-line uniqueness
 *  grep is necessary, not sufficient: also grep for an EXACT, case-sensitive,
 *  zero-hit absence before treating a candidate as clear.
 *  0.295.x sweep for "Borges", checked BEFORE the (re-)bump, by BOTH commands
 *  this docstring prescribes: `grep -ic borges CHANGELOG.md` returned 0 — a
 *  true zero-anywhere absence, which is the stronger DESIRABILITY bar, not
 *  merely the per-minor-line LEGALITY one. Positive controls fired in the
 *  same run (`"Chiang"` 2 — the 0.120.0 header plus this line's own now-
 *  renamed 0.295.0 header — and `"Moorcock"` 1) and the negative control
 *  `zzznotaname` returned 0, so the zero above is real and not a broken
 *  pattern. The dash-agnostic header pattern for `borges` also returned no
 *  match. "Borges" is a single ASCII word, so it is not at risk of the
 *  `[^"]+` vs `[A-Za-z]+` character-class trap this docstring warns about
 *  further down (a name with a space, hyphen or non-ASCII character can
 *  silently fail the class-restricted variant of this check).
 *  0.293.x line was "Vandermeer" (Jeff VanderMeer, American author of the
 *  "Southern Reach" trilogy, 2014).
 *  0.291.x line was "Hoban" (Russell Hoban, American-British author of
 *  "Riddley Walker", 1980, written in an invented post-collapse English).
 *  Checked BEFORE the bump, by BOTH commands this docstring prescribes, in a
 *  run whose controls fired: `grep -ic hoban CHANGELOG.md` returns 0 and the
 *  dash-agnostic header pattern returns nothing, against POSITIVE controls
 *  `delany` 1, `russ` 3, `butler` 1, `emshwiller` 1, `lessing` 1 and
 *  `holdstock` 1 — the last being the line immediately below, so the pattern
 *  demonstrably sees the newest header shape — and a NEGATIVE control
 *  `zzznotaname` returning 0, so a zero here is a real absence.
 *  ★★ `mchugh` and `gentle` were also clear in THIS run and are NOT spent.
 *  Read that under the standing warning two paragraphs down: a prior bump's
 *  spare list goes stale silently, and two of 0.284.x's three were spent
 *  within two releases. Re-sweep every time.
 *  0.290.x line was "Holdstock" (Robert Holdstock, British fantasy author of
 *  "Mythago Wood", 1984, World Fantasy Award).
 *  Checked BEFORE the bump, by BOTH commands this docstring prescribes.
 *  (1) The whole-file case-insensitive sweep: `grep -ic holdstock CHANGELOG.md`
 *  returns 0, in a run whose positive controls all fired — `lessing` 1,
 *  `banks` 1 (the header shape an END-OF-LINE anchor cannot see), `emshwiller`
 *  1, `duchamp` 1 and `mirrlees` 1 — and whose NEGATIVE control `zzznotaname`
 *  returned 0, so a zero is a real absence rather than a broken pattern.
 *  (2) The dash-agnostic header pattern below: no hit for `holdstock`, against
 *  a pattern proved non-vacuous in the same run — its positive control
 *  `duchamp` returned the 0.288.0 line, and its named-header count was read
 *  from that run rather than quoted here, since every release moves it.
 *  ★★ THE POOL IS VISIBLY EXHAUSTED AT THIS DEPTH, and this bump's sweep is the
 *  sharpest evidence yet: of a 15-candidate batch, ELEVEN were already taken —
 *  `priest`, `brunner`, `disch`, `shepard`, `nagata`, `wecker`, `griffith`,
 *  `fowler`, `valente`, `hopkinson` and `mandel`. Sweep a BATCH, not a
 *  favourite. ★ Names clear in THIS run and not spent: `mchugh`, `gentle`,
 *  `hoban`.
 *  ★★★ AND DO NOT TRUST A PRIOR BUMP'S "cleared but not needed" LIST — it goes
 *  stale silently. The 0.284.x note below banked `barnhill`, `sladek` and
 *  `malzberg` as spare; TWO of the three were spent within two releases
 *  (0.285.x and 0.286.x) while the note went on offering them. The line above
 *  is offered under exactly the same warning — re-sweep every time; a name is
 *  only free in the run you are looking at. ★★ `emshwiller` is the trap this
 *  bump nearly fell into: it reads as an obvious unused candidate and is in
 *  fact TAKEN, which is why it serves as a positive control here.
 *  ★★★ CHANGELOG.md IS THE LEDGER OF PAST CODENAMES; THIS DOCSTRING IS NOT.
 *  Every codename ever shipped is in a CHANGELOG version header, so the 53
 *  hand-maintained "0.NNN.x was <name> (biography)" lines that used to sit here
 *  are gone. Nothing read them — `version:check` reads only the
 *  `APP_MILESTONE` declaration, never this prose — and they rotted repeatedly:
 *  a whole line's entry went missing, a note pointed at a spare-name list that
 *  no longer existed in the entry it named, and one bump added five biographies
 *  from memory alone. Per AGENTS.md's doc-set rule the second copy links rather
 *  than restates, so what follows is only what CHANGELOG.md cannot hold.
 *  ★★★ UNIQUENESS IS PER MINOR LINE, NOT ACROSS HISTORY, so a bare
 *  `grep -rn "<name>" CHANGELOG.md` misleads in BOTH directions. A HIT is not
 *  proof a name is taken: reuse across minor lines is permitted and is common.
 *  Enumerate today's reuses — it dedups WITHIN a minor line, so 0.278.0 and
 *  0.278.1 sharing a name is correctly not reported:
 *  grep -oE '^## \[[0-9]+\.[0-9]+\.[0-9]+\][^"]*"[^"]+"' CHANGELOG.md \
 *    | sed -E 's/^## \[([0-9]+\.[0-9]+)\.[0-9]+\][^"]*"([^"]+)"$/\2|\1/' \
 *    | sort -u | cut -d'|' -f1 | uniq -d
 *  ★★ Run it rather than trusting any list, this sentence included: measured
 *  2026-09-07 it returned names the deleted ledger never flagged as reuses at
 *  all — "Tiptree", the 0.287.x codename, among them. A ZERO is no proof
 *  either; see the two anchor axes below.
 *  ★★ Legality and desirability are different questions. The rule permits a
 *  reuse, but this repo prefers a name unused anywhere in the history and has
 *  rejected a legal one ("Banks") on that ground alone.
 *  ★★★ ONE PERSON ALREADY HOLDS TWO CODENAMES, AND NO GREP CAN FIND THAT.
 *  0.287.x is "Tiptree" and 0.236.x is "Sheldon" — James Tiptree Jr. was the
 *  pen name of Alice Sheldon. That is a relationship between two entries rather
 *  than a property of either, which is why CHANGELOG.md cannot express it and
 *  why it survived the cut. ★ 0.236.x deliberately records no biography: for a
 *  slice whose name nobody wrote down, assert nothing rather than guess one.
 *  ★★★ CHECK A CANDIDATE BEFORE THE BUMP, AND DASH-AGNOSTICALLY. Run it after
 *  and the pattern matches the header you just wrote, which reads as a
 *  collision with yourself. Both commands, not one:
 *  `grep -ic <name> CHANGELOG.md`
 *  `grep -oE '^## \[[0-9]+\.[0-9]+\.[0-9]+\][^"]*"[^"]+"' CHANGELOG.md | grep -i <name>`
 *  ★★★ AN ANCHORED GREP MISSES HEADERS ON TWO SEPARATE AXES, and each has
 *  already reported a taken name as free. (1) THE DASH — older headers use an
 *  em dash and newer ones a hyphen, so a `] - ` anchor is blind to a large
 *  minority of them; that is how two consecutive lines shipped asserting a
 *  freshness that was false. (2) THE ORDER — some headers put the codename
 *  BEFORE the date (`## [0.7.2] "Banks" — 2026-05-19`), so an END-OF-LINE
 *  anchor cannot see them; that is how "Banks" reached this constant, the
 *  CHANGELOG heading and all six satellites before it was caught. Measure both
 *  populations rather than trusting a figure written here:
 *  `grep -coE '^## \[[0-9]+\.[0-9]+\.[0-9]+\]' CHANGELOG.md` (all version headers)
 *  `grep -coE '^## \[[0-9]+\.[0-9]+\.[0-9]+\] *"' CHANGELOG.md` (codename first)
 *  ★ (3) THE BRACKET — one header, `## 0.124.0 "Pratchett" — 2026-06-22`, omits
 *  the brackets around the version entirely. It is 1 of 437 `## ` headers total
 *  — not among the 436 bracketed ones the two commands above count — measured
 *  by running all three:
 *  `grep -cE '^## [0-9]+\.[0-9]+\.[0-9]+ ' CHANGELOG.md` prints 1 (bracketless),
 *  `grep -cE '^## \[[0-9]+\.[0-9]+\.[0-9]+\]' CHANGELOG.md` prints 436 (bracketed),
 *  `grep -cE '^## ' CHANGELOG.md` prints 437 (every header, either shape).
 *  Every pattern
 *  on this page is anchored on the `\[`, so all of them miss it — a bracketless
 *  header reads as absent from every sweep here, not merely as a dash/order
 *  miss. Left unfixed rather than patched in: a third alternation branch here
 *  is exactly the kind of pattern change this docstring says to PROVE against
 *  the full header population, not guess at, and this file's job today is
 *  widening `\[0\.` to `\[[0-9]+\.` for the 1.0.x line, not that.
 *  ★★★ THE NAME CLASS IS `[^"]+`, NOT `[A-Za-z]+`, and the first cut of that
 *  correction shipped `[A-Za-z]+` — one character class from the defect it was
 *  written to end. It silently drops every codename that is not a single ASCII
 *  word: "Le Guin" (space), "Nevala-Lee" (hyphen), "García" (non-ASCII). A
 *  candidate of any of those shapes returns zero hits and reads as free. Prove
 *  a replacement pattern by showing it sees ALL named headers, never by showing
 *  it finds the one name you happened to check:
 *  `grep -coE '^## \[[0-9]+\.[0-9]+\.[0-9]+\][^"]*"[^"]+"' CHANGELOG.md`
 *  ★★ AND PROVE THE ZERO. A candidate cleared by a run whose positive controls
 *  never fired is not cleared at all. 0.289.x was swept with three known-taken
 *  positives and a "zzznotaname" negative control before it was written here.
 *  ★★ THE POOL IS VISIBLY EXHAUSTED AT THIS DEPTH. A 10-candidate batch swept
 *  for 0.289.0 cleared only three; names as established as Cherryh, Willis,
 *  Vinge, Peake and Kiernan were all already taken. Sweep a BATCH, not a
 *  favourite. ★★★ AND DO NOT TRUST A PRIOR BUMP'S "cleared but not needed"
 *  LIST — it goes stale silently: one banked three spare names and TWO were
 *  spent within two releases while the note went on offering them. Re-sweep
 *  every time; a name is only free in the run you are looking at.
 *  ★★ THE LEAD SENTENCE ABOVE IS UNGATED PROSE. `version:check` compares the
 *  satellites against `APP_MILESTONE` and never against the prose beside it,
 *  and 0.278.0 shipped with the constant already "Gilman" while this docstring
 *  still opened "The 0.277.x line is Ozeki" — the file that IS the source of
 *  truth for the codename described the previous line as current. Bumping the
 *  constants is not the whole edit; update that sentence in the same commit.
 *  ★★ 0.224.0 IS A PERMANENTLY DEAD NUMBER — do not reuse it. The 0.226.0 line
 *  was built and numbered 0.224.0 while unpushed; main could not wait for it,
 *  deliberately skipped 0.224.0 and shipped 0.225.0 "Walton" first, so keeping
 *  0.224.0 would have meant a release commit naming a version no build ever
 *  reported. The gap is the record of why.
 *  ★ Fetch before bumping. 0.221.0 "Kavan" shipped on main while the 0.222.0
 *  branch was in review, forcing a renumber at merge time — and it happened
 *  again when a branch's own 0.237.0 bump collided with 0.236.0 and 0.237.0
 *  both landing on main first, forcing a renumber to 0.238.0. No gate checks
 *  either the number or the name; the only defence is reading CHANGELOG.md
 *  first. */
// ★★★ A NINTH VERSION SITE, AND THE ONLY ONE USERS SEE. 0.248.0 shipped with
// APP_VERSION "0.248.0" beside APP_MILESTONE "Butcher" — the 0.247.x name — so
// `APP_VERSION_LABEL` rendered `0.248.0 "Butcher"` in Settings, the top bar and the
// Version popover, while CHANGELOG.md, the README badge and the docstring above all
// said "Bujold". Nothing compares them, and no gate reads either constant.
// ★★ THE CHECKLIST IS NOT AT FAULT — AGENTS.md's "Releasing:" bullet names the
// milestone in its first clause, beside APP_VERSION and APP_BUILD_DATE. An earlier
// version of this comment blamed the checklist for not counting it, which sends the
// next maintainer to add an item that is already there. What failed was execution.
// Bump BOTH together.
export const APP_MILESTONE = "Munro";
/** Version with its milestone codename for UI display, e.g. `0.39.0 "Gibson"`. */
export const APP_VERSION_LABEL = `${APP_VERSION} "${APP_MILESTONE}"`;
/** The app's public source repository, linked from the Version panel. */
export const APP_REPO_URL = "https://github.com/sebastianmaute/aipm-cockpit";
/** The step-by-step install and setup guide, linked from the Turso setup steps. */
export const INSTALL_GUIDE_URL = `${APP_REPO_URL}/blob/main/docs/desktop-rollout.md`;
/** The author's public profile, linked from the Version panel's author line. */
export const APP_AUTHOR_URL = "https://www.linkedin.com/in/sebastian-maute/";
/** The author's GitHub Sponsors page, linked from the Version panel. */
export const APP_SPONSOR_URL = "https://github.com/sponsors/sebastianmaute";

/** Open-source license (SPDX id) and its canonical reference URL, shown in the
 *  Settings footer and the Help panel. Mirrors package.json `license`. */
export const APP_LICENSE = "EUPL-1.2";
export const APP_LICENSE_URL =
  "https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12";

/** Where to get a newer build, linked from the Version panel's desktop-only
 *  section (rendered only under `isDesktopShellUserAgent()` — the web app has
 *  its own deploy and no "get a newer build" question). MUST equal desktop's
 *  own `RELEASES_URL` (desktop/src/lib/constants.ts), which the packaged
 *  app's Help → "Check for updates…" item already opens via
 *  `shell.openExternal` — two copies of one URL, pinned equal by
 *  `desktop/src/lib/menu-model.test.ts` (reads this file as text; desktop
 *  cannot import across its tsconfig rootDir, so there is no single shared
 *  constant to import instead). */
export const APP_RELEASES_URL =
  "https://github.com/sebastianmaute/aipm-cockpit/releases";

/** Translation keys for the elevator-pitch highlights in the Version panel: the
 *  features unique to this app, NOT a per-release history (CHANGELOG.md owns that).
 *  A release does not add a key here. Update EN and DE together. */
export const APP_HIGHLIGHT_KEYS = [
  "versionHighlightCopilot",
  "versionHighlightLimits",
  "versionHighlightStack",
  "versionHighlightLocalFirst",
  "versionHighlightScales",
] as const;
