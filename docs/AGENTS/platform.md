<!-- Split out of AGENTS.md, which is the always-loaded file (CLAUDE.md is `@AGENTS.md`).
     THIS file is NOT auto-loaded — open it when you work on this subsystem.
     Same conventions: ★ = a non-obvious rule, ★★ = has already caused a bug,
     ★★★ = has caused the same bug more than once.
     `npm run docs:symbols:check` gates this file exactly as it gates AGENTS.md:
     it proves a backticked NAME is real, never that a CLAIM about it is true.
     Every claim here was true when written and some have outlived their code —
     grep before relying on one, and correct what you disprove in the same commit. -->

# Diagnostics · guards · dictation · AI master switch · the load hold

[← AGENTS.md](../../AGENTS.md) · [doc set](../../AGENTS.md#the-doc-set--what-lives-where)

### Diagnostics log · guard transparency · dictation

- **Diagnostic log (`diagnostics.ts`):** `logDiag(level, code, fields?)` → a capped (200) per-device ring
  `aipm-cockpit:diag-log` — OUT of workspace exports/Turso/recovery `CONFIG_KEYS`, swept by `clearAppConfig`'s
  `aipm-cockpit:*` sweep, NEVER holds secrets. ★★ Level-aware eviction (drops oldest `info` first so rare
  `warn`/`error` survive an info/error storm). ★★ Redaction (`diagnostics-redact.ts`) is TWO-layer: a
  secret-KEY denylist (key normalized before match) AND a secret-VALUE scrub (`sk-ant-*`/`Bearer`/JWT/
  `ATATT…`/`Basic <base64>`/`key=value`) — the EXPORTED bundle (`buildDiagnosticBundle`) must never carry a
  secret. Inspect via `window.__aipmDiag()`. Panel = Settings → Diagnostics (level/code filter + summary;
  ★ Copy/Download export the FULL ring, never the filtered view). `dataloss-forensics.ts` folds in under
  `dataloss.*` codes. ★ load() must THROW on a malformed/partial read, never mask it as an empty project
  (`relationalReadIsEmpty`); the save effect refuses a full-wipe / mass-deletion over a populated project
  unless `allowDestructiveSave()` armed (clear-all self-arms) — the data-loss defense. ★ Every removal
  route must arm it: `destructive-save-arming.test.ts` checks the AI tools, and
  `destructive-save-arming.ui.test.ts` checks every `.filter(` handed to a counted slice's setter (it
  finds them in the code, so a new one fails until armed or given a reason in `UNARMED_BY_DESIGN`; one inside an unnamed callback of a component or hook is refused outright and needs a named handler). A
  clear to `[]`, a splice, a list handed in through a committer and a setter handed on under another name are
  checked too; a removal in a shape the gate's header lists as not followed (an alias made by assignment, a
  setter handed to a function the scan cannot name, and the rest) is not checked by anything (§293), except
  the undo runner, whose arm `use-undo-stack.test.tsx` and `task-manager.undo-scope-wiring.test.tsx` pin.
  ★★★ **NO AUTOMATIC SAVE RUNS BEFORE A LOAD FOR THE CURRENT BACKEND HAS BEEN APPLIED (§586, §587).** Before it,
  render scope holds the EMPTY boot workspace — or, after a settings-driven rebuild (an applied Turso
  URL/token change, a SharePoint target change), the PREVIOUS target's — and that guard cannot see it: its
  baselines start at 0/0, or equal the previous project's counts. So a pre-load save was a Turso
  `DELETE FROM` every table, or a copy of one project over another. `savesAllowedFor` in
  `use-storage-backend.ts` is an identity like `loadedBackend`, opened where `loadedBackend` is stamped
  plus after an explicit "Pick storage file" write. It is checked by the save effect, by `doSave` — and
  since §589 that is THREE callers, not the two this line used to name: the debounce timer, flush-on-hide,
  and the cleanup flush a backend rebuild triggers (`shouldFlushOnCleanup`, `debounced-save.ts`). ★ All
  three reach it through the ONE `save` argument `scheduleDebouncedSave` takes, which is why the gate
  sits inside `doSave` and a new exit needs no gate of its own — enumerate them by reading that
  function, never by trusting a count here — and by the pre-switch `flushCurrent`; a storage-kind
  switch skips its conversion write while it is shut (nothing is copied; the new backend loads). A failed load, and an empty load REFUSED over populated
  scope, leave it shut for that backend and publish `loadPause`, which task-manager mounts on the
  STICKY `SavingPausedBanner` (a `load` cause whose action is "Reload project") — never a toast
  alone, which times out. A new path that writes the live workspace to the ACTIVE backend must check
  the gate too. ★ EXPLICIT writes are outside it: "Pick storage file" (§590), a conversion after a
  successful load, create and load-from-file.
- **Guard transparency (`guard-feedback.ts`):** `reportSilentFailure(showToast, lang, code, err, msgKey)`
  (error toast + `logDiag`) / `reportCapabilityGap(showToast, lang, code, guidanceKey)` (info toast +
  `logDiag`) — the pattern for surfacing a swallowed user-action failure or an off/unconfigured-feature
  no-op. Recovery pages (no ToastProvider) use `logDiag` + `setMessage` instead. ★ ADDITIVE — wire
  alongside the existing bail; never change control flow (except the recovery ignored-return fixes).
- **Dictation (push-to-talk):** `voice.ts` gained a NON-breaking `continuous?` flag + exported `getCtor`;
  `dictation-engine.ts` = the `DictationEngine` interface + pure `appendDictation`; `resolveDictationEngine(
  dictation, lang, aiConsented)` (`dictation-config.ts`) returns `null` when `dictationUnavailableReason` gives one (STT chosen and not switched off by the deployment, but no AI consent, or no service address or key in memory: the mic is disabled with the reason, never a fall-back to Web Speech), else picks `web-speech-engine` (free, browser) vs `stt-engine`
  (OpenAI-compatible; `MediaRecorder` → `/api/stt`). `usePushToTalk` (hold/tap 250ms threshold; exposes
  `press`/`release`) → `useDictationMic` (shared mic button + interim/transcribing preview + centralized
  mic-denied/stt/unsupported toasts) used by chat + the 5 edit-modal prose textareas + prose single-line
  inputs. ★★ `dictation-target.ts` = ONE active target (registered on field focus, cleared on blur/unmount,
  clear-ONLY-if-active); the global hold-to-talk hotkey (`use-dictation-hotkey.ts`, configurable
  `settings.dictation.hotkey`, default `F4`) remote-triggers the focused field's mic — captures the pressed
  target so a mid-hold focus change / window blur can't strand it. ★★ Web Speech fires `onFinal` MULTIPLE
  times per hold → a field's `onAppendFinal` MUST read the LATEST state (functional setter or a ref), else
  each segment overwrites the last (bit RAID/change/stakeholder). ★★ `useDictationMic`'s `target` useMemo must
  be identity-STABLE (route `press`/`release` through refs) or the unmount-cleanup effect nulls the live
  target every render (bit the hotkey).
- **`/api/stt` proxy (`api/stt/route.ts` + `_helpers.ts`):** browser → same-origin `/api/stt` (NO new CSP
  host); REUSES `proxy-ssrf` `isPrivateHost` + https-only on the USER-configured BYO base URL (no fixed
  apex allowlist — inherent BYO residual, documented), REFUSES upstream redirects (3xx→502, closes
  redirect-SSRF), 25MB cap applied while the upload is read (`readCappedBody`), declared or not, Bearer key only outbound, never logged.
  `settings.dictation` = `{ engine: "web-speech"|"stt", sttBaseUrl?, sttModel?, sttApiKey?(sealed 5th SecretId), hotkey? }`.

### AI master switch + integration disclaimer

- **AI master switch:** `settings.ai.enabled` (default OFF, even for existing users) gates ALL AI features. At every interactive AI activation site (chat, action analysis, weight suggestions, create-wizard) use `isAiEnabled(settings.ai)` / `aiKeyIfEnabled(settings.ai)` — NOT a raw `apiKey` read. `isAiEnabled` = master switch on + key present + CURRENT interactive consent: `ai.consent`, a record `{acceptedAt, disclosureVersion}` that counts only while its `disclosureVersion` equals `AI_DISCLOSURE_VERSION` in `ai-consent.ts` (★ bump that constant whenever the disclosure table `AI_DATA_PATHS` changes, so everyone is asked again). The BACKGROUND runners (scheduled jobs, automatic insight recommendations, the scheduled digest narrative) use `isAiBackgroundEnabled(settings.ai)` instead, which additionally needs the separate `ai.backgroundConsent`; dictation uses `isAiConsentedForDictation(settings.ai)` (switch + consent, no Anthropic key). The two requests made before any send, the key check (`useAiKeyCheck`) and the model list (`useChatModels`), each `GET /v1/models`, run only while `isInteractiveAiAllowed(ai)` (`ai-consent.ts`, switch + current consent, the same rule as the published interactive flag) holds, so nothing reaches Anthropic before consent. Consent is asked on the master switch (`AiConsentDialog`), and Revoke clears both records. ★★ SEND TIME: `useSettings` publishes two flags (`publishAiConsentState`): interactive = switch on + current consent (no key), background = that + current background consent. `callClaude` and every `runForcedToolCall` request ask `assertAiConsentLive` before EACH fetch (`level: "background"` from the scheduled-job runner, the insight recommendation runner and the scheduled digest narrative), and `stt-engine.ts` asks `isInteractiveConsentLive` before uploading a finished recording. ★★ PERSISTENCE IS NARROW-ONLY: every `writeSettings` persists the switch and the two consent records from memory only where that narrows what is in effect on the page (switch off, a record absent) and otherwise writes that (`narrowOnly` in `ai-permission-store.ts`; the page's state is `readPageAiState`, below), except the fields an explicit action in Settings → AI Assistant names through `persistAiConsentChange`, the one way to WIDEN them in storage: switching on widens the switch, an accept the switch and the consent, a background accept the background consent, and a revoke nothing (`CONSENT_CHANGE_WIDENS` in `ai-section.tsx`); the action then commits the switch and records as written. So a stale copy cannot write a switch-off or a withdrawn consent back, not even through an action about another field, and a revoke that could not be saved is saved by the next ordinary write that succeeds; the price is that a copy that missed a widening narrows it again on its next write (fails closed). When the explicit write fails (storage full or unavailable), an accept or a switch-on is not committed and a revoke applies in memory only, each with its own message (the revoke with a "Save again" action), and the generic settings-write notice is not raised over the revoke's own commit. ★★ A withdrawal this page could not save (a revoke, a switch-off, from any failed write) is page-level module state in `ai-permission-store.ts`: the switch turned off and the stored records withdrawn. Every load, re-read and write on the page reads the AI state through `readPageAiState` (storage narrowed by it), and the publish effect applies it too, so an instance mounted after a failed revoke does not load storage's wider consent, and a stale copy committed later does not re-arm the send-time flags. A write that succeeds persists it and clears it; a reload forgets it; a withdrawn record stops counting once storage holds a different one (a newer accept elsewhere). ★ A held SWITCH-OFF stops counting once storage holds a different switch revision: every write that changes the stored switch stores a new `ai.enabledRevision` (read only by `parseStoredEnabledRevision`; the load sanitizer drops it, so no `Settings` object carries it), the failed write notes the revision it was made against, and `releaseSupersededSwitchOff` drops the switch-off once they differ — the switch was changed elsewhere since; storage holding NO revision never releases it (a tab on an older version drops the revision on any write). ★ When the settings READ itself throws, `readStoredAi` (`use-settings.ts`) reads as switched off with no consent (fail closed) for every load, re-read and commit; only an explicit consent change (`persistAiConsentChange`, which passes `explicitChange`) is measured against the last state this page read, so a revoke that cannot be saved is still held. Any other write that fails while reads throw notes nothing, and the commit setter does not narrow to the fail-closed reading: noting it would save a switch-off for every tab once storage works again. ★ Every commit through `useSettings`'s returned setter passes through `withPageAiPermission` (narrow-only against `readPageAiState`), so what an instance holds and shows equals what its next write persists — a stale copy committed after a withdrawal can neither show AI as available nor be re-published after that write clears the page's store. The broadcast listener and the load commit through the raw setter. ★ BACKGROUND CONSENT IS BOUND TO THE INTERACTIVE ONE: `isBackgroundConsentCurrent` (`ai-consent.ts`) also requires the background record's `acceptedAt` to be no earlier than the interactive consent's, and the published background flag, `isAiBackgroundEnabled` and Settings → AI Assistant all read it, and Settings → AI Assistant offers the background toggle only while the interactive consent is current (one accepted before it would be voided by it). A background accept widens only its own field, so a tab that missed a revoke can store one beside no interactive consent; this keeps a later interactive accept from arming background AI with that leftover. A load re-reads the switch and both records after its secret merge, and a `storage` event on the settings key, a `pageshow` from the back/forward cache and a `visibilitychange` to visible apply them in this instance at once, through `readPageAiState`: they cannot undo a withdrawal this page has not saved yet, and a failed write that withdrew nothing holds nothing back, so once storage works again another tab's accept is taken here and kept by this tab's next write. ★ WHERE IT LIVES (M2): `ai-permission-store.ts` holds the rules as a PURE core that takes its state as arguments — `parseStoredAiState`, `isOnlyStorageAiChange`, `withAiState`, `narrowOnly`, `aiPermissionToWrite`, `narrowingAfterFailedWrite`, `planAiPermissionWrite` (stored state + the page's store + an action → what the write stores and the store after it succeeds or fails) and `aiToPublishOf` (what is published) — plus the page's store itself (`pageStore`: the unsaved narrowing and the reported revoke) behind `pageAiState`, `planPageAiPermissionWrite`/`settleAiPermissionWrite`, `aiForPublish`, `noteConsentRevokeNotSaved`, `isReportedRevoke` and the `__resetConsentFailureForTests` seam. It never touches `localStorage`: `use-settings.ts` reads the stored state (`readPersistedAiState`) and passes it in, `writeSettings` stays the only writer of the settings key, and `useSettings` keeps the wiring — the re-read listeners, the `fromStorageRef`/`persistBaseRef`/`lastSyncedRef` refs and the publish effect. `sanitizeAiConfig` sets `enabled: obj.enabled === true`. AiSection collapses its config body until enabled, and shows the key field and its passphrase lock only once the interactive consent is current; "Remove stored secret" is shown whenever a key is stored, switch and consent aside, so a key can be deleted without accepting again.
- **Usage-limit notices + counting knobs (★★ security):** pure `ai-errors.ts` — `classifyAiError(status, errorType)` → `"limit"|"auth"|"model"|"network"|"parse"|"generic"` (429 or Anthropic `error.type` `rate_limit_error`/`overloaded_error` ⇒ limit; 404 with `not_found_error` ⇒ model, the selected model is unknown or retired), the `AiHttpError(status, errorType?)` class (message is STATUS-ONLY), and `safeAiErrorType(body)` (reads ONLY `error.type`, never the body message; can't throw). `callClaude` throws `AiHttpError` on `!ok` (the old body-slice leak is GONE); every AI call site (`grep -rln "classifyAiError(" src/app --include=*.ts --include=*.tsx | grep -v "\.test\."`, which also lists the definition in `ai-errors.ts`) classifies + surfaces a distinct translated `aiUsageLimitReached` for `"limit"`. ★★ NEVER log/echo the key or response body anywhere. The session and weekly SOFT caps are ADVISORY — they never block: the 100%-of-self-cap notice (`crossed100` in `usage-warning.ts` → `aiSelfLimitReached` toast) and the 429 notice both just inform. ★★ THE ONE BLOCK is the optional weekly HARD cap (`weeklyHardCap`), and it stops BACKGROUND AI only: the usage provider publishes the verdict with `publishBackgroundCapState` (inside the tap that reaches the cap, so a background request in the same tick is refused; and from an effect keyed on the rendered verdict AND the buckets, so it is re-published when the verdict changes or a recording lands, and a tap just before the week reset whose render falls after it cannot leave it reached), and `assertBackgroundConsentLive` (`ai-consent.ts`, asked before every background send) throws `AiWeeklyCapReachedError` while it is reached. AI the user starts is never blocked by it. ★ The provider re-renders on every tap; the chat panel reads only its two send callbacks, through `useAiUsageActions`, whose value keeps its identity, so the memoised `ChatPanel` does not re-render per usage event. Chat APPENDS a `notice` DisplayItem (`setDisplay(prev=>[...prev,…])`) — never clears history. `AiConfig` gained `maxChatTurns` (default 12; ★ clamp via the SINGLE `clampMaxChatTurns` in `settings-types.ts`, used by `sanitizeAiConfig` + the `CapInput` onChange + the `chat-panel` loop read site — a directly-typed out-of-range value must never drive unbounded billed calls). ★★ Usage is stored RAW and weighted at READ: every Messages response is tapped at the transport (`subscribeAiUsage`, `ai-transport.ts`), and the usage provider adds the API's own four counts to the session usage and persists them per AI path through `recordPathUsage` (`ai-usage-store.ts`), which re-reads storage, adds and writes back, so another tab's recording is not overwritten, and drops days before the `USAGE_RETENTION_DAYS` window on that write and on the one-time migration (every reader reads this week only); `usageCostEquivalent` (`ai-usage.ts`, weights in `USAGE_COST_WEIGHTS`) prices them for BOTH the session total AND `weekToDate` — one pricing function, so the two caps cannot land on different scales. ★★ A blunt whole-request token multiplier setting, applied at WRITE time, was retired here and must not be reintroduced: scaling before persistence made a re-basing permanent, because the factor in force at write time was never recorded beside the numbers, so stored buckets could not afterwards be re-interpreted.
- **Rate card = DAY rates are the source of truth (★★):** `Role` has `internalRateDay?`/`externalRateDay?`/`rateBasis?:"day"|"hour"`; `internalRate`/`externalRate` stay HOURLY and remain the cost-math source every consumer reads (`resource-cost`/`budget-report`/EVM/reports UNCHANGED) — they are DERIVED. Pure `role-rates.ts` `materializeRoleRates(role, workdayHours)`: basis `"day"` → hourly = round2(day/wdh); basis `"hour"` → day = round2(hourly·wdh); guards `wdh<=0 → 8`. `roles-editor.tsx` edits materialize on change; "clear the filled cell to switch" flips `rateBasis`; the hour-basis day cell ALWAYS live-recomputes (never a frozen `internalRateDay`). ★★ `sanitizeRole` SPARSE-emits `rateBasis` (only `"day"`; absent⇒`"hour"`) + sparse day fields, so legacy roles stay byte-identical (an always-emit broke round-trip); consumers read `role.rateBasis ?? "hour"` / `=== "day"`. New columns ride `ROLES_CSV_COLUMNS` (auto CSV + Turso single/tenant + turso-migrate self-heal — roles ∈ ENTITY_SPECS, NO special migrate edit) + `ROLES_MD_COLUMNS`; golden regen roles-only; sample `rateBasis:"day"` synthesized in the gen script. ★★ `task-manager.tsx` re-materializes day-basis roles when `settings.resources.workdayHours` changes (guarded RENDER-TIME reconcile, NOT an effect) so the derived hourly can't go stale.
- **Budget bucket earned value (Phase C EVM) → [`budget.md`](budget.md)** "Budget bucket earned value".
- **Integration disclaimer:** `integration-disclaimer.tsx` — a one-time security note shown the FIRST time any enable checkbox is ticked (AI/Jira/M365/Turso/Timelog). Context provider (no-op default) so each enable checkbox, including the digest toggle, fires `useIntegrationDisclaimer().notifyEnable()` (`grep -rn "notifyEnable()" src/app --include=*.tsx | grep -v "\.test\."`) without prop-threading; gated by per-device `settings.integrationDisclaimerSeen`. Mounted at SettingsView + backend-setup-wizard + backend-config-modal. ★ memoize the context value (`useCallback`+`useMemo`) — an unstable value re-fires. NOT shown in popouts.
- **Jira lives INSIDE Integrations:** `IntegrationsSection` renders `JiraSettingsSection` (below Timelog) gated on `!hideJira`; the wizard passes `hideJira` (it has a dedicated Jira step). `settings.jira` stays TOP-LEVEL.
- **Jira responses are validated, and the module that validates them is lazy (§7 B4).** `jira-api.ts`
  parses every proxy response against the zod schemas in `jira-schemas.ts`: a bad envelope throws a
  `JiraApiError` carrying `JIRA_MALFORMED_RESPONSE` (classified as an ordinary error, never "network",
  so sync does not treat it as transient), and a bad list item is dropped and counted under
  `jira.malformedItems` in the diagnostics ring. ★★ `zod` is reached only through `jira-schemas.ts`,
  and `jira-api.ts` only through `loadJiraApi()` (`use-jira-sync.ts`) — a value import of either from
  the startup chain puts zod back in the startup chunk; `docs/CODEMAPS/dependencies.md` carries the
  re-check greps. ★ `loadJiraApi` memoises through `lazyRetryOnReject` (`lazy-retry.ts`): a REJECTED
  import is forgotten so the next call retries, where a plain cached promise kept Jira settings and sync
  broken until reload. Settings → Jira shows `jiraSyncUnreachable` for a failed load and logs the raw
  browser message as `jira.moduleLoadFailed` (it can carry a chunk URL).
- **Multi-project Jira sync (per-project read-only):** `settings.jira` keeps a single PRIMARY `projectKey` (two-way,
  the create target + issue-type/user-picker source) PLUS `extraProjects: {key,name,readOnly}[]` (opt-in reads, each
  with its own read-only flag, default read-only ON). Pure dep-light `jira-projects.ts` (kept OUT of the lazy
  `jira-api.ts` so `use-settings`/badge/settings-UI import it cheaply): `jiraProjectKeyOf`, `jiraProjectKeys` (deduped
  union), `isReadOnlyIssue` (primary→false, extra→its flag, UNKNOWN/removed project→**true**), `sanitizeJiraExtraProjects`
  (drops primary-colliding/dup/`[A-Za-z0-9_]`-invalid keys, default readOnly true, cap 20). `buildJql` unions keys →
  `project in (...)` (single-project BYTE-IDENTICAL). ★★ `isReadOnlyIssue` is the SINGLE classifier across ALL surfaces
  — sync, conflict-resolution guard, badge, editor banner (thread `projectKey`+`extraProjects`, NOT a pre-filtered
  key list, or the surfaces diverge for a removed project). Read-only rows in `use-jira-sync` are PULL-ONLY: never
  `updateIssue`/`transitionIssueTo`, never queue a conflict; always pull (revert stray local edits, clear
  `localModifiedAt`), local-only fields (blockers/group/inquiriesSent) preserved. ★ `sanitizeJiraExtraProjects` runs on
  the settings LOAD merge in `use-settings.ts` (JiraConfig otherwise has NO sanitizer). ★★ PERSISTENCE: `extraProjects`
  rides `settings.jira` via the `writeSettings` spread — per-device, NOT a Workspace field: OUT of exports/Turso/CSV/MD,
  no six-write-path, no golden fixture. Settings UI = checkbox list + per-row read-only toggle + a degraded-state
  fallback (manage/remove configured extras when the project list isn't loaded); row-unique aria-labels (Settings is
  axe-scanned). Editor read-only banner (`jira-readonly-banner.tsx`) threads to the floating `TaskFormModal`
  (via `app-modals.tsx`).

### Deployment integration switch (§762)

`AIPM_DISABLED_INTEGRATIONS` (a server run-time setting, see `docs/security.md`) switches `jira`, `confluence`,
`timelog`, `ecb`, `stt` and `ai` off for one deployment, and `ai-people` forces people protection on. Two halves, one id list (`INTEGRATION_IDS` in
`integration-switches.ts`):
- **Server:** `refuseIfDisabled` (`api/_shared/integration-switch.ts`) reads the setting on EVERY request and answers
  503 `integration-disabled` before rate-limiting or any upstream call. ★★ 503, never 401/403: the Jira and TimeLog
  clients read those as a rejected token and write `tokenInvalidAt` into the stored settings. It sits in `parseJiraRequest` (which takes
  `"confluence"` for the Confluence route), `parseTimelogRequest`, `parseSttRequest` (which refuses on `ai` and `ai-people` too:
  dictation sends speech to a model provider, and audio cannot be redacted), the ECB `GET` and the AI relay's `relay`.
- **Client:** the root layout reads the setting per request (it is dynamic already, for the nonce) and
  `IntegrationSwitchesSync` records it with `setDisabledIntegrations` during render, before any child renders.
  Plain functions then ask `isIntegrationDisabled` / `isJiraOn` / `isModuleSwitchedOff` with no prop threaded.
- ★ **`ai` is read through its own record, not `isIntegrationDisabled`.** The layout also computes
  `aiDeploymentStateFrom` (`ai-gateway-config.ts`, server only) — `{ off, route, invalid, invalidReason? }`, folding in the AI gateway
  settings (`AIPM_AI_GATEWAY_URL`/`_TOKEN`) — and `IntegrationSwitchesSync` records it with `setAiDeploymentState`
  (`ai-deployment.ts`). AI gates ask `isAiDeploymentOn`; the disclosure texts ask `currentAiRoute`; every surface that
  names the block asks `aiDeploymentBlockedMessageKey` (invalid before off, `null` while AI is usable). An invalid gateway
  setting closes AI exactly like `ai` (fail closed, no fallback to a direct call). ★ It still reports `route: "gateway"`
  when the URL is set (only a token with no URL reads `"direct"`), so a stored gateway consent stays current and no
  surface shows the direct texts; nothing reads `route` to SEND while `invalid` is true. While the deployment is off or invalid,
  Settings → AI Assistant shows the master switch unticked and, under it, only what WITHDRAWS: "Remove stored secret", Revoke for a
  CURRENT interactive consent and the (ticked) background checkbox for a CURRENT background consent. Nothing accepts or
  reviews a consent (the chat's `consentStale && deploymentOn` rule), and no key field, toggle or cap is shown. ★★ The
  withdraw controls must stay: `aiDeploymentOff` tells the user the consent is kept and works again once AI is switched
  back on, so a consent that could not be withdrawn while blocked would revive unseen. The transport itself is in
  [ai-assistant.md](ai-assistant.md) "Wire layer".

★★ **Gates ask; stored settings are never rewritten.** Many call sites save settings by spreading the current
`settings` object (`grep -rnE "(setSettings|onChange)\(\{ *\.\.\.settings" src/app --include=*.tsx --include=*.ts | grep -v test`), so an "effective settings" layer that coerced `jira.enabled` would persist the coercion and
destroy the user's setup. Every gate therefore reads the switch where it decides: the Jira reads go through
`isJiraOn`, the TimeLog module through `isModuleEnabled`/`isViewEnabled`/`enabledNavViews` (a project's stored
`features` keep "timelog"), and the dictation section shows the browser engine without writing `engine`.
★ A new control for one of these integrations must ask the switch too, or it reappears on a deployment that
switched the integration off.

### The load hold (§548)

- **`loadPending` (`useStorageBackend`) is true until the workspace in scope is the settled project
  of the current backend**: before settings hydration (no load has started yet), until the load effect
  for the CURRENT `backend` instance reaches a terminal branch, and while any of the nine ops wrapped
  by `holdDuring` runs (`reloadCurrentProject`, `switchToProject`, `createProject`,
  `loadProjectFromFile`, `createDemoProject`, `onOpenStorageFile`, `switchToTursoProject`,
  `createTursoProject`, `migrateCurrentProjectToTurso`). ★ The pre-hydration term lives IN the signal,
  not at the render site, so every consumer below covers that window too. ★ Enumerate the wraps with
  `grep -n "holdDuring(" src/app/use-storage-backend.ts`.
- ★★★ **The hold is only safe because every wait it depends on is BOUNDED — keep it that way.**
  `hydrated` always becomes true: a throw in the secret merge falls back, and a merge that never settles
  is cut off at `SECRET_MERGE_TIMEOUT_MS` (`use-settings.ts`). Turso and SharePoint loads read through
  `fetchTextWithTimeout` (`fetch-with-timeout.ts`) with `LOAD_TIMEOUT_MS` (10 s), so a hung server
  fails the load, and a failed load settles. **A new backend, or a new await in a load path, needs the
  same bound, or it can hold the app behind the skeleton forever.** The remaining unbounded waits are
  waits ON THE USER, each settling only when dismissed: the MSAL popup in the SharePoint `getToken`
  (closing it rejects, which settles the load), and the native file picker plus the app's overwrite
  dialog inside the held `onOpenStorageFile` (`use-storage-file-ops.ts`; the app's since §752, no longer
  `window.confirm`) — cancelling either one settles the op the same way.
- ★★★ **It is NOT `workspaceLoaded`.** `workspaceLoaded` stays false after a FAILED load and after the
  empty-load refusal (§77), which is right for snapshot capture and saving. Holding edits on it would
  lock the app for the whole session after one load error. `settledBackend` is stamped on EVERY terminal
  branch: applied (inside `applyWorkspace`), the suppress-branch re-stamp, the refusal and the `catch`.
  Identity, not a latch, so a rebuilt backend (project switch, kind switch, Turso or SharePoint target
  edit) starts unsettled with no reset code.
- **The render hold.** `task-manager.tsx` renders `PanelSkeleton` instead of the main-window app tree
  while `loadPending` is true (the same ternary `showTursoListLoading` uses). No control that writes
  workspace state exists during the hold, so the UI writers outside `guardEdit` are covered, and so is
  any writer added later — ★ EXCEPT the two branches ranked ABOVE the hold in that ternary,
  `SecretUnlockGate` and `ProjectEmptyState` (file mode with an empty registry keeps the latter up
  through the first load and through its own create/demo ops, whose swaps are themselves held by
  `holdDuring`). A failed or refused load settles, so the storage banner, Settings and "Pick
  storage file" stay reachable. Popouts return before this ternary and are never held. `guardEdit` /
  `makeEditGuard` are unchanged.
  ★★★ The hold unmounts Settings too, so **a Settings field that feeds `useStorageBackend`'s backend
  memo must not commit until the user EXPLICITLY applies it** — no keystroke, no blur, no Tab, no
  Escape. ★★ THE RULE USED TO SAY "never commit PER KEYSTROKE", and the SharePoint file URL satisfied
  that wording while producing the whole failure anyway: it committed on BLUR, so the mousedown on any
  neighbouring control rebuilt the backend, raised the hold, unmounted the section — and the click that
  caused the blur never landed on its target, with no Apply to retry from if the new target then failed
  to load. Both live storage targets now use the same model, each with its own Apply: the Turso URL +
  token (`applyTursoDrafts`, `integrations-section.tsx`) and the SharePoint file URL (`applySpUrl`,
  `storage-config.tsx`). ★★★ **AN ENABLED APPLY MEANS AN UNAPPLIED CHANGE; THE CONVERSE IS FALSE FOR
  BOTH BUTTONS, and this file asserted it twice.** `canApplySpUrl` is false for an EMPTY field, which
  is itself an unapplied change — transient, because `restoreSpUrlOnEmptyBlur` puts the committed URL
  back on blur, so it is observable only while the empty field still has focus. `canApplyTurso` is
  false for THREE further reasons that have nothing to do with the drafts being clean
  (`tokenSealBlocked`, a passphrase verify in flight, and `switchBusy`), each of which leaves a dirty
  draft behind a disabled button — that one is not transient, which is why each carries its own
  visible blocked hint. Read "disabled ⇒ clean" as false in both sections; the exact predicate lives
  beside each symbol and is restated nowhere. ★ A picker that commits from inside its own modal is NOT an
  exception to this — the SharePoint Browse dialog's `onSelect` and the OS file pickers are themselves
  the explicit action, and unlike a blur they cannot swallow a click. The memo reads the Turso URL and
  token only for storage kind "turso",
  and `integrations-section.tsx` picks the commit model by that same kind (`tursoIsLive`):
  **on Turso storage both fields are pure drafts that ONLY the explicit Apply button commits**
  (`applyTursoDrafts`, or Enter in either field: one `onChange` for both fields, the token
  device-sealed in device mode; in passphrase mode a CHANGED token is re-sealed under the passphrase
  typed into the section's own passphrase fields (`sealUnderTypedPassphrase`) — the passphrase is never
  held in memory, so until it is typed Apply and "Save & switch" stay disabled (`tokenSealBlocked`) and each shows
  the blocked hint as its visible text and `aria-describedby`,
  else a reload + unlock would yield the OLD token, or none after the switch. ★★ When a
  passphrase-sealed record ALREADY exists, both actions first VERIFY the typed passphrase opens it
  (`typedPassphraseOpensRecord`, over `unlockSecret`) and only then commit — the verify must precede
  `commitTurso`, because a commit rebuilds the backend and the hold unmounts Settings, taking any
  later error with it. A wrong passphrase commits, seals and switches nothing, keeps every field, and
  shows `secretUnlockFailed` as a `FieldError` under the button that was pressed (in its
  `aria-describedby`); editing either passphrase field or the token clears it. While either action
  verifies, the other is disabled. So the hint reads
  `integrationsTursoApplyNeedsPassphrase` (enter the CURRENT passphrase) with a record and
  `integrationsTursoApplyNeedsNewPassphrase` (it becomes the passphrase) without one, and the
  passphrase Save button stays the one way to CHANGE the passphrase); nothing
  commits on a keystroke, blur, Tab or Escape, and unapplied drafts are discarded when the section
  unmounts. An enabled Apply means an unapplied change — but NOT the converse, and this sentence used
  to claim it: `canApplyTurso` is `tursoDraftsDirty && !tokenSealBlocked && !passphraseVerifying &&
  !switchBusy`, so a DIRTY draft sits behind a disabled Apply whenever a changed token cannot yet be
  sealed, or while either action is verifying a passphrase. That is deliberate and is why each of
  those states renders its own blocked hint rather than relying on the button; see the ★★★ above.
  Apply is the only action that commits the drafts (Remove token,
  `handleRemoveToken`, also rebuilds: it commits an empty token). ★★ The passphrase lock toggle and
  its Save seal the COMMITTED token on Turso storage (`sealableTursoToken`), never the draft:
  `hydrateSecretsInto` restores `authToken` from the sealed store at boot, so sealing a draft would
  silently apply it on the next reload.
  On any OTHER kind each keystroke commits (`commitTurso`) with no rebuild, and no Apply renders —
  that covers the hosts that configure Turso before switching the kind to it (the setup wizard,
  `BackendConfigModal` from create-project). ★★ In passphrase mode such a keystroke commit seals NOTHING (no
  passphrase in memory), and the reload a portfolio switch does would restore the OLD record (§715). The
  token is held, by value and at module scope, until a seal covers it (`hasUnsealedPassphraseToken` in `turso-token-marker.ts`), and
  `tokenSealBlocked` then applies off Turso storage too: "Save & switch" waits for the passphrase,
  verifies it and seals the typed token; the setup wizard's Finish, which has no passphrase, refuses
  the switch and goes back to the storage step; "Move to Turso" reloads too, so
  `migrateCurrentProjectToTurso` waits for in-flight seals (`tokenSealsSettled`) and then refuses, for
  both buttons bound to it, while the marker still holds the settings token. The marker outlives
  the section, so it also keeps a remounted section in passphrase mode (`tokenWrap`), and it still counts once the kind moves to Turso in
  the same page, where the token is no draft: there, in passphrase mode, the unsealed token enables
  Apply without a dirty draft (`canApplyTurso`; the passphrase must still be typed), and Apply seals it
  under it. The marker holds the latest committed token or nothing, and an untick device-seals
  whatever it holds, until it holds nothing, before it flips the wrap to device.
  ★★ ONE STATE, ONE GATE: the wrap each section shows is DERIVED (`effectiveWrap` — passphrase whenever
  the marker holds this token), because Settings → Integrations stays mounted under the setup wizard,
  whose own section can commit the token. Every reload path then runs the same durability gate —
  `tokenSealsSettled` (which also waits for seals that start meanwhile), then refuse while
  `hasUnsealedPassphraseToken` holds: `commitPortfolioModeSwitch` (Save & switch, the wizard's Finish)
  returns `false`, and `migrateCurrentProjectToTurso` toasts. On Turso storage an edited token is a DRAFT the
  marker never holds, so Save & switch reads its own seal of that draft after the same single wait:
  a passphrase seal refuses unless it landed; a device seal refuses only if it FAILED (one still
  running at the deadline goes ahead, as the wait always did). A token cleared meanwhile wins (§609)
  and, on a switch TO Turso with no config left, stops it under the section's "needs config" banner
  (a switch to File goes ahead). A keystroke during the seal commits a newer token, which the switch
  checks too. A stopped switch on Turso storage puts back the record its own seal of a DRAFT
  replaced, now or when the seal lands, through `snapshotSealedRestore` taken when that seal began,
  so anything begun since wins, and the user's lock choice for the draft is kept. A seal of the
  committed token is never put back. A refusal names the token it refused and
  shows only while it is still true. The
  wizard refuses either direction of switch: the reload loses the token whichever way it goes.
  "Test connection" probes the drafts without committing.
  (`integrations-section.backend-hold.test.tsx` pins both models against the real hook.)
  ★★ The blur-commit design this replaced — commit when focus left the credentials group — lost a
  click (WebKit does not focus a clicked button), a focus (Tab out dropped it to `<body>` after the
  remount) or a draft (an unmount with no blur) in every variant; do NOT reintroduce a blur commit.
  Edges pinned in `integrations-section.drafts.test.tsx`: Escape in a `Modal` host blurs the field
  before `onClose` (`docs/AGENTS/ui-shell.md` dismissal) and must NOT commit a Turso draft;
  "Save & switch" is itself an explicit save, so it APPLIES any unapplied drafts (the Turso option it
  offers is enabled by the drafts, and the reload means no hold can swallow anything) and waits for
  every in-flight token seal before reloading — tracked at MODULE scope (`trackTokenSeal`, in `turso-token-seals.ts`),
  because the instance that started a seal may already be remounted away, and BOUNDED by
  `tokenSealsSettled` (ONE `SECRET_MERGE_TIMEOUT_MS` deadline over the whole wait, seals that start
  meanwhile included; `null`, so no `await` at all, when nothing is in flight; on timeout it logs
  `settings.tursoTokenSealWaitTimedOut` and the durability gate above decides); and the render-time reconcile resyncs a CLEAN draft only,
  keeping a dirty one when the stored value moves.
- ★★ **The Claude API key under its passphrase lock is the same hazard (§749).** A keystroke in the AI
  section commits `ai.apiKey`, and under the lock nothing seals it until "Save passphrase", while every reload
  blanks it (`writeSettings`). So the marker is kept PER SECRET (`markUnsealedPassphraseSecret` /
  `hasUnsealedPassphraseSecret` in `turso-token-marker.ts`; the Turso functions are its `"tursoAuthToken"` case),
  `ai-section.tsx` holds the typed key there until "Save passphrase" seals it (or the untick re-seals THAT key
  device-wrapped, released by value), and its seals join
  the same registry (`trackSecretSeal`). The gates: `commitPortfolioModeSwitch` refuses on `aiKeyHeldUnsealed`
  (Save & switch toasts how to save it; the wizard's Finish goes back to the AI step under a review-step banner)
  and `migrateCurrentProjectToTurso` toasts. ★★ The section's lock is DERIVED too (`effectiveWrap`, and
  `wrapNow` at event time, which reads the STORE): Settings keeps its AI section mounted under the wizard's, and
  a per-instance `keyWrap` left one of them on device after the other saved a passphrase, so its next keystroke
  device-sealed over the record. ★ The reload paths with no gate of their own — picking a Turso project
  (`turso-project-picker.tsx`), the cross-mode create (`use-turso-projects.ts`), the cross-mode file load and the
  demo (`use-storage-file-ops.ts`) — call `secretLostToReload` (`portfolio-mode-switch.ts`) BEFORE they write
  anything, so a refusal leaves nothing half-done; it waits for seals in flight and names the secret at risk
  (`reloadRefusalText`). A NEW reload path joins it: `reload-paths.sweep.test.ts` lists every `location.reload()`,
  `location.assign()` and `location.replace()` call against a reviewed set and fails on one it does not know (its
  header names the forms it cannot see). ★ Known limits: nothing can guard a reload the
  user starts, or a closed tab; the cross-mode create checks once, before its network round trip, so a key typed
  under the lock DURING the create is lost to the switch that follows. ★ The invalid-key BLUR follows the change handler's rule: over a passphrase record
  it never calls `removeSealed` (a locked key is not hydrated, so the field shows "" for it).
- ★★ **Background writers do not unmount, and each gates itself.** Today: the insight reconcile effect
  (`use-insight-lifecycle.ts`), the recommendation store `applyInsightRecommendation`
  (`use-insight-recommendations.ts`), the four calendar auto-sync pushes and four background pulls plus the auto-pull runner
  (`use-calendar-integrations.ts`), and the undo hotkey (`useUndoHotkey`, read through `loadPendingRef`).
  **A new timer, interval, listener or subscription that writes workspace state must check
  `loadPending` too**; the render hold cannot reach it. ★ `useCalendarAutoPull` re-ticks when its
  `enabled` flag flips false→true (a mount-value-seeded `prevEnabledRef`, `use-calendar-auto-pull.ts`),
  so the startup background pull — gated off for the whole hold — actually runs once the load settles
  instead of waiting for the next interval or `visibilitychange`; the four `useCalendarAutoSync` pushes
  re-arm the same way on their own `active` flag. ★★ Each background writer checks `loadPending` when
  it STARTS, except the recommendation store, which checks it when it WRITES
  (`applyInsightRecommendation`'s `if (loadPending) return;`, the one choke point both the background
  runner and on-demand generate write through — a result computed during a hold is dropped, not
  queued, and the runner's next tick regenerates it).
- ★★★ **`loadPending` ANSWERS "may I START?", NOT "may I still WRITE?" — that is what the SCOPE EPOCH
  is for.** A Graph or AI call that began before a swap can resolve after the swap FINISHED, when
  `loadPending` is false again, and write the previous project's result into the new project's
  workspace. `useStorageBackend` therefore keeps a monotonic counter (`scopeEpochRef`, beside
  `scopeTargetKeyRef`) and publishes a STABLE reader `getScopeEpoch` (a `useCallback` over a ref —
  deliberately not a render value, which would re-render every consumer on each swap). `scope-epoch.ts`
  holds the shared guard: a writer captures `getScopeEpoch()` BEFORE its first await and calls
  `dropStaleScopeWrite` before it touches workspace state, which returns true and logs one
  `storage.staleScopeWriteDropped` naming the writer. Dropped, never queued — the runners regenerate.
- ★★★ **THE EPOCH'S PREDICATE IS NARROW, AND THE OBVIOUS WIDE ONE IS A BUG.** It means exactly "the
  workspace in scope has become a DIFFERENT PROJECT", not "a load is happening". The first cut bumped
  on every false→true transition of `loadPending`, which also fires for a same-target reload, a held op
  the user CANCELLED at the OS file picker, and a settings-driven rebuild onto the same target — in all
  of which an in-flight result that would have landed in the RIGHT project was dropped. It now has exactly
  THREE bump sites — the count and the labelling that `scope-epoch.ts`'s header and
  `use-storage-backend.ts` both use, and what
  `grep -rn "bumpScopeEpoch()" src/app --include=*.ts --include=*.tsx | grep -v test` prints:
  **(a)** a load that REPLACES rather than merges, decided inside
  `resolveLogModeAndStamp` so §591's rule has one implementation and the epoch cannot drift from it;
  **(b)** an op that put another project's data in scope — `applyWorkspaceForOp` (the wrapper the
  two project-op hooks receive as their `applyWorkspace`, covering `switchToProject` · `createProject` ·
  `loadProjectFromFile` · `createDemoProject` · `switchToTursoProject` · `createTursoProject`); and
  **(c)** `onOpenStorageFile`'s ACCEPT branch, which replaces tasks+raid through raw setters and so
  reaches neither of the other two. ★★ (b) and (c) are NOT
  redundant with (a): `storageTargetKey` keys `browser` and every `local-*` kind on the KIND ALONE
  (§591), so a file-mode project switch never moves the key. ★ `migrateCurrentProjectToTurso`
  never calls `applyWorkspace` — same project, new backend — so it correctly never bumps, and neither
  does a failed load or the empty-load refusal (nothing applied, scope still holds the right project).
  ★★ The bump is SYNCHRONOUS and immediately precedes the replacement it announces, so there is no
  instant at which the new project's workspace is in scope while the epoch still reads old. A writer
  resolving between the bump and React's commit is dropped although scope still holds the OUTGOING
  project — the conservative direction, and that write would have been replaced anyway.
- ★ **Guarded today** (`grep -rn "dropStaleScopeWrite(" src/app --include=*.ts --include=*.tsx | grep -v test`
  — ★★ one of its rows is the DECLARATION in `scope-epoch.ts`, so subtract it before quoting a count;
  on 2026-10-03 it printed 18 call sites plus that row. ★★ The "11" that stood here until then was
  already four short before `useJiraSync` added its three: the undo stack's two and two of the chat
  panel's three were never counted. Re-run it rather than adding to this number.
  ★★★ **THE SECOND `--include` IS LOAD-BEARING AND WAS MISSING UNTIL 2026-09-20.** With
  `--include=*.ts` alone the recipe cannot see a `.tsx` file, so it went blind to the chat panel's call
  site below — and printed 10 call sites plus the row, which is word for word what the sentence beside
  it claimed. That is the most dangerous shape a rotting claim takes: the instrument and the prose
  agree, so RE-RUNNING IT CONFIRMS THE ERROR and the reader checking it sees green. Fix an instrument
  BEFORE re-measuring with it, and never carry the old number forward):
  `useEntityCalendarPush` and `useOutlookCalendarPush` (TWICE each — once before any Graph mutation,
  once before the workspace write), `useEntityCalendarPull`, `useMilestoneCalendarPull`,
  `useCommitteeOutlookPush` (also twice), `useInsightRecommend` and `useInsightRecommendRunner` (per
  CANDIDATE, and the tick `break`s — every remaining candidate came from the project that just left),
  `useJiraSync` (§667: sync after the search and again before its single commit, because the push
  arm awaits Jira per row; conflict resolution before each row's push and before each row's commit,
  against the epoch the conflicts were QUEUED in, not a fresh read at Apply — the hook takes the
  reader REQUIRED, since `task-manager.tsx` calls it directly with no deps boundary between),
  the undo stack (`use-undo-stack.ts`; see [undo.md](undo.md)),
  `useMeetingReportActions` (§763: the AI draft, a version restore and the send's `sentAt` stamp, each
  against the epoch captured before its first await — meeting ids restart at 1 in every project; its
  `MeetingReportActionsDeps.getScopeEpoch` is REQUIRED),
  and the chat's tool loop (`runChatSend` in `chat-send-loop.ts`, driven by `chat-panel.tsx`; per TOOL, and the loop `break`s — but read the separate bullet
  below before treating it as a fourth row of this rule; its cancel rides a different signal).
  ★★★ The reader is OPTIONAL at each child hook, and that optionality is how `tasks-section.tsx`'s own
  manual task push/pull — the highest-traffic entity, and the one calendar pair mounted from the PANE
  rather than from `use-calendar-integrations.ts` — went a whole release unguarded with nothing failing:
  a missing thread does not error, it silently restores the pre-§548 behaviour. It is guarded now, from
  a REQUIRED `TasksSectionProps.getScopeEpoch` threaded straight from `task-manager.tsx`. ★★ THE RULE
  THAT FOLLOWS: the hook ARG stays optional (a unit test must be able to opt out), but every PANE or
  `deps` boundary that hands the reader down declares it REQUIRED — `CalendarIntegrationDeps`,
  `InsightRecommendationDeps`, `TasksSectionProps`, `ChatScopeProps`, `MeetingReportActionsDeps` — because tsc is the only thing
  that can see the omission. The list IS the rule's evidence, so an omission from it weakens the rule.
- ★★★ **THE CHAT PANEL IS A THIRD SHAPE, NOT A FOURTH ROW OF THE RULE ABOVE (§596).** Until 2026-09-20
  this file said "★ Still NOT guarded, deliberately and unchanged: the chat agent loop, which has no
  such reader at all." That is now false, and left standing it would not merely mislead — it
  **licenses deleting the guard as dead code**, so here is the reason not to. The panel guards TWO
  things on TWO DIFFERENT SIGNALS, and that is what makes it a third shape:
  - **The WRITE guard rides the epoch**, exactly like every row above: `submitPrompt` captures
    `getScopeEpoch()` once per send, `stale()` re-reads it at its three call sites, and the block loop
    (`chat-send-loop.ts`) calls `dropStaleScopeWrite` PER TOOL — a turn can carry several `tool_use`
    blocks, and a dispatcher handler can move the scope between two of them (`runTool` itself does not
    await), so a swap landing mid-batch would otherwise let every REMAINING tool write into the next
    project.
  - **The unmount CANCEL rides `isSwapInFlight`**, a separate reader on the same props boundary, and
    it is CONDITIONAL on that flag. Nothing cancelled at all before §596: under the §548 load hold
    `task-manager.tsx` swaps the whole main-window tree for `PanelSkeleton` WITHOUT a prop change, so
    the dying instance's `projectIdRef` never moves, its `stale()` reads not-stale forever, and its
    dispatcher is still live because `useStorageBackend` sits in `TaskManager`, which does not
    unmount. The panel's own `history`/`display` setters are local `useState` and are no-ops once it
    is gone — so the transcript went nowhere while the WRITES landed.
  ★★★ **WHY UNCONDITIONAL WAS WRONG — refuting beats omitting, because the plausible wrong reason is
  re-derivable.** An unconditional cleanup shipped first and was a live regression: `modern-shell.tsx`'s
  content ternary gives `open-points`, `settings` and `learning-insights` their own subtrees, so
  ORDINARY navigation to any of the three unmounts this panel. A user who asked the assistant to
  create tasks and then clicked Open Points to watch them appear got nothing, silently.
  `isSwapInFlight` is the discriminator — TRUE at the instant of a §548 teardown (it is WHY the panel
  is unmounting), FALSE on navigation — and its backing `swapsInFlightRef` moves synchronously inside
  `holdDuring`, which is why it is a FUNCTION and not a boolean prop: the teardown and the commit
  raising the hold are the same commit, so any mirrored render value is stale exactly when the cleanup
  asks. A reader who applies the pane/hook rule above to this panel will make the cancel unconditional
  again, which is precisely the regression that had to be undone.
  ★ Pinned by `chat-panel.scope.test.tsx` (both branches of the condition, and both halves of
  `submitPrompt`'s `cancelledRef` reset that keeps it safe under StrictMode's mount→unmount→mount).
- ★★★ **WHAT A DROPPED PUSH COSTS, and it is NOT "the next push re-links it".** For the entity and
  milestone pushes the ids just created are orphaned and the reconcile SELF-HEALS the wrong way round:
  `planEntityReconcile` / `planCalendarReconcile` put every listed event id not referenced by an item
  into `plan.delete`, so the next push in the right project DELETES the orphan and RE-CREATES the
  event — one extra delete plus one extra create, once. `planCommitteeReconcile` does NOT list Outlook
  at all: it derives `deleteEventIds` from the committee's own STORED ids, so a committee event created
  just before a drop is a **permanent orphan in the user's calendar AND a duplicate on every later
  push**, accumulating per occurrence. ★ No compensating delete is issued anywhere — a rollback that
  fails mid-way is worse than the orphan. ★★ That committee cost is the reason the predicate above is
  narrow; widening it back re-introduces the orphan for reloads and cancelled ops.
- ★★ **`confirmInsightRecommendation` awaits and then writes, and carries NO epoch guard — for a
  reason that is a CONDITION, not a property.** Closing the modal cancels nothing; the loop runs to
  completion after the unmount. It is safe only because every `ALLOWED_REC_TOOLS` dispatcher writes
  local state and does no I/O, so each `await runTool` resolves in the MICROTASK queue and the whole
  confirm finishes inside one macrotask, where no swap can interleave. The condition is written on
  `ALLOWED_REC_TOOLS` itself (`insights/insight.ts`), where a tool author will meet it: a dispatcher
  that gains a network call must bring `dropStaleScopeWrite` with it.
- ★ Pinned by `use-storage-backend.load-pending.test.tsx` (the signal, including before hydration and
  a SharePoint load that times out), `use-storage-backend.hold-ops.test.tsx` (all nine held ops: in
  flight, resolved, threw), `use-settings.hydration.test.ts` (hydration completes on a throw, without
  IndexedDB and at the bound), `fetch-with-timeout.test.ts` and `sharepoint-backend.test.ts` (the 10 s
  bound), `task-manager.load-hold.test.tsx` (render hold, pre-hydration hold, failed load with banner,
  reconcile, hotkey, popout exemption, wiring), `use-calendar-integrations.load-hold.test.ts`,
  `use-insight-recommendations.test.tsx` and `e2e/load-hold.spec.ts`. The scope epoch adds
  `scope-epoch.test.ts` (the guard), `use-storage-backend.load-pending.test.tsx` cases (h)+(i) (the
  bump, and that settling does NOT bump), and a drop + a positive control per writer in
  `use-entity-calendar-push.test.tsx`, `use-entity-calendar-pull.test.tsx`,
  `use-outlook-calendar-push.test.tsx`, `use-milestone-calendar-pull.test.tsx`,
  `use-committee-outlook-push.test.tsx`, `use-insight-recommend.test.tsx` and
  `use-insight-recommend-runner.test.ts`, plus `use-jira-sync.test.tsx` for the Jira sync and
  conflict resolution. ★★ `tasks-section.test.tsx`'s own "the scope epoch reaches the
  manual Outlook push/pull (§548)" block pins the PANE'S WIRING rather than the guard: for the push it
  drives the real hook end-to-end through the toolbar button (drop + control), for the pull — mocked out
  file-wide — it asserts the reader is the one the pane was handed. That is the only place a lost thread
  from `task-manager.tsx` to the pane can be caught by a test rather than by tsc.
- ★ **The settings secret merge is itself bounded, and the bound has a cost.** `useSettings` races
  `migratePlaintextSecrets`/`hydrateSecretsInto` against `SECRET_MERGE_TIMEOUT_MS` (5 s; `use-settings.ts`)
  and falls back exactly like the existing throw path on a timeout, which is what keeps `hydrated`
  bounded for the hold above. The trade is user-visible: on a timeout, sealed secrets (AI, Turso, Jira,
  Timelog, STT) stay blank for the session — those features read as unconfigured, with only the
  `settings.secretMergeTimedOut` diagnostic entry saying why — and a legacy PLAINTEXT secret still
  pending sealing is blanked from `localStorage` by `writeSettings` and survives only in memory, lost on
  reload if the seal never completes. Same trade the pre-existing throw path already made.
- ★ **The Turso/SharePoint load bound is a shared module, and SharePoint's timeout is a different
  error SHAPE than Turso's on purpose.** `fetch-with-timeout.ts` (`fetchTextWithTimeout`,
  `FetchTimeoutError`, `LOAD_TIMEOUT_MS`) is the one AbortController-timer implementation; `turso-pipeline.ts`
  re-exports `LOAD_TIMEOUT_MS` so its existing importers are unchanged. On a timeout, Turso keeps its own
  `StorageNotReadyError` ("unreachable" banner); `sharepoint-backend.ts` deliberately throws a plain
  `Error` instead (reaching the generic `storageLoadFailed`/`storageSaveFailedBanner` path, not the
  Turso-worded unreachable banner), because that banner's text names the Turso database. A SharePoint
  file whose download takes longer than 10 s now fails its load — the same trade Turso already makes.
- ★ **An `IndexedDB` open BLOCKED by an older tab is bounded too, and carries no register entry.**
  `idb.ts` `openIdb` sets `db.onversionchange = () => db.close()` on every connection it resolves (so
  this tab yields to a LATER tab's own upgrade — existing callers never close a connection themselves,
  so this is the only thing that lets an older tab release one), and `req.onblocked` now REJECTS with a
  plain "IndexedDB upgrade is blocked by another open tab of this app. Close the other tabs and reload."
  Error rather than waiting for the blocking tab to close on its own; a late `onsuccess` after that
  reject closes the connection at once rather than resolving twice. This is the fix for the risk the
  plan carried as open ("an IndexedDB open that is BLOCKED keeps the skeleton up") — filed as a plan
  note, not as its own register entry.

