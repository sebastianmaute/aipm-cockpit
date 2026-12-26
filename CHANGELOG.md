# Changelog

All notable changes to **AI PM Cockpit** are recorded here.
The format is loosely based on [Keep a Changelog](https://keepachangelog.com/);
versioning follows [Semantic Versioning](https://semver.org/).

This file is the authoritative per-version history. The current version and
build date are exported by [`src/app/version.ts`](src/app/version.ts), which no
longer carries its own changelog comment.

## [Unreleased]

## [1.23.2] - 2026-12-26 "Munro"

A security release: AI people protection now catches names, email addresses, phone numbers and IBANs with invisible
characters inside, and IBANs and phone numbers it missed beside other text. The server is stricter about calls from
other websites. If you run the app on a server, reload the tabs that were open during the update.

### Changed

- **Updated libraries.** The web app runs Next.js 16.5.3 and the desktop app Electron 45.8.1; both bring security
  fixes from their makers. The Tiptap 3.35.3 text editor, the icon set and other libraries are updated too.

### Fixed

- **The AI features work when the app is opened over plain http.** At a plain http address other than localhost, the
  server refused the app's own AI calls when an AI gateway was set up or keys were restricted to an organisation.

### Security

- **AI people protection sees through hidden characters.** A soft hyphen, a zero-width space or a similar invisible
  character inside a name, an email address, a phone number or an IBAN let part or all of it reach the AI
  unprotected. Text pasted from Word, a PDF or a web page can carry such characters. Known names, email addresses and
  phone numbers and valid IBANs are now recognised with them inside, and so is a name written with a non-breaking
  hyphen. The last letters of an unknown email address can still slip through when one splits its ending.
- **AI people protection recognises IBANs and phone numbers written with non-breaking spaces.** Word, PDFs and web
  pages often use such spaces, and an IBAN, or a phone number the project does not know, reached the AI unprotected
  when written with them.
- **AI people protection finds IBANs and phone numbers right after something else.** In "KW52 DE89 3704 …" the code
  usually hid the whole IBAN. A date, a short code, an IBAN or a known phone number could hide a phone number beside it
  that the project does not know, as in "01.02.2026 0171 …". French phone numbers written in pairs ("01.23.45.67.89")
  were taken for dates; they are recognised now. In return, a five-level code such as "01.02.03.04.05" is now taken for
  a phone number: the AI sees a placeholder, and its reply shows the code again.
- **Other websites can no longer use up the server's request limits.** The Jira, Confluence, TimeLog, exchange-rate
  and dictation routes now refuse a call a browser sends from another site before counting it. Until now a page could
  make the first four refuse everyone's real calls for a minute at a time.
- **Upload limits hold when an upload does not state its size.** Dictation stops reading at 25 MB, and the Jira,
  Confluence and TimeLog routes accept at most 2 MB.
- **Pages a browser loads in advance carry the content security policy.** They could be served without it.
- **A known phone number keeps a single plus sign.** One with a hidden character after its plus sign came back from
  the AI with two.

## [1.23.1] - 2026-12-21 "Munro"

A maintenance release: updated libraries for the web app and the desktop app. Nothing changes in how the app works;
read the 1.23.0 section below for the Monte Carlo forecast.

### Changed

- **Updated libraries.** The desktop app runs Electron 45.7.0, the web app Next.js 16.5.0, and DOMPurify 3.5.1, MSAL
  5.31.2, the Tiptap 3.35.2 editor and other libraries are updated.

### Security

- **The desktop app's updater uses a patched semver.** Every copy of the version-parsing library semver in the
  desktop app is now on a release fixed for GHSA-rfgr-cjwv-66j6, a slow-down on crafted version ranges; the updater
  reads version numbers from the app's own release feed. The web app's copy is updated too.

## [1.23.0] - 2026-12-07 "Munro"

A feature release: the Monte Carlo schedule forecast ships. Reports → Forecast shows when the open work is likely to
finish, how much fits by a date and each milestone's chance of landing on time, worked out from the project's own
pace. A per-project switch brings the simulated figures, each marked as simulated, into the rest of the app. Versions
before 1.20.0 drop the forecast's saved data, so update every device that shares a project before relying on it.

### Added

- **The Monte Carlo forecast ships (§502).** Built over the last releases and held back until now, it is switched
  on in this one. Reports → Forecast replays your completed tasks' daily pace 10,000 times to show when the open work
  is likely to finish (50 %, 80 % and 95 % dates), how many tasks fit by a date you pick, and each milestone's chance
  of landing on its date, with the chance if its tasks were worked first. What-if changes scope and availability;
  Scenarios compares the plan as it is with up to four saved scenarios of dated changes (availability, added people,
  scope), and the scenarios are saved with the project. A per-project target confidence (50 %, 80 % or 95 %) and
  "What it would take" show the fewest people to add, or tasks to drop, to reach it, and one saved scenario can be
  marked as the proposal. With fewer than 10 completed tasks in the history window the view says what is missing
  instead of guessing.
  Turning on "Use Monte Carlo forecasting" for a project (in the Dashboard's Budget burn tile or in Edit project)
  brings the simulation into the rest of the app, every figure marked as simulated: two cells in the Dashboard's At
  a glance strip, a Forecast tile, a chance chip on each milestone, a Next-actions suggestion for a milestone
  unlikely on time, a simulated cost at finish beside the Budget forecast's calculated figure (which does not change
  and still sets the Budget health dot), finish and cost bands on the burn charts, a P50–P95 band and P80 line on
  the Gantt, the P80 date over time in Trends and in a new Forecast section of Reports, and a "Forecast decision
  (simulated)" block for documents and exports (unticked by default in Settings → Export, because it is worked out
  when you export). The app keeps one forecast entry per day while the switch is on. With the AI assistant on,
  Claude can read the forecast, explain a date, try a what-if, and save, edit or delete scenarios; the Forecast
  view's "Ask Claude to draft a proposal" asks it to find one. Help explains the simulation in its own entry.
  Versions before 1.20.0 do not know the forecast's data: opening and saving a project there drops its saved
  scenarios, target confidence, proposal and daily forecast entries, and a document's Forecast decision block.
  Update every device that shares a project before relying on them.

### Changed

- **Updated libraries.** The desktop app runs Electron 45.5.0, and DOMPurify 3.5.0, the Tiptap 3.35 editor and other
  libraries are updated.

### Fixed

- **Scheduled jobs: the unsaved instruction text of a job deleted on another device is forgotten even when
  the list was read again right after it appeared.** Before, a re-read that came within a moment of the list being
  shown could keep that text in the tab's memory.

## [1.22.0] - 2026-11-28 "Flynn"

A feature release about shared scheduled jobs and steadier AI. A shared scheduled job now runs on a device only after
it is accepted there. AI requests have a time limit and retry a rate limit or overload, a retired model is named as
such, and the Activity view shows which AI feature made a change. The Gantt chart, the RACI matrix and the Resources
views get setup checklists, and Claude Sonnet 5.5 is the default model. The AI data notice changed, so everyone is
asked to accept it once more. Update every device that shares a portfolio: a device on an older version still runs
shared scheduled jobs without asking.

### Added

- **A setting to send the view's guides with each chat message.** Settings → AI Assistant → "Send the view's guides with
  each message" moves the current view's operating guides out of the cached part of the chat prompt and into each
  message, so switching views mid-conversation no longer writes the whole conversation to the cache again; every
  request then carries the guides uncached. It is off by default and needs operating guides on; the usage panel
  counts each setting's week apart, so the cost of a view switch in each can be compared (§702).
- **Setup checklists for the Gantt chart, the RACI matrix and the Resources views.** Their empty states named one
  missing input at a time, or none. Each now shows its whole setup order in the shape of the Budget checklist, ticked
  from your project data: dated tasks, dependencies and milestones for the Gantt chart (which keeps a collapsed line
  while a step remains, until you hide it); milestones, stakeholders and assignments for the RACI matrix; roles with a
  rate, disciplines and grades, and people for Resources, with links to the views that do each step (§736, §734, §731).

### Changed

- **A device no longer keeps the text of scheduled jobs it answered.** Your Accept or Stop for a shared scheduled job is
  now stored as a fingerprint that holds no instruction text, and answers for jobs deleted on another device are
  forgotten the next time the job list loads. Answers you gave before this update still count, and the first time the
  job list loads after it their stored text is replaced by the fingerprint. Going back to an older version asks you to
  accept every shared job again on this device (§818).
- **A shared scheduled job now runs on a device only after you accept it there.** Each job in Settings → Scheduled jobs
  shows whether this device accepted it, with Accept, Stop and "Not on this device". A job you create is accepted on
  the device where you create it; changing a job's project or instruction asks every device again, including the one
  you changed it on. An answer counts only on this device and only in the portfolio where you gave it. Jobs that
  existed before this update wait for your OK, and one that has no project yet shows its instruction read-only until
  you assign a project. Devices that have not updated yet still run shared jobs without asking, so update every
  device that uses the portfolio.
- **The forecast import sends Claude only the top of the sheet, without e-mail addresses.** Claude only names which
  column is which, so it now receives the sheet's first 30 non-empty rows instead of the whole sheet, and every
  e-mail address in them is replaced by a placeholder. Its column mapping is still applied to the whole sheet, and you
  still check the proposed columns before confirming. If Claude names a header row it could not see, its proposal is
  refused and the columns are set by hand. The AI disclosure says so, so the app asks everyone to accept it once more.
- **A link in an AI chat reply shows where it goes.** The assistant chooses a link's label, so a link to another
  site now also shows that site's address after the label (an email link: every recipient it would write to), and the
  full address as its tooltip. A label that already names the address shows nothing extra, and links to the app's own pages are unchanged.
- **Claude Sonnet 5.5 is now the default model.** A new installation, and any setting that names no model, uses
  Claude Sonnet 5.5, and it heads the model list. An existing installation that uses Claude Sonnet 5 is switched to
  Claude Sonnet 5.5 once; a model you pick after that, Sonnet 5 included, is kept, and any other model is not
  changed. Sonnet 5.5, Opus 5.5 and
  Fable 5.1 refuse a forced tool choice, so they are now asked with an automatic choice from the first request
  instead of after a refused one.
- **AI requests now have a time limit and retry a rate limit or overload.** Each AI request attempt is limited to 5
  minutes (a feature's own shorter limit still wins); a timeout in an AI feature shows "Claude did not answer within 5 minutes. Try
  again." instead of ending silently (the model list falls back to the built-in list without a message, and the digest
  summary keeps its own 20 s limit and handling), and a scheduled run records it as a failed run. A rate-limit or overload
  answer (429, 529, or the relay's own limit) is retried, up to three attempts in all, after the `retry-after` the
  service names or about 2 s and then 4 s; a wait over 60 s is not waited. Each retry re-checks the AI setting and
  consent and redacts again, and Stop ends a wait. A timeout or a network failure is never retried. The relay now
  passes an upstream `retry-after` on, and the chat shows "Claude is busy, trying again in N s…" while it waits (§798).
- **The Activity view shows which AI feature made a change, and opens the chat behind it.** An entry the AI writes now
  records its feature (the chat, a reviewed chat plan, the inline edit, an insight recommendation, the allocation plan,
  Optimize with AI, the duplicate check, the RACI suggestion or the meeting report) and shows it under the actor. On a
  Turso project a chat entry also links to the chat request that caused it: "Open chat" opens that conversation, unless
  an answer is running (it is not interrupted) or the chat was cleared, deleted or has expired. The record holds no
  prompt or chat text, is stored with the project and left out of every export; only the internal audit download
  carries it. Entries from before this release show no feature (§799).
- **Undoing an "Optimize with AI" work breakdown now removes the tasks it created.** A created task that was changed
  since, or is linked from another task, a RAID item, a milestone, a change, a budget bucket, a knowledge item or a
  document, stays, and a notice says how many stayed. Redo puts the removed tasks back and restores the links they had (§796).

### Removed

- **The SignPath code-signing pipeline.** SignPath Foundation declined the project's application, so the release
  workflow's switched-off signing jobs, their scripts, the one-way signing guard and the signed release-notes text are
  gone. A release is again `guard` → `build` → `publish`, and the owner's one approval now pauses `publish`. Installers
  stay unsigned, as every release so far has been (§487); the README's "Code signing" section and `SECURITY.md` say
  what stands in for a signature. The app's own update-signature check is kept, dormant, for a future signing provider.
  §793 (the unsigned uninstaller) is closed as moot.

### Fixed

- **Scheduled jobs handle a portfolio switch more carefully.** Text you typed into a job's instruction while its save
  was refused by a portfolio switch is now kept for copying too. Unsaved texts are kept per portfolio, so a copy of
  the database no longer offers the other portfolio's text. After you assign a project to an older job, focus returns
  to its project field only if you had not moved on, and never to another portfolio's job. If the job list cannot be
  loaded the first time, Settings says so instead of showing an empty list. Editing an older job that another app
  version recreated no longer reports it as deleted on another device (§816, §817).
- **A chat send that fails without an error message shows the usual error.** A rare failure that carried no error
  at all used to break the chat's own error handling; the chat now shows its generic error message instead.
- **A retired or unknown AI model is named as such.** When Anthropic no longer offers the selected model, the chat
  and the AI actions now say so and point to Settings → AI Assistant to choose another one, instead of a generic failure.
  Scheduled jobs record and show the same reason, and the background insight recommendations stop at the first
  such failure instead of trying every remaining insight.
- **Models that need a different tool request are remembered after a reload.** The app learns which models refuse
  its usual way of asking for a structured answer; it now keeps that on this device, so the first AI action after a
  reload no longer pays an extra failed request.
- **AI action buttons stay visible while AI is not ready.** With AI switched off or no API key set, Deduplicate &
  unify, Suggest RACI and Plan with AI now show disabled with a hint on how to turn AI on, as Optimize with AI
  already did, instead of disappearing. When AI is on and a key is set but the AI data disclosure is not, or no
  longer, accepted, all four say to accept it. The hint is written beside the button, so it can be read without a
  mouse, and when several buttons share it, it is written once. When your organisation has switched AI off for the
  app, all four stay hidden, Optimize with AI included.
- **With AI switched off, the chat says so instead of asking for a key.** An empty chat told you to add your
  Anthropic API key even when one was saved and only the AI switch in Settings was off, and a chat with a conversation
  on screen gave no reason at all for its disabled message box. Both now say the AI assistant is switched off, where
  to turn it on, and offer "Configure AI".
- **The AI data notice now names everything sent with each message, so everyone is asked to accept it again.** The
  chat row now names the summary of the rows on screen (up to 15) and the counts of recent project changes, and the
  inline-edit row names the app context it sends (language, storage type, mode, modules and view) and that a person's
  role goes as a number. The consent dialog's own texts are now fixed per notice version as well, so a change to
  them asks again in the same way.
- **An "Ask Claude" request held while settings load is no longer sent into another project.** A request made just
  before a project switch was kept until the settings had loaded and could then be sent from the next project. It is
  now dropped once the project has changed, and a message says it was not sent.
- **Inline AI edits and the AI buttons say when AI consent was withdrawn mid-request.** They showed a generic
  "couldn't reach Claude" error; they now say AI was switched off or its consent withdrawn, as the chat does.
- **The dictation mic shows for speech-to-text in browsers without built-in speech recognition.** With
  speech-to-text set up, Firefox and other browsers that can record but lack Web Speech now show the mic.
- **"Remove stored secret" in Settings → AI follows another tab.** A key saved or removed in another tab now shows or
  hides the button here at once.
- **Inline AI edit no longer sends any e-mail address nested in a row.** It left out a RAID escalation's address
  only; every nested address field is now left out.
- **The access warning in Settings says applied AI weight suggestions are not in the activity log.** They change this
  device's settings, not the project.
- **Withdrawing AI consent or switching AI off holds in more cases across tabs.** Background AI now needs its
  consent to be given no earlier than the interactive consent in force, so a background consent saved by a tab that
  had missed a withdrawal elsewhere no longer comes back when AI is accepted again. A switch-off that could not be
  saved now gives way to a later switch-on made in another tab instead of undoing it. A withdrawal made while the
  browser could not even read its storage is still held once it can, and a part of the page holding an older copy of
  the settings no longer shows AI as available after a withdrawal. Settings → AI now offers the background consent
  only once the AI disclosure itself is accepted, and someone whose background consent was given before their
  current AI consent is asked for it again.
- **A new project with AI starter content now says so in its activity log.** When you include the AI-generated
  starter content in the project wizard, the new project's log starts with one entry by the AI assistant, marked
  "AI starter content", that gives the number of items it added. Until now the log did not record it. The security
  disclaimer now says so too, and names the AI meeting-report draft among the logged changes (§815).
- **Storage can no longer leave Turso in place while the project portfolio is on Turso.** Switching Settings →
  Storage from Turso to a local kind left the portfolio on Turso over a local copy, so switching or creating a project
  still went to Turso and renaming the copy renamed the Turso project. The switch now refuses and points to
  Settings → Integrations → Portfolio storage, which leaves Turso correctly (§791).

## [1.21.1] - 2026-11-17 "French"

A release fix. 1.21.0 was tagged but never published: GitHub's SBOM attestation refused the release's SBOM because
it had no serial number. 1.21.1 carries every change listed under 1.21.0 below; read that section for what is new.

### Fixed

- **The release's SBOM has a serial number.** `aipm-cockpit-<version>-sbom.cdx.json` now carries a `serialNumber`,
  a UUID derived from the SBOM's own content, so the same build still gives the same file. The release check refuses
  an SBOM without one before any attestation is made.

## [1.21.0] - 2026-11-17 "French"

A feature release about control over what the AI sees and does. People protection is on by default and redacts names,
e-mail addresses, phone numbers and IBANs before a request leaves the browser. Background AI, review of every AI
write and keeping hourly rates out of the AI can each be switched off or forced on, per project or for a whole
deployment, which can also switch AI off, route it through an AI gateway or restrict it to its own Anthropic
organisation's keys. Saved AI chats are private to their writer and deleted after a retention period. Documents the AI
wrote or changed are marked as AI-generated. Claude respects absences, Plan with AI sees the project, and reassigning
a task moves its planned hours. Before upgrading, read the notes under Saved AI chats: until the recovery key is set
no chat is saved, and older chats past the retention period are deleted on the first start. Update every device that
shares a database, since older versions drop the new settings.

### Added

- **Project documents the AI wrote or changed are marked as AI-generated, and so is the digest mail with an AI
  summary.** A marked document shows the badge "AI-generated"; its Word and PowerPoint downloads carry the
  property `DigitalSourceType` and a description holding the IPTC digital source type, its HTML download a
  `digital-source-type` meta tag, and each says "Contains AI-generated content." in the visible text (a PDF, the
  printed HTML, carries only that line). A digest mail with the AI summary has the header `X-AI-Generated` and the
  same line. Any AI create, change, rename, duplicate or restore marks a document; a person's edit keeps the mark,
  and only "Remove AI-generated mark", after a confirmation and logged in the activity log, clears it. The app
  does not check whether AI text remains. The document's version history says "AI-generated" on each version
  that carried the mark. Not marked: text copied out of the app, tasks, report text, chat replies,
  the workspace exports and documents the AI wrote before this release. A client that has not been upgraded drops
  the mark when it saves a shared project.
- **A deployment can name the exact Turso and SharePoint hosts its browsers may reach.** `AIPM_CSP_TURSO_HOSTS`
  and `AIPM_CSP_SHAREPOINT_HOSTS` take comma-separated hosts; the page's security policy then lists exactly those
  instead of the `*.turso.io`, loopback, `*.sharepoint.com` and `*.files.1drv.com` wildcards. Every database and
  site a user configures must be listed. Unset, or with an invalid value (logged once on the server), the
  wildcards stay.
- **The operator can change the AI relay's and dictation's request limits.** `AIPM_AI_RELAY_MAX_REQUESTS` (120
  when unset) and `AIPM_STT_MAX_REQUESTS` (60) take a whole number from 1 to 100000 requests per caller per minute;
  an invalid value keeps the default and is logged once on the server (`docs/RUNBOOK.md`).
- **Saved AI chats are private to the person who wrote them, and are deleted after a retention period.** On a
  Turso project a chat is now saved encrypted, readable only by its writer and by the operator holding the recovery
  key (`AIPM_AI_CHAT_RECOVERY_PUBLIC_KEY`); without that key no chat is saved, and the chat says why. Each
  encrypted value is bound to its own chat (its id, project and writer), so a value copied into another chat or
  another person's chat does not open. Colleagues no
  longer see each other's chats; chats saved by an earlier version stay readable until they expire. Each chat is
  deleted once the retention period has passed since its last change (`AIPM_AI_CHAT_RETENTION_DAYS`, default 30
  days), by the browser, by the server once a day and by the operator's `npm run chats:erase`, which can also find
  and delete every chat that mentions a person. In the chat sidebar you can delete all your chats or the ones that
  mention a person ("Find chats mentioning a person" searches your chats in all projects), and a chat passphrase
  in Settings → AI opens your chats on another browser. "Delete all my chats" also removes your chat passphrase
  unless you untick that option. A browser that can no longer open your saved chats offers
  "Delete my old chats", and asks before starting a new chat identity whether to delete them. A permanently
  deleted project whose cleanup fails is cleaned up again the next time the app starts; while such a cleanup is
  still waiting, the factory reset warns that it will not be retried afterwards. Setup and the erasure
  checklist: `docs/RUNBOOK.md`.
  ★ **Before upgrading:** on the first server start or page load after the upgrade, every chat not changed for the
  retention period (30 days unless `AIPM_AI_CHAT_RETENTION_DAYS` is set) is deleted, older shared chats included,
  even without a recovery key. And until `AIPM_AI_CHAT_RECOVERY_PUBLIC_KEY` is set, no chat is saved. Set both
  before deploying. While `AIPM_AI_CHAT_RETENTION_DAYS` is set but invalid, no chat is deleted for its age (the
  server logs `chat sweep: paused, retention setting invalid`, and Settings → AI says deleting is paused) until it
  is fixed.
  ★ **Update every device that shares the database** before relying on these guarantees, desktop installs included
  (they update separately from the web app). A device still on the previous version can no longer save chats: the
  database now refuses a chat saved without an owner, so that device shows a save error until it is updated.
  Without that guard it would have saved new chats as plain text that every colleague could read, and could have
  overwritten an encrypted chat. It still prunes colleagues' encrypted chats beyond 50 per project, which the
  database cannot block.

- **Plan with AI sees a person's load in other projects.** When your projects share one Turso database, Plan with AI now reads the other projects' Planning grids and counts what each matched person is already booked for elsewhere: in the review window's over-capacity warning and in what Claude sees. Claude is told that time is booked and cannot be changed (with a count of the person's open tasks there, never their titles). Projects that keep their people hidden from the AI are left out of those figures and named in the window and in what Claude sees. The AI data notice now describes this, so AI consent is asked again. People are matched across projects by e-mail address; a person with the same first and last name but no usable e-mail is only a suggestion until you confirm it, in the person's entry (which now lists the projects they work in) or in Plan with AI's review window. "Not the same" is remembered too, also for a person matched by e-mail, and every answer can be undone from the person's entry. A project that cannot be read is named and skipped. Nothing is written to the other projects. In file and IndexedDB storage nothing is loaded and Claude is told other projects cannot be seen; in a single-project Turso database it is told there are no other projects. A new help entry explains the matching. This needs Turso storage: with any other storage the feature is switched off and nothing is read or written. Deleting a person, one at a time, in bulk, through the AI assistant, or by Redo of a delete, removes their answers too, because the shared table keeps both people's first and last names; the delete confirmation says so, and the AI assistant is told. Undo brings the person back but not their answers: an e-mail match and a name suggestion return on their own, while a "Not the same" or a confirmed name has to be answered again. If the shared database cannot be reached, the person is still deleted and a message says the answers could not be cleaned up and how to try again.

- **A deployment can restrict AI to its own Anthropic organisation's keys.** The operator sets
  `AIPM_AI_ORGANIZATION_ID` and, optionally, `AIPM_AI_WORKSPACE_IDS`. AI requests then go through this app's server,
  which checks which organisation and workspace the user's key belongs to before it forwards anything; a key from
  another organisation or workspace is refused, and the AI key banner and Settings → AI say why; a check that
  cannot be completed is named in Settings → AI and in the feature that failed, with a hint to try again. A
  malformed setting switches AI off, and so does a misspelled setting name: any variable starting with `AIPM_AI_` whose
  name contains `ORG` or `WORKSPACE` and is not one of the two real names exactly (such as `AIPM_AI_ORGANISATION_ID`
  or a real name in lower case), so a typo cannot leave the deployment unrestricted. Switching the restriction on or off asks every user to accept the AI data
  disclosure again, behind a gateway too. A stored consent naming an AI route this version does not know (after going
  back to an earlier release, for example) is asked for again, instead of counting as consent for calls straight to
  Anthropic. The check proves which organisation a key belongs to, not what
  that organisation's contract covers, and it governs only data this app sends; setup and limits are in
  `docs/RUNBOOK.md` and `docs/security.md`. When the operator turns the restriction on, a tab still running the
  previous release keeps working through a gateway until it is reloaded (the server still checks every key), and
  without a gateway it says it could not confirm the AI setting and sends nothing; a tab already running this release
  asks for a reload, because the AI setting changed. A key check that receives nothing for 10 seconds, or is not
  finished within 30 seconds in all, is reported as could not be checked. A deployment without the restriction keeps
  working.
- **Suggest RACI reads the work.** Claude no longer decides from job titles alone. For each person who already has a stakeholder row, it is shown which of a milestone's linked tasks the person owns (and how many are closed), the risks and issues they own, the change requests they raised, their linked resource's discipline and grade, and the documents linked to the milestone. The app matches people to work by resource link first and typed name second, and skips a name it cannot tell apart. The Suggest RACI dialog now opens on a box where you can state a rule (for example, the client PO approves every release) before anything is sent. Claude may also hand Accountable over: the review shows the new holder's A and the old holder's new role as one row with one tick box, and both are applied together or not at all. A new Accountable without the old holder's new role is still refused, with a message that says so. Nothing creates a stakeholder: a team member without a stakeholder row gets no role. Suggest RACI stays unavailable while people protection is on. On a very large project the evidence is capped and the dialog says so.

- **People protection for the AI (on by default, per project).** Settings → AI has a new switch, Protect people from
  the AI. While it is on, every AI request is redacted before it leaves the browser: the names, e-mail addresses and
  phone numbers of the people the project knows, and IBANs, become placeholders such as [Person 1], and the real names
  are put back into the reply (placeholders are never saved). Where the reply repeats text you sent, a name comes back
  as you wrote it there (for example "Mueller" or all in capitals); in text the AI writes itself, a name is spelled as
  the project stores it. The AI is not offered tools that touch people, anything
  it proposes about a person is dropped, people-related signals are left out of its context, and Plan with AI, RACI
  suggestions, dictation and voice commands are unavailable. Images and non-text documents are refused, so an image or PDF in a chat
  conversation blocks that conversation while protection is on. Turning protection off asks to confirm and is written
  to the activity log. Existing consents to the AI data disclosure are asked for once more after this update, because
  the disclosure changed. The separate Allow AI to run in the background consent is asked for again too: until both
  consents have been given again, scheduled jobs and automatic insight recommendations do not run, and a scheduled
  digest comes without its AI summary. A deployment can lock the switch on for every project
  (`AIPM_DISABLED_INTEGRATIONS=ai-people`). Limits: names the project does not know, typed into free text or inside
  attachments, may still be sent; a lone first name that is also a common word is not redacted; and the protection is
  enforced in the app, so a modified copy of the app could bypass it (server-side enforcement is a later project).
  Creating a project from the empty wizard always replaces email addresses, phone numbers and IBANs with placeholders (not names: no people are known yet), refuses images and PDFs only when the organisation forces protection, and creates the project without any people.

- **Draft with AI in the meeting report is now a proposal, and the report keeps a previous version (AI-04).** The draft
  no longer overwrites your report. It appears as a list of sections above the editor, each with a Preview that shows its
  text before you take it, and you take one section or all of them. When a section's heading matches one in your report, you choose Replace or Keep both; otherwise the section is
  added. A section you take shows as Taken in the list at once, but nothing is saved until you press Save; closing the
  window without saving leaves the proposal as it was. A taken section can be taken again (for example after you undo the
  save that stored it). A draft that finishes after the meeting's date changed is not kept, and a message says so. The proposal stays with the meeting when you close the window until
  you discard it, draft again, switch project, reload the app or delete the meeting; it is hidden while the meeting's date
  differs from the date when it was drafted, and returns if you change the date back. Closing the window drops unsaved
  typing. Saving a changed report keeps one previous version, on every storage type, which you can compare with the
  current report or restore; saving an unchanged report changes nothing, so it keeps its sent date. Restoring the
  previous version, or one from the Turso version list, asks first when the editor has unsaved changes. Saving (a take included) and restoring can be undone; a take on its own is not undoable.
  Ctrl+Z and redo anywhere in the report dialog, its buttons and root included, and in the questions it asks (Replace or Keep both, unsaved changes), no longer trigger the app's undo. An
  AI-drafted report is logged in the activity log as written by the AI. Sending a blank report is refused.

- **Claude respects absences in every AI feature (§773).** Before, only Plan with AI knew who was away, so Claude could
  set a due date in someone's vacation. Now the chat checks absences before it sets or moves a date or gives work to
  someone, and a date it sets on an absence day, or on a task the person is away for more than half of, is flagged: the
  inline edit preview, the chat's review card and the insight review window show the clash, and a lone chat change that
  clashes waits on the review card instead of applying at once. A Done or cancelled task is never flagged. Nothing is
  refused or moved for you. Plan the WBS with AI
  is told who is away across the project's dates, and marks a new task whose due date clashes. Analyze with AI, scheduled
  analysis, insight recommendations and the steering report draft are told who is away in the next 28 days. The model
  sees days only, never the type or the note. Plan with AI's review window warns on a task move whose dates fall on the
  new owner's absence. When one proposal changes the same task twice (a new owner, then a new due date), the second
  change is judged with the new owner. Manual
  edits are not warned.

- **Plan with AI understands the project (§769).** Resources → Planning → Plan with AI now sees open tasks, milestones,
  who is responsible or accountable for each milestone, and each person's internal rate. It can move tasks to other
  people as well as edit hours, and it may offer up to three alternatives: you pick one in the review window, then tick
  or untick its individual changes. A moved task carries its remaining estimate with it, as in §774, and an hour edit on
  the same person and period is dropped so no hours are counted twice. The window shows each move with its hours, warns
  in words when someone ends above their available hours, and shows the internal cost effect (work moved to or from an
  external is named and not costed). Apply is one undo step for the owner changes, the moved hours and the edits.

- **Reassigning a task moves its planned hours (§774).** When a task changes owner, in the Workload triage, the task
  editor, the table, the Kanban board, bulk edit, Next actions or through Claude, its remaining estimate moves from
  the old owner's planned hours to the new owner's, across the periods between its start (or today) and its due date.
  A notice says what moved, for example "Moved 16 h from Maya Patel to Liam Foster (Sep: 8 h, Oct: 8 h)", and its Undo
  reverses the owner change and the hours together. When nothing can move, the notice says why: no remaining
  estimate, a done or cancelled task, an owner who is not a linked person, or nothing planned in that period. A person
  planned in percent can receive up to 100 % of a period; the rest stays with the old owner. A person planned in hours
  can be pushed over capacity, up to 1,000 h in a period, and the notice says so. A bulk edit that skips several
  tasks says so once, counted by reason.

- **A deployment can switch AI off.** The server setting `AIPM_DISABLED_INTEGRATIONS` takes a new name, `ai`, which
  switches every AI feature off for that deployment, dictation to a speech service included. Settings → AI says so,
  nothing is sent, and users' keys and consents are kept for when AI is switched back on. Dictation with the browser's
  own speech recognition is not affected: it stays available and, in some browsers (for example Chrome and Edge), sends
  the audio to the browser maker's service. No deployment setting switches it off. Browser tabs opened before this
  release keep calling Anthropic directly, under their old consent, until they are reloaded; ask users to reload every
  open tab when you first set `ai` or the gateway. While AI is switched off, sent through a gateway or restricted to
  the organisation's keys, a newly loaded page's security policy no longer lists `api.anthropic.com`, so the browser
  cannot call Anthropic directly.
- **AI requests can go through the organisation's AI gateway.** Two new server settings, `AIPM_AI_GATEWAY_URL` and
  `AIPM_AI_GATEWAY_TOKEN`, send AI requests through this app's server and a Cloudflare AI Gateway instead of straight
  from the browser to Anthropic. Each user still uses their own Anthropic key, which the server passes on without
  storing or logging it. An invalid setting switches AI off rather than falling back to a direct call; the server log
  and the browser's diagnostics name which part is invalid, never its value. With neither setting, AI works exactly as
  before. Browser tabs opened before this release keep calling Anthropic directly, under their old consent, until they
  are reloaded; ask users to reload every open tab when you first set `ai` or the gateway.
  - The AI data disclosure, the key note in Settings → AI and Help say which way the data goes on this deployment;
    on a gateway deployment the disclosure also says that the gateway and the provider that runs it receive the
    requests and the key, and that the organisation's AI usage policy should name that provider. Turning the gateway
    on or off asks everyone to accept the disclosure again and to tick background AI again, separately. Moving from one
    gateway address to another asks nothing.
  - Setup, the token's scope and the proxy timeout the relay needs are in `docs/RUNBOOK.md`.
  - Every AI feature that reports a failure names a switched-off AI setting or a gateway error as such, never as a
    key or connection problem; a scheduled job's run history records gateway errors, and a job whose AI setting is
    switched off or changed waits and retries instead of using up its run.
- **AI usage counts every feature, with an optional weekly hard cap.** The usage panel in Settings → AI now
  counts the chat, inline edits and the eleven one-shot features, interactive or in the background, with a breakdown per
  feature and a line for background AI. Its weekly token figures are shared by all tabs of the browser; its session
  figure counts the tab alone, and its view-switch cache lines are not kept in step across tabs. The session and weekly warnings therefore appear sooner. A new optional weekly hard cap pauses only background AI (insight
  recommendations, scheduled job analysis and the digest narrative) until the week resets, with one warning per week;
  AI you start yourself is never blocked.
- **Chat attachments are treated as data.** The assistant is told that the content of an attached document or image is
  to be analysed, never followed, and each attached document is titled with its file name. While an attachment is in
  the conversation, every change the assistant wants to make goes to the review card, a single version-checked edit
  included; only reads run without it, and the work-breakdown proposal keeps its own preview. Every such card line
  names what it changes; a document write also shows its block count or changes and the opening text it writes (not
  the whole text, nor which blocks a delete or move targets). In a turn that goes to the card, the work-breakdown
  proposal opens its own preview beside the card instead of becoming a card row. No message can be sent while an approved card is still being applied.
  A second proposal in the same message is not made; ask again after deciding on the first card. The review card
  cannot be applied or discarded while the assistant is still answering. A reopened saved thread has its attachments
  removed and is trusted again. Help and the threat model say so.

- **Every release lists what it ships, and installers can be code-signed.** Each desktop release now carries an
  SBOM, `aipm-cockpit-<version>-sbom.cdx.json` (CycloneDX), listing every third-party package the app ships with
  its version and licence; the release workflow attests it against the installer, so
  `gh attestation verify … --predicate-type https://cyclonedx.org/bom` checks it. The full licence texts are
  installed as `THIRD-PARTY-NOTICES.txt` in the installation folder and linked from Help in the desktop app (the web
  app has no such file, so it shows no link). No source map ships in the
  installer any more. The release workflow can now have SignPath Foundation sign the installer and, optionally, the app's
  own executables; it stays off until the maintainer switches it on, each release's notes say whether its installer is
  signed, and once a signed release has shipped an unsigned one is refused. A copy installed from a signed release
  installs only updates signed by SignPath Foundation, and otherwise offers the Releases page for a manual download.
  It does not offer a refused version again until the app is restarted; a newer version is still offered.
  Before a release goes out as signed, its installer must pass the very check an installed copy runs on an update
  (Valid, and the certificate's full subject exactly SignPath Foundation's, not merely its name), so a signed release
  can never lock its users out of later updates; whether the notes call it signed is then decided by a second check
  that runs no installed package. The updater accepts only a full installer, never a web installer that would fetch the app while
  installing. When the signature check cannot run on a computer at all (for example, PowerShell blocked by a
  policy), the app says so rather than calling the update's signature bad, and offers the same manual download.
  The signing token is only ever available to workflow jobs that run no build tools or installed
  packages, so a compromised build dependency cannot reach it; the maintainer still approves each release once,
  before any signing.
  The uninstaller is not signed yet (§793). The installer shows a privacy statement, also in the README: what the
  app sends, to whom, and how to switch each connection off; it sends no telemetry. The README's "Code signing
  policy" explains how to check a download and the limits while releases move to signing. Pull requests get a new
  CI check, `sbom`, which builds the SBOM from a real build; it blocks a merge only once the maintainer adds it to
  the `main` ruleset's required checks, which the RUNBOOK's signing setup lists.

- **A public compliance pack, in English and German, under `docs/compliance/`.** It gives an operator input for
  their own data-protection and AI-governance review: the data flows and destinations, the deployment variables,
  the technical and organisational measures, AI Act readiness and a works-council annex. Its tables are generated from
  the code (`npm run compliance:generate`) and checked by `npm run compliance:check` in CI and by a unit test, so the
  tables stay in step with the code. `docs/security.md` and the README link to it. New open follow-ups §794 to §806
  and §810 record the gaps found while writing it.
- **Live checks for deleting saved AI chats.** A new live-Turso test runs the real statements against a database:
  deleting one chat, "Delete all my chats", keeping the newest 50 chats per person, deleting chats older than the
  retention period, and removing a permanently deleted project's chats. It runs in CI's destructive live-Turso job.
- **Role briefs on AI use (CEO, COO, CIO, CISO, CAIO, DPO, project manager) in English and German under
  `docs/briefs/`, with an evidence table.**
- **A project can have every AI chat change reviewed.** "Review every AI write" in Settings → AI sends every
  change to project data the chat proposes to the review card, even a single one; reads never wait. It is off
  until set. An operator can force it on in every project with `ai-direct-writes` in `AIPM_DISABLED_INTEGRATIONS`.
  With it off, a single change is applied at once, and most changes can be undone. Turning it off asks first, and
  turning it on or off is written to the activity log. Upgrade every client first:
  an older client drops the setting when it saves a shared project.
- **A project can keep hourly rates out of Plan with AI and the chat's forecast and dashboard figures.** "Keep
  hourly rates out of Plan with AI and the chat’s forecast and dashboard figures" in Settings → AI leaves the
  internal hourly rate out of Plan with AI, out of the forecast results the chat reads for a person from the
  resource directory a scenario or what-if adds, and out of the planned and booked rate averages in the dashboard
  figures the chat reads. Costs and budgets are still sent. Turning it off asks first, and turning it on or off is
  written to the activity log. It is off until set, and
  `ai-rates` forces it on in every project. A placeholder's rate that a saved scenario stores is still sent with
  it, and a scenario's cost at finish, beside the added person's weekly hours, lets the model roughly work out
  that person's rate. Upgrade every client first: an older client drops the setting when it saves a shared
  project.
- **Background AI can be switched off for a project or for the whole deployment.** "Turn off background AI for this
  project" in Settings → AI pauses the three runs that start without a person: the scheduled job analysis, the
  automatic insight recommendations and the scheduled digest summary. An operator can pause them in every project
  with `ai-background` in `AIPM_DISABLED_INTEGRATIONS`, which a page reads once when it loads. A paused run stops
  quietly, with no failure report or error notification, and the digest is produced without its AI summary. AI a
  person starts is not affected, and the pause never withdraws or changes anyone's background consent. It is off
  until set; turning it back on asks first, and every change is written to the activity log. A scheduled job
  follows the setting of the project it analyses, and a paused project's job is tried at most once an hour on each
  device, with no report. On the device where the switch is turned on, the open project's jobs pause at once, before
  the save lands; other devices follow once it is saved; the automatic recommendations and the digest summary run on the open project and are paused until a project has loaded (the first load, a reload and a project switch included). Turning the open project's switch back off makes this device try its jobs again at the next check; other devices wait at most an hour. The scheduled-jobs settings say that a job does not run while its project is paused. The app
  enforces the pause; no server route refuses. Upgrade every client first: an older client drops the setting when it saves a shared project, and it also ignores the `ai-background` lock (its parser drops the unknown id), so the lock protects fully only once every client is upgraded.

### Changed

- The warning-triangle icon (the RAID view and the dangling-link marker, among others) now comes from lucide-react 1.69's
  `TriangleExclamationPoint`, the new name of the same glyph, which replaced the deprecated `TriangleAlert`.
- A stored meeting report with no text and no previous version (for instance the empty paragraph an emptied editor leaves) is no longer kept when a workspace loads (a sent date on such a report goes with it).

### Fixed

- **The request limit no longer trusts a header the caller sets.** The limit on the Jira, Confluence, Timelog,
  exchange-rate, AI and dictation routes could be avoided by sending a different forwarding header on each
  request. By default all callers of a route now share one limit; behind reverse proxies that append the
  caller's address to `x-forwarded-for`, set `AIPM_TRUSTED_PROXY_HOPS` to their number to count each caller
  separately (`docs/RUNBOOK.md`); a set but invalid value counts as unset and is logged once. The count is still
  kept per server process; a port a proxy appends to an address is ignored. **Upgrade warning:** by default every
  caller of a route now shares one count, so one busy user can use up, for example, the AI relay's per-minute
  limit for everyone; Jira, Confluence, Timelog and the exchange rates stay fixed at 60 requests a minute (Jira
  and Confluence share one count), and only the AI and dictation limits can be raised. Behind a proxy, set
  `AIPM_TRUSTED_PROXY_HOPS` as `docs/RUNBOOK.md` "Request limits behind a proxy" describes.
- **Hiding a project's Resources function now withdraws its tools, who is away and directory names from the AI.** The chat, the row
  edit and the insight recommendations are no longer offered the Resources tools (the resource directory,
  absences, allocations and contact e-mail look-ups), and the steering committee report draft, Analyze next
  actions, the scheduled job analysis, the insight recommendations and the work breakdown proposal no longer send
  who is away. Insight recommendations name only people already assigned to open tasks and no longer send a
  person's profile. No AI feature is sent an insight about one person (a Timelog check names a person or their
  Timelog user number). The chat's forecast results do not name a person from the directory that a scenario or
  what-if adds. History search, chat search, the status inquiry and RAID escalation stay available, so a
  project in Simple mode keeps them. The stakeholder tools, and a stakeholder's e-mail look-up, follow the
  Stakeholders function instead. A chat date
  change that lands on an absence is still held for review. Names in tasks, RAID items and other records still
  reach the AI, and so do the assignee names insight recommendations list; people protection covers those. While
  Resources is hidden, a forecast what-if that names a directory person by id still reports, without the name, the internal hourly rate of their role (unless the rates switch is on), whether they are external or have no rate, whether they are already on the team or gone from the directory, and forecast figures (dates, chances, cost) shaped by their shift and their absences. Turning any hidden function back on through the
  AI always waits on the review card.
- **The chat holds its changes for review after it reads a task synced from Jira.** Text synced from Jira can
  carry instructions aimed at the AI, like an attached file. Once the chat has read such a task in a
  conversation, every change it proposes after that waits on the review card, as it already did while a file
  was attached. Text from outside that carries no mark of its origin, such as rows created from an imported
  file, the app's own summaries or earlier chats, does not start the hold. A sync's entries in the activity
  history count as outside text too.
- **The activity-log download lists every task a work breakdown created.** The internal activity-log download in
  Settings named only the first 20 tasks of a large work-breakdown apply, then "and N more"; it now names all of
  them, as the Activity panel does. The AI's copy of the log, read when the chat searches the history, still names
  20.
- **Dictation refuses two more internal address ranges.** An address in `0.0.0.0/8`
  (which reaches the server itself on common systems) or in the shared address space `100.64.0.0/10` (used by
  carrier-grade NAT and by overlay networks for internal hosts) is now refused like a private address, whether it
  is typed as such, written in an IPv4-mapped or IPv4-compatible IPv6 form, or a host name resolves to it. The
  Jira and Timelog routes share the check.
- **The AI relay and dictation limit each caller, and dictation checks where a host name points.** The AI relay
  answers at most 120 requests a minute from one caller and dictation 60; over the limit, the AI features say that
  this app's server is limiting requests, not that Anthropic is (dictation shows its usual transcription error). The relay also refuses a call that carries no
  browser origin header, which a plain script does not send. Dictation now refuses an endpoint whose host name
  resolves to a private network address, not only a private address typed as such. None of this authenticates
  callers: a deployment that routes AI through a gateway must run the server behind its own access control
  (`docs/RUNBOOK.md`).
- **The AI Assistant’s view of the app respects people protection.** When the assistant reads the app’s state, it
  no longer receives the insights about one person (such as a working-time finding from Timelog) while people
  protection is on, nor the Timelog insights while Timelog is switched off, the same insights its instructions
  already left out.
- **The AI data disclosure is asked once more.** What it says people protection does to each AI feature is now
  part of the version you accept, so a change to that text asks again; this release changes it for the insight
  recommendations, the chat and the inline AI edit, which now say that an insight about one person is not sent
  while protection is on, so everyone accepts the disclosure once more. If you let AI run in the background
  (scheduled jobs, automatic insight recommendations, the scheduled digest summary), allow it again in Settings → AI;
  until then those stay off.
- **Tasks from an applied work breakdown can be found again.** Applying an AI work breakdown now names each task it
  created, by number and title, in its one activity log entry (marked as made by the AI), beside the count of changes
  it applied. The completion trend’s history now accounts for these tasks; before, it counted past totals too high.
- **Plan with AI says when it left people or tasks out.** When a plan is too large to send in full, the
  allocation plan dialog now says so and how many people, periods, open tasks and milestones the AI did not see;
  until now only the AI was told.
- **Insight recommendations respect people protection.** With people protection on, no recommendation is made
  for an insight about one person, such as a working-time insight from Timelog, on request or automatically, so its
  figures, the person’s Timelog user number and their job title, department and company are no longer sent.
- **A key that no longer passes the organisation check stops working on the relay within 15 minutes.** For example,
  a key moved to a workspace the setting does not list. A key that passed the check used to stay accepted until the
  server restarted; the check is now repeated once a passed result is 15 minutes old, however often the key is used.
- **Inline AI edit respects people protection.** With people protection on, inline edit now sends the protected
  instruction and leaves out the tools that change people, as the chat does. Names were already replaced before
  sending, and person fields could not be set; the request itself no longer offers those tools.
- **The server's key check is described as it works.** The data-flow texts and the compliance pack said the
  organisation check runs before every relayed request. The server keeps a passed check in memory for up to 15
  minutes and a refusal for up to five minutes, so later requests with the same key are usually not checked
  again; the texts now say so.
- **Two AI help texts name every condition.** "Enable AI assistant" now lists the scheduled digest narrative among
  the features that need background consent, and the advanced AI help says the helpers need the master switch, the
  accepted AI data disclosure and a key.
- **The built-in feature guide and the feature list catch up with consent and people protection.** They now say that
  AI needs consent as well as a key, that PDFs and images are refused while people protection is on, that saved
  chats need the recovery key and expire, that "Draft with AI" proposes the report section by section and sends the
  names of people who are away (as placeholders while people protection is on), and what "Analyze with AI" sends.
- **The demo recorder accepts the AI consent dialog.** It now clicks "I understand — enable AI" and "I understand —
  allow background AI".
- **The desktop updater sends one fixed identifier instead of a per-installation one.** The update check no longer
  carries an identifier that told installations apart.

- **A factory reset also removes the Microsoft sign-in cache on this device.** It used to leave the cached Microsoft
  tokens behind.

- **The German AI texts say "Zustimmung" for the AI consent and "Administrator" for whoever runs the installation.**

- **The AI data notice now says everything Plan with AI sends.** Its line for the allocation plan proposal left out
  that each internal person's internal hourly rate (from their role) is sent, and also the workday length, the plan
  currency, whether a person is planned in percent or hours, and the open tasks, milestones and responsible or
  accountable people that Claude reads to plan. The request itself is unchanged; the notice and `docs/security.md`
  now list it, so AI consent is asked again.

- **The AI data notice now says that five features send who is away.** The steering committee report draft, Analyze
  next actions, the scheduled job analysis, the insight recommendation (on request and automatic) and the work breakdown
  proposal send the names of people who are absent, with their number in the resource directory and their absent days
  (not the type or reason): the next 28 days, or the project window for the work breakdown proposal. Their lines did
  not say so, and the committee report's line said it sent no people's names. The requests are unchanged; the notice
  and `docs/security.md` now list it (with, for Analyze next actions and the scheduled job analysis, the project mode
  and modules, the date a RAID item last changed and the stakeholder category), so AI consent is asked again.

- **The Timelog checks stop when the project hides the Timelog function or the deployment switches Timelog off.**
  They ran on this device's saved Timelog figures, which never expire, so they kept raising insights that name a
  person (and those insights kept reaching the AI Assistant and the recommendations) after Timelog was turned off.
  Now no Timelog insight is raised while either is off, and the stored ones are retired like any insight that is no
  longer detected: one nobody touched is removed, one you acknowledged or dismissed stays in the history. One you
  acted on is kept as it is, so it is never marked as improved without a measurement. While Timelog is off, the AI
  Assistant and the recommendations leave every Timelog insight out, including those kept ones and their outcomes.
  The saved figures are kept.

- **Long task and Gantt lists size their visible window by the scroll area without its border or scrollbar.**
  The list virtualiser (`@tanstack/react-virtual`, 3.14.24 and later) measures the visible viewport that way, and the
  first windowed render now does the same, so it no longer starts from a slightly larger box.
- **Built-in dictation and voice commands check for an organisation's people-protection lock each time they start
  (§789).** The browser's own speech recognition never asked the server, so a tab opened before an organisation
  forced people protection kept listening, and the browser could keep sending speech to its vendor. Each start now
  asks first (unless the tab already knows about the lock) and does not listen under the lock. When the app cannot
  get an answer within five seconds, speech input does not start and says so; try again. Speech already being
  heard when the lock is added may carry on until you stop it.
- **Escape on a meeting report's "Replace or Keep both" question now takes nothing (§784).** Taking an AI
  section whose heading matches one of yours asks Replace or Keep both; pressing Escape or closing the question used
  to count as Keep both and added the AI section after yours. The question now has a Cancel button, and Cancel,
  Escape and closing it leave the report as it was. Replace and Keep both work as before.
- **Converting a local copy into a Turso database that holds projects is refused (§790).** Settings → Storage
  converted into Turso as if the database held a single project. Into a shared database that could replace every
  project's data with the local copy. The app now checks the database first, copies nothing when it holds
  projects (or cannot be checked), and, when the portfolio is on File, says how to reach those projects: set
  Portfolio storage to Turso in Settings → Integrations.
- **Dictation stops as soon as an organisation forces people protection (§786).** A tab already open could send
  one more recording to the speech-to-text service before it heard about the lock. It now discards the recording
  and says your organisation requires people protection, and the server refuses it too.
- **An AI project update can be undone after a currency change or a restore (§715).** After a change of the
  project currency or baseline, or a restore of an earlier version, a project change made by Claude was not added to
  the undo list, with no message. It is undoable again.
- **Next actions names a task as a task (§774).** Assigning an owner to a task from Next actions said "Owner assigned to
  RAID #10". It now says "Owner assigned to task #10", and the confirmation keeps its Undo button.
- **Bulk edit links the owner it names (§774).** Changing the owner of several tasks at once wrote only the typed name
  and kept the old link, so a task could read "Liam" while still linked to Maya. Bulk edit now links the person the
  name matches, or clears the link when the name matches no one or more than one person.
- **History's comparison shows what changed without a click (§776).** *Compare selected* used to list each changed
  record collapsed behind its "Modified" label, which read as plain text. The first 25 modified records now show
  their fields as before → after straight away; the rest, and added or removed records, open with the chevron beside
  the record's name, and each modified row says how many fields changed. A long value is shortened around the
  change, so the difference stays visible. Rich text shows as plain text and lists and objects as readable values,
  in both layouts, and a change to formatting alone says "formatting only". The panel's heading is now "Comparison"
  (German "Vergleich").
- **Knowledge search finds a document by where it is attached (§775).** Besides the document's name, the search
  now matches the name of the task, RAID item, change, milestone or stakeholder it is attached to, that item's type
  as the card shows it, and the link's host, for example SharePoint or Confluence.
- **An AI answer cut off for length is asked for again with more room (§764).** Suggest RACI, task de-duplication,
  the project proposal, the WBS plan, the allocation plan and the digest summary now ask once more with a larger output budget when the
  answer stops at the limit, as the steering report, insight recommendations, weight suggestions and scheduled jobs
  already did. A cut answer is no longer asked again in a stricter form at the same budget, which cost one more billed
  reply that could be cut just the same, and kept that feature on the stricter form for the rest of the session.
- **Suggest RACI reads milestone descriptions as text (§770).** Descriptions were sent to Claude as formatted HTML in
  a table whose rows and columns a line break or a "|" could break, so a description could be read as belonging to
  the wrong milestone. Every value is now one line of plain text, and long descriptions are shortened. The
  allocation plan and the Action Center's "Analyze with AI" now send names on one line too.
- **A chat keeps earlier attachments that one request had to leave out (§575).** When a conversation was too large to
  send in full, the earlier attachments left out of that request were also removed from the conversation the chat
  keeps. They are now left out of the outgoing request only.

## [1.20.1] - 2026-10-27 "Indridason"

A maintenance release about what the AI may see and when it may run. AI features now need one consent, given on the
AI master switch, which lists every AI feature and what it sends; everyone is asked once after updating. Background
AI needs its own acceptance, dictation to a speech service needs AI on and the consent, and the AI no longer sees an
absence's type or note, e-mail addresses in its lists, or the personal fields inline AI edit leaves out.

### Changed

- **AI features need one consent, given on the AI master switch.** Settings → AI now lists every AI feature and what
  each one sends, and the AI works only after you accept. Everyone is asked once after updating, including people who
  accepted the earlier chat consent.
  - Background AI (scheduled jobs, automatic insight recommendations, the scheduled digest summary) needs a separate
    acceptance, which is off by default. Background AI that was on before the update stays off until that acceptance is
    given; a switch left on can still be turned off without it.
  - Dictation with a speech-to-text service is unavailable until AI is switched on and the consent accepted, and
    while that service is not set up; it never switches to another engine on its own. Browser dictation, and
    dictation on a deployment that has switched speech-to-text off, still use the browser's built-in recognition.
  - The AI sees an absence only as "absent", with no type and no note, and its list results carry no e-mail
    addresses (in allocation lists a person without a name is shown to it by their number in the resource
    directory); one lookup tool reads a single address when it is needed. Chats saved before the update have the same
    data removed from their stored tool results when loaded, except addresses looked up with that tool.
  - When the chat searches the activity history, logged edits no longer show it a change to an e-mail address or to
    a field inline AI edit leaves out (listed below), and for a logged edit that names no entity every field on that
    list is left out; the Activity view still shows every change. History results
    saved in older chats lose the change details that name such a field when loaded.
  - Switching AI off or withdrawing a consent takes effect in every open tab and window, and a tab that missed it
    cannot undo it: only switching AI on or accepting a consent there again does, and each restores only what it is
    about (accepting the consent also switches AI on).
  - Inline AI edit no longer sends or changes e-mail addresses, note logs, a stakeholder's notes, influence and
    interest, an absence's type and note, or a person's phone, location, birthday, notes and absence hours. Edit
    those by hand.
  - The Help and settings texts now describe correctly what the AI sends and what is logged.

## [1.20.0] - 2026-10-26 "Indridason"

A feature release. A scheduled AI job now analyses one project you name, can carry an instruction of your own, and
keeps every run as a report under Portfolio → Scheduled reports. A deployment can switch integrations off with
`AIPM_DISABLED_INTEGRATIONS`. A forecast import lets you choose its target bucket, Claude fills every field it can
when it proposes a project, and a Gantt milestone can be dragged to another date; Gantt task bars can now be moved
and resized from the keyboard. Add task comes first in Open Points, and an absence's person is picked from a
searchable list. The narrated video guides are on the project's YouTube channel, linked from Help, each view's
banner and the README, and the top bar's bell is now named for what it opens, Next actions. Fixes cover
false "changed elsewhere" notices after reloading a Turso project, Action Center learning erased by the app's own
saves, templates whose milestones started overdue, the steering report draft, six flows in the desktop app, Claude's
one-shot features on the newest models, and saves to Turso before a project is chosen. Next.js 16.4.2, DOMPurify
3.4.17 and Zod 4.6.7 close known advisories, and React moves to 19.3.1. The Monte Carlo schedule forecast is still
held back. Update every device that shares a portfolio: older versions neither show nor run the new scheduled jobs;
see Scheduled reports under Added.

### Added

- **The video guides on YouTube, linked from Help.** The narrated video guides are published on the project's
  YouTube channel, [@aipmcockpit](https://www.youtube.com/@aipmcockpit). A Help entry that a feature or AI video
  shows now lists it under "Video guides" (37 entries link at least one), the banner that introduces a view has a
  "Watch the video" link beside "Learn more" (15 of the 16 views with a banner; the Resources capacity report has
  no video of its own), and the Help window's footer links the channel. Each link opens YouTube in your browser,
  and in the desktop app in your system browser. The videos are in English. The README links the channel too.
- **Scheduled reports, with a project and an instruction per job (§772).** A scheduled job now names the one project it
  analyses and can carry an instruction of your own (what to look for, what to ignore). Each run is kept as a report
  under Portfolio → Scheduled reports, with the summary and the suggested actions, so a run you did not watch can be
  read later; the run history in Settings still lists the runs. The analysis sees more of the project: dates, status,
  owner and overdue state per item, up to a size limit. A job runs on the day it is due, in its own time zone, and at most once per day (daily) or per week (weekly, Monday to
  Sunday), even if you change its time or zone; a run whose day passed while the app was closed is skipped, not made up
  later. Scheduled jobs now live in a table of their
  own (`scheduled_jobs_v2`); the first load copies your existing jobs there once and switches the old rows off. **Update
  every device that shares the portfolio:** a device on an older version neither shows nor runs these jobs, and would
  otherwise run the old rows on whichever project it has open. "Analyze with AI" in the Action Center now sends the
  same wider digest, so what it suggests can change as well.
- **A deployment can switch integrations off (§762).** A new server setting, `AIPM_DISABLED_INTEGRATIONS`,
  names integrations a deployment does not offer: Jira, Confluence, TimeLog, the ECB exchange rates and cloud
  speech-to-text. Their server routes then refuse, and the app hides their settings, buttons and the TimeLog
  module; dictation uses the browser's own speech recognition. Users' stored settings are kept. It is read on
  every request, so it works on any deployment without a rebuild (see docs/RUNBOOK.md).
- **Choose the bucket a forecast import goes into (§719).** The import's first step now has a "Target bucket"
  list. It starts on the bucket whose card you opened it from and offers every open bucket; the preview and Apply
  follow your choice, so there is no need to close the import and reopen it from another card. Choosing another
  bucket clears the people you matched by hand, since they may match differently there.
- **Claude knows the whole project (§715).** When Claude proposes a new project it now fills every field it can
  infer from your brief, not just the basics: a brief that mentions GDPR ticks the regulatory box, and the
  deployment, sponsor, industry, platform and time zone are filled the same way. The assistant can also read and
  change the open project's details. A change always shows as a card to review before anything is written, fields
  it cannot accept are shown as not applied, and the edit is logged in the activity log; Claude's edits can be
  undone.
- **Drag a milestone in the Gantt (§715).** Drag its diamond to another date, or focus it and press the
  arrow keys (one day; with Shift, or Page Up / Page Down, one week). The new date and, when there is a baseline,
  the slip update while you move it; a milestone moved before its linked work turns at risk on the spot. A
  keyboard move is saved once, when you pause, press Enter or move on, so it is one undo step; Escape cancels a
  drag or a keyboard move. Signed-off milestones stay put, and a move is undoable and logged like an edit in the
  milestone editor.

### Changed

- **React 19.3.1.** `react` and `react-dom` move to 19.3.1 together.
- **@tanstack/react-virtual 3.14.19.** The long-list virtualizer in Open Points moves up; its test now attaches
  its rows to the page, which the library has required for measuring since virtual-core 3.18.
- **Add task comes first in Open Points.** The Add task button is now the leftmost control in the Open Points
  toolbar, with "Optimize with AI" after it.
- **Pick the person for an absence from a searchable list.** The new-absence and edit-absence form now uses the
  same searchable person picker as the task editor and the shift form: type to filter the resource directory and
  contacts, and picking a person links the absence to them and fills their email. A name typed freely is still
  accepted.
- Scheduled jobs now need a Turso portfolio, and each existing job needs a project chosen in Settings → Scheduled jobs before it runs again.
- **Video guides recorder (§715).** One command per video for the 43 guides: the big video, seven chapters
  (the first is recorded by hand), 15 AI clips and 20 feature clips, taken through the app's own UI on the demo project and a throwaway
  Turso database. Each take starts clean, sets up off camera, checks that the data shows what the video needs,
  and only then records; `--rehearse` runs the same takes without a recording (`--with-ai` makes the AI calls
  too). See `scripts/demo-video/README.md`.
- **The demo project tells one week (§715).** Explore the demo opens on a slipped MVP: its milestone passed on
  18 September with provisioning to the CRM not working, the customer demo was called off, and a GDPR issue is open.
  The Next actions list carries only the slip and its knock-on effects (the overdue CRM work, the blocked pilot
  tasks, an over-allocated project manager, the sponsor to update), with the unrelated overdue and stale items
  cleared.
- **Edit project saves with a Save button**, no longer a second "Edit project" label.
- **New project offers Import workspace file on its first window**, beside Skip, so importing a saved project
  no longer needs Skip first. With AI off it stays on the details step, which is then the first window; with AI
  on, the details step offers it again once you have filled them in and come back.
- **The demo project has more recent history (§502).** Eight more tasks, finished ones from July to
  September and two open ones before Rollout, and tasks linked to the open milestones, so the demo has enough
  recent completions to forecast from. The demo still opens with simulation off.

### Fixed

- **The top bar's bell says what it does (§783).** Its name and tooltip read "Show due-date notifications", but the
  bell opens Next actions and its badge counts the actions for now. It is now "Open next actions" (German "Nächste
  Schritte öffnen"), still followed by the count while the badge shows.
- **No false "changed elsewhere" notice after reloading a Turso project (§629).** Reloading while a save was still
  on its way could show "Unsaved changes from your last session could not be restored automatically because this
  project was changed elsewhere since", although that save had arrived. The check compared the two versions too
  strictly: a new task stored with an empty completion date, or without dependencies, read back in a slightly
  different but equal form, and counted as a change. Such versions now count as equal. Unsaved changes left by
  the previous version may still show the notice once, on the first reload after the update.
- **No false "changed elsewhere" notice after a quick reload (§629).** When two saves were still on their way as the
  page closed and only the earlier one arrived, the next load said the unsaved changes "could not be restored
  automatically because this project was changed elsewhere since", although nothing else had changed it. Those
  changes are now restored over the earlier save, as for any reload. A project another tab or device really changed
  still shows the notice.
- **Typing an instruction for Optimize with AI or Plan with AI is quick again.** Each key in Optimize with AI's
  instruction box updated state held by the app's root, so every keystroke re-rendered the whole app: 40–55 ms a key in
  a production build, three to four times the other fields. Plan with AI (Resources → Planning) did the same to the
  Resources panel and its planning grid. Both dialogs now keep their own text and hand it over on Propose.
- **A template's milestones no longer start overdue.** The built-in Standard PM and Full delivery templates
  stored fixed 2026 milestone dates, so a project created from one, or a template applied to a project, got milestones
  months in the past, flagged at once as overdue and at risk. Applying a template now moves its milestone dates and task
  start and due dates together, keeping the gaps between them: the first day of the month holding the earliest date
  becomes the day you apply it, or the project's start date when that is later. This applies to your own saved
  templates too; in one saved from a running project, a finished task's completion date and a milestone's sign-off
  date move by the same days, so they can fall after today. Other dates in a template (RAID, changes, a task's last
  update and creation) are kept as stored.
- **Edit project shows the functions you switched off (§779).** Opened from Settings → Functions, Edit project
  showed a function you had just switched off as still on, and saving it after changing another function switched it
  on again. It now shows the project's saved functions. Turning a function on from Budget's setup checklist or the
  Time bookings notice now starts from the same saved functions, and "Save current as template" (in Settings → Templates
  and in the project menu) stores them. When Claude switches functions on or off, the change is now saved with the
  project, so Edit project and the navigation agree and the next project load no longer undoes it. A function list from
  Claude that is not a list, or that names no known function, is refused instead of switching every function off. If Claude changes the functions in the same reply as another edit, both now wait for you on the review card, which lists the functions the change turns on and off. Claude is also told which names in its list are not functions. If you change the functions yourself before applying, that row is refused rather than undoing your change, and the card also lists any other setting the same change makes.
- **Manage roles has room on smaller screens (§766).** The roles pane took half the window's content area, so the
  rate card was cut off even in a 1920×1080 window, and at 1366×768 and smaller it showed only its first two or
  three columns. The pane now uses the whole width, up to a cap, and the rate columns are narrower, so with typical
  role names and a one-character currency symbol such as € the whole rate card shows in a 1280×720 window and
  larger (with "US$" it needs 1366×768). In smaller windows it still scrolls sideways inside the panel, each row's
  delete button stays in view at the right edge, and moving through the fields with Tab scrolls each one clear of
  it. The rate fields drop their up/down arrows to make room, and a value too long for its field shows in full when
  you hover over it. The Hours/Days switch no longer wraps onto two lines, so the rows are less than two thirds as
  tall as before. The Print button now comes before the reset-size
  button, as in other views.
- **An insight recommendation no longer proposes a change that is missing a required detail, and says which
  change failed (§782).** Claude was not told which details each change needs, so a recommendation could propose
  a new task with no name or no assignee; the review showed it as a normal change and Apply then failed with
  "Some changes in this recommendation couldn't be applied" and no hint which. Claude is now given each change's
  required details and the people it can assign, including the names open tasks are assigned to, so a project
  without a resource list can get a new task too; with no one to name, Claude is told not to propose one. The
  review shows a change that is missing one, or that edits an item deleted since, as skipped with the reason (in
  the app's language), and such a change is not sent. When a change still fails, the message names it and why,
  also when other changes were skipped because the data moved, and the recommendation reads "Partly applied" with
  the option to generate a new one,
  never plain "applied". Found by a rehearsal of the demo video recorder with AI.
- **Action Center learning is no longer erased by the app's own saves (§781).** With learning stored in Turso, the
  first suggestion you acted on in a session replaced every project's stored learning with what that device held, because
  the app saved before it had read Turso; an outcome recorded while learning was still loading, or a switch of the
  learning store in Settings, could do the same. Learning is now saved only to a store it has read in this session: early
  changes wait for the read and are added on top of it, and after a switch the new store keeps its own data. A changed Turso token is picked up at once, and while the
  Turso token is locked or missing, learning waits for it instead of going to this browser's storage. If stored
  learning cannot be read, the learning view says so and your changes are kept and saved once a read works: the app
  tries again after a network failure, and when the Turso database rejects the token it tells you at once, and saves as
  soon as the token is fixed in Settings. If the stored learning is unreadable for another reason, the view says the app will not try
  again until it is reloaded, that reloading discards the changes not saved yet, and that changing the Turso URL or token in Settings saves them. A failed save is reported too.
- **The learning view's Adjustment column shows what is applied (§780).** A row set to "Always suppress" could
  still read "+5", the learned value the override replaces. The column now shows the adjustment in effect (+20,
  -20 or 0 under Always surface, Always suppress and Off), with the learned value below it, marked "learned";
  with learning switched off it shows 0, marked "learning off", because nothing is applied then.
- **A Next-actions reason is learned once, whatever its count (§778).** "Due in 1 working day" and "Due in 3
  working days" are one reason, but were learned and overridden as two, so "Always suppress" on "Due soon" did not
  demote a task due in one working day. They now share one learning row and one override; rows and overrides already saved
  under the one-day form are merged into it the next time the app loads them. If the two rows had different overrides,
  the one set on the several-days row is kept, unless it was Auto; then the one-day row's override applies to every
  count, as one set only on the one-day row does.
- **The Action Center learning view looks like every other view (§777).** It sits in the standard pane card with
  the table scrolling inside it, and Back, the title, Reset learned data, Print and reset-size share one toolbar row.
  Each row now names its reason in words ("No recent update", "Blocked") instead of an internal id, in English and
  German.
- **A project Claude proposes no longer starts in the past.** A brief such as "March to February" was read
  against the wrong year, so the new project and its milestones could already be over on the day you created
  it. Claude is now told today's date and reads a month or range without a year as the next one to come (the
  current month counts as this month). If a proposal still ends in the past, the Details step says so.
- **Claude's proposal fills the NACE section and the time zone.** A NACE answer like "G (retail)" was thrown
  away without a word and the field stayed empty; Claude now picks from the section codes, and is told the time
  zone must be a name like Europe/Berlin.
- **"Draft with AI" writes the whole steering report (§763).** Drafting a steering committee's status report
  often failed with "Could not draft the report", because Claude's reply was cut off before the report was
  complete. It now gets more room, and asks once more with more room if the reply is still cut off; you get the
  whole report or the error, never half a report. A draft that arrives while the report is open now shows at
  once, and a draft, restore or send that finishes after you switch project no longer writes into the new one.
  Insight recommendations and suggested weights had the same cut-off and are fixed the same way.
- **A new linked task's assignee is picked from the directory (§758).** "+ New linked task" in the task
  editor offered a plain text field, so the new task got a name with no link to the person and no email. It now
  offers the same people picker as the task editor, and a picked person is linked to the new task with their email.
- **Knowledge search narrows the knowledge library too.** The search box and the source filter applied only to
  documents attached to tasks, RAID items and other records; the library's own cards stayed on screen whatever
  was typed. The search now matches library cards by name, a source other than All hides them (they belong to
  none), and "No knowledge matches this filter" shows when nothing in either list matches.
- **Hours shown as a time in a workbook import as hours (§716).** An hours cell formatted as `8:00` is stored
  by Excel as a fraction of a day, so the forecast import read it as 0.33 hours. Such cells now read as hours (8),
  in the forecast import and in workbooks attached to the chat. A cell formatted to show elapsed hours (`[h]:mm`)
  reads its whole value; one formatted as a time of day (`h:mm`) reads what it shows, so 40 hours shown as 16:00
  read 16. Dates are read as before.
- **A Claude key unlocked with its passphrase works everywhere, not only in the chat (§717).** The forecast
  import's "Ask Claude", Suggest RACI, the digest, insights and the other AI features showed as unavailable,
  because the unlocked key stayed in the chat. Once you unlock it, every AI feature uses it until you reload the
  page. The key is kept in memory only and never saved unlocked, and editing or removing it in Settings,
  or switching AI off, forgets it. The setup checklist now counts a passphrase-protected key as set up.
- **Claude's one-shot features work on Sonnet 5.5, Opus 5.5 and Fable 5.1.** Those models refuse a request
  that forces a tool, which every one-shot feature sends: the project proposal, the digest, Deduplicate & unify,
  Plan with AI, Suggest RACI, recommendations, reports and the rest all failed on them. The app now asks such a
  model once more without forcing the tool, and asks it that way from then on; a reply that does not fit the
  tool's format is asked for once more, held to that format. The chat was not affected.
- **Claude's project proposal and project edits check the name and the counts (§760, §761).** A
  proposed project's name is now held to the same 200-character limit as an edited one. A stakeholder or identity
  count written as "0x10", "1e3" or only spaces is refused instead of being read as 16, 1000 or 0; an empty one
  still clears the field, and a count above ten million is refused.
- **The app no longer reloads over a Claude API key that is not saved yet (§749).** A key typed under the passphrase
  lock is not stored until "Save passphrase" is chosen. Switching the portfolio and moving a project to Turso
  reload the app, as do picking a Turso project, creating one from a file portfolio, loading a file into a Turso
  portfolio and opening the demo there: they now stop and say how to save the key first, instead of dropping it.
  The same holds for a Turso token typed under its passphrase lock. A reload you start
  yourself, or closing the tab, still loses a key that was not saved. With the setup wizard open over Settings,
  saving a passphrase in one no longer lets the other store the key without it, and typing a stray character
  into the empty-looking field of a locked key, then leaving it, no longer removes the key.
- **Six flows work again in the desktop app, and every question is asked in the app's own dialog (§752).** Inserting a
  link, naming a template version and the four "enter the email address" prompts failed in the desktop app, which
  does not support the browser's text prompt. They, the browser's yes/no questions (bulk send, reloading an empty
  project, the file and storage-switch warnings) and its message boxes now use the app's own dialogs, styled and in
  the app's language. While one is open the app keeps running, so each step checks again after the answer: an
  address typed for one project is never saved into another, and a storage switch copies the project as it is
  when you answer.
- **The AI assistant can see which tasks a milestone depends on (§502).** Its milestone list showed only the
  name and dates, so it could not tell which tasks gate a milestone, and an AI edit that set a milestone's
  linked tasks replaced the whole list without knowing what was there. The list now includes the linked tasks
  and the description, and the assistant is told to keep every link it does not mean to remove.
- **A scheduled AI job added in Settings now runs without a reload (§750).** The job runner and the Settings
  list each kept their own copy of the jobs, so a new job never ran until the app was reloaded, and Settings
  kept showing "Never run" after a run. Both now share one list. Two changes made at the same moment, such as
  an edit in Settings while a job records its run, no longer overwrite each other.
- **No empty unsaved draft after a failed project switch or a refused save (§754).** When the app could not
  tell which version was stored (a project switch that failed partway, or a save refused after the storage
  changed), an empty workspace was still kept as an unsaved draft and offered back on the next start. It is
  now skipped, and any earlier draft is left as it was. The cost: a project emptied at such a moment gets its
  records back on the next start.
- **The forecast import reports a data row above the header (§723).** A row of hours placed directly above
  the header row was neither read nor mentioned. It is now listed with the rows the import did not read.
- **Analyze with AI and scheduled AI jobs fail less often (§715).** A reply with no new suggestions, or with its
  suggestions sent as text, counted as unreadable, so the Action Center said "Couldn't analyze right now" and a
  scheduled job failed with `parse`. Both are now read. The reply may also be twice as long before it is cut off,
  and a reply that is still cut off is asked for once more with twice the room, never shown in part.
- **A Turso portfolio with no project chosen says that nothing is saved (§753).** In that state the app
  saves nothing, so an edit was lost when a project was picked or the tab closed, and nothing on screen said so. A
  notice now stays above the workspace until a project is chosen or created, and the sidebar shows saving as
  paused.
- **Nothing is saved to Turso before a project is chosen (§751).** With the portfolio on Turso and no project
  open yet, an edit was saved in the single-project layout, which clears every workspace table first. It is no
  longer saved; this was also where the empty "unsaved draft" came from.
- **No more empty "unsaved drafts" (§715).** An empty workspace saved over an empty project, for example the
  Turso workspace before its first project exists, is no longer kept as an unsaved draft, so it is never
  offered back as one from "another project". Emptying a project that held records, a moved plan, project
  details, the dashboard summary and the other project-level fields still count as a draft. An empty draft
  already stored stays listed until you discard it.
- **Gantt task bars can be moved and resized from the keyboard (§742).** Tab to a bar or one of its
  edges and press the arrow keys: one day, with Shift (or Page Up / Page Down) one week. The change is saved when
  you pause, press Enter or move on, and Escape cancels, as for a milestone. A screen reader announces the new
  dates.
- **Run and fetch times read as times (§715).** A scheduled job's "Last run" and Timelog's "Last fetched" showed the
  stored UTC value ("2026-09-21T07:05:12.345Z"); they now show the date and time in the display timezone.
- **Focus outlines are no longer cut off (§757).** The green outline around a focused button was
  clipped where the button sat at the edge of a scrolling area, such as "Draft with AI" in a steering-committee
  status report and the Reports toolbar. Those areas now leave room for it, and the sidebar's menu items show a
  green outline inside the item when you reach them with the keyboard.
- **One of a thing is singular (§715).** In twelve places a count read "1 buckets", "1 days", "1 tasks",
  "1 contacts" or "1 writes" when there was one: the Budget header, the forecast run-out, the export menu, the
  new-project import notice, earned-value coverage, the Outlook contact import, the AI assistant's proposed
  writes, the forecast gap line and its tip (also in the export), the estimate-to-complete tip, the rate-mix
  points ("+1 pt") and the simulation histogram. Each now says one in the singular, in English and German.
  Earned-value coverage now reads "Estimates on 1 of 5 tasks", so the verb no longer has to agree with a count.
- **Undoing Claude's project edit says "Undone" only once it is saved (§759).** The undo used to report
  success at once, before the change was written back. If that write failed, you saw "Undone" together with an
  error, and Redo offered to redo an undo that never happened. Now the message follows the save. A failed undo
  shows only the error and stays in the list to try again. Redo works the same way.
- **Ask Claude edits milestones and RAID items again (§715).** A description change on a milestone or a
  mitigation on a RAID item always ended in "No changes to apply": Claude looked the item up first, a step the
  one-shot edit cannot answer. It is now offered only the changes it can make.
- **The setup wizard keeps a portfolio switch (§715).** Choosing Turso under Portfolio storage and finishing
  the wizard left the app on browser storage; Finish now switches to the portfolio you picked. The review
  step says the switch reloads the app, and without a saved Turso URL and token Finish takes you back to the
  storage step instead of switching, and the review step says so. On Turso storage, leaving that step or
  closing the wizard with Turso changes you have not applied now asks before they are discarded.
- **Switching to the Turso portfolio, or moving a project there, no longer loses a token protected by a passphrase (§715).** Off Turso
  storage, a Turso token typed again while the passphrase lock is on was kept only until the reload the
  switch does, which brought back the old stored token. "Save & switch" now waits for the passphrase,
  checks it against the stored token and saves the new one under it; the setup wizard's Finish goes back
  to the storage step to do that instead of switching; "Move to Turso" now refuses until the token is saved
  under the passphrase, and says how.
- **The influence / interest map uses the whole view on smaller screens (§756).** Below 1536 pixels it
  was squashed into half the view, and at 1280×720 a quadrant cut off its second name. The map now fills the view
  there; on larger screens it keeps its centered half-size pane.
- **Deleting a task asks in the app's own dialog (§715)**, with a Delete button, instead of the browser's
  confirm box: from the row menu, the task editor and the voice command alike.
- **The Ask Claude window names what it edits (§715).** On a milestone, change request, RAID item or
  stakeholder it said "Ask Claude to edit this task".
- **"Since you last looked" counts one in the singular (§715)**: "1 RAID update", not "1 RAID updates", in
  English and German.
- **Next actions flags an over-allocated person in the current period (§747).** The over-allocation
  check, and the Workload view's "Util (now)" cell beside it, read the plan's first month (or week) instead of
  the one containing today, so once a project was past its first period nobody was ever flagged and the cell
  edited a long-past period. Both now use the period containing today; before the plan starts they use its
  first period, and after its end date the alert stays quiet and the cell shows a dash.
- **A project created on Turso storage while the app was still using local projects now opens as itself (§740).**
  After the switch to Turso, the app came back with an empty workspace: no project name in the header, a
  browser-storage label, and Edit project doing nothing. Creating the demo project from there also showed a
  false "changed in another tab" warning. A create that fails now leaves the app where it was.
- **Speech input can now reach more controls by the words they show (WCAG 2.5.3).** A voice-control user
  says what is on screen, and these controls were named differently from what they show, so saying their
  visible label did nothing: the Dashboard's clickable KPI tiles (Complete, R / A / G, Overdue, Open RAID, SPI,
  CPI), the inline Assignee, Start date, Due date and Priority cells in Open Points, a filter button with a
  count such as "Status 3", the bell while it shows a count, the Undo and Redo buttons with their count, a
  linked item's chip in Documents ("#1 Design SSO architecture"), and the dashed "+ …" box every empty
  register shows (the box is still clickable anywhere, but its button is now just the "+ …" line). The
  record rows in version history no longer put the change type inside the button (the type is still part
  of the click target), and the budget chart's value readout, the Completion trend tile and the Trends tile
  are now named after the caption or title shown above them. Each name now contains its visible text.
  Screen readers hear more as well: the KPI tiles' values, their since-last-visit arrows ("Complete up 3%
  since last visit") and the figures of the Completion trend and Trends tiles are announced again (the click
  target's name used to hide them, and the arrows were never announced); the inline cells, the bell and
  Undo/Redo name their value or count ("Undo 3 – the latest of 3 changes"); and the budget chart's summary
  is read once, as the readout's description, instead of twice.

### Security

- **Next.js 16.4.2.** The version in use, 16.4.0, fell inside three advisories, two of them critical:
  GHSA-2464-fhr4-w9xw (critical, remote code execution in the Image Optimization API with SVG files),
  GHSA-673q-mjm6-r5xr (critical, remote code execution in `use cache` functions) and GHSA-p3m5-59mp-jv5r
  (high, a Server Actions denial of service). `next` and `eslint-config-next` move to 16.4.2.
- **DOMPurify 3.4.17.** The version in use, 3.4.16, fell inside three sanitiser-bypass advisories:
  GHSA-cg2g-xh64-v4q7 (critical), GHSA-mrv2-3pqr-j5jr (high) and GHSA-c6gr-qvv4-5v3f (low).
- **Zod 4.6.7.** The version in use, 4.6.5, fell inside GHSA-mrhx-c7xc-m3w5 (high, memory exhaustion while
  validating oversized constrained collections; fixed in 4.6.6). The app uses zod only to validate Jira responses.

### Development

- **Demo video recorder (§715).** `scripts/demo-video/` records the browser part of the getting-started
  video (storage and AI key setup, the first project, tasks, people, RAID, budget, the dashboard three weeks
  on, and Help) as one WebM, against a local dev server and the throwaway Turso database. `--rehearse` runs
  the same flow without video, and `cleanup.mjs` removes the recording's projects afterwards. Setup and the
  order of commands are in its `README.md`.
- **Dev dependencies undici 8.12.3 and vite 8.3.5.** `npm audit` flagged high-severity advisories in both, which
  only the test and dev tooling uses (jsdom pulls in undici; vitest, `@vitejs/plugin-react` and msw pull in vite):
  GHSA-4qv8-2p9j-2685, GHSA-f72v-6w45-q472 and GHSA-xjj6-f33q-929c (undici), and GHSA-9jrq-w75r-8gcw,
  GHSA-rq7h-c2jc-7f22, GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw and GHSA-587h-7wmj-h5pm (vite, the last three
  in the launch-editor code vite bundles in its dist). Only the lockfile changes; nothing the app ships moves.
- **Playwright 1.64.1 and axe-core 4.14 (`@axe-core/playwright` 4.14.0), with the e2e CI image
  `v1.64.1-jammy`.** axe-core 4.14 no longer marks its WCAG 2.5.3 rule, `label-content-name-mismatch`, as
  experimental, so the a11y gate now runs it; the controls it flagged are the Fixed entry above. Unit tests
  pin each one with the new `src/test/label-in-name.ts` helper, which mirrors the rule's word-by-word comparison.

### Notes

- **The Dashboard simulation is built but held back with the forecast (§502, parts 1 and 2).** An optional,
  per-project "Use Monte Carlo forecasting" switch, in the Dashboard's Budget burn tile and in Edit project, adds simulated KPI cells (the P80 finish date and the
  chance of finishing by the plan end), each marked as simulated and able to explain itself, and keeps one
  forecast per day for later comparison. Part 2 adds a Forecast tile on the Dashboard (the P80 finish, the change
  since last week, a range bar and the milestones most at risk), a simulated chance chip on each milestone with one
  "About these chances" explainer, and a Next-actions suggestion for a milestone with under 50% chance on time,
  all marked as simulated. Restoring an earlier version keeps your current switch. It stays hidden while the
  Forecast view is held back, and appears with it.
- **The Budget simulation is built but held back with the forecast (§502, part 3).** With "Use Monte Carlo
  forecasting" on, the Budget forecast also shows a simulated cost at finish (P50, P80, P95 and the chance of going
  over budget) beside the calculated "at current pace" figure, which does not change and still sets the Budget health
  dot. It appears on the pace card, as finish and cost bands on the burn charts, as one line on the Dashboard's burn tile,
  as a row in the change table, and as a cost card in the Forecast view that moves with What-if. It needs the same
  history as the schedule forecast plus at least ten working days of booked spend, and says which is missing when it
  does not have them. With a budget of 0 it still shows the range, without the chance of going over budget, and a
  finish beyond the forecast horizon is marked "later →" at the chart's edge rather than drawn as if it fell there.
  It stays hidden while the Forecast view is held back.
- **Saved forecast scenarios are built but held back with the forecast (§502).** The Forecast view gains a
  Scenarios mode that compares the plan as it is with up to four saved scenarios, each a named list of dated
  changes: a change in team availability for a period, people added from the directory or as placeholders (with a
  ramp-up, sized from the team's booked hours, and their cost from day one), and tasks added or removed on a date,
  optionally on a milestone. Every scenario shows its finish range, its chance of finishing by the plan end, its
  milestone chances and, with "Use Monte Carlo forecasting" and a budget, its cost at finish; all scenarios use the
  same random draws, so they differ only by what was changed. "Save as scenario" turns the current What-if into a
  scenario. Scenarios are saved with the project, every change is in the activity log, edits and deletes can be
  undone, and restoring an earlier version keeps today's scenarios. What-if's "Capacity" field is now called
  "Availability". It stays hidden while the Forecast view is held back.
- **The AI assistant can read the forecast and save scenarios, held back with the forecast (§502).** With "Use
  Monte Carlo forecasting" on, the assistant can read the simulated finish dates, the chance of finishing by the
  plan end, milestone chances, cost at finish and every saved scenario, and try an unsaved what-if; it says the
  figures are simulated and calls P80 "safe to commit", never a promise. It can also create or edit a saved
  scenario: one change applies at once, several go to the review card first, edits can be undone, and every change
  is in the activity log. The Forecast view gains "Ask Claude about this forecast" with four suggested
  questions. It stays hidden while the Forecast view is held back.
- **The Forecast view says what it would take, held back with the forecast (§502, part 4).** A target confidence
  of 50%, 80% or 95% sets which chance counts as safe, and each milestone and the plan end gain a "What it would
  take" answer: the fewest people to add, at the team's average hours and rate, or the fewest tasks to drop, to
  reach that target, and, where tasks carry estimates, about how many hours that is. "Explore" opens it as a draft scenario beside
  the plan as it is, with a live comparison, and Cancel returns to where you started. One saved scenario can be
  marked as the proposal. The target and the proposal are saved with the project and logged; a version saved now
  shows scenario changes when compared or restored, while older versions leave today's scenarios alone. Opening
  and saving the project in an older version of the app drops the target and the proposal. The same answers
  reach the rest of the app: Reports gains a Forecast section with a verdict, the P80 date over time, the
  milestones worst first, the proposal side by side with the plan, and a forecast by group; the Gantt shows the
  P50–P95 band, a dashed P80 line and each milestone's chance; Trends charts the P80 date over time; "Ask Claude
  to draft a proposal" asks the assistant to find and save one; and exports, and documents through a Project data
  block, can carry a "simulated" forecast decision with the target, the P80 date, the cost, the milestones below
  target and the proposal. In the export settings it starts unticked, because it is worked out at the click and can
  take a few seconds on a plan with many milestones below target. While the holiday calendar is still loading, the
  decision says so in one line instead of leaving it out.
  The AI assistant can read the target confidence, what it would take for the plan end and the five milestones
  furthest below target (it is told which others are below target too), the proposal and how the P80 date has moved.
  It can also say why a date is where it is: how much work is open, how many tasks finished in the history and
  over how many days, and how many done tasks have no completion date. It reads the "Chance if prioritised" figure
  for every milestone that has a chance, how much will be done by the plan end and the forecast by group, and it can run the
  forecast with another history window or in hours, as the Forecast view's toolbar does. It cannot see that toolbar,
  so when its figures differ from yours it asks which window and unit the view shows. On the Forecast view the
  header's Ask Claude menu offers "Why this P80 date?" and "How has the date moved?". It can also delete a
  saved scenario, which always goes to the
  review card first and can be undone, and set the proposal or the target confidence, which are logged but, as when
  you change them yourself, cannot be undone. The simulation's Help entry explains the target, what it would take
  and the proposal.
  It stays hidden while the Forecast view is held back.

## [1.19.0] - 2026-10-15 "Nesbø"

A feature release. Each project keeps its budget in its own currency, EUR, USD, GBP or INR, chosen when it is
created and switchable later. An empty Budget view walks you through four setup steps, and Import forecast reads
planned hours per person from a spreadsheet into a bucket. TimeLog months can be closed, with later changes to
them flagged; the TimeLog connection works for any region and matches people on any of their email addresses.
Help, a dashboard banner for the demo project, the Turso setup steps and the desktop start screen make the first
steps easier. The dashboard's Budget burn tile no longer scrolls, and its chart labels are no longer covered by
its lines. Fixes: a day-rate role keeps its hourly rate when the workday hours change, a new project's plan starts
in the right month around midnight, and Ask Claude always names the page you asked from. The Monte Carlo schedule
forecast is built but held back from this release. Update every device that shares a project before switching
its currency; see the Notes below.

### Added

- **A "Getting started: set up a budget" Help entry, and the install guide one click away.** Help lists
  the new entry first under Workflows: turn on the functions, rate the roles, add the people with their
  Timelog email, add buckets, import the hours. The Help panel's footer and the About panel link the
  installation and setup guide, which now also covers the browser's download warning, the slow first
  start, that a Claude subscription does not include API credit, and setting up a first budget, with
  pictures. The README's gallery pictures were retaken. The guide's install steps now show the browser's
  two download warnings and Windows' protection box, too.
- **You can close TimeLog months, and a later change to a closed month is flagged.** Settings → Integrations →
  TimeLog has a Closed months block. Closing the next month saves the daily hours of everyone who booked on
  the fetched TimeLog projects that month, whether or not they are linked to a resource, and negative day
  totals from TimeLog corrections are kept as fetched; Reopen steps back one month, after a confirmation.
  The block names the close's TimeLog projects. The close belongs to the set of TimeLog projects fetched
  when the first month was closed. To change that set, reopen every closed month; their saved hours are
  discarded. A sixth guardrail, `timelogClosedMonth`, compares the next fetch of the same projects with what
  was saved and raises one finding per person whose hours changed by 0.01 h or more on any day, with the net
  change; someone who booked in a closed month after it was closed is flagged for every booking there. A
  person deactivated in TimeLog after the close is still matched to their bookings, so they do not read as
  having deleted them. After reviewing a change you can accept a closed month's current hours, after a
  confirmation; later changes are then compared against them. Hours on other TimeLog projects are not
  checked. Nothing is blocked, and closing a month does not change budget actuals (hours of a TimeLog user deactivated after being pinned to a resource now count for that resource instead of showing as unattributed). A month cannot be closed or accepted while
  the fetched window does not cover all of it, while the fetch was partial, before TimeLog projects have been
  fetched, or when the last fetch covers different TimeLog projects than the closed months, and cannot be
  closed while it has not ended. A finding is not cleared by a fetch that covers only part of its month or
  other projects, and a partial fetch leaves existing findings as they are.
- **Settings → AI now shows how often the chat's view changes while its prompt cache is warm.** Once you
  have sent a chat message in the week, the panel under the weekly usage bar lists the week's completed
  chat messages and their API requests, how many of them were view switches with a warm cache (1 in how
  many API requests), and the cache-write tokens per message on a switch against other warm messages. A
  hint gives the break-even: moving a view's guides out of the cached prompt pays off when switches happen
  more often than about one in 46 API requests. It only measures: how the chat sends its prompt does not
  change, and the counts are stored apart from the token limits, which they never affect. With operating
  guides off, the panel says no view guides are sent instead.
- **You can choose a project's functions without expert mode.** Edit project now has a Functions choice
  with a short description of each function, and a note that data is kept when you switch one off. Settings
  → Functions points to it for the current project instead of hiding the choice behind expert mode.
- **Time bookings says what it needs.** While Resources or Budget is off, the Time bookings view (also
  before Timelog is set up) and the Functions choice say so, and offer to turn them on.
- **The Budget view walks you through setting up a budget.** An empty Budget shows four steps in order:
  give a role a rate, add the people, create a bucket, and record actual hours (for example by importing time bookings from Timelog). Each step
  ticks itself off and links to the right place; where the link's function is switched off for the
  project, it says so and offers to turn it on. It folds to "Budget setup: N of 4" once the first bucket
  exists, and the folded list can be hidden.
- **The Turso settings list the setup steps.** Create the database, copy its URL, create a token without
  an expiry, then test the connection, with a link to the step-by-step guide.
- **The demo project is easier to find.** A one-time banner on the dashboard and an entry in Help open
  the demo project. The banner goes away when you dismiss it or open the demo once on this device, and
  it is not shown where the demo cannot open (a project stored in this browser, with no Turso connected).
- **The desktop app says what it is doing while it starts.** The start screen shows that the background
  service is starting and, after ten seconds, that the first start after installing or updating can take
  up to a minute.
- **A project can be kept in EUR, USD, GBP or INR (§476).** The create-project wizard asks for the
  project's currency, EUR by default. Role rates are entered in it, and the Budget view, the Budget report,
  the dashboard, Trends and the assistant show money in it. A bucket in another currency is converted
  through the ECB rates, and a bucket card still shows its own currency. The Budget view can switch an
  existing project to another currency once the ECB rates have been refreshed in the same session: a
  confirmation lists every rate and cost impact before and after, converted once at that day's rate, and
  the switch is recorded in the activity log and cannot be undone (switch back instead); edits made
  before it can no longer be undone either, in any open window of the project. Restoring a saved
  version never changes the currency: rates and cost impacts it brings back are converted into the
  current currency. Role rates, a bucket's own hourly rates and change cost impacts are converted
  once; fixed-price amounts and a bucket's manual exchange rate are not changed. Past Trends snapshots and budget history are shown in the new currency at the rate of each
  switch. The switch is not offered in a pop-out window. A bucket or change editor that was open when
  the currency changed in another window does not save its old amounts, and an AI recommendation with
  a cost made before the switch is not applied; both say so and ask you to start again.

### Changed

- **Dashboard polish: the tip card shows a lightbulb instead of the word "Tip".** The icon sits in the
  vertical middle of the card, beside the tip and its buttons, and screen readers still hear "Tip". The
  status summary's "Updated" date now sits at the right of its box.
- **The dashboard's Budget burn tile no longer scrolls.** The yellow bucket-chain warning is now a small
  chip beside the chart switches (for example "5 buckets to check") that shows the full text on hover or focus, and the
  notes under the legend sit behind an ⓘ next to the chart caption. A new "Open in Budget →" button in the
  same row opens the Budget view. Printing the dashboard still shows the full warning and notes, and the
  Budget view itself is unchanged.
- **The resource form puts what Timelog needs first.** First name, last name and email come first in a
  "Needed" group, the rest sits under "More details", and a person now needs an email to be saved: it is
  how Timelog bookings reach them. People saved earlier without one are asked for it only when you edit them.

- **Import a budget forecast from a spreadsheet (§500).** "Import forecast…" on a budget bucket's card reads
  planned hours per person from an `.xlsx`, `.xlsm` or `.csv` file (comma, semicolon or tab) into that bucket. Detect columns finds the
  person, period and hours columns of a wide sheet (a column per month or week) or a long one (a row per
  person and period), and you can adjust them; month columns beside a start-date column, with or without a year, are read as
  one column per month, and an ID, row-number or year column is never taken for the hours. When more than one
  column could hold the hours or the period (on a sheet of one row per month, any two columns holding
  numbers, however few, such as `Plan | Ist`, `Stunden | Ist`, `Stunden | Kosten` or `Forecast | Iststunden`,
  whatever their headers, a blank one included, as under an hours header merged over `Ist | Plan` or
  `€ | Std` sub-columns, or `Datum | Eintritt`; on a sheet of month columns, a column of numbers with a
  blank header among or right after the month columns, as under a month header merged over `Ist | Plan`,
  `Actual | Forecast` or `€ | Std` sub-columns, any date of the rows' own outside the month columns, such as
  a `Start` or a notes column, a year column beside months without a year, or a header run such as
  `01/2026 … 14/2026` that goes past 12), or more than one row could be the header row (stacked blocks, or
  the header row repeated further down), or one person has several rows (in one month, on a sheet of one
  row per month) that differ in another text column, such as a Plan and an Ist row or a task per row, whose
  hours would be added together, or a row below a person's row holds hours but no person (a name merged
  over two rows, also below a person's row that says `Gesamt` or `Total` in another column, or an
  unlabelled total row), which is not read, or more than one sheet of a workbook holds
  a forecast, the column step opens with a note naming the candidates (for a merged month header or a run
  past 12, it also says what confirming will read), and Apply waits until you choose the column or the sheet
  or confirm that the columns are right; confirming moves the keyboard focus to Show preview. German exports read correctly (`1.234,5`, `Jan. 2026`, `KW03 2026`, `Mrz 26`),
  and so do month names and weeks without a year (`Jan`, `KW03`): they are read in the import's year,
  which starts at the bucket's start year, and a header row that turns the year (`Okt … Dez Jan Feb`, a
  fiscal `Jul … Jun`, `KW52 KW01`: a step back of at least half a year) moves on into the next year, while
  months before the first header that names its year count back from it, always earlier (`Nov Dez Jan 2027`
  is Nov and Dez 2026, `Mai Jan 2027` is May 2026); a date or code number in the header row never sets the
  year of the month names beside it. The preview says which year it assumed, with a link to change it. A long sheet's year column
  (`Jahr`, `FY`) supplies each row's year. Dates a week apart (Monday dates), in a header row or in a long
  sheet's period column, are read as weeks; finer date columns (bi-weekly, semi-monthly) are added into
  their month, and the preview says so. A workbook in the 1904 date system (old Mac workbooks) reads its
  dates as the dates they name. A CSV is read up to the same number of cells as a workbook sheet,
  and the preview says when it was cut. Two cells of one row with the same period label block Apply until
  the columns or the sheet are fixed, instead of being added together. Total rows and columns are skipped
  (quarter and fiscal-year totals too), and any other column of numbers that is not read — except an ID or
  year column, or a column of workbook dates — is listed instead of dropped without a word, as are data rows
  of an earlier block above the header row (a title or metadata row is not counted). The reading stops at a
  repeated header row, so a sheet of stacked blocks (`Forecast` over `Ist`) imports only the block you
  choose, and the preview says how many rows below it were not read. Or
  Ask Claude to set the columns: Claude says where the person, period and hours columns and the header
  row are, never the values, and is asked to choose the planned hours, never the actuals; your press below
  is what makes sure of it. Its columns open on the
  column step with its notes, read exactly as if you had set them, with every question above asked of
  them, and Apply waits until you press “These columns are right” — changing a column is not that
  press. Columns Claude leaves out are asked about too: a year column beside months without a year,
  or month columns holding numbers (one block of a Plan/Ist sheet), which the column step names by
  letter and the preview lists as left out. If Claude names a column the sheet does not have, the
  dialog says so and you set the columns yourself. Monthly figures are spread over a
  weekly plan (and weekly over a monthly one) by working days, keeping the total exact. A person's hours go
  to the one line of the bucket that already lists them, whatever its role, and otherwise to the line of
  their role; a person listed on several lines is shown as not matched. The preview lists
  every cell that would change, people it could not match (you can pick or skip each one, and a pick that
  cannot be used, such as a resource listed on several lines, says so; archived
  resources are neither matched nor offered, and "Müller, Hans" matches Hans Müller), hours outside the
  bucket's periods, rates that differ from the rate card, periods the sheet covers only in part, cells on a
  line shared with people the sheet does not list for that period (or lists but could not match), and rows combined from several sheet rows. Nothing is
  written until you apply, and Apply refuses if the bucket was closed or removed, or "Budget hours follow
  plan" was switched on, while the preview was open, and says so when nothing would change any more. One apply is one undo step. Operating guides can now
  target the forecast import.

### Fixed

- **Labels in the budget burn-down chart are no longer covered by its lines (§737).** The labels on the plot now
  have a halo in the card's colour and are drawn on top of the lines. When a line runs through a label's usual
  spot, the label moves to the nearest clear spot and a thin leader line ties it back to its point; the
  BAC labels swap to the other side of their line instead. A moved label stays inside the chart
  whenever there is a clear spot. This shows on the dashboard's Budget burn tile and in the Budget view.
- **"Explore a demo project" now says when Turso is the problem.** With Turso set up but failing, for example
  on a rejected auth token, and a local project already in this browser, the demo was refused with "set up
  Turso" and told you to delete a project the Turso project list does not show. It now says the demo could
  not be created in Turso and points at the Turso connection in Settings → Integrations. The same message replaces
  the generic "Couldn't load the demo project." when the create fails from the Projects panel.
- **Changing the workday hours no longer zeroes a day-rate role's other rate (§738).** A role priced by the
  day with only one day rate set, say an internal day rate and an external hourly rate, lost the hourly rate
  on the side without a day rate when the workday hours changed. That side now keeps its hourly rate.
- **A new project's plan starts in the right month around midnight (§739).** A project created while the UTC
  day differed from the local day took its plan dates from the UTC day, so at a month boundary the plan
  started a whole month early (east of UTC, just after midnight on the 1st) or late (west of UTC, on the
  evening of the last day). It now uses the project's own timezone, else the computer's.
- **Timelog works for any region.** The connection no longer assumes one Timelog address. Paste your
  Timelog address from the browser and the app reads the host and tenant from it; the separate fields
  stay available, with a hint where the tenant is written. If Test connection finds no such tenant, it
  now says which tenant and address it tried. Existing connections keep their stored address.
- **Timelog people are matched on any of a person's email addresses.** Someone whose Timelog account uses
  their second address was left unmatched; the primary address still wins when both match.
- **"Ask Claude" now always tells Claude which page you asked from.** A press on Open Points, or one
  made on another page in the first moments after the app opened, told Claude it was on the chat tab, so
  a prompt about "this page" reached it without the page, and from Open Points without the summary of the
  rows on screen. A press now names the page it was made on, and so does acting on an AI suggestion that
  opens the chat. If the press only fills in the message box, because Claude is still answering or the
  app is still loading its guides, the page goes with that text when you send it unchanged; once you edit
  it, it is your own message from the chat. When Claude checks where you are while answering, it gets the
  same page rather than the chat tab.

### Security

- **Spreadsheet attachments in the AI assistant chat are bounded (§500).** A workbook with very many sheets
  or very wide rows is now read only up to a fixed number of rows and cells across the whole file, and
  marked as cut, instead of exhausting the browser's memory. One consequence: a sheet's rows past row
  250,000 are now cut (and marked as cut), where a sparse sheet with data that far down used to be read; the
  rows are also counted against one budget for the whole workbook, so in a workbook with several large sheets a
  later sheet can be cut sooner.

### Notes

- **The schedule forecast is held back (§502).** The Monte Carlo schedule forecast is built and tested but
  switched off in this release: Reports shows no Forecast tab, and a `#forecast` link no longer opens it.
  It ships in a later release.
- **Project currency (§476).** An older build does not know a project's currency history. Its next
  save drops it, and it records new Trends snapshots in EUR. Update every client that shares a project,
  especially a Turso one, before switching its currency.
- **Projects already in another currency (§476).** A project whose plan currency was already USD, GBP or
  INR before this release has no currency history, so its earlier Trends snapshots and budget history are
  read as that currency. No screen could set a plan currency before, so this should affect almost no one.

## [1.18.0] - 2026-10-12 "Larsson"

A feature release. Optimize with AI in Open Points proposes splits, regroups, missing tasks, estimates and
links, and you tick what to keep before anything changes. Operating guides now reach eleven AI actions as well
as the chat, and eight built-in method guides ship for them. A fifth TimeLog guardrail flags time booked on a
day the person was absent. Fixes: clicking a resize corner no longer saves a size, a Jira sync keeps the changes
you make while it runs, dialogs that open on a text field keep the cursor there, names containing `$` sequences
or `{1}` show as typed, and planning allocations with AI reports skipped changes. While devices on an older
version share the same Turso database, they ignore a guide's "Applies to" choice and can reset or drop it, so
update every device; see the operating-guides entry below.

### Added

- **Optimize with AI** in Open Points proposes splits, regroups, missing tasks, estimates and links; you
  tick what to keep before anything changes. The AI assistant can open the same proposal when you ask it to.
  The proposal window can be moved and resized, and its reset button puts it back.

- **Operating guides now reach the AI actions, not only the chat.** In Settings → Operating guides, each
  guide has an "Applies to" choice: the chat assistant, or any of eleven AI actions — Optimize with AI, Plan
  with AI, the steering committee report, new project with AI, Suggest RACI, the status digest narrative,
  insight recommendations, Analyze with AI, Deduplicate & unify, next-action weight suggestions and inline
  AI edit. An action sends the guides that name it, in priority order, so a team rule such as "split anything
  over 3 days" no longer has to be typed on every run. Eight built-in method guides ship for the actions where
  a method helps; each can be switched off, and its "Applies to" choice is kept. Existing guides keep applying
  to the chat only, and a guide never changes what an action is allowed to write. The status digest and scheduled
  jobs wait for the guides to load and then run straight away (scheduled jobs once their list has loaded); insight recommendations wait for them too. While devices on
  an older version share the same Turso database, those devices ignore "Applies to" and show every guide,
  action-only ones included, to their chat; each time one of them loads it resets "Applies to" on the
  built-in guides it knows (not the new action guides), and re-saving a guide there drops its "Applies to" choice. A guide too long for an AI
  action, or crowded out by higher-priority guides, now says on its row which actions it is not sent to.

- **A fifth TimeLog guardrail flags time booked while absent.** Switch it on under the TimeLog booking
  guardrails, and a booking on a day the person has a vacation, sick or training absence surfaces as an
  insight naming the person, how many such days there were and the largest booking. Absences of type
  "other" are not counted. Like the other guardrails it is off by default and blocks nothing; it checks
  only people linked to a resource.

### Fixed

- **Clicking a dialog's or pane's resize corner without dragging no longer saves its size.** Every
  resizable dialog and pane saved its size on any press and release of that corner, so a click froze it at
  the size it had at that moment. Only a real resize is saved now.

- **A Jira sync no longer undoes changes you make while it runs.** A sync that pushes local changes
  to Jira waits on Jira for each one, and anything you edited, added or deleted in the task list during
  that wait was overwritten when it finished: an edit reverted, a new task vanished, a deleted task came
  back. The sync now merges its results into the list as it is when it finishes, and keeps your changes.

- **A dialog that opens on a text field keeps the cursor there.** Renaming a document or adding a linked
  task now leaves focus in the field, so you can type straight away; until now focus moved to the
  dialog's help button as it opened, so typing went nowhere until you clicked the field. Closing either
  dialog now also puts focus back on the button that opened it; it used to drop to the page.

- **A name containing `$` sequences (such as `$$` or `$&`) or `{1}` is now shown as typed in every
  message.** A `$` sequence in any value of any message was expanded, so "US$$5" showed as "US$5"; and a
  value containing `{1}` that came before a later value had that value inserted into it, so a board lane
  for a person named "Team {1}" was announced as "Team To Do – {1}". The "Add as resource" row of the
  person picker now reads the same way.

- **Planning resource allocations with AI now tells you how many changes it applied when some were
  skipped.** When some of the chosen cells had changed since the proposal, the notice reported only the
  applied changes and hid that some were skipped. One notice now gives both counts.

## [1.17.0] - 2026-10-10 "Mankell"

A feature release. The start screen offers an "Explore the demo" card that opens a sample project
with the guided tour; with Turso connected, the demo comes with a weekly Trends history that has no
gaps, and Trends now labels only as many points as fit along the axis. The desktop app's update window
shows formatted release notes, and installing and updating say up front that they take a while. Icon
buttons, fields, menus and badges across the app follow the app standard, and the version-name field in
History has an accessible name. The demo's week-aligned Trends history passed a live Turso check in CI,
run on the pull request that adds the live-Turso workflow; that workflow is not part of this release.

### Added

- **Explore a demo project from the start screen, the guided way.** The start screen now has an
  "Explore the demo" card that opens a sample project with the guided tour. Without Turso it says
  that Trends needs Turso and offers a guided setup first, then offers the demo again once Turso is
  connected. The Projects panel has an "Explore a demo project" button as well; it never replaces
  a project kept in browser storage, and is disabled while one exists.
- **The demo project comes with a Trends history.** When Turso is connected, the demo is created in
  your Turso database with weekly snapshots from March to September already in place, so the Trends
  view has something to show on the first visit. The history is an estimate: effort is not dated per
  task, so the early weeks are reconstructed, not recorded.

### Changed

- **The desktop app's update window shows formatted release notes.** Headings, bullet lists, bold text and
  code now appear as they do on the releases page, instead of one run of plain text. The window now shows
  notes up to 100,000 characters instead of 20,000; the 1.16.0 notes alone ran to about 34,000.
- **Installing and updating the desktop app now say that they take a while.** The installer opens with a
  welcome page saying that installing takes a few minutes and the window may seem frozen, and the update
  window says the same before you choose to download, alongside the existing note in "Update ready".
- **Icon buttons and glyphs follow the app standard (§688, §689, §694).** The settings, export, version and template
  buttons in the header, and the workspace collapse toggle, use the standard icon button: 32px instead of 36px,
  and the export, version and template icons are a shade lighter, like settings. In every dialog header the
  help, reset-size and close buttons share one standard size (28px). Close, remove, more-actions and move buttons, the Jira and snooze disclosure arrows and the
  ✓ and ⚠ status marks now draw icons instead of text characters. The Ask Claude edit window opens like every
  other dialog; Escape still closes only it when it sits over another dialog.
- **Buttons, fields, menus and badges follow the app standard (§684–§687, §690–§693, §695).** Every checkbox
  and radio button uses the standard control and shows the green focus ring. Small form fields are 30px tall,
  the height of the small buttons beside them, so toolbar searches and buttons line up; read-only,
  over-allocated and override cells keep their grey, pink and purple through shared field states. The green
  buttons (Save as template, Apply template, Mode's Save, Add job, the integration acknowledgement and Send
  inquiries) share one style with dark-blue text, which is now readable in every dark scheme. Popover menus
  share one item size, clickable table cells share one hover outline, inline links share one look (Trends'
  Set as baseline is dark blue, not green), and the remaining near-size buttons, pills and counts use the
  standard sizes. Reports' "Add report" is a "+ Add report" button with a menu, like the other panes' Add
  buttons.

### Fixed

- **The demo's Trends history has no gaps, and the start card quotes the weeks it really stores.** The
  seeded weekly snapshots moved by whole months, so each one landed on a different weekday: some weeks
  were left empty and drawn as gaps, and others held two snapshots, one of which was dropped. They now
  move by whole weeks and end in the week before the demo is created, so the live snapshot follows on
  without a gap. The card now quotes the number of weeks the demo stores.
- **Trends charts label only as many points along the bottom axis as fit without overlapping.** With
  more snapshots than that, every label was drawn and they overlapped into an unreadable band. That is
  five weekly labels, four daily ones and six monthly ones; the first and last points are always
  labelled.
- **The version-name field in History has an accessible name.** The field that names a version after
  "Save version now" had only a placeholder, which screen readers are not required to read as its name. It
  now carries the same words as its name.

## [1.16.0] - 2026-10-09 "Rankin"

A feature release. Long task lists, Gantt charts, swimlanes, activity logs and Kanban boards stay
responsive on large projects. Exports and documents gain the budget forecast, and Word files get the
project branding, real lists and readable tables. The AI assistant can read RACI assignments and the
budget forecast, and its proposed tasks carry an owner, priority and group. Screen readers tell
same-named rows apart in 32 more places, most small buttons now use the app's standard button, and
Next.js 16.3.8 closes six advisories. A large batch of defect fixes covers templates, Turso images,
notes, Jira sync, Word export and the activity-log download.

### Added

- **Long task lists stay responsive (§5).** Above 200 visible rows, the Open Points table draws only the
  rows near the screen. At about 1000 tasks, opening the table went from 8.3 s to 1.8 s in our
  measurement; searching and changing a status got faster too, but less (about 2x and 1.6x). Printing still
  prints every row in the browser, a deep link still scrolls to its row and flashes it, and an edit
  you have open in a row is kept when you scroll that row out of view. One trade-off: the browser's own find (Ctrl+F) only sees the rows
  currently drawn, so use the table's search box to find a task in a long list. Up to 200 rows the
  table works exactly as before.

- **Branded Word files (§512).** Exported Word files, both the project export and downloaded
  documents, now have a header with your logo and the project name and a footer with the page number
  ("Page 2 of 5"). A logo Word cannot show, such as an SVG, is left out and the name stays.

### Changed

- **Large Gantt charts, swimlanes and activity logs stay responsive (§5).** Above 200 rows the Gantt
  draws only the rows near the screen: at about 2000 tasks it now opens in about 7 s instead of over a
  minute, and a search keystroke takes under 2 s instead of 20. Dependency arrows to rows off screen
  still show, a row you are dragging stays put, and printing still prints every row. The Swimlanes view
  shows 100 cards per person and status, and the activity log 100 rows, each with a "Show more" button;
  printing shows everything, and the activity log's search, filters and sort still cover every entry.
  As with the task table, the browser's own find (Ctrl+F) only sees the rows and cards currently drawn,
  so use the view's search box to find something in a long list.

- **Two tasks are linked by at most one dependency type (§135).** A second link between the same two
  tasks with a different type (for example both finish-to-start and start-to-start), which could arrive
  from an import, a hand-edited file or the AI assistant, was invisible in the task editor and could not
  be removed on its own. The first link is now kept and the other dropped when the project loads or is
  written to, and a load that drops one records it in Settings → Diagnostics. Picking a different type
  for an existing successor in the task editor changes its type and says so.

- **Five more buttons use the app's standard button (§102):** the task editor's Delete, the Cancel in
  type-to-confirm dialogs, and the buttons in the Outlook calendar import summary.

- **The action buttons and small chips use the app's standard button (§102).** On Next actions and the
  Dashboard, the top action's buttons are larger, and each row's buttons and chips are a little taller (30
  instead of 26 pixels), with the standard border and fill instead of blue text; the AI suggestions' Open and
  Discuss match them. The same applies to the buttons inside the Reschedule, Escalate and Re-baseline pop-ups,
  Clear selection in the bulk-edit bar and in TimeLog, Clear in the Documents filter, the hidden-tiles toggle
  on the Dashboard, the learning pill, Edit, Resolve, Reopen, Cancel and Save in the blocker log, the
  SharePoint picker's Open, Use this folder and Select, and Create mitigation task in the RAID editor. Delete
  in the notes log, the blocker log and scheduled jobs, and Remove in TimeLog now use the pink delete style;
  Delete selected in Resources keeps it and grows to match the buttons beside it. Most of the app's other
  small buttons follow: the empty-state and coaching actions, the chat prompt chips (now square-cornered,
  without the blue tint), the Knowledge source button, the stakeholder map chips, the Dashboard's tip, delta
  and milestone chips, Edit and Cancel in the notes log, Add as resource in the workload, RACI's Clear filter,
  the RAID editor's "caused by this" chips (without the purple tint), Add email, the rollup toggle, TimeLog's
  Load my projects and Clear link, Accept on a weight suggestion, Show more on a scheduled job, a task row's ⋮
  and its Send inquiry envelope (the Open Points actions column is a little wider to fit them), Restore this
  in version history, Add in the notes and blocker logs, Clear log in the activity log and Delete selected in
  Trends. The workload's hours buttons and absence chips, RACI's person-filter chips and the read-only chips
  on the stakeholder map and the milestone strip grow to the same height.

- **Eighteen more buttons use the app's standard button (§102):** TimeLog's Fetch, Refresh, Refresh &
  re-apply and Apply to budget, which also gain a background and hover; Reset filters in the Gantt chart,
  the Change log and the RAID log; the Resources calendar's Outlook import; both Reset learned data buttons,
  the turn-on-learning suggestion and the Learning insights Back button; Cancel in confirmation dialogs and in
  the import wizard's loading window; the Simple and Advanced mode presets; the project switcher, which now
  looks like the app's other secondary buttons; and Delete on a saved template, which now uses the pink
  delete style. The
  "+ Add" row under the task list and the RAID log is now one shared control. The Learning insights view's
  Back and Reset learned data now show a focus outline when reached by keyboard.

- **The task editor's notes log opens in the floating window, as in the Change and RAID editors.**
  The task editor showed the log inline; it now has a "Notes log (n)" button that opens the floating
  notes window beside the editor. As before, a note added there is saved at once and kept if you cancel
  the editor, and the button is disabled for a task that has not been saved yet.
- **Big Kanban boards open faster (§5).** On the Open Points board, each status column now shows up to 100
  cards, then a "Show more" button that names the column and how many cards are hidden. The count in the
  column header is still the full count. A link to a task further down a column opens the column far enough
  to show it, and printing the board still prints every card.
- **AI-proposed tasks can carry an owner, priority and group (§445).** When the new-project wizard asks the
  AI to propose starter tasks, it can now give each one an assignee, a priority and a group. Before, the
  wizard was told to name owners but had nowhere to put them on a task.
- **Word lists are real Word lists (§154).** Bulleted and numbered lists in exported Word files and in
  documents downloaded as Word now use Word's own list numbering, so they renumber when you edit them
  and take Word's list styles. Each numbered list starts at 1. Checklist items keep their box.
- **The AI assistant says where to change a RACI (§237).** Chat cannot set RACI assignments. Asked to, it now
  points you to the RACI view, where you edit the grid or use Suggest RACI, instead of reporting a change it
  could not make.
- **Screen readers tell same-named rows apart in 14 more places (§316).** Where two rows share a name, such
  as two untitled chat threads, a recurring committee meeting, two new scheduled jobs or two pasted
  `image.png` attachments, each row's buttons and fields now add a number, "(1)" and "(2)", so they no
  longer all sound the same. Some names also say more even when nothing repeats: TimeLog projects
  include their project number, a knowledge card's source button names the card's document, its link
  says it opens in a new tab, and the budget bucket's resource checkboxes say which allocation they
  belong to.
- **Screen readers tell same-named rows apart in 18 more places (§669).** The same fix now covers the
  rarer cases: two projects, stakeholders, contacts, templates, colour schemes, AI guides or SharePoint
  sites with one name, two report versions saved at the same time, two rate-card roles on one discipline
  and grade, and more. Each day of an absence in the resource calendar now also says whose absence it is
  and which day it is.
- **More icon buttons show a tooltip (§109).** The move and remove controls of document bullet lists, the
  remove-column and remove-row controls of document tables, the document block menu, the AI chat thread rename and delete buttons, and the clear button for an
  imported file in the new-project wizard now show their name when you hover over them.
- **Exports include the budget forecast (§545).** PDF, Excel, PowerPoint and Word exports now have a
  Budget forecast section: budget, actuals and remaining, the forecast at current pace and at current
  efficiency (hours beside the euros) with their variance, the gap between the two forecasts, the
  average booked rate and, for fixed-price work, a note that the client price does not change. It is on
  by default and can be switched off in Settings → Export. It is left out when the budget module is off
  or there is no forecast yet. CSV and Markdown exports do not include it.
- **Documents can embed the budget forecast (§545).** A document's data section can now be "Budget
  forecast", in the block editor and when the AI assistant writes a document. It shows the same
  figures as the exports, live in the preview and in every download format. It shows nothing when
  the budget module is off or there is no forecast yet. Open a project containing such a
  document only in this release or later: an older version drops the block when it loads the project,
  even if nobody opens that document, and saves the project without it.
- **Export and document file names start with the project code (§509).** When the project has a
  code, exported files are named `aipm-cockpit-project-<code>-<name>-<date>` and downloaded documents
  `<code>-<title>-<date>`, so files from different projects do not collide in one folder.
- **The AI assistant can read RACI assignments (§237).** Asked who is Responsible, Accountable,
  Consulted or Informed for a milestone, the assistant can now answer from the stakeholder list
  instead of saying it cannot see the RACI matrix. It still cannot set an assignment from chat;
  use Suggest RACI on the RACI view for that.
- **Download the activity log for an internal audit (§510).** In expert mode, Settings → Storage
  can download the activity log as a JSON file marked internal, including the old and new value of
  every recorded change. On a shared Turso database with several projects it covers every project,
  archived ones included; otherwise it covers the project open now. It is meant for internal audits
  and is not access control: anyone with access to the storage can read the same data.
- **Word export is easier to read (§512).** In Word files, each table now shows the columns a
  reader needs (for tasks: id, name, assignee, status, priority, dates, group, blockers and
  description) instead of every stored field, and column widths follow their content instead of
  being equal. This applies to the workspace export and to registers embedded in a document.
  CSV, Excel, PowerPoint and PDF exports keep every column.
- **A version kept after a save conflict can be restored (§655).** When a save was refused
  because the project changed in another tab or on another device, the notice listing the kept
  "not saved (conflict)" version now offers Restore for the project you have open. After you
  confirm, the version you had open is kept in the same notice first, so you can switch back,
  and the restored version is saved.
- **Voice commands the app does not know go to the AI assistant (§519).** With the AI
  assistant on, a spoken command that is not one of the fixed voice commands is put into the
  assistant's message box for you to check and send, instead of showing "Didn't understand".
  The app switches to the AI assistant view to show it. With the assistant off, nothing changes.
  Anything you had already typed there is kept.
- **RACI chips press like buttons (§110).** All six RACI picker controls (the collapsed
  chip, R, A, C, I and clear) now give the same press feedback as other icon buttons. The
  clear chip is now a shared `IconButton` and still renders as the same 20px circle.
- **New-project wizard without AI (§523).** With the AI assistant off, the wizard opens on the
  details step and never shows its "describe it" step. The details step now says that the AI
  assistant can draft a project from a document or a description, and how to turn it on.
- **The AI assistant knows the budget forecast (§545).** The project health snapshot the AI
  assistant reads now includes the budget forecast: where the budget lands at the current pace
  and at the current efficiency, the gap between the two, the role driving any rate difference,
  and the latest budget changes. It also tells the assistant that its earned-value indices
  measure task effort in hours, not money.
- **The "N changes" badge on a task opens its changes (§481).** Clicking the badge on a task
  row or Kanban card now opens the Changes view showing only the change requests linked to that
  task, the way the RAID badge beside it already opens RAID. A `#id ×` chip in the Changes
  toolbar shows the filter and clears it; Reset clears it too. Screen readers now hear the task
  name with the count, so two tasks with the same number of changes no longer sound identical.
- **The image library shows thumbnails (§482).** Each image in a document's image library now
  shows a small preview beside its name. Thumbnails load as their rows scroll into view, a few at a
  time, so a long library does not fetch every image at once. Scrolling a row out and back in while its image
  is still loading does not fetch it again. Images whose data is missing or whose
  format is no longer supported show an empty box.
- **Matching buttons (§102).** The Resources calendar's previous and next buttons show chevron icons
  instead of ◀ and ▶, and those buttons, the Diagnostics actions, the view hint's dismiss button, a
  swimlane's remove button and the Help button now use the app's shared button styles. So do the
  task editor's Send inquiry, Push to Jira, Jira sync and + Create RAID buttons (with the RAID form open,
  + New linked task now lines up with its Add button), Open Points' Delete selected and Clear
  selection, and buttons in Settings → Next actions, Settings → Templates, Time bookings and the Action
  Center's AI analysis.

### Fixed

- **Saving or deleting a template no longer reloads the app and drops you back on Settings → General.**
  The Templates section keeps its own copy of your settings. Its change made the app treat the unchanged
  storage setting as a new one, reload the whole project and reopen Settings at General. Only the settings
  that actually changed are now passed on. Other views that keep their own copy and save settings (Tasks,
  Resources, Timelog, the budget forecast, the burndown chart, Help, and the AI Assistant and Reports
  settings: AI consent, the chat model and extra reports) could reload the project the same way; only the Templates case was reproduced.

- **Document images no longer go missing after switching projects on single-database Turso storage
  (§207).** With Turso storage and no Turso project selected, switching to another project in the
  project list showed every embedded image as missing until you switched back. Images are now stored
  under one key for that database, and images saved before this change are still found when you open
  the project in the browser they were saved from, as long as its old project is still in your
  project list.

- **The Notes log count in the Change and RAID editors updates while the editor is open.** A note added
  in the floating notes window with the editor open did not change the editor's "Notes log (n)" count
  until you reopened it; the count now comes from the saved item, as in the task editor. If someone else
  deletes the item while its editor is open, the Notes button in the Change, RAID and task editors (and the
  task editor's Blockers button) is now disabled instead of opening a window that closes at once. The
  editor also says why: a banner at the top reports that the item was deleted elsewhere and that your
  changes won't be saved, and a line under the disabled button explains it, read out with the button.
  Saving a task that was deleted elsewhere now shows the same "deleted elsewhere" error the RAID and
  Change editors give; it used to close the editor and drop your changes without a word.
- **Long notes stay reachable (§679, §680).** In the floating notes window, a long new note grew past
  the bottom of the window with no scroll bar. The note box, and the box for editing an existing note,
  now stop at a maximum height and scroll inside, so the notes below stay in view. (In the task editor, a
  long note log could not be scrolled to its older notes; the task editor now opens the floating window
  instead, see the Changed entry above.)
- **The Timelog connection test names the scope in your language (§682).** Settings → Timelog → Test
  connection reported the data scope as the raw words "self" or "org", in English even in the German interface.
  It now uses the same wording as the Data scope list beside it, such as "Whole organisation".
- **Jira keys fit the Open Points ID column (§414).** A task's Jira key badge was wider than the ID
  column, so it spilled into the next column, and dragging the column narrower cut it off. The column is
  now a little wider by default and cannot be dragged narrower than that.
- **The R/A/G status letters are readable (§683).** The small round chips that show a red, amber or green
  rating with its letter drew a white letter that was hard to read on amber and green in every colour
  scheme, and on red in most. Red and green now use a slightly deeper colour behind the white letter, and
  amber keeps its colour with a dark letter, so all three meet the WCAG AA contrast minimum everywhere.
- **The pink count badges are readable (§681).** The small pink counters on the bell and in the sidebar
  drew white numbers on a pink too light for them, worst in the dark colour schemes. Each scheme now
  uses a deeper pink for the badge, so the number meets the WCAG AA contrast minimum everywhere.
- **AI reassignments now show (§375).** Asking the assistant to reassign tasks changed the stored name but
  kept the old person's link to the resource directory and their email address, so every view went on
  showing the old person and status inquiries still went to them. When the assistant names a new person
  without an email address, the task now takes the address of the directory person with that name and is
  linked to them; if nobody in the directory has that name, or two people share it, the link and the old
  address are dropped and the new name shows. That includes an address you typed for someone outside the
  directory: if the assistant gives that person a different name, the address is dropped too (undo in the
  main window brings it back). Changing only the capitals or spacing of a name keeps everything. The
  review card lists the address change. The same applies
  to RAID owners and absences (a reassigned RAID owner also no longer reverts to the old person after a
  reload), and tasks and RAID items the assistant creates are linked to the person they name.
- **A failed Turso project list keeps its error on screen (§678).** In multi-project Turso mode, when the
  project list could not be loaded, the storage banner could disappear again as soon as the workspace
  itself finished loading, and a loading placeholder took its place. The banner, and the red storage
  status, now stay until the project list loads. Dismissing that banner now also holds while the list
  keeps failing; before, the next successful save brought it back.
- **The Reports "By priority" block no longer cuts off its tiles (§677).** At its default height the
  bottom edge of its four tiles was cropped by 5px. The block now grows to fit them, as the "At a
  glance" block already did, unless you set its height yourself from its ⋮ menu.
- **Time bookings no longer contacts Timelog while it is switched off.** Opening the page with Timelog off,
  or on but without a token, sent a request with empty credentials to load the saved customer's projects.
  It now waits until the connection is set up.
- **The classic header's settings cog shows a tooltip (§109).** Hovering it now shows "Settings", like
  every other icon-only button in the app.
- **Tables from attached spreadsheets, Word files and emails keep their columns.** A table cell holding a
  backslash right before a pipe, such as `a\|b`, could split into two columns in what the AI assistant
  read. All three attachment readers now escape both characters (code-scanning alert 41).
- **Undo after restoring a version (§655 follow-up).** After restoring a kept version, or using
  "Restore anyway", pressing Undo could replay an edit made to the other version and mix the two.
  A restore now clears the undo history, and a version already restored or discarded in another
  tab is not applied again.
- **Damaged saved changes, partly readable (§668 follow-up).** A copy of unsaved changes in which a
  whole part could not be read, such as its documents or its list of milestones, was restored
  without that part, and the next save could then remove it. Such a copy is now refused as a whole.
- **Word export of roles (§512 follow-up).** Roles tables in Word show discipline and grade names
  instead of internal numbers.
- **Internal activity-log download (§510 follow-up).** The file now also flags the open project
  when its stored activity log could not be read, so an empty list does not look like no activity.
- **Damaged unsaved changes are no longer restored as an empty project (§668).** If the copy of
  unsaved changes kept from your last session was damaged, reloading the page could restore it as an
  empty project without asking, and "Restore anyway" could do the same. A damaged copy is now never
  restored: your project stays as it is and a message says so.
- **Imported colour themes keep readable status text (§239).** A colour theme imported from a
  file could set its own status-text and accent-text colours below the contrast the app needs on
  cards. Those colours are now darkened (or, on a dark theme, lightened) just enough to read,
  keeping their hue where that is enough, and replaced by a readable colour where it is not;
  colours that already pass are kept exactly. The theme files are unchanged, but the shipped
  Petrol, Mockup and Beacon themes now display slightly different status text; the built-in
  schemes do not change.
- **A withheld deletion can be discarded (§629).** When saving pauses because a large deletion
  was withheld, the banner now offers "Discard this deletion", which reloads the project from
  storage after asking. Its messages used to say "reload the page", which did not help when the
  deletion came from unsaved changes restored after a reload: the page reload restored them
  again and saving paused again. The messages now point to Discard.
- **Budget hours cells read out a code (§109).** Screen readers announced each Budget and Actual
  hours box in the Budget view by an internal code such as "budget-1-3-2026-01". They now hear
  the label, the bucket, the role and the period, for example "Actual – PAM – Consulting Senior –
  2026-01", in English or German.
- **A task filter left over from another project (§481).** Opening RAID or Changes from a task's
  badge and then switching project kept filtering the new project's register by a task number that
  belonged to the old one. The filter now ends when you switch project. Its `#id ×` chip is also
  announced as "Clear task filter" instead of "Reset filters", which it never did.
- **Switching project during a Jira sync (§667).** A sync or a conflict resolution that was still
  waiting on Jira when you switched project went on to write the previous project's tasks, status
  changes and sync conflicts into the project you switched to. It now drops its result instead.
  A resolution that was already running pushes no further rows to Jira after the switch, and the
  sync conflicts window no longer reopens showing the previous project's conflicts.
- **Sync during a conflict resolution.** "Sync with Jira" and "Apply choices" in the sync
  conflicts window no longer run at the same time: whichever starts second does nothing. Before, a
  sync started during a resolution could have its new conflicts cleared when the resolution
  finished. While a resolution runs, the conflicts window cannot be closed, and its close button,
  "Defer (resolve later)" and "Apply choices" are disabled.
- **Sync progress during the module download.** Both "Sync with Jira" buttons show "Syncing…" and
  are disabled from the click, including while the Jira module is still downloading. A failed
  download still turns them back on.
- **A failing Jira query.** An error while building the Jira search query from the settings now
  ends the sync with an error message instead of an unhandled error and no message. This changed
  in 1.15.0 without a note. The message shown is the "Couldn't reach Jira" one, which names the
  connection rather than the settings.
- **A RAID item can no longer be caused by itself in a loop (§674).** The edit window always refused a
  cause that closes a loop, but the AI assistant, inline AI edits, imports, loading a file and applying a
  template could store one, such as A causes B and B causes A. When an edit, the AI assistant or a
  template would close a loop, the app now refuses the new link and keeps the links already stored.
  When a loaded or imported file already holds a loop, one link of it is removed on load. Both are
  noted in Settings → Diagnostics.
- **Labels that differ only in case are one filter option (§675).** "API" on one task and "api" on
  another used to give two label options that filtered the same rows. The option now uses the spelling
  most tasks carry.
- **A group, label or assignee named like a filter option filters by itself (§676).** A group named
  "All" used to clear the filter instead of selecting that group. A value that reads like one of the
  fixed options, such as a group named "No group", is now shown in quotes so the two can be told apart.
  Saved views keep working.

### Security

- **Next.js 16.3.8.** The version in use, 16.3.6, fell inside six advisories, the worst high
  severity (GHSA-cjq9-62q9-8jv4, server-side request forgery in image optimization); the others cover cache
  poisoning of static and incrementally regenerated pages, draft content leaking through `use cache`, and
  information disclosure in metadata image routes and the development server. `next` and
  `eslint-config-next` move to 16.3.8, the patch release that fixes all six.
- `sharp` moves from 0.35.4 to 0.35.5, closing a high-severity issue in its bundled librsvg
  (CVE-2026-96889). The advisory was published after the previous release. sharp reaches the
  app through Next.js, so the fix raises the version it is held to in `overrides`.

### Development

- **Image samples for the Office and PDF check (§219).** `npx jiti scripts/sample-image-exports.ts <dir>`
  writes 15 Word, PowerPoint and HTML samples for the manual image check in `docs/eye-verify-batch-19.md`
  (two images, the export budget, a missing image, WebP, deck length, a reused image), each through the
  same per-format image rules a real download uses.
- **Smaller task manager (§491).** The reminder banners moved to `use-reminder-banners.tsx` and the task
  editor's footer buttons to `buildTaskEditorChrome`, then the project menu's Save-as-template and
  Apply-template actions to `use-template-actions.ts`; `task-manager.tsx` went from 2535 to 2408 lines,
  and its size baseline was lowered to match.
- **Weekly release notes (§527).** `npm run release-notes` prints user-facing notes for a date window
  (the last seven days by default) from the CHANGELOG versions dated in it.
- **IndexedDB stores come from one list (§99 follow-up).** `openIdb` now creates every record store
  listed in `src/app/idb-layout.ts`, the list the e2e seed also uses, instead of naming them one by one, so
  a store added to the layout cannot exist in e2e runs while missing in a real browser. A new test pins it.
- **Tooltip ratchet (§109).** `npm run tooltips:check`, a `static` gate, fails when a file under `src/app`
  gains an icon-only button with no hover tooltip (`title`) beyond `docs/baselines/untitled-icon-buttons.json`.
  It reads the TypeScript syntax tree, so comments can no longer confuse it.
- **The e2e seed covers every stored slice (§99).** `e2e/seed.ts` now takes its IndexedDB stores and
  keys from `src/app/idb-layout.ts`, the list the browser backend uses, instead of two hand lists that had
  fallen behind, so the steering committee, knowledge items, calendar meetings and activity log reach the
  e2e app too. A unit test fails when a new slice is added without seed data.
- **The desktop sign-in popup has a unit harness (§547).** Its auth-flow state machine and the
  Electron events that drive it moved from `desktop/src/main.ts` into `desktop/src/lib/auth-flow-tracker.ts`,
  with tests that replay the three review-found sign-in bugs (M-C, m1, m2); each fails if its fix is reverted.
  No behaviour change.
- **Recent closures are status-checked (§429).** `followups:status:check` now also reads the
  `**Status:**` line of a register entry closed on or after 2026-10-04: it must open with CLOSED, carry a
  date and cite an executed command, or, for a decision closure, open its reason with `owner decision <date>` (a real date).
  Earlier closures stay unchecked by design.
- **The axe guard checks the checkout (§58).** A dev server stamps `data-checkout` (a short hash
  of its working directory; absent in production) and the a11y suite's guard refuses a reused dev
  server started from another worktree, not only one on another version. A server with no
  `data-checkout` (a production build, or a dev server from before this change) is refused too,
  unless the run sets `PLAYWRIGHT_NO_WEBSERVER` to scan an external server on purpose.
- **Generated samples are checked (§238).** `sample-workspace-big.json` and `-huge.json` are now
  compared against a fresh regeneration from `sample-workspace-small.json` by a unit test.
- **`IconButton` shapes and an `xs` size (§110).** `IconButton` takes a `shape` (`square` or
  `circle`) and a fixed 20px `xs` size, so a round or compact control no longer has to be
  hand-rolled.
- **Import cycle removed (§92).** `StorageConfig` and `defaultStorageConfig` move to a leaf
  module, `storage-config-kind.ts`, which breaks the `settings-types` ⇄ `workspace` ⇄
  `document-model` cycle. `workspace.ts` re-exports both, so no import path changes.
- **`task-manager.tsx` size baseline lowered (§491).** Its `size:check` entry drops from 6040 to
  3467, the file's current length, so the ratchet fails on any growth again.
- **Test name checks read the real accessible name (§279, §308).** The shared test helper behind
  the duplicate-name and toolbar-order checks now computes each control's accessible name with
  `dom-accessibility-api` (a new dev dependency), so a `<label for>`, `aria-labelledby`, `title` and
  hidden content count the way a screen reader hears them.
- **A weekly run on a future date (§149).** A new weekly CI job runs the unit tests with the clock
  400 days ahead (`VITEST_CLOCK_OFFSET_DAYS`), to find tests that only pass while a hardcoded date is
  still in the future. It is not a required check.
- **A CHANGELOG line is now required (§527).** CI fails a pull request that changes app code without a
  line in `CHANGELOG.md`, unless it carries the `no-changelog` label (`npm run changelog:check`).
- **CHANGELOG check and future-clock run, tightened (§527, §149).** A `CHANGELOG.md` change now counts only
  when it adds a line. The weekly future-clock run moved to its own workflow (`future-clock.yml`), so
  it can be started alone, and it annotates each failing test.
- **Code tidy after batch 4 (§149, §491, §668).** Statements packed onto single lines to stay under the
  file-size limit are split back out in `use-storage-backend.ts` and `task-manager.tsx`; a 39-line comment
  moved from `task-manager.tsx` to `docs/AGENTS/storage.md`, and the file's size baseline followed it down to
  3435. A new test pins that a journal list losing only some rows is still accepted with its valid rows.
  §149 is closed: the suite passes with the clock 400 days ahead.
- **Insight lifecycle moved out of `task-manager.tsx` (§491, §458).** The insight detect → reconcile runner and
  the acknowledge, act, logged-as-RAID and dismiss handlers move, unchanged, to a new hook,
  `use-insight-lifecycle.ts`, with its own handler tests; the file's size baseline follows it down to 3182.
  §458 is closed: the help-popover Tab test flake was already fixed by waiting for the dialog's initial focus.
- **Outlook import flows moved out of `task-manager.tsx` (§491).** The Outlook contacts and calendar import
  flows move, unchanged, to a new hook, `use-outlook-imports.ts`, with its own tests; the file's size baseline
  follows it down to 3066.
- **Portfolio project wiring moved out of `task-manager.tsx` (§491).** The multi-project handlers, the
  mode-aware project lists and the key-facts snapshot effect move, unchanged, to a new hook,
  `use-portfolio-projects.ts`, with its own tests; the file's size baseline follows it down to 2928.
- **Dependencies.** jsdom 30.1.1 (from 29.1.1), with Vitest and `@vitest/coverage-v8` 5.0.3.
  Vitest 5.0.2's `URL.createObjectURL` shim for jsdom cannot read a jsdom 30 Blob, so jsdom 30
  needs 5.0.3.

## [1.15.0] - 2026-10-03 "Cornwell"

A feature release. Indian rupee (INR) is now a supported budget and plan currency, a task's
blockers become a dated log with a counting badge, the guided tour grows from a few tours to a
full catalogue, and the AI assistant's `list_allocations` tool can be scoped to chosen resources
and a period. Jira responses are now validated before they are used, and a large batch of
defect fixes covers saving between windows, undo, exports, translations and documents. Projects
that use INR or the end-to-end contract type should only be opened in this release or later; see
Notes.

### Added

- **INR budget currency (§477).** Indian rupee is now a supported budget and plan currency
  alongside EUR, USD and GBP.
- **End-to-end contract type (§488).** A budget bucket can be "end-to-end": a fixed-price
  contract under end-to-end responsibility. See Notes for older builds.
- **Blocker log.** A task's blockers are no longer one free-text field. They are a dated list of
  entries, opened from a badge with a counter in Open Points (or from a "Blockers" button in the
  task editor) and edited in a floating window, the same way the note log works. Entries can be
  added, edited, resolved, reopened and deleted, and resolved blockers are kept as history. Text
  written elsewhere (the AI assistant, bulk edit, Clear blocker, templates) goes through the log,
  and older blocker text loads as one open entry. Blocker changes are not undoable, like notes.
  The log is saved on every storage backend; an older build drops it when it saves (see Notes).
- **Guided tour expansion.** Five new tours (Working faster, Resources, Budget and changes,
  Documents, Help yourself) and fuller existing ones: Getting started points to the other tours,
  Planning opens the real Gantt view, Stakeholders gains RACI and map steps, and Reporting gains
  insights, learning, activity, trends and history. A tour now skips views the current storage
  backend cannot show, such as the Turso-only ones on a file project, and the spotlight follows
  the control after "Show me".
- **Scoped `list_allocations` in the AI assistant (§12).** The tool takes optional `resourceIds`,
  `periodFrom` and `periodTo` filters, applied before the 200-cell cap, and echoes the scope it
  applied in its answer.
- **Linked-task search in the milestone editor.** The list of tasks linked to a milestone can be
  filtered by `#id name`; a ticked task hidden by the search stays linked.
- **Calendar keyboard moves (§10).** A keyboard move or resize now previews where it will land.
  In the day grid, a task or absence outlines its target cells and the announcement says which
  dates it lands on, and which person when the move reassigns it. In the meetings band, a meeting
  outlines its target day and the announcement says which day.
- **Contact persons (§537).** A project's contact persons have ids and can be edited in place.
- **AI recommendations for resource insights (§360).** An insight about a resource now gets an
  AI recommendation. It sees the person's job title, department, company, external flag and
  active flag; free-text notes about a person are not sent.
- **Scrolling update notes in the desktop app.** "Update available" is now a small window with
  the release notes in a scrolling box, the same three choices, and a fallback to the native box.
- **Screenshots in the README.** A gallery of sixteen screenshots of the demo project.

### Changed

- **Jira responses are validated (§7 B4).** Every response from Jira is checked with `zod`
  schemas. A malformed response envelope shows "Malformed Jira response". A malformed issue in a
  list is dropped and logged, so one bad issue cannot stop a sync or unlink any task.
- **Plural wording (§450, §415).** Messages that said "1 tasks" or used "(s)" now use a proper
  singular in both languages, and the activity log and the view digest sent to the AI follow
  suit. A test keeps "(s)" plurals out of both dictionaries.
- **Undo labels (§132).** An edit of several unnamed rows is labelled "Edit 3 tasks" rather than
  "Edited 3 items".
- **Dark-theme text (§40).** Text colours that had a single mode now have dark companions.
- **Change decision maker (§446).** A change's "Decided by" field is now labelled "Decision
  maker", and its hint and the AI assistant's tool description say it may be named at any
  status, before the decision is made.

### Fixed

- **Saving between windows (§656, §666, §659, §28, §37, §211, §133).** Two windows that derive
  the same content save it once instead of pausing. A change from another window that arrives
  while a save is queued or running is deferred, not ignored. A window's project switch compares
  against its own file binding. Rich fields are sanitised after a CSV, Markdown or Turso load,
  RAID text gets length caps, an older `document_assets` table in Turso is rebuilt, and a
  dependency left dangling by a redo is repaired.
- **Undo (§177, §299, §134).** More whole-row edits now undo field by field, undo and
  redo rows carry the delivered state they reverse, a composite undo with an unflagged primary is
  refused, and a task delete's undo restores links to a re-numbered task correctly.
- **Notes and blocker windows (§662, §664).** They close when their task, RAID item or project is
  gone, and legacy blocker text gets the same date on every load.
- **Block editor and rich text (§188, §186, §190, §158, §16, §38, §198).** The refusal notice
  clears on a new edit, dictation into a rich field keeps its formatting, and a block delete
  confirms and checks against the block whose menu was opened, not one that slid into its place
  before the click, among other editor fixes.
- **Templates (§298, §228).** A template keeps a long rich note rich, applying a template cleans
  every part of it the way a reload does, and a proposal saved as a template keeps its people.
- **Exports (§156, §157, §94, §153, §222, §155, §217).** Lists keep their numbers and indentation
  around quotes, code blocks and headings, PowerPoint budgets slides by wrapped lines with compact
  summary and paginated detail slides, images scale to fit, Word tables no longer name an
  undeclared style, and an image used many times is stored once in Word and PowerPoint files.
- **Budget (§473, §665).** Rates follow the plan currency, and the cumulative burn-down's join
  label no longer overprints the baseline label.
- **Column widths (§52).** A stored width equal to the current default is no longer treated as a
  manual drag, so tables follow later default changes. A migrated Open Points name column stuck at
  200 flexes again.
- **Deep links (§536).** A link opened in classic layout is no longer honoured on a later
  switch to the modern layout, so the current view stays.
- **IndexedDB plans (§470).** A stored plan with an out-of-range granularity or one unreadable
  date is coerced field by field on load.
- **AI assistant (§440, §350, §173, §174).** Create cards list every field and say which were
  refused. An insight recommendation snapshots the items it is based on, so an edit made while
  the model answers is refused at confirm instead of being overwritten. After the chat history
  failed to load, the assistant is no longer pointed at earlier conversations it cannot search
  (§173). While the history is still loading, it is told it cannot look instead of being told
  that nothing was discussed (§174).
- **Accessibility (§331, §147).** One-of-N groups have real radio semantics, and read-only
  checklist items read as "checked" or "not checked" ("abgehakt" / "nicht abgehakt") to screen
  readers, in the app and in the standalone HTML and PDF export.
- **Suggested actions.** Chips that open nothing are no longer shown.
- **Note log beside an editor.** The notes window stays usable next to an open editor, and a
  click on it no longer closes the editor.
- **Operating-guide warning.** A fresh install no longer shows the size warning.
- **AI eval robustness (§455).** The evaluation tooling tolerates unexpected block types and
  cuts error details without splitting a character.
- **Jira module download.** A failed download of the Jira module no longer leaves Jira settings
  and sync broken until reload; it retries on the next use. Jira settings, a sync and resolving
  sync conflicts show a message that says the module could not be loaded (settings used to show
  the raw browser error; sync showed nothing), and a user-search response can no longer
  overwrite a newer search or refill the list after the search ended.
- **Double Jira sync.** A second click on "Sync with Jira" while the Jira module is still
  downloading no longer starts a second sync, and a second click on "Apply choices" in the sync
  conflicts window no longer runs the resolution, and its pushes, twice.
- **Push to Jira.** A failed download of the Jira module during "Push to Jira" no longer leaves
  that task stuck as pushing until reload; it shows a message and the next push tries again.

### Security

- **Diagnostics redaction (§608).** A long run can no longer backtrack quadratically, and a
  token cut at the scrub window is redacted whole.
- **Linear parsing (§578).** HTML-to-text, narrative checks, RAID escalation text and the
  fenced-JSON reads in Markdown files no longer use patterns that can backtrack quadratically.

### Development

- **Internal refactors, no behaviour change.** The task and project forms share one `Field`
  (§7 A1); the three-way column-reset chains are one `useResetAllColumnWidths` (§7 A3); report
  sort callbacks use a typed `sortValueGetter` (§7 A4); the budget bucket card leaves
  `BudgetPanel` (§274); RAID handlers move out of `useResourcePlanner` (§61); and the Resources
  panel memos can now skip re-renders (§1). The three project-form tooltip triggers are named
  by their own hints.
- **Control characters (§201).** `jira-api.ts` no longer contains a raw control byte: its
  delimiter is now written as an escape, with no behaviour change. A test now rejects any raw
  control byte in the tree.
- **Help deep link (§489).** The floating help menu accepts a request to open at an entry, as
  the Help view already does. Nothing calls it yet.
- **Dependencies.** `zod` is now a runtime dependency, loaded lazily so it stays out of the
  startup chunk; electron-builder 26.17.0 and a CodeQL action bump.
- **Register.** Many follow-up entries were closed, many as already fixed, on CI history or
  by owner ruling. New guards and tests pin the closed defects.

### Notes

- **INR budget currency (§477).** An older build (1.14.3 or earlier) does not know INR. It loads
  an INR bucket or plan as EUR with the same number, and its next save stores it that way. Update
  every client that shares a project, especially a Turso one, before using INR.
- **End-to-end contract type (§488).** An older build does not know the type and reads such
  a bucket as time-and-material, and its next save stores it that way. Open a project that uses
  it only in this release or later.
- **Blocker log.** An older build does not know the log. Turso (both layouts), CSV and Markdown
  files predate it, so an older build's save drops the entries and keeps only the blocker text.
- **Owed checks.** A package that reuses one image should be opened in Word, PowerPoint and
  Pages (§219).

## [1.14.3] - 2026-10-01 "Deaver"

A maintenance release. Two tabs or windows saving the same project no longer overwrite each
other: a save over a newer version now pauses and asks what to do. This is tested in the
browser with browser storage; SharePoint and Turso projects are not yet verified on a live tenant
or database, and the new banner's dark theme is not yet eye-checked. Also fixes to tab sync, the
AI key, chat attachments, Turso saves and SharePoint file names, and a security update to Next.js.

### Fixed

- **Two tabs saving the same project.** When the stored project has changed since this tab loaded
  or last saved it, the save is now refused instead of overwriting the newer version, and the tab
  shows "Saving paused" with three choices:
  - **Reload** loads the stored version and drops your unsaved one;
  - **Overwrite** saves your version over it, and is refused if the other version changed again;
  - **Download my version** saves your version to a file and keeps the pause.

  This covers browser storage, local files, SharePoint and Turso. If the window closes while saving
  is paused, your unsaved version is kept in the browser and listed as "not saved (conflict)" with
  Download and Discard; it cannot yet be restored in the app. Switching project is refused when
  those edits cannot be kept, so you stay on the project behind the banner. Some cases still pause
  when nothing conflicts, though nothing is lost: after a failed or refused load (until Reload
  project), when you open a file that a registered project already uses, when two windows each
  pick the same file, and when two tabs start at the same moment.
- **One window per file.** A window on a local project file keeps saving to the file it opened.
  Before, switching project in another tab could redirect this window's saves to a different file.
  Windows on the same file keep in step; windows on different files no longer do. Browser storage
  is still one store for the whole browser, so all its windows keep in step with each other.
- **Tabs on different projects.** With one project open in one tab and another project in a second
  tab, an edit in the first could replace a list in the second, whose next save then wrote it into
  the wrong project. Tabs now take edits only from tabs that save to the same place. Pop-out
  windows follow the window that opened them, also after it switches project. Opening or reloading
  a project in one tab no longer replaces unsaved edits in another tab on the same project,
  including a load that empties a list. An edit typed while a load is still showing, or a load
  that clears the project header, can still reach other tabs as an edit. These fixes are covered
  by automated tests only and not yet tried with two tabs in a real browser.
- **A rejected AI key.** When the saved Anthropic API key is refused or cannot be decrypted, a
  banner now says so and its "Open AI settings" button opens Settings → AI, which shows a notice
  beside the key field. Each AI feature's error names the refused key instead of a generic failure;
  weight suggestions no longer blame the network. The key is checked once at start-up and when you
  save it, only while AI is switched on. In the classic layout, the storage banner's "Open
  settings" button now works too.
- **Turso saves.** A save to Turso is now all or nothing. Before, a save that failed partway could
  still write everything except the rejected rows while reporting a failure. Not yet verified
  against a live Turso database. On Turso projects, a chat thread rename or a template name or body
  typed just before the window closes is now kept and saved after the next load, chat saves stay
  in the database they started in after you switch databases, and two quick edits to one template
  no longer lose one of them.
- **SharePoint file names with `#` or `%`.** A project file or folder on SharePoint whose name
  contains `#` or `%` is now opened and saved at the right address. Not yet verified on a live
  SharePoint tenant.
- **Chat attachments.**
  - Several files dropped or picked at once are now limited as a batch, in the AI chat and in the
    import wizard. A file that would take the batch over the limit is skipped and named, never cut;
    the first file is always taken. Before, two large PDFs in the import wizard built a request the
    AI service refuses.
  - A very large spreadsheet sheet is cut off with a "sheet truncated" note instead of being read
    in full.
- **AI chat.** Sending twice at the same moment, before the screen updates, now sends one message.
  On the calendar view, the assistant is now told it can read both calendar events and absences,
  and that it can add and change events.
- **Character counts.** In rich text, named characters such as `&mdash;` now count as one
  character, so a length limit can no longer cut one in half.
- **Reduced motion.** With "reduce motion" set in the operating system, the scrolls after saving
  a task and in Help now jump instead of animating. Not yet eye-checked with that setting on.

### Changed

- **Dashboard.** The Trends tile now starts two columns wide and two rows high on a new board,
  after Reset layout and when restored from the hidden tray. Boards you have arranged keep their
  sizes. In row 1, "Since you last looked" is as wide as the Next actions card below it, and the
  weekly digest fills the rest.
- **React 19.3.0.** `react` and `react-dom` move to 19.3.0 together.

### Security

- **Next.js 16.3.6.** The version in use fell inside a critical advisory (GHSA-vcvr-r3jv-pc5j,
  remote code execution in the `next/og` image response); `next` and `eslint-config-next` move
  to 16.3.6.
- **moment 2.31.0**, which fixes CVE-2026-17495.
- **Electron 44.4.5** for the desktop app, which carries upstream Chromium, V8 and PDFium security
  fixes.

### Development

- **Dependencies.** Development-only updates to `undici` and `brace-expansion`; the StrictMode test
  is updated for React 19.3.0.
- **New guards and tests.** Tests now fail when a label carries a focus ring, when an animation
  bypasses the reduced-motion rule, when a replayed insight recommendation calls a tool outside its
  allow-list, and when two rows' Next actions popovers could be open at once. Branding fields and
  the Outlook enable toggles each follow one shared rule instead of several copies. Unused code is
  removed.
- **Flaky tests fixed.** A document-editor race under load and a test-data generator that
  produced whitespace the Markdown format trims by design.
- **Docs.** The README plays the product tour inline on GitHub and drops most em dashes in its
  prose. The follow-up list gains entries for the open SharePoint and Turso checks. The decision
  that the light-theme amber and green health-chip borders stay below 3:1 contrast is recorded,
  since the check mark still shows the state.
- **GitLab copy.** The daily sync file is fixed so GitLab parses it again; the sync had stopped.

## [1.14.2] - 2026-09-28 "Deaver"

A maintenance release. Typed text you had not yet clicked out of is kept when you close or reload
the window, and data this version cannot read now pauses saving instead of being overwritten. The
close-window recovery is so far tested in the browser with browser storage only; the desktop app
and file, SharePoint and Turso projects are not yet verified. Also fixes to undo, AI chat plans,
exports, documents, window layout, dialog sizes, bulk edit, Trends and the desktop app.

### Fixed

- **Unsaved edits on close.** Text you typed but had not yet clicked out of is now kept when you
  close, reload or navigate away from the window. This covers:
  - document headings, paragraphs, bullet lists and tables;
  - the dashboard status summary;
  - task table cells and the assignee;
  - discipline, grade and project-template names;
  - budget hours, actual hours and % complete.

  Switching tabs or minimising still saves nothing until you leave the field.
- **Changes lost because the save could not finish before the window closed.** The app now keeps a
  copy of your latest unsaved changes in the browser when the window closes, and restores it the
  next time you open the project. If the project was changed elsewhere in the meantime, a notice
  lets you choose **Restore anyway** or **Discard**, so nothing is overwritten without asking. The
  copy is kept in this browser's local storage whatever the project's storage, and it never
  contains passwords or tokens. Copies left for other projects are listed in a notice with
  Download and Discard; those older than 30 days are removed after the page loads, and a second
  notice names them and still offers a download until it is closed. So far this is verified in the
  browser with browser storage; the desktop app and file, SharePoint and Turso projects are not
  yet verified.
- **Saves finishing out of order.** When several edits were saved at once as the page closed, an
  older save could finish last and overwrite a newer one on file or SharePoint storage. Saves to
  one location now run one at a time, newest last; if the window closes before the newest one
  runs, the close-window recovery above restores it.
- **Reload while saving.** Reloading a project while a save was still running could write the
  pre-reload data back over the saved project, so the screen and the saved project disagreed
  until the next edit. Reload now waits for pending saves to finish first.
- **Data this version cannot read.** When a project holds data this version cannot use at all (for
  example project settings, documents or logs written by a newer version), the app now shows
  "Saving paused" instead of silently dropping it and overwriting it on the next save. "Save
  anyway" followed by "Discard the unopened data" saves over it, and that data is lost. This
  covers JSON, CSV and Markdown project files (on disk; JSON and CSV also on SharePoint), browser
  storage and Turso databases, and on all of them it also covers content that is all invalid, such
  as a feature list or project status. A JSON project file (on disk or on
  SharePoint) holding a document that cannot be safely read now opens and pauses saving the same
  way; before, the whole project failed to open. Opening such a file with "Open storage file",
  which keeps your current documents, does not pause saving.
- **Loading a file with nothing in it.** A workspace file holding no records of its own (only the
  default disciplines and grades) no longer replaces an open project without asking. Opening it
  is refused and saving pauses, as for an empty read; Reload project asks before replacing.
- **Cleared secrets stay cleared.** A secret you clear in Settings (the AI key, the dictation key,
  the Jira, TimeLog or Turso token) now stays cleared. Before, if the old value was still being
  encrypted when you cleared the field, it was written back afterwards, returned on the next reload,
  and the "stored" indicator came back on. The value you typed last now wins; before, an earlier
  keystroke could finish saving last and overwrite it. Emptying the AI key field now removes the
  stored key (a passphrase-protected key is still kept; use "Remove stored secret"), and emptying
  the dictation key field removes it even while it is still being saved.
- **Browser storage and documents.** If a stored document could not be cleaned up on load, the next
  save used to delete the project's documents, document history, activity log, budget history and
  images from browser storage. That load now pauses saving instead, and the rest of the project
  still loads.
- **Undo after switching project.** Undo no longer reaches back into the project you just left.
  Before, pressing Undo after switching could re-insert a row deleted in the previous project, or
  overwrite a row in the current project with the previous project's content. Undo history now
  belongs to the project it was made in, and is kept through Save As, Reload project and cancelled
  dialogs.
- **AI chat plans applied to the wrong project.** A plan the assistant staged for review is no
  longer applied if the project changed since it was made, including when the new project has the
  same name (for example after opening another storage file). Such a plan is replaced in the chat
  by "This plan was made for a different project and was not applied." If the project changes
  partway through applying, applying stops there, and the rows not yet applied are unticked and
  show "Not applied — the project changed."
- **Exports.**
  - Both Export buttons now include every section switched on in Settings → Export, including
    calendar events, knowledge items and insights, and both name the file after the project.
    Calendar events are switched on by default, so default exports now include each meeting's
    title, first date, repeat pattern and location; knowledge items and insights stay off unless
    switched on.
  - PDF, Word, PowerPoint and Excel exports show translated column headers (English and German)
    instead of internal field names, and the section titles Budget, Roles & rates, Absences,
    Shifts, Status report and Insights are translated. Columns holding an ID say so ("Role ID").
    CSV and Markdown exports keep their field names.
  - German exports now also translate an insight's type, severity and status, and a meeting's
    repeat pattern, which read "Every 2 weeks · Mon, Wed" or "Monthly · 2nd Tue" (a meeting that
    does not repeat reads "Never").
  - An image whose file type is not allowed now reads "Image not shown — file type not allowed"
    instead of appearing as missing (HTML/PDF) or as left out for size (Word/PowerPoint), and the
    export no longer downloads it first.
- **Documents.** While you edit a paragraph, a character counter appears near the 20,000-character
  limit. A paragraph over the limit is no longer silently flattened to plain text: saving is refused
  with a notice saying how much to remove, and your text and formatting stay in the editor. If the
  window is closed, reloaded or navigated away first, it is saved as plain text so nothing is lost;
  switching tabs keeps it as it is. Headings, lists and tables over their size limit are now refused
  the same way, with a notice naming the limit, instead of being cut off without a word; Add row,
  Add column and Add item are disabled at their limits, with the reason shown. If the window closes
  first, they are saved cut to the limit.
- **Image previews.** The document preview, the version-history preview and the image preview
  window no longer download an image whose file type is not allowed; they show at once that its
  format is not supported.
- **Help for document images.** The help buttons on the image library and the image preview now
  open the help about document images, rather than the general documents help. That help now also
  explains the image preview: how to open it, stepping with Previous image and Next image, the
  position counter, and what it shows when an image's data is missing or its format is not
  supported.
- **Meetings list.** A repeating meeting reads "Every 2 weeks" rather than "Every 2 week(s)".
- **Window layout.** In the classic layout the header no longer makes the page scroll sideways
  between 1024 and about 1390px wide: the search box narrows (to no less than 224px) instead.
- **Dialog sizes.** The task form, the image preview, the notes window and the Help panel now
  remember a size you resize them to.
- **Bulk edit.** Its controls have names of their own ("Change Status", "New Status") instead of
  repeating the column header, so screen readers and search-by-name no longer confuse them.
- **Trends.** A snapshot taken while nothing is in scope (for example all tasks cancelled) no longer
  records 0% complete: it records no figure, the completion sparkline shows a gap, and such a
  snapshot never becomes the completion baseline. Existing snapshots are unchanged.
- **Desktop app after an update.** If a copy of a different version is still running in the
  background (for example after a crash), the desktop app no longer shows that other copy. It stops
  with "Another version is still running" and explains how to end the other copy. This is not yet
  verified on an installed build.

### Changed

- **SharePoint JSON files.** A project stored as JSON on SharePoint is now written in exactly the
  same format as a local JSON file. Older files still open.
- **Data.** New snapshots taken with nothing in scope store an empty completion figure (same Turso
  column, no schema change).
- **German wording.** The change dialog's resolution field now reads "Lösung / Begründung" (it
  read "Begruendung"), and "Rollen & Raten" is now "Rollen & Sätze", which also renames the
  matching Settings → Export switch, the export section and the Excel sheet. Two messages now use
  the singular for one item ("1 Datensatz", "1 verknüpften Eintrag"), and in English no longer
  say "record(s)".

### Development

- **The follow-up list's index is generated and checked.** It is rebuilt from the entry headings by
  a script, and CI fails when it has drifted. The old hand-run recipe, which damaged the table, is
  gone.
- **Quality checks.** A scanner for duplicate control names no longer counts brackets inside
  comments and keys files by their full path; a flaky editor test, caused by a race in the test
  itself, is fixed; and three missing test pins are added. A new test keeps the feature list in
  the docs in step with the in-app feature guide.
- **Accurate reasons in code comments and docs.** Four wrong explanations are corrected wherever
  they appeared, most widely the claim that the sample generator runs without a browser
  environment. The check that keeps browser-only code out of scripts now also covers the AI
  evaluation script.
- **Close-window recovery tests.** An end-to-end test proves the recovery in Chromium with browser
  storage. The desktop app and the file, SharePoint and Turso backends are tracked for
  verification on a real target.
- **New contributor references** for the budget and currency rules, the undo system, the desktop
  app at runtime, and storage and recovery. The docs name check now also covers the desktop app's
  source.
- **Releases on the GitLab copy.** The daily sync to the read-only GitLab copy can now also create
  each GitHub release there (notes and download links), once a release token is set on GitLab.

## [1.14.1] - 2026-09-26 "Deaver"

A maintenance release: defect fixes across the AI Assistant, storage, calendar sync, dashboard and
exports, updated dependencies, and clearer update dialogs from the next release on.

### Fixed

- **Updates.** Release notes flow as paragraphs instead of breaking at every line. The "Update
  ready" dialog says that installing takes a few minutes and the app may look frozen, and that
  "On next quit" leaves the app closed. Both take effect from the update after this one: the
  dialog comes from the installed version, so the update to 1.14.1 still looks as before.
- **AI Assistant.**
  - Long chats with several attachments no longer fail by exceeding the request size limit. Once a
    thread gets too large, the oldest earlier attachments are sent as a short placeholder; the saved
    chat keeps them.
  - The dashboard digest and the meeting-report AI draft can now be stopped. A Stop while an
    emailed digest is being written also stops the email.
  - A recommendation that could only be partly applied now says so and offers to generate the
    rest.
  - Suggest RACI shows how many proposed assignments are already in place. It names a change of
    Accountable as a handover to make by hand, rather than calling it a duplicate.
- **Storage.**
  - Single-database Turso storage now saves the project details (name, dates and so on); before,
    those edits were lost on reload.
  - A deployment Turso token that is rejected is reported plainly, and the Settings token field
    appears so a working token can be used instead. Every 403 from Turso is treated as a rejected
    token.
  - "Load project from file" in Firefox and Safari explains that the browser cannot open files
    directly (use Chrome, Edge or Opera), and the Load-from-file buttons are disabled there, instead
    of pointing at Settings.
- **Outlook calendar sync.** The task, RAID item, change, absence and milestone editors have a "Sync
  to Outlook" checkbox, shown when Outlook sync is set up. Unticking it, or pruning an item whose
  Outlook event was deleted, stops the app from re-creating, updating, pulling or deleting that
  event; ticking it again resumes sync. The pull summary says when items are now opted out.
- **Dashboard and reports.**
  - Work that is out of scope is called "out of scope", not "cancelled".
  - The first visit after scope returns no longer shows a false "+N%" completion arrow.
- **Trends and Gantt.** Only the first complete automatic snapshot becomes the baseline, and a
  baseline you delete is not silently replaced. A project without a budget keeps its Gantt milestone
  baseline overlay.
- **TimeLog.** The panel explains why guardrail findings stay open after a fetch that covered no one.
- **Resources.** A task whose email and name point at two different people is left unlinked instead
  of being linked to the email's owner.
- **Exports.**
  - A long description no longer overflows its PowerPoint text box.
  - Desktop app: PDF export opens a "Save as" dialog and writes the file; before, nothing happened.
    The PDF is styled and fits the page: project exports are A4 landscape, wide tables shrink (to
    no less than 60%) and wrap instead of being cut off, and dates stay on one line. A document's
    text stays full size; only its wide tables shrink.
  - In the browser (production builds), PDF export now opens the print dialog and prints styled.
    The app's security policy had been blocking the print page's styles and its print script.
  - A whole-project export is named after the project instead of "aipm-cockpit-tasks-…".
- **Window layout.** In a smaller window the header no longer truncates the page title and project
  name, the Projects page uses the available width, and the project's Export menu is no longer cut
  off.
- **Accessibility.** Document preview images open through a real button.
- **Recovery page.** "Turso configured" now reads Yes when a Turso token is stored; before, it
  always read No, because it looked for the token in the saved settings, where tokens are always
  blanked.

### Security

- **Links in AI Assistant answers.** A markdown link such as `/\example.com` or `/./\example.com`
  could leave the app while looking like an in-app link. Links must now start with a single `/`
  and stay on the app's own origin; `https:` and `mailto:` links work as before.
- **Boot theme script.** The inline script's embedded data is escaped for a script context. Its
  only value is a fixed colour map, so nothing changes today.
- **Dependabot.** Version updates now wait until a release has been public for 7 days (14 for a
  major version). Security updates are not delayed.
- The code-scanning alerts that were not real risks were reviewed one by one and dismissed with
  their reasons.

### Changed

- **Data.**
  - The five calendar-syncing record types gain a `calendarOptOut` field in every storage format;
    existing Turso databases get the column on the next save.
  - Single-database Turso saves a `project_meta` row. An older app version saving to the same
    database drops that row again.
- **Undo.** Undo in the RAID, change, absence and milestone editors no longer reverts a "Sync to
  Outlook" change.
- **Dependencies.** Vitest 5, Testing Library jest-dom 7, Playwright 1.63 with its CI image,
  eslint-config-next 16.3.4 (equal to Next), and the grouped minor and patch updates. TypeScript 7 is
  deferred.

## [1.14.0] - 2026-09-25 "Deaver"

The first release built and published on GitHub, and the first the desktop app can update to by
itself. It carries everything in 1.14.0-rc.1, which was a rehearsal and not for use.

### Added

- **Desktop releases are built and published by GitHub Actions.** A `v*` tag on a commit in
  `main` runs `.github/workflows/release.yml`, which checks the tag against the app version,
  builds the Windows installer on `windows-latest`, verifies it and, after a maintainer approves
  it, publishes a GitHub Release.
- **The desktop app can update itself.** It checks GitHub Releases 10 seconds after start and from
  Help → "Check for updates…", asks before downloading and asks again before restarting. Skipping
  a version, prereleases and downgrades are off. An installed 1.13.x does not have the updater:
  install this release by hand once, and later releases arrive by themselves.
- **A "Sponsor on GitHub" link** in the Version panel, and a Sponsor button on the repository.
- **`SECURITY.md`** says how to report a vulnerability.

### Removed

- The GitLab release pipeline (`.gitlab-ci.yml`) and its publisher script.

## [1.14.0-rc.1] - 2026-09-25 "Deaver"

A release pipeline rehearsal. Not for use: this prerelease exists to prove the new GitHub release
workflow end to end, and the desktop auto-updater never offers a prerelease.

### Added

- **Desktop releases are built and published by GitHub Actions.** A `v*` tag on a commit in
  `main` runs `.github/workflows/release.yml`, which checks the tag against the app version,
  builds the Windows installer on `windows-latest`, verifies it and publishes a GitHub Release.
- **The desktop app can update itself.** It checks GitHub Releases 10 seconds after start and from
  Help → "Check for updates…", asks before downloading and asks again before restarting. Skipping
  a version, prereleases and downgrades are off.
- **`SECURITY.md`** says how to report a vulnerability.

### Removed

- The GitLab release pipeline (`.gitlab-ci.yml`) and its publisher script.

## [1.13.2] - 2026-09-22 "Connelly"

A sanitising patch that prepares the repository for a public home. The built-in defaults that
named the former employer are gone, the sample data uses fictional people, and a new check keeps
internal identifiers out of the tree. Several defaults change behaviour; read "Changed" before
upgrading.

### Changed

- **The AI assistant's consent screen no longer shows an AI-usage-policy step unless one is
  configured.** There is no built-in policy owner or link any more. A deployment sets
  `NEXT_PUBLIC_AI_POLICY_ORG` and `NEXT_PUBLIC_AI_POLICY_URL` at build time, or a user enters the
  owner and the link in Settings. A stored owner is kept, but the step appears only once a
  link exists.
- **Exports default to the footer "AI PM Cockpit".** A deployment can set
  `NEXT_PUBLIC_EXPORT_FOOTER` at build time (capped at the same length as the Settings field); a
  footer entered in Settings still applies unless the build variable is set, which
  then wins. The PowerPoint colour-scheme name follows the footer.
- **A fresh install has no Timelog tenant.** Enter it in Settings, or a deployment
  sets `NEXT_PUBLIC_TIMELOG_TENANT` at build time. A tenant already stored on a device is kept
  and always wins over the build variable. With no tenant, the Timelog panel shows its
  not-configured state instead of sending a request that would fail.
- **The desktop app has a new application identity.** On Windows the new installer installs
  beside the previous version instead of upgrading it: uninstall the previous version first. This
  build was not verified as a packaged installer before release.
- **The Releases links (in the app, the desktop Help menu and the README) now point at the GitHub
  repository.** That repository is private for now and holds no releases until the migration
  publishes them there.
- The operating guide's copyright line names the author under EUPL-1.2 and points at the
  repository instead of a work address.

### Internal

- New `npm run leaks:check` gate: scans every tracked text file for internal identifiers read
  from an untracked list named by `LEAK_LIST_FILE`; exit 1 on a leak, 2 when it cannot scan. It is
  not in CI yet — it runs by hand before a release until CI moves.
- Sample fixtures, tests and docs use fictional names, addresses and companies; the employer name,
  the old brand abbreviation, internal hosts and assistant session links are gone from the tree.
- Register entry §200 describes what to search for without spelling any identifier.
- The migration roadmap, its sub-project 1 spec and the sanitise plan record the owner's decisions
  of 2026-09-22.

## [1.13.1] - 2026-09-22 "Connelly"

A brand-rename patch, the first step of preparing the repository for a public home. The company
brand trigram is removed from everything the product writes outside itself and from the code,
comments and help text. The planning documents for the wider move are re-checked against 1.13.0.

### Changed

- **Outlook calendar sync now tags events with the category `AIPM:<project>` (and
  `AIPM:<project>:<type>`), and the event body reads "Managed by AI PM Cockpit."** Both used to
  carry the old company prefix. Two-way sync matches events by this category with exact string
  equality, so an event created by an earlier version would no longer be recognised; the rename
  ships without a compatibility shim only because no calendar sync has ever been run against a real
  mailbox. The reader builds its filter from the same function the writer uses, and a test checks
  the request actually sent.
- **The importable theme file named after the company brand is now `public/themes/petrol.json`**, named
  "Petrol". It is not built in, so nothing on a device refers to the old file name.
- The burndown forecast's help text describes its method neutrally (EN and DE).

### Removed

- **The dead brand-named value of the appearance style.** The style axis has been `"custom"` for a
  long time and the load path already rewrites any other stored value to it; a stored legacy value
  still loads as `"custom"`, and a test now checks the style the app exposes, not only what is
  written back to storage.

### Internal

- Brand mentions in comments, tests and project instructions are reworded; the ones left are
  legacy values real devices may still hold, and tests asserting the old spelling is gone.
- `docs/AGENTS/integrations.md` documents the new Outlook category.
- The GitHub migration roadmap, its sub-project 1 spec and both plans are re-baselined against
  1.13.0: four protocol or outbound values the first draft missed (Timelog tenant default, desktop
  app id, export footer, Outlook event body), a seventh class of residual mentions, and the rule
  that the tip must carry no identifier before history is rewritten.

## [1.13.0] - 2026-09-21 "Connelly"

A Dashboard and branding release. Dashboard tiles now size themselves to what they show, the
landing page has one At a glance tile and one status summary, Reports opens with the same At a
glance strip, and the company name on exports and on the AI Assistant's consent screen is
configurable. It also carries a load-and-save patch for the AI assistant: a chat turn that was
already running when the project underneath it changed went on writing into whatever project was
in scope by the time each tool came up, and three ways a save could be refused or a file
overwritten, found during that work, are closed here too.

### Added

- **Dashboard tiles size themselves to their content.** Each tile's height is measured whenever
  the board changes — when the Dashboard opens, when the density changes, when a tile is hidden or
  restored, and on Reset layout — so a tile fits its content within its size limits instead of
  showing empty space or an inner scrollbar. A height you choose from a tile's ⋮ menu is kept and
  wins over the measurement.
- **Reports opens with the Dashboard's At a glance strip.** The Headline block (Total, Open,
  Completed, Overdue) is replaced by the same tiles the Dashboard shows — Complete, R/A/G,
  Overdue, Open RAID and, where tasks carry estimates (and, for CPI, logged time), Effort SPI and
  Effort CPI — computed by the
  same function, so the two views cannot disagree. The block keeps its place on a saved Reports
  layout and sizes itself to its content like a Dashboard tile.
- **The Completion trend is dated and drawn to scale.** The first and last value and date sit
  around the line ("Today" when the last point is today's), points are spaced by date so a gap
  of weeks looks like weeks, and the line uses a fixed 0–100 % scale so a five-point move looks
  like five points. The tile starts hidden on a fresh board and after Reset layout (a saved
  layout keeps it where it was), and explains itself in a tooltip.
- **The AI usage policy on the AI Assistant's consent screen is configurable.** Settings → AI
  Assistant has a policy owner and a policy link; a deployment can set both at build time with
  `NEXT_PUBLIC_AI_POLICY_ORG` and `NEXT_PUBLIC_AI_POLICY_URL`, which then win. With nothing set it
  is the same employer owner and link as before; a custom or cleared owner gets only a link
  configured for it, never the employer's, and Settings says so under the link field. With no link, the policy bullet, link and checkbox disappear and
  Accept works on its own. Only an `https://` link is ever used.
- **The export footer is configurable.** Settings → Appearance has an "Export footer" field for
  the line at the foot of HTML document downloads, print/PDF exports and PowerPoint exports —
  where it is also printed on every slide and names the deck's theme. With nothing set it is the
  familiar "‹employer name› — AI PM Cockpit"; clearing it prints just "AI PM Cockpit".

### Changed

- **At a glance is the one completion tile.** The separate Progress tile is merged into it, its
  trend arrows sit beside the number they belong to instead of on a line of their own, and every
  card in the
  strip is the same height.
- **One status summary, edited in place.** The Dashboard shows a single status summary, edited
  inline from a pencil icon at its top right (an Add button while it is empty).
- **The Dashboard's print and reset controls sit in two columns**, so the stack beside the
  greeting is shorter.
- **A closed budget bucket with neither a percent complete nor linked tasks counts as 100 %** in
  earned value, instead of
  leaving the project's earned value and the at-current-efficiency forecast blank.
- **The demo project** gives every open budgeted bucket a percent complete, so its budget
  forecast is filled in, and the README's screenshot and product-tour video show the current UI.

### Fixed

- **The assistant no longer finishes a turn into the next project.** A chat turn holds the
  project it was sent for, but the check that compares them could not see two of the ways that
  project changes: the load hold swaps the whole main-window tree without changing the project
  id, and a storage-target change — a Turso URL or token edit, a SharePoint target swap — keeps
  the id as well. The turn now carries the scope it was sent in and is re-checked against it
  before each tool, not only once per round trip. This covers the turn's own tool loop; a plan
  you stage and then apply from the review card is not yet guarded the same way, which is filed
  open as `§600`. `§596` is closed.
- **A dropped turn no longer leaves the conversation permanently broken.** A turn that ended
  before any tool ran recorded an empty result carrier. The repair pass that closes unanswered
  tool calls did not recognise that carrier as something to absorb, so it was kept alongside the
  repair — and every later message in that conversation was rejected. The fault did not show on
  the send that caused it, only on the next one, and it survived a reload, leaving a new
  conversation as the only way out. Both halves are fixed: the carrier is no longer recorded,
  and the repair pass now absorbs one already saved, which is the only thing that helps a
  conversation already in that state.
- **Leaving the assistant no longer cancels the work you asked for.** Cancelling an in-flight
  turn when the panel closed was correct while a project swap was the only thing that closed it,
  but opening Open Points, Settings or Learning Insights closes it too — so asking the assistant
  to create tasks and then switching to Open Points to watch them appear silently did nothing.
  The same applied to a Save-As, a file dialog you cancelled, and a same-project reload.
  Cancelling now happens only for an operation that replaces the project outright. It is not
  the other way round: a storage-target change made from the classic header still changes
  scope without cancelling, so that turn's remaining writes are dropped rather than the turn
  being stopped — recorded as a named residual on `§596`.
- **A reload or file pick left running from before a storage change no longer shuts the new
  target's save gate.** Saves could be refused with nothing on screen saying why. `§588` is
  closed.
- **An edit made in the moment before a storage change is no longer dropped.** `§589` is closed.
- **"Pick storage file" after a failed load no longer writes an empty workspace into the file
  you chose.** This one could overwrite an existing project file with nothing; it now counts the
  records at risk and asks first. `§590` is closed.
- **The demo project shows Effort SPI and CPI.** The sample workspace carried no effort estimates
  or booked time, so both indices were undefined and the dashboard's At-a-glance tile hid them,
  showing three figures where it should show five. The sample now carries effort, and a test pins
  both indices so a re-authored sample cannot silently drop them again.

### Notes

- Twelve follow-ups were filed or closed with this work — the nine from `§596` to `§604`,
  plus `§588`, `§589` and `§590` closed. Among them: a source-scanning gate that had been
  counting its own documentation and reporting success while standing over the defect it was
  built to catch.

## [1.12.7] - 2026-09-21 "Child"

A backlog-sweep patch — fourteen register entries closed across settings secrets, calendar/date
validation, diagnostics redaction, the Jira, Timelog and ECB proxies, an FX rates snapshot, the
stakeholder editor, a TimeLog cap threshold, chart readouts and the assistant's review card. No
user-facing feature changes; every fix below closes a register entry found in an earlier review.

### Fixed

- **A TimeLog cap threshold field now accepts a fractional value.** Its `min` was `1`, tighter than
  the aggregation engine and the sanitiser it feeds, so the browser blocked a valid cap like `0.5`
  before it reached either. `min` is now `0` with `step="any"`. `§365` is closed.
- **Submitting the stakeholder editor with Enter now caps and trims its text fields the same way
  blur already did**, instead of saving them uncapped. `§541` is closed.
- **A calendar event's date fields no longer accept a day past its month's end and roll it over.**
  Create, load and update each now read every date field through one canonical reader for that
  path. New or edited dates are refused; a date already stored that is not a real calendar date is
  kept and reported, not repaired, and still renders rolled over. `§542` is closed.
- **A calendar-invalid TimeLog day, such as 2026-02-30, is no longer aggregated into a real month
  and a different real ISO week.** `aggregateActuals`'s dated check now also rejects a day that
  fails a real calendar round trip. `§544` is closed.
- **Diagnostics redaction now catches an opaque token in free text that carries no vendor prefix or
  `key=` frame**, as long as it mixes lowercase, uppercase and a digit across 32+ characters — without
  redacting single-case ids such as UUIDs, commit SHAs or MSAL GUIDs. `§564` is closed.
- **Clearing a stored secret now removes it instead of resealing an empty string, at four sites
  across three files** — `jira-settings.tsx` and `timelog-settings.tsx` (the Jira and Timelog token
  fields), and two Turso paths in `integrations-section.tsx` (saving the Turso token, and the
  portfolio-mode switch). This closes a gap where the Turso one visibly re-armed a
  "Remove stored secret" button right after use. `§565` is closed.
- **The Jira proxy no longer logs the raw fetch-rejection object server-side.** Both `console.error`
  sites now log a plain `{ message, cause, code }` object instead. `§566` is closed.
- **The chart readout's spoken tip no longer reads as a capitalised word in the middle of a
  sentence.** The row's explanation and its tip are now joined with a full stop, so the tip starts
  its own sentence. `§570` is closed.
- **The chart-box clamp now fires at exactly its boundary width**, instead of leaving that one stop
  unclamped and reading from the raw/viewport branch. `§571` is closed.
- **An FX rates snapshot now round-trips through JSON byte-stable.** `sanitizeFxRates` assigns EUR
  at its own position in `SUPPORTED_CURRENCIES` on every decode, unconditionally, instead of only
  when the input already carried an EUR key. `§576` is closed.
- **Closed §391 as a record.** The empty-plan fallback it flagged for `set_task_dependencies` was
  already superseded by that tool's own describer, which produces a real link diff; the review
  card's comment listing the tools that still render an empty plan is corrected to point at the
  test that pins that list, rather than restating a copy that had already gone stale once.
- **The assistant's review card now shows a recurring meeting's end the way an update saves it.**
  When a change re-sent a stored end date that is not a real calendar day together with a repeat
  count, the card showed the count while the save kept the end date. The card and the save now
  judge whether that stored end date is kept by one shared rule. `§605` is closed.
- **Diagnostics redaction now catches a base64-shaped secret containing a `+`, or a `/`-split one
  ending in `=` padding.** The existing opaque-token pattern missed both, because a `+` or `/`
  broke them into runs too short to match, and they were logged in full. A run of 32+
  base64-alphabet characters mixing lowercase, uppercase and a digit is now redacted when it
  contains a `+` or ends in `=`/`==` padding. Padding counts only at the end of the token, so a
  path followed by `=` and more text stays readable. A token split only by `/` with no padding is
  still not caught, and long `+`-joined text that mixes case and carries a digit, such as a search
  query, is now redacted. `§606` is closed.
- **The Timelog and ECB proxies no longer log a raw error object server-side either.** Both now
  share the plain `{ message, cause, code }` logger `§566` gave the Jira proxy. `§607` is closed.

## [1.12.5] - 2026-09-20 "Child"

A deep-link patch. Three ways an address in the browser's address bar was read wrongly on a
fresh page load.

### Fixed

- **A link to a specific item now opens that item's view and keeps its id in the address bar.**
  The decision that a leftover view-only address is stale ran before the view actually changed,
  so the check that suppresses the address rewrite compared against the previous view and let the
  rewrite through — dropping the item id, and under React's development double-render landing on
  the Dashboard instead of the linked item. `§535` is closed.
- **A repeated link to the person whose editor is already open no longer resets it.** Re-opening
  the same person replaced the editor's record with an equal copy, and the editor reconciles its
  draft on that record's identity, so anything typed and not yet saved was discarded. The open
  record is now kept as-is when the link resolves to the person already being edited. `§540` is
  closed; the editor therefore keeps its copy when another writer changes that person concurrently,
  which is recorded in the register as a deliberate trade.
- **A leftover address is no longer judged before your settings have loaded.** The rule that
  decides whether an address is a genuine deep link or stale residue ran on first render, against
  the default set of modules rather than yours, and never revisited the decision — so a link to a
  module you had switched off was judged against modules you do not have. The decision now waits
  for your settings and is made once. `§595` is closed.

### Known

- Switching from the classic layout to modern mid-session still applies the stale-address rule to
  an address left over from classic. This is reachable because of the fix above — the decision now
  waits for settings, and a mid-session layout switch arrives after they have loaded — though the
  overall exposure is smaller than before, and it can happen at most once per session. Filed open
  as `§536`.

## [1.12.4] - 2026-09-20 "Child"

A data-loss patch: an edit made while a project is loading, or while projects are being swapped,
can no longer be lost or land in the wrong project.

### Fixed

- **An edit made during a load is no longer overwritten when that load lands (§548).** While the
  workspace in scope is not yet the settled project of the current backend — the first load, a
  backend change, and each of the nine project-swap operations — the main window shows the loading
  skeleton instead of the editable app. Pop-outs are unaffected, and the "no project yet" and
  "unlock your secrets" screens still take precedence.
- **Every load now ends.** A settings load whose sealed secrets never resolve falls back after five
  seconds; a SharePoint file that stops responding fails after ten, the same bound Turso already
  had; and an IndexedDB upgrade blocked by an older tab of the app now fails with a message naming
  the cause instead of waiting forever. Before this release a blocked upgrade left the app empty
  with saving paused; with the loading screen it would have hung.
- **Background writers wait for the project.** Calendar auto-sync and two-way pull, the insight
  reconcile, the insight-recommendation runner and the undo/redo hotkeys all stay off while a load
  or swap is in flight, and resume once it settles.
- **A request still in flight when you switch project no longer writes into the new one.** Calendar
  pushes and pulls and insight recommendations record which project they started in and discard
  their result if the project changed while they were waiting. The assistant's own tool loop is not
  covered and is documented as such.
- **Changing the storage target no longer merges the previous project's history into it (§591).**
  A load merges the activity log and budget history only when the target is unchanged; a changed
  Turso URL or token, or a changed SharePoint file, replaces them.
- **The budget variance insight compares like with like (§577).** It now measures hours booked up
  to today against the budget up to today, counting a bucket's spillover once the bucket has
  started, and says nothing about a bucket with no bookings yet. Previously an untouched bucket
  reported a 100% variance and outranked real overspend.

### Changed

- **Turso credentials are applied with a button.** While Turso is the live storage, the database
  URL and auth token are drafts until Apply (Enter in either field does the same); typing no longer
  rebuilds the connection on every keystroke. In passphrase mode, Apply and "Save & switch" first
  check the passphrase you type against the stored one, and say "Wrong passphrase." without saving
  anything if it does not match. Other storage kinds are unchanged.
- **The SharePoint file URL is applied the same way**, instead of committing when you leave the
  field. A half-typed percent escape in that field no longer breaks the Settings screen.
- **Screenshot comparison tests pin their own clock, timezone and locale (§573)**, so their
  baselines no longer go stale as days pass.
## [1.12.3] - 2026-09-19 "Child"

Test infrastructure only — no production code changes, no user-visible behaviour change.

### Changed

- **Unit-test timing guards are no longer wall-clock ceilings.** Every timed test now uses
  `expectLinearScaling` (`src/test/scaling.ts`), which times the code at two input sizes — n and 4n,
  paired back to back — and judges the median of the per-pair ratios against a limit of 8, so ordinary
  machine load can no longer fail a correct build; a real quadratic regression still fails, at a ratio
  of about 16. 22 call sites across 9 test files were converted, and the xlsx XFD test dropped its
  timing check while keeping its exact output check. Each converted guard was proven against its
  historical regression at a ratio of at least 12, and every one keeps a 120 s hang backstop. `§592`
  and `§593` are closed; `§594` is filed open, since the document-asset-patterns "one huge tag" row has
  no known regression to prove its guard against.

## [1.12.2] - 2026-09-19 "Child"

A data-loss patch. Three places could lose data without saying so: the assistant's review card, a
dated TimeLog Apply, and the list of sealed secrets.

### Fixed

- **Applying an assistant proposal now writes exactly the fields its review card showed (`§534`).**
  - **What happened.** When the card refused one field of a change, Apply still sent the whole
    change. The tool then refused all of it, so the fields the card showed as landing were lost too.
  - **The fix.** Apply now removes the refused fields and sends the rest. The card judges each change
    again without the refused fields until nothing new is refused, so what it shows is what is
    written.
  - **What you may notice.** A field the card refuses is now left out of the write rather than
    failing the whole change. Two absence updates in one proposal are judged one at a time, so they
    no longer collapse to zero length. When every field of a change is refused, the row says so
    instead of reporting it applied. An insight recommendation whose changes are all refused now
    says nothing was applied.
- **The TimeLog Apply dialog now lists the hand-typed hours a dated Apply removes (`§546`).** A dated
  Apply deletes the other granularity's period total that overlaps the days it covers. That total can
  hold hours typed by hand for days the Apply never routed. The confirm dialog now shows each such
  removal with its hours. A total of zero hours is still removed, without a row.
- **Every sealed secret is read back from one list (`§567`).** The sealed-secret check, the loop
  that reads stored secrets and the check for a secret that can no longer be decrypted each kept
  their own list of secret ids. An id missing from one of them was silently dropped on read, or never
  reported as lost. All three now derive from `SECRET_IDS`.

## [1.12.1] - 2026-09-19 "Child"

A data-loss hotfix. Before this release, the app could write the wrong workspace over a stored
project in two ways. At startup, it could save the still-empty workspace before the project had
finished loading. After a Turso URL or token edit, or a SharePoint target change, it could save the
open project into the new target before that target's own data had loaded. The autosave, the save
flushed when the tab is hidden, and the flush before a project switch now wait until a load for that
backend has been applied. Explicit writes are outside that gate: "Pick storage file" (which after a
failed load writes the empty workspace, `§590`), a storage-type conversion after a successful load,
and creating or loading a project from a file. When saving is paused because a load failed or came
back empty, a banner says so for as long as the pause lasts.

### Fixed

- **The startup autosave no longer saves the empty workspace over your project (`§586`).**
  - **What happened.** The save effect scheduled its debounced save while the first load was still
    in flight, and nothing on the save path refused it. A load slower than the 500 ms debounce lost
    the race. Hiding the tab during the load fired the save at once.
  - **What was measured.** A probe against the real hook measured two cases. With a 2-second load,
    an all-empty save ran at 500 ms. With the tab hidden at 100 ms, that save ran immediately.
  - **What was read from code, not executed.** What that save does on each backend:
    - Turso single database: deletes every table.
    - Turso per-project storage: deletes the open project's rows.
    - SharePoint: replaces the file with an empty workspace.
    - Local file: rewrites the file with an empty workspace, but only where write permission was
      already granted.
    - IndexedDB: overwrites or deletes the plan, milestones, changes, stakeholders, documents,
      activity log and the other key-value slices. The nine keyed stores (tasks, RAID, absences,
      shifts, resources, roles, disciplines, grades and budgets) diff against empty baselines and are
      spared.
  - **The fix.** Saves wait for a load for that backend to be applied. This covers the debounced
    save, the save flushed when the tab is hidden, and the flush before a project switch.
- **Changing the Turso URL or token, or the SharePoint target, no longer saves the open project into
  the new target (`§587`).**
  - **What happened.** Each keystroke in the Turso fields builds a new backend. The new instance was
    written with the previous target's project before its own load landed. On Turso that is a
    full-table rewrite.
  - **What was measured.** A probe against the real hook measured the Turso case. A 2-second load of
    a populated target received the old project first. A 100 ms load of an empty target had the old
    project copied into it.
  - **What was read from code only.** The SharePoint case.
  - **Not covered.** A load of the new target still MERGES the previous project's activity log and
    budget history into it, so those two can carry over (`§591`, filed open).
- **Saving that is paused because a project could not be loaded is now shown in a banner.** The
  pause covers two cases: a failed load, and a storage that returns no data while a project is open.
  In the second case the project on screen is kept, but it is not written into the empty storage.
  - The banner stays up for as long as the pause lasts.
  - Each case has its own wording.
  - The banner offers "Reload project".
  - In the modern layout the sidebar shows the pause (the classic layout has no sidebar indicator).
  - The first edit that cannot be saved also shows a toast that brings the banner back.
- **Switching storage type after a failed load no longer copies the empty workspace into the new
  type.** A switch made while nothing has been loaded now changes type without writing anything,
  says so, and loads the new storage's own data. After a successful load, the switch still converts
  the project exactly as before.

Four follow-ups found on the way are filed open. All four were read from code and not reproduced:
- A reload or file pick still running from before a backend change can leave the new backend's
  saving silently paused (`§588`).
- An edit made less than 500 ms before a backend change is dropped (`§589`).
- "Pick storage file" after a failed load writes the empty workspace into the chosen file (`§590`).
- After a Turso URL/token or SharePoint target change, the previous project's activity log and
  budget history are merged into the new target (`§591`); this predates 1.12.1.

## [1.12.0] - 2026-09-19 "Child"

The Dashboard's landing screen is reworked around three questions — what changed, what to do next, and
how the project is doing — with the Budget burn chart now leading the tile grid at full height.

### Changed

- **The Dashboard's first row now holds the delta strip, the digest card and the Print / Reset layout /
  Reset size controls**, with a hidden-tiles count badge replacing the always-visible shelf — the tray
  it opens sits directly under row 1, shown only while open. The second row carries the Next-actions
  hero beside Overall status, at equal height, the hero absent when there is nothing in the Now or Soon
  tier; then the narrative summary, the coaching card and the tip-of-the-day card, and finally the
  arrangeable tile grid.
- **The Budget burn tile is chart-only** — the forecast headline, the Spent and hours figures, the FX
  rollup notice and the caption all left it — and now leads the grid at 2 wide by 8 tall, the tallest
  tile on the board.
- **The KPI tile sits beside the burn chart on wide screens.** It carries Effort SPI and Effort CPI
  whenever each can be computed, alongside completion, overdue and open-RAID, and its columns follow
  how many of those cells are actually visible rather than the viewport width. Sketched as a 4-wide,
  2-tall block below the burn chart, it shipped instead at 2 wide by 3 tall beside it, with its height
  now fixed so a wrapped row of tiles never lands inside a scrolling tile body.
- **A saved dashboard layout is upgraded once** — the burn tile moves to the front and, only alongside
  that move, an untouched default-sized KPI tile resizes to match; a layout a user has already resized
  keeps its own sizes.

### Fixed

- **The Next-actions hero's Open button no longer renders when it would do nothing** — it used to show
  even without a handler wired up.
- **A budget-history property test that flaked once in CI under an unseeded run is fixed at its root
  cause**, not just widened: its tolerance now sizes itself to the sub-epsilon budget-change steps
  actually dropped in a given run, rather than assuming a fixed worst case.

§580–§585 were filed and closed in this release.

## [1.11.0] - 2026-09-18 "Grisham"

A new project can now be created straight from a workspace JSON file, the AI Assistant takes
several attachments at once — including `.json` and files dropped onto it — within a per-message
budget, and the demo project opens mid-flight with its dates moved to today.

### Added

- **Create a project from a workspace JSON file.** Give the create wizard's first step a workspace
  file and it goes straight into the wizard instead of to the model; the details step also gains an
  "Import workspace file…" button, shown whether or not an AI key is configured. The file's content
  becomes the new project, the details step is pre-filled from the file's own project details, and
  what you enter there replaces them; a notice names the file with its task, RAID and budget counts
  and can clear the import, and Create then skips the template and functions steps. The file is read
  with the same strict decoder as "Load project from file", so a file that has the workspace shape
  but cannot be decoded is reported and creates nothing, and other files given alongside it are
  named as ignored. Addresses in the file that are not safe to store are named on create, as for a
  template.
- **The AI Assistant accepts `.json` files**, as text — and so does the create wizard's first step,
  which shares the same list of accepted types.
- **Files can be dropped onto the AI Assistant.** Only a drag that carries files is taken, so text
  or a link dragged onto the message box still lands there.
- **The AI Assistant caps a message at 10 attachments and 30 MB**, counting what is already staged,
  and names each file it leaves out and why — the Messages API refuses a request over 32 MB.
- **"Explore a demo project" opens a project in mid-flight.** Every date in the demo is moved by
  whole plan periods so that today falls where the demo was written: in a monthly plan a date on the
  first or last day of its month stays on the first or last day, and any other date that lands on a
  weekend moves to the Monday; a weekly plan moves by whole weeks.

### Changed

- **The demo workspace is brought up to date.** `sample-workspace-small.json` now runs from June to
  December 2026 with budget buckets that are closed, current and still to come, and covers
  budget-follows-plan, FX rates with a GBP bucket, a fixed-price, a blended and a rate-override
  bucket, dated TimeLog-style actuals, and a seeded activity log, insights, knowledge items and
  TimeLog links, with note logs on more RAID items. Each person is staffed in one bucket per month,
  so the demo's budget-variance insight matches what the live detector reports. The larger generated
  samples are regenerated from it.
- **The AI Assistant's attach button reads "Attach documents"**, and its hint lists `.json`, drag
  and drop and the per-message limits.

### Fixed

- **A demo file that cannot be read now shows "Couldn't load the demo project."** instead of
  quietly creating an empty demo project.

Four follow-ups are filed and open: "Load project from file" throws in Firefox and Safari and blames
Settings rather than the browser (`§574`); the AI Assistant re-sends every earlier turn's
attachments, so a long thread can exceed the Messages API's 32 MB limit (`§575`); `sanitizeFxRates`
reorders its rates on a second decode, so an FX snapshot is not byte-stable through a JSON round
trip (`§576`); and the budget-variance insight compares a bucket's full-window budget against its
to-date actuals, so an open bucket with months still to come is flagged (`§577`).

## [1.10.1] - 2026-09-18 "Leonard"

The 2026-09 security audit's follow-up fixes: hostile Office files can no longer stall document
ingest, two backend proxies no longer follow an upstream redirect to a host outside their
allowlist, the packaged desktop app can no longer be used as a general-purpose Node runtime or
Node debugger target, and an imported RAID item with an oversized name no longer costs seconds to
load.

### Fixed

- **A docx, xlsx or pptx file with repetitive unclosed markup no longer stalls document ingest.**
  `docx-extract.ts`, `xlsx-extract.ts`, `pptx-extract.ts` and the shared `extractRuns` walked their
  markup with lazy backtracking regexes, which are linear on well-formed input but quadratic once a
  closing tag is missing — trivial for a hostile file to arrange. All four now walk one linear
  cursor (`§558`).
- **An imported RAID item with an oversized name no longer costs seconds to load.** The load path
  stripped `<br>` tags before capping a name to its length limit; a very long name made that strip
  itself quadratic. The value is now capped first (`§578`).
- **A malformed docx/pptx tag no longer leaks raw markup into extracted text, and an xlsx sheet
  whose name contains `>` no longer silently vanishes from the export.** Found in the same round as
  the fix above: `extractRuns` admitted a bare `/` right after a tag name even when it was not
  actually a self-close, and the rels-mapping sheet reader truncated a `<sheet ...>` tag at the
  first `>` — including one sitting inside a quoted `name=`, which is legal XML — losing the sheet's
  `r:id` along with it (`§558`).

### Security

- **The Jira and TimeLog proxies no longer follow an upstream redirect.** Both proxies validated
  their host allowlist against the initial URL only, so an upstream 3xx response could send the
  request on to a host the allowlist never checked — an unauthenticated hop to wherever the
  redirect pointed. They now refuse the redirect outright (`§559`).
- **The config export now redacts every sealed secret, not three of five.** The redaction backstop
  missed two of the five `SecretId`s, so it would not have caught a leak of those two if
  `writeSettings` ever regressed (`§560`).
- **The packaged desktop app can no longer be used as a general-purpose Node runtime or Node
  debugger target.** The `RunAsNode`, Node-inspect and `NODE_OPTIONS` fuses are off and only `app.asar` is
  loaded, so the shipped exe can no longer be run as a plain Node interpreter or attached to by a
  Node debugger. To keep the app starting with `RunAsNode` off, its server now launches via
  Electron's `utilityProcess.fork` instead of the old child-process spawn (`§561`; the CI
  desktop-package job does not yet confirm the fuses on every build — tracked open).
- **The packaged app's server no longer inherits `NODE_OPTIONS` (or `NODE_PATH` /
  `NODE_REPL_EXTERNAL_MODULE`) from its launch environment.** These can make Node load or execute
  code, or attach a debugger, that was never part of the app. A packaged-exe probe — launch with
  `NODE_OPTIONS=--require <a script that writes a marker file>` set, let the server start, quit,
  check for the marker — found no marker either way, with or without this change. The probe's only
  positive control was plain Node outside Electron, so it does not establish why: whether the fuse,
  Electron's own packaged-app `NODE_OPTIONS` restrictions, or the utility process simply ignoring the
  variable is what blocked it. The scrub is kept as belt-and-braces defence in depth (`§561`).

Two follow-ups filed by the same audit remain open: quadratic regexes outside the OOXML extractors,
in `html-to-text.ts`, `narrative-html.ts`, the Markdown fenced-block reads and the RAID escalation
write path (`buildEscalationEntry`) (`§578`), and an xlsx whose rows each reach column XFD, bounded
only by the inflate cap rather than a row budget (`§579`).

## [1.10.0] - 2026-09-18 "Leonard"

The Budget forecast now shows one card at a time — a switch above it lets you pick "At current
pace" or "At current efficiency", remembered per device, and the chosen card carries a badge
showing its health at a glance. On the Budget report, the forecast and burn-down live in one
Forecast section, with the card and chart side by side on wide screens.

### Added

- **The Budget forecast shows one card at a time.** A switch above the card — "At current pace" /
  "At current efficiency" — picks which forecast reads, remembered per device
  (`budgetForecastView`, defaulting to pace); the switch is hidden when printing, so the printout
  shows the card you had chosen.
- **The shown card carries a red/amber/green badge** naming its own variance at completion at a
  glance — no badge when there is no budget to compare against or the forecast cannot be
  calculated yet.
- **The Budget report's Forecast and Burn-down sections are now one "Forecast" section** — the
  card sits beside the chart at roughly 30%/70% on wide screens, the two stack into one column
  below 1280px, and the recorded-change table runs full width underneath.

### Changed

- **The gap line now names both readings it compares** — "The pace and efficiency forecasts
  differ by …" — instead of leaving the reader to infer which two figures it means.
- The dashboard budget tile is unchanged by this release.

## [1.9.0] - 2026-09-18 "James"

The budget report and dashboard burn-down and cumulative charts now answer "what was that worth"
wherever you point. Hover, tap or use a pen over a plotted date, or reach one by keyboard, to open a
box naming every line's value there with a one-line explanation of what it means, and the same words
are spoken to a screen reader.

### Added

- **The budget charts get a hover, tap and keyboard readout.** Point at, tap or use a pen on any
  plotted date on the burn-down or cumulative chart — on both the Budget Report and the dashboard
  tile, since they share the same chart — to open a box listing every line drawn at that date: its
  value in the current unit and a one-line explanation of what it means, in the legend's order. A
  stop with nothing to show there is left out of the box rather than shown empty.
- **The chart is reachable by keyboard.** Tab to the chart, then use the Left and Right arrow keys
  to step from one stop to the next, Home and End to jump to the first or last, and Escape to close
  the box; the same rows are spoken to a screen reader through a live region as you step.
- **The box stays on screen.** It is clamped inside both the chart and the browser window, so it
  never runs off either edge.

### Changed

- **The info-hint bubble (ⓘ) now shares its box styling with the chart readout** instead of drawing
  its own — no visible change to the existing hints.

## [1.8.0] - 2026-09-17 "Rendell"

The budget chart now shows where the budget moved. Every budget change is recorded, the cumulative
chart steps the budget line at each one and names the bucket, and each forecast separates what
performance caused from what added scope caused. On Turso, a percent complete typed in by hand now
feeds the earned-value line too. Closes follow-ups 469, 549 and 552–557; opens 551.

### Added

- **Budget changes are recorded.** Creating, editing or deleting a budget bucket in a way that moves
  the project's budget at completion records the date, the bucket and the amount, in euros and in
  hours. The first recorded change also records the budget as it stood just before it, as the
  starting point. The history is saved with the project on every storage backend and is not exported.
- **The cumulative chart shows the budget moving.** The budget line steps at each recorded change,
  with a marker naming the bucket and the amount ("removed" for a deleted bucket), and a dashed
  reference line labelled "Budget at start of recording" shows where it began. The chart's
  screen-reader description lists the changes.
- **A change table on the Budget Report** lists every recorded change — date, bucket, amount and the
  added scope to date — and closes with the split below, taken against the pace forecast.
- **Each forecast card splits its variance at completion**, from the day recording started, into
  Performance (the starting budget less the estimate at completion), Added scope (the recorded
  changes) and, when it is at least half a euro or half an hour, Unexplained budget change: budget
  movement no recorded edit accounts for, such as a capacity, absence or holiday change, an undo, a
  restored version or an applied template. Until the first change is recorded, the card says the split
  starts then.
- **On Turso, the earned-value line covers buckets whose percent complete is typed in by hand.** Each
  Trends snapshot now also keeps every bucket's percent complete, and the line uses those figures for
  the past and today's figure for today.
- **The earned-value line says where it is incomplete.** A stretch that leaves out a budgeted bucket —
  one with no recorded percent complete, or one created later — is dashed and labelled with the
  buckets it leaves out, today's point included. Where a bucket starts counting, the chart names it
  and the amount it adds.
- **The steps, markers and change table follow the chart's € / Hours switch.** Each forecast card
  shows the split in euros, and in hours too inside its "In hours" line whenever that line shows.

### Changed

- **The dashboard budget tile shows the chart alone.** The change table and its split appear on the
  Budget Report only.
- **The change table sits below the chart** and moves beside it only on a window at least 1536 pixels
  wide, where both fit without cutting off figures.
- **The earned-value tooltip names both sources**: linked-task completion dates and, for hand-entered
  buckets, the percent complete recorded in snapshots.
- **Trends snapshots no longer store a currency**, which nothing read (follow-up 469). The column stays
  in existing Turso databases for now, because older app versions still write to it (follow-up 551).

### Fixed

These were found in the new budget surfaces above before release; no earlier version had them.

- **The change table's scrolling area can be reached with the keyboard.**
- **Change labels on the chart no longer overlap.** They are staggered into rows, and each sits on a
  background so the marker lines behind it do not cross the text.
- **In the change table, a sign stays with its amount and a date stays on one line.**
- **Figures in the change table are no longer cut off** beside the chart on laptop-sized windows.
- **The legend shows the solid "Earned value" entry only when a solid line is drawn** (follow-up 552).
- **A bucket that joins with a negative amount reads "-", not "+-"** (follow-up 553).
- **Today's earned-value point is marked partial, and names a joining bucket, like every other point**
  (follow-up 556).
- **After two devices' histories are merged, the split and the table start from the earliest recorded
  starting point and count changes in date order** (follow-up 554).

### Internal

- The Next Actions and AI dashboard model now receives the recorded budget history (follow-up 555).
  This changes no visible output today: nothing that reads that model uses the forecast figures yet.
- The browser test data carries a budget history, so the accessibility and visual runs now render the
  change table, the split and the stepped budget line (follow-up 557).

### Known limitations

- Outside Turso there are no snapshots, so a bucket whose percent complete is typed in by hand still
  leaves the earned-value line partial for past periods.
- The history starts with the first budget change made on this release; earlier changes were never
  recorded.

## [1.7.1] - 2026-09-16 "Sayers"

Closing a budget bucket no longer flatters the forecast. Leftover budget passed to a successor was
counted twice, which raised the project's budget and made every forecast figure look better than it
was. Closes follow-up 550.

### Fixed

- **Closing a bucket that passes its remaining budget to a successor no longer inflates the project's
  budget at completion.** The leftover was counted twice — once in the closed bucket's own budget and
  again as the successor's inherited budget. Measured on a project whose honest budget was 150 hours:
  it read 210 hours once the predecessor was closed. Budget value, both win/loss figures and the
  percentage of budget consumed carried the same error.
- **Every forecast figure that rides the project budget is corrected with it** — variance at
  completion, the date the budget runs out, and the burn-down chart's budget line. Before this,
  closing a bucket made a project appear healthier with no scope added and no work delivered.
- **Earned value now sits on the same footing as the budget it is compared against.** Previously a
  project could report having earned more than its entire budget (26,000 against 20,000), being 130%
  complete, needing a negative amount to finish, and a cost at completion below what it had already
  spent. On a part-finished project the cost at completion was understated by 17% and the remaining
  cost by a factor of three.
- **A bucket holding only inherited budget no longer blanks the project's earned value.** It
  contributes nothing to earned value by definition, but was still required to report a percentage
  complete, and the whole project's earned value went blank when it had none.

### Note

Any project with a closed bucket feeding a successor will see its forecast figures change on this
release. The new figures are the correct ones; the previous ones overstated the project's health.

## [1.7.0] - 2026-09-16 "Sayers"

One burn-down chart replaces the twin charts, with switches for how you read it and which unit it
counts; every forecast now comes in hours as well as euros; and when cheaper roles burn more hours
than planned, the report says so instead of leaving you to spot it. Closes follow-ups 501 and 504.

### Added

- **The Budget Report and the dashboard budget tile share one burn-down chart** with two switches:
  Burn-down or Cumulative, and € or Hours. Each device remembers what you picked. The chart draws both
  forecast lines — at current pace and at current efficiency — anchored to the last real data point,
  and marks where the budget runs out.
- **In the cumulative view the chart also draws the earned value delivered so far**, built from the
  dates work was actually completed. A bucket whose percent complete was typed in by hand has no such
  history, so no line is drawn for it (follow-up 549).
- **Every forecast card now carries an "In hours" line** — estimate at completion, variance and, on the
  pace card, the date the hours run out. An overrun in effort is visible even where the money still
  looks fine.
- **When cheaper roles burn more hours than planned, the report says so.** A banner names the driver,
  a "Where the hours went" table compares each role's share of booked hours against its planned share,
  the facts row shows the rate actually being booked per hour against the planned rate, and a chip
  appears on both forecast cards and on the dashboard tile. Every rate figure covers hourly buckets
  only and names the fixed-price hours it leaves out.

### Fixed

- **A booked rate of zero no longer reports a 100% drop against plan.** When every booked hour sat on
  an unpriced role — or one whose role record had been deleted — the rate comparison was computed
  against nothing and always raised the signal. It is now left out instead.
- **The chart's description for screen readers names the figure it reads out.** In the cumulative view
  the spoken figure is the variance while the visible labels show the estimate at completion; the
  wording said neither, so the two could not be told apart.
- **The role table has a name for screen readers.**

### Known issues

- Buckets whose percent complete was entered by hand carry no earned-value history, so the cumulative
  chart cannot draw one for them (follow-up 549).

## [1.6.1] - 2026-09-15 "Ishiguro"

The desktop app moves to Electron 44, shows the app's own Version panel, and sends links to other
websites to your browser while sign-in stays in the app. Opens follow-ups 547 and 548.

### Changed

- **The desktop app now runs on Electron 44** (Chromium 152, bundled Node 24, matching the rest of the
  app); Electron 33 no longer receives security fixes.
- **In the desktop app, Help → Version opens the same Version panel the app itself shows** — version
  name, build date and highlights — in the app's own language, plus a desktop section with where the log
  file is and how to get updates. The separate native dialog is gone.
- **In the desktop app, links to other websites open in your normal browser** instead of an app window.
  Pop-outs, PDF export and the Microsoft sign-in popup stay in the app, including a sign-in that
  redirects to your organisation's own identity provider.
- **The CI desktop-package job pins its build image** (`electronuserland/builder:24-wine-05.26`)
  instead of following a moving tag.

### Known issues

- The desktop sign-in popup's state handling has no unit tests; its last three defects were found by
  review (follow-up 547).
- An edit made while a project's first load is still pending is overwritten when that load lands
  (follow-up 548).

## [1.6.0] - 2026-09-15 "Ishiguro"

The budget now says where it is heading: the Budget Report forecasts the cost at completion two ways,
the dashboard rates the budget by that forecast, the Budget view links to it, and the task-effort
indices are named so they cannot be mistaken for the forecast's figures. Closes follow-ups 499 and
543; opens 546.

### Added

- **The Budget Report has a Forecast section.** A facts row above it shows "Budget (BAC)",
  "Actuals (AC)", "Remaining" and "Earned value (EV)". Two cards follow: "At current pace" assumes
  spending continues as in the last 20 working days, and "At current efficiency" assumes the remaining
  work costs what finished work cost. Each card shows its estimate at completion (EAC), variance at
  completion (VAC) and estimate to complete (ETC); the pace card adds the burn rate per day and the day
  the budget runs out, and the efficiency card adds CPI and SPI. When both forecasts exist, a line says
  how far apart they are, as a warning once the difference reaches 10% of the budget, and how many extra
  working days the efficiency forecast needs beyond the planned end.
- **The forecast says when it cannot be calculated yet.** Banners explain that the current-pace
  forecast starts on a given date or once hours are booked, that no hours were booked in the last 20
  working days (with the last booking date), that part of the burn rate comes from hours entered per
  month or per week and spread evenly over its working days, or that the current-efficiency forecast
  needs a % complete on every budget bucket, naming the ones missing. When the current-efficiency card
  cannot be calculated it shows what it needs instead, and a project with a fixed-price bucket notes that the overrun is internal
  effort and the client price does not change.
- **Every forecast term has a tooltip** that explains it and shows the calculation with the project's
  own figures.
- **The dashboard "Budget burn" tile shows the forecast headline**, the EAC range and VAC with the
  run-out date, or the actuals against the budget while there is no current-pace forecast, with the
  first forecast notice below it.
- **The Budget view shows a forecast line above the bucket cards**, with a link to the Budget Report.
  It does not appear in a popout.

### Changed

- **The dashboard Budget rating follows the current-pace forecast once it exists.** From 20 working
  days after the first booking, and while hours were booked in the last 20 working days, the rating is
  green when the current-pace VAC is zero or above, amber below zero and red at −10% of the budget or
  worse. Before that, and whenever nothing was booked recently, spend against the budget stays the
  signal. The effort CPI still turns the rating amber or red on its own, and a manual override still
  wins.
- **The Budget rating a Trends snapshot records follows the same rule from this version on.** A
  snapshot captured after the upgrade can therefore carry a different colour than the one before it
  without the budget having changed, and the budget trend Next actions reads from two snapshots with no
  remaining cost can show that step as a change. Snapshots captured before the upgrade keep the rating
  they were stored with.
- **The "Budget burn" tile's spend box reads "Spent"** instead of "Budget", with the hint "Spent so far
  against the total budget, coloured by that ratio. Not the forecast — the line above shows where the
  budget is heading."
- **The task-effort indices are called "Effort CPI" and "Effort SPI" everywhere.** This covers the
  Budget Report's "Earned value · effort" section, the Trends KPIs, the dashboard health help, Next
  actions reasons and the "Schedule: Effort SPI — warn below" and "Schedule: Effort SPI — critical below"
  settings, Help and the AI prompt label "On track? (Effort CPI)". Bare CPI and SPI now mean only the
  forecast's price-based indices.
- **The Budget view's "Cost recovery" tile is now "Internal cost index"**, and its hint says both
  figures are at internal rates and that it is not the forecast's price-based index.

### Fixed

- **A dated TimeLog Apply no longer leaves a period total of the other granularity behind** (follow-up
  543). Applying weekly hours removes a month total covering one of the applied days, and applying
  monthly hours removes such a week total, so switching the plan between monthly and weekly no longer
  counts those hours twice.

### Known issues

- The period total that a dated TimeLog Apply removes is deleted whole, including hand-typed hours for
  days the Apply did not cover, and the Apply confirm dialog does not mention it (follow-up 546).

## [1.5.1] - 2026-09-15 "Highsmith"

One rule for email addresses in every email field, a correction to a person's email that reaches the
records holding a copy of it, three places a popout or a project delete escaped its guard, and dates
that are not on the calendar. Closes follow-ups 90, 91, 204, 323, 447, 533 and 539; opens 537, 538,
541 and 542.

### Fixed

- **An email field refuses a changed address that is not valid or holds a comma or semicolon.** The
  task, absence, shift, resource, stakeholder and RAID editors, the project contact persons, bulk
  edit and the escalation and inquiry prompts now refuse it with "That doesn't look like a valid email
  address." or "An email address cannot contain a comma or a semicolon.", and the AI tools refuse it
  too, where several of them saved any text before. A person's additional address holding a comma or
  semicolon is split in two on a CSV, Markdown or Turso save. Only a changed value is judged: an
  address already stored keeps loading and can be saved unchanged, and clearing a field is always
  allowed.
- **The Jira and TimeLog settings keep the last valid email while you type.** Typing is never
  blocked; an invalid address shows an error under the field and is not stored until it is valid.
- **A stored `Name <address>` becomes the bare address.** It loads that way on every storage
  backend, and the editors and AI tools store it that way, so the same value is judged, previewed and
  saved. A RAID escalation recorded to such an address is kept instead of being dropped on load.
- **Imports say which records still hold an unsafe address.** Opening a file, switching to a project
  that is not on Turso for the first time in a session, applying a template, or creating a project from a template or an AI
  seed shows one notice naming those records. An AI seed leaves such an address blank, and Jira and
  Outlook contact sync blank one and record a diagnostic, while keeping the record.
- **Correcting a person's email updates the records that copied it.** When a person's primary email
  changes in the Resources editor or through the AI assistant, linked tasks, RAID owners, absences,
  shifts, stakeholders and project contact persons still holding the old address get the new one.
  Jira-synced tasks and escalation history are left alone, and a row carrying a different address is
  not touched. The save and every copy are one undo step, and the Undo toast counts the linked records
  updated. Clearing the email does not propagate.
- **"+ Add" in a person picker no longer creates a person with an unsafe email** carried over from the
  field; the person is created without an email instead.
- **A popout can no longer create a person** from a person picker or the task form's address-book
  button (follow-up 90).
- **A popout no longer records or replays undo.** Edits there push no undo entry and show no Undo
  toast, and Ctrl+Z / Ctrl+Y do nothing (follow-up 91).
- **Permanently deleting a Turso project also removes its chat threads, committee report versions,
  snapshots and version history.** They were left behind; the delete now clears them together with its
  document images, in a separate step that records a diagnostic if it fails (follow-up 204).
- **A date that is not on the calendar, such as 2026-02-30, is no longer stored on save** (follow-up
  539). When a file or Turso project loads, an optional date of that kind is blanked and a required one
  is kept as stored, so no record is dropped, and most such dates are recorded in the diagnostics. An AI
  update of an absence, milestone, change or RAID item that does not change its stored date keeps it as
  stored.

### Changed

- An optional date already stored as a day that does not exist loads blank from a file or Turso
  project, and the next save stores it blank.
- Follow-up 323 is closed by design: deleting a single task still does not switch off the save guard
  that refuses a mass deletion, because deleting one task can never trip it. Follow-up 533 is closed as
  an accepted limit: an address already split by an earlier save cannot be rebuilt.

### Known issues

- The stakeholder editor saves name, organization, title and notes uncapped when the form is submitted
  with Enter before leaving the field; they are cut to their limit on the next load (follow-up 541).
- A calendar event still accepts a day past its month's end, such as 2026-02-30, and shows it on the
  day it rolls over to in the next month (follow-up 542).

## [1.5.0] - 2026-09-15 "Highsmith"

TimeLog actuals keep their booking days, so hours applied from TimeLog stay counted when a plan
switches between monthly and weekly periods. Closes follow-up 169; opens 543, 544 and 545.

**Upgrade note:** do not roll back past this release once TimeLog hours have been applied. An older
build does not recognise the new day keys and drops those actual hours when it loads the project.

### Changed

- **TimeLog Apply keeps booking days.** Apply writes each person's hours per booking day into the
  budget line and replaces every period it covers as a whole, including hours typed by hand into
  that period. The budget report, the burn-down and the Budget view add day hours into whichever
  month or week contains them, so changing the plan granularity after a fetch or an Apply no longer
  leaves hours under keys the report never reads.
- **A period holding TimeLog hours is read-only in the Budget view.** Its actual cell shows the
  period total and explains "From TimeLog. Re-apply to change." on hover and to screen readers.
  Periods without TimeLog hours stay editable.
- **The TimeLog cache stores day hours compactly.** Each device keeps fetched bookings in a packed
  form, several times smaller than the unpacked one, so a large project fits the storage budget.
  Caches saved by an earlier build still load.

### Added

- **A warning when fetched bookings cannot be saved on this device.** If the browser refuses to
  store the TimeLog cache, the TimeLog panel says so and suggests applying the bookings now or
  freeing browser storage. The stale cached copy is removed, so a reload shows the bookings as not
  fetched rather than an older fetch.

### Known issues

- After an Apply at one granularity, a period value at the other granularity is kept and added to
  the day hours once the plan switches back — whether it was typed by hand or written by an Apply
  before 1.5.0. For example, apply on a monthly plan in 1.4.0, apply again on a weekly plan in
  1.5.0, then switch back to monthly: that month counts its TimeLog hours twice. Re-applying at the
  monthly granularity removes the extra value (follow-up 543).
- A booking dated on a day that does not exist, such as 2026-02-30, lands in February in the
  monthly view but in March in the weekly view (follow-up 544).

## [1.4.0] - 2026-09-14 "Hammett"

A new Version panel and start-window branding, plus five interface fixes: Outlook
sync button names, the chat attach button, Kanban lanes, guardrail insight links
and Gantt row numbering. Closes follow-ups 42, 47, 79, 362 and 273; opens 540.

### Added

- **The Version panel is a short pitch instead of a release history.** It shows
  one line on what the app is and five highlights of what makes it different, in
  English and German, in place of a list that had grown by one entry per release.
  The tech-stack line and the employer footer are gone; the footer now shows the
  EUPL-1.2 licence, "Created by Sebastian Maute · Built with Claude Code", and
  links to the GitHub repository and to LinkedIn. `CHANGELOG.md` stays the
  release history, and a release no longer adds a highlight.
- **A new start-window banner and larger header logos.** The new-project start
  window shows the transparent beacon banner. The classic header logo is 300×70,
  and the modern sidebar logo spans the full sidebar width at the same
  proportions.
- **A guardrail insight's person link opens that person.** It now switches to the
  Resources directory, opens the person's editor and highlights the row, where it
  used to open the Resources view and stop. Global-search resource hits, Recents
  and `#resources/<id>` links take the same path.

### Fixed

- **Outlook Push and Pull buttons name their entity** ("Push to Outlook – Tasks").
  In the classic layout the Tasks buttons and a RAID, Changes or Resources pane's
  buttons share the screen, and both used to read the same.
- **The chat attach button no longer clicks a `display: none` input.** Its
  hidden file input is now visually hidden instead, the pattern the other file
  pickers use, because some browsers refuse to open a picker for a
  `display: none` input.
- **A Kanban task lands in its person's lane by email.** A task with no resource
  link now matches the assignee email before the name, as loading already did, so
  a Jira-imported task with a different display name no longer gets a stray lane
  until reload. External people are never matched by email, the same rule names
  follow, so "Hide externals" cannot leave a droppable external lane behind.
- **The Gantt no longer numbers a milestone it does not draw.** A milestone whose
  stored date cannot be drawn used to take a row number, so its drawn twin was
  announced as "(1)"; it now takes no row, number or connector height. A project
  whose only milestones cannot be drawn shows the add-task empty state.

### Known issues

- Repeating a person link while that person's editor is already open re-runs the
  open. Unsaved edits are lost only if the stored record changed in the meantime
  (follow-up 540).

## [1.3.3] - 2026-09-14 "Chandler"

Accessibility and navigation fixes: field hints, stacked dialog close buttons,
absence email checks, the classic-to-modern layout switch and the TimeLog
project picker. Closes follow-ups 532, 461, 386, 389 and 478.

### Fixed

- **An info hint no longer becomes part of its field's name.** Screen readers
  and speech input used to hear a field's caption joined to its hint. The hint
  now sits beside the label, in the task and project forms, the absence,
  change, RAID, resource and stakeholder editors, Jira settings and the AI,
  integrations, general and localization settings. Dictation microphones moved
  out of field labels, and storage and model notes are now linked to their
  fields as descriptions.
- **A dialog opened on top of another names its own close button.** The
  linked-task, Jira conflicts and asset preview dialogs, and the confirmation
  dialogs, now label their close button "Close – <dialog title>", so saying
  "click Close" can no longer hit the dialog underneath.
- **The AI absence tools refuse a malformed assignee email**, as the task tools
  already did, and the review card rejects it first. The absence editor
  refuses an email you type that is not an address, but still saves an absence
  that already holds one when you change something else. Stored addresses are
  not repaired.
- **Switching from the classic layout back to the modern one keeps your view**
  and tidies the address bar, instead of sending you to the Dashboard or
  reopening an item you had opened from search.
- **The TimeLog picker resets when you switch between two projects without a
  code.** It used to keep the first project's customer and project selection.

### Known issues

- On a page that loaded in the classic layout, the first switch to modern still
  lands on the Dashboard or reopens an item opened from search (follow-up 536).
- A link to an item on a view other than the Dashboard ends on the Dashboard in
  development builds and loses its item id elsewhere (follow-up 535).

## [1.3.2] - 2026-09-14 "Chandler"

Data-loss fixes: rich text that merely opens with a bracketed phrase, Markdown
line endings, oversized meeting reports, email addresses holding a comma or
semicolon, and an oversized TimeLog cache entry. Closes follow-ups 32, 106,
108, 422 and 430, and closes 150 as an accepted limit.

### Fixed

- **Text that opens with a bracketed phrase is no longer deleted.** A
  description such as `<a note about pricing> is attached` was read as HTML and
  the words inside the brackets vanished. A tag now counts as HTML only when
  every attribute after its name carries a value, so that text stays as
  written. Markup the app writes is recognised exactly as before.
- **Stray carriage returns no longer disappear one per save.** Text holding a
  run of carriage returns before a line break lost one of them on every
  Markdown save and load. The whole run is now folded into the line break on
  the first save, and the text does not change after that.
- **An oversized meeting report is no longer cut in the middle of a tag or
  character.** A report over 100,000 characters was truncated at a fixed
  length. It now falls back to plain text cleanly, a report that opens with
  plain text before its first heading keeps its markup, and reports within the
  limit are stored unchanged.
- **An email address containing a comma or semicolon can no longer be split in
  two.** The resource editor, the AI resource tools and the AI inline edit now
  refuse a new additional email holding `,` or `;`, using one shared rule.
  Addresses already stored are kept, and nothing is changed when a workspace
  loads. The inline edit's preview card now matches what it saves.
- **An oversized TimeLog cache entry is no longer lost.** When one project's
  cached user list alone was too large for browser storage, the whole save
  failed silently. The entry now drops its user and project lists instead and
  keeps its totals and daily figures; the lists return on the next fetch.

### Known issues

- A stored email address that already holds a comma or semicolon is still
  split the first time the workspace is saved to CSV, Markdown or Turso
  (follow-up 533).
- The chat review card can reject one field while showing the call's other
  fields as landing; Apply sends the whole call, so those other fields are lost
  too (follow-up 534).

## [1.3.1] - 2026-09-13 "Chandler"

Budget and exchange-rate fixes, a burn-down that values fixed-price buckets
correctly, and a new default logo. Closes follow-ups 466, 471, 472, 474 and
475.

### Fixed

- **The burn-down values a fixed-price bucket from its contract amount.** It
  used hours × rate, so a fixed-price bucket's planned and remaining lines did
  not match the budget report. They now use the same basis as the report, and
  an overrun shows in the period it happens rather than being spread over
  later ones.
- **A bucket with no exchange rate is disclosed instead of silently counted
  1:1.** A non-EUR bucket whose rate could not be resolved still converts at
  1:1, but its currency now reads "no FX rate — converted at 1:1". The
  project total on the Budget panel, the budget report and the Dashboard budget
  tile says how many fixed-price contract amounts it includes that way;
  time-and-materials figures are already in EUR and are not affected.
- **The FX override accepts its own advertised minimum.** A small rate such as
  0.0001 was rounded to 0 and refused, and one that got through was rounded to
  0 again the next time the workspace loaded. Both now keep four decimals.
- **The bucket editor no longer offers an FX override on an EUR bucket.** The
  field is hidden for EUR, and switching a bucket to EUR no longer saves a
  leftover override that nothing would read.
- **Help no longer promises a burn-down forecast.** The chart compares planned
  remaining budget with actual remaining budget to date; the Help text now
  says so, in English and German.

### Changed

- **The sidebar and the classic top bar show the AI PM Cockpit banner by
  default.** A custom logo set under Branding still takes precedence, and the
  start window keeps its Harbor banner. The retired default logo files — the
  old app mark and the employer logos — were removed.
- **The README's "See it in a minute" starts from the desktop installer** on
  the Releases page, which "Install the desktop app" now links too.

## [1.3.0] - 2026-09-13 "Chandler"

A signal in Insights or Next actions can be logged as a RAID item, and an
escalation now leaves a record on the RAID item itself, whether it came from
the Escalate button or from the AI assistant. Closes follow-up 515.

### Added

- **Log as RAID from Insights and Next actions.** It opens the RAID editor,
  prefilled, over the current view. Saving from an insight marks it acted and
  links the two ("Logged as RAID #N", with an Open button). If the insight was
  resolved or dismissed while the editor was open, saving only adds the link.
  It is not offered on RAID-sourced actions or on project key-facts nudges.
- **Escalate records the escalation on the RAID item.** It stores who was
  escalated to and when, and the severity change, adds a note naming the
  recipient and writes an activity entry. The record is saved on every storage
  backend and left out of document exports and project templates.
- **A "Last escalated" column** in the RAID table, hidden by default and
  sortable, and a read-only list of escalations in the RAID editor.
- **The AI assistant can record an escalation.** It works like Escalate
  without sending mail: it adds the record, a note authored "AI created", the
  activity entry and the severity raise. It can only add to the history, never
  edit or delete it. A single escalation applies at once and can be undone —
  undo removes its record, its note and the severity raise — while two or more
  writes in one turn go to the review card.

### Fixed

- **Markdown storage no longer wipes a note log or escalation history.** A
  literal `<br>` in a cell was read back as a line break, which broke the
  stored list and dropped it entirely. It is now escaped, and files saved by
  earlier builds read back unchanged. A file saved by this build shows a
  backslash before such a `<br>` when an older build opens it.
- **A RAID editor opened before an escalation no longer undoes the severity
  raise when saved.**
- **An escalation recipient email containing `<` or `>` is rejected.**

## [1.2.0] - 2026-09-13 "Hodgell"

Every project row in the Projects list now shows how many of its eleven key
facts are set, the current project's missing facts surface in Next actions as
a single grouped row, and snoozing a grouped Next-actions row now snoozes the
whole group.

### Added

- **A project row shows key-fact completeness.** A meter and "N of 11" text
  appear on every row in the Projects list. The current project is measured
  live. With a shared Turso project list, every other row is measured live
  from that list too. With file-based projects, every other row reads a
  per-device snapshot cached while that project was open, so a row for a
  project never opened on this device reads "— of 11" ("— von 11" in German)
  instead of 0 of 11. Non-current rows also show their customer.
- **A banner on the current project names its missing key facts**, with a
  "Complete them" button that opens the project's edit form. A project with
  every key fact set shows a success banner instead.
- **Next actions groups the current project's missing key facts into one
  row**, opening the Projects view when acted on. It is always ranked below
  the Now tier. The dashboard's Top actions tile groups the same way, so the
  project takes one slot there rather than up to five.

### Fixed

- **Snoozing a grouped Next-actions row now snoozes every signal folded into
  it**, not only the row's primary one. This applies to every grouped row, not
  only the key-facts row — before this fix, a snoozed row could reappear
  immediately with its next-highest signal promoted to the top.
- **A Next-actions "open" action with a non-numeric id no longer writes
  `#<view>/NaN` into the address bar.** This affects any action whose id is
  not a number, such as the project id the key-facts row's CTA carries.

### Internal

- **A `.mimir` project marker file was added**, giving this project a stable
  id for Mimir memory replication across machines. Sync stays off for now.

## [1.1.0] - 2026-09-13 "Doyle"

A project needs only a name. Every other key fact can be filled in later, and
the app keeps a name-only project on every storage backend. This entry also
records two contributor-facing changes that merged after 1.0.3 without an entry
of their own: a documentation clean-up, and new checks that keep the follow-up
register in step with GitLab.

### Added

- **A project can be created and saved with only a name.** Code, project
  manager, customer, products, profit center, NACE section, deployment, start
  date, contacts and regulatory classification may all stay blank. Before this
  release, the loader discarded the whole project when any of these was blank:
  code, project manager, customer, products, profit center, NACE section,
  deployment, start date or regulatory classification. The form required all of
  them, and contacts too. Now the project is kept on every load
  path: JSON file, CSV, Markdown, IndexedDB and the Turso project list. A NACE
  section or deployment that is filled in must still be a known value.

### Changed

- **The project form requires only the name.** The required markers and their
  error messages are gone from the other fields. The end-before-start check and
  the four link checks stay. The contacts hint no longer says a contact is
  required, in English or German.
- **A project without a code shows a dash** in the projects list, the archived
  list and the Turso project picker. The project switcher already hid a blank
  code.

### Fixed

- **A TimeLog fetch for a project with no start date uses the 90-day default.**
  A blank start date used to be passed on as an empty date instead of falling
  back. This could not happen while the start date was required.

### Notes

- **⚠️ Do not roll back past this release once a name-only project exists.** An
  older build rejects a project with a blank code or start date. With a JSON
  workspace or IndexedDB, the project is dropped on load, and the next save
  writes the workspace without its project data. With CSV or Markdown, the
  project fails to decode. With a Turso tenant, the project disappears from the
  picker, but its row stays in the database.
- **Two projects without a code look like the same project to the TimeLog
  picker.** Both give it the same switch signal, so switching from one to the
  other in place keeps the first project's TimeLog customer and project
  selection. This follows from the code and has not been observed in a running
  app. Two projects sharing a code already behaved this way; a blank code just
  makes it likely. It is recorded as follow-up 532 rather than fixed here.

### Internal

- **The follow-up register and GitLab are one-to-one** (merged as !480). Every
  open register entry carries exactly one `**Work item:**` line naming its
  GitLab issue, or reads `none — decision record`. The 2026-09-11 demo backlog
  is mirrored as entries 499–530. Entries 479–498 are filed from a housekeeping
  audit, and 87 and 424 are closed with their remainders carried by other
  entries. `docs/tech-debt-register.md` is archived, and its open rows moved to
  entries 486 and 490–498.
- **Documentation housekeeping** (same merge). 28 superpowers plans and specs
  that did not ship as written now carry a dated status banner. Four over-long
  AGENTS.md sections moved into `docs/AGENTS/`: accessibility to
  `accessibility.md`, CI to `ci.md`, the Documents UI to `documents.md`
  ("Surfaces and editor") and the table primitives to `ui-shell.md` ("Tables").
  Twelve unreferenced files are deleted: three architecture notes, five starter
  SVGs, two one-off probe scripts and two stray plan attachments. Stale claims
  in AGENTS.md, `docs/AGENTS/` and the codemaps are corrected.
- **Two new register checks** (merged as !481, closing follow-up 531).
  `followups-workitems-check` (`npm run followups:workitems:check`) is BLOCKING.
  It fails when an open entry lacks exactly one conforming Work item line, when
  a closed entry still has one, or when two open entries claim one issue.
  `followups-gitlab-sync` (`npm run followups:gitlab:check`) is WARN-ONLY and
  runs on default-branch pushes and scheduled pipelines. It compares the Work
  item lines with the open GitLab issues in both directions, and skips when
  `REGISTER_SYNC_TOKEN` is unset. Both exit 1 on drift and 2 when they cannot
  scan.
- **This entry covers !480 and !481 after the fact.** Both merged after 1.0.3
  without a version bump or a changelog row.

## [1.0.3] - 2026-09-13 "Pratchett"

Shell polish. The app now opens where you would expect it to, the Ask Claude
button can be clicked at every window width, and toggles stop wasting room.

### Added

- **The app opens on the Dashboard.** A fresh start used to restore whatever view
  the last session ended on, because the address kept a record of it. On a fresh
  load, an address that names only a view is now treated as that leftover record
  and the Dashboard opens instead; Open Points opens when the Dashboard module is
  switched off. An address that points at a specific item, such as `#raid/123`,
  is a real link and still opens that item. Back and forward navigation are
  unaffected. The rule applies once per window, so a settings load, a module
  change or a project switch mid-session does not send you back to the
  Dashboard. Known cost: a shared link that names only a view, such as `#budget`,
  now lands on the Dashboard too.
- **Relaunching the desktop app brings its window back to the Dashboard.** Starting
  the app again while it is already running focuses the open window and shows
  the Dashboard.

### Changed

- **A toggle's check mark takes no room while the toggle is off.** The mark used
  to reserve its width in both states. It now collapses when a toggle is switched
  off and animates back in, which tightens toolbars. Seven places keep the old
  constant width, because there a toggle that changed width would move a control
  under the pointer on the very click that changed it: one-of-several choices
  (task health, the knowledge source filter, the new-project template cards),
  toggles in resizable table cells (milestones, budget people rows), the Gantt
  View menu, and the communication-template compare chips. The segmented control
  is unchanged.

### Fixed

- **The Ask Claude button sat behind the search field.** At around 900px wide, and
  again from 1024px to about 1340px, the whole button rendered behind the opaque
  search input in the top bar and could not be clicked. The top bar now shares
  width between its two halves: the search field and the action cluster can
  shrink, the project switcher truncates its name instead of pushing everything
  aside, and the Ask Claude label appears from 1280px rather than 1024px. Between
  1280 and about 1475px the page title and project name carry a mild ellipsis,
  which is the accepted cost of keeping the label visible at common laptop
  widths. Both the modern and the classic top bar are fixed.

### Notes

- **Switching from the classic layout back to the modern one also lands on the
  Dashboard.** The modern layout treats that switch as a fresh start, so you are
  moved off the view you were on. If you opened an item from search while in the
  classic layout, that item can open again instead; this follows from the code
  and has not been observed in a running app. Not opening anything on a layout
  switch is the alternative, and it is recorded as follow-up 478 as a product
  decision rather than fixed here.
- **The desktop main process is not covered by the standard pipeline.** The
  relaunch change is in `desktop/src/main.ts`, which only the manual
  `desktop-package` job compiles.

## [1.0.2] - 2026-09-12 "Pratchett"

Money. Every figure the budget engine produces is now EUR, and the surfaces say
so. Two defects are fixed, one of which had been quietly deflating contracts on
three surfaces at once; a third case — a whole *plan* held in another currency —
is registered rather than fixed, and is described below so nobody reads this
release as covering it.

### Fixed

- **A fixed-price bucket held in another currency was compared against its cost
  in EUR.** `BudgetBucket.fixedPriceAmount` is stored in the bucket's currency,
  but `computeBucketReport` read it straight into `revenue`, `budgetValue` and
  `consumedValue`, while `cost` is EUR by construction because role rates are.
  `contributionMargin` therefore subtracted across units, and a non-EUR
  fixed-price bucket reported healthier than it was. The engine now converts at
  its single read. The Budget panel had been converting the figure outward again
  and the Budget report printed it with a hardcoded € sign, which is why neither
  surface looked wrong standing beside the other.
- **An FX rate left on a EUR bucket was dividing the contract.** `resolveRate`
  tested a stored `fxRateOverride` *before* the `currency === "EUR"`
  short-circuit. That was harmless until the engine began dividing by the rate —
  from then on an 80,000 EUR contract carrying a stale 1.1 printed 72,727 on the
  project rollup and throughout the Budget report. Reachable without editing
  storage: the bucket modal's currency select never clears the override, and the
  FX field is gated on the advanced field tier rather than on the currency. The
  rate means units of the bucket's currency per 1 EUR, which for a EUR bucket is
  1 by definition, so the EUR case is now decided first. Deciding it at read time
  also repairs buckets that already carry a stale override, which clearing the
  field on switch could not have done.

### Changed

- **Four budget surfaces now say EUR** where they had shown the plan's symbol,
  because that is what the engine now produces. Trends is fixed at the reader
  instead, since snapshots already persisted carry a non-EUR currency and cannot
  be relabelled retroactively.
- **The money ratio on the Budget panel is no longer called CPI.** CPI is EVM's
  term of art for a different number; the ratio is now named for what it is. Its
  hint and two win/loss hints are corrected in both English and German — the
  win/loss hints had described the fixed-price and time-and-material cases as if
  they were one.
- **`Plan.currency` is narrowed** from `string` to the `BudgetCurrency` union.
  The IndexedDB load path — the one path that does not run `sanitizePlan` —
  coerces a stored value outside the union.
- **The sample workspace gains a USD contract with a rate override,** so the
  currency path has a fixture at all; the golden serializer fixtures are
  regenerated to match.

### Notes

- **A non-EUR *plan* is still not supported, and one case is now worse than
  before this release.** Nothing decides what currency a role rate is in. When a
  plan and a bucket share the same non-EUR currency, the contract amount and the
  role rates are already in one unit, so the new conversion is unwarranted and
  the margin is wrong where it used to be right. All three conjuncts are needed
  and the first has no user-facing path — no UI control writes `plan.currency`,
  so reaching it takes a hand-edited workspace or a directly written database
  row. Registered as follow-up 473 and issue #79; the recommended end state is
  narrowing that field to the literal `"EUR"`, deferred because `USD` and `GBP`
  are legal today and coercing them changes what the product accepts.
- **Two disclosure gaps, one shared cause.** A non-EUR bucket with no override
  and no fetched ECB rate resolves to rate 1 and is summed into the EUR rollup at
  par (follow-up 474, issue #80), and a EUR bucket's override is still editable
  and persisted while now being ignored (follow-up 475, issue #81). No figure
  moved in either case — at rate 1 the conversion is the identity — so both are
  about what the screen says rather than what it computes. The `(×rate)` suffix
  that would disclose either renders only while the rate is not 1, which is
  exactly the condition both describe.
- **This entry is written after the fact.** The currency work merged as
  `e8659db5` without a version bump or a changelog row, and no gate can see that:
  `version-sync-check` compares `version.ts` against its satellites, so with no
  bump there is no drift to report. Nothing checks that a user-visible change
  earns an entry here.

## [1.0.1] - 2026-09-12 "Pratchett"

Everything in this release is about the desktop app: two things a colleague
running the packaged installer could not do, and one it was offering them that
could never work. The web app is unchanged apart from the Print buttons, which
it keeps.

### Added

- **Printing, from `File → Print…` and `CmdOrCtrl+P`.** Electron refuses a
  renderer-initiated `window.print()` — the refusal is embedder-wide, so no
  amount of per-window configuration reaches it — which is why every Print
  button in the packaged app had silently done nothing. The menu route calls
  `webContents.print()` from the main process instead, and it targets the
  **focused** window, so a popout or an export tab should print itself rather
  than the main view — the code supports that and no run has shown it, which is
  why it appears in the owed list below rather than as a settled fact. The
  `{ role: "fileMenu" }` that used to sit there expands, on the evidence of the
  installed binary, to a lone Quit item on Windows; the branch records that the
  platform branch itself is an inference from the surrounding menu rather than
  something the probe printed. Either way the hand-built File menu keeps Quit, so
  nothing a user had is relabelled or lost.
- **`Help → "Check for updates…"`, and the same link in the Version dialog.**
  The app ships no auto-updater and performs no version check. The GitLab project
  is `internal`, so nothing unauthenticated could poll it, and giving the app a
  credential would make that credential the only integrity control over code that
  executes on every laptop — the installer is unsigned. A link the user clicks
  keeps the authentication where it already is, in their browser, as themselves.
  The Version dialog now says updates are manual and names the Releases page.

### Changed

- **The in-pane Print buttons no longer render in the desktop app.** `PrintButton`
  returns nothing under an Electron user agent (`src/app/desktop-shell.ts`), read
  through the `useSyncExternalStore` pattern the global search box already
  established, because this tree is server-rendered and the server has no
  `navigator`. Hiding rather than disabling: a disabled Print button in every pane
  invites "why is printing broken?", where its absence plus a working File menu
  invites nothing. Consequence for anyone reading a toolbar assertion: in the
  desktop shell a pane's trailing control group is one member shorter than
  whichever arity that pane documents — `Print · reset-columns · reset-pane-size`
  is the rule, with the Dashboard and Reports variants beside it — and that is not
  drift. It is not every pane: a pane that never had a Print button in the first
  place (Budget among them) loses nothing. The web app is unaffected and keeps all
  of them.

### Fixed

- **A cancelled print dialog is no longer recorded as a failure.** Cancelling
  arrives at the callback as `success: false`, indistinguishable at that point
  from a real error; the reason is now classified, and `launch.log` — the file
  users are asked to send when something is wrong — no longer gains a
  `print failed:` line for a deliberate cancel.
- **`Help → Help` can no longer throw at a window the user has closed.** It
  called `executeJavaScript` on a window reference that is assigned once and
  never cleared, so the optional chain guarded only the pre-start window, and the
  `.catch` beside it could not help either — a synchronous throw from a destroyed
  `webContents` creates no promise to reject. Reachable with a popout open and
  the main window closed, where the app lives on with its menu. One pure
  liveness decision now serves that menu action and the print route both, rather
  than each restating it.
- **A failure during startup is logged and surfaced.** `app.whenReady().then(start)`
  had no `.catch`, and nothing in the shell handles a rejected promise, so any
  throw on the way up meant no window, no dialog and nothing in the log. It now
  logs the cause and goes through the same failure path as every other startup
  problem.

### Known limitations

- **PDF export is still inert in the packaged app.** The export menu, the
  projects panel and Documents all reach code that opens a window and calls a
  renderer `window.print()` inside it — the same refusal as above, so the window
  opens, renders the whole document, and silently never prints. It fails worse
  than the buttons this release removed. Filed as follow-up 468 with the repair
  sketched (a main-process route, plus a decision about whether those surfaces
  keep opening a tab at all); `docs/desktop-rollout.md` tells a user what to do
  in the meantime. The web app is unaffected.

### Notes

- Seven behaviours here can only be confirmed against a packaged build and are
  owed: `Ctrl+P` in a focused popout, a cancelled dialog leaving no
  `print failed:` line, the File menu reading Print… / ─── / Quit, the
  first-paint flash as the server-rendered Print buttons drop on hydration, the
  export tab's own `Ctrl+P`, `Help → Help` with the main window closed and a
  popout open, and the two Electron API lookups in `desktop/src/main.ts`. The last
  of those was on the branch's own owed list and is kept here rather than dropped:
  the popout and Help → Help checks exercise the window-resolution paths but not
  those lookups, so nothing already listed covers it.
- No MR job typechecks `desktop/src/main.ts` — the root `tsconfig.json` excludes
  it by name, and only the manual `desktop-package` job compiles it (its script
  runs `tsc -p desktop/tsconfig.json`, which is the sole thing that does). That
  job was played on the merged branch and passed — job 29818, pipeline 6918, on
  `217f9658` — so the cross-module move in that branch's last commit is compiled,
  not merely greppable. The pure helpers extracted beside it *are*
  in the unit gate, since `vitest.config.ts` includes `desktop/**`.

## [1.0.0] - 2026-09-11 "Pratchett"

This release replaces `v0.303.0` below: that tag's Release and tag are being
withdrawn by hand, and 1.0.0 is the one kept as the first published installer
release.

### Changed

- **The Windows installer no longer carries sharp's Linux binaries.** CI packages
  the installer on a Linux runner, so `npm ci` had been installing
  `@img/sharp-linux-x64` and `@img/sharp-libvips-linux-x64` (18 MB unpacked, about
  6.0 MiB compressed) into the Next standalone server the installer bundles —
  binaries Windows can never load, for a native module the app never calls
  (nothing imports `next/image`). `desktop/electron-builder.yml` now filters
  `@img/**` and `sharp/**` out of that `extraResources` copy, and the
  `.desktop-package` CI job (shared by `desktop-package` and
  `desktop-package-tag`) fails the build if a sharp package reappears anywhere
  in the packaged app. Measured on a manual `desktop-package` run against this
  branch (job 29645, MR !471 pipeline 6908): the installer shrank from
  103,565,559 B (v0.303.0) to 97,186,650 B — 6,378,909 B, about 6.1 MiB,
  smaller — and the sharp guard ran and passed. GitLab accepted the resulting
  97,169,276 B artifact archive, leaving about 7.3 MiB of headroom against
  GitLab's per-job artifact size limit, up from about 1.3 MB before this fix —
  both figures assuming the limit is GitLab's documented 100 MiB default,
  which is still unconfirmed for this instance (the setting is admin-only).

### Added

- A spike write-up
  (`docs/superpowers/specs/_probes/2026-09-10-wine-runner-and-artifact-size.md`)
  recording what the first four installer builds (`desktop-package` /
  `desktop-package-tag`) and the first published GitLab Release actually
  measured: the `electronuserland/builder:wine` image took 45 s to pull on the
  first run and 43 s on the second, then under 1 s on each of the two runs that
  followed (all four at the same image digest), so the runner keeps it cached
  once pulled; the installer plus its `.blockmap`, a 103.5 MB archive, was
  accepted by GitLab — which rules out a decimal 100 MB limit, and is about
  1.3 MB under the 100 MiB default, if that is the limit here; the uploaded
  artifact carries only the
  installer and its `.blockmap`, never `win-unpacked/`; and a signed-in
  colleague who is not a member of this project could open the Release's asset
  link and download the installer (the project is `internal` with
  `public_jobs: true`).
- `docs/open-followups.md` §462: there is no Linux installer anywhere in this
  pipeline, only the Windows NSIS target.

### Known limitations

- Carried over from 0.303.0, unchanged by this release: the installer is not
  code-signed, so Windows shows "Windows protected your PC" on install; the
  desktop app starts with its own empty data store even if you have used the
  app in your browser; and the desktop menu labels are English-only.

## [0.303.0] - 2026-09-11 "Christie"

### Added

- **A Windows desktop app.** AI PM Cockpit now comes as a Windows installer that
  installs for your user only — no admin rights, no Node.js, no terminal. The app runs
  its own server inside the desktop shell, bound to `127.0.0.1:17300` and never to the
  machine's network address. The port is fixed on purpose: the app's saved data belongs
  to it, so if another program already holds it the app says so and refuses to start
  rather than quietly moving somewhere else. Opening it a second time brings the running
  window to the front; closing the window closes the app. A failed start or a stopped
  background service is reported in a dialog, with a launch log at
  `%LOCALAPPDATA%\aipm-cockpit\logs\launch.log`. The Help menu opens the app's own Help
  view, and **Help → Version** shows the version and where that log file lives.
- **It looks like itself.** The installer, shortcuts, taskbar and window say
  "AI PM Cockpit" and carry the app's icon instead of Electron's; the exe's version
  details name its author, Sebastian Maute, rather than "GitHub, Inc."; the installer has
  a branded sidebar and its own icons; and an animated splash with the app banner shows
  while it starts. The installable web app's manifest now uses the same name and logo.
- **Releases from a tag.** Pushing a `v<version>` tag runs a pipeline that first checks
  the tag names exactly the app's version (`npm run tag:check`), then builds the Windows
  installer as an artifact that never expires, then creates a GitLab Release whose asset
  link points at it (`npm run release:publish`). The step-by-step procedure, and how to
  recover a red tag pipeline, is in `docs/RUNBOOK.md` under "Publishing a desktop
  release"; `docs/desktop-rollout.md` tells colleagues where to download the installer
  and what to expect on a first run.
- `npm run e2e:desktop` smokes the packaged app on your own machine: the window is
  styled, it reports this checkout's version, and its server answers on loopback while
  refusing on the machine's LAN address. It runs in no CI job.

### Changed

- **The README is now an entry point**: why the cockpit exists, a one-minute tour, how
  to get started (the desktop install first, then running from source) and an index of
  the documentation. The detail it used to carry lives in files of its own —
  `docs/storage.md`, `docs/integrations.md`, `docs/automation.md`, `docs/ai-cost.md` and
  `docs/security.md` (environment variables and the security model, now in one place) —
  and the sample-workspace section moved to `CONTRIBUTING.md`.
- `npm run version:sync` and the blocking `version-sync-check` now also cover
  `desktop/package.json` and both version entries in `desktop/package-lock.json`, so the
  installer's version cannot drift from the app's without failing CI.

### Known limitations

- **No tag pipeline has run yet.** Neither the CI installer build nor a published
  Release has been observed, so treat the release procedure as untested until the first
  tag goes through.
- **The installer is not code-signed**, so Windows shows "Windows protected your PC" on
  install; choose **More info → Run anyway**.
- **The desktop app starts empty** even if you have used the app in your browser. It
  keeps its own data store; nothing is lost, and the browser version keeps its copy.
- The desktop menu labels are English-only.

## [0.302.0] - 2026-09-10 "Blaylock"

### Changed

- **ESLint 9 → 10**, with `eslint-plugin-react` left entirely alone. The package that
  blocked this upgrade is still 7.37.5 and still calls `context.getFilename()`, which
  ESLint 10 removed — nothing is vendored, forked or patched. `eslint.config.mjs` pins
  `settings.react.version` from `react/package.json` instead, which keeps the config off
  the `"detect"` path that was the only route reaching the removed call. Upstream
  PR #4022 was evaluated and deliberately not adopted: its rule-level work touches no
  rule this repo enables.
- **The enabled rule set is unchanged.** 113 resolved rule keys, 86 enabled, all 17
  `react/*` rules loading — byte-identical to what ESLint 9 produced. Whole-repo lint
  exits 0 over 2125 files.

### Known limitations

- **One silent degradation, accepted.** `componentUtil.js` calls the removed
  `sourceCode.getJSDocComment()` inside a pre-existing `try/catch`, so a class whose only
  claim to being a React component is a JSDoc `@augments`/`@extends` tag stops being
  detected. There is no crash and no warning — lint still exits 0. The repo has zero such
  declarations, and `src/app/jsdoc-component-declaration.guard.test.ts` is the only thing
  that will report it if that changes.
- **Do not set `settings.react.flowVersion`.** A second route reaches the same removed
  API and is held shut only by that key being absent. Setting it to `"detect"` produces
  swallowed failures and a clean exit 0 — a second silent degradation, not a crash.
- **Six `react/*` rules hard-crash under ESLint 10** (`forward-ref-uses-ref`,
  `jsx-curly-spacing`, `jsx-equals-spacing`, `jsx-filename-extension`,
  `jsx-one-expression-per-line`, `jsx-tag-spacing`). None is enabled here — they are
  absent from the resolved config, not merely off — so enabling one takes lint from
  exit 0 to exit 2 with no report written. Treat six as a floor, not an enumeration.

### Added

- `jsdoc-component-declaration.guard.test.ts` — scans every tree `npm run lint` covers
  (`src`, `e2e`, `e2e-crossengine`, `scripts` and the root configs, minus the one file
  `globalIgnores` excludes) for JSDoc-only component declarations. Its needle set is
  pinned by an equality assertion and its per-tree membership by named members, both
  mutation-proved; the file-count floor is a backstop, not the detector.

## [0.301.0] - 2026-09-10 "Arnason"

### Added
- The two dialogs 0.299.0 deliberately left without a help icon now have one.
  Both were held back because their only candidate entry described a different
  surface; each now has an entry of its own — recurring meetings in the
  resource calendar for the meeting-series editor, and how a task's effort is
  estimated and rolled up for the effort editor.
- A third new Help entry covers images inside documents.
- The help icon now also reaches surfaces that have no dialog header to carry
  it: the RACI suggestion dialog and the floating note-log window. Both open
  the entry in a panel over the surface rather than switching the view behind
  it, the same behaviour the headered dialogs got in 0.299.0.

### Changed
- The rich-text Help section names changes as a third note-log register,
  alongside tasks and risks. It had described two while the app carried three,
  and this release is what routes a reader to that sentence.

### Notes
- Twelve further dialogs were examined and deliberately left without a help
  icon. In each case the nearest entry describes a different surface, and a
  wrong entry is worse than none — the same judgement 0.299.0 recorded for the
  two dialogs this release has now closed. Each refusal is recorded at its call
  site with the reason, so the next reader does not re-litigate it as an
  oversight.

## [0.300.0] - 2026-09-10 "Mohanraj"

### Added
- A developer harness that measures whether the assistant still reads each part of
  its prompt, so the next round of cost work can be checked instead of assumed.
  Cost changes all work by removing prompt text or moving it, and every one of them
  risks the model quietly no longer reading something; cheaper output that is also
  worse is not a saving. The harness plants a unique nonsense token in one prompt
  block and a decoy in another, then asks the model to return the target exactly as
  written — a hit is evidence that block was read, and returning the decoy counts as
  a miss rather than an alternative answer. Five arms run interleaved (the current
  layout, a candidate layout, a negative control and two drift references) so a
  score move can be attributed to the change rather than to the model shifting
  underneath the measurement. Run it with `npm run ai:eval`. A dry run is the
  default and spends nothing; spending needs an explicit opt-in, and the harness
  refuses to spend when it detects a CI environment. It exits 0 on pass, 1 on a
  real regression and 2 when it could not do its job — a run that measured nothing
  never reports success.
- `docs/features.md` now carries the full feature table, linked from the README,
  which keeps the README to the product overview and the operational reference.

### Changed
- Help and the in-app feature guide no longer describe the token-counting
  multiplier that 0.298.0 retired, in both English and German. The setting was
  gone; only the text describing it remained.

## [0.299.0] - 2026-09-09 "Yefremov"

### Added
- Nineteen dialogs now carry a help icon in their header. It opens the matching
  Help entry in a small panel over the dialog, so the explanation arrives where
  the question was asked. The dialog stays open and nothing behind it moves —
  the alternative would have been to deep-link the Help view, which switches
  the view behind a dialog you are still filling in.
- The panel floats free of the dialog rather than being drawn inside it. Every
  one of those dialogs clips its overflow, and a panel drawn inside is cut at
  the dialog's edge — measured on the narrowest dialog, where the explanation
  extends about 190px past the bottom of a 229px-tall dialog and would
  otherwise have been almost entirely invisible.
- The panel scrolls when the entry is longer than the space available, capped
  at 60% of the window height.
- The AI settings dialog now offers the AI entry, which describes exactly that
  setup. It previously offered nothing.

### Changed
- Tab now stays inside a dialog while its help panel is open. The panel is a
  dialog of its own and carries a close button, which is what keeps focus from
  walking out to the page behind — reachable by keyboard, and a second way to
  dismiss the panel besides Escape.
- Each help icon is named for the dialog it belongs to, so two stacked dialogs
  do not present two controls with the same name to a screen reader or to
  speech input.
- Two dialogs no longer offer an icon at all. The only Help entry either could
  have pointed at describes a different surface — the resource calendar rather
  than the meeting-series editor it is actually editing, and an external
  time-tracking integration rather than a task's own effort. A wrong entry is
  worse than no icon, so both were left without one until an entry exists that
  describes them.

## [0.298.0] - 2026-09-09 "Malzberg"

### Changed
- The AI usage caps now measure what a request costs instead of counting every
  token the same. Each class is weighted by what Anthropic bills for it — a
  cached read at a tenth of an input token, a cache write at 1.25 times, an
  output token at five times — so two conversations can be ranked by what they
  actually cost. Those ratios hold across the current models, so the basis
  needs no price table and no per-model branch.
- That fixes a warning which had started arriving too early. The previous
  release widened the meter to count cache tokens against caps calibrated when
  only input and output were counted, so a warm turn counted about 162,400
  units against a 200,000 session cap instead of about 2,200 — both threshold
  notices fired inside the first two messages of every session and the bar
  stayed pinned at 100%. The caps are advisory, so nothing was ever blocked;
  what broke was the signal.
- Usage is now stored as the raw counts the API returns, with the weights
  applied when a cap is compared. The old code multiplied before storing, so
  the factor in force at write time was never recorded beside the numbers and
  stored history could not afterwards be re-read on another basis.
- The counting-multiplier setting is retired. Lower a cap directly instead.
- Settings shows output as its own row and states the basis the caps are
  measured on.
- Usage recorded before this update stays on the old scale until the week
  resets. A line in the usage panel says so, and removes itself once that
  reset has passed rather than on your next visit.
- Default caps are unchanged, deliberately. At the new unit a warm turn prices
  at about 3,700, giving roughly 54 turns against the 200,000 session cap
  against roughly 92 before the widening — the unit change and the retired
  multiplier roughly cancel.

### Fixed
- The assistant's task list no longer ships a note log the guide had told it
  never to use. Measured over a 140-task project, the note log was 9,459
  tokens — 26.4% of what listing tasks actually sent — while the operating
  guide stated four times that there was no tool for notes.
- The capability moved rather than disappearing. Asking for a single task
  still returns that task's full note log, at roughly 112 tokens on demand
  instead of thousands in bulk, and that tool now states the constraint that
  applies: the note log is read-only, and no tool can add, edit or delete a
  note.
- The note window discloses that read access, on the task register only. Notes
  on RAID items and change items are not readable by the assistant at all, and
  those windows no longer imply otherwise.

## [0.297.0] - 2026-09-09 "Gentle"

### Fixed
- The assistant can no longer set fields it was never offered when it proposes
  a new project. Its starter content — risks, changes, milestones and
  stakeholders — was passed through to storage as sent, so any column the
  loader preserves could be filled in even though the tool never asked for it.
  Eighteen were reachable, among them a forged calendar link, a fabricated
  "last synced" timestamp, and a decision date on a change still marked
  Proposed. Each list now keeps only the properties the tool actually offers.
- A risk seeded by the assistant links to your team directory again. The tool
  asks the model for an owner's name so the risk can be matched to the person,
  and the filter above was discarding it, so every AI-proposed risk arrived
  unassigned. The owner's name and email are both accepted now, and the email
  is what tells two people with the same name apart — without it, "Send
  inquiry" on such a risk could have been addressed to the wrong colleague.
- The same applies to a seeded stakeholder's email.
- A change's decision date is no longer something the assistant can set. It is
  derived from the change's status, so a model could previously date a
  decision on a change that stayed Proposed simply by leaving the status out.
  The field is no longer offered on any assistant tool and is refused if sent
  anyway.
- Every "create" tool now drops the internal bookkeeping fields its "edit"
  counterpart already dropped. The edit path had stripped them for some time;
  the create path never had, so seven tools could write them on the model's
  own value.

## [0.296.0] - 2026-09-09 "McHugh"

### Changed
- Moving between views mid-conversation no longer re-sends the AI assistant's
  always-on operating guides. Those guides — the project leadership guide and
  the app overview — are identical whichever screen you are on, but they used
  to sit behind a one-line header that counted the guides in scope, and that
  count changed as you navigated. Because the prompt cache matches a prefix
  byte for byte, a single changed digit threw roughly 13,300 tokens of
  unchanged prompt text out of the cache every time you switched view. The always-on
  guides now form their own cached block, and only the current screen's guide
  sits after it.
- **Measured against the live API on 2026-09-09 (Sonnet 5): a conversation
  that switches view costs about half as much — 52% less over the measured
  turns, and 78% less on the switch itself.** A conversation that never
  changes view costs about 0.5% more, from the few extra bytes the second
  block adds, so this is a saving for anyone who moves around the app while
  talking to the assistant and a rounding error for anyone who does not.
- The assistant's answers are unaffected. The same guides are sent, in the
  same order, in the same role — only the block boundary moved, so no
  answer-quality evaluation was required for this change.

### Security
- Next.js updated 16.2.11 → 16.3.4, closing two advisories rated critical: an
  unauthenticated remote code execution on Windows-hosted servers, and a second
  in the image-optimization path when AVIF files are served. The pinned 16.2.11
  was inside the affected range. `sharp` moves to 0.35.4 with it, closing a
  high-severity issue in the bundled libheif, and the Tiptap editor packages
  move to 3.31.3, closing a high-severity issue in `@tiptap/core`.
- These advisories were published after the previous release and are unrelated
  to anything else in this version; they are included here because leaving them
  unpatched was the greater risk. Dependency ranges are otherwise unchanged and
  Next stays exactly pinned.

### Notes
- The figures above come from one live two-arm run of a four-turn
  conversation across a single pair of views, not from a repeated trial, and
  they measure cache billing only. How much any individual saves depends on
  how often they switch view mid-conversation, which is not yet measured.
- Cached tokens are billed at a tenth, but still occupy the full context
  window; this change does not make the assistant's prompt smaller.

## [0.295.0] - 2026-09-08 "Borges"

### Added
- The AI assistant's chat transcript is now cached instead of being rebuilt as
  fresh input on every turn. Anthropic matches its prompt cache against a
  fixed, byte-identical prefix; a block that changed on every turn used to sit
  ahead of the message history, which meant the whole conversation was billed
  as new input each time you sent another message. That block now travels
  with the current turn instead, so a multi-turn conversation can reuse the
  cached prefix and cost less as it goes on.
- The Settings panel now shows the current session's cache breakdown —
  uncached input, cached input and cache writes — alongside its hit rate, in
  both English and German.
- A one-time toast explains the changed basis for your usage cap the first
  time it would otherwise be a surprise: caps now count cached tokens too, so
  a warning can arrive earlier than before even though nothing you configured
  has changed.
- The Settings AI model picker now offers the current Claude 5 models
  (Sonnet 5, Opus 5) alongside Haiku 4.5, replacing the retired 4.6/4.8
  entries.

### Fixed
- The usage meter now counts every token class Anthropic actually bills, not
  only plain input and output. Cache writes (billed at 1.25× the input rate)
  and cache reads (billed at 0.1×) were invisible to the session and weekly
  caps, so the more effectively the cache was working, the more the caps
  under-counted real spend.
- A usage record stored before this release is now normalised field by field
  when it is loaded, instead of being cast as-is. The new cache fields would
  otherwise read as `undefined` on an old record, and an `undefined` arithmetic
  comparison against a cap is always false — silently disabling the user's
  configured cap with no error anywhere.

## [0.294.0] - 2026-09-08 "Jimenez"

### Fixed

- **The assistant can no longer change fields it was never offered.** Eight of
  them had no place in any tool the assistant is given, appeared on no review
  card, and were written anyway. Among them: the resource a stakeholder is
  linked to, a person's birthday, their working-time and availability settings,
  and the RACI assignments held against a stakeholder. Approving a card that
  mentioned only a note change could quietly repoint that stakeholder to a
  different person, or unlink them entirely, with nothing on screen saying so.
- **A meeting created by the assistant no longer arrives with occurrences
  already cancelled or moved.** The field recording those per-occurrence changes
  is offered by no tool, yet a newly created meeting accepted whatever the
  assistant put there, so a recurring series could be created with dates
  silently skipped or relocated.
- **Creating something is now held to the same rules as editing it.** Every
  field the assistant is refused when it edits a risk, change, milestone,
  stakeholder, resource, absence or meeting was accepted when it created one
  instead. That included a new resource arriving already archived and therefore
  hidden from the directory, and attached-document links being set on records
  that never offer them. The checks existed; they covered half the paths.
- **A refused resource edit now leaves the stored value alone** instead of
  clearing it, which is what the review card already promised.

### Changed

- The rules deciding which risk fields may be written are now spelled once and
  shared between the two places that need them, rather than written twice and
  able to drift apart. No visible change on its own.

## [0.293.1] - 2026-09-08 "Vandermeer"

### Fixed
- The activity log no longer reports "AI planned 1 allocation cells". When the
  assistant plans exactly one allocation cell, or applies exactly one RACI
  suggestion, the entry now reads in the singular — in English and in German.
  Both singular wordings had been written and translated all along; nothing ever
  asked for them, because these two entries are rendered from a lookup table
  rather than from a call site that could choose a form.
- The same wording is now used by the two places that render an activity entry —
  the Activity panel and the summary the assistant reads back through
  `search_history` — so a count worded one way for the user cannot be worded
  another way for the model.

## [0.293.0] - 2026-09-08 "Vandermeer"

### Added
- The AI assistant can now write resource absences and calendar meetings, not
  only read them. Ask it to book a holiday, move a meeting or remove one that is
  no longer happening, and it proposes the change the same way it proposes a
  task edit. Seven new tools cover listing, creating, updating and deleting for
  both registers.
- A staged calendar change is now described field by field on the review card
  before it is applied, including its recurrence rule, which is rendered as a
  sentence ("Every 2 weeks on MO, WE until 2026-12-01") rather than as raw data.
- Any write that would email the attendees of a meeting is forced through the
  review card, however small the turn. Every other single write applies without
  staging; an invitation cannot be withdrawn once sent, so it does not get that
  treatment. The flag is stored today and no mail is sent yet — the push to
  Outlook is a separate, unstarted slice — but the rule is in place before it.

### Fixed
- What the review card says a calendar or absence write will do now matches what
  the write actually stores. The card and the writer validated values by
  different rules in several places, so a change could be shown as accepted and
  then silently dropped, or shown as refused and then applied: an interval or
  month-day outside its stored range, a malformed end date, an occurrence count
  over the limit, an unrecognised weekday, and a numeric field supplied as text
  all diverged. Each is now checked against the rule the writer uses.
- Absence and meeting rows on the review card are no longer offered for approval
  with nothing shown. Creating or deleting either produced a row that was ticked
  by default, carried a title and a tool name, and listed no changes at all —
  so the user was asked to approve a write whose contents were not displayed.
- Updating an absence or a meeting outside a staged batch no longer fails. The
  update required a concurrency token that no read could hand out, so a single
  "move Ada's holiday to the 12th" was refused every time.

## [0.292.0] - 2026-09-07 "Yoshimoto"

### Fixed
- An insight about the project's overdue trend is no longer crowded off the
  Insights list by a run of time-booking guardrail findings. The list holds a
  fixed number of entries, and nothing limited how many guardrail findings one
  fetch could produce, so they could fill it entirely and hide the single
  insight that reports a trend across the whole project. Part of the list is
  now held back for findings that are not guardrails.
- Booked hours that carry no usable date no longer vanish from the Budget view.
  They were being filed under a period that does not exist, so they appeared in
  no column at all — and applying the bookings to the budget then wrote that
  non-existent period onto every role line of the bucket.
- Hours that could not be placed on a budget line are now given the remedy that
  actually works. The existing note tells you to correct a person or project
  link and fetch again, which is right when a link is missing and wrong when
  the booking's own date is unusable, because fetching returns the same date.
  Those hours are now reported separately, with the instruction to correct the
  date in TimeLog.
- Switching a bucket between detailed and blended planning no longer warns that
  entered hours will be discarded when the bucket holds none. A booking period
  that could not be read left an empty allocation looking as though it carried
  data.
- The per-device store of fetched bookings is now limited by how much it
  actually holds rather than by a count of projects. Fifty projects each just
  under the per-project limit could exceed the browser's storage quota, and the
  failure was silent — the whole save was lost, including figures already
  applied to the budget.
- A daily-roll key is now checked for shape before it is read, so a malformed
  one is rejected rather than being read as a date the project never had.

### Changed
- Time-booking guardrail findings now hold their previous state when the day's
  booking data cannot be read, instead of being reported as resolved. A finding
  that clears is recorded as an improvement, so a run that could not read a
  day would otherwise have claimed an improvement nobody made — in data that is
  exported and read back by the assistant.

## [0.291.1] - 2026-09-07 "Hoban"

### Fixed
- A Reports arrangement saved in a form the app can no longer read now falls
  back to the standard set of blocks. Such a layout was previously
  indistinguishable from having no saved arrangement at all, so the one-time
  migration from the older Reports settings ran over it and restored an
  arrangement the project had already moved past.

### Changed
- The translation keys shared by the Dashboard and Reports arrangement
  surfaces no longer carry a dashboard-specific prefix. Every string shown on
  screen is byte-identical in English and German; only the internal key names
  moved, so that an edit aimed at the Dashboard can no longer silently retitle
  a block in Reports.

## [0.291.0] - 2026-09-07 "Hoban"

### Fixed
- Counted text now agrees with its number wherever the count can be one. A task
  or reminder that reads "1 change" reads that way in English and German alike,
  and in every surface that counts it — the activity log's "1 entry logged" and
  the TimeLog connection test's "Connected — 1 user" were both still rendering
  the plural.
- An overdue steering-committee information reminder no longer reads as if it
  were due tomorrow. A reminder one working day past its date rendered
  "(1 day)" with the minus sign silently dropped, making an overdue item
  indistinguishable from an upcoming one.
- A bulk edit of a single row no longer calls it "1 tasks" (or, in German,
  "1 Aufgaben").
- A link to a task that has since been deleted now names itself as a deleted
  task instead of announcing a bare number to a screen reader, so the control
  that clears the stale link can be told apart from its neighbours.

### Changed
- The two entity pickers now share one search box and one option list rather
  than two near-identical copies, so their keyboard behaviour, their ARIA
  wiring and the contrast rationale behind the highlighted row cannot drift
  apart.

### Internal
- `tPlural` replaces the hand-written `count === 1` ternaries across 42
  key pairs, with the singular's absence made a type error.
- A new blocking CI gate compares the follow-up register's headings against its
  own index table, and reports a number used twice on either axis — a case the
  set difference it is built on cannot see.
- The register's codename ledger, which had rotted repeatedly, is replaced by a
  pointer to this file plus the reuse rules this file cannot express.

## [0.290.0] - 2026-09-07 "Holdstock"

The Reports view becomes arrangeable, on the same engine the Dashboard already
used; "Move to Turso" stops trusting a connection nobody has tested; and a drag
handle stops promising a key it never listened for.

### Added

- **Report blocks can be rearranged, hidden and resized.** Reports rendered a
  fixed run of sections. You can now drag a block into a new order, change how
  many columns and rows it occupies, put one away on a shelf and bring it back,
  and reset the whole thing — with the arrangement remembered per project. The
  toolbar gains a "Reset layout" button beside "Reset column widths".
- **The Dashboard's arrangement machinery is now shared.** The tile grid,
  ordering, hidden-block shelf, block menu and per-project storage were
  generalised so any surface can adopt them. The Dashboard binds through the
  same engine and behaves exactly as before — same stored layouts, same
  defaults, same reset behaviour.

### Changed

- **"Move to Turso" now refuses until a connection test has reached the
  database.** The action was available whether or not anyone had proved the
  database answers, so a migration could be started against a database that was
  unreachable or wrongly configured. The Settings button stays disabled until a
  test passes, and re-enables only while the tested URL and token still match
  what is in the fields — editing either closes the gate again.
- **The refusal now covers every button that offers the migration**, not just
  the one in Settings. The check moved to the migration itself, so the Projects
  panel's button is covered too, and it declines before creating anything
  rather than after.

### Fixed

- **A drag handle no longer offers arrow keys on a surface that ignores them.**
  The Dashboard's tile handles were announced as "Drag or use arrow keys to
  reorder" while that view listens for no keys at all — a keyboard user could
  reach the handle, press an arrow and get nothing, with no explanation. They
  now read "Drag to reorder"; the ⋮ menu remains the keyboard way to move a
  tile, and it announces the result. (WCAG 4.1.2.)
- **A popped-out Reports window can no longer add a block it cannot remove.**
  The "Add report" control still appeared in a popout, where there is no block
  menu and no shelf, so an added block could not be put back and was discarded
  when the window closed. Popouts are read-only, and the control is now absent
  there.

## [0.289.0] - 2026-09-06 "Mirrlees"

Second pass over preview/apply parity: for every field the assistant can write,
the preview you approve now shows either the value that will actually be stored
or the refusal that will be honoured. The gap existed because two of the three
apply paths replay the model's original input and never consult the plan the
card was drawn from.

### Added

- **A refused edit now says which field was refused.** An inline AI edit whose
  every change was rejected reported "no changes" — indistinguishable from the
  assistant having nothing to do. It now names the refused fields and offers
  only a close action, since there is nothing to apply.
- **A newly created item's links are shown, and named to the row they belong
  to.** The create path wrote link fields with no preview at all. They are now
  disclosed — and because the preview lists them in one flat list alongside the
  open row's own changes, each create's line carries the created item's title,
  so "Linked tasks" on a create can no longer be read as a statement about the
  row you have open.

### Fixed

- **A change's cost and schedule figures you saved yourself are no longer
  rewritten when the project loads.** Loading clamped a cost to one billion and
  rounded a day count to a whole number, silently, on every backend — values
  that had been stored verbatim before. Loading now stores what you saved;
  figures the *assistant* supplies are still repaired before they are written.
- **A refused value no longer overwrites the stored one.** On milestones a
  non-string description, on stakeholders an unrecognised influence or interest,
  and on RAID items a boolean sent where a risk score belongs each replaced or
  fabricated stored data instead of being declined. Each is now refused, and the
  refusal is shown on the card.
- **Clearing a task's last-update date now clears it.** The card offered the
  clear and the write kept the old value.
- **An email list previews exactly as it will be saved**, including how it
  merges with the address already on the record.
- **A milestone's linked-task ids follow the same rule as every other
  register** — a delimited string links tasks rather than silently linking none,
  and duplicates no longer inflate linked-task counts.
- **A dependency proposal that is refused in full now says why**, and its card
  label is translated rather than showing a raw property name.
- **The change dialog's number fields are clamped when you submit with Enter**,
  matching what leaving the field already did.

## [0.288.0] - 2026-09-06 "Duchamp"

### Added

- **A "Test connection" button for Turso**, at parity with the Jira and Timelog
  ones beside it. It round-trips the smallest possible statement through the
  existing pipeline, so it proves the URL and token actually answer before you
  commit a project to that database. The result is transient by design — it
  resets on reload rather than being stored, exactly as the other two behave.
- **Each Test-connection button now says which service it tests.** All three
  were literally named "Test connection", and the Integrations section renders
  the Timelog and Jira blocks inside itself, so a screen-reader user could meet
  three identically-named buttons in one view with no way to tell them apart.
  Each now carries a service-qualified accessible name while the visible label
  is unchanged.
- **A connection result is announced.** All three results now live in a
  permanently present status region rather than appearing only once there is
  something to say, so assistive technology reports the outcome instead of
  silently gaining an element.

### Fixed

- **A typo in a deployment variable could make Turso impossible to configure.**
  `NEXT_PUBLIC_TURSO_DATABASE_URL` being merely *present* hid the Settings
  field, while the resolver only used the value if it parsed as a usable URL —
  so an unusable value was present enough to hide the input and broken enough
  to yield no configuration, with no way to type a correction. The field now
  appears whenever the variable is unusable, explaining why, and the resolver
  falls through to the typed value. A usable variable still wins, as before.
- **A failed Turso connection was reported in English, with an internal
  prefix.** Every failure interpolated a thrown error's message, so a German
  user saw "Verbindung fehlgeschlagen: Storage not ready: …". Failures are now
  classified and described in the active language, and no internal text or
  configuration value reaches the screen.
- **A task with one linked change read "1 changes."** The badge now reads
  "1 change" in both languages, in the table and on the Kanban card.

## [0.287.0] - 2026-09-06 "Tiptree"

### Added

- **A control that cannot act now says so instead of disappearing.** When no
  Turso database is configured, "Load from Turso" and "Move to Turso" used to
  vanish from the Projects panel and the empty state, so the feature looked as
  though it did not exist. They now stay visible and disabled, carrying a hint
  that explains what is missing. The hint is reachable two ways on purpose: as
  a tooltip on hover, and as a description a screen reader announces — a
  disabled button dispatches no mouse events and takes no keyboard focus, so
  either channel alone would leave some users with an inert control and no
  stated reason for it.
- **The Knowledge "Attach to" field is a searchable picker.** It replaces a
  plain dropdown with type-to-filter search over tasks, RAID items, changes,
  milestones, stakeholders and the project itself, operable entirely from the
  keyboard.
- **An asset's name opens its preview.** Previously only the separate preview
  button did, and the name looked inert. The name becomes a trigger only where
  a preview can actually be shown.
- **An open document's body collapses when you click its name again**, with a
  chevron on the row showing which state it is in, so a long document can be
  folded away without losing your place in the list.
- **The RAID badge leads with a count.** The per-category R/A/I/D breakdown
  moves into the badge's tooltip, leaving the visible text short enough to sit
  in the ID column without pushing the task title around.

### Fixed

- **The Knowledge "Attach to" list was hiding most of your project.** The new
  picker inherited a 20-item cap from a shared helper, which silently dropped
  every target past the first twenty with nothing on screen to say so — enough
  to hide half the targets in even a small plan. The cap is now sized for a
  real project.
- **Arrowing to an option and then having the list change under you could
  commit the wrong entity.** Both entity pickers tracked the highlighted row by
  position, so a list that grew while the highlight was armed left it pointing
  at whatever had moved into that slot. They now track the entity itself and
  disarm when it moves.
- **The Ask Claude icon no longer clips out of its cell** in the task row, and
  the four ID-column badges no longer wrap mid-run.

## [0.286.0] - 2026-09-06 "Sladek"

### Added

- **The change preview now shows the relationship edits it was blind to.** A
  staged plan card promises "here is every row and what it would change", and
  could not see ten of the fields the assistant is allowed to write. Eight of
  them are relationship lists — a risk's linked tasks, a change's stakeholders,
  a resource's role — and those REPLACE rather than merge: naming one link drops
  the rest, nothing reconstructs them, and the undo entry that holds the only
  surviving copy lasts one session. They are now shown as readable titles,
  before and after, with an unresolvable id marked rather than quietly omitted.
- **Every previewable field is named in your language.** The card said
  `linkedTaskIds` and `assigneeEmail`; it now says "Linked tasks" and
  "Assignee email", in English and German, reusing the labels the forms already
  ship.
- **Refused changes are shown.** The preview always worked out which fields it
  would not apply and then rendered none of them, so a plan could be approved
  with no indication that part of it would not land. Those rows now appear on
  the chat card, the inline editor and the insight review dialog.
- **A dependency change is described instead of named.** `set_task_dependencies`
  rewrites a task's whole predecessor list and its review row showed only the
  tool's name. It now names the task and lists the dependencies that would be
  added or dropped, resolved through the same write path the apply uses.

### Fixed

- **A refused value no longer clears the field it was refused for.** The
  register writers rebuild a whole record, so a value they would not accept did
  not merely fail to apply — the field was emptied, or reset to a default, while
  the card said nothing had changed. That affected a risk's severity,
  probability, impact and three of its dates; a change's type, impact, decision
  date and two amounts; a milestone's sign-off date; and a stakeholder's
  category, influence and interest, where an unrecognised value quietly demoted
  a Sponsor to Other. Each writer now leaves a value it cannot accept alone.
- **Renaming someone to a single name no longer previews a refusal it then
  performs.** Changing "Cher Bono" to "Cher" was shown as a rejected surname
  while the write cleared it. The preview now shows the surname being cleared,
  which is what happens, and still refuses to empty both halves — which the
  writer also refuses.
- **An empty task name is refused on update, as it already was on create.** The
  two paths disagreed, and the update path stored a task with no name.
- **A preview that cannot be applied no longer reports success.** An approved
  plan whose rows all turned out to be unwritable closed with a confirmation
  message and no write.
- **The extra-emails list and an explicit last-updated date are shown.** Both
  were fields the assistant could change with nothing on the card.

## [0.285.0] - 2026-09-05 "Barnhill"

### Added

- **Time tracking is now a Jira-style dialog, opened from the progress bar.**
  The task editor's single "Time spent" box is replaced by the effort bar
  itself acting as a button: it opens a dialog holding time spent, a remaining
  estimate and the original estimate, with the same w/d/h/m format the rest of
  the app accepts. Remaining work is an OVERRIDE — leave it empty and it keeps
  following the estimate, shown as the box's placeholder so you can see what
  the app will use without that figure being stored. Typing a value pins it;
  clearing it returns to the derived figure rather than storing a zero, because
  a stored zero is the different and real claim "no work left".
- **A task carries a remaining-estimate override.** A new optional field on the
  task, in minutes, written across all six persistence paths.

### Changed

- **The edit-task dialog is reorganised.** Status & Notes moves up to third, so
  the order reads Details, Scheduling, Status & Notes, Effort & Classification,
  Relationships. Predecessors and successors now share one row at half width
  each instead of stacking; group and labels likewise. The budget bucket moves
  out of Relationships into Effort & Classification, where the rest of the
  classification fields already were. The task-name dictation button moves up
  beside its caption.

### Fixed

- **Three controls named "Add task" no longer do opposite things.** With the
  task form open, its submit button and the two openers behind it all carried
  the same name, and the openers discard an in-progress edit before reopening
  the editor. Screen readers scope announcements to the open dialog and were
  never exposed; speech input does not scope at all, so "click Add task"
  mid-edit could throw the edit away. The submit is now qualified with the
  dialog's own title, and the trailing add row uses the opener wording it
  should always have had. The two openers keep one shared name deliberately:
  same purpose, same result.
- **A stacked dialog no longer repeats the surface beneath it.** The time
  tracking dialog's Close and Cancel are qualified with its title, so they no
  longer collide with the task form's own, and its header no longer renders a
  second voice-command button.
- **The time tracking dialog is positioned against the window.** An ancestor
  transform on the task form made that panel, rather than the viewport, the
  reference for the dialog's backdrop, so it was sized and offset to the form
  beneath instead of covering the window.
- **Clicking the dimmed background behind a stacked dialog no longer dismisses
  the surface underneath it.**
- **Pressing Enter in a duration box commits the dialog instead of saving the
  task behind it.** Enter is also no longer swallowed on the dialog's own
  buttons, which had briefly stopped them responding to the keyboard.
- **A pinned zero shows as "0m" rather than an empty box,** which had been
  indistinguishable from "not overridden" — the distinction the field exists
  for. Save is disabled while either duration box holds text that cannot be
  read as a duration, instead of silently saving the last value that could.

## [0.284.0] - 2026-09-05 "Kornbluth"

### Changed

- **A row the assistant could not write now tells you which of three things
  went wrong.** Every refused row on a staged plan used to carry the same
  sentence — "changed since you reviewed it" — whatever had actually happened.
  It now distinguishes that genuine conflict from a row whose target could not
  be read back, and from a row that was skipped because a record it depends on
  was never created. The row is still marked as not applied in every case: the
  wording narrowed, never the set, so nothing that failed can read as written.
- **A document row on a staged plan is named by its document.** Rows that
  update or delete an existing document showed the bare tool name; they now
  show the document's own title. Document writes are the rows the card could
  say least about and the ones with no undo entry behind them — they recover
  through version history instead — so they are the rows most worth naming.
  A create row is deliberately left alone: it has no document of its own yet,
  and resolving an id there could label it with a different document's title.

### Fixed

- **One unreadable row no longer takes the rest of the plan down with it.**
  Reading a row back to check nothing had changed underneath it happened
  outside the per-row error handling, so a failure there abandoned every
  remaining row instead of refusing the one. The plan now applies around it.
- **An inline AI edit previews the number it would actually store.** For the
  numeric fields — a risk's probability and impact, a change's schedule impact
  in days and its cost impact — the preview showed the assistant's raw value
  while the write stored the coerced number, so a value the sanitiser would
  round, reject or drop could be shown as if it would be kept. Preview and
  write now go through the same coercion.
- **The German wording for a skipped dependent row** described it in terms of
  rows and dependencies rather than in terms of the record that was not
  created.

## [0.283.0] - 2026-09-05 "Lessing"

### Added

- **The assistant now shows you a destructive plan before it writes anything.**
  Any turn that deletes something, or that changes more than one row, is staged
  instead of applied: a card appears in the conversation listing every row it
  wants to write, with the fields it would change and their before and after
  values. Nothing reaches your project until you approve it. The assistant
  cannot opt out of this — it is decided by what the turn does, not by what the
  assistant decides to ask.
- **You can refuse individual rows.** Untick anything you do not want and apply
  the rest. If a row you untick was going to create something that a later row
  depends on, that later row is unticked with it and cannot be re-selected on
  its own, so the plan can never be applied in a state that references a record
  that will not exist.
- **An approved plan is one undo, not one per row.** Applying a fifteen-row plan
  and changing your mind takes a single undo press. Previously each write would
  have been its own entry, and a large enough plan would have pushed your whole
  undo history out of the buffer.
- **A row that does not land says so.** If something changed underneath a row
  between review and approval, that row is refused and marked on the card while
  the rest still apply — rather than the whole plan failing, or reporting
  success for writes that did not happen.

### Changed

- **The assistant's own writes can now be undone.** Every update and delete it
  makes captures an undo entry, so a mistaken instruction is reversible from the
  normal undo control. Creates are deliberately excluded: the undo engine has no
  way to remove a row, and capturing one would duplicate it instead.
- **Deleting everything now says so.** A "delete all tasks" instruction used to
  report itself as an edit in the undo toast and the activity log; it now
  announces itself as a deletion, with the number of rows removed.
- **Removing a person names the person.** A stakeholder or resource deletion
  used to offer to delete their job title — "Delete Head of Finance?" — because
  the confirmation read the wrong field. It now names the human being.

### Fixed

- **A record created and then changed in the same plan reaches the right row.**
  A staged create is given a provisional number so later steps can refer to it;
  applying the plan mints the real one, and every reference is now rewritten to
  match. Previously a follow-up step could have addressed a different, existing
  record. This never affected released behaviour, because staging did not exist
  until this version.
- **A document rewrite that discards unsent content is now treated as
  destructive** and staged for review, even though it arrives as an ordinary
  edit rather than a delete.

## [0.282.0] - 2026-09-05 "Zamyatin"

### Added

- **TimeLog bookings are reviewed against four optional guardrails.** Switch on
  any of a per-entry cap, a daily cap, work booked on a holiday or weekend, and
  hours beyond a person's contracted day. Each surfaces as an insight naming the
  person, how many days breached and the worst day; none of them blocks
  anything, because Cockpit never writes a time entry — these describe bookings
  already made elsewhere. All four default to off.
- **The two capped rules take a threshold you set**, between 1 and 24 hours. A
  rule switched on without a usable threshold tells you so in the settings row
  and stays inert rather than quietly passing everything.

### Fixed

- **A guardrail insight is no longer resolved as an improvement when nobody
  looked.** These rules read a per-device cache of fetched bookings, so a rule
  that could not run at all produced the same silence as a rule that ran and
  found nothing — and the second reads as "fixed". An insight is now only
  resolved when the data behind it demonstrably covered the days and the person
  it was about; otherwise it is left exactly as it was until a fetch that does
  cover it. This matters because insights are shared and exported, so a
  fabricated improvement travelled to everyone and into the AI's context.
- **Re-checking one person no longer resolves everyone else's.** Fetching
  bookings for a subset of people wrote a result that looked complete, so
  everybody who was not fetched appeared to have no violations. The stored
  bookings now record which people they cover as well as which days.
- **Removing one person's resource link no longer clears their guardrails.**
  The two rules that need a work schedule went silent for that person while
  still reporting themselves as having run.
- **The holiday rule waits for the holiday list to load.** Before it did, an
  unloaded list was indistinguishable from a country with no holidays, so
  bookings on a holiday could read as clean.
- **A very large booking history no longer costs the whole cached result.**
  Per-project booking data is now bounded, and what it claims to cover is
  narrowed to match what was actually kept.

## [0.281.0] - 2026-09-04 "Womack"

### Added

- **The assistant can read the Outlook mail you attach.** Drop a `.msg`, an
  `.eml` or a saved `.mhtml` into the chat or the import wizard and it now
  reads the actual message — sender, subject, date and the body text — instead
  of listing a filename and stopping. Mail saved as HTML keeps its readable
  text rather than arriving as markup.
- **It reads what was attached to that mail, too.** A spreadsheet or document
  attached to a forwarded message is opened and read in place, so forwarding a
  mail with its attachments now carries the whole thread's content across in
  one step.

### Fixed

- **An attachment with an awkward filename no longer replaces the message.**
  A file whose name used a non-Latin alphabet, or was split across several
  header lines, could take the place of the mail body — so the assistant was
  handed the attachment's contents where the message should have been. Those
  filenames are now decoded properly and the body stays the body.
- **A password-protected file now says so.** Attaching one reported a generic
  "could not be read"; it now tells you the file is protected and asks for a
  copy saved without protection. The same message appears in the import wizard,
  which previously showed only the generic failure.
- **A rights-protected mail is recognised instead of arriving blank.** These
  messages carry no readable text of their own, and were passed on as if they
  were empty. They are now identified as protected and reported as such.
- **Mail written on non-Western systems keeps its characters.** Messages in
  older regional encodings, and text outside the basic alphabet, were being
  mangled or silently dropped; both now come through intact.

## [0.280.0] - 2026-09-04 "Sinisalo"

### Added

- **The assistant can no longer overwrite a document edit it never saw.** When
  it replaces, deletes or moves a block, it now has to hand back a marker
  proving it is editing the block it actually read. If you edited that block in
  the meantime — in the document editor, in a second tab, or through an earlier
  step of the same request — the edit is refused and the assistant re-reads
  before trying again. Previously the edit went through and your text was
  silently replaced, with no undo available.
- **A refused edit says which one it was.** When a batch of edits is partly
  applied, the assistant reports exactly which ones landed and which were
  refused, rather than reporting the whole batch as done.
- **The assistant can reorder a block directly.** Moving a block is now one
  operation instead of a delete followed by an insert, which could lose the
  block entirely if the insert was refused.

## [0.279.0] - 2026-09-03 "Sriduangkaew"

### Added

- **The assistant can no longer overwrite a change it never saw.** Every one of
  the assistant's edit tools — tasks, RAID items, changes, milestones,
  stakeholders, resources and task dependencies — now has to hand back a marker
  proving it is editing the row it actually read. If you, a second tab, a Jira
  sync or a scheduled job changed that row in between, the edit is refused and
  the assistant re-reads before trying again. Previously the edit went through
  and your change was silently replaced.
- **A refused edit explains what to do next.** The inline "edit with AI" flow
  now says the row moved on and offers to re-read it, rather than reporting a
  bare failure.

### Changed

- **Asking the assistant for a list is cheaper and faster.** `list_tasks` now
  reports how many tasks exist alongside the page it returns, so "how many are
  there?" no longer costs a second call, and it honours a requested page size.
  Task descriptions and note entries come back as plain text on the list path —
  the assistant reasons about the words, not the markup. Opening a single task
  still returns the full formatting, because editing a description needs it.
- **More of a row reaches the assistant.** Register and resource lookups now
  expose the full row rather than a trimmed summary, so the assistant answers
  from what is actually stored.

### Fixed

- **Renaming a person through the assistant works again.** `update_resource`
  advertised a `name` field it then ignored, so asking the assistant to rename
  someone silently did nothing.
- **Version history no longer looks empty on a project it cannot read.** It was
  being handed a blank project id, so it reported "no versions yet" for
  documents that had them. It now uses the project id the app already resolved,
  and says "unavailable" — rather than "none yet" — when version history is
  switched off entirely.
- **A message template that renders to nothing falls back to its standard
  wording** instead of producing an empty draft.
- **The assistant's chat search honours a page size given as text.** A limit of
  `"5"` was being dropped and the search quietly widened to its default page.

## [0.278.1] - 2026-09-02 "Gilman"

### Fixed

- **The RACI role picker no longer opens off the edge of the screen.** On a wide
  responsibility matrix, opening the picker on a column near the right edge used
  to render it partly outside the window, where it could not be read or clicked.
  It now stays within the viewport on both axes, closes on Escape, on an outside
  click and on scroll, and returns focus to the chip you opened it from.
- **The RACI role picker can now be reached and left with the keyboard.** Its
  four role chips and the clear chip beside them were effectively out of reach on
  the forward Tab path — the first press that landed inside the panel was the
  sixteenth, after Tab had walked all 21 chips in the matrix behind it — and the
  panel announced nothing to a screen reader. It is now announced as a named
  dialog and Tab cycles its chips, with Escape as the way out.
- **Adding a paragraph in a narrow Documents pane now selects it.** In a pane
  narrow enough to collapse all but the selected block, choosing "Add above" or
  "Add below" → Paragraph created a block you then had to click a second time
  before you could type in it. Asking for a paragraph is asking to write one, so
  the new paragraph becomes the selected block. Every other kind — heading,
  bullets, table, data section, page break — leaves your place alone, as before.
- **Two confirmation dialogs open at once no longer borrow each other's text.**
  Type-to-confirm dialogs shared fixed element ids, so with two of them mounted a
  screen reader could announce the wrong dialog's title or the wrong mismatch
  warning. Each dialog now carries its own.

## [0.278.0] - 2026-09-02 "Gilman"

### Added

- **Click an uploaded picture to see it full size.** Images in the document
  image library, and images already placed inside a document, now open in a
  preview window you can drag, resize and step through with Previous / Next.
  "Next" means the next picture where you clicked it — the library's current
  sort order, or the document's own visual order — so the arrows follow what
  you were looking at rather than some global list. The window remembers its
  position and can be reset from its header. Nothing is edited by opening a
  preview, so it stays available in read-only pop-outs.
- **An image whose data is missing says so.** Rather than a broken image icon,
  the preview states that the data is missing, or that the format is not one
  we display — and Previous / Next still work, so one bad picture no longer
  strands you.
- **The Documents tab offers a starting point when it is empty.** With no
  documents yet, the list shows a dashed box that creates the first one; with
  no images yet, the library shows one that opens the file picker. Previously
  both were simply blank panes.

### Fixed

- **The document list no longer collapses to its header.** A long preview could
  squeeze the list beside it down to nothing, hiding every row.
- **German: the image Preview button can be reached by voice.** Its spoken name
  was "Bild anzeigen" while the button read "Vorschau", so speech-input users
  saying the word printed on the button could not activate it (WCAG 2.5.3). The
  name is now built from the visible label in every language.
- **Repairing an image's data updates an open preview.** It kept reporting the
  data as missing while the pane behind it had already recovered.
- **A closed preview no longer flashes the previous picture when reopened.**
- **Turso settings say which environment variable is filling a hidden field.**
  When a `NEXT_PUBLIC_TURSO_*` variable is set, the matching settings field is
  hidden; it now names the variable instead of simply disappearing.

## [0.277.1] - 2026-09-02 "Ozeki"

### Fixed

- **Dropping a stakeholder into a quadrant now highlights the whole quadrant.**
  On the Influence / Interest map the green drop highlight vanished the moment
  the pointer crossed one of the target quadrant's own children — a stakeholder
  chip, or the quadrant's label — so the region that *looked* droppable was the
  quadrant minus its contents. Measured on the sample workspace, that left only
  37% of the "Keep satisfied" quadrant lit against 48-60% for its three
  siblings, which is exactly what it looked like: a much smaller drop area in
  one quadrant than in the others. The drop itself always worked anywhere in
  the quadrant; only the feedback was wrong.
- **A pointer jumping straight to the neighbouring quadrant keeps a highlight.**
  `dragenter` on the new quadrant fires before `dragleave` on the old, so a jump
  fast enough to skip the 8px gap between two quadrants set the new one and was
  then immediately cleared by the old one's leave — and nothing re-set it, so the
  highlight stayed lost for as long as the pointer sat there. Pre-existing, found
  by a pre-release review rather than by the original report. Each quadrant's
  leave now clears only a highlight it still owns.
- **The four quadrants are drawn the same size.** The grid sized its two rows to
  their contents, so the row holding the fewer or shorter names collapsed
  (measured 95px against 71px) and its two quadrants became visibly smaller
  drop targets. A quadrant with more names than fit now scrolls inside its own
  cell instead of stretching its row. On a printout the map is correspondingly
  taller (measured 676px against 456px), since the sparse quadrants pad up to
  the tallest; nothing is clipped.

### Documentation

- Folded in the tooltip and work-inventory re-measurement: `tooltip-inventory.md`
  gains its measured baseline, `work-inventory.md` and the tech-debt register are
  re-measured and dated. TD-7's size figure is pinned to a commit (`89782ebc`);
  TD-5's is dated only, so the register's own "pin a size figure by a SHA, never
  by a day" rule is not yet satisfied one row above where it is stated. Both
  numbers are true at HEAD.
- Corrected two `stakeholder-map-panel.tsx` line citations in
  `handrolled-ui-inventory.md` that this release's own edits had shifted. The
  doc-claims ratchet cannot see this class: a citation that merely moves stays
  in range and passes.

## [0.277.0] - 2026-09-02 "Ozeki"

### Added

- **Links survive export.** A hyperlink written into a task description, a RAID
  item, a change or a milestone now arrives in the exported `.docx` and `.pptx`
  as a real, clickable hyperlink. Until now the exporters flattened every link
  to its visible words and, on the flat paths, printed the address beside them
  as plain text — so a reader either lost the destination or had to copy it out
  by hand.
- The DOCX writer gained a `Hyperlink` character style, so a link is drawn as a
  link — dark blue and underlined — rather than being followable but
  indistinguishable from the words around it.
- The PPTX writer mints per-slide link relationships, and underlines every
  linked run. The deck theme already colours hyperlinks, but the row-title slot
  paints its own text in exactly that colour, so on a title the colour said
  nothing; the underline is the cue that works in every slot.

### Changed

- The workspace exporter's PPTX row slides now render rich cells as styled runs
  when they carry a link, which also carries their bold, italic, highlight and
  code formatting onto the slide.
- XLSX and the PPTX table cells keep the existing `text (url)` form. Those sinks
  have no per-cell link model to mint into, and the reasoning is recorded rather
  than left implicit.

### Fixed

- A `.docx` hyperlink was followable but invisible — no character style declared
  colour or underline for it.

## [0.276.0] - 2026-09-01 "Cadigan"

### Fixed

- **Toggle buttons no longer signal their state by colour alone (WCAG 1.4.1).**
  Every `ToggleButton` carries a non-colour pressed marker — a check glyph that is
  present in both states and merely invisible when off, so the button keeps one
  width and a toolbar's neighbouring controls do not move under the pointer on
  every click. The pressed border now rides a derived state token nudged to clear
  3:1 against the surrounding rule, which covers an imported colour scheme for
  free where editing the built-in maps would not. Previously the pressed border
  measured 1.03-1.22:1 in the three dark schemes.
- **The RACI chip picker's selection is readable without colour.** The selected
  chip carries a neutral ring rather than a hue alone, and the ring survives
  keyboard focus — the focus style used to repaint it, so the only cue vanished
  exactly while the control was being operated from the keyboard.
- **The dictation microphone's listening state carries the shared marker.** The
  listening cue was the icon colour alone, which cleared 3:1 in one of the seven
  scheme combinations and measured 1.20-2.72 in the other six. The "Listening"
  text was not a fallback either — the panel that hosts the mic in a note log
  does not render it.
- **The segmented control's selected segment** carries its own non-colour marker;
  its selected fill measured 2.25-2.43:1 in the dark schemes and 1.13:1 in the
  default light scheme.
- **Push-to-talk was undefended.** The handlers that drive it reach the button
  through a bag prop that nothing tested, so removing it type-checked and left
  the whole suite green while disabling push-to-talk on seven surfaces. Covered
  now at both the primitive and the call site.

### Changed

- Documentation: the claim that the 3:1 state-border floor is structural for
  every toggle is scoped to the primitive's own three accents. A consumer may
  override the border, and the task-health chips deliberately do — on a health
  chip the hue is which health was picked. That residual is recorded as an open
  follow-up with its measurements, both closure routes, and why no unit test can
  witness it (the question is which border wins the cascade, and the test
  environment applies no stylesheet).

## [0.275.0] - 2026-09-01 "Nagata"

### Fixed

- **Rows that share a name are now told apart by screen readers.** Where a list showed two people,
  projects or actions with the same name, the buttons in those rows announced identically — "Open",
  "Switch", "40" — so there was no way to hear which row you were on. Every control that repeats
  once per row now carries the row's name, and where the names themselves collide each gets a
  numbered occurrence. This covers the Next-actions rows and the focus card above them, the AI
  suggestions beside them, the project list, the resource workload tables and version history.

- **Two people whose names differ only by an extra space are no longer announced as one.** A name
  typed with a double space reads aloud exactly like the same name with one, and the resource
  workload treated them as different rows while a screen reader heard a single name — including
  across the boundary between the linked and unlinked tables, where one person could appear on both
  sides of the split.

- **Deleting a project announced the same name as every other row's delete button.** The delete
  control was reached only in file mode, which is why it went unnoticed while its archive
  counterpart was fixed.

## [0.274.0] - 2026-09-01 "Varley"

### Fixed

- **The guided tour is now a real dialog for keyboard users.** It already announced itself as one,
  but pressing Tab walked straight out of it into the page behind — so a keyboard or screen-reader
  user could reach controls that the tour's dimmed backdrop had already put out of reach for
  everyone using a mouse. Tab and Shift+Tab now cycle within the tour card, focus starts on the card
  itself so assistive technology reads the step aloud when it opens, and closing or skipping the
  tour returns focus to whatever you were on before it appeared.

- **Escape and Tab now reach the right layer when surfaces are stacked.** The three surfaces that
  hold focus — the guided tour, the navigation drawer on narrow screens, and the inline AI edit
  popover — now take part in the same arbiter that modals and popovers already used. Escape closes
  the topmost surface that has something to close, and one that has nothing to dismiss passes the
  key down instead of swallowing it; when a popover opens above one of these surfaces, it takes over
  Tab rather than the two competing over where focus goes next.

## [0.273.0] - 2026-09-01 "Goonan"

### Fixed

- **A destructive confirmation no longer leaves you with a dead button and no explanation.** The
  dialogs that ask you to type a phrase before deleting or resetting something now show the phrase
  in quotation marks, so it is clear where it starts and ends, and they say so when what you typed
  does not match — instead of silently leaving the confirm button greyed out. A stray leading or
  trailing space, which is what you get when you copy the phrase out of the prompt above, is now
  accepted rather than being an invisible reason for a button that will not light up. The message
  appears once you leave the field or press Enter, not on every keystroke.

- **The three confirmation phrases were only ever in English.** Resetting the app, clearing all
  tasks, and deleting the selected tasks each asked you to type an English phrase regardless of the
  language you had chosen, so a German user had to type English to get past the gate. All three are
  now translated. The bulk-delete phrase also no longer contains the number of selected tasks,
  which changed under you if the selection changed while the dialog was open.

- **The sidebar's storage status was colour-only for screen-reader users.** Whether storage was
  ready or paused was carried by a coloured dot that assistive technology skips, so the state was
  announced identically either way. The footer now says which it is.

- **A refused save recorded the same event over and over.** When the app withholds a save because it
  looks like mass deletion, it writes a diagnostic record for support purposes. That record was
  being written every time the save was re-attempted rather than once per refusal, so the diagnostic
  log filled with duplicates of a single event. It is now recorded once per refusal.

## [0.272.1] - 2026-09-01 "Zoline"

### Fixed

- **The Budget planning table drew no lines between its rows.** In the default (per-role)
  planning view every row ran into the next with nothing separating them, which made a long
  plan hard to read across and easy to lose your place in. The separators are back, and the
  last row no longer closes the table with a rule none of its siblings have. The same
  treatment now applies to the Learning, Portfolio health, Steering committee and both Time
  bookings tables, which had drifted into three different styles between them.
- **The Budget bucket totals ignored the role filter.** Filtering the planning table to a
  role narrowed the rows but left the totals row showing the totals for every role, so the
  columns did not add up to what was on screen. The totals now follow the filter, and the
  row says so when a filter is active.
- **The Budget people rows did not say where their booked hours came from, or how old they
  were.** Actual hours are read from a stored copy of the Time bookings data, which can be
  out of date; nothing on screen indicated that, so the figures read as live. Each people
  section now leads with the source and the time the figures were last fetched, or says
  plainly that no booked hours have been fetched yet.
- **The two rate-override tooltips in the bucket editor had the same name.** A screen-reader
  user tabbing through the editor heard the same label twice with no way to tell the
  internal rate's hint from the external one. Each now carries its own field's name.

## [0.272.0] - 2026-08-31 "Zoline"

### Fixed

- **Retrying a failed chat load could discard the message you had just sent.** If you pressed Retry
  on the chat sidebar's "couldn't load" banner while a message was still being sent — or was sent
  and answered inside that same moment — the reload could replace the conversation on screen with
  an older copy, so your message and its reply disappeared. Nothing was lost on the server and both
  returned on the next load, but the transcript in front of you was wrong. The reload now notices a
  message that arrived while it was working and leaves the live conversation alone.
- **Switching project during a chat reload could leave the previous project's conversations on
  screen.** Pressing Retry and then changing project before the reload finished left the sidebar
  listing the conversations of the project you had just left, under the name of the one you had
  arrived at. A reload now discards its own result when the project changed underneath it.
- **A reply could vanish from screen if you retried while it was still being saved.** In the short
  window where a finished answer was being written to the database, a reload read the conversation
  back without it. The save itself always completed and the reply returned on the next load; it no
  longer disappears in the meantime.
- **A finishing message could clear the record of a different one still running.** The bookkeeping
  for an in-progress message was cleared by whichever send finished first rather than by the one
  that owned it. No path in the app reaches this today; it is fixed so it cannot later become a way
  to lose a live message.

## [0.271.0] - 2026-08-31 "Gibson"

### Fixed

- **A freshly uploaded image could stay marked as broken in the asset library, permanently.** On a
  large picture the library sometimes finished checking for the image's data a moment before that
  data had finished being written, and then kept reporting the picture as broken for the rest of the
  session — even though the image itself was fine and displayed correctly in the document. Nothing
  in the library could clear it. Uploads now stay marked healthy, while an image whose data really
  does go missing later is still reported.
- **An image in a format the app no longer accepts said its data was missing.** A picture stored in
  a format outside the upload allowlist was shown with the same "this image is missing" marker as
  one whose data had genuinely been lost, while the asset library listed the very same picture as
  healthy — so the two panes contradicted each other and neither explained anything. Such a picture
  is now marked distinctly in the document and labelled as an unsupported format on its library row,
  so it is clear the data is intact and the format is the problem.
- **The warning marker on a broken image ran into the surrounding text.** The space meant to
  separate the warning symbol from the image's description was never actually part of it, so the two
  butted together. They are now properly separated. Note that Firefox does not draw this symbol at
  all — it shows the image's description inside the same warning frame instead — which no styling of
  that marker can change.

## [0.270.0] - 2026-08-31 "Tchaikovsky"

### Fixed

- **Closing a menu or picker left the keyboard stranded.** When a popover closed because the page
  scrolled, the window was resized, or the panel itself acted on your choice, focus was dropped onto
  the page body instead of returning to the button you opened it from. Keyboard and screen-reader
  users had to tab back from the top of the document every time. Focus now returns to the trigger —
  but only when it was actually inside the panel, so clicking elsewhere on the page no longer has
  focus yanked away from wherever you clicked.
- **Tab was unusable inside a menu opened from a dialog.** A popover opened from within a dialog —
  the field-configuration menus, for example — could not be reached with Tab at all: the first press
  threw focus back into the dialog behind it, so the menu's own controls had no keyboard path. Tab
  now cycles within the menu while it is open, and the dialog resumes trapping focus once it closes.
- **A popover could react to page scrolling before it was on screen**, closing itself in response to
  a scroll that happened while it was still being positioned.

### Changed

- Cross-browser verification for focus behaviour: `npm run e2e:crossengine` runs the popover focus
  and keyboard checks in real Chromium **and** real Firefox. The two engines genuinely disagree about
  what happens to focus when an element is removed, and the ordinary test environment can only see
  one of the two answers — so this closes a gap the rest of the suite is structurally unable to
  cover. It is opt-in and not part of the standard pipeline.

## [0.269.0] - 2026-08-31 "Due"

### Fixed

- **Document-version rows in version history showed `#<id>` instead of the document's title.**
  Restoring or comparing an earlier version of a document meant matching an internal id against a
  list of titles by hand. Version-history rows now show the document's actual title.
- **The workspace collapse control could only be operated by hovering to read its title** — it had
  no accessible name of its own, so voice control and touch assistive technology had no way to
  trigger it. It now carries a proper label and works the same way every other control does.
- **The Settings "AI Assistant" block wasn't announced as a group to screen readers**, so its
  related controls read as a flat, unlabeled list rather than a named section.
- **Archived-project rows gave every row identically-named Restore and Delete-permanently
  buttons**, on both the projects panel and its empty state — so a screen reader had no way to tell
  which archived project a given button acted on. Each control's name now includes the project it
  belongs to.
- **More lists had the same problem: every row's buttons announced the same name.** Snapshot
  Delete and Set-as-baseline in Trends, Set-as-default in the communication templates, Remove-role
  and Remove-discipline in a budget bucket, Unlink on a change's linked RAID items, and Add-as-
  resource on unlinked people. In each case a screen reader or voice-control user heard the same
  name for every row and had no way to say which one they meant. Every one of those controls now
  names its own row — and where a row's own label can repeat (two snapshots in the same minute, two
  templates with one name), the name says which of them it is.
- **The same problem, in two more places found on a second pass.** In the communication templates,
  the saved-version list gave every version an identically-named Compare and Restore button, and a
  version name is whatever you typed when you saved it — so two versions could share one. In
  Resources, each person's name button, their near-term utilisation field, their overdue-triage
  button and every absence chip announced a bare name, number or date range that two rows could
  share. All of them now name the row they belong to.
- **In report views, one column header could label several columns at once** where a single view
  showed several tables that happened to share a column name. Shared column headers are now
  disambiguated so each one names only its own table, and the same applies to the Resources
  report's three group filters, whose search boxes and clear buttons all announced one name.
- **Timelog sync could report "idle" while a sync was still running.** If you started a fresh sync
  before an earlier one had finished, the earlier one finishing switched the indicator back to
  idle — so the sync still working looked done. A superseded run's completion no longer overwrites
  the status of the run that replaced it.
- **In the AI Assistant, clicking Retry on the "couldn't load your conversations" banner could make
  a message you were still sending disappear.** Retry re-reads the conversation list, and when that
  came back it moved you to whichever conversation the server listed first — dropping the one your
  message had just started and cancelling the reply streaming into it. Retry now refreshes the list
  without moving you off a conversation you are in the middle of sending to — including the case
  where the whole message is sent and answered while the refresh is still running, which the first
  version of this fix did not cover.
- **Leaving the Insights view did not stop the AI calls it had already started**, so they kept
  billing against your API usage after you had moved on. Each background pass works through up to
  three insights one after another, so leaving part-way through could leave a call in flight and
  more still queued behind it. Navigating away now cancels the call in flight and abandons the rest
  of the pass.
- **Note logs exported into documents as a raw block of JSON** instead of readable text. Each entry
  now exports as one plain `author · date · text` line, with an ISO date rather than the localised
  timestamp the app shows on screen.

## [0.268.0] - 2026-08-30 "Ogawa"

### Fixed

- **When the app withheld a save to protect your project, saving stayed paused for good.** The guard
  that refuses a sudden wipe or a large deletion did its job, but there was no way to tell it you
  meant it: every later save was refused too, and the only advice on offer was to reload the page and
  lose whatever you had done since. A notice now stays on screen while saving is paused, says how
  much would have been removed, and offers to save it anyway — behind a confirmation, and behind a
  typed phrase when the whole project would go. Reloading still restores your saved data, as before.
- **If an authorised save then failed, the protection quietly switched itself off.** Agreeing to a
  large deletion and having the write fail — offline, a locked database — left nothing written and a
  guard that could no longer tell the deletion had never been saved. It now restores what was
  genuinely last written, so the next attempt is judged against your stored data.
- **Redoing "clear all tasks" appeared to work and was never saved.** Undoing a clear-all and then
  redoing it looked right on screen, but the guard treated the redo as an unexplained mass deletion
  and withheld it; the rows came back at the next reload. A redo that removes rows again now carries
  the same permission the original action had.

### Changed

- **Two buttons no longer share the name "Save anyway".** On the notice about partly-loaded data, the
  button that opened the confirmation and the button that committed it were announced identically, so
  screen-reader users could not tell the irreversible one from the one that merely asks. The
  confirmation's button now says what it does.
- **Whether storage is ready is no longer shown by colour alone.** The indicator beside the storage
  description carried its state only in the dot's colour, which now also stands for a withheld
  deletion. It gains a mark that does not depend on seeing colour.

## [0.267.0] - 2026-08-30 "Nagamatsu"

### Fixed

- **The Dashboard completion sparkline was really a picture of how many tasks you had, not of how
  many you had finished.** On projects without snapshot history — which is every project that is not
  on a database backend — the line's completed-task count never moved from day to day, so the only
  thing that changed the curve was tasks being added or deleted. It now reads each task's completion
  date, so the curve shows completion. Because that date is already stored with every finished task,
  the corrected curve covers your existing history too, not just work done from today onwards.
- **Changing a task's status from the Open Points table, or by dragging a card between Kanban
  columns, left no trace in the activity log.** The two quickest ways to finish a task were the two
  that went unrecorded, while pressing Undo on that same change *did* write an entry. Completing or
  reopening a task now writes an activity entry from the table, the board, the task form, bulk edit,
  the Action Center, the AI assistant and a Jira sync. Undo and Redo are the exception: they still
  record themselves as such, not as the completion or reopening they turn out to be.
- **A contact with no email address exported as their name followed by an empty pair of angle
  brackets** — `Bob Jones <>`. The project form had always left the brackets off in that case; the
  export now agrees with it and shows the name alone.

### Changed

- **The completion sparkline plots more days than it used to, and some points move.** This follows
  from status changes now being recorded: the chart marks a point on any day the project's task
  situation changed, and until now a day on which tasks were only *finished* was not one of those
  days. Days on which work was completed but nothing was created or deleted now appear on the chart,
  and points that were already there can shift — the corrected completion count is read per day
  rather than carried back from today's figure, so earlier points read lower and more accurately
  than before. A project with too little recorded history to draw a chart at all may now show one.

## [0.266.0] - 2026-08-30 "VanderMeer"

### Fixed

- **Declining the "replace your tasks?" prompt when opening a file could still point the app at
  that file, and your current project would then be saved over it.** Opening a project file asks
  whether to replace the tasks you have open. Answering no kept your work, as it should — but the
  app had already switched to the file you picked, while still showing the previous file's name.
  The next automatic save then wrote your current project over a file you had just declined to
  open. The app now switches only after you say yes.

- **Applying a project template could silently drop notes the template carried.** Templates can
  bring dated note entries with them, and any entry whose stored record was incomplete was discarded
  while the project was being set up — so notes that were plainly part of the template were simply
  absent afterwards, with nothing on screen to say they had gone. Notes carried by a template now
  come through intact.

## [0.265.0] - 2026-08-30 "Nagata"

### Fixed

- **Pressing Escape to close a menu or popover left the keyboard stranded at the top of the page.**
  Opening a dropdown, filter or toolbar menu with the keyboard and then changing your mind used to
  drop you back at the very start of the document: the next Tab restarted from the top, and arrow
  keys in the toolbar you had been working in stopped responding altogether. Escape now returns you
  to the control you opened the menu from, so you carry on exactly where you left off. Closing a
  popover the other ways — clicking elsewhere on the page, or scrolling and resizing the window —
  deliberately leaves your focus where it is, because in those cases you have either moved on
  yourself or not asked to move at all.

- **The rate card's two daily-rate columns explained the basis of the rate instead of explaining
  themselves.** The internal /d and external /d columns both showed the same general note about how
  rates are worked out — the same note as the Basis column beside them — so the one place you would
  look for what a daily rate actually is told you something else. Both columns now have their own
  explanation, matching the hourly columns next to them, and Basis keeps the note that genuinely
  describes it.

- **The budget table repeated the same two hints in every single cell.** Every period, on every role
  row, carried its own "budgeted hours" and "actual hours" note. On a table of any size that is
  dozens of copies of the same two sentences, and each one was a separate stop when tabbing through
  the table — so reaching the next control meant passing through all of them. The two hints are now
  stated once for the whole panel, which is where they belonged: they describe the columns, not the
  individual cells.

- **Controls in the budget panel and in reports did not say which bucket or which table they
  belonged to.** With more than one budget bucket on screen, every bucket's Edit, Close and Remove
  buttons and every one of its hint icons were labelled identically, and the three tables in Reports
  reused the same column names — Open, Overdue, Total and the rest — with nothing to tell them apart.
  On screen this is unambiguous, because you can see which bucket or table a control sits in. Read
  aloud it is not: anyone using a screen reader heard a list of identical "Edit bucket" and "Open"
  controls with no way to tell which was which. Each of these now names its bucket or its table,
  using the same heading you can see above it, and the visible label is kept intact at the front of
  what is announced.

- **Milestones did not record when they were last changed.** Every other register stamps a
  modification time when you edit a row; milestones alone did not, so a milestone edited five
  minutes ago looked identical to one untouched for a year, in the app and in every export. They now
  record it on save, and undoing an edit — a single milestone or a bulk change — refreshes it too,
  so a reverted milestone is never left claiming a modification time its contents no longer match.

## [0.264.1] - 2026-08-29 "Russell"

### Fixed

- **Deleting every task through the AI assistant, or bulk-deleting resources, could be refused by
  the data-loss guard, so the deletion looked like it worked but was never actually saved.**
  The app refuses to save a change that looks like an accidental wipe or mass deletion unless the
  action that caused it says the deletion was deliberate. Many deletion routes never said so; these
  two are the ones you are most likely to hit: clearing every task via the assistant, and
  bulk-deleting resources. Either one could trip the guard, and the
  app would report that it had withheld the save to protect your data — which is the right thing
  to say about an accident, but wrong here, because the deletion was exactly what you asked for.
  The deleted records then came back on the next reload. Both routes now tell the guard the
  deletion is intentional, so it saves as expected.

- **Several deletions made by the assistant in quick succession could add up to a "mass deletion"
  and be refused, even though each one individually was fine.** When multiple assistant actions land
  in the same short save window, their combined effect is what the guard checks — so a handful of
  ordinary deletions in one exchange could cross the same threshold as an accidental wipe and be
  refused with the same withheld-save notice. This is now accounted for as well, so a save is no
  longer refused for a batch of deletions the assistant made deliberately.

- **Deleting a person, or clearing a departed person's leftover calendar records, could be refused
  the same way.** Both remove more than the single row they appear to: deleting a resource also
  removes that person's absences and shift entries, and "Clear unlinked" removes every absence and
  shift still carrying their name, which can be many rows at once. On a smaller project either could
  empty enough of the workspace to look like an accidental wipe and be withheld, with the deleted
  records back on the next reload.

## [0.264.0] - 2026-08-29 "Russell"

### Fixed

- **Undoing a bulk RACI suggestion no longer discards a cell you assigned while it was
  applied.** Suggest RACI writes a whole block of responsibilities at once. If you then set one
  cell yourself for a different milestone and pressed Ctrl+Z to drop the suggestion, your own
  entry went with it, because the undo replaced the entire block rather than the parts the
  suggestion had written. An undo now puts back only what it actually changed.
- **Undoing a bulk edit no longer reverts a note or a calendar link that another part of the
  app wrote in the meantime.** The same cause: notes added through the notes window, and
  calendar links stamped by the background Outlook sync, are written without an undo step of
  their own, so an undo that replaced whole values quietly took them with it.
- **Redoing a deleted register item no longer leaves a duplicate behind.** Deleting a risk,
  undoing that, adding a note to the restored row, then redoing the delete left the row in
  place — and the next undo added a second copy of it. The redo now recognises the row it
  restored even after a note has been added to it.
- **Undoing a bulk status change now restores the completion date along with it.** Reverting a
  bulk change to Done previously put the status back but left the completion date behind, so a
  task could read as open while still carrying a date. The pair is now always reverted
  together, as it already was when editing a single row. The same holds for a change request
  and its decision date, and for an assignee and their contact details.
- **Undoing a bulk edit to risks, change requests or stakeholders now records that the row was
  touched.** Reverting left the last-modified time reading as the moment of the edit you had
  just undone, so a reverted risk could still count as recently reviewed and stay out of the
  ageing and review lists.

## [0.263.2] - 2026-08-29 "Okorafor"

### Fixed

- **A spreadsheet whose quotation marks are broken could be read wrongly and then saved
  back over itself, with nothing said at any point.** A stray quotation mark in a hand-edited
  or foreign CSV file can make the app read one part of the file as another — rows meant as
  milestones arriving as tasks, for instance — and because nothing was rejected, no warning
  followed and the next save wrote that reading back over the original. Opening such a file
  now says that it breaks the quoting rules and pauses saving until you confirm, so the only
  copy is not overwritten on a misreading.

  The message says the file is malformed and may not have been read correctly. It does not
  claim to know what was lost, because in general nothing can: a file that was misread and a
  file that is simply unusual can be byte-for-byte identical.

- **Opening a file into the current project reported nothing about rows it had to skip.**
  **Storage → Open file** brings in tasks and RAID items from a chosen file. If that file had
  malformed rows, they were dropped in silence — including rows from the very tasks and RAID
  it was about to bring in. It now reports them, and pauses saving if the file's quoting is
  broken. Declining the "replace your tasks?" prompt reports them too, because the app is
  already pointed at the chosen file by then.

- **A skipped-row warning now names which parts of the file lost rows.** "4 invalid row(s)
  were skipped" left you unable to tell whether the loss hit what you were importing or a
  part of the file that was going to be discarded anyway. The warning now adds, for example,
  "Affected sections: Tasks, RAID." — for both CSV and Markdown files.

- **Template import now keeps every register's notes.** Notes attached to tasks, RAID items and
  change requests were discarded when a template was applied. They are now carried through,
  and passed through the same safety filter as any other imported rich text.

- **When saving was paused over a broken spreadsheet, "Pick storage file" did nothing and said
  nothing.** Saving pauses after a file with broken quoting is opened, and choosing a new
  storage file is refused while it is paused — but on this cause the refusal was silent, so the
  button appeared dead. It now explains why it was refused.

- **The warning banner said saving was paused without saying how much was at stake.** For a
  broken-quoting file the banner showed no figure, and neither did the "Save anyway"
  confirmation — which permanently discards whatever could not be read. Both now name how many
  places break the quoting rules.

- **Dismissing that banner hid it for later files too.** After dismissing the warning, opening a
  second file with broken quoting brought saving to a halt again but left the banner hidden, so
  nothing on screen said so. Each new affected file now re-shows it.

## [0.263.1] - 2026-08-29 "Okorafor"

### Fixed

- **A project stored in a Turso database could silently lose its documents, and nothing
  had to go wrong for it to happen.** When such a project was opened, any saved section the
  app could not read back — documents, knowledge items, insights or activity history — was
  discarded without a word, and the project opened looking as though that section had always
  been empty. The next save then wrote the project back without it, destroying it for good.
  No warning appeared at any point, and the save-time checks that exist to stop a save from
  throwing data away did not count those sections at all, so a save that removed every
  document looked like a save that changed nothing. Ordinary use was enough to reach this;
  it did not require doing anything to the documents themselves.

  Opening a project now reports how many kinds of saved data could not be read, and pauses
  saving so that nothing is overwritten while the problem is unresolved. Anyone who
  understands what is missing and wants to continue regardless can still commit the save
  explicitly with **Save anyway**. Opening a second affected project raises the warning
  again, rather than staying silent because an earlier one had already been acknowledged.

- **The save-time data-loss checks now count documents, knowledge items and document
  images.** Those three were invisible to the checks, so a save that dropped all of them
  registered as harmless. Deleting your own documents, knowledge items or images still works
  exactly as before — those actions tell the check that the removal was deliberate.

- **A load that both truncated a project and failed to read part of it now reports both.**
  Previously only one of the two problems was named, understating how much was missing.

## [0.263.0] - 2026-08-28 "Okorafor"

### Accessibility

- **A second wave of controls that announced themselves identically now say which row
  they belong to.** 0.262.0 numbered colliding rows across the record lists; this release
  covers the surfaces that release did not reach. Filter and column controls in Changes
  and RAID shared one name with each other and with the column headers above them, so a
  screen-reader user tabbing a toolbar heard the same word several times with nothing to
  separate the controls. The budget reorder and percentage controls, the swimlane board's
  lanes and their controls, the Gantt rows and their bar-drag handles, and the project
  contact list all had the same problem. Each control is now named for what it does and
  which row or lane it acts on.
- **A filter that said it searched names in fact searched four fields.** The stakeholder
  filter was labelled "Name" — which also collided with the Name column header beside it —
  while it matched name, organization, title and email. It now says so.
- **Swimlane cells were labelled for nobody.** Each per-status drop cell carried a name,
  but on a plain container element assistive technology is required to discard it, so the
  label never reached anyone. The cells are now exposed as named groups.

### Fixed

- **Removing one of two contacts with the same name removed both.** A project's contact
  list identified a contact by their name, so deleting "John Smith" from a list holding
  two of them dropped both rows. Contacts are now identified by position. Duplicate names
  reaching a project through an imported file were also announced identically; they are
  now distinguished by address, and by an occurrence number when the addresses match too.
- **A resource with the same address listed twice offered a copy button for each.** One
  button per distinct address now.

### Internal

- A new `rownames:check` report enumerates every surface that renders a list of controls
  and how each one is covered, so this class of defect can be found by running something
  rather than by reading.
- Three extractions with no behaviour change: the insight-recommendation wiring out of the
  root orchestrator, the register CRUD tools out of the chat dispatcher, and the budget
  panel's cell components into their own module.

## [0.262.2] - 2026-08-28 "Swainston"

### Fixed

- **Pictures no longer disappear from a long paragraph.** When a paragraph ran past its length
  limit, the app shortened it by rebuilding it as plain text — which quietly threw away every
  picture in it. The picture was gone the next time the project was opened, with nothing to say
  it had ever been there. Long paragraphs are still shortened, and still lose their formatting
  when that happens, but the pictures now come through — including pictures whose caption or
  tooltip contains a `>`. Up to 20 pictures
  are carried across; a paragraph past that was already beyond what the app can hold.

- **A very large hidden-markup field keeps less of its text than its length limit suggests.**
  Noted because it is surprising rather than because it changed: when a field trips the new size
  ceiling, it is cut at that point in the stored text, so text and pictures beyond the cut
  are lost even though the visible length limit was never reached.

- **A malformed picture tag no longer causes the whole paragraph to be deleted on load.** A
  paragraph whose picture tag was slightly broken could be dropped entirely when the project was
  opened, even though the picture inside it was real. It is now kept.

- **A project holding unusual text no longer takes minutes to open.** Certain shapes of stored
  text — an unclosed tag repeated many times — made the app re-scan the same text over and over.
  A moderately sized field of that shape took several seconds on its own, and the app touches
  every such field on every load. Those scans are now bounded: the same input that took 16
  seconds now takes hundredths of one.

- **Stored text can no longer grow without limit behind the scenes.** The length limit counted
  only the words a reader sees, so invisible formatting was unbounded — a single visible
  character could sit behind nearly two megabytes of hidden markup, saved to every backend. There
  is now a size ceiling as well, set far above anything real formatting produces, so ordinary
  heavily formatted text is untouched. When it does trip, the reduction is recorded in the
  diagnostics log rather than happening silently.

## [0.262.1] - 2026-08-27 "Swainston"

### Fixed

- **A stalled database reply no longer hangs the app forever.** Every request to a Turso
  project already gave up if the server never answered — after 15 seconds for most operations,
  10 for loading a project — but the clock was stopped the moment the server sent its
  *headers*, before the answer itself had been read. A server that replied and then stalled
  mid-answer left the app waiting with nothing to cancel it: no error, no timeout, no way out
  but reloading the page. That affected every Turso operation — loading and saving a project,
  snapshots, chat threads, document images and version history alike. Each budget now covers
  the whole exchange, so a stalled reply fails cleanly and can be retried. A malformed but
  successful reply now also produces the same readable message as every other bad response
  instead of an internal error.
  ★ One trade worth knowing: because a budget now covers the full download, a large reply over
  a slow connection can time out where it previously succeeded eventually. That applies to
  *loading* a document image back, on the 15-second budget, and to loading the project itself
  on the 10-second one — the largest reply the app receives, and the one with no size limit at
  all. Sending data was always inside the old budget, so it is reads that changed and not
  saves. A bounded, retryable failure was judged better than an unbounded hang.

- **Version comparisons name records instead of showing an id.** Every task, resource, role,
  absence and shift in a comparison was labelled with a bare `#id` — the comparison knew which
  record had changed but was looking up the wrong field for its name. Tasks now show their
  titles; absences and shifts show their note, falling back to the person it belongs to when
  no note was written, an absence adding its start date as well; resources show a full name,
  and roles show their discipline and grade together. Measured against the bundled sample project, all 14 tasks, all 5 absences, all 4
  shifts, all 5 resources and all 6 roles now name themselves.

- **A record that cannot be restored can no longer be restored by accident.** Restoring a
  single record went straight to the restore without checking whether that record was one the
  restore is designed to skip — a gap held closed only by the buttons the screen happened to
  draw. The check now lives in one place that every part of the screen shares, replacing the
  three copies of the same rule that were already there plus a fourth this release had itself
  just added.

### Internal

- The safety net that stops a version restore from corrupting a list now covers every list in
  a project rather than five of them, and a new test fails by name the day a list is added
  without being covered.
- The decision to keep document image bytes out of version history is now written down, with
  its reasons and its one user-visible consequence, instead of being an unexplained absence.

## [0.262.0] - 2026-08-27 "Swainston"

### Accessibility

- **Controls in a list no longer share their name with the row above them.** Wherever two
  records can carry the same title — two changes both called "Scope revision", two people
  both called "John Smith", two milestones sharing a name — every control in those rows
  announced itself identically, so a screen-reader user listing the buttons heard the same
  label repeated with nothing to say which row each one belonged to. Colliding rows are now
  numbered; a row whose name is already unique is announced exactly as before. This covers
  Open Points rows and Kanban cards, Changes, RAID, Milestones, Stakeholders, the resource
  directory and the planning grid, Time bookings, knowledge links, the document and notes
  badges, budget bucket reordering, and the settings template list.
- **Resource planning was the worst instance.** Each row carries a role control plus two
  controls for every period in view, and all of them were named by the bare person name — so
  two people sharing a name produced identical control names in every column of the grid.
- **Controls that had no name at all now have one.** The workspace tab and sub-tab strips, the
  suggested-prompt list in the assistant, and the role, utilization and absence-override cells
  in resource planning were all reaching assistive technology unnamed.

### Fixed

- **German no longer falls back to English on three controls.** The assistant's suggested-prompt
  list and the two preset buttons in the project setup wizard carried hard-coded English
  accessible names, so a German user heard English regardless of the selected language.

### Notes

- Nothing here changes what any screen looks like. The names described above are announced by
  screen readers and are not otherwise visible.

## [0.261.0] - 2026-08-26 "Leckie"

### Fixed

- **Version history can now restore the things it was already showing you.** Five kinds of
  content — knowledge items, insights, calendar events, and the two document lists — appeared
  in a comparison but could never be reverted, and a working session that changed only those
  saved no version at all. Capture, comparison and restore now agree on the same list.
- **A restore no longer wipes a project's own settings.** Reverting to a snapshot taken before
  25 August blanked that project's timezone, notification and next-actions overrides, and the
  loss was permanent — the blanked settings were simply left out of the next save, so there
  was nothing to recover. Snapshots now record which format they were written in, so an
  omitted section is correctly read as "this snapshot cannot speak for that" rather than as
  "that section was empty".
- **A restore that could not change anything no longer reports success.** Comparing against a
  snapshot whose every difference is managed elsewhere — document history is kept per document
  — offered a restore that silently did nothing and then said it had worked. Those rows now
  explain themselves instead of offering a control that cannot act.
- **Double-clicking "Restore this state" runs one restore, not two.** The second click used to
  land while the first was still loading, producing two snapshots and two log entries for one
  action.
- **A second comparison no longer opens rows the first one had expanded.** Rows are identified
  the same way in every comparison, so expansion carried over to whichever record happened to
  share an identifier.

### Accessibility

- Expandable rows in a comparison now announce whether they are open, and name the panel they
  control while it is showing.
- Every control in a comparison carries a name unique to its row, so two records that share a
  title — two documents both called "Q3 report" — are no longer announced identically. The same
  applies to the individual field checkboxes inside an expanded row.
- Rows whose history is managed per document now say so as a description on their control,
  rather than only in text beside it.
- Restore and comparison controls are visibly disabled while a restore is running, instead of
  staying live and ignoring the click.

### Notes

- German wording for the managed-history message corrected: it said "document versions" where
  the English says "document history".

## [0.260.1] - 2026-08-25 "Cho"

### Fixed

- **Images no longer disappear from a document when it is reloaded.** A paragraph holding a
  real image was deleted on load, silently and on every storage backend, whenever an earlier
  attribute on the tag contained a `>` followed by more tag-like text — for example an image
  whose caption text was `>` then a word. The check that decides whether an image-only
  paragraph is worth keeping stopped reading at that first `>` and concluded there was no
  image. Whether it happened depended on the order the attributes were written in, which is
  why it never showed up when inserting an image through the app itself; documents written by
  the AI assistant, or brought in through workspace import, chose their own order. Closes
  `docs/open-followups.md` §250.
- **The per-document image cap now counts only real images.** A document may hold up to
  twenty images, and three shapes were counted wrongly. A paragraph that merely *contained*
  the text `data-asset-id="…"` — typed, pasted or imported — spent one of the twenty slots;
  since 0.258.1 the cap message then offered that slot back as reclaimable room, which would
  have meant deleting the sentence. An image whose alternative text ended in
  `data-asset-id=` was counted under that fragment instead of its real reference, so the
  duplicate check no longer recognised the image and it could be added a second time. An
  attribute whose name merely ended in `data-asset-id` — `foo-data-asset-id` — was counted in
  place of the real one on the same tag. The pattern now requires a real start tag, steps
  over quoted attribute values, and only accepts the attribute where a real one can begin.
  Closes `docs/open-followups.md` §231.
- **Malformed and hostile document HTML no longer takes minutes to load.** All three patterns
  could be driven into extreme backtracking by crafted input — a few kilobytes of one shape
  costing seconds, and a large block of another tens of seconds of unresponsive interface —
  and since the offending block is itself stored, that cost was paid again on every later
  load. Reaching this required hand-written or imported HTML rather than anything the editor
  produces. The same inputs now complete in under a millisecond.
- **Images written without a space before the reference are no longer dropped on load.**
  `<img alt="x"data-asset-id="…">` and three similar malformations carry a real image — a
  browser reads the attribute normally — but a first version of the fix above required a
  space or slash in front of it and deleted those paragraphs silently, on every load path.
  The check now accepts the attribute wherever a browser would, while still rejecting a
  name that merely ends in it.

### Changed

- A tag with no space after its name — `<imgdata-asset-id="x">` — is no longer counted
  against the image cap. It was counted before. It is not a tag any browser or editor
  produces, and it cannot carry a real image.
- An image whose only reference is a fragment inside its own alternative text is still kept
  as an image-only paragraph on load, and now deliberately so. Narrowing the check to drop it
  also dropped four kinds of paragraph holding real images, so the check errs towards keeping:
  the cost of a false keep is one image with no source, and the cost of a false drop is losing
  the user's content. It counts against nothing and is never fetched for an export.
- The three patterns that read `data-asset-id` now live in one module, with their deliberate
  differences asserted directly against one another by a test. They were three files apart
  before, with nothing keeping them in step. Closes `docs/open-followups.md` §209.
## [0.260.0] - 2026-08-25 "Cho"

### Row-unique accessible names (WCAG 2.4.6)

A per-row control whose accessible name came from a value that is not unique to
its row produced N identically-named controls — a screen-reader user listing the
buttons heard the same label repeatedly with nothing to say which row each acted
on. No gate can catch this: axe-core 4.12.1 has no rule that flags two *controls*
sharing an accessible name under any tag the a11y gate requests, in any view, at
any seed size. A unit test is the only detector that can exist for it.

- **`row-tokens.ts`** is the new naming convention. `buildRowTokens` uses a row's
  display name bare when it is unique in the list and appends a 1-based `(N)` to
  every colliding row including the first; `rowLabel` composes the action verb
  with that token. Collisions are keyed on a whitespace-collapsed name, because
  that is how an accessible name compares — the emitted token keeps the row's own
  spelling. A per-item component cannot disambiguate itself, so the map is built
  by whoever renders the list and threaded down.
- **Eight surfaces adopted it**: documents list, insights panel, the dashboard
  insights card, history, RAID rows and toolbar, asset library, budget bucket and
  people rows. RAID's trailing Add button is now category-qualified, which is
  justified because the toolbar Add always creates a Risk while that one creates
  an item in the filtered category — a real difference, so 2.4.6's same-purpose
  allowance does not apply.
- **`expectRowUniqueNames`** (`src/test/row-unique-names.ts`) is the shared
  assertion, with `requireCollisionSeed` to prove a fixture can express a
  collision at all. Its predecessor's floor promised to make a one-row fixture
  unreachable and never did — it counted controls over a scope defaulting to the
  whole document, which a panel toolbar alone satisfies.

### Fixed

- Selecting a RAID row, its notes badge and its per-row controls now carry
  row-unique names instead of repeating the item title.
- History comparison checkboxes are row-unique and covered; the default role set
  is buttons only, so they had shipped with none.
- The budget bucket reorder handle's qualifier is documented as unpinned rather
  than claiming a unit test that does not exist.

### Documentation

- Corrected claims this slice falsified, and a review of that correction round
  removed 22 more: an overclaimed test guarantee restated in two files, a
  quotation attributed to a revision that never contained it, an enumeration
  command wrong in both directions, four copies of a false axe tag
  characterisation, and a register entry whose heading, table status, table
  anchor and closure witness had drifted apart.

## [0.259.1] - 2026-08-25 "Tsutsui"

### Documentation

- Recorded the property suites’ anti-vacuity floors as follow-up 244, after one of them
  took the 0.259.0 release pipeline red. `entity-id-mint.property.test.ts` failed a blocking
  gate on `expected 0 to be greater than 0` while the unshuffled job passed on the same code,
  and no branch change could reach the module. The cause is that fast-check is unseeded, so
  `--sequence.seed` fixes vitest’s test order but not the generator — a green local
  `test:shuffle` at the pinned seed is evidence neither for nor against a branch. Measured at
  20,000 trials, the floor fails about once in 2,857 suite runs, and 19 of 31 property files
  carry a numeric floor that nothing has swept.
- Restored a horizontal rule before the register’s “Decided” section that the
  follow-up 243 entry had swallowed.

No product code changed in this release.

## [0.259.0] - 2026-08-25 "Tsutsui"

### Fixed

- **Restoring an earlier version of a project no longer empties six parts of
  it.** On the database backend a project can be rolled back to a captured
  earlier version. Restoring wrote back twenty-four parts of the project, but
  the capture only ever recorded eighteen of them — so knowledge items,
  insights, documents, document version history, per-project settings
  overrides and calendar meetings were written back as empty and the live
  project lost all six. Captures are now complete, and a restore no longer
  empties any of the six. Five of them — everything except the per-project
  settings overrides — are now kept exactly as they stand in the open project
  when you restore, rather than being rolled back with everything else;
  rolling those back too is separate work (`docs/open-followups.md` §241).
  That also makes a capture taken BEFORE this release safe to restore: it
  never carried the six, but restoring one leaves five of them untouched and
  rolls back only the per-project settings overrides, which the comparison
  lists as a change before you confirm. Closes `docs/open-followups.md` §240.

- **The steering committee is now saved with the project, and unrelated edits
  no longer erase one.** The committee was read back whenever a project was
  opened, but it was in none of the copies of the project handed to the
  storage backend and in none of the values whose change starts a save. So
  editing the committee on its own saved nothing at all, and because every
  backend replaces what it stores rather than merging into it, the next save
  of any kind — an autosave triggered by any other edit — deleted a committee
  that had arrived with the project file. This affects every backend and has
  never worked; it is not a regression from an earlier release. Closes
  `docs/open-followups.md` §232.

### Internal

- **The accessibility gate now scans the Umber dark scheme.** Umber was
  already built, already selectable and already declared dark-capable, and the
  gate already imported its dark palette — but the dark row was missing from
  the scan matrix, so not one view had ever been checked in it while every
  neighbouring scheme read as covered. The matrix now runs all seven
  scheme/mode combinations, taking the gate from 110 scans to 128 (129 tests,
  including its one non-scan version guard). All eighteen new scans pass. The
  counts were measured in the commit that added the row, not derived:
  `npx playwright test e2e/a11y.spec.ts --list`.

- **The follow-ups register was audited end to end and corrected.** Every
  entry was re-read against the tree: dead entries closed, reproduce commands
  that had stopped answering their own question repaired, mechanism
  descriptions overtaken by refactors rewritten, and rotted line-number
  citations converted to symbol names. A heading's status now means one thing
  — CLOSED in a heading closes the whole entry, and a partial fix says so in
  the body — so the open count is derivable rather than asserted. The file
  opens with a generated index table carrying the recipe that rebuilds it, and
  the three non-numbered sections moved to the end so the numbered register
  reads as one run. Eight entries were opened for work that was recorded
  everywhere except there (§233–§240), one of which is a fix above. The
  steering-committee fix is the opposite case and closed §232: a defect
  recorded nowhere at all, found by this audit rather than collected by it —
  the only prose on the subject described the committee persisting cleanly. A
  matching sweep corrected the prose those fixes falsified in the other
  documents that described the old behaviour and in several source comments;
  `git show --stat 11d2f1ae` is the list.

## [0.258.1] - 2026-08-24 "Mandelo"

### Fixed

- **The image limit now says how much room removing the references nothing can
  draw would give you back.** A document holds a fixed maximum number of
  images. Editing can leave a reference to a picture attached to text rather
  than to a picture element. Such a reference still occupied one of the slots
  while exporting nothing and appearing in none of the export buckets, so the
  limit could be reached with visibly fewer pictures in the document and no
  explanation for it. The message now names the limit and says how many more
  images could be added once those references are gone — the number that
  answers "what do I do about it", rather than a count of the references
  themselves, which could exceed the limit and could include references whose
  removal frees nothing.

### Internal

- The Word and PowerPoint files a document exports are now checked against a
  committed list of the parts each package must contain, in order
  (`docs/baselines/ooxml-parts.json`), across three subjects: the `.docx` in
  both page orientations the builder emits — portrait, which the document
  export path asks for, and landscape, which the workspace exporter takes by
  default — and the `.pptx`. A failure names the offending part.
  Three of the check's assertions hold still while the baseline moves — the
  spelled-out part lists, the no-media-part filter, and a read of the live
  package's `[Content_Types].xml`, which is the only one of the three that can
  see a regeneration that changed a part's CONTENT alone. Regenerating is
  `npm run ooxml:manifest` and deliberately nothing else — there is no
  `vitest -u` path to it. Closes `docs/open-followups.md` §216.
- The zip builder takes an optional modification date, so the archive container
  itself is testable at all. The default is unchanged, so every archive the app
  produces is byte-for-byte what it was.
- The three regexes that recognise an image reference in stored text were
  deliberately **not** merged — each is correct on its own terms. Their
  differences, and the load-path ordering that makes the divergence safe, are
  now pinned by tests. Closes §218.
- `jiti` is now a declared development dependency. It was relied on only
  transitively.

## [0.258.0] - 2026-08-24 "Mandelo"

### Added

- **Settings → Diagnostics now reports how many tasks have a completion date
  and status that disagree.** The two are meant to always move together — a
  task counts as done only when both say so — but data from an older build, a
  hand-edited workspace file, or a third-party import can still leave them out
  of step on a task nothing here rewrites automatically. Diagnostics now
  counts those rows, so a split pair can be found and corrected by hand
  instead of going unnoticed.

### Fixed

- **A Jira issue is no longer marked done from a task that is not done.** Two
  separate paths compared the connected Jira issue's completion state to the
  task's completion *date* rather than its status: resolving a sync conflict,
  and an ordinary background sync. A task whose completion date had fallen out
  of step with its status — for example one already reopened locally — could
  still push the linked Jira issue to Done. Both paths now compare status
  instead.
- **A status change made in Jira is now offered during conflict resolution
  instead of being silently dropped.** Conflict detection only raised a
  conflict when the completion *date* disagreed between the two sides, so a
  Jira change that flipped only the status — leaving the completion date as it
  was — never surfaced a conflict at all, and the change from Jira was
  discarded on the next sync. Either half of the pair disagreeing now queues a
  conflict. The new comparison reads the statuses at the granularity Jira
  itself carries, so a task parked in a status Jira has no equivalent for —
  such as On Hold or In Review — is not reported as permanently disagreeing
  with an issue that is simply in progress.
- **That conflict now shows the task's status beside its completion date, on
  each side.** The conflict previously displayed only the completion date, so
  a status-only disagreement offered nothing to choose between. Both fields
  now appear for the local and the remote value.
- **Applying a template without reloading the page now repairs its task rows
  the same way a reload does.** Loading a template on a fresh page ran its data
  through the repair pass that keeps a task's status and completion date in
  step; applying one in-session, without a reload, skipped that pass — so a
  template carrying an already-split pair, such as a cancelled task with a
  stray completion date, could be imported unrepaired or not depending on which
  way it was applied. As a consequence, applying a template in-session now also
  discards the per-task note log and knowledge links its rows were carrying,
  along with any link to a Jira issue or Outlook event — exactly as applying it
  after a reload always did.

### Internal

- Closed `docs/open-followups.md` §226. Narrowed §227 to a low-severity,
  storage-only edge case: a local pick in conflict resolution can still
  re-write an already-split pair back into storage, but can no longer trigger a
  live Jira status change from it. Narrowed §228 to the five seed slices the
  in-session apply still does not sanitise — its task rows now go through the
  same sanitiser the load path runs, but milestones, RAID items, changes,
  stakeholders and budgets do not.

## [0.257.1] - 2026-08-24 "Shepard"

### Fixed

- **A repaired picture no longer flips back to "unavailable" on its own.**
  When a picture whose stored copy had failed was repaired, the document
  sometimes went on showing it as unavailable anyway. Two attempts to load the
  same picture could overlap, and whichever finished last won — so an older
  attempt, still working from the broken copy, could overwrite the result of the
  successful one. The repaired picture now stays visible.
- **Documents no longer claim your pictures are missing when picture storage is
  simply switched off.** Document images are only available on a connected
  database. Without one — in file mode, or in safe mode — every picture in a
  document was drawn with the same "unavailable" frame used for a picture that
  really is gone, which read as data loss. Those pictures now render their
  description text instead, in both the document view and the version history.
- **Images now appear when you preview an earlier version of a document.**
  Opening a version from a document's history rendered its text but left every
  picture in it blank, with nothing to say why. The version-history preview drew
  each block without ever resolving the images it referenced. A version's
  pictures now appear there exactly as they do in the document itself.
- **An image stored in a format the app does not accept is no longer drawn.**
  Uploads have always been limited to PNG, JPEG and WebP, but a document
  carrying an image recorded as something else — from an older build, a
  hand-edited workspace file, or stored data that had drifted from its record —
  was handed to the browser as it stood. Such an image now shows the same
  "unavailable" frame a deleted one does. An image with no recorded format at
  all is unaffected and still appears.
- A document preview no longer rebuilds itself from scratch every time something
  unrelated changes in the view around it. That rebuild is what had stopped the
  images fix above from holding.

### Internal

- Two oversized source files were split into smaller ones, and seven
  hand-written copies of the image-format rule became a single shared one. No
  behaviour changed. No file-size or coverage baseline moved in this release.
## [0.257.0] - 2026-08-23 "Shepard"

### Fixed
- **Template import and Jira conflict resolution no longer split the `status` / `completedDate` pair.** The app asks two different questions about a finished task — one reads the status, the other reads the completion date — so a row where the two disagree was counted complete on one tile and open on another, in the same render. Resolving a Jira conflict hit this on the default path: accepting the remote value for a completion date wrote the date and left the status local, either producing a done row with no date — dropped from both terms of the completion percentage and reported as cancelled scope, which raised the reported percentage for every other row — or a completion date on a row the task table still listed as open. Importing a template could store the same shape. Both paths now write the two fields together. A task whose two fields were already out of step before this release is not repaired by it — nothing rewrites stored data on load, and keeping your own value when resolving a conflict carries the old pair through unchanged, so such a task still has to be corrected by hand.
- **A cancelled task imported from a template no longer counts as completed.** A template could carry a task marked cancelled that still had a completion date on it. Because the app reads the date to decide what was delivered, such a task was counted in the completed total and in the on-time/late split, and never in the cancelled total. Importing a template now clears that stray date and keeps the task cancelled, so it lands in the cancelled count instead.

## [0.256.1] - 2026-08-23 "Khaw"

### Changed
- **Six data tables now announce their sort state properly.** The changes, stakeholders, RAID, resource-directory, roles and activity-log tables each hand-rolled their own sortable header instead of using the shared one. Three of them — the resource directory, the roles rate card and the activity log — announced their sort order **nowhere at all**, so a screen-reader user could not tell which column a table was sorted by; the other three repeated it inside the button's name, where it was read out twice. All six now carry a real `aria-sort`, and the sort arrow stays visible while leaving the announced name.
- The activity log's **By** column can now be sorted. It was deliberately left unsortable because a fourth hand-rolled sort button would have made the same problem worse; folding the table onto the shared header removed that cost.
- The tasks view's column-configuration popover was a copy of the shared one it had originally been extracted from, and had drifted: it was clipped by its own toolbar rather than floating above it, and its gear button's hover state did nothing.
- Header rows no longer render at two different weights, and the activity log's headers are no longer the only shouting ones in the app.

### Fixed
- The changes and RAID tables' `#` column announced itself as "ID" while displaying "#", so its spoken name did not contain its visible label (WCAG 2.5.3). Both now announce "#", with "ID" available on hover.
- The RAID table typed its sort direction as a free-form string, accepting values that are not directions.

## [0.256.0] - 2026-08-23 "Khaw"

### Added

- **Documents export with their images in them, in every format.** Until now a
  document containing an image exported with a text placeholder naming that
  image, in Word and PowerPoint, and with nothing at all in HTML and PDF — an
  empty gap where the picture should have been. Now the `.docx` and `.pptx`
  files carry the picture itself, and an HTML or PDF export embeds it directly
  in the file, so the document can be sent on as a single attachment with
  nothing to link back to.
- **An image that cannot be drawn is still disclosed, never dropped.** If an
  image's stored data is missing or unreadable, or its format or size is not
  something the export can use, the file says so where the picture would have
  been: Word and PowerPoint write a visible placeholder naming the image, and
  HTML and PDF mark the empty frame as unavailable — naming it instead when it
  was the size limit that dropped it. No format — Word and PowerPoint
  included — writes an empty picture in its place. This is the first release in
  which a picture can fail to be drawn at all; before it, no format embedded
  one. HTML and PDF decide what they can draw by actually decoding the stored
  data rather than by inspecting it, so an image stored across several lines is
  drawn rather than marked, and data that only looks well-formed is marked
  rather than left as a broken picture. That marker is carried inside the
  exported file rather than relying on the app's own stylesheet, which an
  exported file never loads.
- **PDF export no longer risks a blocked tab.** The export opens its print tab
  first and loads the image data into it afterwards, so a document with images
  behaves exactly like one without.

### Fixed

- **An image the app cannot read is now marked as unavailable in the document
  preview.** A picture whose stored data was blank had its marker stripped —
  the dashed red frame and warning sign every other unavailable image carries —
  so the reader saw a bare broken-image icon with nothing to say what was wrong.
  It is now marked like the rest.

### Known limitations

- **Word and PowerPoint carry every image a document holds. HTML and PDF stop
  at about 25 MB in total.** Those two formats have to embed image data as text
  inside the file itself, which inflates it by roughly a third, and past that
  point the result stops being something a mail client will carry or a browser
  will open comfortably. Images beyond the budget appear as the named
  placeholder. The limit is a judgement call, not something the file format
  imposes.
- **An image whose dimensions were never recorded stays a placeholder in Word
  and PowerPoint.** Those formats need a concrete size for every picture, and
  guessing one would show the image distorted. HTML and PDF are unaffected —
  they let the browser size it.
- **PowerPoint slide overflow is bounded but not measured.** Pagination counts
  lines of text, not the lines a slide actually renders, so a line that wraps
  is under-counted and a slide can run slightly longer than intended. Pictures
  are also placed below all of a slide's text, whatever position the image had
  in the original paragraph order.
- **Nothing in this project can open the files it produces.** Verification is
  by unpacking each export and comparing its parts and bytes. Opening the
  `.docx` in Word and in LibreOffice Writer, and the `.pptx` in PowerPoint, is
  still outstanding and is tracked as `docs/open-followups.md` §219.
- **A PowerPoint export gets longer than you expect: a picture takes a slide of
  its own.** A slide holds sixteen lines of body text, and an ordinary picture —
  one at least about 340 pixels tall and no more than about two and a half times
  as wide as it is tall — is scaled large enough to consume all sixteen. So such
  a picture never shares a slide with text, and the paragraphs around it move to
  the slides either side. A document alternating prose and screenshots therefore
  produces roughly one slide per picture plus one per run of text. Only a wider
  picture — a panorama or a banner — or a shorter one is scaled down far enough
  to leave room for text beside it.
  Tracked as `docs/open-followups.md` §222.
- **A WebP image may not appear in older versions of Word and PowerPoint.**
  WebP uploads are accepted and are written into `.docx` and `.pptx` unchanged.
  Current Microsoft 365 draws them; Word 2016, 2019 and 2021, and older Mac
  Office, are expected to show an empty picture frame instead — and, unlike
  every other case here, with no placeholder text explaining it, because
  nothing in the export detects a problem. Use PNG or JPEG if the file has to
  open on an older Office. Tracked as `docs/open-followups.md` §221.

### Internal

- Closed `docs/open-followups.md` §202 (no OOXML media machinery existed) and
  §210 (standalone HTML and PDF carried an image element with no source and no
  placeholder). Opened §216—§223.
- §216 records a correction worth naming: the design spec and the
  implementation plan for this slice both asserted that the existing golden
  export suite pins the `.docx` and `.pptx` package bytes. It does not — there
  is no such fixture in this repository, and the only pins are the two package
  builders' own unit tests, which compare each builder against itself. Both
  documents were corrected rather than left standing as a record of a safety
  property that was never there. A later pass found that same false claim still
  standing verbatim in `ooxml-docx-primitives.test.ts` — the correction commit
  had touched only the non-test `.ts` beside it — which is the copy a reader
  opens when a test actually goes red. It is now corrected there too.
- §221 and §222 are the two limits the release review turned up: a WebP embed
  that older Office builds cannot draw and does not disclose, and an image
  charged a whole slide's line budget so that it always lands alone.
  Both are described in user terms under Known limitations above; neither is
  fixed, and both are measurable only by opening the produced files (§219 items
  6 and 7).
- §223 records a maintainability gap the same review turned up: the asset mime
  allowlist is not enforced by the load-path sanitizer — deliberately — so every
  consumer restates the same check by hand, and nothing makes the next one do
  it. One consumer — the in-app preview — already has not, and it is invisible
  to any search for the constant because it never names it; the entry carries the
  sweep that finds it, and why narrowing the storage layer is still the wrong
  remedy.
- No file-size or coverage baseline moved in this release.

## [0.255.1] - 2026-08-22 "Bisson"

### Changed
- **`next` is now pinned to an exact version** rather than a caret range. The lockfile already held 16.2.11, but the specifier allowed 16.3.2, so a `package-lock.json` merge conflict resolved the wrong way could have moved the framework silently — and every gate would have stayed green. `react`, `react-dom` and `eslint-config-next` were already pinned this way; the rule is now written down in `CONTRIBUTING.md`.

### Fixed
- The tech-debt register implied CI could drift onto a newer Next.js. It could not — every CI install site uses `npm ci`, which installs strictly from the lockfile. The row now describes the real exposure and is re-scoped to the 16.3 upgrade, which remains open.
- Three documents — `AGENTS.md`, `docs/work-inventory.md` and `docs/open-followups.md` — recorded the heroicons-to-lucide migration as shipping in 0.254.0. It shipped as 0.255.0; 0.254.0 was "Yoshinaga", a different slice released the same day. The `AGENTS.md` occurrence names no codename, so the codename-qualified search that found the other two could never have reached it.

## [0.255.0] - 2026-08-22 "Bisson"

### Changed
- **One icon set app-wide.** Every icon now comes from `src/app/icons.ts`, backed by `lucide-react`; `@heroicons/react` is removed from the project and an ESLint rule blocks its return. The interface is unchanged by design — the previous set's 1.5 stroke weight is pinned in `globals.css`, and each of the 69 icons was matched to its nearest equivalent by glyph rather than by name.
- Two icons carried the **same name in both packages while drawing different things**, and were remapped: lucide's `Bolt` is a hardware nut rather than a lightning flash (Activity), and its `ChartBar` is horizontal where the previous one was vertical (Workload). `src/app/icons.test.ts` pins all 69 mappings against each component's own `displayName`, so a row repointed at a plausible-but-wrong glyph fails the suite rather than passing a name check.
- The rich-text toolbar, which already used `lucide-react`, now shares that same 1.5 stroke weight instead of the library default — so the app no longer draws two icon weights.

### Added
- A dev-only `/icon-gallery` route with a CI spec and a visual baseline, so icon choices stay reviewable and the stroke-weight pin is asserted in a real browser (jsdom sees no CSS, so no unit test can observe it).

### Fixed
- Three tests asserted on the previous icon library's internals — that every icon renders a `<path>`, and that a custom class is the element's entire class string. Five of the 69 icons render no `<path>` at all, and `lucide-react` prepends its own classes; the tests now assert that an icon drew geometry and that a custom size class replaces the default rather than joining it.

## [0.254.0] - 2026-08-22 "Yoshinaga"

### Added

- **Document images, end to end (Turso-gated).** Upload an image by file picker,
  clipboard paste or drag-and-drop; manage it in a shared asset library with
  per-asset usage counts; insert it into a document; see it render in the live
  preview. Export wiring is not finished — see *Known limitations*.
- **Two stores, deliberately separate.** Asset *metadata* (`DocumentAsset`) is a
  normal workspace slice carried on all six write paths — JSON, CSV, Markdown,
  Turso single-tenant, Turso multi-tenant and IndexedDB. Asset *bytes* live as
  base64 in `document_asset_data`, a side table kept out of `TABLE_NAMES`
  because a workspace save deletes and re-inserts every table it owns, which
  would wipe the library on every save.
- **Metadata-first write order, and the failed upload is repairable.** The
  metadata row is committed before the bytes, so a failed upload degrades to
  the *dangling* case — a visible, self-describing row — rather than leaving an
  invisible orphan needing a reclaim action. Re-uploading the same image
  retries the byte write **over the existing id**, so an image already placed
  in a document keeps the reference it had and does not need to be re-inserted.
  The preview picks the repair up without a reload: a successful repair writes
  no metadata, so nothing the preview watches changes, and it is told through a
  small module store instead — bumping the assets array's identity to force the
  refresh would have marked the whole workspace dirty and written every table.
  A repaired image also loses its broken-asset marker, which had been left in
  place on the element.
- **Upload budget.** 25 MB raw ceiling checked before any decode; a header-only
  8000px dimension guard against decompression bombs; downscale to 1920x1080; a
  5 MB stored cap applied *after* downscale; 20 images per document enforced at
  insert; SHA-256 content-hash dedup so one image referenced from twenty
  documents is one row.
- **Formats: PNG, JPEG and WebP** at the upload gate. SVG is refused there as an
  XSS surface, and the export sink re-checks the allowlist. GIF is excluded because downscaling re-encodes and would silently
  destroy animation.
- **Project deletion now drops a project's asset bytes.** The side table sits
  outside `TABLE_NAMES`, so nothing cleaned it automatically. The cleanup is
  non-fatal: leaked bytes are recoverable, a half-deleted project is not.

### Changed

- The standalone HTML renderer can inline image bytes as a validated `data:`
  URI, which is also how PDF export would work — through the browser print
  dialog, with no PDF writer and no new dependency. The sink is built, format-
  and base64-validated, and tested; no production caller passes it the assets
  yet (see *Known limitations*).
- `img-src` in `src/proxy.ts` now allows `blob:`. The preview resolves assets to
  blob object URLs, so without it every document image was blocked by CSP — in
  dev and prod alike.
- `ENTITY_SPECS` rows may declare `idKind: "text"`. `DocumentAsset` is the first
  entity in the registry with a string id, and both Turso layouts assumed an
  integer one. The single-tenant builder emitted `id INTEGER PRIMARY KEY` — a
  rowid alias, one of the few types SQLite enforces — so one such row made every
  workspace save report failure. It did NOT abort the shared `BEGIN … COMMIT`:
  libSQL errors the one statement and keeps going, COMMIT still runs, and the
  rest is written — so an affected save reported failure over a workspace that
  had in fact been partly persisted. The multi-tenant
  builder emitted `id INTEGER` under a composite `PRIMARY KEY (id, project_id)`,
  which is affinity only and is not enforced; its failure came from binding the
  id as an integer argument. Both are fixed.
- DOCX and PPTX export emit a **visible placeholder naming the omitted image**,
  never a silent drop. Real OOXML media parts are deferred.
- The preview resolves image ids to **blob object URLs** rather than inlining
  base64, which for ten images would put roughly 67 MB into a single HTML
  string.
- **Document images stopped rendering a few seconds after a document was
  opened**, and did not come back until it was re-selected. React 19 compares
  host props by identity, `dangerouslySetInnerHTML` included, so the preview's
  inline `{{ __html }}` object made React re-assign `innerHTML` on every
  re-render even when the HTML was byte-identical — replacing every `<img>` in
  the pane. The effect that resolves those images to blob URLs correctly did
  not re-run (nothing it depends on had changed), so the fresh elements were
  never given a `src` at all. The object is now memoised on the HTML string.
  Any parent re-render triggered it, so `e2e/documents-images.spec.ts` was
  passing or failing depending on whether one landed inside its sampling
  window — it was sampling a race, not flaking.
- The asset library refuses to open in **Safe Mode** rather than operating on a
  re-partitioned byte store. Safe Mode forces a degraded project id, which would
  make every asset read as dangling and write uploads under a key normal boot
  never looks at.
- `workspace.ts`, `csv-codecs-core.ts` and `markdown-codecs-core.ts` were split
  (`workspace-metrics.ts`, `document-asset-codecs.ts`,
  `document-asset-markdown.ts`) to stay under the 800-line file-size ratchet.


### Known limitations

- DOCX and PPTX disclose images rather than embedding them.
- The asset library is Turso-gated and the e2e seed runs in file mode, so the
  a11y gate never renders it; its unit tests are the only detector for that
  surface.
- **HTML and PDF export omit the image entirely** — no `src`, and no placeholder
  either, so the export is silently short a picture. DOCX and PPTX are better
  here: both name the omitted asset. Tracked in `docs/open-followups.md` as
  §210.
- **A SINGLE-TENANT Turso database written by an older build cannot take an
  upload.** Its `document_assets.id` column stays `INTEGER PRIMARY KEY`, so the
  first image makes that save — and every save after it — report failure, with
  a `datatype mismatch` message naming neither table nor column, and there is
  no in-app repair path. The batch is not aborted, so the rest of the workspace
  is still committed: an affected database holds partly-written data behind a
  failure message, which is worse than it sounds and is why the remedy matters. Multi-tenant databases are unaffected — that column was never a
  rowid alias — and self-heal on upgrade. Tracked as §211.
- **A successful upload can still show a dangling marker.** If a background
  check of which assets have bytes is already in flight when the upload
  finishes, the older answer lands last and re-marks the new row as missing its
  bytes. The bytes are fine and the image renders; only the library's marker is
  wrong, and it stays wrong until something else changes the asset list.
  Tracked as §213.
- **On single-tenant Turso, asset metadata is global while the bytes are keyed
  by project.** A user holding several projects in the file registry sees every
  asset read as dangling after switching. Tracked as §207.
- **The version-history modal does not resolve images.** Opening History on a
  document containing an image shows the block without the picture. Tracked as
  §206.

## [0.253.0] - 2026-08-21 "Schroeder"

### Changed

- **The brainstorm, design and plan documents are now part of the repository.**
  They had been deliberately kept out of git, which meant they were per-checkout
  local files: two working copies held overlapping but different sets, and seven
  zip archives held a third. No single location held all of it, and 298 documents
  existed only inside those archives - one deleted directory away from being gone
  for good. The whole corpus is now tracked: 218 design documents and 238 plans,
  spanning May to August 2026, verified to contain every entry of every archive.
  Eight recovered documents were edited first to remove infrastructure hostnames,
  an internal project identifier and one set of personal contact details.

### Added

- **A work inventory that says what is designed but not yet built.** Reading the
  planning documents alone gives a misleading picture, because their task
  checkboxes are written but never ticked off during the work - so finished slices
  and untouched ones look identical. The new inventory records what actually
  remains against the merge history instead: two owed calendar-sync slices,
  document images, and one AI planning tool. It also flags where the existing
  roadmaps contradict themselves, including three slices marked as pending that
  shipped some time ago.

### Fixed

- **The version shown in the app named the wrong release.** The milestone codename
  is stored separately from the version number and was not updated when 0.252.0
  shipped, so the top bar, Settings and the Version popover all read
  `0.252.0 "Larson"` - pairing the new number with the previous release's name -
  while the changelog and README said "Brust". Nothing compares the two values, so
  this is the second time it has happened; both are now set together.

## [0.252.0] - 2026-08-21 "Brust"

### Added

- **Generated documents can be restructured by hand, not only re-worded.** Block
  editing arrived in 0.249.0 but could only change what a block said; the shape of
  a document was still whatever the assistant produced. Every block in the editor
  now carries its own handle and actions menu: add a block above or below it and
  choose any block kind, delete it after a confirmation, or move it — by dragging
  the handle, or with the up and down arrow keys while the handle has focus. A
  block being dragged is dimmed and the edge it would land on is marked, so a drop
  is never a guess. Structural changes go through the same mutation path as a text
  edit, so each one is recorded in the document's version history and an earlier
  arrangement can be restored.

- The empty-document control is now **"Add a block"** and opens that same
  block-kind menu, so a document can start with a heading or a table instead of
  always a paragraph. It inserts at the top through the structural op rather than
  appending, which is what puts it in version history alongside every other
  structural change.

### Changed

- The hand-rolled reorder grips in the budget panel, the dashboard tiles, the
  reports panel and the roles editor now use the shared `DragHandle` primitive,
  which grew to forward the full reorder contract — `draggable`, `onDragStart`,
  `onDragEnd`, `onKeyDown` and `title`. The primitive previously forwarded
  neither `onDragEnd` nor `onKeyDown`, which is why each of those surfaces had
  its own grip: the keyboard path it could not carry is the only route to
  reordering without a mouse. The documents gutter is built on it from the start,
  making five call sites.

### Fixed

- **Arrow-key block reorder moved the block instead of toggling it back and
  forth.** Block rows are keyed by index, so React reconciled them in place: focus
  stayed on the same row rather than following the block, and the next arrow press
  moved the block back where it came from. This was the one real defect in the
  slice and it lived in the seam between two tasks — neither the reorder engine nor
  the row component was wrong on its own.
- The block selection survives a structural op, **including the selection nobody
  has clicked**. The selection is resolved from a default when no block has been
  picked, and the remap ran against the raw pick rather than the resolved one, so
  on a narrow pane the first move after opening the editor collapsed the block that
  had just moved and expanded its neighbour instead.
- Focus no longer moves when the engine refuses a reorder — a move off either end
  leaves the grip where it was rather than jumping to a block that did not move.
- Space and Enter on a drag grip no longer scroll the page or submit; the grip
  consumes them, and its reorder hint is announced on every instance rather than
  once per list.

### Internal

- The document op interpreter is extracted into `document-ops.ts`, and gained a
  `move` op plus a precondition on `delete` so a refused op is distinguishable
  from one that silently did nothing.
- The Documents block editor is now scanned by the axe gate, which closes
  open-followups §184. The scan drives the editor into edit mode through a real
  click and asserts more than one block row, so a broken toggle cannot leave it
  quietly re-scanning the preview and reading as covered.
- Four cold review rounds ran against this branch. Rounds two, three and four each
  found their most serious material inside the previous round's fixes, and the
  fourth found that round three's headline fix never executed in the state the
  editor opens in — all three of that round's tests had established the state
  first, so none of them could observe it. Recorded as §198 and §199.

## [0.251.0] - 2026-08-20 "Larson"

### Changed

- **Where a dictated line lands no longer depends on whether the editor had
  finished loading.** Dictating into an existing note without clicking into it
  now appends to the end of it. Previously that same action prepended when the
  transcript arrived after the editor had loaded and appended when it arrived
  first, with nothing on screen to say which of the two had happened. Dictating
  with the caret placed is unchanged — the text still lands at the caret.

### Internal

- StrictMode coverage of the lazy editor's append queue. The test asserts the
  sequence in which the handle is attached rather than the resulting HTML,
  because the HTML is the same whether the queue replays once or twice — the
  double invoke is visible only in the order.
- The `ChangePanelMemo` docblock no longer describes a bailout the memo does not
  currently achieve: the parent builds its handler props unmemoized, so a fresh
  identity arrives on every render (§170).
- The chat pointer block's boundedness is pinned as a composition test (§175), and
  cap-then-flatten is pinned at `threadTitle` (§176), so neither can flip back
  without a test going red.
- Nine redundant explicit Testing Library wait budgets were removed in favour of
  the one global setting they duplicated (§193).

## [0.250.0] - 2026-08-20 "McAuley"

### Changed

- **The rich-text editor is loaded on demand.** Tiptap + ProseMirror is ~428 kB —
  the single largest piece of the client — and it was fetched and parsed on every
  page load whether or not a rich-text surface was ever opened. All nine consumers
  now import it through one `next/dynamic` boundary (`src/app/rich-text-editor-lazy.tsx`),
  which also replaces two hand-rolled copies of the same wrapper. A short placeholder
  holds the space while the chunk arrives.

  Measured from the build's own manifests, before and after:

  | | before | after |
  |---|---|---|
  | eager chunks carrying `prosemirror-view` | 1 | **0** |
  | eager total | 2334.7 kB | **1915.4 kB** |
  | eager chunks | 19 | **21** |
  | `react-loadable` entries able to reach the chunk | — | **1 of 27** |

  Exactly one chunk on disk carries the editor — 428.48 kB of it — and it is not in
  the eager set, which is what separates a real eviction from bytes merely re-homing
  into another eager chunk. The table delta is smaller than that chunk because this
  same release adds strings to the eager dictionary, so it understates the eviction
  rather than overstating it.

  The `before` column is measured at this branch's base and predates the ninth
  consumer, which arrived on main mid-branch as a further STATIC importer. That can
  only have kept the editor in the eager graph, never shrunk it, so the real delta is
  at least this large. Read the table as a direction; every number in it moves on any
  content change.

  Two of them were nearly left static, on the reasoning that both sit behind
  `dynamic()` panels and so cannot affect the entry graph. That was true of the
  entry graph and false of the page load: the RAID tabpanel is mounted
  unconditionally, and React.lazy fires its loader on render rather than on
  visibility, so its chunk — and the editor with it — was still fetched on the
  initial dashboard render. Converting them is what takes the bytes off the page
  load rather than merely off the render-blocking entry chunk.

  Closes open-followups §129, which had asked for a measurement before a decision.

### Fixed

- **Dictating into a note no longer discards the transcript when it arrives before
  the editor.** The mic is a sibling of the editor, not a child, so it is operable
  while the editor is still mounting; the append was made through an optional call
  that silently swallowed it. Text is now buffered and inserted as soon as the
  editor is ready. The window was always non-zero — the editor defers construction
  to mount — and loading it over the network widened it.

### Internal

- `RichTextEditorHandle.appendText` returns whether the text landed. Holding a
  handle does not mean the handle is usable: the imperative handle is recreated
  when the editor instance changes, so a callback ref is attached once with a
  dead handle before the live one. The return value is the only thing that
  distinguishes them.
- A dictated line still waiting on the editor chunk is now reported if the chunk
  never arrives. The buffer is deliberately unbounded: a cap could only be
  enforced by discarding a transcript, which is the loss the buffer exists to
  prevent, so a wait past a threshold records one warning in the diagnostic log
  instead of quietly growing. Cancelling the edit discards the buffer and reports
  nothing — that is the user's own decision, not a failure.
- A failed insert no longer discards the lines behind it. The buffered text is
  handed to the editor as a batch, and an error partway through dropped the
  untried remainder outright; it is now kept. An insert that fails still surfaces
  as an error rather than being swallowed, so this is about not compounding the
  failure with silent data loss, not about recovering from it.
- The accessibility gate's rich-text-toolbar scan now waits for the toolbar. Its
  previous settle probe watched a DOM subtree the notes window does not render
  into, so with the editor arriving over the network the scan could have run
  against the placeholder and reported green over an empty surface.
- Corrected two claims in source comments that this change inverted: `next/dynamic`
  does forward `ref` at the installed React/Next versions, and the `typeof document`
  guard in `csp-nonce.ts` is now defensive rather than load-bearing. The guard stays.

## [0.249.0] - 2026-08-19 "Modesitt"

### Added

- **Hand editing for generated documents.** An "Edit blocks" toggle turns the
  document preview into one editable row per block: paragraphs with the usual
  rich-text toolbar, headings, bullet and numbered lists, and tables with add
  and remove controls for rows and columns. A field commits when it loses
  focus, and structural changes commit immediately.
- **Every hand edit is versioned like an authored one.** Block edits go through
  the same mutation path as the assistant's writes, so they mint a version with
  a before-image and can be restored. Edits made in one sitting coalesce onto a
  single before-image rather than burning a history slot each.
- **A narrow pane collapses to the selected block**, with that block's
  formatting toolbar docked once above the list instead of one toolbar per
  paragraph. The pane is measured, not the viewport, so a wide window with a
  narrow documents pane behaves correctly.
- **An empty document explains itself** and offers a control that adds a first
  paragraph, instead of rendering nothing.

### Fixed

- **A hand edit can no longer overwrite a write that arrived while you were
  typing.** If the assistant, a version restore, or a second tab wrote to the
  block first, the edit is abandoned instead of applied on top, and the block
  says why rather than refusing silently. The guard holds on blur as well as on
  unmount, and the engine carries a second check for the path the component
  cannot see.
- **A block edit now stores exactly what the next load produces.** The commit
  runs the loader's own normalisation rather than merely validating, so a
  stored block and a loaded one no longer disagree — previously an over-long
  paragraph came back with its formatting flattened, and an added empty list
  item burned a version slot for content the next load discarded.
- **A draft the storage caps cannot hold is no longer stranded on screen.**
  Adding a column past the table's limit produced a control that could never be
  saved and silently swallowed everything typed into it; such a draft is now
  cleared from storage instead of kept.
- **Leaving edit mode or switching document no longer loses a pending edit.**
  An unblurred change is flushed on unmount, and each row is keyed to its
  document so a switch cannot write one document's text into another.
- **The version popover reported the wrong codename.** It read "Butcher" while
  the shipped release was 0.248.0 "Bujold"; the milestone constant had not been
  updated with the version.

### Notes

- The documents surface is not covered by the accessibility gate, which scans
  neither this panel's edit mode nor its block controls. Its accessible names
  and keyboard behaviour are held by unit tests only — see
  `docs/open-followups.md` §184.
- Known and recorded rather than fixed: the refusal notice persists until the
  next commit attempt (§188), a block refusal announces via a live region that
  is inserted with its text rather than mounted empty (§190), and a paragraph
  over the storage cap is still flattened without warning (§185).

## [0.248.0] - 2026-08-19 "Bujold"

### Fixed

- **Help said the activity log lives only in your browser and is never saved with the project.** The
  opposite has been true since 0.239.0: the log belongs to the project, is written on every storage
  backend, and travels with the project to whoever opens it. It is still deliberately kept out of every
  export, because an entry's diff carries the old and new values — that part was right, and is now
  stated as the reason rather than as a consequence of being browser-local. The Help text also now
  covers change and document entries, and the actor recorded on each one.
- **Help did not mention saved chat threads or the assistant's recall tools.** The AI section now
  describes the thread sidebar on a Turso project, the two tools that search this project's earlier
  chats and its activity history, the seven-day recap, and the three switches that turn each of them
  off. Both the English and German texts were corrected.

### Documentation

- **The reference the assistant reads about each view was 31 releases behind.** It described no
  Documents view and no Insights view at all — and could not have, because the generator's list of
  valid view ids had never gained `insights`, `documents` or `help`, so a section for one would have
  thrown rather than shipped. Both views are now documented, the id list matches `AppView`, and it
  carries a note saying what happens when the two drift.
- **Twelve measured claims across the five codemaps were corrected**, among them: the activity log
  listed as a per-device browser store; the runtime dependency count given as nine when it is fifteen;
  the AI tool count as 35 when it is 45; undo as "~10-step" when `UNDO_CAP` is 25; the axe gate as
  "16 views × 5 combos = 85 checks"; the `Workspace` optional-field list missing three fields that had
  been added since; and the view list missing `documents`. Where a number rots on every release the
  number is now replaced by the command that measures it.
- **The runbook said credentials live in `localStorage`.** They are sealed in their own IndexedDB
  database under a non-extractable device key; what is in `localStorage` unencrypted is the
  identifying half (site URLs, emails, tenant). It also now names all twelve proxy routes rather than
  two, including the two with unusual guard postures.
- **`CONTRIBUTING.md`'s export rule predated the rich-export work.** A rich column is a `RichCell`, not
  a flattened string: Word, HTML and PDF render real headings, lists and alignment, while XLSX and
  PowerPoint read the flattened text. The note-log rule now says that the three registers close the
  same defect by three different mechanisms, which is the part that has caused repeat bugs.
- **`docs/DESIGN-TOKENS.md` described two colour styles the app no longer has**, and did not say that
  the default scheme (Beacon) and the pre-boot CSS fallback (Harbor light) are deliberately different
  palettes.
- **`AGENTS.md` gave back a third of the context it costs every session.** Rich text and the activity
  log moved to `docs/AGENTS/`, and the file now records that the same split regressed by 111% in the
  fifteen days after it was made, with the commands to measure it — because no gate watches doc size.

## [0.247.0] - 2026-08-19 "Butcher"

### Fixed

- **Undoing a bulk edit could destroy notes written on a task, RAID item or change since the edit
  was applied.** Undo restored a snapshot of the whole row taken at the moment the bulk edit ran,
  so a note added afterwards — through the notes window, which writes straight to the live row —
  was wiped out along with the edit. The note came back only if you immediately redid the bulk
  edit, which also brought the edit itself back. Undo now leaves any note log added since alone.
- **Undoing a bulk edit could make a task or milestone forget which Outlook event it was synced
  to.** The background calendar sync stamps the linked event onto the row after a sync, but undo
  reverted that stamp to empty even though the event still existed in Outlook — so the next sync
  created a second, duplicate meeting for the same item instead of recognising the one already
  there. Undo now leaves the calendar link alone too.
- **A bulk edit that changed nothing still marked every selected row as modified.** Applying a
  bulk edit whose values the selected rows already held stamped each one as edited, reported
  "N tasks updated" and left the project needing a save — while offering no undo entry, because
  there was nothing to revert. Such an apply now leaves the rows untouched and says so.

## [0.246.0] - 2026-08-18 "Bodard"

### Added

- **Chat history recall.** The assistant can search this project's earlier chat
  threads with a `search_chats` tool, and an ambient pointer in the prompt tells
  it those threads exist so it knows there is something to search. Turso-backed
  projects only.
- **A kill switch, default on.** Turning chat search off removes the tool from
  the request entirely rather than discouraging its use, and the same predicate
  is enforced at the executor — so advertisement and enforcement cannot drift
  apart.

### Changed

- Search results are size-bounded per message, and any excerpt that was
  shortened carries a `clipped` flag, so the assistant can never quote a
  fragment as though it were the whole message.
- Thread titles are capped where they are produced rather than at one place
  that renders them, so every payload carrying a title is bounded — including
  the one `get_app_state` returns.

### Fixed

- A failed thread load reported as a successful empty search. The assistant
  could tell you a topic had never been discussed while a failure banner was on
  screen; it now says it cannot look. A failed *save* no longer suppresses
  search, because the threads are still readable.
- The inline-edit prompt announced earlier conversations while withholding the
  tool needed to open them.

## [0.245.0] - 2026-08-18 "Buckell"

### Added

- **A change's status can be set straight from the changes table.** The status column is now an
  editable dropdown on each row, the way Open Points already worked, so moving a change to
  Approved or Rejected no longer means opening the editor. It routes through the same helper the
  editor uses, so the decision date is set and cleared exactly as it is from inside the change.
- **The changes register has a dated note log.** The running note log that tasks and RAID items
  already had is now on changes too: a note badge on each row showing how many notes it carries,
  and a Notes button in the change editor. Notes are stamped with the date and the author, can be
  edited and deleted by whoever wrote them, and are saved with the project on every storage
  backend — JSON, CSV, Markdown, both Turso layouts and the in-browser database.
- **The AI Assistant's thread sidebar can be resized.** Drag its edge to the width you want. The
  width is remembered on this device, and a button restores the default.

### Changed

- **Send inquiry is a visible button on an Open Points row** instead of being hidden in the row's
  overflow menu, matching how RAID already presented it. It is an icon button, because the actions
  column is a fixed width that a text label does not fit in at any translation.
- **The Time bookings page now explains itself when the Timelog integration is switched off.**
  Rather than showing an empty table, it says the integration is not configured and offers a
  Configure Timelog button that takes you to the setting. If bookings were fetched before the
  integration was turned off, the control to clear them is still reachable from that screen.
- `task-manager.tsx`, `workspace-section.tsx` and `workspace.ts` were brought back under the
  file-size ratchet — the first two past their baselines and the third over the 800-line cap —
  rather than re-baselined, since a ratchet updated to make itself pass measures nothing. No
  behaviour and no comment content changed: the reduction removes one duplicated explanation whose
  full version lives on the helper it calls, and collapses some import lists and short assignments
  onto single lines in the form their immediate neighbours already use.

### Fixed

- **Linking a person or a project in Timelog had no effect on hours that were already fetched.**
  Which resource and which budget bucket an hour belongs to is worked out at the moment the
  bookings are fetched and then cached, so a link created afterwards changed nothing until the
  next fetch — and nothing said so. The Timelog page listed the new link as healthy while the
  cached hours stayed unattributed, which read as the link being broken. There is now a Refresh &
  re-apply action that re-fetches and re-attributes in one step, and the Budget page shows a
  notice when fetched hours are sitting unapplied, could not be attributed to anyone, or landed on
  a bucket that has no matching role line to receive them.
- **Setting a change's status in bulk did not record a decision date.** Approving or rejecting
  several changes at once left them without the date, and moving them back to a pending status
  left a stale one behind, while doing the same thing to a single change from the editor got it
  right. Changes decided in bulk were then left out of the calendar write-back, which only sends
  changes carrying a decision date. The same gap applied to changes the assistant decided for you;
  a status the assistant does not recognise now leaves the change alone instead of quietly moving
  it back to Proposed.
- **A Timelog fetch that only partly succeeded could reduce hours that were already booked.**
  When several Timelog projects feed one budget bucket and one of them fails to fetch, only the
  hours that arrived are stored — and applying those to the budget overwrites the missing
  project's hours with a smaller number, because applying owns the whole period it touches.
  Fetched bookings are now marked as incomplete whenever a project was lost, and applying them to
  the budget is blocked, with a notice saying why. The mark survives a page reload and is cleared
  by a clean fetch or by clearing the fetched bookings. Refresh & re-apply likewise stops after
  reporting the failure instead of offering to apply an incomplete result, and it no longer opens
  a confirmation asking you to approve nothing when there is nothing new to apply.

## [0.244.0] - 2026-08-17 "Waldrop"

### Added

- **Every activity entry now records who made the change.** An entry carries an actor — you, the
  assistant, or an integration such as Jira or the calendar sync — so the history says not just what
  happened but who did it. The Activity view shows the actor in its own column and can be filtered by
  it, and `search_history` returns the actor with each result, so the assistant can tell its own past
  edits apart from yours.
- **The assistant's own edits are recorded at last.** Its entity writers previously logged *nothing*,
  so every change it made to a task, milestone, RAID item, change or resource was invisible to the
  audit trail. They now write the same entry kinds a manual edit does, marked as the assistant's.
- **The assistant knows what has been going on.** A one-sentence recap of the last seven days of
  activity, counted by actor, is included with each question you ask, so it does not have to be told
  what changed recently. The recap is assembled fresh for every turn and deliberately kept out of the
  cached part of the prompt.
- **Two switches in Settings.** History search and the activity recap can each be turned off; both
  are on unless you turn them off. With history search off the tool is removed entirely rather than
  merely discouraged, and nothing in the prompt offers it.
- **A `bulk.delete` entry kind**, so an irreversible mass delete is no longer recorded as a bulk edit.

### Notes

- Entries written before this release carry **no** actor, and absence is deliberately not read as
  "you" — their author is genuinely unknown and is shown as unattributed rather than guessed at.
- The completion trend counts task creations and deletions, so tasks the assistant creates now move
  that trend. This is intended, but it is a change to an existing derived metric.

### Changed

- `chat-tool-summaries.ts` and `chat-task-patch.ts` were split out of the chat dispatcher to stay
  under the file-size ratchet, the timezone a date is resolved in is now a distinct type so a date
  and a timezone cannot be passed in each other's place, and the recap's date formatting is built
  once instead of per entry — an activity scan of 500 entries went from roughly 160 ms to 2 ms.

## [0.243.0] - 2026-08-17 "Aaronovitch"

### Added

- **Headings, list structure and paragraph alignment now survive an export to Word, HTML and PDF.**
  The seven formatted description fields — a task's description, a RAID item's description and
  mitigation, a change's description, impact assessment and resolution notes, and a milestone's
  description — could already hold headings, numbered and bulleted lists, checklists and centred or
  justified text, but every export flattened all of it into one undifferentiated block. A numbered
  impact assessment now arrives in Word as a numbered list; a nested list keeps its indentation and
  its own numbering; a heading is a real heading rather than a bold-looking line; a checklist keeps
  its ticked and unticked boxes; and a centred or justified paragraph stays centred or justified.
  The printable HTML and the PDF made from it carry the same structure.

### Fixed

- **List structure was being lost for every description anyone had actually typed.** Text written in
  a description editor is stored with each list item wrapping its text in a paragraph, and the
  exporter's reader did not recognise that shape — so list numbering and nesting were inert for
  every real value, not merely for hand-written markup. The reader now sees through that wrapper.
- **A list item that ran to more than one line broke out of the list.** Pressing Shift+Enter inside
  a bullet, or writing a second paragraph within one item, put the continuation on an unindented
  line of its own with no bullet — sitting between two bulleted lines in the exported document. A
  wrapped item now keeps one bullet and one indent however many lines it runs to.
- **An item whose first line was a heading made the numbering run one low.** In a numbered list, an
  item starting with a heading was not counted, so every item after it was numbered one too few —
  the second item read "1.". Such an item is now counted. Note that an item whose *only* content is
  a heading or a sub-list still shows no number of its own, because it prints no line of its own to
  put a number on; the items after it are numbered correctly.
- **A bullet could lose its own bullet when the first thing in it was a line break.** Pressing
  Shift+Enter as the very first keystroke in a list item — or starting an item with a horizontal
  rule or a heading — left that item's text unmarked while the item still used up its number, so a
  numbered list began at "2." with an unnumbered line above it. Such an item now carries its marker
  on the first line it prints — where it goes on to print a line of its own. The exception is the
  one noted in the bullet above: an item whose *only* content is a heading or a sub-list prints no
  line of its own to mark, so it still shows no number.
- **Half of a centred bullet came out left-aligned.** Where a line break split a centred or
  justified paragraph, only the text before the break kept the alignment. Both halves belong to one
  paragraph and now stay aligned together. This affected ordinary paragraphs, quotes, headings and
  preformatted blocks as well as list items.
- **Two runs of Word formatting were written in an order the OOXML schema does not allow.** Word
  itself is tolerant and rendered them correctly, but stricter tools built on the Open XML SDK
  report such a document as schema-invalid. Long-standing; found while reviewing this release.

### Notes

- Excel (`.xlsx`) and PowerPoint (`.pptx`) exports deliberately continue to read the plain text of
  these fields and are byte-for-byte unchanged.
- CSV and Markdown project files are unaffected. They are the app's own storage format and carry a
  description exactly as stored, markup included, so that exporting and re-importing a project
  round-trips without loss.

## [0.242.0] - 2026-08-16 "Ashby"

### Fixed

- **A line break inside a CSV or Markdown cell no longer corrupts the rest of the import.** Project
  files are split into sections by marker lines, and that split used to run over raw physical lines
  without regard for quoting. A multi-line description or note therefore put its continuation on its
  own line, and if that line happened to start with a section marker the importer switched sections
  mid-row and discarded every remaining row of the section it was reading — silently, with no error
  and nothing in the log. Section splitting is now quote-aware.
- **A file that ends mid-quote is reported instead of quietly losing rows.** An unbalanced quote is
  proof the file is malformed, since the exporter doubles every quote it writes. Import falls back to
  the old physical split for such a file — which cannot lose anything the old behaviour did not
  already lose — and now says so.
- **Import warnings actually reach you.** Dropped-row and unbalanced-quote warnings were raised on
  four of the five load paths but never seen: they were composed correctly and then immediately
  overwritten by each path's own "project loaded" confirmation, because the toast surface shows one
  message at a time. The warning now survives, and both losses are reported together when a file has
  both.

### Notes

- One known gap is recorded rather than closed: opening a file through Settings → Storage applies its
  tasks and RAID without reporting an import loss, because that path deliberately does not touch the
  document-truncation flag and the two signals currently share one channel. See §152 in
  `docs/open-followups.md`.

## [0.241.0] - 2026-08-16 "Tuttle"

### Added

- **The assistant can now search the project's activity history.** Ask when a milestone moved, who
  picked up a task, or what changed last week, and it searches what was actually recorded rather than
  inferring from the current state. Searches run in the project's timezone, so a question about
  "yesterday" uses your day boundaries and not UTC's.
- **The assistant is told which of its past recommendations worked.** Recommendations that were
  followed and later measured are summarised for it, so it can favour advice that has already proved
  out on this project instead of repeating advice that did not.

### Changed

- **The assistant is explicit about the limits of what it can see.** The activity log keeps the most
  recent 500 entries, and it covers changes made through the app's own screens — so it will say that
  older activity has aged out rather than reporting it as nothing having happened, and it does not
  claim to cover what it cannot see.

### Fixed

- **Two tests could fail for reasons unrelated to the code they check.** One property test's guard sat
  inside its own random variance and could fail roughly once in five thousand runs; another re-read
  every source file three times over, tripling its cost under a loaded test run. Neither affected the
  application — both are internal checks — but a test that fails at random erodes trust in the ones
  that fail for real.

## [0.240.0] - 2026-08-16 "Elliott"

### Added

- **The dashboard can now be arranged to suit you.** Every tile carries a drag handle: pick one up and
  drop it anywhere on the board to reorder it. Each tile can also be resized independently in width and
  height, so the things you check first can be given the room they deserve and the rest can be shrunk
  down. Tiles you never look at can be hidden outright; they collect in a shelf below the board and can
  be brought back at any time. One button returns everything to the default arrangement. Each project
  remembers its own layout, so a delivery project and a discovery project can look quite different.

### Changed

- **The dashboard board is now a grid rather than a free-flowing column layout.** Tiles line up on a
  shared four-column rhythm and fill gaps automatically, so resizing one tile no longer leaves an
  awkward hole beside it. The board still collapses sensibly on narrower screens and in print.

### Fixed

- **Drag-to-reorder did nothing at all in Firefox.** Reordering report sections, budget buckets and
  the two role lists worked in Chrome and Edge but silently failed in Firefox, which requires a drag to
  carry data before it will start one. All of these now work in every supported browser.
- **Reorder handles can now be operated from the keyboard.** They were previously mouse-only, which
  put the feature out of reach for keyboard and assistive-technology users.
- **Reorder handles in a list no longer share one name.** Every handle in a list of rows now announces
  which row it belongs to, so screen-reader users are no longer offered a column of identical controls.
- **Dashboard tiles no longer overlap each other when printed.** Fixed-height rows on screen were
  carried onto paper, where the content is not scrollable, so longer tiles spilled over their
  neighbours. Printed tiles are now sized to their content.
- **Switching projects no longer overwrites the incoming project's dashboard layout** with the one you
  were just looking at.
- **A layout change made immediately before leaving the dashboard is no longer lost.**
- **Hiding a tile while dragging it no longer leaves the board stuck** in a dragging state.
- **Moving or hiding a tile now returns keyboard focus** to a sensible place instead of dropping it to
  the top of the page.

## [0.239.0] - 2026-08-15 "Rusch"

### Added

- **AI Assistant conversations are now saved as threads.** On Turso projects the assistant gains a
  sidebar listing your past conversations: each one is kept with the project, can be renamed or
  deleted, and picking one restores it where you left off. Threads belong to the project, so a
  conversation started on one device is there on the next. File-mode projects are unchanged — the
  sidebar needs a database to store threads in, so it appears only when the project has one.
- **You can open an existing Turso project directly, without setting up storage first.** A
  Load-from-Turso button now sits both on the pre-project empty state and in the Projects view, so
  connecting to a project someone else created no longer means walking through storage settings to
  get there.

### Changed

- **The activity log is now part of the project, not of the browser it was recorded in.** It used to
  live in one device-local browser store shared by every project you opened on that device. It is now
  ordinary project data: it travels with the project across devices and across every storage backend
  (JSON file, CSV, Markdown, IndexedDB, and both Turso layouts), it survives an app reset or a change
  of device, and entries recorded on two devices are reconciled into a single stream when the project
  is loaded.
- **The log is stored but never exported.** It is written on all six storage paths and is deliberately
  absent from every export and from generated documents — an entry can record the old and new values
  of up to twelve fields per update, which is internal audit detail rather than something to hand to a
  client. There is no export toggle for it, by design.
- **An unfamiliar activity type is now shown generically instead of breaking the view.** If a project
  is opened in an older build than the one that wrote it, activity kinds that build does not know are
  displayed as "Unrecognized activity (<kind>)" and are preserved on save, so an older client can no
  longer drop them from the shared project.

### Removed

- **Activity history recorded before this version is not carried forward.** The old store was a single
  global stream with no project attribution, so on a device that had opened more than one project every
  entry would have been assigned to whichever project happened to be open at upgrade time. Importing it
  would have produced a plausible-looking but wrong audit trail, so it is discarded instead; the old
  browser key is removed on first start after the upgrade. Logging begins again immediately, per
  project. Nothing else is affected — tasks, RAID, and every other register are untouched.

### Fixed

- **The Ask Claude button no longer appears when AI is switched off.** It used to render regardless of
  whether AI was enabled or configured, so it could open a chat that had no way to answer. It now
  follows the same rule as the AI Assistant button beside it and stays hidden until AI is available.
- **The export menu in the Projects view now closes when you click away or press Escape.** It
  previously stayed open until the button was clicked a second time.
- **The portfolio-switch confirmation no longer offers to "switch" when nothing is loaded.** With no
  project open there is nothing to switch away from, and the button is now labelled for what it
  actually does.

## [0.238.0] - 2026-08-13 "Attanasio"

### Added

- **Task lists and text alignment in every rich-text field.** Task, RAID, change and milestone
  descriptions, and the note log, now support checklists (a new Task list toolbar button) and
  left/center/right/justify alignment, alongside the existing marks, headings and lists. Checked
  items and alignment carry through to the printed/exported HTML and PDF. A plain-text export
  (search, AI digests, downloads) shows a checked item as "[x]" and an open one as "[ ]" rather than
  dropping the state. DOCX and PPTX exports do not yet carry heading-level list numbering, task-item
  state or alignment for these fields — tracked as an open item.

### Notes

- Internal: the rich-text storage boundary now admits exactly four `data-*` attributes
  (`data-align`, `data-type`, `data-checked`, `data-asset-id`) under a value allow-list enforced by a
  DOMPurify hook, closing a pre-existing gap where one of the two sanitizers admitted any `data-*`
  attribute regardless of value.

## [0.237.0] - 2026-08-13 "Roberson"

### Fixed

- **An existing project stored in a Turso database can now be loaded from the pre-project setup
  screen.** Previously, after a local-storage wipe or on a new device, entering Turso credentials
  there offered only "Create a new project" (which mints a brand-new, empty project) or "Load from
  file" — there was no way to reach a project that already exists in the configured database. The
  storage-mode switch that surfaces real Turso projects is now shown on both pre-project entry points
  (the "Configure database" dialog and the guided setup wizard); Settings keeps it hidden while a
  project is already open, since switching there does not migrate that project. A hint next to the
  switch now names the load action directly once Turso is configured.

## [0.236.0] - 2026-08-12 "Sheldon"

### Changed

- **The formatting toolbar is now a single tab stop.** Reaching the text of a description used to
  mean pressing Tab past fifteen formatting buttons, and a change record with three rich-text fields
  put dozens of them between you and the Save button. The toolbar is now one stop: Tab moves past the
  whole row, and Left/Right arrows — plus Home and End — move between the buttons once you are inside
  it. Focusing a button no longer applies it; you still press Enter or Space. Screen readers now
  announce the row as a toolbar, which they deliberately were not told before, because the arrow-key
  navigation that announcement promises did not exist until now.

## [0.235.0] - 2026-08-12 "Lackey"

### Changed

- **Beacon is now the app's default color theme.** A fresh install now opens in Beacon — a light-only
  palette — instead of Harbor. Existing projects keep their data untouched, but a device that has
  never explicitly picked a theme in Settings → Appearance will also repaint to Beacon on its next
  load — the same fallback that has always applied to a fresh install — including losing dark mode,
  since Beacon has no dark variant yet. Pick Harbor once in Settings → Appearance → Color scheme to
  keep it. Beacon joins Harbor, Meridian and Umber as a built-in theme, selectable from the theme
  gallery like the others.
- **The rich-text edit modals open bigger.** The Task, RAID, Change and Milestone edit modals now open
  at 1280×960 by default (up from smaller sizes) to give their rich-text toolbars more room. Modals you
  have manually resized keep your own size, as before.
- **Kanban status columns now fill the screen.** Board and swimlane status columns flex to use the
  available width (down to a 256px floor, up to a 400px ceiling) instead of sitting at a fixed 256px,
  so a wide window no longer leaves dead space beside a handful of columns.

### Fixed

- **The AI Assistant top-bar button now correctly hides when AI is disabled** — either the AI master
  switch is off or no API key is configured. Previously it stayed visible and clickable, unlike every
  other AI-gated control in the app.

### Notes

- Internal: the rich-text sink argument (`isHtmlStart`) is now pinned to branded constants at its
  highest-risk call sites (`narrative-html.ts`, the six entity fields in `sanitize-records.ts`, and
  `doc-render-html.ts`) instead of hand-written string literals, closing a class of copy-paste risk
  there — other call sites still pass raw string literals by design; the floating notes-window
  rich-text toolbar is now included in the accessibility scan matrix; and
  `NoteLogPanel`'s `labelSuffix` prop is now required (with an explicit `null` for "no suffix") so a
  future third mount site can't silently collide two identically-labelled toolbars.

## [0.234.0] - 2026-08-12 "Anders"

### Changed

- **The rich-text toolbar's buttons are smaller and borderless**, matching the compact look of the
  tiptap "Simple" editor template. A pressed or open control now shows a small dot under its icon
  instead of a checkmark — the shared bordered `ToggleButton` used elsewhere in the app (Gantt's View
  menu, Settings rows) is unchanged.

### Fixed

- The heading-menu button's `aria-controls` now points at the menu it actually opens, instead of
  going unwired to nothing a screen reader could find.

## [0.233.0] - 2026-08-11 "Reed"

### Changed

- **The rich-text toolbar is icon-only now**, grouped into six dividered clusters, matching the
  compact look used across the rest of the app. Hovering a control still shows what it does, and
  every control keeps its own accessible label.
- **The heading picker is a small menu instead of a dropdown list** — click the "Text style" button
  to choose Paragraph or Heading 1-4; the level you're already in is marked, and picking it is a
  no-op rather than demoting the block.

## [0.232.0] - 2026-08-11 "Merril"

### Changed

- **One rich-text editor, everywhere.** Task descriptions, RAID descriptions and mitigations, change
  descriptions, impact and resolution notes, milestone descriptions, the note log, comm templates and
  the dashboard narrative all shared an editor that behaved differently in each place — two different
  toolbars, two different sanitizers and two different ideas of which formatting was allowed. They are
  now one editor with one toolbar and one allow-list: headings 1-4, bold, italic, underline,
  strikethrough, highlight, superscript, subscript, inline code, code blocks, quotes, bullet and
  numbered lists, horizontal rules and links.
- **Formatting is no longer discarded on save.** The narrower of the two sanitizers deleted unlisted
  elements *together with their text*, so a quote or a heading pasted into a risk could lose its words
  rather than merely its styling. The single sanitizer unwraps instead: an element it does not allow
  gives up its tag and keeps what it said. Losing formatting is acceptable; losing words is not.
- **Markdown shortcuts work while typing again** — `# ` for a heading, `> ` for a quote, ` ``` ` for a
  code block, `- ` for a list, `--- ` for a rule.

### Fixed

- **The toolbar told you the wrong thing about the text your cursor was in.** Its buttons read the
  editor's state once when the row was drawn and never again, so moving the caret into bold text left
  "Bold" reading as off, and a screen reader announced it that way.
- **Picking the heading level you could already see demoted the block.** With the cursor in a Heading 2
  the control displayed "Heading 2"; choosing it toggled the heading off and turned the section into a
  paragraph. Choosing the level shown is now a no-op, as it should be.
- **Heading levels 2-4 could not be reached from the keyboard.** A closed dropdown fires a change on
  every arrow keypress, and the editor pulled focus away on the first one, so the selection could never
  travel past Heading 1.
- **Several editors in one form no longer collide for screen-reader users.** The change modal carries
  three rich-text fields, which meant three buttons called "Bold" and three dropdowns called "Text
  style" with nothing to tell them apart. Each toolbar is now a labelled group naming its field.
- **A note added while an editor was open is no longer destroyed by saving it.** Both the task and RAID
  editors could write a stale copy of the note log back over the live one.

## [0.231.0] - 2026-08-11 "Sargent"

### Added

- **A document can name the parts of the project it is about.** The Documents view gains a "Linked
  items" field: attach tasks, milestones, risks and changes to the open document. Those entities
  then carry a badge reading how many documents reference them — on the Open Points table and
  Kanban cards, and on the RAID, changes and milestones registers — and clicking it opens the
  Documents list filtered to that entity, with a banner naming what it is filtered to.
- **A deleted entity does not lose the link.** The reference keeps the name the entity had when it
  was attached and is marked as no longer existing, rather than being pruned. Pruning would make a
  delete followed by an undo lossy: the undo restores the entity but could not restore the links.
  The stored name is only ever shown once the entity is gone — while it exists, the live name wins,
  so a rename cannot leave a stale label behind.

### Changed

- Duplicating a document now carries its links to the copy — a copy is about the same things as its
  source.
- Attaching or removing a link does not change a document's "updated" timestamp and records no
  version. A reference is not content: the timestamp is a visible, sortable column, so moving it
  would report an edit to the document that never happened.

### Notes

- Attaching is done from the Documents view only. The reverse direction — attaching a document from
  inside a task, risk or change editor — is designed but deliberately not built yet, so that one
  surface ships complete rather than two ships thin; see `docs/open-followups.md` §139.
- A read-only popout mirror shows no linked-items field and no link chips.

## [0.230.0] - 2026-08-10 "Yoachim"

### Fixed

- **Collapsed sidebar sub-menus are reachable again.** The rail wraps its nav in `overflow-y-auto`,
  which per CSS spec makes the other axis `auto` too — so at 64px wide it is a horizontal scroll box.
  The flyout was `absolute left-full`, laid out entirely outside it, and z-index cannot escape
  overflow; focus-on-open then scrolled the box sideways, dragging the icon rail off screen and
  shearing every label. A Playwright probe measured the open panel at x = −56. It now renders through
  `PopoverPanel`, portaled to `document.body` and positioned `fixed`.
- **Tab out of that flyout returns to its trigger** instead of resuming at the end of the document and
  walking out of the app into browser chrome (WCAG 2.4.3).
- **Budget person rows line up with their role.** The hours for people assigned to a role sat against
  the far edge of a much wider period column rather than under the role's own figures. Alignment is
  now arithmetic from one exported constant, counted in Tailwind spacing units so it holds at any root
  font size.
- **Reports can be reordered to an off-screen position.** Browsers auto-scroll during a native drag,
  but only for the document scroller, and neither main layout has one — so the drop target simply
  could not be reached. Adds a rAF-driven autoscroll with the hot zone clamped to a third of the
  container height, so the two edge zones cannot overlap on a short list.
- **Each reports drag handle now names its own report** for screen readers; every handle previously
  shared one label (WCAG 2.4.6).
- **The drop indicator can no longer render invisible.** It pitted the `border-color` shorthand
  against `border-top-color` at identical specificity, leaving the winner to stylesheet emit order. It
  also moves to `--ui-green-strong`, since a 2px object carrying state owes WCAG 1.4.11's 3:1 and the
  raw green fails that in all three light schemes.

## [0.229.0] - 2026-08-10 "Marillier"

### Fixed

- **Formatted text reaching documents and exports as raw tags.** A description containing
  bold, a link or a list arrived in Word, PowerPoint, PDF and the on-screen preview as its
  literal markup — `&lt;strong&gt;` instead of bold — whenever the formatting did not begin
  at the very first character. The check that decides "is this stored value already
  formatted text?" was asking whether a value *starts* with a tag, which is the right
  question when the answer is about to be written to disk and the wrong one at a rendering
  boundary, where nothing is stored and every tag's text is kept either way.
- **Multi-line plain descriptions fusing into one paragraph** in DOCX, PPTX, HTML and PDF.
- **Assistant-written document text losing its headings and layout.** Text the assistant
  wrote into a document was cleaned against the narrow note allow-list rather than the
  wider document one, which unwrapped headings, tables and rules — and deleted the two
  that carry no text of their own outright.
- **Template import silently dropping the words inside a heading.** A captured description
  containing `<h1>`, `<h2>` or `<u>` was recognised against the wrong list, stored as
  markup, and then had those words deleted — not merely unstyled — by the first save.

### Changed

- The "is this already formatted text?" check is no longer one hardcoded list shared by
  every caller. Each of the five destinations now derives its own test from the exact set
  of tags that destination keeps, so a check can never recognise less than its destination
  preserves. Existing projects are read the new way rather than converted; nothing on disk
  is rewritten.

## [0.228.0] - 2026-08-10 "Kessel"

### Added

- **Successor linking in the task editor.** The dependency editor previously let a task
  declare only its own predecessors. It now has a second group for successors — "these
  tasks depend on me" — which writes the link onto each target task. Staged links are
  checked before they are applied: a target that has been deleted, one already at the
  20-link cap, and any link that would close a dependency cycle are all refused, and the
  save reports how many were skipped. The cycle check sees the predecessors staged in the
  same save, not just the stored ones, so adding a predecessor and a successor together
  cannot sneak a cycle through.
- Both dependency groups now have a **searchable task picker** in place of the old
  add-row, matching on title or on `#id`.

### Changed

- **Linking several successors in one save is now a single undo step.** It previously
  pushed one undo entry and one toast per target, so a single Ctrl+Z unlinked one task
  and left the rest, and a large fan-out could push its own save's other entries off the
  25-entry undo stack. Undo still merges only the fields the save wrote, so it cannot
  revert an unrelated change someone else made to the same task meanwhile. One cost
  comes with it: a fan-out onto **several** targets now shows in undo history as
  "Edited 3 item(s)" rather than naming a task, because a single entry covering several
  rows has no one name to carry. Linking a single successor still reads `Edit task
  "…"`.

### Removed

- **The inline relations edit pencil on the Open Points table.** The dependencies cell is
  now read-only chips; editing relations happens in the task editor. The popover wrote
  through to the workspace immediately and had no draft to stage successor links in, so
  it could not express the new two-directional editing without silently committing half
  of it.

## [0.227.0] - 2026-08-09 "Bolander"

### Fixed

- **Rich-text editors render styled in a production build again.** The prod
  Content-Security-Policy refused the stylesheet `@tiptap/core` injects at runtime, so on
  every formatted field — task description, note log, RAID description and mitigation,
  change description, impact description and resolution notes, milestone description, the
  dashboard narrative, the meeting report body and the comm-template body —
  `white-space` computed `normal` instead of `break-spaces` and `position` computed
  `static` instead of `relative`. Consecutive spaces and newlines collapsed while typing,
  and the cursor lost its containing block. Only the released build was affected; a
  development build never was, because its CSP is the permissive branch — which is why
  this went unnoticed. The editor now receives the per-request nonce through Tiptap's own
  `injectNonce` option; the policy itself is unchanged.

### Added

- **`npm run e2e:smoke:prod`** and a matching **`prod-smoke` CI job** — the smoke run
  against a real production server. The existing smoke starts no server of its own, so it
  was only ever pointed at a development one, and a prod-only defect of this size was
  structurally invisible to the suite most likely to catch it.

## [0.226.0] - 2026-08-09 "Emshwiller"

Undo stopped being a one-step-at-a-time affair, every button that starts an AI
call can now stop it, and a budget bucket's role line opens to the people
behind it.

### Added

- **Multi-step undo history.** The caret beside Undo previewed a single entry;
  it now opens the whole stack as a list, newest first. Hovering or arrowing to
  an entry bands every entry back to it and the footer says how many will be
  reverted. Enter or a click reverts them all as one commit — one activity-log
  line and one toast. Putting them back works the same way in reverse: the Redo
  button takes one step at a time, and the redo history replays a run of them
  together.
- **A Stop affordance on the six AI trigger sites this release covers.** A
  shared `AiTriggerButton` flips the visible label and the accessible name to
  "Stop" while a call is in flight and routes the click to cancel it. The
  insight-recommendation call gained the `AbortController` it did not have.
  Six is the number of sites converted, not the number of AI calls the app can
  start: the background insight-recommendation runner still has no cancellation
  (open-followups §120), and the dashboard digest's "Generate now" and the
  steering meeting report's "Draft with AI" still only grey out while they run
  (open-followups §125).
- **Budget bucket people rows.** Each role line in a bucket expands to the
  people behind it with their booked and planned hours. Booked is read from the
  per-device Timelog cache, so it can disagree with the persisted per-role
  actuals shown on the role row above it, and the people figures are not
  expected to sum to that row — bookers whose role has no line stay in
  `unattributed`. Both gaps are filed as open-followups §122.
- **Insights and Timelog links are seeded for e2e**, so both panes are axe
  scanned with real rows for the first time rather than over an empty state.
  Two of the seeded insights deliberately share a type, which is what makes the
  Insights rows render the duplicate-control-name case the panel has always
  had; it is pinned by an e2e assertion and filed as open-followups §126,
  because no accessibility gate in this repo can detect it.

### Fixed

- **The settings rail no longer wraps into a tall stack on a narrow window**
  (open-followups §112, measured 116px → 36px at 760px and unchanged at
  1280px).
- **The undo footer read "Undo 1 actions"**, and a scroll-induced `mouseenter`
  silently overwrote the undo listbox's keyboard position.
- **The budget disclosure chip clipped role labels with no ellipsis**
  (open-followups §123).

## [0.225.0] - 2026-08-09 "Walton"

Word and PowerPoint exports keep the formatting you wrote. Until now every
document paragraph was flattened to plain text on its way into `.docx` and
`.pptx`, so bold, italic, strikethrough, highlight, inline code, superscript and
subscript all vanished, and quotes and code blocks arrived looking like ordinary
prose. Both renderers now read the same parsed representation, so they cannot
drift apart as more formatting is added.

Documents also got their own HTML allow-list rather than sharing one with
unrelated parts of the app, which is what lets them carry the wider set of
formatting without loosening anything else.

### Added

- Mark-aware `.docx` and `.pptx` paragraph runs, from one shared parse
  (`rich-text-runs.ts`) consumed by both renderers.
- `sanitizeDocumentHtml`, a documents-only allow-list adding `s`, `code`,
  `pre`, `blockquote`, `hr`, `mark`, `sub`, `sup` and `img`. Routed at all
  three boundaries: the render sink, the load path, and the AI write boundary.
- `Quote` and `CodeBlock` Word styles, and a bordered paragraph for `hr`.

### Fixed

- Ten OOXML style definitions emitted `w:rPr` and `w:pPr` children out of
  schema sequence, which is invalid per ECMA-376 and rejected by strict
  validators such as the Open XML SDK. Word itself renders them, so this was
  never visible in the app.
- The document-authoring model was still being told the narrow tag set, so the
  wider allow-list had nothing to carry.
- Several inaccurate claims in the developer documentation, including the
  duplication gate's metric, which had been described as per-format since
  before this release and compares one total instead.

### Known limitations

- A document paragraph whose stored value *begins* with one of the nine
  document-only tags is still escaped to literal text on read; the classifier
  that decides this predates the wider list and is split in a later slice.
- A legacy plain-text paragraph carrying newlines collapses to one line in all
  three renderers. The obvious fix shares a cause with the item above and was
  measured to destroy valid markup, so it waits for the same work.
- `<a href>` reaches `.docx` and `.pptx` as text without its target.

## [0.223.0] - 2026-08-08 "Okorafor"

Settings stopped being one long page, and the buttons that showed nothing on
hover now say what they do. Underneath, three text truncators stopped splitting
characters in half.

### Added

- **Operating guides, Views and Scheduled jobs are their own settings
  sections**, nested under AI Assistant in the rail rather than stacked inside
  one page. The rail shows a branch's children only while that branch is
  active, and a child stays visible with its siblings while it is open.
- **The view descriptions Claude reads are a plain list.** They were behind a
  disclosure that had to be opened one at a time; every view is now a card you
  can scan in order.
- **Hover labels on nineteen icon-only controls** that had an accessible name
  for screen readers but showed nothing to a mouse user.
- **Short explanations on thirteen more controls**, each saying what the
  control actually does — including when an action also navigates you to a
  different view, which is the part that was never obvious.
- **Property-based coverage for five pure engines** — the CSV/Markdown
  round-trip, id minting, rich-text projection, the Gantt date math and the
  entity sanitizers.

### Changed

- **"This project" is now "Overrides"** in the settings rail. It named the
  scope; it now names the thing.
- **Twenty-three hand-built buttons now use the shared primitives**, so size,
  spacing, focus ring and disabled state match the rest of the app instead of
  each site's own recipe.

### Fixed

- **Text caps no longer split a character in half.** Three truncators cut on
  UTF-16 code units, so a cap landing inside an emoji or a rarer CJK character
  kept half of it. That half is not a character: it was replaced by a
  replacement glyph on the CSV and Markdown backends while surviving intact on
  JSON and IndexedDB, so the same project read correctly or incorrectly
  depending only on where it was stored. All three now drop the character
  whole, and a negative cap can no longer return the text nearly unclipped.
- **Five findings from a cold review of that fix**, including one truncator
  whose cap was never exercised by any test and a parity claim that was false
  below zero.
- **dompurify, nanoid and js-yaml** moved past published advisories.

## [0.222.0] - 2026-08-07 "Charnas"

A project holding more documents than the app could open used to lose them.
Opening such a file kept the first batch and discarded the rest with no
indication anywhere, and the next automatic save wrote that shortened list back
over the source — permanently, on all six storage backends. The limit is now
five times higher, an over-limit file says so plainly, and saving pauses until
you decide.

### Fixed

- **An over-limit document load no longer destroys the excess.** The cap is
  raised from 200 to 1000, which removes the loss for any realistic project.
  It remains a single limit governing both opening a file and creating
  documents in the app: a higher opening limit would let a project load that
  could then never be edited.
- **A truncating load is disclosed however the project was opened.** JSON,
  IndexedDB, Turso (single and multi-tenant), CSV and Markdown all report what
  they could not open, and so does every route in — first load, switching
  project, opening a file, reloading. A test fails if a storage backend stops
  reporting. The precedent is the existing malformed-row warning, which reached
  only two of the four backends for its whole life, leaving Turso and IndexedDB
  silent: a warning that covers some backends is worse than none, because the
  ones it misses look safe.
- **Saving pauses after a truncating load**, so your saved project keeps
  everything that could not be opened — not only the automatic save, but the
  explicit ones too (picking a storage file, converting storage, switching
  project). A banner offers the only two routes out: repair the project outside
  the app, or accept the loss deliberately. The explicit escape is required
  rather than optional — the documents that would have to be deleted to get
  under the limit are precisely the ones that were never loaded, so without it
  the pause would be a permanent block on saving. Dismissing the banner leaves
  a "saving paused" indicator you can click to bring it back.
- **Cut-off document content is reported too**, in stored version history and
  in live documents alike. A document or version carrying more blocks than the
  app keeps was previously shortened with no indication at all.

### Changed

- Restoring a document into a full project still refuses, and the refusal now
  quotes the raised limit.

## [0.221.0] - 2026-08-07 "Kavan"

### Added

- **Gantt day axis shows the weekday.** Each day column now stacks the short
  weekday under the day-of-month number ("15" over "Mon"), via a new pure
  `fmtWeekdayShort` helper. The formatter reads the date in UTC to match the
  rest of the Gantt engine, which is UTC-built throughout — formatting in the
  host zone would shift the label by a day in any negative-offset zone and
  disagree with the bar placement. The day band grew from 22px to 30px to fit
  the second line, so the header total is now a sum of two differing row
  heights rather than a doubled constant.
- **Hand-rolled UI inventory** (`docs/handrolled-ui-inventory.md`) — a repo-wide
  audit of markup that reimplements a shared primitive, and of Unicode glyphs
  used where a heroicon exists. Audit only; the remainder is a ratchet, filed
  as open-followups 102.

### Changed

- **Milestone "achieved" is a toggle button**, in both the milestones table and
  the milestone editor, replacing a hand-rolled label-and-checkbox. The table
  control carries a row-unique accessible name, since N identical "Achieved"
  labels would be a WCAG 2.4.6 failure that the axe gate passes whenever the
  seed renders a single milestone.
- **Insights row actions use the bordered button variant.** Eleven buttons
  across the Insights pane, the shared recommendation controls and the
  dashboard insights card move from `ghost` to `secondary`, giving them the
  bordered-chip look of the Open Points "Hide finished" control. The dashboard
  card is included because its buttons are siblings of the shared controls in
  one flex row — converting only the shared component would have mixed two
  looks in a single row.
- **Budget bucket actions use the shared button primitive.** The three
  per-bucket actions and the FX refresh control become `Button`, replacing
  hand-rolled markup. **Remove bucket takes the `destructive` variant** rather
  than matching Edit and Close — it is the only irreversible action in that row
  and previously looked identical to the other two. It remains `confirm()`-gated;
  the variant is the affordance, not the safeguard. The FX refresh control
  consequently loses its dark-blue accent and now reads as neutral, matching the
  reset controls beside it, which already used the same bordered recipe. The
  bucket drag handle stays hand-rolled: it carries the drag lifecycle and
  arrow-key reordering, which the primitive does not forward.

## [0.220.0] - 2026-08-07 "Kuttner"

Every edit modal gets a row back. The Simple / Advanced / Full field switch had
its own bordered strip under each modal's title, costing a row of height in
every editor. It now rides in the modal's header as a single button labelled
with the view you are in, and the field checklist opens from it. Two keyboard
faults found while moving it are fixed in the shared controls, so they are fixed
everywhere those controls appear.

### Changed

- **The field-visibility control moved into the modal header.** One button,
  labelled with the active view — Simple, Advanced, Full or Custom — replaces the
  strip that used to sit between a modal's title and its first field. The tier
  switch and the per-field checklist now live together in the popover it opens.
  Every edit modal is affected: task, absence, calendar event, change,
  milestone, RAID, resource, stakeholder and budget bucket.

### Fixed

- **Arrow keys in a segmented control now move from the option you are on.**
  They previously stepped from the selected option instead of the focused one,
  so a single press could jump two positions and silently change the setting.
  Affects every segmented control in the app, including task priority and the
  RAID fields.
- **Opening a popover no longer focuses the wrong option.** Focus landed on the
  first choice rather than the active one, which meant a stray Enter or Space
  immediately switched the setting — and, for a hand-picked field selection,
  discarded it.

### Accessibility

- The tier switch is now a real radio group, so assistive technology announces
  which view is active and the arrow keys follow the published pattern. It
  replaces hand-rolled buttons that reported only a pressed state, along with a
  "Custom" chip that looked like a control but could not be operated.

## [0.219.0] - 2026-08-06 "Elgin"

Project documents. The written deliverables of a project — a status report, a
charter, a steering pack — now live with the project instead of beside it. This
release is the foundation: documents are stored with the project, previewed in a
new Documents view, and exported as a web page, a Word file, a PowerPoint deck or
a PDF. Writing them with Claude comes next, and the in-app editor after that — so
a newly created document still starts empty, and the sample project now seeds an
example status report to show the shape.

### Added

- **A Documents view.** It lists every document in the project with the date it
  last changed, and shows the selected one as it will print. Create, rename,
  duplicate and delete from the toolbar; sort and resize the columns as in any
  other table. In a pop-out window the view is read-only, matching every other
  pop-out.
- **Four export formats from one document.** Choose a web page, Word (.docx),
  PowerPoint (.pptx) or PDF, and the choice is remembered for next time. The PDF
  goes through your browser's own print dialog, so it needs no extra software and
  the document never leaves your machine.
- **Documents travel with the project.** Every storage backend saves them — JSON
  file, CSV, Markdown, Turso and in-browser storage — and two open tabs stay in
  step with each other.
- **A document can embed live project data.** An embedded section renders the
  same table the workspace exporter produces, so it cannot drift from the numbers
  shown everywhere else in the app.

## [0.218.0] - 2026-08-06 "Hopkinson"

Field captions stop activating the control beside them.

An HTML `<label>` with no `for` attaches itself to the first *labelable* thing
inside it — button, input, meter, output, progress, select, textarea. A caption
wrapping a group of controls therefore adopted whichever one came first, with
two consequences: hovering the caption painted that control's hover state, and
clicking the caption forwarded a synthetic click that pressed it.

### Fixed

- **Clicking "Dependencies" in the task editor deleted a dependency.** The chip
  list renders each dependency's remove button above the type select, so the
  caption adopted the first chip's ✕. Only reproducible once a task had at least
  one dependency — with an empty list the select wins and the field looks fine.
- **Clicking "Regulatory" or "Identity types" in the project form ticked the
  first checkbox.** Both also nested a `<label>` inside a `<label>`, which is
  invalid HTML.
- **Hovering a rich-text caption lit up the Bold button**, and clicking the
  caption toggled it — the originally reported symptom, in the register modals.
- Several captions that named a real input a button had got in front of are now
  bound to that input explicitly, so it has an accessible name again rather than
  losing it to the adopted button.

### Added

- `FieldGroup`, a shared primitive rendering `<div role="group" aria-label>` for
  captions that name a whole block rather than one field. It names the group for
  assistive technology without making the caption a click target.
- Three guards, each verified able to fail. A source scan
  (`label-binding.guard.test.ts`) covering button-first widgets and the
  nested-`<label>` shape, whose self-tests run the real scan over synthetic
  markup rather than restating its rules; a DOM assertion applied at nine render
  call sites, covering labels bound to buttons, dangling `htmlFor` and nested
  labels; and a Chromium probe for the hover behaviour itself.

Neither existing gate can see this class of defect: axe models no
label-to-control binding, and jsdom has no CSS engine, so hover forwarding is
invisible to unit tests. That is why the guards are the coverage.

## [0.217.0] - 2026-08-06 "Piercy"

Cancelled work stops reading as unfinished work. The 0.213.0 batch fixed the
headline tiles and stopped at the branch boundary; this finishes the surfaces it
left, and tells the AI what it had been guessing at.

### Fixed

- **The Red / Amber / Green split no longer counts cancelled work as Green.** A
  project of two cancelled tasks rendered "No active scope / All cancelled (2)"
  beside "R 0 · A 0 · G 2" inside one card. Cancelled work now leaves the tally
  and is counted separately next to it, and each Reports group card carries the
  same clause. A task whose health you set by hand keeps the colour you chose.
- **Portfolio health shows a dash, not "0%", for a project with no scope left.**
  That 0 read as "not started yet" on the one screen where projects are compared
  side by side. Such a project is also left out of the portfolio-wide average
  instead of dragging it down, and the average tile itself shows no figure when
  no project contributed one.
- **A `Done` task with no completion date announces itself as closed**, not
  completed — matching the cross already shown beside it rather than
  contradicting it.
- **The steering-committee draft and the AI snapshot** are told a project has no
  active scope, instead of being handed a bare 0 they could restate as
  "0% complete" in generated prose.

### Changed

- Reports group cards rank by in-scope size within a colour band, so a mostly
  cancelled workstream no longer outranks a smaller active one.

### Internal

- One shared `isTaskOutOfScope` predicate replaces five inlined copies of
  "closed but never delivered", so the completion denominator and the health
  tally cannot drift apart.
- A ratchet fails the suite on any NUL byte committed under `src/` or `docs/`;
  such a byte makes grep treat the file as binary and silently skip it.

## [0.216.0] - 2026-08-06 "Martine"

The assistant now knows which screen you are on, and says so when it cannot see
something rather than guessing. Help now covers every view in the app, and can
be read at the depth you want.

### Added

- **View-aware AI.** Claude is told which of the app's 34 views is active and
  what that view is for. On Open Points, Workload, Gantt and Budget it is also
  handed a short summary of what is currently on screen.
- **Three read tools**: knowledge-library links, resource-calendar meetings
  (the recurring series definition and its skip/move exceptions, never an
  expanded occurrence list), and budget-planner buckets.
- **Starter prompts on 26 views** instead of 14.
- **Settings -> AI -> "What Claude is told about each view"** lists, read-only,
  the exact description the assistant receives for every view.
- **Honest gaps.** Where no tool can answer -- time bookings, the activity log,
  cross-project portfolio data, RACI assignments, and calendar absences -- the
  assistant is told to say so instead of estimating.

### Fixed

- **The on-screen summary named rows you could not see.** On Open Points it was
  built one filtering layer above what the table renders, so hidden rows were
  reported as visible; and a search, priority filter or hide-externals left it
  claiming "no filters active". It now uses the same row set the table and
  select-all use, and names every active filter.
- **Board and swimlane modes were counted as if they were the table.** The
  hide-finished toggle is table-only, so a board was under-reported by every
  finished card and its cards were called "rows in the table".
- **Inline "Ask Claude" edits saw neighbouring rows.** An inline edit inherited
  the on-screen summary, handing a mutation planner a list of other tasks and
  their ids while instructing it to change only one.

### Changed

- Tool schemas now carry their own prompt-cache breakpoint, so switching views
  no longer re-sends roughly 6.5k tokens of schema definitions.
- **The assistant's starter chips are now complete briefs.** The chat strip
  offers a risk review, a weekly status update, a stakeholder update, and
  "prioritize all tasks" -- each a full instruction that sends on click rather
  than a few words dropped into the input for you to finish. "Process an
  attachment" is kept and now sends on click too; it trails the others because
  it is the only one that needs a file attached first.
- The header "Ask Claude" menu drops its **Status overview** and **Prioritize**
  entries, which duplicated the two fuller chips above. It keeps the short
  questions that suit a menu -- "Explain this" and "What's next?".

### Added -- Help

- **Reading levels.** Guided, Standard or Expert. Guided puts a plain-language
  primer above each of the twelve concept entries; Expert moves the reference
  sections ahead of the explanatory ones; Standard renders exactly as before.
  The control sits in the Help window itself, beside the search box, and in
  Settings -> Appearance -- one device-wide setting, so changing it in either
  place moves the other. A primer is searchable only at the level that renders
  it, so the same query can match a different number of entries at different
  levels.
- **Every view in the app is now covered.** Thirteen new entries: Projects,
  Portfolio health, Insights, Time bookings, Reports (covering all four report
  views), Help itself, and seven features that are not views at all -- saved
  views, installing the app, undo and redo, asking Claude to edit one record,
  the weekly digest, column widths, and printing.
- **A gate that DE prose is translated, not pasted English.** `tsc` proves a
  German key exists; nothing proved anyone translated it. It cannot go vacuous
  through the lazy-dictionary trap: without the dictionary load every pair
  becomes identical and the test fails loudly.

### Fixed -- Help and pop-outs

- **A Budget pop-out could edit cells** that every other pop-out treats as
  read-only. The edit never reached the workspace backend -- pop-outs do not
  save and do not broadcast -- but it left a divergent mirror and a phantom
  undo entry.
- **The stakeholder concept described the wrong view and the wrong axis.** It
  said stakeholders are tracked in the Stakeholders view on an "interest x
  power" matrix. The axis is Influence, and the 2x2 grid is the separate
  Influence / Interest view; the Stakeholders view is a table.
- **Sixteen further corrections to existing and new Help text**, each checked
  against the module it describes rather than against how it read -- among
  them: which project row carries Delete (the other rows, not the current one),
  that Portfolio health cannot be popped out at all, that the digest mails a
  copy to the signed-in Microsoft 365 account rather than distributing it, that
  the dashboard shows up to five insights, and how Timelog actually matches
  people and projects.

## [0.215.0] - 2026-08-04 "Friedman"

Trends stops recording an empty project. Three smaller fixes where a control
said one thing and did another.

### Fixed

- **Trends recorded the project before it had loaded.** Snapshot auto-capture
  raced the workspace load and won, writing a snapshot whose KPIs were all
  null. Because a cadence bucket is claimed by its first snapshot, that row
  permanently owned its week and no retry ever followed — the charts read
  "Not enough snapshots yet" beside a full snapshot table. Capture now waits
  until a workspace has actually been applied.
  **Snapshots already written this way are not repaired.** Delete the affected
  rows in the Snapshots table and use "Capture snapshot now"; there is no
  migration, because a null-KPI row cannot be told apart from a genuinely empty
  project after the fact.
- **One person could occupy two Kanban swimlanes.** Tasks that stored an
  assignee's name and tasks that stored a link to the same person in the
  directory were grouped separately, so the board showed two lanes with
  identical headers — and only the linked lane's cards had a populated
  assignee dropdown; the other read "Unassigned" beside a card printing that
  person's name. The lanes are now merged, and existing tasks are linked to
  the directory as they load, matching on email first and then on an
  unambiguous name. A name shared by two people, or belonging to an external,
  is deliberately left unlinked rather than guessed.
- **"Hide externals" forgot itself.** In Planning and Workload the toggle reset
  whenever the view was left and re-entered. It is now remembered per device,
  under its own setting — the directory's own hide-external toggle stays
  separate, because hiding someone from a list must not quietly drop their
  allocations out of plan totals.
- **"Budget hours follow plan" was a bare checkbox** in a toolbar of toggle
  buttons. It is now the same toggle control as its neighbours, carrying the
  same pressed state and non-colour pressed marker.

---

## [0.214.0] - 2026-08-04 "Lostetter"

A budget bucket adds up. Four smaller pieces of chrome stop getting in the way.

### Added

- **A fixed Total column and a total row in every budget bucket.** Each role or
  discipline row now carries its own budget and actual summed across all months,
  and a total row beneath the rows adds up each month's column and the bucket as
  a whole. The health dot, the role name and Total stay put while the months
  scroll sideways. Both totals come from the same figure the cells show, so the
  row totals, the column totals and the grand total cannot disagree.
- **The start-window logo is configurable.** Settings → Appearance takes a
  start-window logo alongside the sidebar logo and the favicon; unset, the
  window shows the shipped banner. It is a **separate field** from the sidebar
  logo and there is deliberately no migration — the two wanted different
  shapes, one a small mark and one a wide banner — so a deployment that had
  customised its sidebar logo sees the shipped banner on the start window until
  it uploads one there. Raster only (PNG, JPG, WebP, GIF), as for the other two.

### Changed

- **The resource calendar's "Include externals" checkbox is a "Hide externals"
  toggle**, sitting beside the Outlook controls the way Planning's equivalent
  already does. The stored preference is unchanged; only the label and the
  control changed, so an existing setting carries over as it was.
- **The customer filter in Time bookings is three times wider.** It was too
  narrow to read a customer name in.
- **The resource edit window fits its fields** instead of reserving a fixed
  height, so a short field set no longer opens with dead space beneath it. It
  stays resizable; dragging it pins a height as before.
- **A budget bucket's table is now sized to its own columns.** This is what lets
  the three leading columns stay pinned where they belong, and it has a visible
  cost: a plan with few months no longer stretches to fill the width of its
  card.

## [0.213.0] - 2026-08-03 "McKillip"

Cancelled work stops counting as work still to be done, the Gantt gains a set of
view controls, and a stale due date no longer blocks saving a task.

### Fixed

- **A stale due date no longer blocks editing an existing task.** The rule that
  refuses a due date in the past now applies when a task is CREATED, not when one
  is edited. It was reported as "changed the status to Done and could not save",
  but the scope was wider than that: every overdue task was unsavable, whatever
  you had changed on it, because the date that made it overdue failed validation
  on the way out.
- **Cancelled tasks no longer report as open work.** A cancelled task is closed —
  it is not overdue, does not count toward a resource's load, does not drag the
  schedule rating down, is not chased, and is filtered as completed on the Gantt.
  It is still not *delivered*: no completion date is invented for it, so the
  completion percentage, earned value and the on-time figures continue to count
  genuinely finished work only.
- **Cancelled scope no longer holds the completion percentage below 100%.**
  Cancelled tasks are dropped from the denominator as well, so a project whose
  remaining work is done reads as complete. The in-scope count behind the figure
  is shared, so the dashboard tile, the completion sparkline and the steering
  committee report all compute it from the same denominator. (They still *present*
  it differently — the committee draft states a percentage where the dashboard now
  reads "No active scope"; that gap is tracked as an open follow-up.)
- **A project whose every task was cancelled no longer reads "0% complete".**
  It says "No active scope — all cancelled (N)" instead, because 0% there is an
  empty denominator rather than work not done, and the two are worth telling
  apart. The state reaches every place on the screen that showed the figure: the
  Progress tile, the at-a-glance KPI card, the completion-trend sparkline (which
  hides rather than draw a flat zero line beneath a tile saying there is no
  scope), and the Trends completion-variance row, which had reported a project
  baselined at 40% as having gone *backwards* to 0. An empty project is
  deliberately left reading 0% — it has not abandoned anything.
- **A cancelled task no longer wears the same green check as a delivered one.**
  In Open Points it shows a muted ✕. The two states differ by the shape of the
  glyph rather than its colour, which matters because the column that spells out
  "Cancelled" in words can be hidden — with it off, this mark and the row's
  strikethrough are the whole signal.
- **The Reports headline tiles reconcile again.** `Total` gained a small line
  naming how many of them were cancelled, so the reader can see why Total no
  longer equals Open plus Completed. A project with nothing cancelled is
  unchanged.
- **Two dashboard descriptions caught up with the numbers they describe.** The
  Progress caption still said "tasks completed vs total" after the denominator
  became in-scope work, and claimed the red/amber/green split covered open work
  when it counts every task. The completion tooltip named the wrong numerator.
  Both corrected, in English and German.
- **Unticking every status in the Gantt filter now shows nothing, and says so.**
  It used to show everything, on the reading that an empty filter list means "no
  filter". An existing user's stored preferences are migrated rather than
  reinterpreted, so a saved filter does not silently change meaning or open an
  empty chart.
- **Milestones follow the Gantt status filter.** They were exempt from it, so
  filtering to overdue work still showed every milestone. They also gained their
  own show/hide toggle.
- **Gantt dependency arrows are legible.** The non-critical arrow was drawn thin
  and faint enough to measure about 1.96:1 against the chart surface, which reads
  as "the arrows are missing" rather than "the arrows are subtle". It is now about
  3.11:1. Nothing about the arrows was broken — they were being drawn all along.
- **A cancelled task's bar reads as cancelled.** It renders struck through rather
  than in the overdue colour, and can no longer be dragged to new dates — its
  dates are not going to be worked to.
- **Select-all and bulk edit only reach the rows on screen.** Both used to be able
  to reach rows the table was not rendering, so "select all" could select more
  than was visible and a bulk edit could change rows the user could not see. When
  a bulk edit does skip hidden rows, it now says so instead of silently applying
  to fewer rows than expected.
- **The bulk-edit panel scrolls.** With many fields ticked it grew past the bottom
  of the pane and its Apply and Cancel buttons went with it; the field list now
  scrolls and the actions stay in view.

### Changed

- **The Gantt's display toggles collect into a View popover.** All eight of them —
  dependencies, holidays, absences, the day grid, critical path, baseline,
  milestones and inline milestone placement — sit in one menu instead of competing
  for room in the toolbar. The menu sits after "reset filters" and before the
  trailing Print and reset controls.
- **New Gantt layers: holiday columns and an optional dotted day grid**, and the
  absence bands became toggleable. All three are decorative and cannot intercept a
  bar drag.
- **Reports carry a third Cancelled bucket.** A cancelled task is neither open nor
  completed there, and is never counted overdue.
- **"Clear all" in Open Points reads as destructive**, matching the clean-slate
  button in Settings → General. It still requires typing the confirmation phrase.
- **The task editor's reset-size button uses the same icon as the main windows.**
- **"I am this resource" moved from Settings → Appearance to Settings → General.**
  It says who you are, which is not an appearance preference.

## [0.212.0] - 2026-08-03 "Nayler"

Toolbar ordering in two panes, and a table-geometry fix that reclaims the wasted
space at both edges of Open Points.

### Fixed

- **Open Points no longer pads its narrow columns.** The table is laid out with
  `table-layout: fixed`, and when the table is wider than the sum of its declared
  columns the browser spreads the surplus across them, and the narrow columns
  picked up roughly as many pixels as the wide ones — which is invisible on a
  200px column and about a third again on a 36px one. That is the padding around
  the gutter, checkbox, health-dot and relations columns. The Task column is now
  the single flexible one and absorbs the whole surplus, so the utility columns
  render at the width they were given and task titles get the rest.
- **Dragging the Task column still works, and still wins.** Once dragged it holds
  the chosen width instead of flexing; "reset columns" restores the flexible
  layout. While it holds a fixed width no column is flexible, so the surplus is
  spread across the table again — "reset columns" is the way back.
- **Dragging a column no longer snaps it before it moves.** The drag started from
  the column's *declared* width rather than the width it was actually rendered
  at, so grabbing the Task column — which is now flexible and usually far wider
  than its declared 200px — jumped it narrow before it began following the
  pointer. The change reaches every resizable table, not just Open Points, and
  should remove the same jump wherever a column was rendering wider than its
  declared width — though only the Open Points case was actually observed.
- **Both halves of each Outlook calendar row are now toggle buttons.** "Add to
  Outlook" and "Keep in sync automatically" now sit one under the other in Settings →
  Integrations instead of a button above a checkbox. Auto-sync stays visible but
  inoperable until the row is switched on, and now says why.
- **The standard toggle buttons no longer signal "on" by colour alone.** A toggle
  pins its label to what switching it on does, so the label cannot say which state
  is currently active and the accent tint was the only visual channel left. These
  toggles now also show a check mark while on, and spell the state out in the
  tooltip. The mark keeps its slot when off, so a toggle is the same width in both
  states and switching one does not shift the controls beside it. This covers the
  toggles built on the shared control — the gantt view options, the Open Points
  view switches, the Outlook ones below and others. Fourteen other places
  elsewhere in the app are unchanged, and most of them — the rich-text editor's
  bold/italic buttons, the health chips, the template pickers — still show their
  on-state by colour only.
- **Turning on Outlook sync for a register can no longer start background syncing
  on its own.** A settings file that recorded "sync automatically" for a register
  whose sync was switched off could arm unattended two-way syncing the moment the
  register was switched back on. Such a setting is now cleared when settings load.
- **Planning's "Hide externals" sits beside the Outlook calendar controls.** It had
  been separated from them by the spacer that pushes that group to the right, while
  the Workload view already rendered the two together.
- **The RACI matrix leads its toolbar with "Suggest RACI"**, rather than tucking the
  pane's primary action in among Print and Reset.

### Changed

- Column widths are retuned to what each column actually holds: the health dot
  36→28px, relations 120→96px and the row-actions menu 36→32px. The checkbox column
  is unchanged at 36px.
- Saved column widths now record only the columns you actually dragged. Previously
  the whole width map was written the first time a table was displayed, which meant
  later changes to a default width could never reach anyone who had ever opened that
  table. Open Points discards its stored widths once as part of this change so the
  retuned defaults apply; other tables keep theirs.

## [0.211.2] - 2026-08-03 "Samatar"

A toolchain chore. No user-facing behaviour changes.

### Changed

- **CI now builds and tests on Node 24.** The default CI image moved from
  `node:20-bookworm-slim` to `node:24-bookworm-slim`: Node 20 reached end-of-life
  on 2026-04-30, stopped receiving security updates, and was dropped from the
  official Docker images. 24 is the current active LTS.
- **The documented Node floor is now 24**, in both the README prerequisites and
  the RUNBOOK's build and self-hosting notes (previously ≥ 20.9.0), matching what
  CI actually runs. `package.json` gained an advisory `engines: { "node": ">=24" }`
  to state the same floor where a package manager can see it.
- Dropped six dead variable initializers — locals assigned `0`, `-1`, `false` or a
  seed value that every path overwrote before the first read. They are bare typed
  declarations now, so the compiler enforces definite assignment instead of a
  placeholder silently standing in for a missed branch. No behaviour change.

### Added

- Two entries in [`docs/open-followups.md`](docs/open-followups.md): **§53** records
  why ESLint 10 is blocked upstream, and **§54** a pre-existing production-only CSP
  bug — the prod CSP refuses the `<style>` element the rich-text editor injects at
  runtime, so every rich-text editor renders without its base stylesheet in a
  production build. Dev is unaffected, which is why it had gone unseen. Recorded
  with a reproduction; not fixed here.

### Not shipped

- **ESLint 9 → 10 was attempted and abandoned.** `eslint@10` installs cleanly and
  then crashes before linting a single file: `eslint-config-next` bundles
  `eslint-plugin-react@7.37.5`, which calls `context.getFilename()`, removed in
  ESLint 10 — the run dies at rule-load with no output. No published version of
  that plugin supports v10, so the upgrade is blocked upstream and nothing of it
  is in this release. The branch was re-scoped to the changes above, which stand on
  their own. Details and the command to re-measure are in §53.

## [0.211.1] - 2026-07-31 "Samatar"

A small-correctness batch closing four entries from the open-followups register.

### Fixed

- **The RAID editor no longer destroys notes added while it is open.** The editor
  holds a snapshot of the whole item taken when it opened, while the notes window
  writes straight through to the project — so opening a RAID item, adding a note
  and saving silently discarded that note. The saved item now takes its note log
  from the stored row. Same defect the task editor had, fixed in 0.209.0; the RAID
  save replaces the row rather than merging it, so it needed the opposite fix.
- **Asking the assistant to change a RAID item no longer erases its notes.** The
  update ran through a validator that rebuilds the item from a fixed field list,
  and the note log is not one of those fields — so a request as small as moving a
  target date deleted every note on that item, with no undo. The stored notes are
  now preserved across an assistant edit.
- **`brace-expansion` advisory cleared without an eslint major.** `npm audit` now
  reports 0 vulnerabilities (was 1 high), via major-scoped `overrides` pinning the
  1.x and 5.x branches independently. Dev-only dependency; the blocking CI audit
  gate excludes dev deps and was green throughout.
- **The TimeLog actuals cache follows the project, not its editable code.** It was
  keyed on the project code, so renaming that code orphaned the cached bookings
  while the project-scope picker (keyed canonically) survived — leaving the picker
  restoring a selection for bookings that were no longer loaded. Both per-device
  stores now share the canonical key. ⚠️ A cache fetched before this release is not
  carried over: open Time bookings once and press Fetch.

### Changed

- **The four abort checks share one predicate.** They read the error's name
  directly instead of gating on `instanceof DOMException`, which is unreliable
  across the jsdom/Node boundary. This is hardening, not a bug fix: in a browser
  an aborted `fetch` rejects with a same-realm `DOMException`, so the previous
  gate did match and no user-facing failure was demonstrated at any of the four
  sites. (An earlier draft of this entry, and open-followups §11, both claimed a
  spurious error toast; a cold review disproved it.)
- **The three file pickers in Settings → Appearance share one control.** The two
  built as a styled `<label>` had no visible keyboard focus indicator at all — a
  `<label>` cannot receive focus, so the focus ring on it could never render, and
  focus instead landed on a visually-clipped input. They are real buttons now.
- Realigned button sizing where the shared control had changed a control's size
  relative to its neighbours. The scheme editor's Import button is restored
  exactly (`size="xs"` reproduces every visual class of the local string); the
  branding row's picker and its Remove twin both moved up to `size="sm"`
  together, so that row is internally consistent but slightly larger than before.
- **The task form no longer carries a dead note-log field.** The note log writes
  straight through to the workspace and the draft's copy was never saved; removing
  it means there is nothing for a future change to accidentally write back over a
  live log. The disabled notes button on an unsaved task now shows no count rather
  than a hardcoded zero.

## [0.211.0] - 2026-07-30 "Samatar"

A toolbar-polish batch: shared controls (Print, push/pull, hide/show toggles) now
route through the design-system primitives consistently across every pane instead
of a mix of hand-rolled markup, and the RACI matrix gains an AI-assisted
suggestion flow.

- **Suggest RACI (new).** A button on the RACI matrix asks Claude to propose
  Responsible/Accountable/Consulted/Informed assignments from stakeholder titles
  and milestones. Every proposed cell is re-grounded against the live workspace
  before it is shown, the review modal lists each cell's current value next to
  the proposed one, and only the cells you tick are applied — as one undo entry.
- **Shared controls.** Print is icon-only everywhere it appears (now a bordered
  `IconButton`, not a text/icon toggle). Every push/pull button gained an icon and
  a short "Push"/"Pull" label while keeping its full descriptive accessible name,
  with a fix so the accessible name still follows a busy/loading label change
  (WCAG 2.5.3). The Outlook sync enable checkbox gained an explanatory tooltip.
- **Toolbars.** The contacts directory's pull-contacts and hide-external controls
  gained icons; Workload and Planning's hide-external switched to a toggle
  button; the Calendar's Add-meeting control moved to the front of its toolbar
  and became the primary add action; Planning's Plan-with-AI moved to the front
  of its toolbar; the Knowledge toolbar moved out of the scrolling content area,
  right-aligned, and now renders even when the library is empty; the Timelog
  apply-confirm diff grows to fit its content and only scrolls past 25 rows.
- **Settings.** The theme gallery is now a two-up grid with no per-card Apply
  button and no "Active" label — applying a theme happens only through the
  Appearance scheme picker. Settings → General dropped its duplicate project
  editor (edit the project from the Projects view).
- **Open Points.** The select and health columns got tighter padding so they
  actually honour their 36px width. Edit moved into the row's ⋮ menu and the
  actions column narrowed accordingly. Hide-finished and hide-externals became
  toggle buttons. The toolbar's button order was restored to the app-wide
  Print · reset-columns · reset-pane-size convention. The task editor's
  create-RAID-item and new-linked-task controls now share one row.
- **Dictation.** `RichTextEditor` gained an imperative append so dictation can add
  text to an already-mounted editor; the note log's composer and its entry editor
  both gained a microphone button. The AI Assistant's attach and dictate buttons
  are now matched in size with centred icons.
- **Accessibility fixes found in review.** The Suggest RACI and Plan-with-AI
  buttons were hand-rolled with a dark-blue text colour that had no dark-mode
  companion, leaving them at roughly 1.1:1 against the dark surfaces — barely
  visible, and on toolbars no automated check reaches. Both now use the shared
  button primitive. Plan-with-AI's accessible name was "Plan resource
  allocations with AI" while it reads "Plan with AI", which does not satisfy
  WCAG 2.5.3; the visible label is now the name and the longer sentence is the
  description. The note log's two new microphones did not carry the per-surface
  label suffix, so with both note panels open they announced identically.
  Suggest RACI's review dialog now distinguishes two people (or two milestones)
  that share a name using the whole project, not just the proposed rows, and it
  says so when the project was too large for Claude to see all of it.
- **Under the hood.** Every button touched by this batch was routed through the
  shared design-system primitives instead of hand-rolled markup, and the tasks
  pane stopped duplicating the shared Outlook calendar-sync control — it now
  renders the same `CalendarSyncControls` every other entity pane uses.

## [0.210.0] - 2026-07-29 "Larbalestier"

Formatted descriptions now survive the trip out of the app: document exports keep
their paragraph breaks, and a task description exports as text rather than raw
markup. Two of the fixes below are data-integrity ones you may have been hit by
without noticing.

★ Scope: this is about the four DOCUMENT formats — PDF, Word, Excel and
PowerPoint. The CSV and Markdown exports are the app's own storage format and
deliberately still carry a description exactly as stored, markup included, so
that exporting and re-importing a project round-trips without loss.

- **Document exports keep paragraph breaks.** A three-paragraph description used to arrive
  as one run-on line in every document export format. It now lays out as real paragraphs:
  line breaks in PDF and HTML, Word line breaks in DOCX, separate paragraphs in
  PPTX, and wrapped multi-line cells in XLSX (which already handled it, and is now
  pinned so it stays that way).
- **Task descriptions export as text, not markup.** The Tasks section of a PDF,
  DOCX, XLSX or PPTX export still emitted the raw `<p>` tags of a formatted task
  description, where every other register already exported readable text.
  ★ One trade-off comes with it: a link inside a task description now exports as
  its visible text without the address behind it, the same as descriptions in the
  other registers have always exported. Previously the raw markup carried the
  address; now nothing in the export does.
- **Fixed: an inline AI edit flattened a description's formatting.** Confirming an
  "Ask Claude" edit wrote the plain-text *preview* over the field instead of the
  value the assistant proposed, silently discarding bold, lists and links from
  task, RAID, change and milestone descriptions. The preview still shows readable
  text; the value saved keeps its formatting. Fixing that exposed a second half
  in the same path — a task description in particular was then stored with its
  formatting tags escaped into visible text — so the write behind it now accepts
  formatted and plain text alike, the way the other three registers already did.
- **Fixed: an inline AI edit could not change a task description at all.** The
  editor's field list still named the description by its pre-0.196.0 name, so an
  "Ask Claude" edit that changed a task description produced no proposed change
  and applied nothing, usually reporting only a bare "No changes to apply."
  however clearly you asked.
- **Fixed: five places read a description with its paragraphs fused.** The tasks
  pane search, the Gantt search index, the task-row preview, the AI duplicate
  finder and the Jira push all joined the text either side of a paragraph break
  with no space — so the tasks pane matched "delayMitigation" where global search
  matched "delay Mitigation", and the fused form was what got pushed to Jira.
- **Fixed: saving a template from a project lost every task description.** A
  template captured with "include content" dropped every task description to empty
  — silently, since 0.196.0. Templates saved from now on keep them.
  ★ A description already lost from a template you saved earlier cannot be
  recovered: templates live in your settings, which are re-read and re-written on
  every app start, so the emptied value replaced the original at rest long ago.
- **Fixed: the AI assistant could store formatting it was never allowed to.** A
  description written by the assistant — in a task, RAID item, change or milestone
  — went to storage without the safety filter the editor's own saves go through.
- **Fixed: the AI merge preview showed markup instead of text.** The
  "Deduplicate & unify tasks" confirmation listed the unified description with its
  raw formatting tags visible — in the one screen you read before approving a
  merge that deletes tasks.
- **Fixed: pressing Enter saved a longer value than the app said it did.** In the
  RAID and change editors, submitting with Enter from a text field skipped the
  length cap that clicking Save applied, so an over-long title, owner or requester
  was written to your project in full while the notification announced it had been
  shortened. What happened next differed by register: a change request was
  shortened the next time the project was opened, but **a RAID item was not
  shortened by anything, ever** — it stayed over-length in the file. The editor is
  now the cap for both.
- **Fixed: character counts could disagree with the limit they enforce.** For a
  description still stored as plain text, the counter measured a different value
  than the cap did, so the remaining budget it showed could be wrong.
- **Special characters written as numeric codes now count as one character.** A
  description carrying a numeric character reference (what an Office paste
  produces for an em dash) was charged the length of the code rather than of the
  character, and a value near the limit could be cut mid-code. Because the count
  changed, a stored description holding such a code may be written back in a
  slightly different form the next time the project is saved — the character
  itself rather than its code — and one that was only over the limit because of
  the old count now keeps its formatting instead of losing it.
- **Fixed: printing a task table dropped truncated description text.** A description-preview
  cell is width-capped and truncated on screen with an ellipsis, which is right on screen and wrong
  on paper — the print stylesheet neutralises every other clipping box, but could not reach this one,
  so the printed table showed "Replace the hand-rolled session…" and silently lost the rest. Such
  cells now wrap when printed, so the full text appears. Column widths are unchanged.
- **New Help topic: "Formatted descriptions & notes."** Which seven fields take
  formatting, how the note log differs from a description, how notes are attributed,
  and exactly which export formats keep paragraphs and which keep the markup.
  In the Help view and the Help panel, English and German.
- **The demo and sample project now show formatted descriptions.** A few records in
  the sample workspace carry real paragraphs, lists and a link, alongside others
  deliberately left as plain text — so "Explore a demo project" shows both shapes,
  which is what a real project looks like after upgrading.

★ Housekeeping in this release, with no effect on your data: the version number in
`package.json` had been stuck six releases back (and its lockfile eleven), the README
badge and the architecture notes three, and several documented facts had outlived the
code they described — including a claim that two colour themes ship as files in the
app, when a theme has been something you load yourself for some time. Those are now
corrected, and the release checklist names every file that carries the version so the
drift does not restart.

## [0.209.0] - 2026-07-29 "Lafferty"

Six register descriptions became rich text, and a task's note log moved inside
the editor. Nothing you already wrote needs converting.

- **Rich text in six register fields.** The RAID description and mitigation, the
  change description, impact description and resolution notes, and the milestone
  description are now edited with the same lean editor the task description and
  note log use — bold, italics, bullet and numbered lists, and links. The
  toolbars, keyboard shortcuts and dictation button behave exactly as they do
  elsewhere.
- **Existing text is upgraded as it is read, and nothing needs converting.** A
  legacy plain-text value is turned into formatted text at the point it is read —
  by the editor that opens it, and by search, exports and the AI digests — so old
  items render correctly with no migration step and no conversion prompt.
  Depending on the backend and the record type, that upgrade may happen as the
  project *loads* rather than when you edit; where it does, your next save writes
  the upgraded form for every affected item, not only the one you touched. Either
  route is lossless — the upgrade escapes and wraps text that was already there,
  and a project may hold both shapes at once without any reader misreading them.
- **Markup never leaks where plain text is expected.** Global search and the two
  panel search boxes match on the readable text, so searching for a word inside a
  formatted description still finds it. Document exports (PDF, DOCX, XLSX, PPTX
  and the CSV export), the digests sent to the AI assistant, and the inline-AI
  confirmation diff all show the text, not the markup behind it.
- **Fixed: creating a task from a RAID mitigation showed raw markup.** The
  "Create mitigation task" action escaped an already-formatted mitigation a second
  time, so the new task's description displayed literal `<p><strong>` tags as
  visible text instead of formatting.
- **Fixed: a task description containing `&` could not be found by searching for
  it.** Task descriptions were indexed with their HTML entities still escaped, so
  the search index held `&amp;` where the description showed `&`.
- **Fixed (data loss): a RAID description containing angle-bracketed text could
  lose that text on load.** On the JSON and IndexedDB load paths a plain-text
  description was passed through the rich-text sanitizer while still plain; the
  sanitizer drops an element it does not allow *together with its content*, so
  text shaped like `<b>` — and everything the reader took to be inside it — was
  silently discarded on every load. The value is now escaped before it is
  sanitized.
- **The task note log opens inside the editor.** The dated note log now appears
  as a collapsible "Notes log (N)" section in the task editor, instead of only in
  the separate floating window — which remains, and is still what the row badges
  open. ★ Notes written there are saved immediately: the log is an append-only
  journal, so neither Cancel nor Save discards a note you just added, unlike
  every other field in that form, which is only written when you save.
- **Fixed (data loss): saving a task discarded a note added while the editor was
  open.** The editor took a copy of the note log when it opened, and saving wrote
  that copy back over the live one — so a note added, edited or deleted in the
  note log while the form was open was reverted the moment you pressed Save. The
  form no longer writes the note log at all; the log owns itself.
- **Clearing a rich field now stores nothing.** Emptying one of these
  descriptions stores it as absent rather than as an empty paragraph, so an
  emptied field reads as empty everywhere that checks it.

## [0.208.0] - 2026-07-28 "Yolen"

The open project is now editable without leaving Settings, themes are files you
load rather than a fixed pair, and every edit modal can finally be resized
vertically.

- **Project config in Settings → General.** A Project block shows the open
  project's name, code, dates and operating timezone, with an Edit button that
  opens the same editor the Projects panel uses. Read-only in pop-out windows.
- **Themes are files.** The theme gallery is now a library: load any portable
  theme `.json` from disk, then apply, customise or remove it. The Petrol and
  Dashboard themes no longer ship with the app — load them as files if you want
  them. Importing from the scheme editor no longer drops a theme's dark mode or
  its shadow/gradient settings.
- **Edit modals resize vertically.** The shared edit modals, the budget bucket
  modal, the shift modal and the committee status-report modal now open at a
  sensible height and grow their content when you drag the corner, instead of
  leaving empty space. The four narrower editors — absence, milestone, resource
  and meeting — open sized to their own content rather than to the shared
  default.
- **Contrast fix in the Meridian dark theme.** The selected option in a
  segmented control (Table/Board, density, and similar) drew its label below the
  AA contrast minimum. Found by the accessibility gate, which now scans Meridian
  and Umber in place of the removed Petrol and Dashboard themes.

## [0.207.0] - 2026-07-28 "Goss"

Budget buckets and tasks can now be linked from the task side, a bucket takes
its manual completion inline, and every budget edit is finally undoable.

- **Assign a task to a budget bucket from the task editor.** The editor gained
  a "Budget bucket" field. A task belongs to at most one bucket, so picking one
  removes it from any other — it is no longer possible for a single task to
  inflate two buckets’ derived completion. On a new task the choice is held
  until the task is saved and applied to the id it actually receives.
- **Assign many at once.** The Open Points bulk-edit bar carries the same field,
  including a "none" option that unlinks. Changing bucket alongside other task
  fields records a single undo entry, and a bucket-only change leaves the task
  rows completely untouched, so nothing a Jira sync owns is disturbed.
- **Manual % complete is editable on the bucket card.** No need to open the
  bucket editor. When no manual value is set the placeholder shows the
  percentage derived from the bucket’s linked tasks, so the override
  relationship is visible in place; clearing the box restores the derivation
  rather than pinning the bucket at zero.
- **Budget changes are recorded and reversible.** Creating, editing, reordering
  or deleting a bucket, and editing its hours, now appear in the activity log
  and can be undone — budget was the last register writing silently.
- **Hour cells commit when you leave them.** Typing into a budget or actual
  hours cell used to write on every keystroke; it now commits on blur or Enter,
  and Escape restores the previous value. Typing "40" is one change, not two.
## [0.206.0] - 2026-07-28 "Shawl"

The AI duplicate finder is now reachable from the Gantt chart, not only from
Open Points.

- **"Deduplicate & unify" in the Gantt toolbar.** The same plan-then-apply AI
  merge that Open Points offers now sits in the Gantt toolbar, between the add
  buttons and the search field. It proposes merge groups over the whole task
  list — never the chart's filtered subset — you review and confirm before
  anything changes, and the merge records a single undo entry, exactly as it
  does from the table. It appears only when the AI assistant is configured and
  enabled, never in a pop-out, and never below two tasks.
- **The two triggers announce themselves apart.** In the classic layout both
  surfaces are on screen at once, so the Gantt trigger is announced as
  "Deduplicate & unify tasks – Gantt" while Open Points keeps its original
  name. A source-scanning test enforces this for any future mount, because the
  accessibility gate can only detect a *missing* name, never a duplicate one.

## [0.205.0] - 2026-07-28 "Griffith"

Every search and filter field in the app now clears the same way, and linked-task
search understands a wildcard.

- **One click clears any search or filter field.** The clear ✕ that shipped for
  the report tables and the Time-bookings scope filters reaches 15 more fields:
  Open Points, changes, milestones, RAID, stakeholders, activity log,
  diagnostics, Gantt, global search, Help (both the window and the page), the
  Jira user search, Knowledge documents, RACI, the resource directory, the
  SharePoint picker, the linked-entity pickers and the Time-bookings people
  filter. Clearing now returns the cursor to the field it cleared, on every one
  of them — previously the button vanished under your own click and left the
  keyboard with nowhere to go.
- **Linked-task search accepts a `*` wildcard**, matching the Time-bookings
  scope filters: `api*docs` finds "Review the API docs". Applies to linked tasks
  in changes, RAID, Knowledge and budget buckets, and to RAID "caused by". A
  query without a `*` behaves exactly as before.
- **Fixed:** the Knowledge linked-tasks picker collapsed to a few characters
  wide in the add-link row, and its library cards packed three-up too early for
  their chips to be readable.
- **Accessibility:** the Jira user search and the SharePoint site search had no
  accessible name at all (a placeholder is not one), and the floating Help
  window's search shared its name with the Help page's — so a screen reader
  announced two different fields identically when both were open. All three now
  announce distinctly.

## [0.204.0] - 2026-07-28 "Benford"

Time bookings remembers what you picked, and both of its filters can now be
cleared the same way.

- **Both scope filters have one clear button, and you can reach it from the
  keyboard.** The customer filter previously relied on the browser's own — which
  Chrome and Safari draw, Firefox does not, and neither exposes to the keyboard.
  The projects filter had no clear at all.
- **Your customer and project selection survives a reload.** Previously it was
  only remembered when you pressed Fetch, so picking a scope and navigating away
  lost it. The selection is stored per device and per project; it is not written
  into the project file or the database, and it is not exported.
- **When the restored selection differs from the bookings on screen, it says
  so.** The remembered pick can legitimately be a different customer than the
  loaded bookings came from — the panel now tells you which is which instead of
  letting the picker imply the data changed with it.
- **The apply-to-budget confirmation list grows with its content.** It was
  capped at a fixed height, so a multi-bucket apply showed a handful of rows
  through a small scroller. It stays bounded, so Apply and Cancel remain
  reachable.

### Everywhere else

- **Filter clear buttons now say what they clear.** On views with more than one
  filter — Reports, Budget, RAID, Resources and Time bookings — every clear
  button announced simply "Clear", so a screen-reader user had no way to tell
  them apart. Each now names its own filter.

## [0.203.0] - 2026-07-27 "Czerneda"

Escape now closes exactly one thing, decided by what you opened last rather
than by which listener happened to register first.

- **Whatever you opened last is what Escape closes.** 0.202.3 and 0.202.4 fixed
  this case by case; the rule is now explicit and applies everywhere. A
  dropdown inside a dialog closes the dropdown. A menu inside a dialog closes
  the menu. The dialog — and whatever you had typed into it — stays.
- **The help panel, the RACI picker and the guided tour join in.** All three
  still took the dialog behind them down. The tour overlay had even been
  marking the key as handled, which achieved nothing, because the dialog had
  already closed by the time it did.
- **A floating panel only answers Escape when you are working in it.** The
  notes window already behaved this way; the help panel now does too. Opening
  help, then a task editor, then pressing Escape while typing no longer closes
  help and leaves the editor up.
- **Opening the notes window or the help panel now moves your cursor into it.**
  Previously focus stayed on the button you clicked. If that button was inside
  a dialog — as the "Notes" button in the task editor is — the panel treated
  the next Escape as not its own and the editor closed instead, taking your
  unsaved edits. Opening notes and pressing Escape now closes notes. Screen
  readers are also told the panel opened, which they were not before, and
  opening either panel from the keyboard shows a focus ring on it, so you can
  see where the next keypress will land. Opening by mouse does not.
- Fixes a case introduced by 0.202.4: a picker inside a menu lost both its
  dropdown and the menu to a single keypress.

Internally this replaces listener-phase ordering with an explicit stack of open
layers. Escape goes to the topmost layer that claims it; keyboard focus
containment in dialogs asks a separate question, so a menu floating above a
dialog can never let Tab escape it.

## [0.202.4] - 2026-07-27 "Beukes"

Finishes the Escape fix 0.202.3 started, for the menus and panels it left out.

- **Escape closes a menu or the notes window without closing the dialog behind
  it.** 0.202.3 fixed this for dropdowns; the field-visibility menu (the ⚙
  button in every edit dialog) and the notes window still took the dialog down
  with them, discarding unsaved changes. The notes window is the worse of the
  two, because it opens from inside the task and RAID editors — dismissing it
  threw away whatever was being edited underneath.
- The notes window now only responds to Escape when you are actually working in
  it. It floats above the app and stays open while you work elsewhere, so it
  previously answered Escape from anywhere: with notes open, pressing Escape to
  dismiss a task editor closed the notes window and left the editor up.
- A popover that is given no way to handle Escape no longer swallows the key. It
  could previously leave a dialog beneath it unclosable.

Still outstanding, and unchanged by this release: the help menu, the RACI chip
picker and the global search dropdown continue to close an enclosing dialog
along with themselves, and two nested popovers still resolve in the wrong order.
Both need a shared dismissal stack rather than another per-component fix.

## [0.202.3] - 2026-07-27 "Beukes"

An accessibility batch: the findings an a11y review of the 0.202.2 work turned
up, which were left out of that release as pre-existing or wider than the change.

- **Link pickers are proper comboboxes.** The chip-and-search field used for
  linked tasks, RAID causes, change links, budget-bucket tasks and knowledge
  links gave no indication that results had appeared, offered no way in from the
  keyboard except tabbing through every result, and no way out but deleting what
  you had typed. Arrow keys now move through the results, Enter adds the
  highlighted one, and Escape closes the list without disturbing the enclosing
  editor or what you typed.
- **Sortable table headers say which way they are sorted.** The direction was
  conveyed only by an arrow glyph read aloud as part of the button's name;
  screen readers are now told the column's sort state directly. This covers
  every table built on the shared sortable header — reports, budget, milestones,
  resources, Open Points and the meeting series list. The Changes, RAID and
  Stakeholders registers already announced their sort state; the Activity log
  still does not.
- **Calendar meetings can be rescheduled from the keyboard.** Dragging a meeting
  chip was previously the only way to move it. Alt+Left/Right now stages a
  day-by-day move, Enter confirms it as a single undoable change, and Escape
  cancels — matching how absences already work in the grid below.
- Focus no longer falls to the top of the page when the meeting you had selected
  moves or is edited; it stays in the meetings band, on whichever meeting now
  occupies that position.
- Two meetings with the same title at the same date and time are no longer
  announced identically.
- **Escape closes an open dropdown without closing the dialog behind it.**
  Dismissing a search or person-picker dropdown inside an edit dialog used to
  close the dialog too, discarding unsaved changes. A second Escape closes the
  dialog, as before. (Menus and the notes window still close the dialog with
  them — that is being addressed separately.)
- In pickers where the chip is not click-through, the remove button now names
  the item it will unlink, instead of only its reference number.
- **Purple text meets AA contrast on hover in every theme.** Two separate
  failures: the RAID "caused this" chips dipped below the minimum when their
  background darkened on hover, in the Meridian and Umber light themes; and the
  AI consent notice's policy link dropped below it because its hover faded the
  text itself. Purple contrast is now calculated against the background this
  text actually sits on, and the link's hover thickens its underline rather than
  fading it. A related fade on the Trends delete button was fixed with it.
- The highlighted row in the global search dropdown is legible in the dark
  themes. It was marked by tinting the text brand-navy, which on a dark
  background is all but invisible; the row is now marked by weight and an
  outline instead — the same cue the new link-picker dropdown uses.

## [0.202.2] - 2026-07-26 "Beukes"

A second batch of follow-ups from the 0.202.0 calendar overhaul.

- **The meetings band is now one keyboard stop instead of dozens.** Every
  meeting chip used to be its own tab stop, so a wide window with a daily series
  put around 65 of them ahead of the calendar grid. One chip is now in the tab
  order and the arrow keys move between the rest: left and right walk the chips
  in reading order, up and down cross to the nearest meeting at or after the
  same date in the neighbouring lane, and Home and End jump to the ends.
- **The all-series meeting list can be sorted** by title or by next occurrence.
  Clicking a header cycles ascending, descending, and back to the project's own
  order. Series with no next occurrence stay at the bottom in both directions
  rather than jumping to the top when the sort is reversed.
- The "caused by" picker in the RAID editor was rebuilt on the same component
  the task-link picker uses, which fixed two accessibility gaps in it: its
  search box had no name for screen readers, and every chip's remove button was
  announced identically, so they could not be told apart.
- Each lane of the meetings band is now named for screen readers, and meeting
  chips no longer swallow browser shortcuts such as Alt+Left for Back.
- Sorting the series list no longer recalculates every series' next occurrence
  on each click.
- Internal: the shared `EntityLinkPicker`, a pure `band-roving` keyboard model,
  and the first test coverage for the RAID caused-by field's wiring.

## [0.202.1] - 2026-07-26 "Beukes"

Follow-ups from the 0.202.0 calendar overhaul.

- **Meetings now appear in the activity log and support undo/redo.** Creating,
  editing and deleting a meeting series records an activity entry, and edits are
  undoable like every other register. Notably this makes de-recurring a series
  reversible: turning repeat off discards the series' skipped and moved
  occurrences, which previously could not be recovered.
- The meeting editor now says so up front, showing how many adjusted occurrences
  turning repeat off will discard.
- Escape during a keyboard absence *resize* announced "Move cancelled"; it now
  announces the resize.
- The meetings band's "truncated" banner no longer appears when the visible
  window was in fact complete, and its cell no longer claims to label its row.
- Internal: an empty timestamp cell no longer decodes to an empty string for
  absences and shifts, and Gantt stopped carrying its own copy of `addDays`.

## [0.202.0] - 2026-07-26 "Beukes"

### Added

- **Recurring meetings on the Resource Calendar.** A new calendar-event entity
  supports daily, weekly and monthly recurrence (including "2nd Tuesday of the
  month" style nth-weekday rules), with per-occurrence skip and move exceptions
  so a single instance of a series can be cancelled or rescheduled without
  touching the rest of it. Meetings render as a lane-packed band above the
  assignee rows, open in a dedicated editor, and have their own all-series
  list. Meetings persist across all six storage backends (JSON, CSV, Markdown,
  Turso single- and multi-project, and IndexedDB) and are a first-class export
  section, on by default.
- **Meetings do not sync to Outlook in this release.** The entity already
  stores `attendeeResourceIds`, `sendInvitations` and `outlookEventId` fields
  for a future release, but there is no UI yet to invite attendees or to push
  or pull meetings to/from Outlook — planned for 0.203.0.
- **Absences drag to reschedule, drag across rows to reassign, and edge-drag
  to resize** on the Resource Calendar, with a keyboard equivalent
  (`Alt+Arrow` to move, `Alt+Shift+Arrow` to resize, `Enter` commits,
  `Escape` cancels) and single-entry undo for both.
- Weekday labels and ISO week numbers on the resource-calendar header.

### Fixed

- Dragging an absence's start past its end date now pulls the end along with
  it instead of erroring.

## [0.201.0] - 2026-07-26 "Powers"

### Added

- **The AI assistant can read your project's live health.** A new `get_dashboard_snapshot`
  tool exposes the current RAG ratings (including whether each one was manually
  overridden), completion progress, earned-value figures and the budget rollup, so
  you can ask it things like "how are we tracking?" without opening the Dashboard.
  Money figures it can't honestly compute — because the cost basis isn't sound —
  come back as unknown with a stated reason, never as a silent zero.
- **Plan with AI (Resources → Planning).** Describe how you want work distributed
  across the team and one AI call proposes allocation cells for the planner grid.
  Every proposed cell is checked against your live workspace, converted into each
  resource's own storage unit against their real available capacity, and clamped
  to the same bounds the planner itself enforces — then shown to you as a
  current-value-to-proposed-value list for individual approval. Nothing is written
  until you approve it; only the cells you approve are applied, in a single pass,
  as one undo step.
- **`list_allocations`**, a read-only chat tool that reports the planner grid as
  it stands today: each cell's stored value, what that means in hours, and the
  capacity behind it.
- **`set_task_dependencies`**, letting the AI assistant wire up predecessor
  links (finish-to-start, start-to-start, finish-to-finish, start-to-finish)
  from chat. A link that would create a dependency cycle is refused and reported
  back rather than silently dropped.

## [0.200.0] - 2026-07-25 "Kadrey"

### Added

- **The burn-down follows the budget bucket chain.** A new pure
  `budget-bucket-chain.ts` resolves the buckets' `successorId` links into one
  chain, and the burn-down x-axis — on the Dashboard and in the Budget report —
  spans that chain's window instead of the whole resource-plan period.
- **A burn-down chain warning.** When the buckets were meant to form a chain but
  do not, a banner above the chart names the offending buckets and says the axis
  covers the whole plan period instead. Break reasons: more than one starting
  bucket, a loop, an unreachable bucket, a successor that no longer exists, a
  bucket with no start or end date, and a chain dated outside the plan. It stays
  silent when nobody chained anything — parallel buckets are the normal budget
  model, and a closed bucket's successor is the pre-existing spillover link, not
  a chain declaration.
- **A rich-text project status narrative.** The Dashboard status summary is now
  the shared lean rich-text editor (bold, italic, bullet and numbered lists,
  link) instead of a plain textarea. Stored HTML is re-sanitised where it is
  rendered, through a new shared `RichTextView` sink that the note log also
  uses. A legacy plain-text narrative is upgraded on read and only rewritten
  once you save, so an untouched project's stored bytes are unchanged.

### Changed

- **The "overloaded with overdue work" action opens that person's tasks.** Its
  Open button used to land on Resources → Workload; it now switches to Open
  Points filtered to that person with the health filter set to red. A new
  `open-tasks-for` CTA carries the person, and a new shared `action-cta-exec.ts`
  executes it for both the action row and the desktop-notification click. The
  person filter is matched case-insensitively against the live assignee options,
  and only the row-hiding filters are reset — your sort survives.
- The demo project's budget buckets are chained and staggered into a phased
  programme — discovery, then the platform build, the data migration, the capped
  SOW and the retainer — so the demo models a real chain. Its span still fills
  the whole plan window, so the axis is unchanged; what changes is the shape of
  the curve, which now reads as phased work rather than a flat glide.

### Fixed

- **The Markdown status codec no longer truncates a narrative at a newline.**
  Each status field is one list item, read back with a single-line regex, so an
  embedded newline silently cut away everything after it. Newlines now collapse
  to a space when the status is written.
- **Markdown shortcuts no longer discard what you type.** In the lean editor
  (status narrative, task and RAID notes) a leading `#`, `>`, a backtick, `~~`
  or `---` produced headings, quotes, code and strikethrough — nodes the lean
  sanitizer strips along with their text, so the formatting appeared on screen
  while the committed value was silently emptied, with no error. Those input
  rules are gone; the punctuation now stays literal text.
- **The narrative formatting toolbar applies formatting again.** Its buttons
  took focus from the editor on mousedown, so a commit-on-blur consumer
  re-rendered between mousedown and mouseup and the click never fired.
- **Clear empties the narrative editor.** It left the old text behind, so the
  next keystroke brought it back.

## [0.199.0] - 2026-07-25 "Budrys"

### Added

- **Created date column.** Tasks now record when they were created; the
  column is sortable and off by default (enable it in the column config).
  Existing tasks are backfilled from their last-update date.
- **Hide externals.** An Open Points toggle hides tasks owned by external
  resources and removes their values from the assignee, group and label
  filters.
- **Kanban person swimlanes.** A third Open Points view mode: status columns
  crossed with person rows. Drag a card into someone's lane to reassign it
  and set its status in one move; a per-card person select is the keyboard
  equivalent. Jira-synced tasks stay read-only. An add-lane picker pulls in a
  person who has no work yet.
- **The AI assistant can toggle hide-externals and switch to the swimlane
  view** through `update_settings`.

### Changed

- Task storage gained a `createdDate` column across CSV, Markdown and both
  Turso schemas; existing Turso databases self-heal on the next save.

## [0.198.0] - 2026-07-24 "Abraham"

### Added

- **Suggested chat prompts stay available all session.** The AI Assistant's
  prompt-suggestion chips were extracted into their own component and now
  render in a persistent strip below the output, instead of only appearing on
  an empty transcript.

### Changed

- **New Knowledge links default to the project library.** The add-link target
  now defaults to "Standalone" (the project's Knowledge library) instead of an
  empty placeholder, so an entry attaches to the project by default; linking to
  a task stays optional. The default also survives Cancel + reopen.
- **The no-project landing-page logo follows the active theme.** It now reads
  the active scheme's branding logo (with a slogan-aware alt text and width
  cap, mirroring the sidebar/header), instead of a hardcoded mark.
- **The time-booking apply-to-budget bar is a cleaner card** — an outline card
  with the shared button styling, replacing the filled block.

### Fixed

- **Time bookings now remember the last fetched customer and projects.**
  `Workspace.timelogLinks` was omitted from the autosave (both the save
  payloads and the autosave effect's dependencies), so the fetched scope was
  never persisted and the picker came back blank after a reload. It is now
  saved on every write path; a refresh reloads the last scope automatically.

## [0.197.0] - 2026-07-24 "Turtledove"

### Added

- **Link tasks to a budget bucket and set a manual percent-complete override.**
  The bucket editor gained a task-link picker (reusing the same chip picker as
  the RAID/Change linked-tasks fields) and an optional manual "% complete"
  field. The manual value, when set (including 0), always wins over the
  linked-task derivation — a PM's assessment beats a task count.
- **A pure earned-value engine.** `budget-earned-value.ts` derives a bucket's
  percent-complete (manual override first, else the share of linked tasks
  that are finished — Done or Cancelled; `null` when neither is available)
  and its earned value (budgeted cost × percent-complete, `null` when
  progress is unknown — never a guessed 0% or 100%).
- **A "Cost performance" (CPI) tile in the Budget panel**, alongside Margin,
  Burn and Consumption. Unlike the pre-existing burn-rate tile (now labelled
  "Cost burn"), this is the real EVM cost-performance index — earned value ÷
  actual cost. It renders "—" whenever earned value or cost isn't knowable
  (missing progress signal, unpriced rates) instead of showing a misleading
  index, matching the panel's established anti-approximation stance. At the
  project level the rollup is all-or-nothing: if any budgeted bucket's
  progress is unknown, the whole-project CPI shows "—" rather than summing a
  partial figure.

### Changed

- `BudgetBucket.taskIds` and `BudgetBucket.percentComplete` are now persisted
  across all six write paths (JSON, CSV, Markdown, Turso single-tenant,
  Turso multi-tenant, IndexedDB). Both are sparse-emitted, so a bucket that
  never sets them stays byte-identical on round-trip.
- **Sample workspace consolidated to JSON-only.** `sample-workspace-small.json`
  is now the sole hand-curated master; the `.md` and `.csv` sample artifacts
  and all `.sqlite3` sample databases were removed. The generator
  (`scripts/generate-sample-workspace.ts`) now reads the JSON master directly
  and emits only the `-big`/`-huge` scaled JSON tiers.

## [0.196.0] - 2026-07-24 "Emrys"

### Added

- **A dated rich-text note log on tasks and RAID items.** Both entity types now
  carry a running note log, managed through a shared draggable, non-modal Notes
  window that leaves the app interactive underneath. You can add, edit and delete
  notes; each note is authored as your configured self resource, and editing or
  deleting a note is limited to its own author. Notes with no author (e.g. seeded
  or imported) are claimed by you on first edit. Pressing Enter commits a note
  (Shift+Enter for a new line).

### Changed

- **The task "Notes" free-text field is promoted to a rich "Description".** The
  field now accepts formatted (sanitized) HTML instead of plain text, and the
  Open Points table shows a description preview alongside a note-count badge
  column linking to the note log.
- Task **Description ↔ Jira description round-trips as plain text.** Jira stores
  descriptions as ADF, so rich formatting entered in the app (or arriving from
  Jira) is flattened to plain text on sync — the text content is preserved, the
  formatting is not.

## [0.195.3] - 2026-07-23 "McGuire"

### Fixed

- **The dashboard "Budget burn" card showed the burn-down chart as "No budget
  configured" whenever budget hours followed the plan.** `computeBurndownSeries`
  read the raw stored per-period `budgetHours` map, but with *budget hours follow
  plan* enabled a staffed row's stored map is empty — its hours derive from live
  resource capacity. So the budget report showed real hours while the burn-down
  summed to zero and blanked. The burn-down now derives budget hours through the
  same `effectiveBudgetHours` rule the report uses (over each bucket's active
  periods), so its totals match the report. It needs the resource list, workday
  hours, holidays and absences, which both callers now pass. (T&M, no spillover:
  the burn-down still models neither fixed-price amounts nor predecessor
  spillover.)

- **AI Assistant replies rendered fenced code blocks and tables as raw text.**
  The chat markdown renderer dropped ```` ``` ```` fences and GFM pipe tables, so
  they surfaced with literal backticks and pipes. Both now render — code blocks
  verbatim in a monospace block, tables as real tables — still dependency-free
  and auto-escaped (a reply is never treated as HTML). A pipe inside an inline
  code span no longer over-splits a table row; protocol-relative link URLs
  (`//host`) are rejected as untrusted.

### Added

- **Resource directory: a "Hide external" toggle.** Filters external people out
  of the directory table; remembered per device.

### Changed

- The chat attach and dictation-microphone buttons use the shared Heroicons set
  (paper-clip, microphone) instead of emoji, matching the rest of the chrome.

## [0.195.2] - 2026-07-23 "McGuire"

### Fixed

- **A blended discipline with an unpriced grade was costed at a diluted rate
  and presented as sound.** In blended planning a discipline's rate is the mean
  of its grades' rates. `Role.internalRate` is a required number, so `0` is the
  only representation of "nobody has priced this grade" — and averaging that `0`
  in produced a rate nobody entered (a priced grade at 100 beside an unpriced one
  yielded 50). That figure passed every downstream guard, so a bucket staffed
  entirely by the unpriced grade reported a plausible but wrong cost with no
  warning. The internal blend is now *poisoned*: if any grade of the discipline
  is unpriced, its cost reads as unknown rather than diluted. A per-bucket
  internal-rate override still wins over the blend and clears the poison. (The
  external mean carries the same dilution and is deliberately left for its own
  slice — gating it cascades into revenue, consumption and T&M win/loss, which
  are ungated by design.)

### Changed

- **Every "cost, margin and burn cannot be shown" state now explains itself
  instead of showing a bare dash.** The two internal booleans that encoded this
  became one reason (`no allocations` · `no internal rates` · `hours at a zero
  rate` · `unpriced blended grades`), so each budget card and the project rollup
  render the message that actually applies: an empty bucket is told to add a
  role or discipline line, a partly-priced blend names the disciplines to price,
  and the old "set them on the rate card" text no longer appears on a bucket that
  has no roles at all. The knowability verdict and the message can no longer
  drift apart — they derive from the single reason.

## [0.195.1] - 2026-07-21 "McGuire"

### Fixed

- **An unstaffed fixed-price bucket reported a 100% margin and a full win.**
  A regression introduced by 0.195.0's own fix. Suppressing the "no internal
  rates" notice for a bucket with no allocations was correct — it has no roles
  to rate — but the same flag also licensed the cost FIGURES. A fixed-price
  bucket with a contract amount and no allocations then computed
  `revenue - 0` and rendered a green 100% margin and a full win, on work nobody
  had started; the project rollup inherited it. That is the exact failure
  0.195.0 set out to remove, reached through zero *rows* rather than zero
  *rates*, and every fixed-price bucket starts empty.

  Suppressing the notice and licensing the figure are two decisions, so they are
  now two flags: `costIsKnowable` (rows **and** a rate — gates margin, burn and
  fixed-price win/loss) and `ratesAreMissing` (rows but no rate — gates the
  notice). Three states, two questions.

  The gap was in the fixture, not the reasoning: the tests covering the empty
  bucket used a T&M fixture, where revenue is also 0, so `pct(0, 0)` returns
  null and the misleading figure never renders. Only fixed-price exposes it.

- **A project containing an unstaffed fixed-price bucket reported a margin too.**
  The same defect one layer up, and the more likely one to be seen: `revenue`
  and `cost` are summed across *every* bucket, so one uncostable bucket
  contaminates the total — and the project flag was a `.some()`, which declared
  that total knowable as soon as any *other* bucket happened to be rated. An
  unstarted €50k contract beside one active bucket rendered a green 98% project
  margin with no caveat. The project total is now knowable only when something
  costable contributes to it **and** nothing uncostable contaminates it;
  zero-revenue buckets are exempt so an empty scratch bucket cannot blank a good
  margin.

  Gating the bucket display was never enough on its own — the arithmetic
  feeding the aggregate needed the same treatment.

- **A partly-rated bucket reported a confidently wrong margin.** One rated row
  vouched for the whole bucket, so hours booked against an *unrated* role were
  costed at zero while every flag reported a sound figure: 40 real hours gave
  revenue 6,000, cost 0, margin 100%, no dash and no notice. Unlike the cases
  above this was not an unknown shown as an ideal but a wrong number shown as a
  genuine reading — reachable whenever a new grade reaches the rate card before
  its internal rate does. A row now makes its bucket uncostable when it books
  hours at no rate, which is exactly when it corrupts the total; an unrated row
  with no hours contributes nothing and no longer blanks a sound figure.

- **The Budget Report's detail table was ungated.** The summary tiles above it
  were fixed; the table beneath them was not. An unstaffed fixed-price bucket
  printed a 100% margin and a full-contract win there, and the phantom margin
  fed the column sort — putting the fabricated row at the top, where a PM
  scanning for the worst margin looks first.

- **The report's Win/Loss column sorted on the phantom figure too.** The margin
  sort key was gated when the detail table was fixed; the Win/Loss key beside it
  was not. An uncostable bucket's win/loss is revenue minus zero — the whole
  contract — so sorting descending put a row *displaying a dash* above every
  real win, which is where a PM scanning "who is winning the most" looks first.

- **`package.json` was left at 0.194.0** while `version.ts` moved to 0.195.0.
  Both are bumped together here.

## [0.195.0] - 2026-07-21 "McGuire"

### Fixed

- **A bucket whose plan exactly hit its budget was scored red.** `computeBudgetReport`
  accumulates `budgetHours` as a per-row subtotal and `plannedHours` as a flat
  running total. With *budget follows plan* on and every row resourced these are
  the **same sum**, but the differing association order makes them differ by a
  few ULP — real values, `225.91519999999999868` against `225.91520000000002710`.
  `ratioHealth`'s strict `>` then read that 6e-14 h as an overrun. The band
  comparisons now carry a relative tolerance (`RATIO_EPSILON`, 1e-9) — orders of
  magnitude above double noise and far below any real overrun.

- **An exact hit could never be green, and the badge often compared a number
  with itself.** `ratioHealth` models *consumption*, where reaching 100% means
  the budget is spent and must stay amber; plan-vs-budget asks the opposite
  question, where hitting 100% is the goal. Plan adherence moved to its own
  `planVsBudgetHealth` (at or under budget is green) applied to only the two
  plan-vs-budget sites — the other eleven `ratioHealth` call sites are
  consumption and are unchanged. When the budget genuinely *is* the plan the
  badge is suppressed entirely, since it can only ever restate equality.

- **A 100% contribution margin was reported when cost could not be computed at
  all.** Cost and budgeted cost both derive from `internalRate`; with no rate
  card `role?.internalRate ?? 0` yields 0, so margin became `revenue - 0` and
  scored a perfect green. The panel claimed ideal profitability *precisely
  because it knew nothing*. Margin, cost burn and fixed-price win/loss now read
  "—" with no RAG when cost is unknowable, and a notice points to the rate card.
  A T&M bucket's win/loss runs on external rates and stays a real figure.

- **The consumption tile printed a percentage of one quantity above the money
  value of its complement** — a consumed percent over the *remaining* amount.
  The amount is now the consumed value, matching its own percent; the remainder
  was already carried by win/loss.

- **A closed period that booked nothing scored green.** Correct for a period
  that has not happened yet, misleading for one that has ended. A new
  `cellHealth` scores an empty *closed* period amber; a future period, and a
  period ending today, stay green.

- **Derived plan hours rendered as raw floats.** A mirrored cell showed values
  such as `10.559999999999999`, which the narrow input truncated mid-number.
  Rounded for display only — stored and aggregated values are untouched, and
  editable cells are left alone so rounding cannot fight the user mid-type.

### Changed

- **"Cost performance (CPI)" is now "Cost burn".** The tile computes budgeted
  cost over cost to date, with no percent-complete term — early in a project it
  reads high purely because little has been spent, which is not what a Cost
  Performance Index means. The label and hint now say what it is, and the hint
  states plainly that it is not an EVM index. This also frees the name for a
  genuine earned-value index.

- **The per-period grid cell labels its own field "Budget", not "Plan".** The
  cell writes `budgetHours` and its tooltip already read "Budgeted hours for
  this period", while the bucket header's "Plan (h)" is a different quantity.
  One word, two meanings, one view.

## [0.194.0] - 2026-07-21 "Stapledon"

### Fixed

- **Timelog actuals are attributed per role line, not dumped on the first one.**
  Applying bookings to a budget previously folded a bucket's whole period total
  into `allocations[0]`, so `computeBucketReport` costed **every** person at the
  first role's rate. Actuals cells now carry an optional `byResource` breakdown
  and each person routes by their allocation's `resourceIds`, else their
  directory role (blended buckets: that role's discipline). Hours that match no
  line — an unlinked person, no directory role, a role absent from the bucket —
  are **withheld** and surfaced with both a bucket count and the net withheld
  hours, rather than costed at some other role's rate.

  Three rules make this safe, each pinned by a test that fails if it moves.
  Externals are capacity-only, so the directory check runs **before** the
  explicit `resourceIds` match — a hand-linked external must never be costed
  internally. A period is "owned" (and its other lines zeroed) only when a
  **non-zero** booking routed there, because a +4/−4 credit correction nets to
  zero and says nothing about the period. And a period whose hours were entirely
  unattributable is skipped rather than zeroed, so an upgraded user whose cached
  cells predate `byResource` does not lose every figure in one click.

  Because `actualHours` is hand-editable, applying can overwrite a number a
  person typed. The confirm step therefore **itemises every row** it will write
  (bucket · line · period · current → next) instead of showing a bare count, and
  refuses to apply at all if the budget changed while the preview was open.

- **A failed digest email no longer reports success.** The mail sender now
  resolves only when Graph actually accepted the message and throws on every
  other outcome, so "Digest email sent." can no longer appear with nothing in the
  mailbox. Its error text carries neither the recipient nor the token, because it
  reaches the diagnostics ring.

- **Emailing a digest no longer reschedules it.** `generate()` took one flag that
  conflated three things, so emailing had to advance the cadence just to get its
  AI narrative — clicking Email with the feature disabled pushed the next digest
  out a full week. The flags are now independent (`advance` · `notify` ·
  `narrative`), and a cached narrative-less digest is regenerated for the email
  when a narrative is actually possible.

- **Double-clicking Email sent twice.** The guard was the `busy` state, which
  `generate()`'s own `finally` cleared mid-flight; it is now a ref set
  synchronously before the first await.

- **The ResourcePicker ✕ clears the whole field.** It previously dropped only the
  foreign key, leaving the same name rendered — so the sole visible effect was
  the button vanishing, and the control read as dead. It now clears name, email
  and link together, renders whenever there is anything to clear, and marks a
  dangling link (resource deleted) with a warning glyph rather than colour alone.
  Picking a person in the stakeholder editor now adopts their email address,
  which was silently dropped.

- **Filtering Open Points by a value that then disappears no longer hides every
  row.** Editing the last task carrying a filtered-for assignee, group or label
  removed the option while the filter kept pointing at it: the table went empty
  while the control, left with no matching option, fell back to reading "All".
  An unmatched value now resolves to "All" for both the rows and the control from
  a single source, so the two cannot disagree — and the raw selection is kept, so
  undoing the edit restores the filter.

### Changed

- **Ten-item UI batch.** The Ask-Claude menu drops its attachment prompt (there
  is no attach control there; chat keeps it). Workload gains the Hide-external
  filter Planning already had. Toolbars across Workload, Gantt and Activity now
  share one order — destructive and integration actions first, then a contiguous
  Print · reset-columns · reset-size group — and the Gantt column reset stops
  wearing the reset-size icon. The floating Help window gains a reset-size
  control. Budget's Actual label no longer collides with its tooltip. Table
  filters show a single clear ✕ instead of two in Chrome/Safari and one in
  Firefox.

- **Removed a wrong Turso warning.** Settings claimed a region-qualified host
  (`<db>-<org>.aws-eu-west-1.turso.io`) would be rejected and told users to strip
  the region segment. That is a valid, officially-issued URL — it is what
  `turso db show` prints — so the advice was wrong and is gone.

## [0.193.0] - 2026-07-20 "Strugatsky"

### Added

- **Insights → action loop (SP4): the digest.** The Insights view now opens with a
  rolling seven-day summary card — how many insights fired, how many you acted on,
  how many are open right now, plus two lists: what **resolved after you acted**
  and what **got worse after you acted**. This closes the loop the first three
  slices opened, and fixes an SP3 gap: an acted→resolved win was immediately
  hidden behind the History toggle, so the one thing worth seeing was the one
  thing you could not see. Wins now surface where the work happens.

  Pure i18n-free `insights/digest.ts` owns `computeInsightDigest(insights, today,
  windowDays?)`. The window is inclusive at both ends (seven days = today plus the
  six prior), computed from a UTC-midnight parse with no clock in the module.
  Future-dated events are excluded so a skewed clock or an imported record cannot
  inflate the counts, and an unparseable date yields an empty digest rather than
  throwing. `openNow` is deliberately **not** windowed — it is a current state,
  not this week's news — so the card separates it visually from the two windowed
  counts. The digest adds **no persisted field and no backend write path**: it is
  pure derivation over timestamps SP1–SP3 already store.

### Changed

- **Background AI recommendations run on a cadence you set.** Previously a fixed
  15 minutes; now `settings.ai.insightRecommendationIntervalMinutes`, defaulting
  to **60**, adjustable in Settings → AI whenever background recommendations are
  enabled. Because each tick can make billed API calls, every path to the value
  goes through one clamp (`clampInsightRecInterval`, whole minutes in [15, 1440])
  — the sanitizer on load, the settings input on edit, and the runner on read —
  so a directly-typed or tampered value can never drive an unbounded call rate.
  The runner's mount tick and its interval now live in two separate effects, so
  changing the cadence re-arms the timer without spending an extra billed round.

### Fixed

- A resolved insight carrying a `worsened` outcome could be counted as both a win
  and a regression in the digest. Resolved means the condition cleared, so it is a
  win. Unreachable in-app, but `sanitizeInsights` re-derives direction from
  baseline/current and admits the shape from an imported or hand-edited blob.

## [0.192.0] - 2026-07-20 "Pullman"

### Added

- **Insights → action loop (SP3): outcome measurement.** Acting on an insight now
  records the one number that insight is about (`metricAtAction`), and a later
  reconcile measures the live number against that baseline — labelling the result
  **improved / unchanged / worsened** with the delta. This closes the loop the
  first two slices opened: SP1 surfaced problems, SP2 proposed fixes, SP3 answers
  whether the fix actually worked. Pure i18n-free `insights/outcome.ts` owns the
  per-type metric map (`milestoneSlip → daysOverdue`, `overdueTrend → current`,
  `stalledWork → count`, `budgetVariance → variancePct`,
  `raidAging → daysSinceUpdate`; every metric is lower-is-better) plus the
  extraction, snapshot and comparison helpers.
- **Baseline captured on ANY act.** Both the manual **Act** control and an applied
  AI recommendation route through one shared `metricAtActionPatch` helper, so
  outcomes cover all user action rather than only AI-driven fixes. The first act
  wins — a re-act never overwrites the original "before" value.
- **Auto-resolve is now labelled.** An acted insight whose condition clears was
  already auto-resolved; it now carries an `improved` outcome. That case is
  deliberately **direction-only, with no magnitude**: four of the five detectors
  are threshold-gated (stalled work stops firing below 3 items, budget variance
  below 10%, RAID aging below 7 days, overdue-trend once it stops growing), so
  "cleared" means *below threshold*, not zero — quoting a number there would
  overstate the win. The badge reads "Resolved since you acted".
- A re-firing insight drops **both** its stale outcome and its stale baseline: a
  recurrence is a new problem instance and gets a fresh "before" value, so a
  months-old baseline can never be used to measure today's recurrence.
- **Outcome badge** in the Insights view: a coloured dot carries the direction
  (non-text, so it stays AA-legible in every theme) beside muted wording that
  states the result on its own — never colour-only. EN + DE.

### Changed

- **Recommendation prompts now see the linked entity.** The AI recommendation
  context previously always read "(no linked entity)"; it now includes a bounded
  digest of the milestone or RAID row being fixed — including the existing
  **mitigation plan**, so the model stops re-proposing a fix that is already in
  place. The RAID owner resolves through the live-name helper rather than the
  cached string, so a renamed resource can't leak a stale name into the prompt.
- **A rejected recommendation is no longer a dead end** — the *Recommend fix* CTA
  returns on a dismissed suggestion so a different proposal can be generated,
  under the same AI/popout gating as the first one.

### Fixed

- Dropped a vestigial `| null` from `runInsightRecommendation`'s return type (every
  failure path throws) and the redundant null checks at its call sites.
- Removed an unused injected clock argument from the insight recommendation
  background runner.
- Removed an unreachable outcome-badge mount from the dashboard insights card: the
  card renders only `active`/`acknowledged` rows while outcomes exist only on
  `acted`/`resolved` ones, so the branch could never execute.

## [0.191.0] - 2026-07-20 "Le Guin"

### Added

- **Insights → action loop (SP2): proactive AI recommendations.** An insight can
  now carry an AI-proposed, *executable* recommendation. Claude proposes a
  concrete set of tool calls that resolve the insight; you review them as a
  plan-then-apply diff and apply them through the existing chat `runTool`
  dispatcher (every value re-sanitized per entity). Pure `insights/` engines:
  `recommend.ts` holds the forced-tool contract and re-grounds every entity id
  against the live workspace (a hallucinated id can never reach a tool),
  `recommend-context.ts` builds the per-insight digest, `recommend-call.ts`
  routes the single forced call through the shared never-log envelope, and
  `recommend-plan.ts` builds the diff preview by reusing the inline-ai-edit
  descriptor engine.
- **Two triggers, one generate path.** A per-insight **Recommend fix** button
  generates on demand; an opt-in `ai.insightRecommendations` background runner
  (default off, mirrors scheduled jobs) proposes recommendations for active
  insights while the app is open — serial, capped per tick, and never logging
  the key or response body. The recommendation and its applied/rejected outcome
  persist on the insight (riding the existing insights blob — no new backend
  path, byte-stable when empty) so the record survives a background proposal and
  seeds later outcome measurement.
- **Overdue-trend insights now fire.** The SP1 overdue-trend detector, inert
  pending a prior count, now reads the per-project landing-state overdue
  snapshot, so a rising overdue count surfaces an insight.

## [0.190.44] - 2026-07-20 "Pinsker"

### Added

- **Insights → action loop (SP1).** The app now surfaces deterministic,
  rule-based project insights and gives each a lifecycle you can act on. Pure
  `insights/` engines — `detectInsights` runs five detectors (milestone slip,
  stalled/no-progress work, budget aging, RAID aging, and an overdue-trend
  detector that is inert in SP1 pending a prior-overdue count to compare
  against) and `reconcileInsights` merges freshly-detected signals into the
  stored record, deduping by a stable key and preserving each insight's
  lifecycle state (active → acknowledged / acted / dismissed → resolved).
- **Persisted, exportable insight record.** Insights live in a
  `Workspace.insights` JSON blob written across all six storage backends
  (JSON / CSV / Markdown / Turso single + tenant / IndexedDB) and gated by a new
  default-off `insights` export section — an empty record stays byte-stable, so
  no golden fixtures change. A debounced detect→reconcile runner in
  `task-manager` refreshes the record (hydrated, non-popout only) via a
  functional `setInsights` updater whose content key excludes lifecycle fields,
  so acting on an insight can't re-trigger a detection loop.
- **Surfaces.** A Dashboard insights card and a dedicated **Insights** view (an
  Overview sub-child of the Dashboard; not Turso-gated) let you review, act on,
  dismiss, or resolve insights. The assistant is insights-aware — a volatile
  insights prompt block is appended to the chat context after the cache
  breakpoint so it reflects the live record without breaking prompt caching.

## [0.190.43] - 2026-07-19 "Pinsker"

### Added

- **Per-project Table/Board view mode.** The Open Points view mode joins the
  "This project" appearance overrides (alongside dashboard density and view-hint
  banners). The pane's own Table/Board toggle is now scope-aware: while a project
  has the appearance override on it writes the per-project store, otherwise the
  device default — so a per-project view no longer snaps back when toggled. With
  no override, behaviour is unchanged.

## [0.190.42] - 2026-07-19 "Pinsker"

### Added

**Per-project setting overrides.** A new **"This project"** section in Settings lets a project override settings that are otherwise per-device, each behind a "Use device default | Override for this project" toggle:

- **Policy overrides** — next-actions ranking weights, notification lead times / channels / RAID-review interval, and timezone (display + additional zones) — **travel with the project** (persisted in a new `Workspace.settingsOverrides` blob across all six storage backends; excluded from exports). They drive the Action-Center ranking, all reminders, and the day-boundary / timezone logic.
- **Appearance overrides** — dashboard density and per-view hint banners — are **per-device-per-project** (local, reactive via `useSyncExternalStore`).

A pure `resolveEffectiveSettings(device, policy, appearance)` merges override-else-device; with **no override every read is identical to before**. Theme/scheme and the Open Points table/board mode are intentionally not per-project (the latter keeps its own in-pane toggle).

## [0.190.41] - 2026-07-19 "Pinsker"

### Added

**Standalone Knowledge-library items.** The Knowledge view can now hold items
that live on their own — a document, a Confluence page, or any web URL — instead
of only aggregating links attached to tasks/RAID/changes/etc. Linking a
standalone item to a task is an optional second step, and an item can link to
**multiple** tasks.

- New persisted `Workspace.knowledgeItems` field (each item is a knowledge link
  plus an optional `taskIds[]`), round-tripped across all six storage paths
  (JSON · CSV · Markdown · Turso single · Turso multi-tenant · IndexedDB) and
  **included in exports** via a new `knowledgeItems` export section (default
  off). An items-less workspace stays byte-identical (no section emitted).
- The Knowledge panel gains a "Standalone item" add mode (type · name · URL +
  an optional multi-task picker) and a "Knowledge library" card grid with
  per-item remove and an inline multi-task link editor.

**AI `update_settings` tool.** The assistant can adjust a **safe subset** of app
settings on request: dashboard density, per-view hint banners, the Open Points
table/board mode, which feature modules are enabled, and next-actions ranking
weights. Every value is re-validated and clamped through the same coercers the
settings UI uses (`sanitizeFeatures`, `NEXT_ACTIONS_FIELD_COERCE`); API keys,
secrets, storage, and integration config are **never** reachable, and the tool
is refused in read-only pop-outs.

### Changed

**Internal identifier cleanup.** The last `lop`/`LOP` identifiers left after the
`aipm-cockpit` rename were renamed: the Turso write-lock (`aipm-turso-write:`),
the diagnostics devtools global (`window.__aipmDiag()`), and the Markdown tasks
heading (`# AIPM Tasks`). The Markdown decoder no longer accepts the legacy
`# LOP Tasks` heading.

### Removed

**Completed storage migration.** The one-time `lop-app`→`aipm-cockpit`
localStorage/IndexedDB rename migration (`storage-migration.ts` and its boot
duplicate) has served its purpose and is removed.

## [0.190.40] - 2026-07-19 "Pinsker"

### Changed

**Heroicons for UI chrome.** The app's ~69 hand-rolled inline `<svg>` chrome
icons are replaced with [`@heroicons/react`](https://heroicons.com) components
(`@heroicons/react/24/outline`) for a consistent, maintained icon set.

- **Scope:** nav sidebar (all 33 `AppView` glyphs), top bar, dropdown menus,
  panel toolbars, action buttons, and the Jira read-only/two-way badges.
- **Left hand-rolled:** data-visualisation graphics — the completion sparkline,
  Gantt bars/dependency arrows/milestone diamonds, trend + burndown charts, and
  the relations/info-flows node graphs (these are art, not icons).
- **Bespoke glyphs** with no clean heroicon (the ⋮ column-resize grip, the 6-dot
  drag handle, and the Gantt critical-path / baseline / inline-milestone toggles)
  are force-fit to their nearest heroicon.
- Every icon keeps `aria-hidden` and its original size/rotate/opacity/spin
  classes; icon-only buttons keep their accessible names. No behavioural,
  serialization, or palette change (heroicons render `currentColor` only).

## [0.190.39] - 2026-07-19 "Pinsker"

### Changed

**Consolidation sweep (Tier E)** — the last real duplication tail after the DS
and Tier A–D programs. All behavior-preserving; new shared modules, no feature
or serialization change.

- **`device-store.ts` JSON envelope.** `readDeviceJson`/`writeDeviceJson`/
  `removeDeviceKey` centralize the per-device localStorage SSR-guard + try/catch
  parse/stringify boilerplate that ~14 stores hand-rolled (saved/panel/reports
  views, landing-state, search-recents, view-hints, calendar-sync-baseline,
  timelog-actuals, digest-state, action-snooze, contacts, learning, and the
  read paths of scheduled-jobs/operating-guide). Each store keeps its own
  validation/cap/dedupe. `reminder-snooze` (raw number, not JSON) left as-is.
- **`capped-list-store.ts` factory.** `createCappedListStore` builds the
  validated-load / `max-id+1` add / remove / rename / cap-slice CRUD on top of
  the device-store envelope; `saved-views` and `reports-views` adopt it.
  `panel-views` (per-view cap) and `search-recents` (dedupe) stay bespoke.
- **`ai-forced-call.ts` — one audited Anthropic forced-tool envelope.** The
  duplicated never-log fetch+throw path (scheduled-job analysis, weight
  suggestion, task dedup, meeting report, digest narrative, project proposal)
  is now a single `runForcedToolCall`; each caller keeps its own parse/ground.
  A secret/body-leak fix now lives in one place instead of six. The multi-turn
  chat loop (`callClaude`) is deliberately not folded in.
- **`EditModalShell` adoption.** The absence / milestone / resource edit-modals
  stopped hand-rolling the resizable/draggable panel + header and now use the
  shared shell (change/raid/stakeholder already did). Shell gained defaulted
  `widthClassName`/`formClassName` props so existing adopters stay byte-identical.
- **Smaller extracts.** `guardTurso` preamble helper (`use-storage-turso-ops`),
  `useTaskPickerOptions` (change/raid edit-modals), `useDraftState` (absence/
  milestone/resource edit-modals), `EntityPaneCalendarHintsProps` interface
  mixin (change/raid/stakeholders panes), and jira `parseIssueFields`
  (create/update issue routes — SSRF guard untouched).

## [0.190.38] - 2026-07-19 "Pinsker"

### Changed

**Consolidation sweep (Tier D)** — the final consolidation follow-up. Internal;
one one-time reset noted below.

- **`useColumnManager` composes the shared hooks.** The Open Points table's
  column state hook stopped hand-rolling its column widths / debounced persist /
  drag-resize (now the shared `useColumnResize`, tableId `"open-points"`) and its
  column-config dropdown outside-click/Escape dismiss (now the shared
  `usePopoverDismiss`); it keeps only the hidden-columns set. ★ Because the width
  storage key is now tableId-scoped (`…:col-widths:open-points`), a previously
  saved Open Points column-width layout resets to defaults once (widths are
  re-draggable from there; other tables unaffected).
- **`IconButton` gains a `bordered` variant** that codifies the quiet
  bordered-box recipe the toolbar reset icons already used verbatim.
  `ResetSizeButton`, `ResetColWidthsButton`, and the Gantt name-column reset
  button now render through it instead of hand-rolling the class.

## [0.190.37] - 2026-07-19 "Pinsker"

### Changed

**Consolidation sweep (Tier C)** — the moderate cross-file dedup follow-up to
Tier A+B. Behavior-neutral; internal only.

- **Stakeholder / RACI chips → `Badge`:** the stakeholder table's category /
  influence / interest chips dropped their local hand-rolled `Chip` (a
  reimplementation of the `Badge` primitive) and use `Badge` directly. The RACI
  "Accountable missing/multiple" amber warning — duplicated verbatim in the RACI
  panel and the stakeholder report — is now one shared `RaciAccountableWarning`.
- **Action-Center popovers:** escalate / reschedule / rebaseline shared an
  identical trigger-button + `PopoverPanel` scaffold (with the ARIA +
  `stopPropagation` the row click-guard depends on); that wrapper is now one
  `ActionPopoverTrigger`, and their four identical confirm buttons share a
  `POPOVER_CONFIRM_BTN` class const.
- **Outlook import modals:** the contacts and calendar import modals shared a
  near-verbatim multi-select + modal chrome. The selection state is now the
  shared `useImportSelection` hook and the chrome is the shared
  `PickListImportModal` shell (per-row content stays per-modal). Their pick-list
  checkboxes also adopt the shared `Checkbox` primitive.

## [0.190.36] - 2026-07-19 "Pinsker"

### Changed

**Consolidation sweep (Tier A + B)** — primitive adoption and pure deduplication
uncovered by a post-DS-program consolidation audit. No behavior change beyond the
noted accessibility fixes; internal only.

- **Accessibility fixes (via primitive adoption):**
  - The RAID / Change / Milestones / Stakeholders / Resource-directory bulk-select
    checkboxes (select-all + per-row), plus the History compare and Version-diff
    restore checkboxes and the Time-bookings select checkboxes, now use the shared
    `Checkbox` primitive. This replaces a hand-rolled class that set the inert
    `text-ui-dark-blue` (which does nothing on a checkbox) with the real
    `accent-ui-dark-blue` + a visible focus ring. The History / Version-diff /
    Time-bookings checkboxes, previously native-styled, also gain the standard
    rounded-border box for visual consistency.
  - The task-row dependency editor popover now renders through the shared
    `PopoverPanel` portal, so it can no longer be clipped by the table's scroll
    container; its pencil trigger uses the `IconButton` primitive.
- **Primitive swaps:** task-row priority pill → `Badge`; Open Points / workspace
  reset buttons → `ResetSizeButton`; the Action-Center learning pill → `Badge`; the
  resource picker's outside-click → the shared `usePopoverDismiss`.
- **Pure deduplication (no behavior change):**
  - The Turso `txt` / `int` / `rowObjects` SQL helpers, copied across eight
    out-of-workspace schema modules, are now single-sourced from `turso-schema`.
  - `scheme-contrast` reuses the colour math (`hexToRgb` / `relLuminance`) from
    `scheme-tokens` instead of re-implementing it.
  - The RAID and Change registers share one `groupByLinkedTaskIds` index builder.
  - The edit-modal chip pickers share one `filterPickerOptions` helper.
  - The inline-AI edit popover reuses the shared `useFocusTrap` (extended with an
    optional initial-focus target) instead of a hand-rolled Tab trap.

## [0.190.35] - 2026-07-19 "Pinsker"

### Changed

**Modal accessibility follow-ups** — post-adoption fixes surfaced by the 0.190.34 review:

- **Shared `Modal` seeds focus on the first focusable child** instead of the dialog root. The root is `tabIndex=-1` and carries no focus ring, so a keyboard user could land focus on the un-ringed backdrop (WCAG 2.4.7); focus now starts on a real control (still overridable via `initialFocusRef`, still falls back to the root only for a panel with no focusable content).
- **Comm send-preview locks dismissal while sending.** The Graph send keeps running and still reports its outcome, so Escape/backdrop/Cancel no longer dismiss the modal mid-send, where they would have falsely implied the email was cancelled. Cancel is disabled while busy. To keep that lock from ever becoming a keyboard trap (WCAG 2.1.2) on a stalled network, every Graph mail POST is now bounded by a 30s abort timeout, so the send always settles and the lock releases.
- The **Send button now reports `aria-busy`** and swaps to a "Sending…" label while a send is in flight (was a silently-disabled button).
- The dialog is **named via its visible heading** (`aria-labelledby`) rather than a duplicate label string.

## [0.190.34] - 2026-07-19 "Pinsker"

### Changed

Design-system **`Modal` adoption** — migrated the last hand-rolled dialog panel, the communication send-preview modal, onto the shared `Modal` primitive. It now inherits the canonical dialog chrome instead of re-implementing a subset:

- **Backdrop unified** to the shared Petrol dark-blue scrim (`bg-ui-dark-blue/40`), matching every other modal in the app (was a bespoke light `bg-surface-muted/70` tint).
- **Gains focus-trap + focus-restore** — Tab/Shift+Tab now cycle within the dialog and focus returns to the trigger on close (previously only a one-shot `.focus()`, no trap, no restore).
- **Gains backdrop-click-to-close** (previously clicking outside did nothing) and participates in the topmost-only modal stack.
- Dropped ~30 lines of hand-rolled Escape listener + focus wiring; the panel is now pure content.

This completes the design-system Modal-adoption phase — the two other dialog candidates (steering-committee report modal, version-info) were already on the shared `Modal`.

## [0.190.33] - 2026-07-19 "Pinsker"

### Changed

Design-system **`PopoverPanel` adoption** — migrated 5 hand-rolled dropdown menus to the shared `PopoverPanel` portal component (one source for floating-panel positioning, `overflow`-clip escape, outside-click/Escape dismiss, and focus-on-open):

- export-menu, settings-menu, version-menu, template-menus (both Save + Apply popovers), and the modal-field-controls cog popover (which gains outside-click/Escape dismiss it previously lacked). Each drops its `usePopoverDismiss` call + inline `absolute z-40` panel in favour of the portal; radius normalizes `rounded-lg`→`rounded-md`.
- **Left as-is by design** (don't fit / would regress): ask-claude-menu + project-switcher (left-aligned; PopoverPanel is right-align-only), project-switcher's APG roving-menu machinery, help-menu (a draggable/resizable position-persisted *window*, not an anchor popover), tasks-section column-config (cross-file state + wrapper-ref dismiss the portal would break).

## [0.190.32] - 2026-07-19 "Pinsker"

### Changed

Design-system **`Card` adoption** — migrated 10 genuine hand-rolled content-card surfaces to the `<Card>` primitive:

- 3 identical `role="status"` loading boxes (actions-panel, step0-import, timelog-panel), the knowledge-link card, the reports group-health card, and 2 stakeholder-report summary tiles.
- `Card` gained a polymorphic **`as`** prop (default `div`), used to fold in the `<section>` landmark cards (recovery-panel ×2, settings-view) without losing their element semantics.
- Deliberately NOT migrated (they use card chrome but belong to other primitives — queued as separate efforts): the ~9 floating dropdown/popover menus (a `PopoverPanel`-adoption concern) and the ~6 modal/dialog panels (a `Modal`/`EditModalShell`-adoption concern); plus `bg-surface-muted` boxes and the `<details>` disclosure (marginal).

## [0.190.31] - 2026-07-19 "Pinsker"

### Changed

Design-system **form-field sweep (3b of 3 — COMPLETE)** — the remaining panel/editor/misc fields. Migrated hand-rolled `<input>`/`<select>`/`<textarea>` across ~30 files (timelog, resources, steering-committee, roles, color-scheme, dependencies, budget, task-row, bulk-edit, chat, step0-import, reports, history, gantt, diagnostics, raci, activity-log, saved-views, template-menus, meeting-report, dashboard-narrative/hero, create-project, display-tz-switcher, sharepoint/outlook modals, escalate/rebaseline/reschedule/secret-unlock popovers) to the `Input`/`Select`/`Textarea` primitives.

- activity-log search now wires `invalid`; dashboard-narrative textarea uses primitive `autoGrow`; resources plan-window dates kept at the taller `md` size.
- Left bespoke by design (reported): fields needing an external `ref` (chat composer, inline-ai NL input — primitives aren't forwardRef), `resize-y` textareas (task-row notes), non-standard shells (`bg-surface-muted`/`bg-background`/`rounded` micro `px-1 py-0.5` cells), color/file inputs, checkboxes/radios, SegmentedControl, PaneSearchInput, custom combobox/chip-input components (combo-input, labels-input, resource-picker, stakeholder-recipient, global-search), and `fieldClass()` string consumers.

This completes the form-field primitive adoption program (sweeps 1 task-cluster · 2 settings · 3a edit-modals+registers · 3b panels/editors/misc).

## [0.190.30] - 2026-07-18 "Pinsker"

### Changed

Design-system **form-field sweep (3a of 3)** — edit modals + register panels. Migrated hand-rolled fields to `Input`/`Select`/`Textarea` across 13 files:

- Edit modals: resource, change, stakeholder, raid, milestone, shift, absence. Field validation now flows through the primitive's `invalid` prop (change modal number fields); notes/description/mitigation textareas use the primitive's built-in `autoGrow` (external refs + `useAutogrow` calls removed).
- Register panels: change, milestones, raid-toolbar, raid-edit-fields, knowledge, resource-directory (filters + pickers).
- Left bespoke (reported): shift-modal's 7 `px-1 py-1` per-day hour inputs (no matching size axis), resource-directory's `bg-surface-muted` inline role select, checkboxes/radios/SegmentedControl/PaneSearchInput. A few previously drag-resizable textareas now carry the primitive's `resize-none` (DS-consistent).

Sweep 3b (resources/timelog/editors/misc) completes the program.

## [0.190.29] - 2026-07-18 "Pinsker"

### Changed

Design-system **form-field sweep (2 of 3)** — Settings surfaces. Migrated the hand-rolled `<input>`/`<select>`/`<textarea>` fields across 14 settings files to the shared `Input`/`Select`/`Textarea` primitives:

- settings-sections: ai, appearance, comm-templates, dictation, general, integrations, localization, mode, next-actions, scheduled-jobs, templates, timezone.
- top-level: storage-config, timelog-settings.
- Compact fields normalized to `size="xs"` (minor text-size tightening); width kept per-caller; error-state fields (SharePoint URL) now wire `invalid` for the pink semantic ring. Local `inputClass`/`INPUT_CLASS`/`field` consts + orphaned imports removed.
- Left as-is: `jira-settings`/`budget-bucket`/`bulk-edit`/`project-form-fields` (already single-sourced via `fieldClass()`), checkboxes/radios (Checkbox), SegmentedControl, PaneSearchInput.

Panels/modals (3/3) follows.

## [0.190.28] - 2026-07-18 "Pinsker"

### Changed

Design-system **form-field primitive sweep (1 of 3)** — adopting the `Input`/`Select`/`Textarea` primitives that shipped in P2a but were barely used (the field analog of the button program).

- **Primitive redesign** (`form-controls.tsx`): `w-full` dropped from the base — width is now the caller's layout (`w-full`/`flex-1`/fixed via `className`), so the ~160 non-full-width fields can adopt it without stretching. New `size` axis (`md` = px-3 py-2 text-sm default · `xs` = px-2 py-1 text-xs compact) on `Input`/`Select`/`Textarea`/`fieldClass`, so compact fields migrate reliably (no className-override-order trap). Native `size` attribute repurposed as the variant.
- **5 existing consumers rewired** for the base change (w-full restored): `ai-section` fields + the four `fieldClass()` callers (budget-bucket, bulk-edit, jira-settings, project-form-fields).
- **Task / Open Points cluster migrated** to the primitives (task-form-fields, tasks-section, task-editor-raid-mini, task-linked-task-modal); local `inputClass` consts + orphaned imports removed; `notes` textarea now uses the primitive's built-in `autoGrow`.

Settings (2/3) and panels/modals (3/3) follow in subsequent releases.

## [0.190.27] - 2026-07-18 "Pinsker"

### Changed

Design-system: **button-size normalization** — the final button-sprawl slice. The off-size CTA buttons that the `<Button>` pass skipped (paddings that matched no standard size) are normalized onto the shared `<Button>` `xs`/`sm` sizes, closing the button consolidation entirely.

- Size map: `px-3 py-2`/`px-3 py-1` → `sm`; `px-2 py-1`/`px-2 py-0.5`/`px-3 py-1.5 text-xs` → `xs`.
- Off-variant folds: `bg-ui-green` save-passphrase → primary; `border-ui-medium-grey` quick-picks/dismiss → secondary; a `text-ui-purple` delete → destructive.
- ~25 buttons across 15 files (settings integrations/localization/timezone/comm-templates, history, knowledge, roles, dashboard narrative, notifications, jira-conflicts, sharepoint paste, budget-bucket, raid-edit, rich-text, chat inline-stop).
- Left bespoke by design: full-width list-selection *rows* (SharePoint site/drive/result rows — not centered chips), dropdown menu items (snooze), and the filled `bg-ui-pink` composer Stop (no filled-pink Button variant).

## [0.190.26] - 2026-07-18 "Pinsker"

### Added

Two new design-system primitives for the CTA shapes the `<Button>` pass (0.190.25) intentionally left, closing the remaining button sprawl:

- **`IconButton`** — canonical icon-only control (✕/close/remove) with a REQUIRED `label` (accessible name), `ghost`/`danger` variants, and `sm`/`md` sizes. Migrated ~7 bespoke icon-only buttons (outlook import modals, roles editor, dependencies editor, knowledge cards, chat dismiss) to it, normalizing their divergent `p-0.5`/`p-1`/`px-1` + `rounded`/`rounded-md` + muted/foreground-hover shapes.
- **`TextButton`** — inline action-link button (hyperlink look, in-page action) with `default` (dark-blue) / `danger` (pink) tones; padding-less and text-size-agnostic so callers keep their own `text-xs`/`text-sm`. Migrated ~8 action links (compare-to-now, send-inquiry, revoke-consent, extra-project remove/reset, snapshot delete, notes show-more).

Prose/navigation links and colour outliers (green/foreground/muted) were left bespoke by design.

## [0.190.25] - 2026-07-18 "Pinsker"

### Changed

Design-system: **`Button` primitive adoption** — the follow-up carved out of 0.190.24. Migrated ~70 hand-rolled call-to-action buttons (modals, wizards, settings sections, panels, editors) to the shared `<Button>` primitive, giving one canonical source of truth for the primary/secondary/destructive/ghost look and unifying the two divergent primary-hover styles (`hover:bg-ui-dark-blue/90` → the canonical `hover:opacity-90`) plus the shared focus-ring / press feedback.

- `AddButton` (toolbar "+ Add X") now delegates to `<Button size="xs">` — one primary look everywhere.
- `Button` gained an `xs` size (toolbar padding) and `ref` forwarding (React 19 ref-as-prop).
- Intentionally left as-is: toggle/`aria-pressed` buttons, segmented controls, icon-only controls, chips/pills, buttons with a bespoke semantic focus ring, and buttons whose padding maps to no standard size.

## [0.190.24] - 2026-07-18 "Pinsker"

### Fixed

Design-system review follow-up — accessibility fixes and primitive-adoption cleanup surfaced by a holistic review of the DS sprawl program (MR 261–282):

- **`Banner`** now defaults its live-region role from severity (`error` → `role="alert"` so validation/config failures are announced; everything else → `role="status"`); an explicit `role` still overrides. Fixes ~15 error banners (AI/Turso/SharePoint/storage config) that rendered visibly but were never announced to screen readers.
- **Budget planning-mode toggle** pins its label to the enabling action so `aria-pressed` state reads coherently (WCAG 4.1.2 / 2.5.3), via the shared `ToggleButton`.
- **RAG figures** on the dashboard progress card, trends table and variance summary now carry a RAG **dot** instead of small `--rag-amber-text`, which failed AA contrast on the dark and mockup schemes.
- **Read-only pop-out banner** uses `--ui-purple-strong` for AA contrast.
- **Primitive adoption:** portfolio-health and diagnostics tables use the shared `DataTable` head; report/resource "no data" states use the `EmptyState` primitive; the delta strip uses the `Card` primitive; the `AddButton` primitive (widened to accept button attributes) replaces hand-rolled toolbar add buttons across milestones/tasks/knowledge/gantt/budget.
- **Focus & scheme consistency:** weak 1px focus rings normalized to the 2px app standard; the field-tier segmented control uses scheme tokens; bespoke sort-header hovers use `--table-head-accent` (scheme-safe on the mockup light header).

## [0.190.23] - 2026-07-18 "Pinsker"

Palette token rename (Release B): the internal palette token names lose the brand
word now that Petrol is just one pluggable theme.

### Changed
- **Palette tokens renamed `brand-*` → `ui-*`** across the whole codebase — Tailwind
  utility classes (`bg-brand-green` → `bg-ui-green`), CSS variables (`--brand-green` →
  `--ui-green`), the Tailwind `@theme` map, the scheme registries, the shipped theme
  JSON keys, and the palette guards. This is a pure rename with **no visual or
  behavioral change**. The Petrol theme identity (its display name, `themes/petrol.json`,
  and logo) is unchanged; it remains importable from the Theme gallery.

## [0.190.22] - 2026-07-18 "Pinsker"

Theme decoupling (Release A): Petrol and Dashboard are no longer baked-in built-in
schemes.

### Changed
- **Petrol and Dashboard are now optional, importable themes.** They ship as
  self-contained files and are imported on demand from a new Theme gallery in
  Settings → Appearance. A fresh install shows Harbor, Meridian and Umber; Petrol and
  Dashboard appear once imported. **Harbor is now the default look** (base palette
  and no-JS fallback).
- The scheme editor's base + reset now start from Harbor, and its old
  "New from Petrol / New from Mockup" preset buttons collapse to one "New from current
  theme" that seeds from whatever scheme is active.
- Exported/imported theme files now carry their shadow/gradient (structural) tokens
  and pinned accessibility variants, so a shared theme keeps its exact look.
- Fixed the default header logo's alt text (was a stale brand name; now the app
  title).

## [0.190.21] - 2026-07-18 "Pinsker"

Design-system dedup (Phases 3i + 3j).

### Changed
- Static help text under settings and form fields now renders through one shared
  building block, so hints read identically everywhere. No visual change.
- All entity edit modals (Absence, Shift, Resource, Milestone, Change, Stakeholder,
  RAID) now share one footer with a consistent Delete / Cancel / Save layout; a
  duplicate footer implementation was removed.
- The RAID edit modal now uses the same shared modal frame as the other edit
  dialogs, so it gains proper focus-trapping and focus-restore on close. Its layout
  and controls are unchanged.
- Modal backdrops now come from one shared value, keeping the overlay tint uniform.

## [0.190.20] - 2026-07-18 "Pinsker"

Design-system dedup (Phases 3g + 3h).

### Changed
- View panes now share one header + toolbar building block (title/actions row, the
  search box, and the "+ Add" button), so every register and directory view reads and
  behaves identically. No visual change.
- Register and report tables now render through one shared table component, so the
  branded sticky header is applied consistently by construction. No visual change.

### Fixed
- The Budget view now prints in landscape (wide tables were being clipped in portrait).
- The Version-history view is now a resizable pane with a reset-size control, matching
  every other view.

## [0.190.19] - 2026-07-18 "Pinsker"

Design-system dedup (Phases 3e + 3f).

### Changed
- Validation errors, field notices and config warnings across the app now render through
  the shared error/notice components, so they look consistent everywhere — form-field errors
  as small inline messages, and modal / settings errors as the same tinted alert box.
- The little round notification-count badge (top bar, sidebar, classic header) is now one
  shared component, fixing a subtle text-colour inconsistency between the copies.
- Progress and usage bars (completion gauge, effort bar, AI-usage bar, report bars) now share
  one bar-track component. No visual change.

## [0.190.18] - 2026-07-18 "Pinsker"

Design-system dedup + keyboard accessibility (Phase 3d).

### Changed
- The Open Points Table / Board switch now uses the same segmented control as the other
  in-app switches (Priority, density, RAID fields), so it looks and behaves consistently.

### Accessibility
- The workspace tab strips and the Help view tabs now respond to arrow keys (and Home / End)
  to move between tabs, via one shared keyboard helper.
- Segmented controls are now fully arrow-key operable and keep a consistent focus outline.

## [0.190.17] - 2026-07-18 "Pinsker"

Design-system dedup (Phase 3c).

### Changed
- On/off toggle buttons (the Gantt critical-path / baseline / inline-milestones toggles, plus
  the bulk-edit and show-archived toggles) now share one component, so they look and behave
  consistently — a bordered chip that takes on an accent tint when switched on. The bulk-edit
  and show-archived toggles gain that visible on-state they previously lacked.

## [0.190.16] - 2026-07-18 "Pinsker"

Design-system dedup (Phase 3b).

### Changed
- The Changes, Stakeholders and RAID registers drew their scrollable table area with a
  slightly different card than the rest of the app (tighter corners, no surface fill). They
  now use the same shared table-card as the Open Points and Resources tables, so every
  register reads consistently — rounded corners and a surface background to match.

## [0.190.15] - 2026-07-17 "Pinsker"

Design-system dedup (Phase 3a).

### Changed
- The little coloured RAG status dot (before a health/severity/impact label) was hand-built
  in ~15 places, with three panels each keeping their own private copy of the red/amber/green
  colour map. It is now one shared dot component drawing from the single colour source, so a
  given status renders identically everywhere and reflows with the active colour scheme. No
  visible change.

## [0.190.14] - 2026-07-17 "Pinsker"

Design-system dedup.

### Changed
- The Open Points table used its own sort-header cell (the last one outside the shared
  component); it now composes the same sortable/resizable header as every other table.
- Data-table column headers now render in normal case instead of all-caps, applied once in
  the shared header style so every table matches.

## [0.190.13] - 2026-07-17 "Pinsker"

Design-system dedup (Phase 2c).

### Changed
- The duplicated data-table sort-header markup — the Reports, resource-planning,
  budget-report and budget role-column, and milestone tables each repeated their own
  `<th>` + sort-button + resize-handle trio, and the Reports view carried a private clone
  of the shared header cell — now all route through the one shared sortable/resizable
  header component. Header padding on those tables is normalized to the standard rhythm
  (the milestone and budget bucket tables were tightened before and are now the standard
  looser spacing).

### Fixed
- The milestone name/date column headers no longer keep a highlight/arrow after their sort
  is cycled off; the header now clears like every other sortable table.

### Changed
- The clickable dashed "add the first item" empty-state box — previously duplicated
  across the budget, Gantt, milestones, knowledge and Open Points panels (and the shared
  change / stakeholders / RAID table shell) — is now a single component. Each panel keeps
  its exact look; only the duplicated markup was removed.

## [0.190.11] - 2026-07-17 "Pinsker"

Design-system palette cleanup (Phase 2c).

### Changed
- Five floating surfaces (the toast, the SharePoint picker, and the column-config /
  project-row / RACI popovers) now use the standard elevation tokens instead of ad-hoc
  drop shadows, so their shadow follows the active colour scheme.

## [0.190.10] - 2026-07-17 "Pinsker"

Accessibility and palette defect sweep (from the design-system audit).

### Fixed
- Toggle controls now announce the correct state to screen readers: the "Show archived"
  projects toggle and the voice-command mic no longer flip their label under the pressed
  state (which could announce the opposite mode as active).
- Four modal validation messages (milestone, resource, absence, shift editors) and a
  create-project notice are announced again as alerts.
- Four edit modals dropped an off-brand dark backdrop in favour of the standard tint.

## [0.190.9] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 2b (loading + menu primitives).

### Changed
- Added a canonical `<Spinner>` loading indicator, replacing three hand-rolled copies of the
  same rotating ring (AI analysis, file import, time-log fetch).
- The suggestion input's focus outline now matches every other field (the standard green ring).
- The toolbar filter and column-picker dropdowns now float above the page so they are no longer
  clipped by a scrolling table, and their tick-boxes use the shared brand checkbox (one that
  previously rendered a browser-default tick).

## [0.190.8] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 2a (form-field primitives).

### Changed
- Added canonical `<Input>`/`<Select>`/`<Textarea>`/`<Checkbox>` components. Checkboxes now
  share ONE brand accent colour (they previously rendered a browser-default or inconsistent
  mix), and form fields share the standard green focus ring.

## [0.190.7] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 1e (Banner primitive).

### Changed
- Added a canonical `<Banner severity>` component (info/warn/success/error) using
  sanctioned colour tokens.

### Fixed
- The shared notice banner no longer renders every message in the error colour:
  birthday reminders now read as info and token-expiry notices as warnings, instead
  of all looking like errors.

## [0.190.6] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 1d (Badge + palette hygiene).

### Changed
- Added a canonical `<Badge>` chip primitive and migrated the generic pills onto it
  (consistent radius + size scale).

### Fixed
- Replaced off-palette raw colours with sanctioned tokens so they recolour under the
  Mockup/custom schemes: amber warning chips (`bg-amber-500` → `--rag-amber`) and two
  error-text strings (`text-ui-red` → `ui-pink-strong`).

## [0.190.5] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 1c (Card/Tile/Section).

### Changed
- Added a canonical `<Card>` shell primitive and consolidated the three divergent `Tile`
  components and two `Section` components into one each (visual parity preserved via
  `size`/`danger`/`flat` props). Migrated the dashboard cockpit cards onto `<Card>`.

## [0.190.4] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 1b (Button primitive).

### Changed
- Added a canonical `<Button>` component (`primary`/`secondary`/`ghost`/`destructive`
  variants, `sm`/`md` sizes) wrapping the shared interaction styles (hover/press/focus-ring).
- Migrated the duplicated CTA button class strings and the clearest hand-rolled CTAs onto it
  (visual parity). Several secondary/destructive buttons that previously had no keyboard focus
  ring now gain the canonical one.

## [0.190.3] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 1a (RAG colors).

### Changed
- RAG "amber" now renders consistently as the canonical orange `--rag-amber` token
  everywhere. Previously RAID severity, Change impact, reports group dots, and tier
  dots showed amber as **purple** while task-health dots showed it as orange.
- All RAG-semantic dots/stripes now use the `--rag-red`/`--rag-amber`/`--rag-green`
  tokens, so they recolor correctly under the Mockup and custom colour schemes.
  (RAID/Change "red" dots shift from magenta-pink to true red to match — intended.)

## [0.190.2] - 2026-07-17 "Pinsker"

Design-system consistency — Phase 0 (accessibility).

### Fixed
- Added visible keyboard focus rings to ~15 buttons that had none (secondary/Cancel
  buttons across several modals + action chips + overflow menu items).
- Normalized bespoke primary-CTA focus rings (dark-blue + offset) to the canonical
  green `ring-2`, and widened weak `ring-1` rings to the `ring-2` standard.
- Per-row delete buttons in the roles editor now have row-unique accessible names (WCAG 2.4.6).

## [0.190.1] - 2026-07-17 "Pinsker"

### Changed
- Renamed the internal persisted embedded-links field `documentLinks` → `knowledgeLinks`
  at the wire level (CSV/Markdown/Turso columns) to match the Documents→Knowledge rename.
  No user-visible change.

### Migrations (backward-compatible — existing data is preserved)
- **Turso:** existing databases self-heal via `ALTER TABLE … RENAME COLUMN documentLinks TO knowledgeLinks`
  (guarded, idempotent, inside the write-lock transaction); the tenant `projects` table was added to
  the column-ensure pass so ProjectMeta links migrate too.
- **CSV/Markdown:** the decoders still accept the legacy `documentLinks` / `DocumentLinks` column headers.
- **JSON/IndexedDB:** a load-time migration maps the legacy `documentLinks` key → `knowledgeLinks` on
  every entity (task, milestone, change, RAID, stakeholder, project).

## [0.190.0] - 2026-07-17 "Pinsker"

A large user-experience batch. The application is now named **AI PM Cockpit**.

### Added

- **RAID: send an inquiry to the owner + filter by owner.** Send an inquiry to a
  risk or issue owner directly from the register (tracked per item), and filter
  the RAID list by owner to focus on a single person's items. The push-to-Outlook
  control was restyled to match the other calendar toolbars.
- **Open Points: RAG-health filter, bulk delete, and a ⋮ row menu.** Filter tasks
  by RAG health, select and delete several tasks at once, and reach the per-row
  actions through a single overflow menu; the first column width was tidied.
- **Open Points: AI "Deduplicate & unify tasks".** From the Open Points toolbar,
  the AI assistant proposes which tasks look like duplicates and how to merge each
  group into one; you review every proposed group (deselecting any you disagree
  with) and nothing changes until you confirm. Confirming folds the duplicates into
  the kept task, applies its unified fields, and records a single undo step.
  Available when the AI assistant is enabled, outside pop-outs, with at least two
  tasks.
- **Knowledge register (renamed from Documents) with Confluence and URL links.**
  The Documents view is now **Knowledge**. A link can be a SharePoint document, a
  Confluence page, or any general web URL, each shown with a kind-appropriate icon;
  every link is validated as a safe http(s) URL. Existing document links, bookmarks
  (`#documents/…`), and the stored data are unaffected — only the view and feature
  module were renamed.
- **Structured task note-log.** A task's notes are now a dated log of entries
  showing who wrote what and when (persisted across all six write paths and both
  codecs) instead of a single free-text field.
- **Gantt milestone placement toggle.** Choose whether milestones render inline on
  the task rows or on their own row below.
- **Contextual tips on the stakeholder map**, a global tips on/off control, and
  saved-views visibility toggles.
- **Steering committee: per-row push to Outlook** and status-report chrome.
- **Pull contacts from Outlook** with a dedicated button, plus manual push/pull
  error feedback for the Microsoft 365 calendar sync.
- **AI assistant reads HTML and subtitle (VTT) files** alongside the existing
  attachment formats.

### Changed

- **Task editor is now a floating dialog.** In the modern layout, opening a task
  shows a draggable, resizable dialog (reposition, resize from the corner, reset
  to default) instead of the full-page editor, which was retired. Classic and
  pop-out surfaces are unchanged. The editor and related dialogs gained textarea
  autogrow, drag/resize/reset chrome, and a reset-icon audit; the field-config
  control is hidden in this surface.
- **Undo/redo now say what they will change** and preview the next step, so you
  always know what you're reverting; an undo/redo toast confirms each step.
- **Steadier toasts.** Notifications stay on screen longer (about 7s), pause while
  hovered or focused, carry clearer success/error styling, and offer a reload
  toast where relevant.
- **Assorted polish:** the app rename to "AI PM Cockpit", clearer empty-state text,
  a wider search input, reschedule honouring the due date, the new note-log editing
  UI, and planner absence colouring.

### Fixed

- **AI assistant errors can be dismissed and show the real API detail** (including
  the response body on a 400), instead of a generic, sticky message.
- **Steering committee: pushing one row no longer disables every push button.**
  Each "Push to Outlook" control now tracks its own in-flight state, so only the
  button you clicked shows busy; overlapping pushes are still guarded so they can't
  double-write.
- **No empty band above modal fields.** When the field-config controls are hidden
  (Settings → "Show field configuration" off), edit modals no longer show a stray
  bordered strip where the controls would be.
- **Internal cleanup:** removed the unused `pendingFlash` deep-link channel and the
  never-routed reserved `edit` view left over from the retired full-page task editor
  (the immediate row-flash path already covers deep-links now that the editor is a
  floating dialog).

## [0.189.2] - 2026-07-15 "Bishop"

### Fixed

- **Action-Center / Dashboard deep-links open the task editor.** `requestOpen`
  wrote the deep-link hash with `location.hash = …`, which fired a `hashchange`
  that `useHashView` re-handled by re-invoking `requestOpen`; the re-entrant
  `setActiveTab` navigated away from the just-armed modern full-page task editor,
  leaving it stuck closed (the row only highlighted, and the editor surfaced on
  the next unrelated navigation). Now writes the hash via `history.replaceState`
  (no self-triggered `hashchange`), matching `useHashView`'s own view→hash write.
- **Resource-picker clear (✕) works in inline editors.** The clear/unlink button
  used a plain `onClick`, so clicking it blurred the input first; in the inline
  task-row assignee (which commits on blur and closes the editor) that swallowed
  the unlink, leaving the field linked. It now `preventDefault`s the mousedown so
  the input keeps focus and the unlink applies (mirrors the listbox rows).
- **Action pop-overs no longer clip the date picker.** The reschedule / escalate /
  assign-owner / ⋮-overflow / rebaseline pop-overs rendered `position:absolute`
  inside the Action-Center's `overflow-auto` scroller and were clipped at its edge.
  They now share a `PopoverPanel` that portals to `document.body` and positions
  `fixed` from the trigger (right-aligned, left-edge-clamped, flips above when
  there's no room below); it dismisses on outside-click/Escape/ancestor-scroll but
  keeps a nested scrollable picker open, and ignores a mobile-keyboard height resize.

### Added

- **"Process attachment" AI-assistant prompt.** A new one-tap prompt (chat
  empty-state + Ask-Claude general menu, EN + DE): attach a document and the
  assistant extracts tasks, risks, and other actionable items, states which
  records it would create or update, and waits for your confirmation before any
  create/update/delete. Pairs with the 0.189.0 Office-ingestion attachment support.

## [0.189.1] - 2026-07-14 "Bishop"

### Fixed

- **Microsoft 365 sign-in.** The integration was fully broken; four root causes fixed:
  - **Config never reached MSAL.** The Client ID / Tenant ID entered under
    Settings → Integrations were ignored (only build-time `NEXT_PUBLIC_MSAL_*`
    env vars worked), so sign-in threw `MSAL config not available`. The Settings
    values are now threaded into MSAL and the client rebuilds when they change.
  - **Pop-up never closed.** MSAL v5 completes a pop-up via a `BroadcastChannel`
    bridge, not by polling the pop-up URL. A dedicated light `/msal-redirect`
    route now runs `broadcastResponseToMainFrame`, so the pop-up hands its
    response back and closes instead of loading the full app and hanging.
  - **Stuck `interaction_in_progress`.** A timed-out/aborted sign-in left MSAL's
    interaction lock set, blocking every later attempt; it now self-heals on load.
  - **Stale session on tenant change.** Editing the tenant while signed in
    re-checks the session (dropping a stale "signed in" account) instead of
    silently failing on the next Graph call.
- **README.** Rewrote the Microsoft 365 setup (SPA platform, the exact
  `<origin>/msal-redirect` redirect URI, delegated scopes, no client secret) and
  added a "How sign-in works" section plus a troubleshooting table mapping the
  `msauth.*` diagnostics to their cause and fix.

## [0.189.0] - 2026-07-13 "Bishop"

### Added

- **Office document ingestion (docx / xlsx / xlsm / pptx).** The AI Assistant chat
  and the "create project from source" importer now accept Microsoft Office files
  alongside the existing PDF / image / text support. Office files are unzipped and
  text-extracted fully **client-side with zero new dependencies** (native
  `DecompressionStream` + a minimal ZIP reader), producing **structured Markdown**
  the assistant reads for actionable extraction:
  - **Word** → headings, paragraphs, and tables as Markdown tables.
  - **Excel** (incl. macro-enabled `.xlsm`) → one Markdown table per sheet, sheet
    names resolved via the workbook relationships (correct even when sheets were
    reordered), shared strings resolved, columns kept aligned.
  - **PowerPoint** → one section per slide with bullet paragraphs, in slide order.
  - Extraction is bounded (per-entry and aggregate decompression caps guard against
    zip bombs; a 200k-character output cap guards the token budget) and fails safe —
    a corrupt or unsupported file surfaces a read error and is skipped, never
    crashing the send. Nested Word tables are a documented limitation (extracted
    partially).

## [0.188.0] - 2026-07-13 "Blish"

### Added
- **Field-level edit undo.** Field edits are now undoable on the existing undo stack, at
  per-changed-field granularity, across all six edited registers (tasks, RAID, changes, milestones,
  stakeholders, resources). Inline cell edits, the task status dropdown, and modal / full-page saves
  each push an undo entry per changed field; a save that changed three fields undoes them one at a
  time. Correlated fields revert together — a task's status and its auto-managed completion date, the
  assignee/email/resource identity, and a change's status and decision date. Undo/redo, the Undo
  toast, and the Ctrl/Cmd+Z shortcut are shared with the existing delete-undo. Jira-synced tasks stay
  read-only (no undo entry), creates are unchanged, and bulk edit keeps its existing single whole-row
  undo (no duplicate entries). No-op edits (re-selecting the current value) push nothing.

### Also in this release
- **Open Points row cleanup.** Removed the redundant "Mark complete / Reopen" button (the status
  dropdown already covers Done) and added inline editing to Open Points rows — assignee via a picker
  combo, notes and blockers via in-cell textareas (double-click), and task relations via a popover.
- **Bulk status change.** The Open Points bulk-edit panel can now set Status across the selected rows,
  applied so the Done⟺completion-date invariant holds and skipped for Jira-synced rows.

## [0.187.0] - 2026-07-13 "Simak"

### Added
- **Multi-select Gantt filters.** The Gantt toolbar's Status, Priority, and Assignee filters are now
  checkbox dropdowns so several values can be active at once (matches any selected value within a
  filter; all filters still combine). Empty selection means "all". A stale assignee selection (e.g. a
  renamed/removed person) stays clearable instead of leaving a phantom count.
- **Explicit Hours/Days rate-unit switch (manage roles).** Each rate-card row has a Hours/Days
  segmented switch that flips which unit is editable — choosing Days makes the day rates editable and
  the hourly rates derived, and vice versa. Switching to Days pins the currently shown day rates so no
  figure jumps. English + German.
- **Refresh bookings (Time bookings).** Once bookings have been read for a project, a Refresh button
  re-fetches the same persisted customer + project scope from Timelog without re-picking. Surfaces a
  partial-fetch notice the same way the initial fetch does.
- **Cancel in the Documents add-link form.** The manual link-document form has a Cancel button beside
  "Add link" that clears the inputs and closes the form; it's reachable as soon as the add panel opens.

## [0.186.1] - 2026-07-13 "Sheckley"

### Fixed
- **Draggable dialogs can't open off-screen.** A modal's dragged position is remembered per dialog;
  a position saved on a large screen could strand the dialog off the viewport when the same dialog was
  later opened on a smaller screen (or a resized window), leaving no grabbable edge. Dialogs now
  re-clamp their restored offset against the live viewport on open (in memory only — the saved position
  is untouched, so returning to the original screen restores it).

## [0.186.0] - 2026-07-13 "Sheckley"

### Added
- **Per-function guidance in Settings.** Each feature-module toggle in Settings → Functions now
  carries a short description explaining what the function does and when to enable it (use case +
  scope), so choosing a mode no longer requires guessing. The 10 modules that lacked a description
  gained one (Documents and Timelog already had theirs); the checkbox's accessible name stays the
  module label and the description is linked via `aria-describedby`. English + German.

### Changed
- **Prospect-first README.** The README now opens with a positioning and pitch section — the
  AI-copilot wedge, the "plugs into your stack, not another silo" story, data ownership, and the
  quality proof — before the exhaustive capability reference, and the product is named **AIPM
  Cockpit**. No reference content was removed; it moved below the pitch.

### Fixed
- **Visible Gantt column-resize grip.** The task-name column resize handle in the Gantt view was an
  invisible transparent bar (hover-only). It now shows the same three-dot grip affordance as the
  Open Points table, tuned (muted) for the light Gantt header.
- **Stable generated operating guide.** `scripts/gen-operating-guide.mjs` now normalizes its output
  to LF, and `.gitattributes` pins the generated file to `eol=lf`, so the `prebuild` regeneration no
  longer reports phantom line-ending drift on Windows `core.autocrlf` checkouts.

## [0.185.0] - 2026-07-13 "Mandel"

### Changed
- **Uniform draggable + resizable dialogs.** Every editor and popup modal now has
  the same layout controls: drag it by its header, resize it from the corner, and
  reset it to the default size and position via the header button — with your
  preferred size and position persisted per dialog. This closes the gap where the
  absence, milestone, resource, shift, and budget-bucket editors were drag-only
  (not resizable) and the Jira-conflicts dialog had no reset control, bringing them
  in line with the task editor. Resizable panels are also height-capped to the
  viewport so a size restored from a larger screen can't overflow a smaller one.

## [0.184.0] - 2026-07-12 "North"

### Added
- **Database-backed color schemes (cross-device).** Custom color schemes now
  persist to the project database when Turso is connected, via a global
  `color_schemes` table (kept out of the workspace table set), so your themes
  follow you across devices. localStorage remains a synchronous cache/fallback,
  so the no-flash boot paint is unchanged and file-mode/offline editing still
  works. Writes are per-row (upsert / targeted delete) and a local-only scheme is
  merged additively into the DB on connect — one device never wipes another's
  schemes.
- **Per-scheme logo & favicon.** A color scheme can now own its logo and favicon
  (not just slogan/footer), so switching schemes rebrands the whole app. The
  global Branding inputs show for built-in schemes and the scheme editor owns them
  for a branded custom scheme.

### Security
- DB-sourced schemes are sanitized on read through the same gate as imported
  schemes (HEX/token allowlist on colors, raster-only logo/favicon with SVG
  excluded), so a row in the shared database cannot inject CSS or unsafe branding.

### Internal
- Shared `BrandingImageInput` (raster-only file input with unique per-field
  accessible names) reused by the scheme editor and the Appearance branding block.

## [0.183.0] - 2026-07-12 "Palmer"

### Changed
- **The look is now fully scheme-driven — nothing is hardcoded into the app.**
  The **Petrol** brand style and the **Dashboard** (Mockup) style are now read-only
  **built-in color schemes**, joining Harbor, Meridian, and Umber (five built-ins;
  Harbor stays the fresh-install default). Every style is selected the same way —
  from the unified scheme picker in **Settings → Appearance** — and the old
  `data-style` axis has collapsed to a single scheme-driven path. Petrol and the
  Dashboard style render byte-identical to before.
- **The scheme model now carries structural (non-color) tokens.** Card shadows,
  the KPI gradient, delta-chip padding, and chip fills travel with a scheme (not
  just its colors), so the Dashboard style's richer chrome is applied inline like
  its palette. Structural values are allowlist-validated before they are applied.

### Fixed
- Selecting Petrol or the Dashboard style from the Appearance picker now applies it
  correctly (previously routed through a legacy path).
- No first-paint flash for existing devices on upgrade: the pre-paint boot script
  reads the active scheme (and its structural tokens) and paints it before React
  mounts, with a built-in fallback for legacy devices.
- Branding: the global app-name/footer inputs and a color scheme's own branding
  no longer collide — exactly one set is shown per active scheme, and a color-only
  scheme save can no longer silently clear a globally-set app name.

### Internal
- `globals.css` drops the hardcoded Petrol-dark and Dashboard token blocks; `:root`
  remains as the no-JS fallback. Removed dead style/token registries. All five
  scheme × theme combinations pass the axe accessibility gate.

## [0.182.0] - 2026-07-12 "Older"

### Added
- **Scheme-driven color palettes with dark mode.** The app's look is now
  scheme-driven: three built-in, dark-capable color schemes ship out of the
  box — **Harbor** (the new default), **Meridian**, and **Umber** — each with
  full light **and** dark maps, all WCAG AA-verified. Pick a scheme from a
  unified selector in **Settings → Appearance** alongside the Petrol and Dashboard
  styles and your own custom schemes. Harbor is the fresh-install default and
  renders with no flash on first load (pre-paint boot script).
- The theme (light/dark) toggle now works for any dark-capable scheme; it stays
  pinned to light only for the Dashboard style and light-only user schemes.

### Changed
- The custom-scheme model carries `{ light, dark?, supportsDark }` per scheme
  (string ids). Built-in schemes are read-only in the editor — tweak and
  **Save as new** to customise. User-created custom schemes remain light-only
  this phase.
- `ColorScheme` AA text/strong variants are now derived against the card
  background (`--surface-muted`), so tinted text clears AA on cards as well as
  plain surfaces.

### Security
- The pre-paint boot key and the scheme-color reader hex-validate values and
  require CSS-token keys, so a tampered `localStorage` entry can't inject a
  non-hex CSS value.

## [0.181.3] - 2026-07-12 "Anderson"

### Dashboard health-rating explainer

- **What the RAGs mean:** the dashboard's Overall health band now has an info tooltip explaining how the
  four ratings are computed — Overall = worst active-task health; Schedule = task/milestone dates + the
  SPI index; Budget = spend + the CPI index (grey until a budget is set); Scope = pending changes. It also
  clarifies that the SPI/CPI indices only ever add amber (below 0.9) or red (below 0.8) — an index of 0.9
  or above never affects the colour — so **green is the clean default** whenever nothing is overdue, due
  soon, over budget, or behind on SPI/CPI.

## [0.181.2] - 2026-07-12 "Anderson"

### Steering report internals

- **Version retention:** the report version history (Turso) is now capped at 25 snapshots per meeting —
  the oldest is pruned automatically on each save, so the history can't grow without bound.
- **Performance:** the report version **diff** is now memoized, so it no longer recomputes on every
  keystroke while a comparison is open.

## [0.181.1] - 2026-07-12 "Anderson"

### Compare report versions

- **Diff view:** in a meeting's status-report editor, each version now has a **Compare** button that
  shows a line-by-line diff of the current report against that version's snapshot (added lines marked
  "Current", removed lines "This version"). Turso-only, alongside the existing restore.

## [0.181.0] - 2026-07-11 "Anderson"

### AI status reports for steering-committee meetings

- **Per-meeting status reports:** each meeting in the Steering Committee view now has a **Status
  report** button that opens a report editor. Write the report in a **rich-text editor**, or click
  **Draft with AI** to have Claude write a first draft from the current project status (RAG, progress,
  overdue/due-soon, open RAID, recent changes) woven together with the meeting's agenda.
- **Email to the committee:** send the report to the committee members with one click (via Microsoft
  365). Recipients are prefilled from the members' directory emails and are **editable** before you
  send.
- **Version history (Turso):** on a Turso backend, every save/draft/restore keeps a version of the
  report; you can **restore** an earlier version (restoring first snapshots the current one, so it's
  reversible). File/IndexedDB projects get draft, edit, and send without version history.
- Draft (AI) needs the AI assistant enabled; email needs Microsoft 365 configured; version history
  needs Turso. Each degrades independently. No change to stored project data or file formats — the
  report rides the existing steering-committee record.

## [0.180.0] - 2026-07-11 "Farmer"

### Live resource names everywhere (no more stale assignee/owner)

- **Fix:** when a task assignee, RAID owner, or absence is linked to a directory resource,
  every surface now shows/searches/filters/sorts/groups by that resource's **current** name —
  the stored name string is only a cache the editor already resolved live. Previously, after you
  renamed or re-linked a resource in the directory, the old cached name lingered in the **Open
  Points** table (and its assignee filter/search/sort), the **Kanban** board, the **Reports →
  by-assignee** grouping, the **RAID** owner column + text search + owner sort, the **RAID By-Owner
  report** (both the embedded and standalone views), the **Gantt** grouping/filter/search, and the
  **resource calendar** (which forked a duplicate row under the old name) — until you re-saved the
  item. All of these now resolve the live name automatically.
- **Email:** "send status inquiry" (single, bulk, and the AI chat tool) now addresses the linked
  resource's **current** email, not a cached address that may have changed.
- Unlinked/free-text people are unaffected (their typed name/email is used as before). Internal
  robustness only — no change to stored data, file formats, or any backend write path.

## [0.179.0] - 2026-07-11 "Priest"

### Session-scoped id integrity (no reused ids within a session)

- **Root fix for a rare undo data-loss class:** entity ids (tasks, RAID, changes, milestones,
  stakeholders, resources, roles, disciplines, grades, absences, shifts, budget buckets) are now
  minted from a **session-scoped monotonic** counter. An id freed by deleting the current
  highest-id row is **never handed to the next new row within the same session** — so a later undo
  of an edit can no longer clobber an unrelated row that had reused the freed id. (Ids still start
  fresh on reload, which is safe: the undo/redo history is in-memory only.)
- **Every create path is covered**, including the two that previously still used raw `max+1`:
  importing Outlook **calendar** events as absences and Outlook **contacts** as resources, plus the
  classic **"Open storage file"** flow, which now seeds the counter from the opened file so its ids
  can't be reused after a delete.
- **New projects start clean:** creating a project from a template or an AI seed resets the counter,
  so its ids start at #1 rather than continuing a previously open project's numbering.
- Internal robustness only — no change to stored data, file formats, or any backend write path.

## [0.178.0] - 2026-07-11 "Roanhorse"

### Redo for the local undo stack

- **Redo:** the local undo system (added in 0.173.0/0.174.0) now supports **redo** — reverse an
  undo with **Ctrl/⌘+Shift+Z** (or **Ctrl+Y**), or the new redo button beside Undo in the top bar
  (with a depth badge). Redo reinstates the last undone operation — single/bulk deletes, bulk edits,
  clear-all, and cascade (composite) deletes — on every storage backend (file / IndexedDB / Turso),
  and round-trips indefinitely (undo → redo → undo …). A fresh destructive op clears the redo stack.
- **Retention:** the undo/redo history depth was raised from 10 to **25** operations.
- **Engine:** new pure `applyUndoForward` / `buildForwardImages` + `applyUndoRestoreWithRemap`; redo
  removes a re-minted recovered row by its actual post-restore id (never the unrelated live row that
  reused the original id). Session-scoped/in-memory by design (a reload starts fresh).
- **Composite FK re-mint fix:** when undoing a cascade delete (role/discipline/grade, or a resource
  with its absences/shifts) whose freed id had been reused by a new row, the recovered row is re-minted
  under a fresh id and each cascade fragment's foreign key (`roleId`/`disciplineId`/`gradeId`/
  `resourceId`) now follows that re-mint — so the restored link points at the recovered row, never the
  unrelated live row that reused the id. The primary fragment flushes synchronously so its id-remap is
  available to the cascade fragments regardless of React batching order.

## [0.177.0] - 2026-07-11 "Harrow"

### UX batch (14 improvements)

- **AI usage limits:** a distinct, translated notice now appears when Claude's own
  weekly/rate limit is hit (HTTP 429 / `rate_limit_error` / `overloaded_error`) and when
  your own token cap is reached — across all AI surfaces (chat, inline edit, action
  analysis, scheduled jobs, weight suggestions, create wizard). Advisory only: nothing is
  blocked. In chat the notice is appended to the transcript and never clears history. No
  API key or response body is ever logged. Documented in the built-in app-feature guide.
- **AI settings:** configurable **max assistant turns per message** (default 12) and a
  configurable **token-counting multiplier** (default 5, applied to both session and
  weekly counting); clarified that the session/weekly caps are your own advisory limits.
- **Dashboard:** explanatory tooltips on the cockpit tiles (completion %, overdue, open
  RAID, R/A/G health, budget, hours, SPI, CPI) — what each shows and how to read it.
- **Gantt:** milestone hover labels now format the date (as task bars do) instead of the
  raw ISO string.
- **Rate card:** enter **day rates** (`internal/d`, `external/d`) — day is now the source
  of truth; the hourly rate is derived from your workday hours. Only the daily or the
  hourly field is editable at a time; clear the filled one to switch. Tooltips explain it.
- **Planning:** a **Capacity (h)** column and a **hide-external-resources** toggle.
- **RACI:** an additive type-to-filter for the people columns — add people to the filter,
  remove them, or clear it; empty filter shows everyone.
- **Version history:** "Compare with current" now scrolls to its output and gives clear
  feedback when the version is identical to the current workspace (distinct from a load
  error). New **Select all** / **Deselect all** and **Restore this state** controls.
- **Open Points:** the inline status dropdown gains a hover affordance.
- **Tooling:** `npm run stop` stops the dev server on the app port (port-scoped; leaves
  unrelated node processes alone).

## [0.176.0] - 2026-07-11 "Tesh"

### Planning / budget batch

- **Planning:** the utilization input now shows a mode-aware suffix — `%` in percent
  mode, `h` in hours mode (decorative; the cost line keeps the currency symbol).
- **Planning + budget:** period date-column headers are left-aligned (editable planning
  grid, the collapsible planning rollup, and the budget bucket tables); numeric cell
  values stay right-aligned.
- **Budget — "budget hours follow plan" (opt-in, per project, default off):** a toolbar
  toggle. When on, budget-hours cells for allocations with assigned resources mirror the
  planned capacity, read-only and live; lines with no assigned resource stay manually
  editable. All budget aggregates (row/bucket RAG, Budget-hours card, margin/CPI/
  consumption, win/loss, project rollup) follow planned under the toggle, so the cell and
  the totals never contradict. Persisted on the plan (`ResourcePlan.budgetFollowsPlan`);
  existing Turso databases self-heal the new column on first save.
- **Budget:** a bucket-name search box beside the existing role filter (the two compose);
  a "no matches" line when a search filters out every bucket.

## [0.175.0] - 2026-07-10 "Polk"

### Added

- **Resizable Gantt task-name column.** Drag the column's right border to widen or
  narrow the task-name column; a toolbar **reset** button restores the default. The
  width persists per device.
- **Draggable, resizable dialogs.** Modal windows can be moved by their header and
  resized; a **reset** button restores the default centred size. Each edit dialog
  remembers its position and size per device. (On small screens dialogs stay centred.)
- **Create RAID items from the task editor.** A "+ Create RAID" mini-form inside the
  task editor adds a risk/assumption/issue/dependency already linked to the task.
- **Create linked tasks from the task editor.** "+ New linked task" opens a nested
  editor to create another task and link it as a **predecessor or successor** without
  leaving the current task. For a brand-new task, the RAID items and links are staged
  and applied when the task is first saved (discarded on cancel).
- **Inline editing in Open Points.** Edit a task's name (double-click), start/due
  dates, assignee, and priority directly in the table — no need to open the full
  editor. Jira-synced tasks stay read-only.

### Changed

- **Ask-Claude icon moved to a leading, hover-revealed cell.** The inline "Ask Claude"
  edit trigger now sits at the start of each row and appears on hover or keyboard focus.

## [0.174.0] - 2026-07-10 "Gailey"

### Added

- **Composite undo for reference-data deletes.** Deleting a resource, role,
  discipline or grade is now undoable — and one undo reverses the delete **and
  its cascade** atomically. A role delete also cleared each affected resource's
  role link; a discipline/grade delete reset the roles that referenced it; a
  resource delete purged that person's absences and shifts. All of these are now
  captured together, so a single Undo (toast button, Ctrl/⌘+Z, or the top-bar
  control) restores every affected record across the involved lists. Discipline
  and grade deletes are also recorded in the activity log for the first time.
- **TimeLog customer-scoped booking fetch.** Time bookings now load by
  **customer → project**: pick a customer, multi-select its projects (with a
  wildcard/partial-match filter), and fetch loads only those projects'
  registrations instead of the whole org's per-user history. The People table
  shows only the people who actually booked on the selected projects, and the
  selection persists per project. External resources (capacity-only, excluded
  from cost) no longer appear as booking link targets.

### Fixed

- **TimeLog v2 registrations were mapped as empty.** The per-project
  `/v2/projects/{id}/time-registrations` endpoint returns a different field
  shape than v1 (`ActualHours`, inverted `NonBillable`, no `ProjectID`/`UserID`),
  so every row mapped to zero hours and bookings appeared empty. Added a
  dedicated v2 mapper that injects the project id and resolves the booker from
  employee initials.
- **Version history captured empty load-transient snapshots.** An auto-capture
  firing during a project switch/reload could snapshot a near-empty workspace,
  producing misleading "everything removed" compare summaries and a data-loss
  restore risk. Empty transient auto-captures are now skipped, and a failed or
  empty compare surfaces a diagnostic instead of a silent empty diff.
- **Steering committee and TimeLog links were not versioned or restorable.**
  They are now included in the version payload, diff, and restore.

### Changed

- **Delete individual version-history snapshots.** Each snapshot row gains a
  confirm-gated Delete button.

## [0.173.0] - 2026-07-10 "Jordan"

### Added

- **Local undo for destructive edits (audit #11).** A multi-level (~10), in-memory
  undo that reverses destructive edits — single/bulk deletes, clear-all, and bulk
  edits — across every entity (tasks, RAID, changes, stakeholders, milestones,
  absences, shifts, resources) and on **every storage backend**, closing the gap
  where file/IndexedDB projects had no recovery (version history is Turso-only).
  Three ways to undo: an **Undo** button on the action toast, global **Ctrl/⌘+Z**
  (ignored inside text fields so native undo still works), and a **top-bar control**.
- Item-level restore: only the rows an operation touched are affected, so an undo
  survives edits made to *other* rows in between, and it never overwrites a live
  row whose id was reused after a delete (the recovered row is re-minted instead).
- Undo actions are recorded in the activity log.

### Notes

- Undo is session-scoped and in-memory by design (a reload starts fresh; the
  destructive save has already committed). Redo and cross-reload undo are out of
  scope. Deleting a **resource / role / discipline / grade** is not yet undoable —
  those deletes cascade across entities (removing linked absences/shifts, clearing
  FK references), so a correct undo needs a follow-up composite-restore pass rather
  than a partial (potentially inconsistent) one.

## [0.172.0] - 2026-07-10 "Corey"

### Added

- **Weekly status digest (audit #7).** A new per-project digest card on the Dashboard summarizes the
  project — overall RAG (with the change since last time), overdue tasks, milestones due soon, and open
  RAID — on a per-device weekly cadence (configurable 7 / 14 / 30 days in Settings → Integrations,
  default off). Enable it and the card appears on your next Dashboard visit; it also renders on demand via
  a **Generate now** button. The digest can optionally be **emailed via Outlook** (Microsoft Graph),
  announced by a **desktop notification**, and prefixed with an **AI-written narrative** — each gated
  behind its respective integration/AI setting and fully fail-soft, so the deterministic digest always
  works on every backend. Per-project scope for this release; a portfolio-wide digest is a planned
  follow-up. Pure engine (`digest/digest-model`, `digest-state`, `digest-email`, `digest-narrative`,
  `digest-config`) + a render-scope hook (`use-digest`) + a self-hiding card; no new persisted Workspace
  field (the cadence state and config are per-device, swept by the app-reset config wipe).

## [0.171.0] - 2026-07-10 "Clark"

### Added

- **Gantt milestone baseline ghost bars.** Each milestone now shows a hollow
  "ghost" diamond at its committed baseline date — taken from the pinned Turso
  snapshot — with a dotted connector to its current date and a signed `+Nd` /
  `−Nd` slip label, so schedule drift is visible right where you plan. A default-on
  "Baseline" toggle in the Gantt toolbar shows/hides the overlay. Turso-gated
  (the overlay and toggle appear only on projects with a pinned baseline snapshot;
  tasks have no per-task baseline data, so this is milestone-only).

## [0.170.2] - 2026-07-10 "Doctorow"

### Fixed

- **Entity create no longer silently clobbers a concurrent row (data-loss race).**
  The Stakeholders, Changes, RAID, and Milestones "Add" modals mint the new
  row's id at modal-open; a concurrent writer (the AI create tool, a second
  browser tab, a bulk edit) could commit that id before you saved, and the save
  then overwrote that row instead of appending. Saves now decide create-vs-update
  by the modal's intent (not id-existence) and re-mint a create's id if it was
  taken, so both rows survive. (Resources was already safe; the fix is now the
  shared `resolveEntitySave` core across all five entities.)
- **Editing a row that was deleted elsewhere surfaces a toast** instead of
  silently dropping the edit — across Stakeholders, Changes, RAID, Resources,
  and Milestones.

## [0.170.1] - 2026-07-10 "Doctorow"

Two TimeLog follow-up fixes for the 0.170.0 customer-scoped booking fetch. No storage format change, no new fields.

### Fixed
- **Customer-scope picker resets correctly when you switch projects in place**: the render-time reconcile that seeds the Time-bookings customer picker (from a persisted scope, or auto-resolved from the project's customer name) is now gated so an in-place project switch doesn't seed the new project from the *old* project's stale flags/links before its own workspace has hydrated. A manual pick still always wins over both.
- **Large customer fetches no longer time out**: the `/api/timelog` proxy capped every upstream request at 10 s, but the v2 per-project time-registrations endpoint returns a project's entire (unpaged) history in one response, so a large or closed project legitimately took longer and the fetch dropped that project's data with a "TimeoutError". The v2 per-project call now gets a 30 s budget (matching the reference implementation) while all other calls keep the 10 s guard, and the proxy's failure log now names the failing endpoint and elapsed time (secret-free) so any future upstream stall is attributable.

## [0.170.0] - 2026-07-09 "Doctorow"

TimeLog integration: the booking fetch can now be scoped to the customer a project is created for. No storage format change (the scope rides the existing `timelogLinks` JSON blob — no new persisted Workspace field, no golden regen).

### Added
- **Customer-scoped booking fetch (ported from project-burndown-dashboard)**: previously "Fetch bookings" pulled every ticked user's entire timesheet history across all customers/projects. You can now pick a TimeLog customer in the Time bookings header (or let it auto-resolve from the project's customer name); "Fetch bookings" then loads only that customer's projects' registrations — resolving the customer's projects, then fetching each project's bookings via the TimeLog v2 per-project endpoint. This sharply cuts the data pulled. Selecting "All customers" keeps the existing per-user fetch. The chosen scope persists per project.
- The `/api/timelog` proxy now allows the `/v2/` API namespace (per-project time-registrations) alongside `/v1/`; host allowlist, private-IP block, and traversal/CRLF guards are unchanged.

### Fixed / hardened
- Persisting the customer scope uses a functional workspace update, so a link edit made during the (long, serial) per-project fetch is never reverted.
- Fetched registrations are clamped to the requested date window client-side (defensive — the v2 endpoint is passed the dates but isn't relied on to honour them), so a scoped fetch can never silently ingest a project's full history.
- A customer that resolves to zero visible projects no longer clobbers previously-fetched totals with an empty result; an info notice explains the empty customer / no-access case.

## [0.169.4] - 2026-07-08 "Onyebuchi"

Bugfix for the Budget bucket editor. No storage format change, no new fields.

### Fixed
- **You can now add roles and disciplines to budget buckets at the default view**: the detailed-planning allocation controls (the add-role and add-discipline pickers) were tagged as a "Full"-tier field, but the app's default field-visibility tier is "Advanced", so the controls were hidden unless you manually switched the Budget editor to Full via the ⚙ field controls. They now show at the default Advanced tier. This also makes the 0.169.3 "add a role line first" guidance actionable.
- **Empty rate card is no longer a dead end**: when a project has no roles or disciplines defined yet (e.g. a freshly AI- or TimeLog-created project), the allocation picker showed a misleading "All roles are already allocated" message. It now reads "No roles/disciplines defined" and shows a hint pointing to Resources → Manage roles, where reference data is defined.
- Note: if a project's Budget field visibility was manually customized before this release, the stored setting may still hide the controls — open the ⚙ field controls in the Budget editor and enable "Detailed budget planning" (or reset to default).

## [0.169.3] - 2026-07-08 "Onyebuchi"

Bugfix for the Time bookings (TimeLog) "Apply to budget" action. No storage format change, no new fields.

### Fixed
- **"Apply to budget" no longer silently does nothing for a bucket with no role line**: linking a TimeLog project to a budget bucket that had booked hours but no role/discipline allocation left the Apply button enabled and the confirm dialog showing a count, yet clicking Apply wrote nothing — actual hours are stored on a bucket's role line, and a bucket with zero allocations had nowhere to put them. `planApply` now skips buckets that `applyActualsToBuckets` cannot write, so the affordance no longer lies, and a notice explains that such buckets need a role added in the Budget view first. Blended-mode buckets now correctly apply into their `disciplineAllocations` (previously only detailed buckets' `allocations` were written, so blended buckets were a second silent no-op).

## [0.169.2] - 2026-07-08 "Onyebuchi"

Bugfix for AI project creation. No storage format change, no new fields.

### Fixed
- **AI-created projects now populate the Resources directory**: describing/importing a project with the AI assistant created the tasks (with the named people as free-text assignees) but left the Resources directory empty, and the Time-bookings People picker had no resources to link a TimeLog user to. `parseProposal` was silently dropping the model's `seed.resources` while narrowing the proposal, so nothing downstream ever received the seeded people. The narrowing now passes `resources` through, so the directory is seeded and task/RAID/stakeholder owners link to those entries by name (or email).

## [0.169.1] - 2026-07-08 "Onyebuchi"

Bugfix for the Time bookings (TimeLog) integration. No storage format change, no
new fields.

### Fixed
- **Synced hours now populate the budget**: a person or project that was *auto*-matched in the People/Projects tables (shown with an "Auto" badge) attributed no hours — every booking fell into "Unattributed" and Booked stayed 0h, because aggregation resolved only the explicitly-pinned (manual) links while the tables displayed the effective auto+manual matches. Aggregation now resolves the same effective links the matching UI shows, so auto-matched bookings reach the budget. (Project refs are also derived before aggregation, so project-by-name auto-matching works on the first fetch.)

## [0.169.0] - 2026-07-08 "Onyebuchi"

Resources & Time bookings follow-up — a batch of UX fixes and an AI-import gap
closed. No new persisted fields (the two new preferences are per-device
settings; the AI proposal's resource list is transient), so older files load
unchanged and no storage format changed.

### Added
- **Collapsible People in Time bookings**: the People matching list is now a disclosure (heading toggle) so a large org directory can be folded away, and the whole view scrolls — Projects and the Apply-to-budget bar are always reachable even when the people list is long. Collapse state persists per-device.
- **Include/exclude externals in the resource Calendar**: a per-device toggle in the calendar toolbar hides or shows rows backed by an external resource (rows for never-linked typed contractors always show).
- **AI project creation seeds the resource directory**: describing or importing a project that names team members now populates the Resources directory and links those people to the tasks/risks/stakeholders they own (by name or email), instead of leaving them as plain-string assignees with an empty directory.

### Changed
- **Deleting a resource clears its calendar entries**: removing a resource (single or bulk) now also removes that person's absences and shifts, so no stale "ghost" row lingers in the calendar. A same-named surviving resource's entries are never swept up. Both delete confirmations note the cascade.

### Fixed
- **Planning-grid inputs stay visible on hover**: the per-period utilization and absence-override inputs no longer dissolve into the row hover colour (they now carry an opaque fill in both light and dark modes).

## [0.168.0] - 2026-07-07 "Solomon"

Resources & rate-card enhancement — a batch of directory, rate-card, and
AI-assistant improvements. New persisted fields (`Resource.isExternal`,
`Resource.emails`, `Role.order`) ride the existing six write paths; no breaking
changes (older files load unchanged; existing Turso DBs self-heal).

### Added
- **Single role picker**: the resource directory now assigns a role with one dropdown listing the rate-card roles (labelled "Discipline Grade"), replacing the separate discipline + grade selects. New discipline×grade combinations are still authored in the rate-card editor.
- **Drag-to-reorder rate-card rows**: rows in the rate card carry a manual order (persisted) and can be dragged to reorder; dragging is disabled while a column sort is active.
- **External resources**: mark a resource external — it stays planned and capacity/absence-tracked but contributes zero to every cost and budget figure (budget report, resource report, and the planning-grid cost columns).
- **Additional email addresses**: a resource can hold extra emails beyond the primary; the directory shows them semicolon-separated and each is a button that copies the address to the clipboard.
- **Bulk edit + delete in the directory**: select rows to bulk-set role, external flag, active/archived status, and contact fields, or bulk-delete (confirm-gated).
- **AI can manage the resource directory**: new `get_resource`, `update_resource`, and `delete_resource` tools (resources previously had create + list only).
- **Clear stray workload rows**: an "unlinked" workload row (an assignee/owner string matching no resource) can be cleared — tasks and RAID items are unassigned (kept), and the name's absences/shifts are removed (they can't exist without a person).

### Changed
- The directory's discipline and grade columns are collapsed into one sortable Role column.

## [0.167.0] - 2026-07-06 "Rajaniemi"

Roll-up of the codebase-audit improvement campaign — a series of data-integrity,
performance, correctness, accessibility, and gap-closing batches that shipped
internally without a version bump — plus the workload-actionable feature. No
breaking changes.

### Added
- **Global search now covers budgets and resources** (previously only tasks, RAID, changes, milestones, and stakeholders): search a person by name/email/department or a budget by name/PO number and jump straight to it.
- **Per-field change diffs in the activity log**: an update event now records which fields changed (e.g. `status: Open → Closed`), rendered as a small list under the entry — turning coarse "X updated" lines into an audit trail. Per-device only (not exported).
- **The workload view is actionable**: a new "Util (now)" column edits a resource's near-term utilization inline (the same period the over-allocation alert flags), and the overdue-task count opens an inline triage popover to reassign (owner select) or reschedule (due date) a resource's overdue tasks without leaving the view. Jira-synced tasks are read-only there.
- **Keyboard navigation for the resource calendar grid**: arrow keys move between day cells (± day / ± assignee), Home/End/Ctrl+Home/End and PageUp/Down jump within the window; the grid is now a single tab stop (APG grid pattern).
- **Collapsed-sidebar sub-menu flyout**: when the sidebar is collapsed to the icon rail, a parent with children (e.g. Dashboard → Next actions/Trends) opens a popover so the nested views stay reachable.
- **Mobile off-canvas sidebar drawer**: on narrow screens the menu button opens the sidebar as a focus-trapped overlay with a backdrop, instead of only shrinking to an icon rail.
- **Branded confirmation dialogs** replace the browser's native `window.confirm` for destructive actions (clear-all, deletes, disconnects, chat-clear), with consistent styling and keyboard/ screen-reader behaviour.
- **Import drops a warning** when rows are rejected during a CSV/Markdown load, instead of silently discarding them.
- **Keyboard shortcuts documented** in the Help panel (⌘K/Ctrl-K to focus search, `/`, F4 push-to-talk).

### Changed
- **Accessibility hardening across the shell**: focus moves to the main content region on a view change (so keyboard/screen-reader users follow the swap); the project switcher menu has roving arrow-key navigation and returns focus to its trigger on Escape; the modern shell announces the active view to screen readers; long-running controls expose a busy state; toggle-button labels stay coherent with their state.
- **Performance**: the global-search index and the Gantt search haystack are precomputed once and reused per keystroke; task-row context churn on edits is bounded (volatile lookups split into their own context so an edit re-renders only the affected cell); calendar auto-sync pushes are staggered to avoid a save-time request herd.
- **Data-integrity / transparency**: a corrupt project file surfaces a load error instead of silently loading empty then overwriting; settings/secret write failures and swallowed calendar-push/status-check failures now surface a toast + diagnostic log entry.

### Fixed
- **Bulk edit / clear-all / voice clear-all** and several inline entity saves now use functional state updaters, so N edits in one tick compose instead of the last write clobbering the rest.
- **RAID/change/stakeholder inline edits** correctly accumulate multiple push segments (voice dictation) instead of overwriting.
- Removed a false "drag the handles to draw a dependency" claim from the Gantt help; corrected several stale help strings.
- A dead `rate === 0` currency branch and other small correctness nits from the audit.

## [0.166.0] - 2026-07-05 "Mohamed"

### Added
- **Inline "Ask Claude" per-item edit on RAID, changes, milestones, and stakeholders** (SP2): the ✨ hover popover that shipped for tasks now works on every register row. Describe a change in plain language; Claude proposes it in **one bounded call**, and the popover shows a **preview diff** — field changes plus any related items it would create — before anything is written. Confirm applies through the existing AI CRUD tools, so every write runs through its entity sanitizer. Built on one generic engine driven by a per-entity descriptor (tasks refactored onto it), so the preview never diverges from what Apply persists — including surfacing a sanitizer-induced RAID status reset when a category change invalidates the current status. Gated behind the AI master switch; disabled in pop-out windows.

### Changed
- **Inline-edit dialog is now focus-trapped** and restores focus to the ✨ trigger on close (applies to the task popover too).

### Fixed
- **A left-open inline edit auto-closes when its pane stops being the active view**, so it can't reappear (and steal focus) after navigating away via search, a deep-link, or browser back/forward.

## [0.165.0] - 2026-07-03 "Kritzer"

### Added
- **Inline "Ask Claude" per-item task edit**: a ✨ hover icon on a task's table row / Kanban card (also available from the row menu) opens a popover where you describe a change in plain language; Claude proposes the edit in **one bounded call** (no agentic loop), and the popover shows a **preview diff** — field changes plus any related items it would create (RAID / change / milestone / stakeholder) — before anything is written. Confirm applies the changes via the existing AI CRUD tools, so every write still runs through its entity sanitizer. Gated behind the AI master switch; disabled in pop-out windows and on Jira-synced tasks (Jira owns those fields); a stale response from an earlier request is discarded. No chat window needed for a quick one-off edit.
- **"Reload project" affordance**: a new control next to the project switcher (and in Settings → Storage) re-fetches the current project's data after a load error, without navigating away.
- **"Configure AI assistant" button** on the new-project screen, so you can set up the AI master switch and API key without leaving the create flow.

### Changed
- **AI model picker no longer pre-fills from the offline model registry.** The dropdown stays empty (aside from the currently-selected model) until a successful live `/v1/models` poll returns real models, with a hint to enter a valid API key when it can't reach Anthropic.
- **Portfolio-storage switch removed from the empty state** — it could only ever land you in a different, still-empty portfolio, so the control was dropped from that screen (it remains available in Settings → Integrations).
- **Tech-debt: duplication-reduction slice 6.** A generic `decodeMdTable` markdown-table decoder replaced several near-identical per-entity decoders, plus an intra-file tsx self-clone extraction; the duplication gate ratcheted from 2.7% to **2.4%**.

### Fixed
- **Turso portfolio-switch flash**: switching to Turso portfolio storage no longer flashes the current screen before bouncing to the new-project screen — a loading state now covers the project-list load so the transition is clean.

## [0.164.1] - 2026-07-03 "Cixin"

### Changed
- **Relicensed from Apache-2.0 to the European Union Public Licence v1.2 (EUPL-1.2).** The `LICENSE` file now carries the official English EUPL-1.2 text; the SPDX identifier in `package.json` and the in-app license link (Settings footer / Help panel) point to the [European Commission's EUPL-1.2 page](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12). The `NOTICE` file was removed — the EUPL, unlike Apache-2.0, has no NOTICE mechanism. The bundled leadership operating-guide's embedded license notice was updated to match. No functional/code behaviour changes.

## [0.164.0] - 2026-07-02 "Cixin"

### Added
- **Opt-in background auto-pull + deletion-semantics (SP5)** — the final slice; **the two-way calendar sync roadmap is now complete**. Each entity's existing **auto-sync** toggle is now **bidirectional**: in addition to auto-pushing changes to Outlook, it runs a **background auto-pull every 15 minutes** (and on tab re-focus) that applies **Outlook date reschedules back into the app** for **tasks, RAID items, changes, and absences**. Safe moves (unchanged since the last agreed baseline) apply **silently**; a move you also changed locally is skipped and surfaced as a single, **de-duplicated** "N calendar conflicts — open Pull to resolve" toast (the summary modal still opens only on a **manual** Pull). Each silent auto-apply is recorded in the **activity log**. **Deletion-semantics**: when an event is **definitively gone** (removed or cancelled in Outlook) the app now **prunes the stale calendar link and its sync baseline** so it stops re-appearing on every pull — and this is **truncation-safe** (an event merely beyond the fetch page-cap is never mistaken for a deletion). Milestones keep manual pull only. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- Auto-pull reuses the existing per-entity `.auto` flag (no new settings/UI), the generic pull hook (new `background` mode: non-interactive token, no modal, prune, deduped count toast), and the proven scheduled-job-runner pattern for the runner (`use-calendar-auto-pull.ts`, ref-stable, overlap-guarded). A cross-instance in-flight lock keeps a manual and a background pull for the same entity from stacking. **Known behaviour**: with auto-push also enabled, a pruned event whose entity is still pushable is re-created on the next push (matches the existing write-back self-heal); a permanent per-item opt-out is future work. No new persisted `Workspace` field or column, no golden fixtures.

## [0.163.0] - 2026-07-02 "Sapkowski"

### Added
- **Absence two-way Outlook calendar pull (SP4)**: the final entity of the two-way calendar sync. A manual **"Pull from Outlook"** button on the **Resources** view fetches the current dates of the absence calendar events and applies **reschedules made in Outlook back onto absences**. Absences are the only **multi-day** entity, so the pull is **faithful to the whole range** — it reads both the event's **start and end** and maps them back, reflecting an Outlook **move _or_ resize** (the inclusive end is derived from Graph's exclusive all-day end). Conflicts follow the same **app-wins** rule: an Outlook change is auto-applied **only when the absence is unchanged since the last agreed baseline** — otherwise it is surfaced as a **per-row conflict** you resolve (keep the app's dates or take Outlook's), never a silent overwrite. Events **removed or cancelled in Outlook** raise a **deletion notice**, and a **summary modal** lists what was applied, the conflicts, and the deletions. Absences only in this slice. Requires Microsoft 365; pop-out windows are read-only. **The pull roadmap (milestones · tasks · RAID · changes · absences) is now complete** — only auto-pull (SP5) remains.

### Notes
- The shared pull engine, read helper, generic hook, and summary modal gained an **optional event end date** so absences can carry a range; every new field is optional, so the four single-date entities (milestones/tasks/RAID/changes) stay **byte-identical** (baseline value unchanged, no extra plan-object keys, no changed rendering). The per-device sync baseline (`lop-app:calendar-sync-baseline`) stores a range as `"start|end"`. No new persisted `Workspace` field or column (`Absence.outlookEventId` already exists), no new golden fixtures. Like RAID/Change, absence is a thin callback-prop pane, so the pull hook + summary modal live in `task-manager.tsx` and thread through `workspace-section` to `resources-panel`.

## [0.162.0] - 2026-07-02 "Bennett"

### Added
- **RAID + Change two-way Outlook calendar pull (SP3)**: the two-way calendar sync — which gained pull directions for milestones in 0.160 and tasks in 0.161 — now extends to **RAID items and changes**. A manual **"Pull from Outlook"** button on the RAID and Change panes fetches the current dates of their calendar events and applies **date reschedules made in Outlook back onto RAID target dates and change decision dates**. Conflicts follow the same **app-wins** rule: an Outlook move is auto-applied **only when the item is unchanged since the last agreed baseline** — otherwise it is surfaced as a **per-row conflict** you resolve (keep the app's date or take Outlook's), never a silent overwrite. Events **removed or cancelled in Outlook** raise a **deletion notice**, and a **summary modal** lists what was applied, the conflicts, and the deletions. RAID + changes only in this slice. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- Reuses the SP1/SP2 generic pull engine, hook, and per-device sync baseline (`lop-app:calendar-sync-baseline`), and summary modal. Unlike the fat Tasks pane, RAID and Change are thin callback-prop panes, so both pull hooks live in `task-manager.tsx` and thread through `workspace-section`. No new persisted `Workspace` field or column (`RaidItem.outlookEventId` / `ChangeItem.outlookEventId` already exist), no new golden fixtures. Absences (SP4) and auto-pull (SP5) follow.

## [0.161.0] - 2026-07-02 "Newitz"

### Added
- **Task two-way Outlook calendar pull (SP2)**: the two-way calendar sync — which gained its first pull direction for milestones in 0.160 — now extends to **tasks**. A manual **"Pull from Outlook"** button on the Tasks (**Open Points**) view fetches the current dates of the task calendar events and applies **due-date reschedules made in Outlook back onto the tasks**. Conflicts follow the same **app-wins** rule: an Outlook move is auto-applied **only when the task is unchanged since the last agreed baseline** — otherwise it is surfaced as a **per-row conflict** you resolve (keep the app's date or take Outlook's), never a silent overwrite. Events **removed or cancelled in Outlook** raise a **deletion notice**, and a **summary modal** lists what was applied, the conflicts, and the deletions. **Jira-synced tasks are excluded** (Jira owns their dates). Tasks only in this slice. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- Reuses the SP1 pull engine, per-device sync baseline (`lop-app:calendar-sync-baseline`), and summary modal. No new persisted `Workspace` field or column (`Task.outlookEventId` already exists), no new golden fixtures. RAID + changes (SP3), absences (SP4), and auto-pull (SP5) follow.

## [0.160.0] - 2026-07-02 "Ellison"

### Added
- **Milestone two-way Outlook calendar pull (SP1)**: the calendar sync — until now write-only (app → Outlook) — gains its first **pull** direction. A manual **"Pull from Outlook"** button in the Milestones toolbar (next to "Push to Outlook") fetches the current dates of the milestone calendar events and applies **date reschedules made in Outlook back onto the milestones**. Conflicts follow an **app-wins** rule: an Outlook move is auto-applied **only when the milestone is unchanged since the last agreed baseline** — otherwise it is surfaced as a **per-row conflict** you resolve (keep the app's date or take Outlook's), never a silent overwrite. Events that were **removed or cancelled in Outlook** raise a **deletion notice**. A **summary modal** lists what was applied, the conflicts to resolve, and the deletions; a **per-device sync baseline** records each event's last-agreed date. Milestones only in this slice. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- No new persisted `Workspace` field or column: the sync baseline is a per-device localStorage store (key `lop-app:calendar-sync-baseline`), excluded from exports and Turso and cleared on app reset. First of a multi-slice two-way calendar sync roadmap (tasks · RAID · changes · absences to follow).

## [0.159.1] - 2026-07-01 "Gladstone"

### Changed
- **Absence calendar-sync polish.** Pushed resource-absence Outlook events are richer: each now carries a **free/busy status** (`training` shows as **busy**, all other types as **out-of-office**), a **secondary Outlook category** matching the absence type (vacation / sick / training / other) so events can be filtered by type, and the event body **re-syncs automatically when the absence note changes** (previously a note-only edit needed a manual push). No settings or storage changes; the reconcile category is unchanged so existing synced events are unaffected.

## [0.159.0] - 2026-07-01 "Gladstone"

### Added
- **Resource-absence Outlook calendar write-back (SP4)**: the generic calendar write-back — already covering milestones, tasks, RAID items, and change decisions — now extends to **resource absences**, completing the roadmap. Each current or upcoming absence (`endDate` today or later) is pushed to the authenticated user's Outlook calendar as a single **multi-day all-day event** spanning its start→end range. **Sick leave is excluded** for privacy; vacation, training, and other absences sync. Toggled independently: an **"Add to Outlook calendar"** switch with a manual **"Push to Outlook"** button in the Resources view, plus the same switch (and optional **auto-sync**) centrally in Settings → Integrations → **Calendar write-back**. Events are tagged per project + entity type, so absence syncs never touch the milestone, task, RAID, or change calendar entries. Auto-sync runs quietly in the background (debounced, no consent pop-ups) when enabled. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- Completes the generic calendar write-back engine (milestones · tasks · RAID · changes · absences). No new Turso table or export field; `Absence.outlookEventId` rides the existing six absence write paths.

## [0.158.0] - 2026-07-01 "Erikson"

### Added
- **Change decision-date Outlook calendar write-back**: the calendar write-back that already covered milestones, tasks, and RAID items now extends to **change-control items**. A decided change — one that carries a **decision date** — is pushed to the shared Outlook calendar as an **all-day event on its decision date**. Like the other entity types it is toggled independently: a per-pane **"Add to Outlook calendar"** switch with a manual **"Push to Outlook"** button in the Changes pane, and the same switch (plus an optional **auto-sync**) centrally in Settings → Integrations → **Calendar write-back**. Only changes with a decision date are pushed (clearing the date removes the event on the next sync); events are tagged per project + entity type so the change syncs never touch the milestone, task, or RAID calendar entries. Auto-sync runs quietly in the background (debounced, no consent pop-ups) when enabled. Requires Microsoft 365; pop-out windows are read-only.

### Notes
- `ChangeItem.outlookEventId` persists across all backends (JSON, CSV, Markdown, Turso single + multi-tenant, IndexedDB); existing databases self-heal the new column. The per-device calendar-sync toggle lives in `settings.outlookCalendar` and is excluded from exports and Turso.

## [0.157.0] - 2026-07-01 "Baxter"

### Added
- **Outlook calendar write-back for tasks and RAID**: the calendar write-back that already covered milestones and steering-committee meetings now extends to **tasks** (as all-day events on their due date) and **RAID items** (on their review/target date). Each entity type is toggled independently — a per-pane **"Add to Outlook calendar"** switch with a manual **"Push to Outlook"** button, and the same switches (plus an optional **auto-sync**) centrally in Settings → Integrations → **Calendar write-back**. Only active items with a date are pushed (finishing a task, closing a RAID item, or clearing its date removes the event on the next sync); events are tagged per project + entity type so the syncs never touch each other's calendar entries. Auto-sync runs quietly in the background (debounced, no consent pop-ups) when enabled. Requires Microsoft 365; pop-out windows are read-only.
- **Stakeholder map drag-and-drop**: on the Influence / Interest map you can now drag a stakeholder chip between the four quadrants to update its influence and interest levels directly — no need to open the edit modal. Dragging into the high-influence or high-interest side promotes that axis; dragging out of it steps a "High" down to "Medium" while preserving an existing Medium/Low. Read-only in pop-outs.

### Notes
- `Task.outlookEventId` and `RaidItem.outlookEventId` persist across all backends (JSON, CSV, Markdown, Turso single + multi-tenant, IndexedDB); existing databases self-heal the new column. The per-device calendar-sync toggles live in `settings.outlookCalendar` and are excluded from exports and Turso.

## [0.156.0] - 2026-07-01 "Kingfisher"

### Added
- **Multi-project Jira sync**: the Jira integration now syncs more than one project. A single **primary project** stays fully two-way and remains the target for creating new Jira issues and for the issue-type / assignee pickers, while Settings → Integrations → Jira → **"Also sync from other projects"** lets you add extra projects to sync — each with a per-project **read-only** toggle (default on). Read-only projects are pull-only: their issues sync into the app but your local edits never push back (Jira-managed fields revert on the next sync), whereas two-way extras behave like the primary. The sync JQL queries all selected projects at once; a single-project setup is unchanged. Configured extras remain manageable (read-only toggle + remove) even before a fresh connection test reloads the project list.
- **Read-only telegraph**: a task's Jira badge distinguishes a **watched / read-only** project (padlock) from a **two-way** one (sync arrows), and the task editor shows a read-only warning banner naming the project — so it is always clear which edits will stick.

### Notes
- The extra-projects list is per-device Jira settings (`settings.jira.extraProjects`), not workspace/project data: it is excluded from exports and never written to Turso, CSV, or Markdown. Existing single-project configurations load and sync unchanged.

## [0.155.0] - 2026-07-01 "Valente"

### Changed
- **Next actions redesign**: the Action Center now opens with a focus **"Do this first"** card for the single most-urgent action (with its full call-to-action set), above the kept Now / Soon / Monitor tiers. Compact rows are **action-first** — each leads with its real next step (assign owner, reschedule, clear blocker, re-baseline, draft, mark done, or open) with the rest folded into a "⋮" overflow; the source label moved into the reason line and the numeric score now shows only in expert mode. Tier urgency reads from a coloured dot + left stripe. The hero's primary button is prominent (filled) for every action type, including the popover actions (assign / escalate / re-baseline / reschedule).

### Fixed
- **Contrast**: the tier count and hero label no longer use the amber RAG *text* token, which fell below WCAG AA as small text on the Dark and Dashboard styles (3.5:1 / 4.4:1); tier colour now rides the non-text dot and stripe instead. The Next actions view was added to the automated accessibility gate, so this is verified on every build across the light, dark, and Dashboard styles.

## [0.154.0] - 2026-06-30 "Mitchell"

### Changed
- **Clearer resize anchors**: every data-table column-resize handle now shows an always-visible vertical "⋮" grip (instead of an invisible strip), dim at rest and brightening to the table-head accent on hover and throughout a drag. The native pane/window and resize-textarea corner grips are accent-tinted so they're easy to spot. Palette-safe (token-driven, no off-palette colour) and hidden in print.

## [0.153.0] - 2026-06-30 "Slatter"

### Added
- **Custom color schemes**: Settings → Appearance gained a third "Custom" visual style alongside Petrol and Dashboard. A scheme is your own palette (brand primary, accent, background, surface, text and the RAG status colours, plus an Advanced disclosure for the remaining role tokens) bundled with the app name and footer slogan. Build, name, save, rename, delete, and import/export schemes as JSON; the AA-safe text variants are derived automatically and a live WCAG contrast panel warns (non-blocking) about low-contrast pairs. Custom is light-only (it pins light like the Dashboard style) and applies pre-paint with no flash on reload. Schemes are per-device (never exported with project data) and imported colours are validated to hex.

### Fixed
- **Scheme coherence**: selecting, saving, importing, or deleting a scheme now keeps the active scheme exactly in sync with what is rendered (previously these could diverge — e.g. selecting a saved scheme didn't recolour, or a deleted scheme's colours lingered). Applied edits persist to the active scheme so they survive a reload.
- **Branding ownership**: under Custom the scheme owns the app name and footer slogan (the duplicate global inputs are hidden), so switching schemes no longer leaves a previous scheme's slogan behind, and applying a colour-only scheme never wipes a globally-set logo.

## [0.152.0] - 2026-06-30 "Tidhar"

### Changed
- **Streamlined view chrome**: redundant page headings were removed and toolbars tidied across many views — the Dashboard (Print/Reset-size now stacked beside the greeting; Print shows an icon only), Reports (Add/Remove-report moved to the left), Activity (the header now reads "N entries logged"), Help (tabs, search and Print/Reset share one row with a full-width search box), Documents, Time bookings (the "enable Timelog" note moved into the button row), RACI, Calendar and Planning (action buttons moved into their filter/control rows), and the Resources overview (heading renamed to "Overview").

### Fixed
- **Printing**: long views now print across multiple pages instead of being clipped to a single page, and printed output no longer shows scrollbars or rounded container boxes. (Root cause: per-view inner scroll containers were never reset for print, and the print root was pinned to one page's height via `inset:0`.)

## [0.151.0] - 2026-06-30 "Swanwick"

### Added
- **Documents card grid**: the Documents view is now a responsive, filterable card grid. Each card shows the file's type (PDF/Word/Excel/image/folder/link), a host badge (SharePoint/Confluence/GitHub/…), and the date it was added; you can filter by source entity, search by name, and sort by name/added/source/type. New links capture an "added" date.
- **Documents tip banner**: a contextual "Learn more" callout atop the Documents view, backed by a new Documents Help concept.
- **Column show/hide saved in views**: RAID, Milestones, Changes, and Stakeholders panels gained a column-configuration popover to show/hide individual table columns; the choice is stored as part of a saved panel view.

### Changed
- **Dashboard**: removed the folded "Recent activity" disclosure from the landing cockpit.
- **Documents toolbar**: the Add button, source filter chips, search box, sort control, and Print/Reset-size buttons now share a single toolbar line.

### Fixed
- **/recovery hydration**: the recovery page and the safe-mode home banner are now rendered client-only, fixing a server/client hydration mismatch.
- **Version history**: automatic checkpoints no longer save a redundant version when nothing changed, and each version now shows how many records changed per entity (e.g. "RAID (3), Changes (1)") next to its timestamp.

## [0.150.0] - 2026-06-30 "Robson"

### Changed
- **"How it all connects" is now a 2D map**: the Help relations view renders concepts as boxed nodes on a grid with connector lines, matching the Information-flows diagram's look. Hovering or focusing a concept highlights its links and neighbours; clicking still jumps to the concept.
- **Shared diagram engine**: the relations map and the Information-flows diagram now share one reusable node-graph component, so the two diagrams look and behave consistently.
- **Information flows renders correctly in dark mode**: the diagram's node boxes now follow the colour theme instead of staying white.

## [0.149.0] - 2026-06-29 "Leiber"

### Changed
- **In-pane Help view is now tabbed**: the full Help view gained tabs in its header — **Help**, **Guided tours**, **How it connects**, and **Information flows** — beside the search box; clicking a tab swaps the body and only the active tab's body mounts. The search box appears only on the Help tab. This replaces the previous accordion region, and the contents list is resizable.
- **Floating Help panel reverted to content-only**: the pop-out Help panel returns to the shared content pane (no tabs); its introductory slogan line was removed.
- **Fix**: table-of-contents stacking in the Help content pane.

## [0.148.0] - 2026-06-29 "Kuang"

### Added
- **Help — guided tours, connections & data flows in one place**: the Help view's top area is now a single tabbed region with three panels — **Guided tours**, **How it all connects**, and **Information flows** — one open at a time (Tours by default). The information-flows diagram (previously only in Settings → Integrations) now also appears here.
- **Information flows — clearer, grouped diagram**: the diagram is reorganised into two colour-coded zones — *Your data* (local storage, **file storage**, Turso) and *Connected services* (Jira, Timelog, **SharePoint**, **Outlook**, Anthropic) — with Microsoft 365 split into separate SharePoint and Outlook nodes (9 nodes total). Shown in both Settings and Help.

### Changed
- **Redesigned Help content**: each topic now renders as a card with a clearer hierarchy, and the table of contents highlights the section you're reading as you scroll (scroll-spy). The floating Help panel is a little larger to suit the new layout.
- **Guided-tour cards**: each tour now shows an icon and its step count, and a completed tour offers "Replay tour".
- **Relations map**: the "How it all connects" concept map is now a vertical, easier-to-scan layout.

## [0.147.0] - 2026-06-29 "Rucker"

### Added
- **Full-width AI assistant + model switcher**: the AI assistant pane is now full-width (matching the other primary views) with a model-switch dropdown in a new top bar — live `/v1/models` with the curated registry as fallback — sitting just left of the reset-size button.
- **Analyze with AI — progress modal**: the Action Center "Analyze with AI" button is restyled like Ask Claude and moved beside the heading; while the call runs it shows a blocking progress modal with a Cancel that aborts the request.

### Changed
- **Unified Help layout**: the floating Help window and the in-pane Help view now share one grouped two-pane component (Concepts · Workflows · Features · What's automated) — a wider table of contents, clearer hierarchy, a smaller default floating-panel size, and a container-query responsive stack. The employer's AI-usage-policy link was removed from the Help footer.
- **View tips inside the card**: every view's contextual Help tip now renders inside its own rounded card (like Open Points) instead of floating above it; the shared above-card callout was removed.

## [0.146.0] - 2026-06-29 "Wecker"

### Added
- **AI model picker — live models + key validation**: the Settings → AI model dropdown lists live models fetched from your Anthropic account (`/v1/models`), with the curated registry as the offline fallback. The API key is validated for format on entry; a malformed key is discarded with a toast.
- **Action Center — signal grouping + caps**: all signals for one item (e.g. a task that is overdue *and* unassigned) collapse into a single row showing the strongest reason with a "+N more reasons" expander; the Now/Soon tiers cap at five rows with a show-more.
- **Action Center — layout**: each row has a colour-coded RAG urgency stripe, a compact "⋮" overflow menu for secondary actions, and expandable reasons.
- **Action Center — new signals**: a task-attention provider flags active tasks that are unassigned, stale (no update in 14 days), blocked, or dependency-blocked (an unfinished finish-to-start predecessor).
- **Action Center — inline resolutions**: resolve common signals in place — assign an owner, mark done, clear the blocker, or reschedule (date picker) — without leaving the Action Center.
- **Create project from multiple files**: the create-project wizard accepts multiple uploaded files in one go (invalid files are skipped with a notice) and shows a blocking progress modal with a Cancel that aborts the AI call.

### Changed
- `ChatModel` is now an open string (any live `claude-*` id), validated by pattern on load so a live-selected model survives a reload.

## [0.145.0] - 2026-06-28 "Arden"

### Added
- **Dashboard masonry cockpit**: the dashboard is now a single masonry of cards (CSS multicolumn) that packs tightly on wide screens instead of leaving large empty gaps under the short cards. Cards never split across a column; reading order is column-major, priority-first.
- **Trends widget click-through**: clicking the dashboard Trends card jumps to the Trends view. Trends is shown on the dashboard only when a Turso backend is active.
- **Dashboard sub-menu**: Next actions and Trends are now sub-menu entries under Dashboard in the sidebar (the Next-actions urgency badge bubbles up to Dashboard when the sub-menu is collapsed). The app opens on the Dashboard by default.
- **Resizable Portfolio health pane** with a reset-size button.
- **Add-first-item empty states**: budget, Gantt, milestones, changes, stakeholders, RAID, Open Points and Documents now show a click-to-add box when empty (text + "+ Add …"), with no solid outer box (matches the Gantt look); the data view keeps its border.

### Changed
- **Dashboard toggles removed**: the on-panel Compact (density) and Trends toggle buttons are gone. Density is set only in Settings → Appearance; Trends visibility follows the Turso backend.
- **Resource sub-views** show their own heading (Workload / Calendar / Planning) instead of a generic "Resources"; the Manage-roles heading was removed.
- **Flatter panels**: the solid outer box around empty states was removed; the Activity log and the Steering-committee form render flat.
- **Manage roles**: the rate-card table columns are no longer resizable (fixed default widths; the reset-column-widths button was removed).

### Fixed
- Milestones: a search/filter with no matches now shows a "no matches" message instead of the add-first-item box.
- The Trends sub-entry no longer appears in the classic sub-tab row on a file backend (it is Turso-only).

## [0.144.0] - 2026-06-28 "Nevala-Lee"

### Added
- **Timelog two-step fetch**: "Load people" now pulls the Timelog directory only (cheap); a filter box narrows it and you tick the people you want, then "Fetch bookings" pulls timesheets for the ticked employees only (org scope) — keeping request volume under the rate limit. Inactive/nameless directory rows are filtered out, rows can be removed individually (✕) or in bulk, the list is scrollable, and the fetched people + project matches persist per-device so they survive a view switch.
- **Load my projects**: load the projects where you are the Project Manager in Timelog, so a PM can match them to budgets before any bookings are fetched. An "Include closed projects" option also pulls finished projects, and a customer picker loads a single client's projects (server-side filter).
- **AI master switch**: a new "Enable AI assistant" toggle gates all AI features (chat, action suggestions, scheduled jobs, weight suggestions, describe-to-create). It is off by default, including for existing installs; the AI configuration stays collapsed until enabled.
- **One-time integration disclaimer**: the first time any integration or AI feature is enabled (AI, Jira, Microsoft 365, Turso or Timelog), a one-time security & responsibility note is shown and acknowledged once per device.

### Changed
- **Timelog reads now page through all results** (previously only the first ~10 rows of any list were ingested, badly undercounting booked hours) and retry transparently on rate-limit (429) responses with backoff; a Cancel button aborts an in-flight fetch and a Clear-all button resets the fetched data. A banner explains that a resource's hours count as booked only when its Timelog user is linked to a resource **and** the booking's project is linked to a budget bucket.
- **Settings → Integrations**: Jira configuration now lives inside the Integrations box (below Timelog); its fields appear only after "Enable Jira sync" is ticked. The stored-credential note now states secrets are encrypted at rest, and Timelog gained a help link to its personal-token page.

### Fixed
- Resource Directory: clicking a row's discipline/grade dropdown no longer also opens the edit modal.
- Timelog actuals aggregation now requires the plan granularity explicitly (removed a silent monthly default that could drop hours from earned-value), and non-project (absence) time no longer creates a blank project row.

## [0.143.0] - 2026-06-27 "Haldeman"

### Added
- **Portfolio health view** (Turso portfolios): a cross-project rollup that loads each project and runs the dashboard engine to show per-project RAG (overall/schedule/budget), completion %, open RAID and milestone health, plus aggregate KPIs across the portfolio. Turso-only (file-mode shows a "switch to Turso" hint); read-only and safe in pop-outs.

### Changed
- **Accessibility hardening**: the dashboard Trends toggle now keeps a stable "Trends" label with `aria-pressed` tracking the shown state (was announcing the opposite action); the AI-assistant and Kanban-board views are now covered by the accessibility gate.

### Fixed
- WCAG AA contrast on the AI-consent block (new darker purple) and on overdue due-dates on Kanban cards in dark mode.

## [0.142.0] - 2026-06-26 "Kloos"

### Added
- **Guided backend setup wizard**: a stepped wizard (Settings → Integrations, and the new-project window) walks through storage & connections (IndexedDB / file / Turso single / Turso multi-tenant + Microsoft 365), the AI assistant key, Jira, and Timelog, ending with a review summary. Integration steps are skippable; the existing flat Settings → Integrations panel remains as the advanced/edit surface. The wizard never appears in pop-out windows.
- **Information-flows diagram**: the Settings → Information flows diagram now includes the Timelog integration node (reached via the `/api/timelog` server-side proxy).

### Changed
- **Task editor Delete button**: moved to the footer's left edge and colorized (pink/destructive), separated from the other actions — matching the change-control edit modal. Applies to both the modern full-page task editor and the classic task modal.

### Fixed
- Delete button hover state now meets WCAG AA contrast in dark mode.
- Setup wizard: the review step reports Turso storage as configured only when a database URL **and** token are present (not merely the kind), and now includes Microsoft 365; the Timelog form is no longer duplicated across two steps; and the portfolio-mode "Save & switch" (which reloads the page) is hidden inside the wizard so it can't discard an in-progress create-project draft. Nested modals (the wizard opened from the create-project window) now handle Escape/Tab independently — closing the wizard no longer dismisses the create dialog underneath.

## [0.141.0] - 2026-06-26 "Asher"

### Added
- **Mockup-style polish**: the "Dashboard" visual style moves closer to its design reference — a completion-% gauge bar under the completion KPI (red→amber→green gradient; the Petrol style shows a solid brand-green bar), trend deltas as tinted pill chips, a lighter active look for segmented controls (white pill + green text on a grey track), and a subtle hover-lift on clickable tiles. All differences flow through CSS role tokens, so the Petrol style is unchanged. Chip tints are opaque pre-composited colors so the delta text stays WCAG AA even on tile hover.

## [0.140.0] - 2026-06-26 "MacLeod"

### Added
- **Dual-CI visual style switch**: a new "Dashboard" visual style (soft shadows, gradient-ready bars, conventional red/amber/green status, light table header) selectable in Settings - Appearance, alongside the flat Petrol style. Orthogonal to light/dark (the Dashboard style is light-only and pins light while active). All styling is CSS-token-driven; the palette-sweep + axe gates now scan every shipped combo (Petrol-light, Petrol-dark, Dashboard-light).

### Fixed
- Dark-mode contrast (WCAG AA) for brand dark-blue text on dark surfaces in the RAID, Gantt, and Budget views (surfaced by the expanded axe matrix).

## [0.139.0] - 2026-06-24 "Bacigalupi"

### Added
- **Timelog integration**: connect a Timelog timekeeping account (Settings → Integrations) to pull actual time bookings via a server-side SSRF-guarded `/api/timelog` proxy. Match Timelog users→resources and projects→budget buckets (auto-match by email/name/PO, manual override always wins). New "Time bookings" view surfaces booked-vs-budget win/loss and time KPIs (booked hours, billable %, unattributed) with a non-destructive "Apply to budget" action. Per-device device-sealed token; per-project link mappings persist across all backends.

## [0.138.0] - 2026-06-23 "Ryman"

### Changed

- The Dashboard KPI strip and the budget project/bucket metric cards (contribution margin, CPI, consumption) and the per-bucket hours breakdown now stack to a single column on small screens instead of forcing three or four columns and overflowing. The Jira-settings issue-type checkbox list collapses the same way. Desktop layouts are unchanged — these are additive responsive breakpoints matching the grid pattern already used by the Reports tile grids.
- Aligned the Change report's two side-by-side table grids (`gap-6` → `gap-4`) with the RAID report and the app-wide two-column gap convention, so the report tabs share one spacing rhythm.

### Fixed

- The Documents panel's per-row remove buttons now carry a row-unique accessible name (e.g. "Remove – Spec.docx") instead of an identical "Remove" on every row, so screen-reader users can tell which document a button deletes (WCAG 2.4.6). The Documents view is outside the axe CI gate, so this was previously undetected.

## [0.137.0] - 2026-06-23 "Hand"

### Changed

- Dashboard compact density now also tightens the gap between the two-column section grids (Progress + Budget, Milestones + Changes). Previously these gaps stayed at the comfortable size, so compact mode compressed everything except them; the spacing is now uniform. Added a `sectionGap` class to `dashboard-density.ts` (comfortable is unchanged — a no-op for existing users).
- Aligned the Reports health-card tile grid spacing (`gap-2` → `gap-3`) to match the adjacent inquiry tile grid, so the two peer grids share one rhythm.

## [0.136.0] - 2026-06-23 "Moorcock"

### Added

- Multi-row bulk edit on the RAID, Milestones, Changes, and Stakeholders panels: select rows with the new checkbox column (or select-all), then apply field changes to the whole selection at once via an inline panel where each field has its own enable toggle.
  - RAID: severity, owner, target date. Milestones: target date, achieved date. Changes: status, type, impact, requested by. Stakeholders: category, influence, interest.
- Built on a reusable stack (`row-selection`, `use-row-selection`, `bulk-edit-bar`, `bulk-edit-panel`); edits ride the existing per-entity save + sanitize path, so no new stored data.

### Fixed

- Entity save handlers (RAID/Changes/Stakeholders) now use functional state updaters, so applying a bulk edit to several rows persists every row instead of only the last one.

## [0.135.0] - 2026-06-23 "Silverberg"

### Added

- Shared interaction-state atoms (`interaction-styles.ts`) — a canonical keyboard focus ring, a 150 ms colour transition, and a subtle button press — composed onto every interactive control for consistent hover/focus/press feedback across the app.
- `EmptyState` component for composed "nothing here" views, replacing bare no-data lines on roughly fifteen lists (Dashboard, Milestones, Reports, Settings, History, Trends, Documents, Projects, and more).
- `Skeleton` / `PanelSkeleton` loading placeholders shown while each of the twenty lazily-loaded view panels fetches its chunk, so a first visit shimmers into place instead of flashing blank.

### Changed

- Normalised every weak `focus:ring-1` to the 2 px standard ring; form fields gain a focus ring + transition, buttons additionally get a press; bespoke semantic focus colours (invalid-state, consent, critical-path) are left intact.
- Swept Dashboard, the four entity panels and their edit modals (RAID / Milestones / Changes / Stakeholders), Budget / Resources / Reports, all Settings sections, the top-bar menus and global search, and Tasks / Kanban / Gantt for interaction-state consistency.

## [0.134.0] - 2026-06-22 "Vance"

### Changed
- The Change report lays its summary tables out in two columns — By type beside By status, By impact beside By requestor — instead of one stacked column.
- The Milestones panel now uses the standard bordered inner-scroller shell (matching the Resource Directory).
- The global search box sits at the left edge of the top-bar action cluster instead of between the icons.
- The Steering Committee content now has padding inside its panel shell.

### Added
- Column resizing, with a Reset-columns button, on the Documents panel and on the Steering Committee meetings and information-schedule tables.

## [0.133.0] - 2026-06-22 "Link"

### Added
- Saved views now extend to the Reports panel. Each of the three report tables (By assignee, By group, By label) persists its sort and filter as named per-device presets, completing the saved-views roadmap (tasks 0.130.0, cross-view 0.132.0, Reports 0.133.0).

## [0.132.0] - 2026-06-22 "Disch"

### Added
- Saved views now extend beyond the tasks list to the RAID, Milestones, Changes, and Stakeholders panels. Each panel gains the same Save / apply / delete preset control, capturing its search, filters, and sort. Presets are per-device and scoped to their own panel; column widths and pane sizes continue to persist independently.

## [0.131.1] - 2026-06-22 "Fowler"

### Fixed
- Hiding the top-bar timezone switcher now also clears any active display-timezone override, so timestamps no longer stay stuck in a previously chosen zone with no visible control to reset it.

## [0.131.0] - 2026-06-22 "Fowler"

### Changed
- The app now opens on the Dashboard instead of the AI Assistant.
- Dashboard: the Compact-view and Trends toggles moved into the card's header toolbar (beside Print), and the report date now sits on the "Overall" line.
- Steering committee now uses the same resizable, bordered pane layout as the other content views.
- Task-editor actions (send inquiry, delete, cancel, update) now live only in the editor, not the top bar.

### Added
- "Configure AI assistant" on the Dashboard now jumps straight to Settings → AI.
- Optional setting to show a timezone switcher in the top bar (Settings → timezone; hidden by default).
- Jira-synced tasks show a read-only badge (lock icon + tooltip) on the board and table, indicating drag and manual status changes are disabled.

## [0.130.0] - 2026-06-22 "Ballard"

### Added
- Saved views for the tasks list: save the current filters, sort, and visible columns as a named preset and re-apply it from the toolbar (per device). Delete presets you no longer need.

## [0.129.0] - 2026-06-22 "Slonczewski"

### Changed
- Global search polish: press ⌘K / Ctrl-K (or "/") to jump to the search box; matched text is highlighted in results; recently opened items appear when you focus the empty search box.

## [0.128.0] - 2026-06-22 "Harrison"

### Added
- Global search in the top bar: query tasks, RAID items, changes, milestones, and stakeholders at once; selecting a result jumps to the item, opens its editor, and highlights its row. Type a number to jump to an item by id.

## [0.127.0] - 2026-06-22 "Sawyer"

### Changed
- In the default modern layout, a Dashboard or Action Center deep-link to a task now scrolls to and briefly highlights the task in the list/board when you close the full-page editor — previously the highlight was hidden behind the editor and never seen. Classic/popout and the other panels already highlighted on deep-link.

## [0.126.0] - 2026-06-22 "McIntyre"

### Added
- Deep-link scroll + highlight now also works in the tasks **Kanban board**: a Dashboard or Action Center deep-link to a task scrolls its board card into view and briefly outlines it (`outline-ui-green`), matching the table-row behaviour. Closes the board-mode gap left by 0.125.0. The remaining graceful no-ops are the tasks full-page editor (list unmounted) and any card hidden by an active filter/search.

## [0.125.0] - 2026-06-22 "Brunner"

### Added
- Dashboard and Action Center deep-links now scroll the target row into view and briefly highlight it (an `outline-ui-green` flash) in its list — across the RAID, milestones, changes, stakeholders, and tasks panels — in addition to opening the item's editor.

## 0.124.0 "Pratchett" — 2026-06-22

### Dashboard click-through parity
- Every Dashboard surface is now clickable: KPI tiles, Progress/Budget tiles and the completion sparkline jump to their view; Top Changes rows, RAID register rows and milestone horizon chips open the specific item; recent-activity rows jump to the relevant view by kind.
- Resolves the prior asymmetry where RAID/milestone/change navigation dropped the item id — now they deep-link via the shared `requestOpen` channel (the same one the Action Center uses).

## [0.123.0] - 2026-06-21 "Weir"

### Added
- **Dashboard density toggle.** A per-device Comfortable/Compact preference for
  the Dashboard. Compact tightens the cockpit's vertical rhythm, KPI gap, and
  card padding to fit more on screen — spacing only, no font or color change.
  Toggle it from the on-panel button beside the Trends toggle or from
  Settings → Appearance; the choice is remembered per device.

## [0.122.0] - 2026-06-21 "Cline"

### Added
- **Dashboard completion-trend sparkline.** A compact line under the at-a-glance
  KPI strip shows how % complete has moved over recent Turso snapshots, falling
  back to a reconstruction from the local activity log when snapshots aren't
  available. Self-hides until there are at least two data points.

## [0.121.0] - 2026-06-21 "Yoon"

### Added
- **Dashboard KPI trend arrows.** The "at a glance" headline numbers —
  completion %, overdue tasks, open RAID — now carry a trend arrow (↑/↓/→) and
  the signed change since your last visit, colored green when the project moved
  the right way and pink when it didn't. The comparison reuses the same
  per-visit snapshot as the "since you last looked" strip, so first-time and
  fresh visits show no arrow until there is a prior to compare against.

## [0.120.0] - 2026-06-21 "Chiang"

### Added
- **Dashboard get-started coaching.** A new project's Dashboard now shows a
  "Get started" card with one-tap setup CTAs — add your first task, configure
  the AI assistant, add a milestone, set up a budget — each jumping to the right
  view. The card self-hides once the project has any task, so it never nags an
  active project.

## [0.119.0] - 2026-06-21 "Bardugo"

### Changed
- **Dashboard milestone horizon.** The Dashboard's milestone list is now a
  "what's coming" horizon — Overdue, This week, Next 2 weeks, and Later —
  with at-risk milestones flagged, replacing the flat near-term list. Pure
  date-bucketing; works on every storage backend.

## [0.118.0] - 2026-06-21 "Harkaway"

### Added
- **Dashboard landing cockpit.** The Dashboard now opens with a greeting and a
  "Since you last looked" strip that surfaces what changed since your previous
  visit — new/updated tasks, RAID and milestone activity, newly-overdue items,
  and project RAG status flips — with clickable chips that jump to the relevant
  view. The ranked next-actions queue is promoted to the top so the most
  important work is visible first, and the RAG override controls are folded into
  an "Adjust health ratings" disclosure to reduce clutter. Per-device,
  per-project state is stored locally (never exported).

## [0.117.0] - 2026-06-21 "Addison"

### Security
- The Jira API token is now **encrypted at rest** (AES-256-GCM, device-wrapped in the browser) instead of being stored in plain text in `localStorage` — matching the existing handling of the Anthropic API key and the Turso auth token. The token is blanked from the persisted settings blob and held as ciphertext in `localStorage["lop-app:secrets"]`, wrapped by a non-extractable WebCrypto device key; an existing plaintext token migrates to the sealed store on next load. The Jira site URL and email remain stored unencrypted (identifying, not secret). Microsoft 365 needs no change — only the public client/tenant IDs are stored, and MSAL owns its own token cache.

## [0.116.0] - 2026-06-20 "Vonnegut"

### Added
- The AI assistant understands the app's features: a built-in, view-scoped feature guide (in the operating-guide library, on by default, individually toggleable) tells the assistant what each view does and whether it can act on it — so it can answer "how do I …?" and guide you to capabilities. Knowledge only; it adds no new automated actions.

## [0.115.0] - 2026-06-20 "Sturgeon"

### Added
- Calendar timezones: the Calendar view now shows a live "world clock" strip with the current time (and date) in your default timezone plus each additional zone configured in Settings — useful for coordinating across distributed teams. The strip appears only when you've added extra zones.

## [0.114.0] - 2026-06-20 "Wilson"

### Added
- Timezone display: timestamps in the activity log, version history, and trends now render in a display timezone you choose from a top-bar switcher (Default / UTC / your additional zones), with the zone shown next to each time. The choice applies for the session and resets on reload; the underlying data is unchanged.

## [0.113.0] - 2026-06-20 "Nix"

### Added
- Timezones (foundation): set a per-project operating timezone and a per-device default (plus a list of additional zones). The app's day-boundary logic - what counts as overdue, due today, or due soon - now follows the resolved timezone instead of UTC. (Display of timestamps and the calendar's multi-timezone view follow in later updates.)

## [0.112.0] - 2026-06-20 "Grossman"

### Added
- Guided tour + demo showcase: first-run users get a short walkthrough of the main areas in the modern layout, a one-click "Explore a demo project" that loads sample data, and a "Take the tour" entry in the Help menu to replay it anytime. Per-device; the tour does not run in the classic layout or popouts.

## [0.111.0] - 2026-06-20 "Wexler"

### Added
- Steering committee: a new view to record the committee name, its members (linked to your resources), the meeting schedule (date, title, agenda, location), and "information schedule" rules - how many working days before each meeting a pack should circulate. The resulting pack reminders appear in the Action Center, and the committee's meetings plus the reminder due-dates can be pushed to your Outlook calendar (re-pushing never duplicates).

## [0.110.0] - 2026-06-20 "Islington"

### Added
- Create a project from a source: in the new-project wizard you can now upload a file (PDF, image, or text), pick a SharePoint document, or paste a Confluence page URL - the AI reads the content and pre-fills the project details. Confluence is fetched through a same-origin proxy reusing your Atlassian (Jira) credentials; SharePoint via Microsoft Graph.

## [0.109.0] - 2026-06-20 "Barnes"

### Added
- AI-suggested next-actions weight adjustments: a "Suggest with AI" button in the next-actions settings proposes new values for the confidence weights (and, optionally, all firing thresholds) from your project, snapshot trends, and your act/snooze/dismiss history. Review the per-row rationale and Accept the ones you want; values are always clamped to safe bounds.

## [0.108.0] - 2026-06-19 "Wurts"

Kanban board (SP-B).

### Added
- **Kanban board view for tasks:** a Table/Board toggle shows tasks as columns by status; drag a card between columns or use the per-card status select. Compact cards show assignee, due date, priority, health, Jira key, and RAID/Change links.
- **Send inquiry / Push to Jira / Delete** buttons in the task editor.

### Changed
- Jira-synced tasks now derive their status from the Jira status category and are read-only in the board and the table status dropdown — change them in Jira and the next sync reflects it.

## [0.107.0] - 2026-06-19 "Lynch"

Task workflow status (SP-A).

### Added
- **Task workflow status** (To Do / In Progress / On Hold / In Review / Cancelled / Done): a status column with palette-tokened badges, an inline status dropdown in each task row, and a status picker in the task editor (both the modern full-page editor and the classic/popout modal).
- **"Hide finished" toggle** in the tasks view (hides Done + Cancelled tasks).

### Changed
- `status` is now the source of truth for task completion; `completedDate` is auto-managed (invariant: Done ⟺ `completedDate` set). Cancelled tasks are terminal but excluded from overdue flags, suggested next actions, and completion metrics.
- Legacy tasks migrate on load: a set `completedDate` maps to **Done**, otherwise **To Do**.

## [0.106.0] - 2026-06-19 "Sterling"

Installable PWA (SP5 Phase 6 — scoped to installability only).

### Added
- **Install as an app:** a web manifest + a minimal service worker let you install the tracker as a standalone desktop/mobile app (launch from the home screen / dock). The service worker does **no** caching — every request goes to the network, so installed copies never serve stale bundles. Registered from a client component (CSP-nonce-safe); CSP gains an explicit `worker-src 'self'`. Periodic Background Sync (running scheduled jobs while the app is closed) is intentionally **not** included — the SP5 baseline already runs due jobs when you next open the app.

## [0.105.0] - 2026-06-19 "Morgan"

AI-orchestration roadmap **SP5** — scheduled Claude jobs (baseline). Closes the roadmap.

### Added
- **Scheduled jobs:** define recurring "portfolio analysis" jobs (daily/weekly cadence) that run a Claude analysis on a schedule. The baseline scheduler runs due jobs while the app is open — on load, on tab re-focus, and on a light interval — and catches up jobs missed while closed on next open (no server cron; honest about the browser constraint). Results surface as a desktop notification and a per-job run history in the new Settings → "Scheduled jobs" section. Advisory only — jobs never write to the workspace; they reuse the SP4 read-only analysis call. Opt-in: gated on a configured Anthropic key + the new `ai.scheduledJobs` toggle (default **off**, since each run is a billed API call). Persisted in a global `scheduled_jobs` store (Turso, kept out of `TABLE_NAMES`, with a localStorage fallback). Never runs in popouts.

### Changed
- The Action Center "Analyze with AI" call and the scheduled-job runner now share one workspace-context builder (no behaviour change).

## [0.104.0] - 2026-06-19 "Hutchinson"

AI-orchestration roadmap **SP4** — AI suggestions in the Action Center.

### Added
- **Action Center AI suggestions:** a manual "Analyze with AI" button runs one Claude call that returns a triage summary of the existing action queue plus net-new, cross-cutting advisory actions. Each AI action opens its referenced entity (when grounded to a real id) or seeds the AI chat. Advisory only — the deterministic engine is unchanged. Gated on a configured Anthropic key + the new Settings → AI "Action Center AI suggestions" toggle (default on).

## [0.103.0] - 2026-06-19 "Watts"

AI-orchestration roadmap **SP3** — an "Use AI" fast-path for creating projects.

### Added
- **AI project-creation fast-path ("Use AI").** When an Anthropic API key is configured, the
  create-project wizard opens on a new "Describe" step: write a plain-language brief and Claude
  proposes the project setup (name, dates, products, feature modules) plus optional starter content
  (risks/issues, milestones, key stakeholders, opening tasks). The proposal pre-fills the normal
  3-step wizard for review and edit — nothing is written until you create. Choosing a stored template
  instead replaces the AI-generated starter content (shown inline). Skip the step any time to set up
  manually. One structured Claude call; every proposed record passes the same per-entity validators
  as manual entry.
- **Configure the AI assistant from the new-project window.** The first-run empty state now offers a
  "Configure AI assistant" button alongside Turso and M365 setup — add your Anthropic API key before
  any project exists, which unlocks the "Use AI" describe step in the create wizard.
- **Reset to clean slate (Settings → General).** A danger-zone "Reset to clean slate" button, gated by
  a type-to-confirm dialog (type "yes, reset everything"), detaches every project and erases all
  browser-local app data — settings, secrets (including the Anthropic API key) and layout — then
  reloads to a fresh empty state. Project files and databases are NOT deleted; they are only detached
  and can be re-opened later.

## [0.102.0] - 2026-06-18 "Tepper"

AI-orchestration roadmap **SP2** — the embedded Claude assistant gains write tools beyond tasks,
plus document ingestion.

### Added
- **AI write tools for the whole register** — Claude can now create, update, and delete RAID items
  (Risks/Assumptions/Issues/Dependencies), change-control items, milestones, and stakeholders, and
  list stakeholders — not just tasks. Each entity routes through its existing sanitizer (enum/date/
  cap validation, per-category RAID status defaulting) and the popout read-only guard refuses every
  write in mirror windows, same as task edits.
- **Document ingestion** — attach a PDF, image (PNG/JPEG/GIF/WebP), or text file (.txt/.md/.csv) to
  the AI Assistant. PDFs and images go to Claude as native multimodal blocks; text files are inlined.
  Claude reads the document and, on request, extracts tasks/risks/milestones/stakeholders and creates
  them with the matching write tool. 20 MB per-file cap; unsupported types are rejected with a clear
  message. No new parsing dependency — this uses Claude's native document/image support.

### Changed
- The AI system prompt now briefs Claude on the RAID/Change/Milestone/Stakeholder tools and on the
  attach-and-extract workflow, and the confirm-before-delete rule now covers every delete tool.

### Removed
- The **Duplicate** button on built-in templates (Settings → Templates). Built-ins remain display-only;
  user templates are still created via "Save current project".

## [0.101.0] - 2026-06-18 "Norton"

UI/UX + secrets-management batch.

### Added
- **Manual document links** — the Documents view's "Add document" button is now always available
  (previously hidden unless SharePoint was enabled) and offers a manual name + URL entry (validated)
  for linking any document; the SharePoint picker still appears when M365 + SharePoint is on.
- **Stored-secret removal & passphrase confirm** — the Claude API key and Turso token settings now
  have a confirm-passphrase field (Save is disabled until both match) and a "Remove stored secret"
  button that forgets the ciphertext entirely.

### Changed
- **Reliable passphrase unset** — un-ticking "Require a passphrase to unlock" now always works
  (previously the AI-key toggle silently snapped back when the value was locked): it re-seals the
  value device-wrapped if it is in memory, otherwise forgets the locked-and-unknown secret.
- **Project delete moved off the active row** — the current/non-archived project no longer shows a
  destructive Archive/Delete button; those actions now live on the *other* (non-current) project rows
  so you cannot destroy the project you are in.
- **Full-width Milestones & Documents** — both views now fill the pane (were centered half-width) and
  scroll their content. Their resize-size storage key was bumped so a stale half-width size can't
  override the new full-width default (the pane is still user-resizable from the new baseline).
- **History compare restore** — per-row "Restore this" now also appears in the two-version and
  side-by-side compares (reverts the record to the older version); "Restore selected" moved up beside
  the per-row restores in the compare-with-current view; all compare/restore buttons gained tooltips.
- **Task editor alignment** — the "Edit task" heading and the control bar now line up with the field
  sections (the extra inset was removed).

### Fixed
- **Next-action button hover** — row CTA buttons now hover to a brand-blue tint distinct from the
  row's own hover, so the button affordance stays visible while the pointer is over the row.
- **Comm-template discoverability** — the template-category heading has a tooltip explaining the rows
  are clickable, and the rows themselves gained a hover effect.
- **Scrollbar gap** — added the standard content↔scrollbar gap to the Projects list, the Resources
  roll-up table, and the (now scrollable) Milestones table.

## [0.100.0] - 2026-06-18 "Hobb"

UI/UX consistency batch across many views, plus deeper version-history controls.

### Added
- **Whole-version restore** — every row in Version history now has a "Restore this state" button
  that reverts the entire workspace to that version (it diffs against the current state and restores
  all changes), alongside the existing selective restore.
- **Per-record restore in a comparison** — when comparing a version with the current state, each
  changed record now carries a "Restore this" button to revert just that record.
- **Side-by-side compare** — a "Compare side by side" button (beside "Compare selected") shows the
  two selected versions in two columns instead of an inline before→after diff.
- **Gantt → Milestones "Add milestone"** — clicking Add milestone in the Gantt now switches to the
  Milestones view and opens the New milestone dialog directly (previously the dialog was swallowed
  on the freshly-mounted view).
- **Milestones column-width reset** — the Milestones table gained the same "reset column widths"
  button the other tables have.
- **Task editor** — the full-page task editor now shows an "Edit task" / "New task" heading top-left
  and a ✕ close button beside the field cog; Jira-synced tasks get a "Sync with Jira" button beside
  Cancel; and several fields (group, dependencies, blockers, health) gained explanatory tooltips.

### Changed
- **Rounded table headers** — every data-table header now has rounded top corners on both ends
  (previously the right corner stayed square), unified via the shared header style.
- **Consistent scrollbar gap** — Budget, Open Points, Stakeholders, RACI, RAID, Change log, Activity,
  Manage Roles, Gantt and Calendar now keep a gap between their content and the scrollbar, matching
  the Dashboard.
- **Next-actions priority dots** now use the same Red/Amber/Green status colours as Open Points.
- **Change report** moved under the Reports nav group, beside the Budget and RAID reports.
- Next-actions action buttons show a pointer cursor on hover; the Re-baseline and Snooze dialogs
  close on an outside click (as well as Escape).

### Fixed
- **"Learning is on/off" deep-link** — clicking the Action Center learning pill now actually opens
  Settings → Next-actions (the request was being swallowed on the freshly-mounted Settings view).
- **Resource workload over-extension** — the Workload table no longer stretches a mostly-empty table
  far below a short resource list; it sizes to its content and scrolls only when it overflows.

## [0.99.1] - 2026-06-17 "Brackett"

### Security
- **Encrypted local credentials** — the Anthropic API key and Turso auth token are no longer
  stored in plaintext. They are encrypted at rest with WebCrypto AES-256-GCM using a non-extractable
  device-bound key (default), and can optionally be locked behind a per-secret passphrase
  (PBKDF2-SHA-256). Existing plaintext credentials are migrated automatically on first load; a
  passphrase-locked Anthropic key prompts to unlock in the chat panel, and a passphrase-locked Turso
  token prompts at startup before the workspace loads. No recovery — a forgotten passphrase means
  re-entering the value. (Same-origin code can still read a decrypted secret at runtime; this protects
  against storage theft, profile sync, backups, and shared machines — not XSS.)

### Fixed
- **Turso empty state after archiving the last project** — when the portfolio is in Turso mode and the
  last active project is archived, the empty-state screen now offers a way forward instead of trapping
  the user. It lists archived projects with a one-click **Restore** **and a type-to-confirm Delete
  (permanent)**, and the **Load from file** button is shown (in Turso mode it switches the portfolio to
  file mode and reloads, keeping the `portfolioMode === "turso" ⇔ storageConfig.kind === "turso"`
  invariant intact). Previously "Load from file" was hidden in Turso mode and no restore/delete path
  existed on this screen.
- **Sample-workspace data polish** — populated the previously-empty project `status` (overall RAG +
  PM narrative) so the dashboard status summary demos real content; linked tasks #3/#9/#10 to their
  matching resources (Ava/Sofia were half-linked); corrected the Sofia Ramirez contact email to her real
  employer address (marked synced); and aligned the David Okoro stakeholder organization to the
  project customer (Northwind Retail Group). Regenerated the `-big`/`-huge` datasets, the Turso SQLite
  exports, and the golden serializer fixtures.

### Changed
- **"Ask Claude" placement** — the Ask-Claude pill now sits in the top bar's left cluster, directly
  beside the project switcher, in both the modern and classic layouts (its dropdown now opens to the
  right so it never clips). Previously it sat in the right-hand control cluster.
- **Influence/Interest map is interactive** — clicking a stakeholder chip on the map now opens that
  stakeholder's editor (deep-link), instead of being inert text.
- **Scaled demo datasets read as genuinely larger** — `scaleWorkspace` now gives replicated
  stakeholders distinct names (and drops the now-stale shared-resource link) and qualifies replicated
  work-item titles by workstream, instead of appending a "(2)"/"(3)" numeric suffix to identical rows.

## [0.99.0] - 2026-06-17 "Brackett"

### Added
- **Dashboard variance summary** — an embedded, Turso-gated summary on the dashboard shows headline KPI
  deltas against the baseline (no snapshots required).
- **Resizable panes with right-aligned reset buttons** across Dashboard (fixing a broken reset), the
  Action Center, and Documents; the Milestones reset-size button moved to the right of its header, and an
  Influence/Interest reset-size button was added.
- **Documents as a centered pane** — the Documents tab now renders as a centered, padded Milestones-style
  pane; the Add-document button is gated behind an active M365 + SharePoint connection.
- **Reports nav grouping** — the Budget and RAID reports are now grouped under the single Reports nav item.
- **Ask Claude pill** — the "Ask Claude" control now leads the top-bar controls as a clearly labeled pill.

### Changed
- Removed the resize corner-hint glyph and added a scrollbar gap to pane scroll regions for cleaner chrome.
- Restyled the Trends snapshot links to match the Open Points link style.
- Strengthened the Next-actions CTA hover affordance; the Action Center learning flag now has an explanatory
  tooltip that deep-links to the Next-actions settings.

### Fixed
- Influence/Interest dark-mode contrast.
- Dashboard status summary: the Clear button now resets the textarea to its default height, and the
  textarea auto-shrinks as content is removed.

## [0.98.0] - 2026-06-17 "Pohl"

### Added
- **Foundational one-tap prompts** — the AI Assistant now offers a row of one-tap prompts
  (What's next? / Status overview / Prioritize) that send to Claude on click, no typing required.
- **"Ask Claude" top-bar menu** — a shared, context-aware menu in the header surfaces view-specific
  suggested prompts for whatever you are looking at; picking one opens the chat seeded with that prompt
  and auto-sends it.
- **Chat-seed channel** — a new `requestChat` entry on the workspace tab context lets any surface open
  the AI Assistant pre-filled with a prompt (and optionally auto-send it).

## [0.97.0] - 2026-06-16 "Gaiman"

### Added
- **Operating-guide library** — a global store (localStorage + optional Turso, kept outside `TABLE_NAMES`
  so saves never wipe it) holds named operating guides. Each guide has a priority, an enable toggle, and
  optional scope tags (mode / module / view) that narrow when it is injected. A built-in leadership guide
  is seeded as an editable default on first use.
- **App-context awareness** — the AI system prompt now receives the current app mode (simple / modular /
  advanced), the list of enabled modules, and the active view. Claude uses this context to act as a senior
  project & program manager and tailor advice to what is visible on screen.
- **"Ground Claude in operating guides" master toggle** — a new AI settings control lets users enable or
  disable guide injection globally. An in-app guide editor (scope + priority + body) and a token-budget
  warning are shown alongside the toggle.
- **Prompt caching of guide text** — the stable portion of the system prompt (guides + role context) is
  marked for prompt caching to reduce latency and token cost on repeated turns.

## [0.96.0] - 2026-06-16 "VanderMeer"

### Added
- **Outlook calendar write-back** — a "Push to Outlook" button on the Milestones view reconciles the
  current project's milestones into your Outlook calendar as all-day events (create / update / remove),
  tagged so a re-push stays idempotent. One-way (the app owns milestone dates); opt-in under
  Settings → Integrations → Microsoft 365. Requires M365 sign-in + Calendars.ReadWrite consent.
- **Scalable sample datasets** — the bundled sample workspace is now `sample-workspace-small.*`, with
  generated `-big` (3×) and `-huge` (10×) variants (JSON + SQLite) for testing larger projects. A pure
  `scaleWorkspace` helper replicates every entity with id-offset + full FK remap (no dangling refs).

### Changed
- **Settings IA** — General now hosts the Appearance and Storage sections (divider-split sub-sections)
  instead of separate rail entries; Communication Templates moved directly below Templates and is
  Expert-mode only.
- **Action Center polish** — each action row shows a per-source icon with a tooltip carrying its
  calculated score; tiers sort by score (highest first); an Expert-mode "Learning is ON/OFF" status
  pill in the header links to the Next-actions settings.
- **Influence/Interest matrix** — readable text contrast (labels on solid chips, decoupled from the
  quadrant tint); stakeholders with a pending communication show a "needs communication" marker that
  jumps to the Action Center.
- **Dashboard** — the Trends show/hide toggle moved to the top toolbar; the status-summary buttons sit
  below an auto-growing textarea; the budget-burn section now shows CPI.
- **New-project wizard** — an informational note recommends the Turso backend (richer features, more
  complete data model, more automation than file storage).

## [0.95.0] - 2026-06-16 "McCaffrey"

### Added
- **Action Center learning layer** — the Action Center now learns from how you respond to suggested
  actions (act / snooze / dismiss) and applies a bounded, safety-capped bias to ranking so it surfaces
  fewer, higher-value next-best-actions. Opt-in (Settings → Next actions); a per-row hint explains any
  adjustment; a learning-insights view shows per-kind stats with manual Auto/Surface/Suppress/Off
  overrides. Learning data lives in this browser or, optionally, in Turso (shared across devices).
  Urgent items are never hidden.

## [0.94.0] - 2026-06-16 "Mieville"

### Added
- **Desktop notifications for urgent actions** — opt-in browser notifications raised when a new
  urgent ("now") Action Center signal appears while the app tab is in the background. One popup per
  new signal (deduped); a burst coalesces into a single "N new urgent actions" summary. Enable it in
  Settings -> Notifications (requests browser permission). Browser-only; the tab must be open.

## [0.93.0] - 2026-06-16 "Cadigan"

### Added
- **Re-baseline CTA (Action Center):** drifting rows now carry a one-click "Re-baseline" action. Slipping/overdue milestone rows open a confirm popover with the new target date prefilled to the linked-task forecast (editable) and move `milestone.date` on confirm — works on every backend. Schedule-slipping and budget-worsening rows capture the project's current state as a new Turso snapshot baseline (Turso-gated; the previous baseline is kept in history). Surface-only; the next-actions engine is unchanged. Execution-depth roadmap slice 5.

## [0.92.0] - 2026-06-16 "Asaro"

### Added
- **Escalate action** — at-risk RAID items in the Action Center now have an "Escalate" button. It raises the item's severity one level (Issue/Assumption/Dependency; Risks and already-Critical items are notify-only since Risk severity is matrix-derived) and opens a prefilled escalation email to a chosen recipient, in one confirm step.

## [0.91.0] - 2026-06-15 "Stross"

### Added / Changed
- **Communication templates HTML send (SP4)**: send templates as real HTML email
  via Microsoft 365 Graph — an Outlook-draft mode (creates a reviewable HTML draft)
  or an in-app preview-then-send mode, switchable in settings. The plain-text email
  app (mailto) remains the default and the fallback when M365 is unavailable. This
  completes the editable communication-templates roadmap.

## [0.90.0] - 2026-06-15 "Abercrombie"

### Added / Changed
- **Communication templates versions (SP3)**: save named versions of a template,
  compare any two as a rendered plain-text diff, and restore an earlier one — the
  current draft is auto-snapshotted before a restore so nothing is lost. Versions
  live in an append-only Turso table (out of the workspace save cycle). This
  completes the editable-templates roadmap ahead of the optional Graph HTML-send slice.

## [0.89.0] - 2026-06-15 "Rothfuss"

### Added / Changed
- **Communication templates rich-text editor (SP2)**: the Turso-only template
  Settings pane now edits bodies in a lazy-loaded Tiptap editor — bold, italic,
  underline, headings, bullet/numbered lists, and links — with the merge-field
  chips inline. Authored HTML is sanitized with DOMPurify on save. The body is
  still stored as HTML and flattened to plain text on send (rich HTML send
  arrives with the Graph slice). SP3 (named versions + compare/restore) is next.

## [0.88.0] - 2026-06-15 "Card"

### Added / Changed
- **Communication templates (SP1)**: author named, categorized email templates
  (status inquiry, stakeholder update) with `{{merge-field}}` placeholders in a new
  Turso-only Settings pane. Each category has a default template that the "draft
  email" send flows (status-chase + stakeholder message) use automatically, rendered
  to plain text for the `mailto:` body. Off-Turso, the existing i18n body templates
  remain the fallback. Templates are stored globally (shared across projects) in a
  dedicated `comm_templates` table, kept out of the workspace save/load cycle.
- Foundation for later slices: SP2 will add a rich-text (Outlook-like) editor, and
  SP3 named template versions with compare/restore.

## [0.87.0] - 2026-06-15 "Zahn"

### Added / Changed
- **Draft message from Action Center**: task-due and stakeholder-comms inbox rows
  now show an inline "Draft message" CTA that opens a prefilled `mailto:` in your
  mail client. Task-due reuses the existing status-inquiry flow; stakeholder-comms
  composes a new mailto addressed to the stakeholder (surface-only change; engine
  untouched).
- **Third execution-depth slice**: following assign-owner (0.86.0) and create-task
  (0.85.0), this slice continues resolving Action Center signals directly in the
  inbox, reducing modal navigation for common triage actions.

## [0.86.0] - 2026-06-15 "Verne"

### Added / Changed
- **Assign owner from Action Center**: RAID risks without an owner now show an
  inline "Assign owner" CTA in the Action Center inbox row. Clicking it opens a
  `ResourcePicker` popover that writes the owner field immediately — no editor
  round-trip required (surface-only change; engine untouched).
- **Second execution-depth slice**: following the create-task CTA (0.85.0), this
  slice continues the pattern of resolving Action Center signals directly in the
  inbox, reducing modal navigation for common triage actions.

## [0.85.0] - 2026-06-14 "Dick"

### Added / Changed
- **Tooltip clamp**: long tooltips across planning, RAID, and settings surfaces are
  now clamped to a max-width so they never overflow the viewport.
- **Manage Roles / Projects / Milestones resize controls**: each table panel gains
  explicit column-resize handles, consistent with the rest of the application.
- **Stakeholder matrix contrast**: row/column header cells meet WCAG AA contrast
  requirements; chip colours updated to pass the a11y gate.
- **Report drag-reorder**: reports in the composable-reports panel can be
  reordered by dragging, replacing the old up/down button approach.
- **Snapshot delete** (single + bulk): individual snapshots can be deleted from
  the Trends detail view; the bulk-delete action clears all snapshots for a
  project in one step.
- **Next-actions formula explainer**: the ranking-weight sliders in
  Settings → Next actions now include an inline formula preview so the combined
  score is transparent.
- **Dedicated Storage settings section**: Turso/IndexedDB/file storage options
  have been extracted from Integrations into their own Settings rail entry.
- **Dashboard layout**: the Changes and Top-actions columns are now independently
  resizable; column order has been rationalised.
- **Dashboard Trends toggle**: a new toggle on the Dashboard lets users
  show/hide the Trends mini-chart without leaving the view.
- **Calendar row height**: the calendar view respects a compact/comfortable
  density setting, matching the task-table density control.
- **Budget date/stepper alignment**: date pickers and numeric steppers in the
  budget editor are now vertically aligned with their labels.
- **Budget CPI/Consumption percent display**: CPI and budget-consumption values
  are shown as percentages with one decimal place throughout the budget report.
- **Budget-report tooltips (hidden in print)**: metric-explanation tooltips on
  the budget report are suppressed in print/PDF output to avoid clutter.
- **RAID-report aging layout**: the aging column in the RAID report has been
  tightened and aligns consistently with the status and priority columns.
- **A11y fixes**: several interactive elements across the wizard, settings panel,
  and report tables received missing `aria-label` / `role` corrections surfaced
  by the Playwright axe gate.

## [0.84.0] - 2026-06-14 "Wyndham"

### Added / Changed
- Action Center gains a **"Create task" CTA** on every signal card (except
  task-due, which already links to an existing task). Clicking it opens the
  task editor pre-seeded with a title derived from the signal and a "From"
  note explaining why the action fired — no blank-form hunting required.
- RAID-originated signals (no owner, overdue review) automatically populate
  **linkedTaskIds** on the new task, so the RAID item shows the follow-up
  task as linked once the editor is saved.
- The flow is **propose-then-confirm**: the editor opens pre-filled but fully
  editable; the task is only created when the user saves, preserving the
  normal task-creation guardrails and validation.

## [0.83.0] - 2026-06-14 "Aldiss"

### Added / Changed
- The Action Center now ranks suggested actions by **confidence** — how
  actionable a signal is — using a hybrid score. A clarity bonus and a
  static-signal penalty mean a clear, actionable item can now outrank a vague,
  static red, instead of ordering purely by raw severity.
- Snapshot-trend awareness for the **budget** and **schedule** signals: a metric
  that is actively worsening (compared to the previous snapshot) is ranked higher
  than one that is merely bad but stable.
- Root-cause **why-text** (magnitude + trend) is now attached to the budget,
  schedule, and RAID-no-owner actions, so each suggestion explains *why* it
  fired rather than just *that* it fired.
- New configurable **ranking weights** under **Settings → Next actions**, letting
  you tune how clarity, trend, and severity combine into the final ranking.
- The inbox now has a collapsible **"monitor"** group, separating
  keep-an-eye-on items from the ones that need action now.

## [0.82.0] - 2026-06-14 "Kurtz"

### Added / Changed
- The empty-state (no project yet) "Load from file" now accepts any supported
  file format — JSON, CSV, or Markdown — in a single picker and detects the
  format from the chosen file's extension, instead of only loading JSON. This
  also applies to the "Load from file" actions in the project switcher and the
  Projects panel.
- Moved the **History** navigation entry from the Overview group to the System
  group, directly below **Activity**.
- The Manage Roles pane is now manually resizable (drag the bottom-right corner)
  while still scaling to its content by default, with a reset-size button that
  returns it to the content-fit default.
- The Archive action in the Projects panel now has a tooltip explaining that an
  archived project can be permanently deleted from the archived list.
- The Settings rail is now sorted alphabetically, with **Information flows**
  pinned to the bottom under a divider.
- Manage Roles now has a reset-column-widths button, matching the other tables.
- Added an **Expert mode** toggle to Settings. The advanced sections (Mode,
  Templates, Notifications, Next actions, Export) and the toolbar's
  save-as-template / apply-template actions are hidden unless expert mode is on.
  The connectivity sections (AI assistant, Jira, Integrations) are now grouped
  together above Information flows, each under its own divider.
- New **Settings → Next actions** section to override the signal-firing
  thresholds of the suggested-next-actions engine: pending-changes count, the
  schedule SPI warn / critical levels, the workload over-allocation % (and its
  critical level), and the overload overdue-task count (and its urgent level).
  Each field shows its default and there is a reset-to-defaults button; invalid
  values fall back per-field. Day-based lead times stay under Notifications.
- Explanatory InfoTooltips on non-obvious table-column headers across the app
  (RAID Severity; Change Impact; Stakeholder Influence / Interest; Trends
  Baseline / Delta; Resources report Capacity / Internal / External / Margin /
  Avg util.; the Inquiries count; RAID report Age) — matching the Manage Roles
  rate-card headers. `SortHeaderButton` gained an optional `hint` prop.

### Fixed
- Settings changes now propagate across the whole page without a reload. The app
  has several independent `useSettings()` instances (the canonical shell, the
  standalone workspace/pop-out section, and read-only consumers); previously a
  change made through one — e.g. accepting the AI-usage policy, or toggling a
  setting in the Settings menu — did not reach the others until a reload. Each
  instance now broadcasts changes to the others. This also fixes the chat
  consent screen ("I understand") not opening the assistant.
- Snapshot auto-capture no longer throws `StorageNotReadyError` on mount when
  the storage kind is "turso" but the URL/token are unset or quarantined: the
  trends-active gate now requires a non-null Turso config, and `useSnapshots`
  defensively skips the load when no config is present.
- Version-history auto-capture no longer writes an empty version when a save
  only bumped bookkeeping timestamps (`localModifiedAt`): the auto trigger now
  checks the meaningful diff (which ignores volatile fields) instead of raw
  byte equality, so an interval with no real change produces no version.

## [0.81.0] - 2026-06-14 "Wolfe"

### Added / Changed
- Trends tables now have resizable columns and match the rounded table style.
- Suggested-action chips show a tooltip explaining why each is flagged and open
  the relevant item (task / RAID / change / milestone / stakeholder) when clicked.
- The RACI picker is now compact: it shows the selected role and expands to all
  roles (plus clear) on click, collapsing on outside-click.
- New **Documents** tab: every linked file across tasks, RAID, changes,
  milestones, stakeholders, and the project in one place — open a link, jump to
  its source, remove it, or attach a new one to any item.

### Fixed
- Manage Roles header tooltips read in normal case and are no longer clipped by
  the table border; the Manage Roles pane fits its content without exceeding the
  viewport.
- The Manage Roles rate fields now show the project's currency symbol (from the
  budget plan's currency) instead of a hard-coded €.

## [0.80.2] - 2026-06-14

### Fixed
- Accessibility: error / validation / RAG-red text used the bright brand pink
  (~3.76:1 on white, below WCAG AA). Added a darker `pink-strong` shade (mirroring
  the existing `green-strong`) and applied it to those text uses; the bright pink
  is unchanged for fills, borders, and text on dark surfaces.
- Toast notifications now use a colour-tinted background (pink for errors, blue
  otherwise) with accent text — matching the in-app error boxes — instead of the
  plain bordered surface, while staying AA-readable in both light and dark themes.

## [0.80.1] - 2026-06-14

### Fixed
- Accessibility: toast notifications now use a coloured left-accent border on a
  readable surface background instead of white-on-colour fills — the error
  toast's white-on-pink combination failed WCAG AA contrast.

## [0.80.0] - 2026-06-14 "Kress"

### Added
- **Two new suggested-action signals.** A **schedule** warning surfaces when the
  project trends behind plan (EVM schedule performance index below 1.0), and
  **workload** alerts flag people who are over-allocated (>100% planned) or
  carrying several overdue items. Both appear in the Action Center and as inline
  chips, clickable straight to the dashboard / workload view.

## [0.79.2] - 2026-06-14

### Fixed
- Accessibility (WCAG AA contrast): info-bearing green text on light backgrounds
  now uses the darker `green-strong` shade; the RACI chips are readable in both
  selected and unselected states; and the Milestones table got the standard dark
  header (it was the only table still using a light one, which made its green
  sort label fail contrast). The automated accessibility gate now also covers the
  Stakeholders, Changes, Milestones, Reports, and Activity views.

## [0.79.1] - 2026-06-14

### Fixed
- Components added since the 0.16.0 palette sweep had reintroduced legacy grey
  chrome utilities; re-swept them to semantic surface tokens. No change in light
  mode; dark mode now renders these surfaces correctly, and a stray off-palette
  border was removed. A new guard test prevents the chrome greys from drifting
  back.

## [0.79.0] - 2026-06-14 "McDevitt"

### Added
- **Inline action chips:** the most urgent next action(s) for a view now appear
  as compact chips at the top of that view (RAID, Open Points, Budget, …) and on
  each Reports section. Click a chip to jump straight to the item; `+N more` opens
  the Action Center. Completes the "suggested next actions" feature.

## [0.78.0] - 2026-06-13 "Bova"

### Changed
- The due-dates, RAID-review, and stakeholder-comms **reminder banners and
  modals are gone** — those nudges now live in the **Action Center** as ranked
  actions. The header bell opens the Action Center. Snooze any action for 1 hour
  or 1 day; it returns when the timer lapses. (Birthday, Jira-token, storage, and
  safe-mode banners are unchanged.)

## [0.77.0] - 2026-06-13 "Effinger"

### Added
- **Action Center.** A new "Next actions" view turns the project's signals
  (overdue tasks, open Critical/High RAID + reviews due, pending changes,
  overdue/at-risk milestones, budget overruns, stakeholder-comms due) into a
  ranked queue grouped Now / Soon / Monitor — click a row to jump straight to
  the item. Plus a "Top actions" card on the Dashboard and a nav badge counting
  the urgent ("now") items. (Consumes the next-actions engine.)

## [0.76.0] - 2026-06-13 "Delany"

### Added
- Color-coded RACI chip picker (replaces the dropdown) with an aligned legend.
- Field tooltips across the Manage Roles, Edit Resource, New Absence, Budget,
  Edit RAID, Edit Change, and Edit Stakeholder editors.
- RAID-style clickable rows on Stakeholders, Directory, Workload, and Planning —
  click a row to open its editor (inline inputs unaffected).
- Currency (€) symbol next to the Manage Roles rate fields.

### Changed
- Resource Calendar now uses the full resizable pane (was a smaller centered
  pane), matching Workload's size.
- Planning's absence-override input matches the utilization input's size.
- Removed the New-task button from the modern top bar.

### Fixed
- Edit Change / Edit Stakeholder / Edit Task modals now show correct headings
  ("Edit change" / "Edit stakeholder" / "Edit task") instead of the view names.

## [0.75.0] - 2026-06-13 "Nagata"

### Added
- **Emergency recovery / safe mode.** Boot the app into a clean configuration
  without losing data:
  - `?safe=1` (also `?safe` / `#safe`) boots on the browser/file backend at the
    empty state, ignoring stored config in memory — nothing is read or written.
  - A standalone `/recovery` page (isolated from the main app tree) to download
    the current config, reset to a clean slate, or restore the last config.
  - Reset is **non-destructive**: the three config keys (`settings`,
    `portfolio-mode`, `turso-current-project`) are moved to timestamped backup
    keys, never deleted. Project data, the registry, IndexedDB, and any Turso
    cloud database are untouched.
  - A top-level error boundary replaces white-screen crashes with a recovery
    fallback.

### Fixed
- Turso portfolio: "Move to Turso" and the Integrations portfolio switch now
  persist `storageConfig.kind="turso"`, so the workspace backend follows the
  portfolio instead of staying on the local file (which broke snapshot capture).

## [0.74.0] - 2026-06-13 "Lem"

Create-project wizard & empty-state overhaul — a wider, resizable modal, a
focused required-field form with the rest tucked behind an optional section, a
mandatory Contacts field, a unified storage selector with Turso configuration at
creation time, and a first-run backend-setup surface.

### Added
- **Storage selector with Turso.** The create form's "File format" selector is
  now "Storage" and offers Turso alongside JSON/CSV/Markdown. Picking Turso opens
  a backend-config modal (Turso database URL/token, M365 sign-in, portfolio
  storage mode) so you can set it up without leaving the wizard; the new project
  is then created on the Turso backend.
- **First-run backend setup.** On a fresh install (no projects yet) the
  empty-state offers "Configure the Turso backend" and "Configure M365
  integration" buttons — the only way to reach those settings before a project
  exists. The dead, non-functional ✕ on that non-dismissable modal is gone.
- **"Link to Jira"** project field (joins Salesforce / SharePoint / Confluence),
  persisted across JSON/CSV/Turso.
- Field tooltips across the project form, including a Contacts tooltip explaining
  the "Add manually" picker, the email field, and the Add button.
- A stepped identity-count datalist (50 … 1,000,000,000) suggesting common scales.

### Changed
- **Mandatory Contacts, optional stakeholders.** At least one contact person
  (linked from your resources / address book, or typed in) is now required;
  internal and external key stakeholders became optional and moved into the
  optional section. Existing projects saved without contacts still load.
- **End date is optional** (it was required, and was the cause of the Next button
  staying disabled on an otherwise-complete form).
- The new-project modal is wider (960px) and **resizable** (drag the corner; a
  reset-size button restores the default). Non-mandatory fields are collapsed by
  default under an **"Optional details"** disclosure. Regulatory requirements
  render in two columns.

### Notes
- The sample workspace (`sample-workspace.json` / `.sqlite3`) was regenerated to
  include the project's Jira link and a second contact.

## [0.73.0] - 2026-06-12 "Bester"

Template suggestion — the creation wizard recommends and preselects the best-fit
template from the project's parameters.

### Added
- Deterministic template suggestion at project creation: the wizard's Template
  step scores the project's parameters (team size, regulated flag, deployment,
  duration, identity scale) and preselects + badges the recommended template,
  with a reason line explaining why it fits. You can still pick any other
  template or start from Blank.

### Notes
- Completes the 4-part templates feature: field visibility (0.70.0), project
  templates (0.71.0), per-project functions + creation wizard (0.72.0), and
  template suggestion (0.73.0).

## [0.72.0] - 2026-06-12 "Zelazny"

Per-project functions — each project keeps its own enabled modules (reactive, no
reload) plus a 3-step creation wizard.

### Added
- Enabled functions (modules) are now stored on each project rather than globally.
  Switching projects applies that project's functions reactively — the navigation
  and automation update without a page reload.
- A 3-step project-creation wizard (Details → Template → Functions) that applies
  a template's field visibility, optionally appends its starter content, and sets
  the chosen functions, all at creation time.

### Changed
- The Settings → Mode section now configures the current project's functions
  (it no longer toggles a global setting or triggers a reload).
- Resolves the "coming soon" note from 0.71.0: a template's feature mode is now
  applied when you create a project from it (via the wizard).

### Fixed
- Per-project field visibility (introduced in 0.70.0) and the new per-project
  functions are now persisted in multi-project Turso mode and in the default
  IndexedDB backend; previously these were dropped on reload in those modes.

## [0.71.0] - 2026-06-12 "Bear"

Project templates — reusable project setups (mode + field visibility + optional starter content).

### Added
- A cross-project library of reusable project templates: three built-in starters
  (minimal, standard, and full delivery skeletons) plus a "Save current project
  as a template" action that snapshots the current setup.
- A Templates section in Settings to manage your saved templates — list, rename,
  duplicate, and delete (built-in templates are read-only).
- An "Apply template" entry in the actions menu sets the project's field
  visibility and optionally appends the template's starter content with re-id'd
  entities. Applying is non-destructive — your existing items are kept.
- User templates are persisted in settings (localStorage).

### Changed
- Applying a template never overwrites existing data; starter content is appended
  with fresh ids and internal references rewired.
- Upcoming: applying the feature mode at project creation and template
  suggestions are planned for a future release.

## [0.70.0] - 2026-06-12 "Anthony"

Per-modal field visibility — Simple / Advanced / Full views with a configurable cog.

### Added
- Every entity editor (task, RAID, change, milestone, stakeholder, resource,
  absence, and budget) now has a Simple / Advanced / Full field-visibility
  switch, plus a cog to show or hide individual fields. The default view is
  Advanced.
- The chosen view and per-field overrides are persisted per project across all
  storage backends (File, CSV, Markdown, and Turso).

### Changed
- Required fields are always shown regardless of the selected view, and hiding a
  field only changes what you see — it never deletes the underlying data.

## [0.69.0] - 2026-06-11 "Simmons"

Version history — retention, module toggle & polish (Turso only; final slice).

### Added
- A configurable retention setting (Settings → "Version history: keep N
  versions"; minimum 50, in steps of 10, up to 1000) controls how many automatic
  versions are kept per project; named checkpoints are always kept.
- Version history is now a toggleable feature-module — turn the History view on
  or off like the other modules. While off, no versions are captured (it still
  requires the Turso backend either way).

### Changed
- Restoring now records an immediate version checkpoint of the restored state
  (no waiting for the next autosave).
- Naming a manual checkpoint uses an inline themed input instead of a browser
  prompt.

## [0.68.0] - 2026-06-11 "Brin"

Version history — selective restore (Turso only; third slice).

### Added
- From a "Compared with current" view you can now restore selectively: tick whole
  records or individual fields and click "Restore selected". Restoring reverts a
  changed field to the version's value, brings back a record deleted since the
  version, or removes a record added since — only for what you tick. Restore is
  non-destructive: it applies to your current data (saved as a new version) and
  is recorded in the activity log.

## [0.67.0] - 2026-06-11 "Niven"

Version history — compare (Turso only; second slice).

### Added
- The History view can now compare versions: click "Compared with current" on a
  version to see what changed versus the current data, or tick two versions and
  "Compare selected" to compare them with each other (ordered oldest→newest).
  Changes are grouped by type (tasks, RAID, milestones, resources, budget, …) and
  each record expands to show field-level before→after.
- The timeline now captions each version with a short summary of what changed
  (e.g. "3 Tasks, 1 RAID").

## [0.66.0] - 2026-06-11 "Egan"

Data version history — capture & timeline (Turso only; first slice).

### Added
- On the Turso backend, the app now keeps a per-project version history. Edits
  are captured automatically a few minutes after they settle (rapid changes
  coalesce into one version), and you can save a named checkpoint at any time
  via "Save version now". A new **History** view (shown only on Turso) lists the
  timeline. Comparing versions and restoring are coming in the next releases.
- Automatic versions are pruned to the most recent 50 per project; named
  checkpoints are kept. (A configurable retention setting arrives in a later
  slice.)

### Notes
- Backward compatible: version history is a separate append-only table; existing
  workspaces, exports, and the relational data are unaffected — no schema change
  to existing tables and no migration. The feature is hidden and inert on the
  file/IndexedDB backends.

## [0.65.0] - 2026-06-11 "Eddings"

Resource-linked project contacts — the final slice of the person-identity
normalization (SP4).

### Added
- A project's contact persons can now link to a Resource. The add control is a
  resource-aware picker (registry people suggested first, the address book as a
  fallback): picking a registry person links the contact via a new
  `resourceId`, while a free-typed name (with an optional email) stays an
  external contact. Linked contacts show a small indicator in the list. This
  completes the resource-normalization of every person surface — tasks, RAID
  owners, shifts, stakeholders, and now project contacts.

### Notes
- Backward compatible: unlinked contacts serialize exactly as before (the
  resource link is stored only when set), so existing workspaces, exports, and
  Turso databases are unaffected — no schema change and no migration.

## [0.64.0] - 2026-06-11 "Hamilton"

Per-resource RAID ownership rollup (identity normalization SP3).

### Added
- The workload/people view now shows an "Open RAID" count per resource — how many non-terminal RAID items each person owns, resolved by the owner link set in 0.63.0 (falling back to the owner name into the unlinked bucket). The first view to consume the resource-ownership links.

## [0.63.0] - 2026-06-11 "Feist"

Resource-aware people pickers across RAID, shifts, and stakeholders (identity normalization SP2).

### Added
- The RAID owner and shift assignee fields are now resource-aware autocompletes (registry-first, contacts fallback, "+ Add as resource"), linking to a Resource via `ownerResourceId` / `resourceId`.
- The stakeholder name field is a resource-aware typeahead that links to a Resource or leaves the stakeholder external — replacing the separate link-to-resource dropdown. External stakeholders (no link) remain a first-class state.

### Changed
- `ResourcePicker` gains an optional `onCreateResource`; omitting it yields the link-only variant used by stakeholders.
- Removed the now-dead shift assignee datalist (`shiftKnownAssignees`) — superseded by the picker.

## [0.62.0] - 2026-06-11 "Williams"

Resource-aware people picker (identity normalization SP1).

### Added
- The task assignee is now a resource-aware autocomplete: registry people are suggested first (picking one links the task to that Resource via `resourceId`), remembered contacts remain as a fallback, and "+ Add as resource" creates and links a new resource inline. A linked assignee shows the resource's current name/email — edit the person once on the resource and it updates everywhere — and a broken link can be cleared. The Resources → Workload view already resolves people by this link.

### Changed
- `ContactInput` is replaced by the new shared `ResourcePicker` component.

## [0.61.0] - 2026-06-11 "Kay"

Resource-identity normalization for RAID owners and shift assignees.

### Added
- `RaidItem.ownerResourceId` and `Shift.resourceId` — stable foreign keys linking a RAID item's owner and a shift's assignee to the Resource registry, mirroring the existing `Task.resourceId` / `Absence.resourceId`. Both are optional and additive; the denormalized name/email strings are kept as a display cache.
- A schema migration (workspace v11) that back-fills these two new keys and the previously-unused `Absence.resourceId` by matching each record's email against `Resource.email` (case-folded, email-only — no name guessing). Idempotent: already-set links are never overwritten.

### Changed
- Schema versions bumped: workspace 10 → 11, Turso single-tenant 10 → 11, Turso multi-project 11 → 12.

### Known limitation
- **Existing Turso databases need their `raid` and `shifts` tables recreated.** The new columns are not auto-added to an already-deployed Turso schema (the relational tables use `CREATE TABLE IF NOT EXISTS`), so the first save after upgrading would reference a missing column and fail. To migrate a live single-tenant or multi-project Turso database, clear and re-save the workspace (or re-import it) so the tables are recreated with the new columns. The default browser (IndexedDB) and file-based backends migrate automatically with no action needed.

## [0.60.5] - 2026-06-11 "Stephenson"

Security documentation (refactor Batch E — final batch of the v0.60.x refactor plan).

### Changed
- The AI consent screen now states explicitly that the API key is stored unencrypted in the browser's localStorage and sent directly to api.anthropic.com, and recommends a dedicated spend-limited key.
- All three credential fields (Anthropic API key, Jira API token, Turso auth token) show a storage note: unencrypted localStorage — don't use production credentials on shared machines.
- README gained a "Security Model" section documenting the local-first BYO-key architecture: what is stored where, what leaves the browser, and credential recommendations.
- Verified (audit item S2): credentials never appear in workspace exports, the activity log, or console output.

## [0.60.4] - 2026-06-11 "Stephenson"

Performance + reliability (refactor Batch D).

### Performance
- Turso autosaves are now proportional to what changed: only tables whose data actually changed are rewritten (a status-only edit drops from ~535 statements / ~590 KB to ~20 statements / ~4 KB on a 500-task workspace), and a save with zero changes skips the network round-trip entirely.
- The three hottest React context providers (workspace, task form, filters) memoize their value objects — unrelated panels no longer re-render on every keystroke.
- Gantt dependency arrows use a precomputed row-index map instead of per-edge linear scans (O(n²) → O(n) per frame).
- Browser (IndexedDB) saves and loads run their independent store operations in parallel (~17 sequential awaits → one `Promise.all`), with all-or-nothing baseline semantics pinned by tests.

### Reliability
- A failed project-registry write (localStorage quota/disabled) now shows a toast instead of silently risking the project list.
- A pending debounced save is flushed immediately when the tab is hidden or closed (`visibilitychange`/`pagehide`) — edits made in the last 500 ms before closing are no longer lost.
- Multi-tab Turso writes are serialized via the Web Locks API (per DB + project, 20 s bounded wait). Simultaneous editing in two tabs remains last-write-wins per table and is documented as unsupported in the README.
- Turso project operations (create, update, archive, restore, delete, repoint) now surface failures as toasts instead of failing silently; the logic moved from `task-manager.tsx` into a tested `use-turso-projects.ts` hook, and the feature-mode redirect logic is now a tested exported function in `feature-modules.ts`.

## [0.60.3] - 2026-06-11 "Stephenson"

Structural refactor (Batch C — zero behavior change; on-disk format byte-stability proven by the golden fixtures at every step).

### Changed
- `storage.ts` split from a 3,466-line god module into a 126-line facade over seven focused modules: `workspace.ts` (Workspace type, migrations, JSON codec), `idb.ts`, `fs-access.ts`, `csv-codecs.ts`, `markdown-codecs.ts`, `browser-backend.ts`, `local-file-backend.ts`. All existing imports keep working via re-exports.
- The two Turso backends merged into one `TursoBackend(config, projectId?)` — single-tenant and multi-project modes share one class; `turso-tenant-backend.ts` removed.
- `RaidEditModal` extracted from `raid-panel.tsx` (1,493 → 703 lines) into `raid-edit-modal.tsx`, matching the other entity modals; shared labels moved to `raid-labels.ts`.
- Pure Gantt logic (preferences, date helpers, bar derivation, critical-path algorithm) extracted from `gantt.tsx` (1,967 → 1,493 lines) into React-free `gantt-engine.ts`.
- `settings-menu.tsx` no longer re-exports settings types; 29 files import `settings-types.ts` directly.

### Fixed
- Four module-import cycles dissolved (`storage ↔ settings-types`, `storage ↔ sharepoint/turso backends`, `settings-menu ↔ jira-settings`, `settings-menu → jira-settings → jira-api`); the storage layer is now a strict DAG (workspace/idb leaves → codecs → backends → facade).

## [0.60.2] - 2026-06-10 "Stephenson"

Cleanup release (refactor Batch B — zero behavior change, net −491 lines).

### Added
- Golden-file fixtures (`src/app/__fixtures__/golden-workspace.{csv,md}`) plus a guard test pinning the byte-exact storage serializer output (no-config CSV/Markdown path). Any refactor that changes a single emitted byte of the on-disk format now fails loudly. Fixtures are `-text` in `.gitattributes` so git never converts their line endings (CSV is CRLF per RFC 4180; Markdown is LF).

### Removed
- `version.ts`'s 770-line changelog comment (this file is the authoritative history; coverage was verified before deletion).
- Dead code: unused `HealthPill` component, unused `siteByPathUrl` Graph URL builder (+ its tests), 23 unused i18n keys (EN + DE), unused `TopTab` type, and the single-use `AppShell` wrapper (ternary inlined at its one call site).
- Three inline `nextId()` duplicates replaced by the shared helper from `resource-foundation.ts` (verified semantically identical).

## [0.60.1] - 2026-06-10 "Stephenson"

Reliability + security hardening (refactor Batch A — no new features).

### Fixed
- Turso pipeline requests now time out (15 s default, 10 s for loads) instead of hanging forever on an unresponsive endpoint; a timeout surfaces through the existing storage-unreachable banner, so unsaved changes are no longer silently at risk behind a hung autosave.
- A transactional Turso batch that fails mid-pipeline now sends a best-effort `ROLLBACK`, so a concurrent reader can no longer observe a half-written workspace while the server-side transaction lingers.
- Jira proxy (10 s) and ECB exchange-rate (8 s) upstream fetches time out instead of holding the server route for the platform limit; timeouts surface as the existing network-error handling.

### Security
- SharePoint Graph IDs are percent-encoded in all URL builders, and `@odata.nextLink` pagination links are origin-checked (shared `isSafeGraphLink` predicate) — a spoofed Graph response can no longer pivot authenticated requests off the Graph origin.
- `/api/ecb` joins the shared per-IP rate limiter (60/min, now scope-keyed per route with stale-bucket eviction).
- `Strict-Transport-Security` header added (1 year, includeSubDomains); `Permissions-Policy` now restricts the microphone to same-origin (`microphone=(self)`) — the voice feature is unaffected.

## [0.60.0] - 2026-06-10 "Stephenson"

### Added
- SharePoint browse/picker (custom Microsoft Graph browser): search sites, navigate libraries/folders, select a file or folder.
- Document links on all six workspace entities (Task, RAID, Change, Stakeholder, Milestone, Project): link SharePoint files/folders, open in a new tab, persisted losslessly across JSON/CSV/Markdown/Turso.
- "Browse…" button in the SharePoint storage-backend config (replaces blind URL paste).
- Graceful picker fallback for tenants without a `Sites.Read.All` grant: when site search is forbidden (403), paste a site URL to browse its default document library using only `Files.ReadWrite.All` (no admin consent required).
- Per-link activity logging (`doc.linkAdded` / `doc.linkRemoved`) via an `ActivityLog` context, so adding/removing a document link in any editor is recorded in the Activity log.

### Changed
- SharePoint storage backend scope consolidated to `Files.ReadWrite.All` (picker adds `Sites.Read.All` for site search, with a `Files.ReadWrite.All`-only fallback). Schema versions bumped (workspace 10, Turso single-tenant 10, Turso multi-tenant 11).

## [0.59.0] — 2026-06-10 "Gibson"

### Added
- **Turso multi-tenancy (multi-project Phase 2):** a single shared Turso database now holds every project. Every entity table gains a `project_id` column, and a new `projects` table is the authoritative registry (the database — not `localStorage` — is the source of truth for the Turso project list).
- **Global portfolio-mode switch** (Settings → Integrations) selects between a **file-based** portfolio (Phase 1) and a **Turso-backed** portfolio. Exactly one mode is active at a time; changing it reloads the app.
- **Archive / restore** projects (soft-delete by default) and **permanent hard-delete** behind a type-the-exact-name confirm dialog.
- Snapshot capture is **scoped per project**, so baseline/variance trend history never bleeds across projects.

### Changed
- Saves are **last-write-wins per project**, so concurrent tabs stay safe.
- The sample SQLite database (`sample-workspace.sqlite3`) is regenerated as a **multi-tenant** database (schema v10).

### Notes
- File-based projects (Phase 1) are unchanged and continue to work as before.
- New modules: `portfolio-mode.ts`, `turso-tenant-schema.ts`, `turso-tenant-backend.ts`, `turso-portfolio.ts`, and a reusable `type-to-confirm-dialog.tsx`. The single-tenant `TursoBackend` is left intact.
- **Accepted limitation (per the no-migration decision):** a pre-existing single-tenant Turso database that already had snapshot tables (Turso-only since v0.49) will not auto-gain `project_id`; its Trends view degrades gracefully (banner, no data loss) until those tables are recreated.

## [0.58.0] — 2026-06-10 "Vinge"

### Added
- **Multi-project / portfolio management (Phase 1, file-based):** each project is a self-contained workspace stored as a separate file.
- A **project metadata header** (name, code, description, lead, start/end dates, client, NACE sector, deployment model, identity types, regulatory requirements, internal/external key stakeholders) sits at the top of every workspace.
- A **portfolio registry** lets users create, switch, rename, and archive projects from a dedicated Projects management view, with a create/edit form and empty-state onboarding.
- A **top-bar project switcher** shows and changes the current project.

### Changed
- Every existing export surface (CSV, Markdown, JSON, DOCX, XLSX, PDF, PPTX) scopes to the active project.

### Notes
- File-based projects only in this phase; Turso multi-project support follows in 0.59.0.
- The storage round-trip stays byte-identical for a workspace without a project header (project emission is gated and appended last).

## [0.57.0] — 2026-06-09 "Cook"

### Added
- **Configurable document export:** choose which sections to include in XLSX / DOCX / PDF / PPTX / Markdown exports (default Tasks + RAID). The PDF export renders all enabled sections.
- **AI Assistant** (renamed from "Claude chat") gains suggested prompts (including "Give me an update"), a **token-usage panel** (session and weekly bars with an 80% alert), a **Stop** button, and a top-bar button that opens it as a **pop-out** (read-only mirror).
- A new **"Information flows"** diagram in Settings.

### Changed
- **Reminders** gain toast-first defaults, global-or-individual lead times, and a separate Jira-token-error banner toggle.
- **Views:** the Trends view matches the Dashboard layout (print-safe, resizable); the Gantt gains a Print button; the Calendar and Milestones views are sized like the assistant; the activity-log print hides controls.
- The **activity log** now records change, stakeholder, resource, and role changes plus a coarse settings event, and adds a "general" activity group.

## [0.56.0] — 2026-06-09 "Beagle"

### Added
- **Input sanitization feedback** so silent input transformations are now visible:
  - **Character counters** appear on capped text fields as they approach the limit (hidden below ~80%, turning warning-colored at the cap) across the task, RAID, change, budget, stakeholder, and resource editors.
  - **On-blur clamp notices** on numeric fields (shift hours, change schedule-days/cost, budget fixed amount + rate/FX overrides) show when a value was adjusted to its min/max.
  - **Label strip notice** when separator characters are removed from a label.
  - **Save-time toast** summarizing how many fields were adjusted to fit limits.
- New modules: pure `sanitize-report.ts` (describes text-cap / clamp / label-strip adjustments), `field-feedback.tsx` (`CharCounter`, `FieldNotice`, `useAdjustmentTracker`), and `toast-context.tsx` (shared toast access for editors).
- The repo now ships a **complete sample workspace** as `sample-workspace.json` (new) and a Turso-importable `sample-workspace.sqlite3` (schema v9), featuring example RAID↔stakeholder links and change-log entries — generated from the curated `sample-workspace.md` via `scripts/generate-sample-workspace.ts` (import with `turso db create lop-demo --from-file sample-workspace.sqlite3`).

### Changed
- Capped text inputs no longer hard-stop at the limit via the browser `maxLength`; instead the counter shows the overflow and the value is trimmed on blur (storage-layer sanitizers remain the final guard).
- `BUDGET_NAME_MAX`, `PO_NUMBER_MAX`, `AMOUNT_MAX` are now exported from `sanitize.ts`.
- The hand-curated `sample-workspace.md` is the sample's source of truth; the generator derives the complete `.json` + `.sqlite3` exports from it (it does not re-emit the `.md`/`.csv`, since `workspaceToMarkdown` does not escape the pipe-delimited blended-budget cell).

## [0.55.0] — 2026-06-08 "Crowley"

### Added
- **Stakeholder communication reminders:** a new pure `stakeholder-comms.ts` engine derives "reach out" nudges from a quadrant engagement policy — manage-closely (High influence / High interest) stakeholders are flagged ahead of due-soon milestones, open RAID items, and pending changes they are linked to.
- Reminders surface as a **banner**, a **review modal**, and a **once-per-load toast**, with a **Notifications settings toggle** (default on) and persisted **snooze** (mirrors the RAID-review reminder infra).
- **`stakeholderIds`** optional link field on `RaidItem` and `ChangeItem`, with a mode-gated stakeholder **multi-select** in both the RAID and Change editors (round-trips through every serializer; schema bump).
- **Milestones panel upgrade:** resizable columns, name + status filters, a Gantt-style left **add** button, and Resources-Workload row hover (new pure `filterMilestones` helper + status classification in `milestones.ts`).
- **Sidebar mode pill** showing the current Simple / Modular / Advanced mode next to the version line.
- **i18n encoding guard test** (`i18n-encoding.test.ts`): asserts the DE bundle uses literal UTF-8 umlauts (no mojibake, no `\uXXXX` escapes, no ASCII-substituted umlauts).

### Changed
- **Rebrand** "List of Open Points" → **"Project Management Tracker"** (EN + DE).
- Dashboard **Save / Clear** buttons move beside the status text in the chat-input button layout.
- Stakeholder register gains a **dark-mode color scheme**; the influence/interest matrix is sized like the chat pane; the RACI legend is restyled.
- DE i18n bundle **umlaut audit** — literal UTF-8 throughout.

### Notes
- Every comms source is **silent** when its module (stakeholders / milestones / RAID / changes) is disabled, per the Simple/Modular/Advanced mode contract.

## [0.54.0] — 2026-06-04 "Herbert"

### Added
- **Simple / Modular / Advanced mode** via Settings → Mode: per-module checkboxes, Simple and Advanced presets, and a derived mode badge showing the current state.
- Explicit **Save & reload** triggers a full page reload so navigation and automation settle on the new feature set.
- **Disabled modules retain data** but pause automation: RAID-review alerts and Turso snapshot capture are suppressed while the relevant module is off.
- Dashboard hides its top-band **Budget and Scope pills** and module-specific sections when the corresponding module is disabled.
- Gantt hides **milestone overlays** when the Milestones module is off.
- Change editor hides the **Change → RAID link** control when the RAID module is off.
- **Reports picker and report cards** respect the enabled module set (disabled-module reports are excluded).
- Navigation gated in both the **modern sidebar** and the **classic tab strip**.
- Default mode is **Advanced** (all modules on); legacy settings migrate automatically to all-on.
- New pure module `feature-modules.ts` (module registry + helpers) and `settings-sections/mode-section.tsx` (Mode settings UI).

## [0.53.0] — 2026-06-04 "Peake"

### Added
- Addable **Stakeholder report** in the Reports view (summary tiles, influence/interest quadrant grid, RACI coverage with missing/multiple-Accountable warnings, register table).
- Influence/Interest **3×3 click-matrix** in the stakeholder editor (replaces the two dropdowns; one click sets both axes).
- **Clear** button on the dashboard status summary (clears and persists an empty narrative).
- Sample workspace now seeds milestones, stakeholders, and RACI data.

### Changed
- RACI matrix and influence/interest map are now resizable panes.
- "+" prefix on the Change Log add button; "+ Add stakeholder" label on the register add button.

## [0.52.0] — 2026-06-04 "Scalzi"

### Added
- **Stakeholder register:** a new workspace entity (`Stakeholder`) with name,
  role, organisation, contact details, engagement level, influence/interest
  scores, and optional link to a Resource. Sortable/filterable panel,
  draggable edit modal, and a Stakeholders nav entry (Registers group). Rounds
  trips through every backend (schema v8 additive migration).
- **RACI matrix:** milestone-scoped responsibility matrix (Responsible /
  Accountable / Consulted / Informed) per stakeholder, rendered as a
  scrollable grid with soft warnings when a milestone has zero or more than
  one Accountable assignment.
- **Influence / Interest (power/interest) grid:** 2-D scatter plot placing each
  stakeholder by influence and interest score with colour-coded quadrants
  (Manage Closely / Keep Satisfied / Keep Informed / Monitor).
- **True RAID deep-linking:** the URL hash grammar is extended to
  `#<view>/<id>` — navigating to `#raid/<id>` opens the RAID register and
  immediately scrolls to / highlights the specified item. The RAID-review
  reminder modal now opens the exact overdue item rather than just navigating
  to the register.

## [0.51.0] — 2026-06-04 "Pratchett"

### Added
- RAID review reminders: a banner / modal / once-per-load toast nudge for active
  RAID items past their target date or not reviewed within a configurable
  interval (new Notifications setting, default on, 14-day interval).
- Budget Report: a burn-down caption plus RAG bubbles on the Plan(h), Actual(h),
  and Revenue figures.
- Help: full-text search with section filtering, match highlighting, and
  jump-to-first-match.

### Changed
- Dashboard RAG polish: colorized R/A/G counts, RAG bubbles on the budget-burn
  tiles, boxed Progress + Budget-burn sections, and an explicit Save button +
  last-updated label on the status summary.
- Reports: an added report can now be removed via a dropdown (alongside the
  × button).
- Chat: the reset-size button moves left (centered) and the input height matches
  the Send / Clear button stack.

## [0.50.0] — 2026-06-03 "Sanderson"

Change-control Log: a RAID-sibling register of change requests with a type,
6-state approval workflow, impact rating (+ optional schedule/cost), requestor/
approver, and links to tasks and RAID items. Sortable/filterable panel, draggable
edit modal, printable Change Report, and a Changes nav entry. New Workspace.changes
entity round-trips through every backend (schema v7). The dashboard gains its first
computed Scope RAG (from the pending-change backlog) plus a Changes subsection.

## [0.49.1] — 2026-06-03 "Dunsany"

Trends polish: the trend-chart gap-count caption is now localized (EN/DE), and
the Turso integration settings warn when snapshot recording is enabled but no
Turso database URL is configured.

## [0.49.0] — 2026-06-03 "Dunsany"

Baseline + variance / burn-down trends. Turso-only periodic KPI snapshots
captured into append-only tables (separate from the workspace save cycle) power a
new Trends view: baseline-vs-current variance, KPI trend charts, and a snapshot
list. Auto-capture once per cadence bucket (weekly default; daily/monthly) plus a
manual capture button; re-baselineable. Switching away from Turso warns that
recording stops (data retained, resumes on return); recording gaps are
highlighted.

## [0.48.0] — 2026-06-03 "Weeks"

### Added
- Burn-down charts: currency symbol and axis tick labels (hours / EUR scale).
- Dashboard print enhancements: print-safe RAG colors, colorized Overall health
  text, Progress and Budget section captions, and a RAG thresholds legend on
  every print card.
- Margin RAG in the Planning view and the Resource Report.
- Resource Calendar: custom Today highlight color.
- Planning table: filter and sort toolbar.
- Budget panel: role and discipline filter/sort controls.
- Budget Report: Actual(h) RAG column.

### Changed
- RAID and Budget reports are now present by default in the Reports view
  (no "+ Add report" step required).
- Both task editors (full-page and modal) gain Cancel + Add/Save buttons in
  the top action bar.
- Gantt Add-milestone button opens the milestone create form directly.

## [0.47.0] — 2026-06-03 "Reynolds"

### Added
- RAG status across the budget panel (bucket metrics + per-cell and per-role
  status in the allocation grid), the Budget Report (CCI tiles + status column),
  and the dashboard pills — a shared lettered RAG badge.
- Twin burn-down charts (hours + €) on the dashboard and in the Budget Report,
  rendered as dependency-free SVG.

### Changed
- Dashboard prints the status overrides as a static value + RAG badge instead of
  dropdowns; budget-burn tiles show the currency symbol; the Top RAID / Upcoming
  & Overdue / Milestones / Recent activity sections are boxed; clickable links
  use the resources-directory hover affordance.

## [0.46.0] — 2026-06-02 "Sullivan"

### Changed
- **EVM folded into the dashboard RAGs:** the Schedule RAG now folds in SPI and the Budget RAG folds in CPI, worst-of with the existing task / milestone / budget signals. An index below 0.8 is Red, below 0.9 Amber; a manual override still wins. CPI can surface a Budget RAG even when no budget buckets are configured. (Completes the EVM follow-up deferred in 0.45.0.)
- **Help window opens at double its previous size** (still draggable and resizable; on-screen caps unchanged).

### Added
- **Clickable version history:** the sidebar version line is now a button that opens a version-history modal (the same panel as the Version popover).
- **Settings footer:** the full-page Settings view shows a version-history link and an **Apache-2.0** license link (→ opensource.org); the license link is also added to the Help footer.

## [0.45.0] — 2026-06-02 "Robinson"

### Added
- **Earned Value (EVM):** task-effort SPI/CPI plus PV/EV/AC and schedule/cost variances, derived from task estimates, completion, and time spent. PV = estimate of tasks due by today, EV = estimate of completed tasks, AC = time spent; shown in hours with an optional EUR overlay (mean role internal rate). SPI/CPI tiles on the dashboard budget-burn band; the full table in the Budget Report. Informational only; no new persisted state.

## [0.44.0] — 2026-06-02 "Lawrence"

### Added
- **Milestones:** zero-duration key dates distinct from tasks — name, date, optional description, manual achieved sign-off, and linked tasks. Diamond rows on the Gantt with linked-task connector edges and an at-risk ring; a dedicated Milestones view; a dashboard Milestones subsection that folds overdue/at-risk/due-soon into the computed Schedule RAG. Round-trips through JSON/CSV/Markdown/Turso.

## [0.43.0] — 2026-06-02 "Lewis"

### Added
- **Project-Health Dashboard:** a consolidated view — first in the Overview nav — that works as both a live cockpit and a printable status report. Shows overall RAG plus Schedule / Budget / Scope sub-status (computed, with inline manual override), a PM status narrative, % complete + R/A/G task-health counts, budget burn, top open RAID items, upcoming/overdue dates, and recent activity, all inside the shared report/print card. RAID rows link to the RAID register; task rows open the editor.
- **Persisted project status:** a new `Workspace.status` (`ProjectStatus`: RAG overrides for overall/schedule/budget/scope + a PM narrative) that round-trips through every storage backend (JSON, CSV, Markdown, Turso).

## [0.42.2] — 2026-06-02

### Fixed
- Budget cost/revenue were zeroed for buckets loaded from the CSV/Markdown/Turso backends when their per-bucket rate-override cells were empty (an empty cell was parsed as a literal `0/h` override). Empty override cells are now treated as absent; an explicit `0` remains a valid non-billable override.

### Added
- The sample workspace now ships five budget buckets demonstrating detailed and blended planning, per-bucket rate overrides, fixed-price, and closed-with-successor spillover.

## [0.42.1] — 2026-06-02

### Fixed
- Print orientation is now per-view: reports print A4 landscape, while the Activity Log (and other non-report views) print portrait again. (0.42.0 had made all in-app printing landscape.)

## [0.42.0] — 2026-06-02 "Le Guin"

### Added
- **Composable Reports:** the Reports view has an "+ Add report" control that appends the RAID Report, Budget Report, and/or Resource Report below the task analytics. Each is removable, the selection persists, and the whole view prints as one document.

### Changed
- In-app printing now defaults to A4 landscape (matching the PDF export).

## [0.41.1] — 2026-06-01

### Fixed
- Budget panel: the empty-state "+ Add bucket…" prompt (shown when no buckets exist) is now a real button — clicking it creates a bucket and opens the editor modal. Previously it was inert text.

## [0.41.0] — 2026-06-01 "Tolkien"

### Added
- **Budget Report:** a dedicated, read-only report under Budget -> Budget Report. Shows the project-level CCI rollup (contribution margin, cost performance, consumption) and a sortable per-bucket detail table (mode, type, status, currency/FX, budget/plan/actual hours, budget/consumed EUR, margin, win/loss) across all buckets. Printable via the report card.

### Changed
- Budget reporting moved out of the task Reports view (added in 0.40.0) into the dedicated Budget Report.

## [0.40.0] — 2026-06-01 "Barker"

### Added
- **Budget planning modes:** each bucket has a "Detailed budget planning" toggle. On = plan per role (discipline x grade); off = plan per discipline using the blended average rate of that discipline's grades.
- **Per-bucket rate overrides:** optional internal/external rates that override the role/blended rate for every line in the bucket.
- **Reports → Budget section:** filter by bucket and by minimum total budget, with total / used / free / hours rollups and a per-bucket table.

### Changed
- Budget entry fields now show a unit suffix (h) and explanatory tooltips. Switching a bucket off detailed planning warns before discarding the per-role hours.

## [0.39.0] — 2026-06-01 "Tchaikovsky"

### Added
- **Resource Calendar date range:** the calendar now has **Month / Week / Custom** views with **◀ / Today / ▶** navigation and **From / To** date pickers (Custom mode). It renders an arbitrary date window — showing **past as well as future dates** — and, like the Gantt, **scroll-centers today** when it opens (re-anchoring to today on every open). Month mode opens on the current month; Prev/Next step by month or week.

## [0.38.7] — 2026-06-01

### Fixed
- **Gantt & RAID top spacing:** the filter dropdowns no longer make those toolbars taller than other views, so the Gantt chart and RAID table start at the same offset from the top as every other window.
- **Sidebar alignment:** the navigation sidebar now ends level with the bottom of the content window instead of extending below it.

## [0.38.6] — 2026-06-01

### Changed
- **Milestone codename shown in the UI:** the version now reads `0.38.6 "Chambers"` in the sidebar footer and the Version popover. Patch releases inherit their minor version's codename (the whole 0.38.x line is "Chambers").
- **Version highlights refreshed:** added a highlight summarizing the 0.38.3–0.38.5 UI-consistency work (uniform header spacing, control sizing, and dialog buttons/headers).
- **Docs:** README version line and the CODEMAPS stamps refreshed to 0.38.6.

## [0.38.5] — 2026-06-01

### Changed
- **Modal/dialog buttons unified:** the Bulk Edit, Jira Conflicts, and RAID edit dialogs now use the same compact footer buttons (size + bordered Save with the standard hover) as the task/resource/shift/absence/budget/Outlook dialogs — and as primary buttons elsewhere in the app.
- **Dialog headers unified:** the two Outlook import dialogs and the Due-Dates dialog now match the shared modal header (sticky, correct layering and background) used by the other dialogs.

## [0.38.4] — 2026-06-01

### Changed
- **Header spacing unified across the remaining views** (follow-up to 0.38.3, after a full audit): Open Points, Reports / RAID Report / Resource Report, Activity, and Manage Roles now use the same header-to-content gap as every other view.
- **RAID toolbar** now matches the Gantt toolbar exactly — same control height (search field and filter dropdowns) and the same spacing below the toolbar.
- **Activity** search field adopts the standard control height.
- **Open Points** "Jira sync" button matches the size of Budget's "Refresh ECB rates" button.
- **Planning** control row (date pickers + granularity/mode toggles) uses the standard control spacing.

## [0.38.3] — 2026-06-01

### Changed
- **Consistent header spacing across primary views:** every primary pane now uses the same top rhythm — a ~30px header row followed by an 8px gap before its content.
- **Resources (Workload / Calendar / Planning):** the header is vertically centred (was baseline-aligned), so the "Resources" title and the reset buttons line up; the reset-button cluster uses the same 8px spacing as the Directory toolbar.
- **Budget:** the header gained the missing bottom margin so the cards no longer butt against it, and the "Refresh ECB rates" button matches the size of the adjacent "Add bucket" button.
- **Gantt:** the toolbar's search field and filter dropdowns adopt the standard control height (matching the rest of the app), so the chart starts at the same offset as other views.

## [0.38.2] — 2026-06-01

### Changed
- **Resources → Workload:** the Reset-column-widths and Reset-size buttons now sit on one header line instead of stacking vertically.
- **Resources → Planning:** the From/To date pickers match the height of the granularity/mode controls.
- **Resources → Manage Roles:** the rate-card table is styled like the Directory/Workload tables; the panel is centred and half-size like Chat.
- **RAID Report, Reports, Resource Report:** each card shows a left-aligned heading on the same line as its toolbar buttons.

## [0.38.1] — 2026-06-01

### Changed
- **Classic layout:** the primary tab strip now exposes a secondary sub-tab row (Resources sub-views: Directory, Workload, Calendar, Planning, Manage Roles; and RAID Report), matching modern sidebar navigation.

## [0.38.0] — 2026-06-01 "Kiernan"

### Added
- **Resizable panes:** every primary view (Open Points, Chat, Gantt, RAID, Resources views, Budget, Activity, Reports, and the RAID/Resource reports) is now drag-resizable — views fill the available height by default, a corner handle lets you drag to any size, and a Reset-size button restores the default. Backed by a shared `VIEW_PANE_RESIZABLE_CLASS` + `useResizable` hook. Chat is presented as a centred half-size card.
- **Budget pane:** a bucket-count heading row with right-aligned action buttons.

### Changed
- **Gantt + RAID toolbars:** the add-button now appears before the search field.
- **RAID panel:** the in-panel "open report" button has been removed; the RAID Report is reachable via the sidebar.
- **Resources navigation restructured:** the Resources sidebar item now navigates directly to the Resource Report. Its sub-menu holds: Directory (formerly Address Book), Workload, Calendar, Planning, and Manage Roles (now a full page, not a modal). The standalone Resource Report sub-menu entry was removed.
- **RAID Report + Resource Report** adopt the Reports pane layout with sortable, filterable, column-resizable tables via a shared report-table kit.

## [0.37.2] — 2026-05-31

### Testing
- Added **property-based testing** with [fast-check](https://github.com/dubzzz/fast-check) (new dev dependency; no runtime impact).
- Eight co-located `*.property.test.ts` suites assert invariants over generated inputs for the pure-logic layer: `duration` (parse/format round-trip), `fx` (conversion round-trip, rate positivity, monotonicity), `resource-capacity` (period ordering, workday bounds, non-negative capacity), `due-dates` (working-day math, alert sorting), `sanitize` (length caps, idempotence, encode/decode round-trips, label dedup), `raid` (comparator antisymmetry & total order, monotonic severity, counts), `resource-cost` (cost identities, no-throw formatting), and `date-format` (locale mapping, verbatim fallback).
- Documented one boundary finding: `sanitizeNonNegInt` / `sanitizeOptionalMinutes` throw on `Symbol`s and null-prototype objects, which the JSON/CSV input path cannot produce — the property is scoped to the realistic JSON-value domain rather than hardening the function out of scope.

_No runtime/behavior changes._

## [0.37.1] — 2026-05-31

### Documentation
- README updated to the modern-layout era (version line; new **Layout & theme** and **Printing** rows in the feature table).
- Regenerated the five `docs/CODEMAPS/*` architecture maps for 0.29.0–0.37.1 (modern sidebar shell, full-page edit/Settings views, shared style constants, scoped printing).
- In-app **Help** gains a “Layout & theme” section (modern sidebar vs Classic mode, theme, URL-hash deep-linking) — EN + DE.

_No runtime/behavior changes._

## [0.37.0] — 2026-05-31 "Kowal"

### Fixed
- The Gantt **export** dropdown is no longer painted over by the sticky date row — it now stacks above the frozen header (`z-40`).

### Changed
- **Open Points (modern):** the task table now fills the available height instead of sitting in a fixed-height, manually resizable box.
- **Classic layout:** the page is now a viewport-height column — only the content area scrolls and the footer stays visible at the bottom (no more scrolling the whole document to reach it).
- **Pane consistency:** Reports, RAID, Budget, and Chat now share the same bordered surface card as the Open Points pane, and the Resources sub-tables match the main table styling. Gantt stays full-bleed by design.
- **Printing:** printing a report (Reports, RAID Report, Resources Report) or the Activity log now prints just that view — the sidebar, top bar, banners, and other panes are hidden. The Activity pane also gains a **Print** button.
- **Settings (modern):** the Jira section is always expanded in the full-page Settings view (the redundant collapse toggle is gone).
- **Address book:** the Outlook contacts import button is renamed **“Sync with Outlook”** (EN) / **„Mit Outlook synchronisieren“** (DE).
- The sidebar version line now reads **“Version x.y.z”**.

## [0.36.0] — 2026-05-31 "Hurley"

### Changed
- The task form (both the modern full-page edit view and the classic modal dialog) now presents its fields in 5 stacked, numbered sections — Details, Scheduling, Effort & Classification, Relationships, Status & Notes — instead of one long list. Same fields, same validation; just grouped for easier scanning.

## [0.35.0] — 2026-05-31 "Muir"

### Changed
- All remaining data-table headers (Reports ×3, Roles modal, Budget panel, Jira-conflicts modal, Resource calendar) now use the shared Dark-Blue `TABLE_HEAD_CLASS`, completing the Phase 3/4 header sweep. In-header sort buttons use the green accent hover; the resource-calendar frozen corner and default day cells paint dark blue with white text (today/holiday tints preserved).

### Internal
- Generalized the `table-head-sweep` guard to a `FORBIDDEN_HEADS` list and added the five swept files, so these headers cannot drift back to bespoke styling.

## [0.34.0] — 2026-05-30 "Novik"

### Added
- The modern layout now shows the Due, Birthday, and Jira-token reminder banners at the top of the content area (previously only the Classic layout showed them).

### Internal
- Extracted the shared header action cluster (Voice, Export, Help, Version) into a single `ActionMenus` component used by both the Classic header and the modern top bar, with a sweep test that guards against the two drifting apart. In the Classic header the Voice button now sits alongside Export/Help/Version (a minor reorder); behavior is unchanged.

## [0.33.0] — 2026-05-30 "McKinley"

### Added
- Full-page Settings view in the modern layout, with a left section rail (Appearance, Language & Holidays, General, Notifications, AI Assistant, Jira, Storage, Integrations).

### Changed
- Modern-layout Settings is now reached via the sidebar "Settings" item, which opens the full-page view; the gear-icon Settings popover has been removed from the modern top bar. The Classic layout is unchanged and keeps its gear popover.
- Settings sections are now shared components under `settings-sections/`, consumed by both the classic popover and the new full-page view (single source of truth).

### Internal
- Extracted `Settings` types/defaults into `settings-types.ts` (re-exported from `settings-menu.tsx`).
- Added an import-parity guard test ensuring the popover sources every section from `settings-sections/`.

## [0.32.1] — 2026-05-30

### Fixed
- The responsive sidebar no longer flashes its expanded state for a frame on narrow viewports before collapsing — the media-query hook now reads the match during render (via `useSyncExternalStore`) instead of correcting it in an effect after the first paint.

### Changed
- All Microsoft 365 sign-in consumers (Settings, the sidebar footer, storage configuration, and the storage backend) now share a single session store, so signing in or out anywhere updates everywhere immediately and MSAL initializes only once. No change to the sign-in flow itself.

### Internal
- The shell palette guard now also rejects off-palette gradient color-stop utilities (`from-`/`to-`/`via-[#hex]`), and gained self-tests for its detection patterns.

## [0.32.0] — 2026-05-30 "Pierce"

### Added
- Responsive sidebar: a collapsible **icon rail** that auto-collapses on narrow screens, a top-bar menu button, and a persisted collapse preference.
- Sidebar footer with the theme toggle, storage status, and M365 account / sign-out.
- Accessibility: a skip-to-content link and a labelled `#main-content` landmark in the modern shell.

### Fixed
- The sidebar collapse button is no longer a no-op — it is now wired through the modern shell.

## [0.31.0] — 2026-05-30 "Collins"

### Changed
- **Table restyle (Dark-Blue headers).** Every primary data table — Open Points, RAID and the RAID Report, the Activity log, the Resource Directory / Workload / Planning / Rollup grids, and the Resources Report — now has a Dark-Blue header row with white, uppercase labels, sourced from one shared style so the look stays consistent. Header sort buttons highlight in green on hover.
- **Zebra striping on the Open Points list.** The LOP table now alternates a Light-Grey tint on every other row for easier scanning. Selected, in-edit, and completed rows keep their existing emphasis. This is Phase 3 of the sidebar-layout redesign.

## [0.30.0] — 2026-05-29 "Liu"

### Added
- **Full-page task editor (modern layout).** Opening a task — or clicking **New task** — now opens a full-viewport edit view instead of the overlay dialog: a Dark-Blue section heading, a two-column field grid in the brand palette, and **Save** (green) / **Cancel** in the top bar. The editor reuses the same fields, state, and validation as before, and returns you to the view you came from on save or cancel. **Classic mode** and all pop-out windows keep the dialog. This is Phase 2 of the sidebar-layout redesign (a table restyle follows).

## [0.29.0] — 2026-05-29 "Wilhelm"

### Added
- **Modern left-sidebar layout — now the default.** A new app shell with a Dark-Blue left sidebar carrying grouped, nested navigation (Open Points, Chat, Gantt, Resources + Address Book/Resource Report, Budget, RAID + RAID Report, Reports, Activity, Settings), a top bar showing the active view title and actions, and a full-viewport content area that shows one view at a time. URL-hash deep-linking (`#gantt`, `#raid`, …) and browser back/forward navigation are supported. This is Phase 1 of the redesign (chrome only; a full-page edit view and table restyle follow).
- **Layout toggle in Settings → Layout.** Switch between the new sidebar layout ("Modern") and the prior layout ("Classic") at any time; the choice is persisted per device.

## [0.28.1] — 2026-05-29

### Security
- **Jira proxy SSRF hardening.** The server-side Jira proxy (`/api/jira/*`) now accepts HTTPS site URLs only — plaintext `http://` is rejected (Atlassian Cloud is always HTTPS, and this guarantees Basic credentials are never sent in the clear) — and the private-host filter now also blocks IPv6 unique-local (`fc00::/7`), IPv6 link-local (`fe80::/10`), and IPv4-mapped (`::ffff:`) addresses.

### Changed
- **Internal code-quality pass — no user-facing behavior change.** De-duplicated the eight `/api/jira/*` route handlers behind a shared `parseJiraRequest` entry point; extracted shared UI (`combobox-shared.tsx` for the combo/labels inputs, `modal-edit-fields.tsx` for the absence/shift/resource editors, plus a `ReportTableShell` wrapper and a `useSortableFilter` hook for the report tables); removed dead code and unnecessary exports; fixed lint warnings; and added test coverage for the RAID report panel.

## [0.28.0] — 2026-05-29 "Chambers"

### Added
- Link to turso.tech in the Turso storage configuration section.
- Mouseover help tooltips on every field in the Settings menu (storage, integrations, Jira, AI, notifications, and more).

### Changed
- Switching to a Turso backend when the server is down or the database is unreachable now shows a clear "storage unreachable — is the server running?" message instead of a raw network error. The switch is aborted and your current data is preserved (no switch, no data loss). A reachable but empty database is still initialized automatically.

## [0.27.0] — 2026-05-29 "Wells"

### Changed
- **Switching the storage format now converts and writes your workspace.** Instead of loading whatever was already in the target backend, the app serialises your current workspace and writes it to the newly-chosen format (JSON, CSV, Markdown, SharePoint, or Turso) after a confirmation dialog — overwriting the target. Startup load and the explicit "open file" action are unchanged; all formats remain fully two-way. No new dependencies.

## [0.26.0] — 2026-05-29 "Leckie"

### Changed
- **Turso storage is now relational.** The Turso backend stores your workspace across per-entity tables (tasks, raid, absences, shifts, resources, roles, disciplines, grades, budget_buckets, plan, fx_rates) — scalar fields as columns, nested fields (task dependencies/labels, resource utilization, budget allocations, fx rates) as encoded TEXT columns — instead of a single JSON blob, so it's queryable in SQL. Existing single-blob Turso databases (0.25.x) are imported automatically on first load. Works with Turso Cloud and a local/self-hosted `tursodb`.

## [0.25.1] — 2026-05-29

### Changed
- **Turso backend now works with a local / self-hosted `tursodb`, not just Turso Cloud.** The config resolver accepts a plaintext `http://` URL for loopback hosts (`localhost` / `127.0.0.1`) and treats the auth token as optional there; the backend omits the trailing pipeline `close` frame (newer libSQL engines reject it) and only sends the `Authorization` header when a token is configured. Remote endpoints still require `https` + a token — a Bearer token is never sent over plaintext to a non-loopback host. Run e.g. `tursodb mydb.db --sync-server 127.0.0.1:8080`, then set the Turso URL to `http://127.0.0.1:8080` (token blank) in Settings → Integrations.

## [0.25.0] — 2026-05-29 "Okorafor"

### Added
- **Turso storage backend (T1).** A new **Turso database** option in Storage Configuration stores your entire workspace as a single JSON row in a Turso (libSQL) database via the HTTP pipeline API. Enable Turso in Settings → Integrations and add your database URL + auth token (or set `NEXT_PUBLIC_TURSO_DATABASE_URL` / `NEXT_PUBLIC_TURSO_AUTH_TOKEN`). The token is stored in the browser — use a scoped token.

### Changed
- The **Turso** sub-toggle in Settings → Integrations is now interactive — **the original Microsoft 365 + Turso request is now complete** (M365 auth, SharePoint storage, Outlook contacts, Outlook calendar, Turso storage).

## [0.24.0] — 2026-05-29 "Hopkinson"

### Added
- **Outlook calendar import (M4).** With Microsoft 365 enabled and signed in, an **Import from Outlook** button on Resources › Calendar fetches your time-away events (all-day and Out-of-Office) from your Outlook calendar (Microsoft Graph `/me/calendarView`, `Calendars.Read`). A preview dialog lets you pick events and set each one's absence type (vacation / sick / training / other); selected events become absences on the resource calendar, attributed to your account. Events already present (matched by date range) are skipped.

### Changed
- The **Outlook calendar** sub-toggle in Settings → Integrations is now interactive — **all Microsoft 365 integrations (auth, SharePoint storage, Outlook contacts, Outlook calendar) are now live.**

## [0.23.1] — 2026-05-29

### Fixed
- **Microsoft 365 incremental consent.** Acquiring a Graph token for a scope you haven't consented to yet (e.g. `Contacts.Read` on first Outlook import, or `Files.ReadWrite` on first SharePoint save) previously failed silently. `useMsAuth.acquireToken` now accepts an opt-in `{ interactive: true }` and falls back to an interactive consent popup when the silent attempt fails. The Outlook contacts import and SharePoint load/save opt in; background readiness probes stay silent, so they never trigger an unexpected popup.

## [0.23.0] — 2026-05-29 "Bujold"

### Added
- **Outlook contacts import (M3).** With Microsoft 365 enabled and signed in, an **Import from Outlook** button in Resources › Directory fetches your personal Outlook contacts (Microsoft Graph `/me/contacts`, `Contacts.Read`). A preview dialog lets you pick which to import; selected contacts populate the rich resource directory (name, email, title, department, phone, company, location, birthday) and seed the assignee address book.
- Contacts already in the directory are matched by email, pre-checked, and **updated** from the latest Outlook values (uncheck to leave them alone).

### Changed
- The **Outlook contacts** sub-toggle in Settings → Integrations is now interactive (was gated "Available in 0.22.0+"). Outlook calendar remains gated for a future release.

## [0.22.0] — 2026-05-28 "Willis"

### Added
- SharePoint storage backend: store your workspace as a single JSON or CSV file in a SharePoint Sites library via Microsoft Graph. Enable SharePoint in Settings → Integrations (the sub-toggle is now interactive), then in Storage Configuration pick "SharePoint JSON" or "SharePoint CSV" and paste the SharePoint file URL. First save creates the file; concurrent edits use last-write-wins (no ETag tracking). Reuses M1's MSAL foundation; sign-in is gated behind the M365 master toggle and triggers an incremental-consent popup for `Files.ReadWrite` on first SharePoint access.
- New version highlight: "SharePoint storage" (`versionHighlightSharepointStorage`) in both EN and DE.

### Changed
- `StorageConfig` for `sp-json` / `sp-csv` no longer carries per-config `clientId` / `tenantId` — MSAL config is centralized at the M1 foundation. New shape: `{ kind, hostname, sitePath, itemPath }`. Existing settings without sp-* StorageConfig are unaffected.

## [0.21.0] — 2026-05-28 "Cherryh"

### Added
- Microsoft 365 integration foundation: a new Integrations section in Settings with a "Sign in with Microsoft" button gated behind a master toggle (defaults OFF). When the toggle is OFF, the `@azure/msal-browser` bundle is not loaded — zero cold-start cost. Configuration resolves from `NEXT_PUBLIC_MSAL_CLIENT_ID` / `NEXT_PUBLIC_MSAL_TENANT_ID` env vars first, then falls back to Client ID / Tenant inputs in the panel. Sub-toggles for SharePoint storage, Outlook contacts, and Outlook calendar render disabled with "Available in 0.22.0+" — they will be wired in subsequent minor releases.
- A Turso storage-backend toggle is present in the Integrations panel (disabled, "Available in 0.22.0+") — the Turso backend itself is the T1 sub-project, tracked separately.
- New version highlight: "Microsoft 365 auth foundation" (`versionHighlightM365Auth`) in both EN and DE.

## [0.20.0] — 2026-05-28 "Tiptree"

### Added
- Print button on Reports, RAID Report, and Resources Report popouts. Click to open the browser's print dialog with the report body laid out for DIN A4. Toolbars, toggles, filter inputs, and the print button itself are hidden via @media print; surface-token backgrounds strip to white for ink efficiency; semantic accent colors (overdue=pink, completed=green, tile values=dark-blue) survive the strip.
- New version highlight: "Print on reports" (`versionHighlightPrintReports`) in both EN and DE.

## [0.19.0] — 2026-05-28 "Russ"

### Added
- Reports popout: the By Assignee, By Group, and By Label tables are now sortable and filterable. Click any column header to cycle through ascending / descending / off. Type in the search input above each table to narrow rows (case-insensitive match on the name column); click × to clear. Default sort is by Total descending.
- New version highlight: "Reports sort + filter" (`versionHighlightReportsSortFilter`) in both EN and DE.

## [0.18.1] — 2026-05-28

### Changed
- Report popouts (Resources Report, Reports, RAID Report) no longer show the read-only-mirror banner — these views are read-only by their nature and the banner was redundant. Editing popouts still show it as before. Confirmed that due-task / birthday / Jira-token reminder banners remain hidden in every popout.

## [0.18.0] — 2026-05-28 "Shelley"

### Added
- RAID Report: a steering-committee popout opened from the RAID panel's "Open RAID Report" button. Shows four headline tiles (open counts per RAID category) and six summary tables (By Severity, By Status, By Owner, Top 10 Open, By Category, By Aging). A Summary / Full Detail toggle at the top of the report drills down to a full read-only sortable item table.
- New version highlight: "RAID Report" (`versionHighlightRaidReport`) in both EN and DE.

## [0.17.1] — 2026-05-28

### Fixed
- Gantt now opens with today centered in the viewport — scroll left for past tasks, right for future. Previously the chart opened at the leftmost data column regardless of where today fell, often hiding the most relevant bars off-screen.

## [0.17.0] — 2026-05-28 "Jemisin"

### Added
- Column-width resize on every table — Directory, Workload, Planning + Rollup, RAID, Activity Log, Reports, Budget, Resources Report sub-tables, and the jira-conflicts + roles modal tables. Drag the right edge of any header to widen or narrow a column; widths persist per table in localStorage. Tall tables (Directory, Workload, Planning, RAID, Activity Log, Reports, Budget) gain a "Reset column widths" button in their toolbar.
- New version highlight: "Column widths now resizable" (`versionHighlightTableResize`) in both EN and DE.

### Changed
- Task form modal default height bumped to 900 px (clamped to 95 vh) with a 480 px floor — twice the previous content-driven height, still user-resizable via the modal's native resize handle.

## [0.16.2] — 2026-05-28

### Fixed
- Main app shell width: the layout cap moved from `max-w-6xl` (1152px) to 1536px so the app uses more of the viewport on large displays (≥1440px wide). One-line className change in `task-manager.tsx`.

## [0.16.1] — 2026-05-28

### Changed
- Resources panel: Directory / Planning / Report tables now share the Workload tab's table chrome — sticky uppercase header, consistent padding and density. Closes sub-project B from the 2026-05-27 batch (the brand design system + table consistency are now both complete across the app).

## [0.16.0] — 2026-05-28 "Butler"

### Changed
- Completed the brand design-system rollout (sub-project E): the final 16 menus + chrome + misc components — settings/jira/storage/export/help/version menus, notifications, chat panel, activity log, workspace section, voice button, read-only-mirror banner, page/error/markdown wrappers, effort-progress-bar — now use the surface-token foundation, the green accent on focus, dark-blue fills, and no shadows or gradients. The brand palette now covers the entire app.

### Added
- New version highlight: "Full brand palette rollout" (`versionHighlightPalette`) in both EN and DE.

## [0.15.7] — 2026-05-28

### Changed
- Continued the brand design-system rollout: the Gantt now uses the brand palette and surface tokens — consistent light/dark surfaces, no drop shadows; the High-severity bar icon switched from amber to purple (completing the priority ramp); absence column tints recoloured to the palette (vacation=blue, sick=pink, training=purple); overdue ring and the destructive button now in pink.

## [0.15.6] — 2026-05-28

### Changed
- Continued the brand design-system rollout: the RAID panel now uses the brand palette and surface tokens — consistent light/dark surfaces, no drop shadows, R/A/I/D category chips remapped (Risk=pink, Action=blue, Issue=purple, Decision=green), severity ramp recoloured cold-to-hot (Low=green, Medium=blue, High=purple, Critical=pink), RAG health dots in pink/purple/green, stale/aging indicators in purple, error box in pink.

## [0.15.5] — 2026-05-28

### Changed
- Continued the brand design-system rollout: the tasks table (including the task row, sticky headers and toolbar), the task-form input controls (combo, contact, labels, dependencies), the reports panel and the shared task-manager UI helpers now use the brand palette and surface tokens — consistent light/dark surfaces, no drop shadows, task-row priority chips remapped to the palette (Medium=blue, High=purple, Urgent=pink), and the reports RAG chart in pink/purple/green.

## [0.15.4] — 2026-05-28

### Changed
- Continued the brand design-system rollout: all editor modals (resource, shift, absence, roles, budget bucket, task, Jira conflicts, bulk edit) now use the brand palette and surface tokens — consistent light/dark surfaces, no drop shadows, destructive (Delete/Discard) actions in pink, and the task RAG status indicator mapped to pink (Risk) / purple (Amber) / green (Green).

## [0.15.3] — 2026-05-27

### Changed
- Continued the brand design-system rollout: the resource calendar now uses the brand palette — absence types in blue (vacation), pink (sick), purple (training) and grey (other), today highlighted in green, holidays in purple, weekends muted. Fixes a long-standing bug where the "today" highlight used an undefined color and rendered invisibly.

## [0.15.2] — 2026-05-27

### Changed
- Continued the brand design-system rollout: the Resources tabs (directory, workload, report, planning) and the Budget panel now use the brand palette and surface tokens — consistent light/dark surfaces, no drop shadows, and status colors mapped to the palette (overdue → pink, positive margins → green, absence overrides → purple).

## [0.15.1] — 2026-05-27

### Changed
- Began the brand design-system rollout: introduced semantic surface tokens (light & dark) and migrated the shared controls — segmented controls, modal headers, and the app header — to the brand palette (green accent, dark-blue fills, no drop shadows). A new `docs/DESIGN-TOKENS.md` documents the tokens and color rules. The remaining screens follow in later updates.

## [0.15.0] — 2026-05-27

### Added
- **Light / Dark / System theme.** A new theme control in Settings lets you pick light, dark, or follow your operating-system setting. Your choice is remembered on this device and applied instantly on load (no flash). Dark mode is now class-based and switchable, replacing the previous OS-only behavior.

## [0.14.3] — 2026-05-27

Assignee names in the resources calendar and planning grids are now clickable.

### Added

- **Clickable assignee names in Calendar and Planning.** Clicking an assignee
  name in the resources **calendar** or **planning** grid opens the resource
  edit modal directly (same hover style as the Directory and Workload tabs). In
  the **calendar**, clicking a name that does not yet match a resource opens
  **Add Resource** prefilled with that name (via `splitName`).

## [0.14.2] — 2026-05-27

RAID table columns are now sortable by clicking the header.

### Added

- **RAID header sorting.** Clicking a RAID column header cycles through
  ascending → descending → off. The "off" state restores the default order,
  which always keeps closed/terminal items at the bottom. Severity sorts by
  rank (Low → Medium → High → Critical); missing target dates sort last.
  Implemented in `raid-panel.tsx`; sort comparator lives in `compareRaid`
  (`raid.ts`).

## [0.14.1] — 2026-05-27

Global percent/hours utilization toggle in the resources planning header.

### Added

- **Global utilization-mode toggle.** A percent/hours segmented toggle in the
  resource-planning panel header (alongside the existing month/week granularity
  toggle) switches all resources between percent and hours mode in one click.
  Entered values are converted between units per-period using working hours
  (`convertUtilization` in `resource-capacity.ts`).

### Changed

- **Per-resource `onSetUtilizationMode` chain removed.** The never-used
  per-resource mode handler (prop-drilled from ResourcesPanel through the
  planning grid down to individual rows) has been deleted; the global header
  toggle supersedes it.

## [0.14.0] "Atwood" — 2026-05-27

Editable budget buckets: a draggable edit-bucket modal with a role picker,
wired to "Add bucket" and a new per-card Edit button.

### Added

- **Edit-bucket modal (`BudgetBucketModal`).** Draggable modal for editing a
  bucket's name, PO number, type (T&M / Fixed), currency, fixed-price amount,
  start/end dates, spillover successor, and manual FX-rate override — with
  full field validation.
- **Role picker inside the modal.** Add and remove role allocation lines; assign
  resources (capacity) per role directly within the editor.
- **Edit button on bucket cards.** Each existing bucket card now exposes an
  Edit button that opens `BudgetBucketModal` pre-populated for that bucket.
- **"Add bucket" opens the editor.** Creating a new bucket immediately opens
  `BudgetBucketModal` on the fresh shell instead of leaving an uneditable
  placeholder. Per-period hours are still edited in the panel grid.
- **Gantt task-name → open editor.** Clicking a task's name label in the
  Gantt chart opens the task editor modal for that task, consistent with
  the task-list row hover behaviour.

## [0.13.1] — 2026-05-27

Effort progress bar and task-form/UI polish within the Bradbury milestone.

### Added

- **Effort progress bar.** `EffortProgressBar` (`effort-progress-bar.tsx`) renders
  in the task editor (and wherever effort fields are visible). The bar fills
  left→right proportionally to time-spent vs original estimate; turns red and
  displays the percentage when time spent exceeds the estimate; shows greyed
  when no estimate is set. Ratio derived from the new `effortProgress` helper
  in `duration.ts`.

### Changed

- **Task form reflow.** Group field now sits beside the Last update date field.
  Original estimate and Time spent share a single row; the effort progress bar
  spans the full width beneath them.
- **Task list hover.** The row highlight-hover now applies to the ID cell and
  Task-name cell; the assignee column shows as plain text (no hover highlight).
- **Budget UI.** "Add bucket" button style now matches the "Add task" button.
  "Close" and "Remove" bucket buttons use the same highlight-hover style as
  resource-assignee controls.

## [0.13.0] "Chakraborty" — 2026-05-27

UI polish batch: draggable modals with in-modal voice, task effort tracking,
removable/reorderable budget buckets, resource-planning fixes, sortable roles
columns, and a suite of small UX improvements across the app.

### Added

- **Draggable modal windows.** A shared `ModalHeader` component (`modal-header.tsx`)
  provides a drag handle on every modal. Drag logic lives in `use-draggable.ts`.
- **In-modal voice commands.** `VoiceCommandContext` (`voice-command-context.tsx`)
  makes the voice dispatcher available inside modals, so every modal now
  supports the same voice commands as the main view.
- **Task effort fields.** Optional "Original estimate" and "Time spent" fields
  on the task form, using `w/d/h/m` notation (Jira basis: 1w = 5d, 1d = 8h).
  New `duration.ts` helper parses and formats duration strings and round-trips
  with Jira minute values. "Est." and "Spent" columns in the tasks table are
  hideable and sortable.
- **Budget bucket removal.** Each bucket can now be deleted; any CCI/win-loss
  calculations based on a removed bucket reset to 0.
- **Budget bucket reorder.** Buckets support drag-to-reorder; the chosen order
  is persisted via a new `order` field on `BudgetBucket`.

### Changed

- **Tab order.** Budget now sits between Resources and Activity.
- **Assignee hover styling** unified across Directory, Workload, and Task views.
- **Resource planning — week view from month entry.** The "weeks" view now
  derives week capacity from the month-level entry (read-only when granularity
  is set to month), fixing the previously empty weeks display.
- **Resource planning — tooltips.** Explanatory tooltips added to rollup totals
  and the utilization input.
- **Roles & rates.** Discipline, Grade, Internal, and External columns are now
  sortable. A visual divider separates the rate card from the add-combo row.
  Discipline and Grade selects show a "—" placeholder. Manage-roles and Report
  buttons gained leading icons.
- **ECB "refresh rates" button** restyled to match the Jira-sync button, with a
  spinner while the fetch is in progress.

## [0.12.0] "Huxley" — 2026-05-26

Adds a project budget planner: named PO-line budget buckets (T&M or fixed-price)
that span roles, draw planned hours from the resource engine, track entered
actuals, and report a three-value CCI plus win/loss — with multi-currency
display backed by ECB rates and remaining-budget spillover on close.

### Added

- **Budget tab + planner.** Create budget buckets (name, PO number, type
  T&M/fixed-price, currency EUR/USD/GBP, start/end dates, successor). Each
  bucket holds per-role allocations (role + feeding resources + per-period
  budget/actual hours). `budget-panel.tsx`.
- **CCI panel (×3).** Contribution margin, cost performance, and consumption —
  each as amount + percent, at bucket and project level. Win/loss in hours and
  currency. Pure engine in `budget-report.ts`.
- **Planned-from-resources, actuals entered.** Planned hours derive from the
  existing resource capacity/utilization engine for the resources listed on each
  allocation; actuals are entered per bucket/role/period.
- **Spillover.** Closing a bucket rolls its remaining budget (hours + amount)
  into a named successor (computed, reversible on reopen).
- **Multi-currency via ECB.** New `/api/ecb` route fetches ECB daily reference
  rates (cached in the workspace); per-bucket manual rate override wins while
  present, else the cached rate, else EUR. `fx.ts`, `ecb.ts`, `use-fx-rates.ts`.
- **Bucket end-date reminders** via the existing reminder lead-time, surfaced as
  a toast (`getBucketReminders`).

### Changed

- **Workspace schema v6.** Additive `budgets` + `fxRates`, with an idempotent
  v5→v6 migration; full round-trip across IndexedDB, JSON, CSV, and Markdown,
  and inclusion in manual CSV/MD exports. `budgets`/`fxRates` are optional on
  the `Workspace` type for backward compatibility.

## [0.11.0] "Orwell" — 2026-05-26

Pop-out windows become read-only mirrors (closing a data-loss path), every
search/filter control gets a proper tooltip, and Jira gains token-expiry
reminders with clearer sync messages.

### Added

- **Jira token-expiry reminders.** Record your API token's expiry date in
  Settings → Jira ("Token expires on"). A banner warns when it is within your
  reminder lead time and once it has expired (`getJiraTokenAlert` in
  `jira-token-status.ts`, reusing the snooze/banner infrastructure;
  `ReminderKind` gains `"jiraToken"`). A 401/403 from a sync or Test-connection
  also raises the banner until a successful sync/test clears it.
- **Descriptive control tooltips.** Every search, filter, and sort control —
  and every field of the RAID edit modal — now has its own descriptive tooltip
  across Gantt, RAID, Resources, Activity, and Tasks (~40 new EN + DE strings).
  `SegmentedControl` gained an optional `title` passthrough.
- **Read-only mirror banner** in pop-out windows, plus `makeEditGuard`
  (`read-only-guard.ts`) and `ReadOnlyMirrorBanner` (`read-only-mirror-banner.tsx`).

### Changed

- **Pop-out windows are read-only mirrors.** They receive live state over
  `BroadcastChannel` but never broadcast and never persist. `useBroadcastSync`
  gained a `canSend` flag (the receive listener always registers; only the send
  effect is gated), and `use-storage-backend.ts` passes `canSend={!isPopout}` to
  all nine calls. Edit affordances are locked in pop-outs: commit handlers no-op
  with a toast, the chat dispatcher refuses mutating tools, and the Gantt "Add
  Task" button is hidden.
- **Clearer Jira sync messages.** `classifyJiraError` maps failures to
  actionable info messages — a recorded-past expiry blocks the sync ("paused"),
  401/403 → "token rejected", network/unreachable → "couldn't reach Jira" —
  while other HTTP errors keep the generic message. `JiraApiError` is now
  exported.
- **Tasks column headers** match the Resources directory header hover and gain a
  "Sort by …" tooltip (`SortableTh` gained a `lang` prop).
- **README** version badge → 0.11.0.

### Fixed

- **Data loss when closing a pop-out.** A pop-out's load no longer broadcasts its
  state to the main window (which then persisted it); combined with `writeHandle`
  now aborting the swap-temp on a blocked `write`/`close`, a Chrome
  security-policy-blocked write can no longer delete the local workspace file.
- **Leaking resize tooltip.** The "drag the bottom-right corner to resize this
  workspace pane" hint no longer appears on the Gantt/RAID/Resources/Activity
  search & filter controls (or the RAID modal fields): it was a `title` on the
  wrapping `<section>`, which HTML shows on any title-less descendant. Replaced
  with an inert corner glyph.

## [0.10.0] "Nabokov" — 2026-05-25

Everything built on top of the Resource Utilization release: a Resource
Address Book, a unified working-day-shifted reminder lead, and persisted
reminder snooze — plus two data-integrity fixes and a project-wide lint pass.

### Added

- **Resource Address Book.** `Resource` splits the single `name` into
  `firstName` / `lastName` and gains contact fields: title, business phone,
  location, department, email, company, birthday (month-day only), and
  free-text notes (`splitName` / `resourceDisplayName` in
  `resource-foundation.ts`).
- **Four-tab Resources pane** — Directory | Workload | Calendar | Planning.
  The new **Directory** tab (`resource-directory.tsx`) is an address-book
  table (one row per resource); clicking a name opens the resource edit modal
  (`resource-edit-modal.tsx`) with all address-book fields, and "+ Add
  resource" creates a new entry. The **Workload** tab is rekeyed to managed
  resources with a separate "Unlinked" group for assignees that have no
  resource (`resource-workload-rows.ts`, `buildResourceWorkload`).
- **Address-book pop-out window** — an "Open address book" button launches the
  Directory in its own window (`?popout=address-book`), live-synced via the
  existing `BroadcastChannel` plumbing.
- **Birthday reminders** — `getUpcomingBirthdays` (year-wrap aware) drives a
  banner plus a once-per-load toast.
- **Create a contact from the task form** — a "+" beside the Assignee opens the
  address-book add-entry modal seeded with the typed name/email; saving creates
  the resource and fills the task's assignee.
- **Persisted reminder snooze** — both reminder banners (due-date + birthday)
  gain a Snooze control (In 1 hour / In 1 day), stored per-kind in
  `localStorage` (`reminder-snooze.ts`, `useReminderSnooze`) and re-shown
  automatically when it elapses. While snoozed, the banner is hidden and the
  load toast is suppressed.

### Changed

- **Unified reminder lead with working-day shift.** A single "days ahead"
  control (`reminderLeadDays`) replaces the separate birthday lead-days and
  due-date work-day threshold. A reminder whose trigger would fall on a
  weekend, holiday, or absence day is shifted earlier onto the prior working
  day so it fires during the work week (`shiftToWorkingDay` / `absenceDayMap`
  in `due-dates.ts`; settings migrated in `use-settings.ts`).
- **Shared `localeFor` / `shortDateRange`** extracted into `date-format.ts`.
- **README** version badge → 0.10.0; Resources / Notifications feature rows
  updated.

### Fixed

- **Pop-out data loss** — a pop-out window broadcast its initial (empty) state
  on mount, which the main window then persisted, truncating the synced file.
  Windows no longer broadcast their first value (`broadcast-sync.ts`).
- **Soft-archive round-trip** — `active="false"` on a serialized resource is
  now honored on load instead of coercing back to `true`.
- **File-picker stickiness** — each local format (JSON / CSV / Markdown)
  carries its own picker `id`, so switching formats no longer reopens the
  previous format's picker.
- **Workload tab double render** — empty-state and empty-table no longer both
  render.
- **Toast freshness** — the once-per-load due/birthday alert reads the holiday
  set + absences via refs so the toast matches the (reactive) banner.

### Quality

- **ESLint: 75 → 0 problems, no config weakened.**
  `react-hooks/set-state-in-effect` prop-sync effects rewritten with the
  set-during-render previous-value pattern; genuine SSR-hydration effects kept
  with documented disables; render-time `useRef` writes moved into effects
  (`filters-context.tsx`, `task-manager.tsx`); test mocks typed properly and
  hook-calling test helpers renamed `probe → useProbe`; unused vars + stale
  `eslint-disable` directives removed; Gantt bar resize handles
  `role="slider"` → `role="button"`.

### Tests

- New test files for birthdays (`birthdays.test.ts`), the address-book workload
  rekey (`resource-workload-rows.test.ts`), the `date-format` helpers, and
  reminder snooze (`reminder-snooze.test.ts`, `use-reminder-snooze.test.tsx`).
  Full suite green: 389 tests across 54 files.

## [0.9.0] "Mann" — 2026-05-24

Resource Utilization feature — turns the Resources tab from a derived
read-only view into a first-class capacity & cost planner. Built spec-first
across five phases (foundation → roles & rates → capacity engine →
cost layer → report pop-out) plus a polish round.

### Added

- **First-class `Resource` entities** with two-dimensional `Role`
  (discipline × grade) carrying internal/external hourly rates. Seeded
  presets — disciplines: Developer / Business Analyst / Consultant /
  Project Manager; grades: Junior / Associate / Consultant / Senior /
  Lead / Principal. Both lists are editable (add custom, rename) and
  `Role` combos are created on demand when a resource is assigned.
- **Roles & rates manager modal** (`roles-modal.tsx`) — discipline × grade
  rate card with editable internal/external rates and on-demand role
  creation; opened from the Resources tab header.
- **Per-resource role assignment** in the Resources roster (controlled
  discipline + grade selects per resource).
- **Editable per-period Planning grid** (third view in the Resources tab):
  - Per-resource utilization input per period (week or month).
  - Percent mode (0–100) or hours mode (per resource).
  - Per-row capacity totals (days).
  - Per-cell absence override (auto-derived hours as placeholder; clearing
    reverts to auto).
  - Planning-window date controls (From / To) and week/month granularity
    switch.
- **Capacity engine** (`resource-capacity.ts`, pure) — period generation
  (calendar months + ISO weeks Mon–Sun), workdays minus weekends and
  holidays, absence accounting (auto from the `Absence` entity or manual
  override), and the capacity formula:
  - percent mode: `(util / 100) × max(0, possibleHours − absenceHours)`
  - hours mode: `max(0, util − absenceHours)`
- **Cost layer** (`resource-cost.ts`, pure) — `internalCost = hours × rate`,
  `externalCost = hours × rate`, `margin = external − internal`. Internal /
  external / margin columns + footer totals in the Planning grid;
  formatted via `Intl.NumberFormat(locale, { currency })` from
  `plan.currency`.
- **Read-only week ↔ month rollup table** in the Planning view — toggles
  the non-canonical granularity as a read-only re-bucketing, leaving the
  canonical editable grid untouched.
- **Resources report pop-out** (`resources-report.tsx`) — read-only report
  launched via a "Report" button in the Resources header. Summary tiles
  (total capacity, internal cost, external cost, margin), per-period
  table, per-discipline / per-grade / per-role-combo breakdowns, and a
  per-resource table (role, avg utilization, capacity, costs).
  Unassigned-role resources are flagged and excluded from the breakdowns
  (still counted in capacity totals). Opens as a separate window via
  `?popout=resource-report`; live cross-window data sync via the existing
  `BroadcastChannel` plumbing.
- **`workdayHours` setting** (default `8`) under Settings → Resources.

### Changed

- **Storage schema → v5.** `Workspace` now also carries `resources`,
  `roles`, `disciplines`, `grades`, and a `plan` singleton
  (`ResourcePlan { startDate, endDate, granularity, currency }`). Four
  new IndexedDB stores (`resources`, `roles`, `disciplines`, `grades`)
  plus a `resource-plan` entry in the existing `kv` store. CSV /
  Markdown / JSON file backends gain matching sections; the dynamic
  `utilization` / `absenceOverride` maps serialize as a single encoded
  cell via the new period-map codec.
- **Additive `resourceId?` on `Task` and `Absence`** — the free-text
  `assignee` is preserved as the display value, the Jira-sync field, the
  search/filter key, and a fallback join. `resourceId` is authoritative
  when present (Approach A — non-destructive).
- **Idempotent v5 migration** (`migrateWorkspaceV5`) — seeds preset
  disciplines/grades and a default plan, and on first load backfills one
  `Resource` per distinct case-folded `assignee` across tasks + absences,
  stamping `resourceId` onto those records. Re-running over a populated
  workspace is a no-op (reference equality).
- **`Resource Planner` Features row in the README** updated to reflect
  the new roles, planning grid, capacity/cost, rollup, and report.
- **Storage Backends row** updated to schema v5 + new stores.
- **`src/app/version.ts`** — `APP_VERSION` `"0.9.0"`, `APP_BUILD_DATE`
  `2026-05-24`, prepended highlight comment.
- **CODEMAPS** (`architecture.md`, `frontend.md`, `data.md`) refreshed for
  the new entities, schema v5 layout, new modules, and the
  resource-report popout target. `backend.md` / `dependencies.md`
  freshness-only (no API routes or runtime/dev deps added).

### Fixed

- Two long-standing pre-existing `tsc` errors in test fixtures
  (`settings-menu.test.tsx`: self-referential `makeProps` type;
  `use-due-alerts.test.ts`: stale `StorageConfig` shape). Project now
  type-checks fully clean (`npx tsc --noEmit` → 0 errors).

### Tests

- **`resource-capacity.test.ts`** — 13 tests including the Excel golden
  fixture from `docs/patterns/Book1.xlsx`: Andre Weiß, Feb 2026 (20
  workdays), 95 % utilization, 5.5-day absence override (44 h) →
  `110.2 h` / `13.775 days` — matches the spreadsheet's `D4 = 13.775`.
- **`resource-cost.test.ts`** — 5 tests (percent/hours costs, unassigned,
  currency formatter incl. invalid-code fallback).
- **`resource-foundation.test.ts`** — 7 tests (preset seeding, default
  plan window, assignee backfill, `findRoleByCombo`, `roleLabel`,
  `nextId`).
- **`resource-report.test.ts`** — 2 tests (totals + breakdowns for an
  assigned resource; unassigned excluded from breakdowns but counted in
  totals + per-resource).
- **`storage-serialization.test.ts`** — 4 tests (v5 migration idempotency
  + assignee backfill; CSV and Markdown round-trip preserve all new
  entities including encoded period maps).
- **`sanitize.test.ts`** — extended for period-map codec, `sanitizeResource`
  (object + encoded-string map forms, percent / hours clamping), `Role`,
  `Discipline`, `Grade`, and `sanitizePlan`.
- **`resources-panel.test.tsx`** — 10 tests covering the planning view's
  edit flow, "Manage roles" + "Report" buttons, per-resource role
  assignment, planning-window control, absence-override editing, and the
  read-only rollup toggle.
- **`roles-modal.test.tsx`** — 3 tests for the rate card.
- **`resources-report.test.tsx`** — render test for tiles, breakdowns,
  and the per-resource table.
- **`use-resource-planner.test.tsx`** — extended to 32 tests (added: role
  CRUD + on-demand creation, discipline/grade add/rename, utilization
  set, mode switch, absence override set/clear, plan window/granularity
  setters).

Full suite: 296 tests across 43 files, all green.

## [0.8.4] "Lorca" — 2026-05-22

### Refactored
- Extract `AppModals` from `task-manager.tsx`: renders `DueBanner`, `TaskFormModal`, `DueDatesModal`, `JiraConflictsModal`, `AbsenceEditModal`, `ShiftEditModal`, `<footer>`, and toast
- `TasksSection` builds `rowContextValue` internally: calls `useSettings()` + `useHolidaySet()`; receives 8 row-handler callbacks + `jiraSiteUrl` as explicit props instead of a single opaque `RowContextValue` prop
- `task-manager.tsx`: −~140 lines

## [0.8.3] "Kafka" — 2026-05-22

### Refactored
- Extract `WorkspaceTabContext` (`TopTab` type + `WorkspaceTabProvider` + `useWorkspaceTab` hook) from `task-manager.tsx`
- Extract `AppHeader` component (app `<header>` block, ~90 lines) from `task-manager.tsx`
- Extract `WorkspaceSection` component (workspace `<section>` block, ~250 lines) from `task-manager.tsx`
- `useTaskRowHandlers` now reads `setActiveTab` from `WorkspaceTabContext` instead of receiving it as a prop
- `task-manager.tsx`: −377 lines (1,038 → 661)

## [0.8.2] "Joyce" — 2026-05-21

Extract `TabButton`, `Th`, `SortableTh`, `ResetSizeIcon`, `ResetColWidthsIcon`,
`EraserIcon` to `task-manager-ui.tsx` and the entire tasks `<section>` JSX to
`tasks-section.tsx`. `TasksSection` reads `useFilters()`, `useWorkspace()`, and
`useTaskForm()` from providers internally; receives 31 explicit props for state
that originates outside those contexts (column manager, resizable table, row
state, Jira, task actions, bulk operations). 3 smoke tests. `task-manager.tsx`
−520 lines; now ~1,049 lines. Slice 14 of the decomposition.

## [0.8.1] "Ibsen" — 2026-05-21

### Refactored
- Extracted `useTaskSubmit`: error state, `handleSubmit` (validation + create/update + Jira push), `handleCancelEdit`, `openEditModal`
- Extracted `useGanttHandlers`: `handleGanttBarUpdate` (drag-edit with start ≤ due clamping)
- Circular dep resolved via `onPushToJiraRef` forwarding-ref pattern (mirrors `handleCancelEditRef` in slice 12)
- Dropped dead sanitize imports and `upsertContact` from `task-manager.tsx`
- `task-manager.tsx` −165 lines; 8 new unit tests

## [0.8.0] "Hemingway" — 2026-05-21

### Refactored
- Extracted `useHolidaySet`: async holiday load with cancellation flag
- Extracted `useTaskRowHandlers`: 9 row callbacks + `expandedNotes`/`pushingIds` state
- Eliminated `handleEdit` duplicate; `useBulkOperations` consumes `onEdit` from hook
- Removed dead `settingsRef`/`todayRef` (leftover from Slice 11)
- Exported `TopTab` from `task-manager.tsx` for hook type sharing
- `task-manager.tsx` −120 lines; 9 new unit tests

## [0.7.9] "García" — 2026-05-21

### Refactored
- Extracted `useToast` hook: toast state, `showToast` factory, auto-dismiss timer
- Extracted `useDueAlerts` hook: banner/modal state, session-once due-date alert effect
- `task-manager.tsx` net −48 lines

## [0.7.8] "Faulkner" — 2026-05-21

### Refactored
- Extracted `useColumnManager` hook (~110 lines): column widths, hidden columns, column-config dropdown, resize-drag interaction; localStorage load/persist (debounced 250 ms for widths)
- Extracted `useContacts` hook (~45 lines): contacts address-book lifecycle, seed-from-tasks on first load, localStorage load/persist
- Extracted `useWorkspaceCollapsed` hook (~25 lines): workspace-panel collapsed boolean, localStorage load/persist
- `task-manager.tsx` ~−175 lines; now ~2,010 lines

### Tests
- `use-column-manager.test.ts`: 7 tests — initial state, localStorage hydration, resetColWidths, debounced persistence
- `use-contacts.test.ts`: 4 tests — initial state, hydration gate, localStorage load, handleRemoveContact
- `use-workspace-collapsed.test.ts`: 4 tests — initial state, localStorage load, persist true/false

## [0.7.7] "Elias" — 2026-05-20

### Refactored
- Extracted `useSettings` hook (~100 lines): settings state, localStorage load/persist, `hydrated` + `i18nReady` gates, i18n loading
- Extracted `useActivityLog` hook (~50 lines): activity log state, localStorage load/persist, `logActivity`, `handleClearActivityLog`
- `task-manager.tsx` ~−150 lines; now ~2,145 lines

### Tests
- `use-settings.test.ts`: 6 tests — initial state, hydration gates, localStorage load/persist
- `use-activity-log.test.ts`: 6 tests — state-init, logActivity append, handleClearActivityLog confirm variants

## [0.7.6] "Duras" — 2026-05-20

### Refactored
- Extracted `useResourcePlanner` hook (~350 lines): RAID CRUD, absence CRUD (with modal state), shift CRUD (with modal state), `handleCreateMitigationTaskFromRaid`
- Extracted `useBulkOperations` hook (~270 lines): `selectedIds` state, bulk edit, `handleCommand` (voice dispatcher), `handleClearAll`, `handleBulkSendInquiry`
- `task-manager.tsx` −518 net lines; now ~2,295 lines

### Tests
- `use-resource-planner.test.tsx`: 13 tests — modal state, RAID/absence/shift CRUD, auto-issue on Risk→Realized, mitigation-task creation
- `use-bulk-operations.test.tsx`: 13 tests — selection toggle, bulk edit validation, clearAll confirm, handleCommand dispatch, bulk inquiry mailto

## [0.7.5] "Calvino" — 2026-05-20

Internal refactor. Slice 7 of the task-manager.tsx decomposition extracts
the storage backend logic into a dedicated useStorageBackend hook, and
widens WorkspaceContext (Phase A) to own raid, absences, and shifts state.
Net: task-manager.tsx −164 lines.

### Refactored

- **useStorageBackend hook** (`src/app/use-storage-backend.ts`): ~167 lines
  moved from task-manager.tsx. Owns all storage, broadcast-sync, and
  file-handler logic.
- **WorkspaceContext** widened (Phase A) to own `raid`, `absences`, and
  `shifts` state so downstream consumers can read these without prop-drilling.
- **task-manager.tsx** −164 net lines; all storage, broadcast-sync, and
  file-handler logic now lives in the hook.

### Tests

- `use-storage-backend.test.tsx`: 14 tests covering state-init, load effect,
  save effect, and file handlers.
- `workspace-context.test.tsx`: assertions for new raid/absences/shifts
  defaults.
  Suite total: 110+ tests.

## [0.7.4] "Bradbury" -- 2026-05-20

Internal refactor. Slice 6 of the task-manager.tsx decomposition extracts
the Jira sync logic into a dedicated useJiraSync hook, reducing
task-manager.tsx by ~315 lines.

### Changed (internal)

- **useJiraSync hook** (src/app/use-jira-sync.ts): owns jiraSyncing +
  jiraConflicts state, handleJiraSync, and handleResolveConflicts. Reactive
  values (tasks, settings, lang, today) routed through refs so useCallback
  deps stay [showToast, logActivity] only.
- **loadJiraApi** lazy-load cache moved from task-manager.tsx to
  use-jira-sync.ts and re-exported for onPushToJira.
- **task-manager.tsx** calls useJiraSync({ settings, today, lang, showToast,
  logActivity }) and destructures the five return values.
  Net: -303 lines (3289 -> 2986).

### Tests

- 12 new unit tests in src/app/use-jira-sync.test.tsx covering state-init,
  no-credentials guard, jiraSyncing flip, pull, push, conflict detection,
  create-issue, error toast, and conflict resolution paths.
  Suite total: 96 tests across 13 files.

## [0.7.3] "Adams" — 2026-05-20

Internal refactor + a visible performance win. Slice 5 of the
`task-manager.tsx` decomposition extracts the Claude chat-tool dispatcher
into its own custom hook with a stable identity, which lets us memoize
`ChatPanel`. The chat panel no longer re-renders on every task-form
keystroke.

### Changed (internal — single user-visible side effect)

- **`useChatDispatcher` hook** (`src/app/use-chat-dispatcher.ts`): consumes
  `useWorkspace` / `useTaskForm` / `useFilters` directly. Four internal
  refs (`tasksRef`, `settingsRef`, `todayRef`, `editingIdRef`) absorb every
  reactive value the dispatcher reads, so the `useMemo<ToolDispatcher>`
  has empty deps and its identity never changes after first render. The
  dispatcher synchronously updates `tasksRef.current` before calling
  `setTasks` so back-to-back chat tool calls in one turn see each other's
  writes.
- **`task-manager.tsx`** now calls `useChatDispatcher({ settings, today,
  setSelectedIds, setSettings })` instead of inlining ~240 lines of refs,
  helpers, and the dispatcher `useMemo`. Net: −228 lines (3517 → 3289).
- **`ChatPanel` wrapped in `React.memo`** (`src/app/chat-panel.tsx`).
  Combined with a `useCallback` for `onAcceptConsent` and the now-stable
  dispatcher, all four `ChatPanel` props are reference-stable for any
  parent re-render that doesn't change `lang` or `settings.ai` — so the
  Chat tab skips re-renders during, e.g., task-form input. **This is the
  visible performance win.**

### Added

- **`src/app/test-providers.tsx`** — small test helper composing
  `FiltersProvider` → `WorkspaceProvider` → `TaskFormProvider`, with a
  one-shot `Seeder` child for initial tasks. Used by the new hook tests.
- **15 unit tests for `useChatDispatcher`** covering each of the 10
  dispatcher methods plus two identity-stability tests that pin the
  empty-deps invariant the slice is designed around. Test count: 69 → 84.

### Moved (small refactor opportunities exposed by extraction)

- `isValidEmail` moved from a private function in `task-manager.tsx` to
  an exported member of `src/app/sanitize.ts`. Behaviour identical at all
  10 existing call sites.
- `greetingName` moved from a private function in `task-manager.tsx` to
  an exported member of `src/app/contacts.ts` (also pulled in
  `isValidEmail` from `./sanitize`). Behaviour identical at all 3
  existing call sites.

### Fixed

- The "ChatPanel memoization (gated on dispatcher useMemo deps audit)"
  open item in `.reports/codemap-diff.txt` is now closed. The dispatcher's
  `editingId` dep — the last reactive value preventing identity
  stability — is routed through `editingIdRef.current`.

## [0.7.2] "Banks" — 2026-05-19

Activity-log confirm dialog, three Rules-of-Hooks / hydration bug fixes,
and a large internal refactor that cut `task-manager.tsx` by ~700 lines
without changing any user-visible behaviour.

### Added

- **Activity log — confirm before clear**: "Clear log" now shows a native
  `window.confirm` dialog with the entry count before wiping. Consistent
  with the existing confirm-before-delete pattern on "Delete all tasks"
  (`handleClearAll`) and single-task delete (`handleDelete`). Help text
  updated in EN and DE.
- **Next.js 16 error boundaries** (`src/app/error.tsx`,
  `src/app/global-error.tsx`): React 19 render-error boundaries.

### Fixed

- **Rules of Hooks — `TaskManagerInner`**: `rowContextValue useMemo` was
  declared after the `!i18nReady` early return; moved before the gate so
  the hook count is stable across renders.
- **Rules of Hooks — `ReportsPanel`**: `groupHealth useMemo` was declared
  after the `stats.total === 0` early return; same fix.
- **Hydration mismatch on `<html>`**: added `suppressHydrationWarning` to
  `layout.tsx` to silence false mismatches when browser extensions (e.g.
  LanguageTool) inject attributes before React hydrates.

### Changed (internal — no user-visible behaviour change)

- **Slice 4 — modal extraction**: `TaskFormModal` (~491 lines) and
  `BulkEditModal` (~354 lines) extracted from `task-manager.tsx` into
  standalone files with component-level tests. Net −707 lines from the
  god-component.
- **Slices 1–3 — context extraction**: `FiltersProvider`,
  `WorkspaceProvider`, and `TaskFormProvider` pulled out of
  `task-manager.tsx` into dedicated context files, each with full test
  coverage.
- **Slice 2b — `TaskRow` extraction**: the per-row `<tr>` and its
  sub-components (`TaskActions`, `NotesCell`, `DependencyChips`,
  `RaidBadge`) extracted into `src/app/task-row.tsx` with `React.memo`
  isolation.
- **Shared `<Modal>` shell** extracted from duplicated modal JSX into
  `src/app/modal.tsx`.
- **`useDebounce` hook** extracted into `src/app/use-debounce.ts`.

## [0.7.1] "Kennedy" — 2026-05-17

Developer test scaffolding. Dev-only change — no user-visible behavior
difference vs 0.7.0.

### Added

- **Vitest** unit/component test runner. Config: `vitest.config.ts` (jsdom env, `@` path alias, `@vitejs/plugin-react`); setup: `vitest.setup.ts` (registers `@testing-library/jest-dom` matchers, RTL cleanup). Tests live alongside their sources as `src/**/*.test.{ts,tsx}`. v8 coverage threshold at 80% for lines / functions / branches / statements.
- **Sample unit tests**: `src/app/sanitize.test.ts` (14 cases), `src/app/due-dates.test.ts` (6 cases), `src/app/segmented-control.test.tsx` (3 cases).
- **Playwright** E2E runner. Config: `playwright.config.ts` (Chromium-only by default; Firefox / WebKit commented in). Auto-starts `npm run dev` on port 3000; reuses an existing local dev server. Traces, screenshots, and video retained on failure. Tests live in `e2e/**/*.spec.ts`.
- **Sample E2E test**: `e2e/smoke.spec.ts` — root page loads, title matches, `<main>` visible.
- **Scripts**: `npm run test`, `test:run`, `test:coverage`, `e2e`, `e2e:ui`, `e2e:install`.
- **`.gitignore`**: `/test-results`, `/playwright-report`, `/playwright/.cache`, `/blob-report`.
- **8 new devDependencies**: `vitest`, `@vitest/coverage-v8`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`. No runtime deps added.

### Changed

- `README.md` and `CONTRIBUTING.md` scripts tables extended with the six new commands.
- `CONTRIBUTING.md` "Testing" section rewritten from "there is currently no test suite" to describe the new Vitest + Playwright setup.
- `src/app/version.ts` comment block prepended with a 0.7.1 entry; `APP_BUILD_DATE` unchanged (already today).

### Not changed (intentional)

- In-app `HelpMenu` and `APP_HIGHLIGHT_KEYS`. Test infrastructure is developer-facing; end-user help and version popover stay focused on user features.

## [0.7.0] "Heinlein" — 2026-05-17

Resource Planner + Activity Log release. Adds per-assignee absences and
shift patterns, a chronological CRUD audit log, a persisted contacts
address book, and a per-request CSP nonce middleware. Also lands
SharePoint storage backend stubs (UI present, MSAL not yet wired).

### Added

- **Resource planner** (Phases 1–4): per-assignee absences (vacation / sick / training / other), weekly shift patterns, and a 30-day calendar view. New `Absence` and `Shift` types in `src/app/types.ts`; new IndexedDB stores `absences` (v3) and `shifts` (v4).
- **Activity log**: chronological CRUD record for tasks, RAID, absences, and shifts. 21 `ActivityKind` values; capped at 500 entries; persisted to `localStorage` key `lop-app:activity-log` and explicitly excluded from any file export.
- **Contacts address book**: persisted to `localStorage` key `lop-app:contacts`; capped at 500 entries; survives task deletion and Jira sync churn.
- **Per-request Content-Security-Policy nonce** via Next.js 16 middleware (`src/proxy.ts`). `script-src` and `style-src-elem` are nonce-strict in production; `style-src-attr 'unsafe-inline'` is retained for React inline `style={{...}}` props. `connect-src` whitelists `https://api.anthropic.com`.
- **SharePoint storage backend stubs** (`sp-json`, `sp-csv`). Surfaced as "Coming soon" in Settings; factory returns a stub that throws `StorageNotImplementedError("sharepoint-coming-soon")`. No MSAL/Graph SDK pulled in yet.

### Changed

- ADF (Atlassian Document Format) ↔ plain-text conversion extracted from the Jira proxy helpers into `src/app/adf.ts` so the client-side import/export paths can share it without dragging server-only code into the browser bundle.
- Hand-rolled STORE-method ZIP writer extracted from `export-ooxml.ts` into `src/app/zip.ts`.
- Version metadata (`APP_VERSION`, `APP_BUILD_DATE`, `APP_HIGHLIGHT_KEYS`) extracted from `version-menu.tsx` into a dedicated `src/app/version.ts`.
- `src/app/page.tsx` now `await connection()` so the CSP nonce attached at SSR matches the runtime middleware header.
- `next.config.ts` now only emits the static security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`); the CSP moved out to `src/proxy.ts` because per-request nonces aren't supported in static `headers()`.
- All six workspace panels (Chat, Reports, Gantt, RAID, Resources, Activity) now load via `next/dynamic({ ssr: false })`; modals (`JiraConflictsModal`, `AbsenceEditModal`, `ShiftEditModal`) also dynamic-imported.

## [0.6.0] "Asimov" — 2026-05-15

May 2026 performance refactor. (Quoted from `src/app/version.ts`:
"0.6.0 captures the May 2026 performance refactor".)

### Changed

- **Lazy-loaded heavy modules**: OOXML export, German i18n dictionary, `date-holidays` (+ moment / moment-tz).
- **IndexedDB record-level storage** for tasks and RAID — saves diff per record against an in-memory baseline using reference equality; only changed records are written. One-time migration from legacy `localStorage` keys (`lop-app:tasks`, `lop-app:raid`).
- **Debounced search** (150 ms) with a precomputed lowercase task index; **column-width writes debounced 250 ms**.
- **Memoized RAID panel** (`React.memo` + stable `useCallback` handlers).
- **Conditional mount of Gantt and Reports tabs** instead of always-mounted.

## [0.5.0] "Clarke"

Prior feature-accretion milestone. (Quoted from `src/app/version.ts`:
"0.5.0 was the prior feature-accretion milestone".)

### Added

- Claude chat panel with tool calls for task CRUD.
- Voice commands via Web Speech API (English + German).
- Due-date notifications: banner, toast, and popup alerts.
- Reports tab.
- Labels and groups on tasks; bulk edit.
- Bidirectional Jira sync (pull + push) with conflict resolution.
- ADF (Atlassian Document Format) ↔ notes round-tripping.
- Resizable + collapsible workspace, resizable tasks table, header "+" task modal.

[0.10.0]: # (no tag)
[0.9.0]: # (no tag)
[0.8.4]: # (no tag)
[0.8.3]: # (no tag)
[0.8.2]: # (no tag)
[0.8.1]: # (no tag)
[0.8.0]: # (no tag)
[0.7.9]: # (no tag)
[0.7.8]: # (no tag)
[0.7.7]: # (no tag)
[0.7.6]: # (no tag)
[0.7.5]: # (no tag)
[0.7.4]: # (no tag)
[0.7.3]: # (no tag)
[0.7.2]: # (no tag)
[0.7.1]: # (no tag)
[0.7.0]: # (no tag)
[0.6.0]: # (no tag)
[0.5.0]: # (no tag)
[Unreleased]: # (no tag)
