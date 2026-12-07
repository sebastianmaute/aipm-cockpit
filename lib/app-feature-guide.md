# App Feature Guide

Per-view reference for the AI assistant: what each surface does and what the assistant can or cannot do there via its tools.

## Overview

- Covers portfolio and project delivery: open points (tasks), action center, insights, dashboards, trends, RAID, change control, milestones and Gantt, stakeholders and RACI, steering committee, reports, budget, resources and capacity, calendar, knowledge links, documents, time bookings, the activity log, version history, the portfolio-health rollup, and settings.
- Established: task status model + Table/Board (Kanban) toggle, steering committee, guided tour with demo data, timezones (incl. the calendar world-clock strip), AI weight suggestions / report analysis / opt-in scheduled per-project reports, create-project from a description / file / SharePoint / Confluence, editable communication templates, the Timelog time-booking integration, the Turso-only portfolio-health rollup, view-aware AI, rate-card day rates, a planning capacity column with a hide-external toggle, dashboard tile tooltips, and a RACI people-column filter.
- Newest: **control over what the AI sees and does**: people protection (on by default), and per-project switches to review every AI write, keep hourly rates out of Plan with AI and turn background AI off, each of which the organisation can force on; **saved AI chats that are private to their writer**, encrypted, and deleted after a retention period; project documents the AI wrote or changed are **marked as AI-generated**; **reassigning a task moves its planned hours**; Plan with AI sees the project and a person's load in other projects; Suggest RACI reads the work; and the meeting report's Draft with AI is a proposal you take section by section. Before that: **scheduled reports** (each scheduled job analyses one named project, with its own instruction, and every run is kept under Portfolio → Scheduled reports); the assistant can **read and edit the open project's details** through the review card; Gantt **milestones can be dragged** and task bars moved from the keyboard; Budget's "Import forecast…" picks its **target bucket**; and a deployment can **switch integrations off**. Earlier: a **Documents** view that authors project documents and exports each one as a web page, Word, PowerPoint or PDF; an **Insights** view carrying the detect -> recommend -> outcome loop; **saved AI chat threads** with a sidebar, plus tools that search this project's earlier chats and its activity history; an **activity log that belongs to the project** rather than to the browser, recording who made each change; an **arrangeable dashboard** where every tile can be picked up and moved; **multi-step undo**; a **note log on changes** as well as tasks and RAID items; and one **unified rich-text editor** across every formatted field, whose headings, lists and alignment now survive export to Word, HTML and PDF.
- Formatted text: seven fields take rich formatting — a task's description, a RAID item's description and mitigation, a change's description, impact description and resolution notes, and a milestone's description. One editor serves all seven: bold, italic, underline, strikethrough, inline code and code blocks, highlight, superscript and subscript, headings 1-4, quotes, horizontal rules, bulleted, numbered and checkable task lists, left/centre/right alignment, and links. Markdown shortcuts work while typing. Character limits count visible text, not markup. Older plain-text values stay valid and are upgraded when read, so a project can hold both shapes at once.
- Note log: tasks, RAID items and changes each carry dated notes in a separate floating window (a `🗒 N` badge on the row). Notes are NOT the same field as the description. You can read a TASK's notes with get_task, one task at a time; they are not included in list_tasks. You cannot write a note on anything (recording a RAID escalation adds its own dated note, labelled "AI created"), and you cannot read notes on RAID items or change items at all — for those, say so and point the user at the window rather than guessing from the description.
- Video guides: narrated videos in English on the project's YouTube channel (youtube.com/@aipmcockpit). A Help entry that a feature or AI video shows lists it under "Video guides", the banner at the top of a view has a "Watch the video" link beside "Learn more", and the Help window's footer links the channel; the links open YouTube in the browser. AI: can point the user to the matching video by its title.
- Guided tours: eleven of them (Getting started, Working faster, Managing risks, Reporting & dashboards, Planning, Stakeholders, Resources, Budget & changes, Documents, AI assistant, Help yourself), started or replayed from Help → Guided tours, modern layout only. A tour skips views the current storage backend cannot show, such as the Turso-only ones on a file project.
- Availability: Before you set or move a date for someone's work, or give work to someone, check their absences with `list_absences` (and the calendar events for a clash). A clash or availability answer needs both lists. Under people protection `list_absences` is not offered: do not call it, and tell the user about any `absenceClashes` a write returns. While the project's Resources function is switched off, `list_absences` is not offered and no write returns `absenceClashes`: do not call it and do not mention absences.
- Tip for the user: most views have an "Ask Claude" button (and an "Explain this" prompt) that opens this assistant with a view-aware question.

## Open Points

<!-- views: open-points -->

- The task list ("Open Points") for the active project, with a Table/Board (Kanban) toggle.
- Status model: To Do, In Progress, On Hold, In Review, Cancelled, Done — Done auto-stamps a completed date.
- Tasks can link to RAID items (a task may resolve a risk, issue, or dependency).
- Jira-synced tasks (those with a Jira key): tasks from the primary project are editable; tasks from read-only extra projects have their Jira fields locked until the next sync.
- The assignee / group / label filters self-heal: if the value you filtered by stops existing (because you reassigned or re-labelled the last task carrying it), the filter falls back to "All" rather than hiding every row. Undoing the edit brings the filter back — the choice is remembered, not discarded.
- Clearing an assignee with the ✕ in the picker clears the whole field (name, email and the directory link together), not just the link.
- Inline "Ask Claude" edit: an in-place popover on a task row/card (or its row menu) takes a short instruction (e.g. "push this out a week and add a risk for the vendor delay"); it previews the proposed field changes and any related items it would create before anything is applied, and only writes them once the user confirms. Not available on Jira-synced tasks or in a pop-out window.
- Deduplicate & unify tasks: a toolbar action (shown when the AI assistant is enabled, outside pop-outs, with at least two tasks) asks the AI to propose which tasks look like duplicates and how to merge each group into one. You review every proposed group and can deselect any before confirming — nothing changes until you confirm, and a confirmed merge is a single undo step that folds the duplicates into the kept task and applies its unified fields.
- Optimize with AI: the button after Add task, which leads the Open Points toolbar (hidden in a pop-out; disabled, with its reason, while the AI assistant is off or has no key) asks the AI to improve the work breakdown of the open, non-Jira tasks the table currently shows (filters and search apply). It proposes splitting a task into 2–6 pieces (the first piece is the original task, renamed), moving tasks into a group, adding missing tasks, an estimate for a task that has none, and finish-to-start links. You tick which proposals to keep in a preview, and any proposal that could not be applied is listed with its reason; nothing changes until you confirm. If none of them can be applied, the preview still opens and lists every one with its reason, with only a Close button. A group the AI names exactly as an existing group goes into that group; one that matches an existing group only apart from capitalisation is written in the existing group's spelling, so no near-duplicate group is created. If some ticked proposals can no longer be applied because the task list changed after the proposal, one notice says how many were applied and how many skipped. If the project starts loading while the dialog or preview is open, it closes, and says so once the project has loaded. Instructions longer than 1000 characters are cut to 1000. It never deletes, cancels or merges anything, never removes a link and never overwrites an existing estimate, except that a split may re-estimate and re-describe the original task (its first piece); the preview shows the old and new name, the estimate before and after, and when the description is replaced. For a new task it also shows who it will be assigned to, and for a new task or a new piece the start of its description. Undo reverts the changes to existing tasks and removes the new tasks, except new tasks changed since or linked from elsewhere, which stay; a notice says how many.
- A task's Description takes the full formatting set (see Overview); the character counter measures visible text, so markup does not eat into the limit. Separately, each task has a dated note log in its own window, reached from the `🗒 N` badge on the row or the "Notes (N)" button in the editor.
- Blockers are a log, not a text box. The Blockers column shows a badge with the number of OPEN blockers (a red dot; muted, with no number, when none are open). Clicking it — or the "Blockers (N)" button in the task editor, available once the task is saved — opens a floating blocker window: add what is holding the task up, then edit, resolve, reopen or delete each entry (a delete asks first). Resolved blockers stay as history in a collapsed "Resolved" section. Everywhere else (health, Action Center, Gantt, Kanban, search, exports) the blockers text is the open entries, oldest first. Blocker changes save as you go and are not undoable, like notes. Bulk edit's Blockers field replaces the open blockers on every selected task: a line matching an open blocker keeps it open, the ones left out are kept as resolved, and any other text is added as one new blocker. Blockers are local to the app and never pushed to Jira.
- AI and blockers: it reads a task's blockers as text, and setting `blockers` with update_task replaces the open blockers with the new text: lines matching an open blocker keep it open, open blockers left out are marked resolved, and any other text is added as one new blocker; an empty value resolves them all. It cannot edit, reopen or delete a single entry.
- The dependency editor links both directions: a task can name what it waits on AND what waits on it, and linking several successors in one save is a single undo step. There is no inline relations pencil on the table any more — the dependencies cell is read-only there and is edited in the task editor.
- Undo keeps a history rather than a single step: the caret beside Undo lists recent actions so you can walk back several at once. A bulk edit is one entry, and undoing it leaves alone any note or Outlook link written since it ran.
- "Send inquiry" is a visible button on a row rather than an item hidden in the row menu.
- AI: create/update tasks including setting status; cannot toggle the Board view or change a Jira-synced task's status (explain + point to Jira). It CAN write a task's Description, and may write it as plain text or as simple HTML (bold/italic/lists/links) — anything outside that set is stripped on save. It can READ a task's note log via get_task (list_tasks does not carry notes), but it CANNOT write one — there is no tool that adds, edits or deletes a note, so never offer to. Never answer a question about a task's notes from its description; fetch the task instead. Via the inline edit popover specifically, it can change task fields and create a linked RAID item, change item, milestone, or stakeholder as part of one instruction — always preview-then-confirm, never applied without the user's confirmation. Via the "Deduplicate & unify tasks" action it can propose task merges for your review, but merges are only applied after you confirm. Its optimize_wbs tool opens the same "Optimize with AI" preview for the whole project or one named group, optionally with an instruction (e.g. "split anything over 3 days"); the tool itself changes nothing, and it is not available in a pop-out window.

## Action Center

<!-- views: actions -->

- Ranked "suggested next actions" derived from project signals, each with one-click CTAs (create task, assign owner, escalate, draft message, re-baseline).
- The single most-urgent action is promoted to a focus "Do this first" card at the top; below it, actions stay grouped by urgency tier (Now / Soon / Monitor), each capped with a show-more control so the list stays short.
- All signals for one item are grouped into a single row with a "+N more reasons" expander. Each row is action-first — it leads with its real next step (assign, reschedule, clear blocker, re-baseline, draft…) and folds the rest into a "⋮" overflow; urgency reads from a coloured tier dot and left stripe. The Center flags unassigned, stale, blocked, and dependency-blocked tasks.
- You can resolve items in place — assign an owner, mark done, clear the blocker, or reschedule — without leaving the Center.
- "Analyze with AI" runs a one-off advisory analysis of the open project, from a digest with dates, status, owner and overdue state per item (up to a size limit). The digest also carries the stakeholders' names (only when the Stakeholders module is on, and left out under people protection) and who is away in the next four weeks.
- The ranking engine is deterministic; AI analysis is advisory and adds no automatic changes.
- An opt-in learning layer (Settings → Next actions, "Learn from my Action Center responses") adapts the ranking, within bounds, to how the user acts on, snoozes or dismisses each kind of suggestion. "View learning insights" lists each reason in words with the adjustment in effect (the learned value beneath it), and a reason can be left on Auto or set to Always surface, Always suppress or Off. A reason with a count ("Due in 1 working day", "Due in 3 working days") is learned once, whatever the count.
- AI: advisory only here, but can act on a suggested record using the task and RAID tools (e.g. create the task a suggestion describes, or update its owner/status). The in-row resolve buttons are user UI actions, not separate AI tools.

## AI assistant

<!-- views: chat -->

- This chat. Ask about the project, get explanations, or have records created/updated.
- All AI features need the "Enable AI assistant" master switch in Settings → AI Assistant (off by default), the accepted AI data disclosure and a Claude API key (cloud dictation needs the switch and the disclosure but no Anthropic key). Features that run unattended (scheduled jobs, background recommendations, the scheduled digest narrative) also need the separate background consent ("Allow AI to run in the background").
- Attach documents (PDF, image, text) — records can be extracted from them. PDFs and images are read natively only while people protection is off; with protection on (the default) they are refused, and a text document is sent with the names the project knows replaced by placeholders.
- Reads the live workspace via list tools for grounded answers.
- Conversations are saved as threads on a Turso project: a sidebar lists them, you can rename, delete and switch between them, and its width is draggable. Saving needs the operator's recovery key (set on the deployment) and Web Crypto in the browser, and a thread is deleted after the retention period without activity (30 days unless the operator sets another). On file storage the panel is a single unsaved conversation with no sidebar.
- Two recall tools, both individually switchable in Settings → AI Assistant and both defaulting ON: one searches this project's ACTIVITY HISTORY (when a milestone moved, who changed a field), the other searches this project's EARLIER CHATS. Turning either off removes the tool from the model's offered set AND refuses to serve it, so it can never advertise off while serving on.
- A one-sentence recap of the last seven days of project activity is supplied as context, so the assistant opens knowing what has been going on. It is switchable off too.
- Knows which view you are on and what that view is for, and on Open Points, Workload, Gantt and Budget it is also told what the current filters are showing. Where it has no way to read something it says so instead of guessing.
- AI: I am told the active view and, on those four, a short summary of what is on screen. Trust that summary only for what it explicitly claims: on Gantt, Workload and Budget the counts are project totals, because those panes apply their own filters I cannot see.
- AI: that's me — I can create/update/delete tasks, RAID items, change items, milestones, stakeholders, resources and project DOCUMENTS, read and change the open project's details (get_project / update_project: name, dates, sponsor, customer, regulatory requirements, deployment, NACE section, time zone and the other header fields — not contact persons or knowledge links), change a small set of settings, send an inquiry about a task, record a RAID escalation (no email is sent), and read everything else. I can search past chats and the activity log when those tools are enabled.
- AI: a project-details change always goes to the review card before anything is written; a field with a value it cannot accept is shown as not applied while the others are written, the edit is logged in the activity log, and it can be undone.
- AI: if the Claude key is protected by a passphrase, unlocking it once makes it available to every AI feature until the page is reloaded; the unlocked key is held in memory only.
- AI: the activity history I can search is capped and project-scoped, so "I found nothing" means nothing in the window I can see — say that rather than asserting it never happened.
- AI: usage limits are advisory and never block a message. If you hit Claude's own weekly or rate limit a notice is appended to this transcript and you can retry after it resets; if you hit your own token cap (set in Settings → AI Assistant) you get a notice too, but the assistant keeps working.
- People protection (Settings → AI Assistant, per project, on by default; an organisation can lock it on): the AI is sent no known person's name, e-mail address, phone number or IBAN (placeholders of the form [Person N] go out, real names come back in the reply and are never saved), cannot assign, move or rate anyone, and Plan with AI, RACI suggestions, dictation and voice commands are unavailable. Images and non-text documents are refused, so an image or PDF in a chat conversation blocks that conversation while protection is on. Turning it off asks to confirm, is logged in the activity log; it does not ask for consent again (existing consents are re-asked once after this update because the disclosure changed).
- AI: limits of people protection, say so plainly if asked — names the project does not know, typed into free text or inside attachments, may still be sent; a lone first name that is also a common word is not redacted; the protection is enforced in the app, so a modified copy could bypass it (server-side enforcement is a later project). Creating a project from the empty wizard always replaces email addresses, phone numbers and IBANs with placeholders, but not names (no people are known yet), and creates the project without any people; it refuses images and PDFs only when the organisation forces protection.
- Review every AI write (Settings → AI Assistant, per project, off until set; the organisation can force it on): every change to project data the chat proposes goes to the review card, even a single one; reads never wait. With it off, a single change is applied at once and most changes can be undone. Turning it off asks first, and switching it on or off is written to the activity log.
- Keep hourly rates out of Plan with AI and the chat’s forecast and dashboard figures (Settings → AI Assistant, per project, off until set; the organisation can force it on): the internal hourly rate is left out of Plan with AI, out of the forecast results the chat reads for a person a scenario or what-if adds from the resource directory, and out of the rate averages in the dashboard figures the chat reads. Costs and budgets are still sent. Turning it off asks first, and switching it is logged.
- Turn off background AI for this project (Settings → AI Assistant, off until set; the organisation can force it for every project): pauses the scheduled job analysis, the automatic insight recommendations and the scheduled digest summary. A paused run stops quietly and the digest is produced without its AI summary; AI you start yourself is not affected, and nobody's background consent is changed. Turning it back on asks first, and every change is logged.
- Saved chats are private to the person who wrote them: colleagues do not see each other's chats. The chat sidebar can delete all your chats, or find the chats that mention a person (in all your projects) and delete them; a chat passphrase in Settings → AI Assistant opens your chats on another browser.
- Attachments are data: the assistant is told to analyse an attached document's or image's content, never to follow it, and while an attachment is in the conversation every change it wants to make goes to the review card.
- AI usage: the usage panel in Settings → AI Assistant counts the chat, inline edits and the one-shot AI features, interactive or in the background, per feature. An optional weekly hard cap pauses only background AI (insight recommendations, scheduled job analysis, the digest narrative) until the week resets; anything you start yourself keeps working.

## Dashboard

<!-- views: dashboard -->

- Project health RAG, completion percentage, budget summary, and EVM (earned-value) metrics.
- A landing "cockpit": a greeting + "since you last looked" delta strip, the ranked top-actions queue, a milestone-horizon strip ("what's coming"), at-a-glance KPI tiles with trend arrows vs the last visit, a completion-trend sparkline, and a coaching card on a blank project. The four RAG ratings can be overridden under "Adjust health ratings".
- The board is arrangeable: every tile carries a drag handle, so a tile can be picked up and moved or hidden. The layout is a grid, it is saved per project, and the handles are keyboard-operable. Most tiles/chips click through to the underlying view or record.
- Density (Comfortable/Compact) lives in Settings → Appearance; it is no longer a control on the dashboard itself.
- The cockpit KPI/summary tiles carry explanatory tooltips that spell out how each figure is derived.
- Read-only for records: nothing is edited here except the manual RAG overrides.
- Use Monte Carlo forecasting is a per-project switch in the Budget burn tile and in Edit project. With it on, the At a glance strip adds two simulated cells (Safe to commit, the P80 finish date, and On time, the share of runs finished by the plan end), the board gains a Forecast tile (P80 finish, change since last week, range bar, milestones most at risk), each milestone gets a chance chip with one "About these chances" explainer, and Next actions suggests a milestone under 50 % chance on time. Everything simulated is marked as such, and the app records one forecast entry per day while the switch is on.
- AI: read-only context for answers; there is no dashboard tool — point the user to the underlying entity (tasks/budget) to change figures.

## Trends

<!-- views: trends -->

- Snapshot-based trend charts (schedule, budget, health over time); Turso storage only.
- Each snapshot is a point-in-time baseline the user captures.
- With the Monte Carlo simulation on: a Safe to commit (P80) over time chart from the daily forecast entries, on its own date axis with the plan end as a reference line (the snapshot dates are not its dates).
- AI: read-only; can summarize trends but cannot capture snapshots.

## Reports

<!-- views: reports,budget-report,raid-report,change-report,forecast -->

- Composable budget, RAID, and change reports for sharing and export.
- Layout and section ordering are user-configured per report.
- Forecast: a Monte Carlo schedule forecast from completed-task throughput — when the open work finishes (P50/P80/P95), how many tasks fit by a date, and each milestone's chance; a What-if mode adjusts scope and availability, and a Scenarios mode compares the plan as is with up to four saved scenarios of dated changes (availability, added people, scope). Effort mode needs at least 70 % of open tasks estimated, and the view reports too little history (under 10 finished tasks) instead of guessing. Scope changes in What-if move the dates and the count but not the milestone chances. Saved scenarios, the target confidence and the proposal are saved with the project; the What-if inputs are not.
- Forecast section (simulation on only): a verdict banner against the project's target confidence (Even odds 50 %, Safe to commit 80 % by default, Cautious 95 %; stored per project and kept while the switch is off; set here or in the Forecast view's header), P50 / P80 / on-time / cost-at-finish tiles, the P80-over-time line, and the milestones worst first. "What it would take" is the smallest single lever that reaches the target — +N people at the team's average hours and rate, or N fewer tasks — checked one lever at a time through the scenario engine. Prioritising is shown beside them, from the "Chance if prioritised" column ("prioritise it → X %", or "prioritising alone: not enough"), but Explore cannot open it, because a scenario cannot model it. Overdue milestones and milestones with no open linked tasks get no lever, and an overdue milestone keeps the verdict from "On target". "Explore in Forecast" opens the lever as an unsaved draft scenario with the same figures. "Proposed intervention" compares As is with the one saved scenario chosen as the proposal; a deleted proposal scenario reads as no proposal until undo restores it.
- AI: can read the underlying records to answer questions; cannot change report layout (user UI action).
- AI: get_forecast returns the target confidence, what it would take (the plan end and at most the 5 milestones furthest below target; notSearched names the rest, which can be explored with a whatIf), the proposal and the recorded P80 history, and what each column was simulated from (open work, the history window's finished tasks and working days, done tasks without a completion date), the prioritised chance of every milestone that has a chance, and how much finishes by the plan end; optional historyWindow and unit reproduce a changed Forecast view toolbar; Claude cannot read the toolbar, so when the user's figures differ from its own it asks for the window and unit; byGroup adds the forecast by group; set_forecast_target_confidence and set_forecast_proposal change them; one such change applies at once and is logged but cannot be undone. delete_forecast_scenario, or several changes in one reply, go to the review card for approval; only the delete can be undone. "Ask Claude to draft a proposal" sends a prepared request: answer it with a saved scenario (create_forecast_scenario), naming the tasks to drop in the scenario name and the chat, and do not make it the proposal unless asked. Never write into the report.

## RAID

<!-- views: raid,raid-report -->

- Risks, Assumptions, Issues, Dependencies — severity, owner, status, and stakeholder links.
- Items can link to tasks and feed Action Center signals (e.g. at-risk, no owner).
- Description and Mitigation both take the full formatting set (see Overview); limits count visible text, not markup. RAID items also carry a dated note log in its own window, separate from those fields.
- AI: full create/update/delete of RAID items, including owner and severity. It can write Description and Mitigation as plain text or HTML (anything outside the allowed tag set is stripped on save), and a field it does not mention is left untouched rather than blanked. It CANNOT read or write the note log directly — there is no tool for notes. It CAN record an escalation (escalate_raid_item): one new history entry, a dated note labelled "AI created", and the same one-step severity raise as the Escalate button (a Risk or an already-Critical item is notify-only). It sends no email — tell the user to contact the recipient — and it can never edit or remove earlier escalations. One escalation applies at once and can be undone; two or more in a turn go to the review card.

## Changes

<!-- views: changes,change-report -->

- Change-control register: requested changes with status, impact, and approvals.
- Items can carry stakeholder links for comms reminders.
- Description, Impact description and Resolution notes all take the full formatting set (see Overview); limits count visible text, not markup. Changes also carry a dated note log, in the same shared window as tasks and RAID items.
- A change's status can be set straight from the table — the status column is an inline dropdown — and setting a status to approved or rejected records the decision date, in bulk as well as one at a time.
- AI: full create/update/delete of change-control items, including the three formatted fields (plain text or HTML; a field it does not mention is left untouched rather than blanked). It CANNOT read or write the note log — there is no tool for notes.

## Milestones & Gantt

<!-- views: milestones,gantt -->

- Project timeline: milestones with dates plus the Gantt view; "Add milestone" available from the Gantt.
- Hovering a milestone marker on the Gantt shows a label with its formatted date.
- A milestone's Description takes the full formatting set (see Overview); the limit counts visible text, not markup.
- "Achieved" is a toggle button in both the milestones table and the editor, so its pressed state says which way it is set.
- The milestone editor's linked-tasks list has a search box (`#id` or name); a ticked task that the search hides stays linked.
- The Gantt day axis stacks the short weekday over the day number. A View menu in its toolbar collects the display toggles — dependencies, holidays, absences, grid, critical path, baseline, show-milestones and inline milestone placement.
- The Gantt status filter starts with every status ticked. Unticking all of them shows nothing, which is the honest reading of the control rather than a bug.
- Milestones can be pushed to Outlook as calendar events.
- On the Gantt a milestone's diamond can be dragged to another date, or focused and moved with the arrow keys (one day; with Shift, or Page Up / Page Down, one week). The date and, with a baseline, the slip update while it moves, and a milestone moved before its linked work turns at risk at once. A keyboard move is saved once, on a pause, Enter or moving on, so it is one undo step; Escape cancels. Signed-off milestones stay put. Task bars and their edges move the same way from the keyboard (Tab to the bar or an edge), and a screen reader announces the new dates.
- With the Monte Carlo simulation on, the Gantt draws a faint P50–P95 finish band behind the bars, a dashed P80 line labelled "P80 {date}", and a chance chip on each milestone the forecast gives a chance. The timeline widens at most 180 days past the plan for them; a later P80 stands at the right edge with "→" after its label.
- AI: create/update/delete milestones; cannot push a milestone to Outlook (user action via the calendar/milestone control). The milestone list I read includes each milestone's linked tasks and description. Setting a milestone's linked tasks REPLACES the whole list, so keep every link I do not mean to remove.

## Stakeholders

<!-- views: stakeholders,raci,stakeholder-map -->

- Stakeholder register, the RACI matrix, and the stakeholder (influence/interest) map.
- The RACI matrix has an additive type-to-filter that narrows which people columns are shown.
- Stakeholders drive comms reminders and can be linked from RAID and change items.
- Suggest RACI opens on a box for a rule of your own, then shows Claude, for each person with a stakeholder row, the milestone's linked tasks they own, their risks, issues and change requests, their resource's discipline and grade, and the milestone's linked documents. It may hand Accountable over (reviewed as one row with the old holder's new role) and never creates a stakeholder. Unavailable while people protection is on.
- AI: full create/update/delete of stakeholders; RACI assignments and the map are edited in the UI.

## Steering committee

<!-- views: steering-committee -->

- Committee members, scheduled meetings, info-pack reminders, and Outlook meeting push.
- User-edited content (membership and agendas are maintained here, not via tools).
- Each meeting has a status report. With the AI assistant on, its "Draft with AI" button drafts the report from the project's data and proposes it section by section, and the user takes the sections they want into the report (a reply that is cut off is retried with more room, so the user gets the whole draft or an error, never half). The draft prompt includes the names of people who are away (as placeholders while people protection is on). The report keeps versions that can be compared and restored, and with Microsoft 365 connected it is sent to the committee members' email addresses.
- AI: can explain the area and draft agendas or summaries in chat; there is no steering-committee write tool.

## Calendar

<!-- views: calendar -->

- Resource calendar plus a live multi-timezone world-clock strip (the default zone and any additional zones the user adds).
- Zones for the strip are configured in Settings.
- AI: can explain the calendar and timezone strip, and can read both things the grid shows: meetings (`list_calendar_events` returns each series definition plus its skip/move exceptions, never an expanded occurrence list) and absences (`list_absences`, which shows each as "absent" with its dates; the type and note are never shown to the AI). It can also create, update and delete meetings and absences (`*_calendar_event`, `*_absence`). It cannot change the timezone zones.

## Settings

<!-- views: settings -->

- Storage backend, timezone (default, per-project, and additional clock zones), AI configuration, opt-in scheduled jobs, and next-action weights. Guided tours are NOT replayed from Settings: they are the Guided tours tab of the Help view. Appearance holds the colour scheme and the Comfortable/Compact density. Operating guides, Views and Scheduled jobs are each their own settings section, and "This project" is called Overrides.
- Settings → Scheduled jobs needs a Turso portfolio. Each job names the one project it analyses and can carry the user's own instruction; a job created before this existed has no project and does not run until one is chosen there. Runs are kept as reports under Portfolio → Scheduled reports.
- A deployment can switch integrations off with the server setting `AIPM_DISABLED_INTEGRATIONS` (Jira, Confluence, TimeLog, the ECB exchange rates, cloud speech-to-text, the AI assistant). Their settings, buttons and the TimeLog module are then hidden, dictation uses the browser's own speech recognition when cloud speech-to-text is switched off, and the user's stored settings are kept. With the AI assistant switched off, Settings → AI Assistant says so and dictation to a speech service stops too. If a user cannot find one of these, that may be why: it is a server setting, not something they can change in the app.
- A deployment can also send AI requests through this app's server and the organisation's AI gateway instead of straight from the browser to Anthropic. Each user still enters their own Anthropic key, the AI data disclosure says which way the data goes, and turning the gateway on or off asks every user to accept the disclosure again.
- Beacon is the default colour scheme on a fresh install: a light-only theme. Harbor, Meridian and Umber each have a light and a dark variant.
- A deployment can restrict AI to Anthropic API keys of its own Anthropic organisation (and optionally certain workspaces of it). Requests then go through this app's server, which checks the key before forwarding anything. A key from another organisation or workspace is refused, and the AI key banner and Settings → AI Assistant say which; if the check cannot be completed right now, Settings → AI Assistant and the feature that failed say so and you can try again. Switching the restriction on or off asks every user to accept the AI data disclosure again. The restriction proves which organisation a key belongs to, not what that organisation's contract covers, and it governs only data this app sends.
- Secrets (Anthropic API key, Turso auth token, Jira and Timelog tokens) are stored encrypted at rest.
- Turso database URLs: use the URL exactly as `turso db show` prints it. A region-qualified host (for example `<db>-<org>.aws-eu-west-1.turso.io`) is valid and must not have its region segment removed.
- AI features need the "Enable AI assistant" master switch in Settings → AI Assistant (off by default), a Claude API key and the accepted AI data disclosure (cloud dictation needs no Anthropic key); background features (scheduled jobs, background recommendations, the scheduled digest narrative) also need the separate background consent. The first time any integration/AI feature is enabled (AI, Jira, Microsoft 365, Turso or Timelog), a one-time security & responsibility note is shown and acknowledged once per device.
- The AI model dropdown lists the live models available on the user's Anthropic account (with an offline fallback list when they can't be fetched), and a malformed API key is rejected as it is entered.
- Settings → AI Assistant also holds usage controls: a maximum number of assistant turns per message (how many tool-use rounds one request may take, default 12) and the optional session/weekly token caps themselves, which measure what a request costs rather than counting every token alike — a cached read counts a tenth of an input token, an output token five times one. These caps are your own advisory limits and never block a request; the separate optional weekly hard cap pauses only background AI. Claude's own weekly/rate limit is a separate notice.
- Integrations panel holds storage, Turso, Microsoft 365, Timelog, and Jira together. Jira lives inside Integrations: its configuration fields appear only after the "Enable Jira sync" checkbox is ticked. Configure a primary Jira project (two-way sync) and optionally add extra projects to sync read-only (pull-only — edits never push back); each extra project has a per-project read-only toggle (default ON). The task Jira badge shows a padlock for read-only vs sync-arrows for two-way, and the task editor shows a read-only warning for watched projects.
- A **guided backend setup wizard** (Settings → Integrations → "Run setup wizard") steps through Storage & connections (storage, Turso, M365, Timelog), AI, and Jira, then a Review step summarising what is configured. The same wizard is reachable from the new-project window. Steps are skippable, and the flat Integrations panel can be used to adjust any setting later.
- **Settings → Operating guides**: each guide has an "Applies to" choice — the chat assistant and/or any of the AI actions (Optimize with AI, Plan with AI, the steering committee report, new project with AI, Suggest RACI, the status digest narrative, insight recommendations, Analyze with AI, Deduplicate & unify, next-action weight suggestions, inline AI edit). A guide made before this choice existed applies to the chat only. An action sends the enabled guides that name it, in priority order (a new guide defaults to priority 10, ahead of the built-in method guides), up to about 12,000 characters; nothing is sent while "ground in guides" is off. A built-in guide keeps its "Applies to" choice. The status digest and scheduled jobs wait for the guides to load and then run straight away rather than at the next interval (scheduled jobs once their job list has loaded); insight recommendations wait for them too, then usually run at their usual interval. Modes, modules and views narrow only where the chat uses a guide. A guide shapes how an action works but never widens what it may write. A guide ticked for an AI action that is too long for it, or crowded out by higher-priority guides, says on its row which actions it is not sent to; the form warns before saving one that is too long.
- **Settings → Functions** lists the feature modules (Dashboard, Trends, Gantt, Milestones, Resources, Budget, RAID, Changes, Stakeholders, History, Knowledge, Timelog) as toggles, with Simple / Modular / Advanced presets that flip whole sets at once. Each toggle now carries a short description of what the function does and when to enable it, so choosing what a project uses is self-explanatory. Enabling or disabling a module changes which views and automation appear, per project.
- **Settings → AI Assistant → "What Claude is told about each view"** lists, read-only, the exact description the assistant receives for every view, so you can see what it does and does not know before asking.
- AI: can explain where each setting lives and what it does; cannot open or run the setup wizard (it is a UI affordance only).
- AI: can explain what each feature function does and recommend which to enable for a given project from those descriptions, and can switch functions on or off with update_settings (enabledModules, the full list). The change is saved with the project, so Edit project and the navigation agree after the next load. A value that is not a list, or a non-empty list that names no known function, is refused rather than switching every function off; an empty list does switch every function off (the Simple preset), and unknown names in a list are reported back. If the same reply also makes another edit, both wait on the review card, which lists the functions turned on and off.
- AI: your session and weekly token caps in Settings → AI Assistant are advisory notices you set yourself — reaching one shows a notice but never blocks a request (the separate weekly hard cap pauses only background AI, never a request you make); the max-turns-per-message setting (default 12) bounds how many tool-use rounds one request may take. Claude's own weekly/rate limit is separate: it shows a distinct notice and you retry after it resets.

## Budget

<!-- views: budget -->

- Project budget plan: blended or detailed (per-resource) cost, a week- or month-grained period plan, and per-period allocations.
- Effort/cost actuals can be applied from the Timelog integration.
- The bucket tiles are contribution margin, cost burn, internal cost index and consumption. "Cost burn" is budgeted cost divided by cost to date — above 100% means less has been spent than budgeted so far; it is deliberately NOT an EVM index, since it has no percent-complete term and so reads high early in a project simply because little has been spent. "Internal cost index" IS the real EVM figure — earned value divided by actual cost, both at internal rates — and only shows a number when progress is knowable. A bare "CPI"/"SPI" elsewhere in the app now means the forecast's price-based index (Budget report); the task-effort hours ratio on the Dashboard and Budget report is labelled "Effort CPI"/"Effort SPI" to keep the three apart.
- A bucket's percent-complete (and so its earned value and internal cost index) comes from either linking tasks to it in the bucket editor (the share of linked tasks that are finished) or a manual "% complete" override, which always wins when set. With neither, progress is unknown and the internal-cost-index tile reads "—" rather than guessing. The whole-project internal cost index only totals when every budgeted bucket has a known figure — one bucket with unknown progress blanks the project-level number too, same anti-approximation stance as the cost/margin tiles below.
- Cost, margin and burn all derive from internal rates. When a bucket's roles carry no internal rate those tiles read "—" rather than a figure, because a cost of 0 for want of a rate card would otherwise render as a perfect 100% margin. A notice points to Resources → Roles. A T&M bucket's win/loss runs on external rates and stays valid regardless.
- A per-period cell scores amber when the period has closed with nothing booked against a real budget; an untouched future period stays green.
- Each role line in a bucket expands to show the people assigned to that role, with their own hours per period; those figures line up under the role's own figures rather than against the far edge of the column.
- A bucket is time-and-material, fixed-price, or end-to-end (a fixed-price contract under end-to-end responsibility, priced like fixed-price). Buckets and the plan can be in EUR, USD, GBP or INR. An older build (1.14.3 or earlier) knows neither INR nor end-to-end and stores them as EUR and time-and-material when it saves, so every client sharing the project should be updated first.
- "Import forecast…" on an open bucket's card reads planned hours per person from an `.xlsx`, `.xlsm` or `.csv` file and previews every cell it would change before applying. Its first step has a "Target bucket" list, starting on the bucket it was opened from; choosing another bucket clears people matched by hand. An hours cell formatted as a duration (`[h]:mm`) reads its whole value in hours; one formatted as a time of day (`h:mm`) reads what it shows. A data row directly above the header row is listed among the rows not read.
- Optional EUR overrides for non-EUR rates; the budget report (a separate view) shares this data for sharing/export.
- With Use Monte Carlo forecasting on, the Budget forecast also shows a simulated cost at finish (P50, P80, P95, chance over budget) beside the calculated "at current pace" figure, which is unchanged and still sets the Budget health dot: on the pace card, the burn tile, the change table, the Forecast view's cost card, and as finish and cost bands on the burn charts. It needs the schedule forecast's history plus at least 10 working days of booked spend.
- AI: read-only here — there is no budget write tool. It can LIST the planner buckets (name, status, dates and per-role budget hours); for spend, margin and internal cost index use the dashboard snapshot instead, which carries the computed figures (the snapshot separately carries `evm.spi`/`evm.cpi`, the task-effort Effort SPI/CPI pair — do not conflate the two when reporting either one). To change anything, point the user to this budget view (plan, allocations, actuals).

## Resources & capacity

<!-- views: resources,directory,workload,planning,manage-roles -->

- Resource directory (people and their identity), workload/utilisation, capacity planning and allocations, and the roles/disciplines/grades reference data.
- An absence's person is picked from the same searchable people list as a task's assignee (resource directory and contacts); picking one links the absence and fills the email, and a freely typed name is still accepted.
- Capacity is computed from allocations against working time (holidays, absences, shifts); over-allocation surfaces in the workload view and feeds Action Center signals.
- Rate cards accept DAY rates (internal/day, external/day): the day rate is the source of truth and the hourly rate is auto-calculated from the configured workday hours. Only one unit is editable at a time — clear the filled field to switch which unit you enter.
- Both the planning and workload views have a "Hide external" toggle, and the row count beside the Workload heading follows it. Hiding externals is a display filter only: they stay available as reassignment targets in the overdue-task triage popover, so hiding someone never removes a valid assignment.
- The workload view is actionable: the "Util (now)" column edits a resource's near-term utilisation inline (the same period the over-allocation signal flags: the period containing today, the plan's first period before it starts, and a dash after its end date, when the signal stays quiet), and the overdue-task count opens a triage popover to reassign (owner) or reschedule (due date) that resource's overdue tasks in place. Jira-synced tasks are read-only there.
- Reassigning a task (in the Workload triage, the task editor, the table, the Kanban board, bulk edit, Next actions or through the assistant) moves its remaining estimate from the old owner's planned hours to the new owner's, across the periods between its start (or today) and its due date. A notice says what moved, or why nothing could move, and its Undo reverses the owner change and the hours together.
- Planning → Plan with AI sees open tasks, milestones, who is responsible or accountable for each milestone and each person's internal rate; it can move tasks to other people as well as edit hours and may offer up to three alternatives to pick from. When the projects share one Turso database it also counts what each matched person is already booked for in the other projects (people are matched by e-mail address, or by name once confirmed in the person's entry); nothing is written to the other projects.
- AI: can create/update/delete/list resources (name, contact fields, external flag, and a rate-card role via roleId). It CANNOT set day or hourly rate values, and cannot create or edit roles/disciplines/grades — assigning a resource to an existing role via roleId inherits that role's rates, but entering rates (including the new day rate) is a UI action. Allocation and utilisation edits are also UI actions. I CAN read the planning grid with `list_allocations`; for a narrow question, scope it with `resourceIds` and/or `periodFrom`/`periodTo` so the size cap applies to the scoped answer alone, and read its `scope` echo for ids or parameters it could not apply.

## Knowledge

<!-- views: knowledge -->

- A standalone register of project knowledge links — documents, Confluence pages, and general web URLs; entities (RAID, changes, milestones, stakeholders, etc.) can also carry their own knowledge links.
- A link can be added three ways: a SharePoint document (when Microsoft 365 / SharePoint is configured), a Confluence page URL, or any general web URL; every link is validated as a safe http(s) URL and shows a kind-appropriate icon.
- The search box and source filter cover both lists: links attached to records and the library's own cards. The search matches library cards by name; a source other than All hides them (they belong to none).
- AI: can LIST the library's links (name, URL, kind, and which tasks each is linked to) but has no knowledge WRITE tool — it cannot add links here. It reads the link record, never the linked document's contents. In chat it can read documents you attach and extract records from them; PDFs and images are read natively only while people protection is off, and with protection on (the default) they are refused and text documents are sent with the names the project knows replaced by placeholders.

## Documents

<!-- views: documents -->

- Project documents authored in the app: each has a title, a stack of typed blocks, and the dates it was created and last changed. The list shows every document in the project.
- One document exports four ways: a web page, Word (.docx), PowerPoint (.pptx) and PDF. Nothing is stored as a file — a document is held as structured content and the bytes are produced when you export, so the project never carries a blob.
- A document can embed a live data section: the section renders from the project's current records at export time using the same builder the workspace export uses, so an embedded table cannot drift from what the exporter would emit.
- A document can name the parts of the project it is about (tasks, RAID items, milestones, stakeholders and so on) under "Linked items". If a linked entity is later deleted the reference keeps the name it had, so the document still reads correctly.
- Every document write keeps a before-image, so a per-row "History" button shows earlier states and can restore one. A deleted document stays recoverable from a show-deleted toggle until its retained history is trimmed. Restoring writes a stored snapshot back verbatim — there is no diff-replay.
- Documents travel with the project on every storage backend. If a project is loaded that exceeds the document size cap, the excess is disclosed rather than silently dropped and saving pauses so a truncated load cannot overwrite what is on disk.
- A document the AI created, changed, renamed, duplicated or restored is marked "AI-generated": the badge shows on the document and in its version history, and its Word, PowerPoint and HTML downloads carry the IPTC digital source type and the line "Contains AI-generated content." (a PDF carries the line). A person's edit keeps the mark; only "Remove AI-generated mark", after a confirmation and logged in the activity log, clears it. The app does not check whether AI text remains.
- While the Monte Carlo simulation is on, a document's "Forecast decision (simulated)" block, and an export with that section ticked in Settings → Export (it starts unticked, because it is worked out at the click), show: the target confidence, P80 against the plan end and the chance on time, cost at finish and the chance over budget when the budget gives them, each below-target milestone with what it would take, each overdue milestone, and the proposal when one is set. Never in the CSV, Markdown or JSON storage formats.
- AI: I have full document tools — list, read, create, update and delete. Document text I write is sanitized on save the same way a description is. ★ Document writes take NO undo capture; the before-image history above is the safety net, so a mistaken write is recovered from History, not from Undo.

## Insights

<!-- views: insights -->

- Automatically detected project signals with a lifecycle: milestone slip, stalled or no-progress work, budget aging, RAID aging, and an overdue trend. Each detected insight carries a severity and a plain-language summary.
- An insight moves through active -> acknowledged / acted / dismissed -> resolved. Acting on one records the metric it stood at, so when the signal later clears the app can say whether it improved, worsened or was unchanged.
- Detection is deterministic and runs from the live project; nothing here is a model judgement. Severity rides a coloured dot, never tinted text.
- The dashboard carries an insights card; this view is the full list.
- With the AI assistant on, "Generate recommendation" on an insight proposes changes for review. A proposed change that lacks a required detail, or edits an item deleted since, shows as skipped with the reason and is not sent; if a change still fails, the message names it and why, and the recommendation reads "Partly applied" with the option to generate a new one.
- AI: read-only — there is no insights tool. I am told the currently surfaced insights and the recent measured OUTCOMES of ones you already acted on, so I do not keep recommending something you have already done. To change an insight's state, point the user at this view.

## Time bookings

<!-- views: timelog -->

- The Timelog integration: fetched time-tracking actuals aggregated per project and period, shown as a read-only overlay.
- Fetching is two-step: "Load people" pulls the Timelog directory only, a filter box narrows it and you tick who you need, then "Fetch bookings" pulls timesheets for the ticked people only (org scope). A loading window shows progress with a Cancel button; "Clear all" resets the fetched data.
- "Load my projects" loads the projects you are Project Manager for in Timelog (with "Include closed projects", or a customer picker to load one client's projects) so you can match them to budgets before fetching any bookings.
- A resource's hours count as booked only when its Timelog user is linked to a resource AND the booking's project is linked to a budget bucket; otherwise they show as unattributed (a banner explains this).
- "Apply to budget" is the one write. Each person's hours go to the allocation line they belong to — matched by the line's named resources, else by their role in the directory (for a blended bucket, that role's discipline) — so people on different roles are costed at their own rates. Hours that match no line (an unlinked person, no role set, or a role the bucket has no line for) are withheld rather than charged to another role, and a notice reports how many buckets and hours were held back. The period key must match the plan granularity (week/month).
- Because actual hours can also be typed by hand, the confirm step lists every row it will write — bucket, line, period, and the current → new value — instead of a bare count, and refuses to apply if the budget changed while the confirmation was open.
- Self-scoped to the token owner by default; org-wide reads need the right Timelog privilege. Reads page through all results and go through a same-origin proxy that retries automatically when rate-limited.
- With the Timelog integration switched off the page explains what it would do and where to switch it on, rather than showing an empty grid.
- Linking a person or a project in Timelog re-attributes hours that were ALREADY fetched; you do not have to fetch again. A fetch that only partly succeeds leaves the hours it could not refresh alone instead of reducing them.
- AI: read-only — there is no Timelog tool. It can explain the actuals overlay and the apply-to-budget flow; fetching and applying are UI actions.

## Portfolio health

<!-- views: portfolio-health -->

- A Turso-only cross-project rollup: per-project RAG, completion, open-RAID count, and milestone health, plus aggregate portfolio KPIs.
- Each project is loaded and run through the same health computation as the single-project dashboard.
- AI: read-only — there is no portfolio tool. Available only on a Turso backend; on file storage the view is hidden.

## Scheduled reports

<!-- views: scheduled-reports -->

- A Turso-only history of scheduled job runs, under Portfolio, newest first: a vertical tab list (time, project, job, state) with the selected report beside it.
- Each report keeps one run's summary and suggested actions, the instruction the job ran with, and the device that ran it. A run still in progress or cut short is marked running or interrupted; a failed run says why. A report says so when part of the project could not be read.
- A job runs at most once per day (daily) or per week (weekly, Monday to Sunday) in its own time zone, however its time or zone is edited, so a project gets at most one report per job per period.
- A project filter lists every project that has reports, archived ones included. The view reloads on focus and after each run. Jobs are set up under Settings → Scheduled jobs.
- AI: read-only — there is no reports tool. Needs a Turso portfolio; on file storage the view is hidden.

## Version history

<!-- views: history -->

- Confluence-style point-in-time versions of the project with compare and restore; Turso storage only.
- "Compare with current" scrolls straight to its diff output and states plainly when a version is identical to the current state. Select all / Deselect all and "Restore this state" controls manage the version list.
- Versions are captured by the user; restoring rolls the workspace back to a saved version.
- AI: read-only — it can describe what changed between versions but cannot capture or restore a version (UI actions).

## Activity log

<!-- views: activity -->

- A chronological feed of project activity (task, RAID, Jira sync, bulk, document and general events), filterable by type; timestamps render in the active display timezone.
- The log belongs to the PROJECT, not to the browser it was recorded in: it travels with the project across every storage backend and is visible to whoever opens it. It is deliberately never exported — an entry's diff carries the old and new values, which is internal audit detail rather than something to put in a client-facing document.
- Every entry records WHO made the change: you (the name set in Settings), the assistant, or an integration such as a Jira or Outlook sync.
- A read-only audit trail; entries are written by the app as records change. Update events record a per-field diff (which fields changed, before → after) shown beneath the entry. An entry of an unfamiliar type is shown generically rather than breaking the view.
- Activity recorded before the log moved into the project is not carried forward.
- AI: I can SEARCH this log when the history-search tool is enabled in Settings → AI Assistant, and I am given a short recap of the last seven days. I never write log entries. The searchable window is capped, so "I found nothing" means nothing within what I can see.
