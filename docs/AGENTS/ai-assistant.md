<!-- Split out of AGENTS.md, which is the always-loaded file (CLAUDE.md is `@AGENTS.md`).
     THIS file is NOT auto-loaded — open it when you work on this subsystem.
     Same conventions: ★ = a non-obvious rule, ★★ = has already caused a bug,
     ★★★ = has caused the same bug more than once.
     `npm run docs:symbols:check` gates this file exactly as it gates AGENTS.md:
     it proves a backticked NAME is real, never that a CLAIM about it is true.
     Every claim here was true when written and some have outlived their code —
     grep before relying on one, and correct what you disprove in the same commit. -->

# AI Assistant

[← AGENTS.md](../../AGENTS.md) · [doc set](../../AGENTS.md#the-doc-set--what-lives-where)

### AI Assistant

- **Consent dialog:** `AiConsentDialog` (`ai-consent-dialog.tsx`), opened from Settings → AI Assistant for the
  interactive and the background consent level, lists that level's rows of `AI_DATA_PATHS`
  (`ai-disclosure.ts`), the one table docs/security.md also lists. **Policy block:** it names an organisation AI-usage
  policy in its last bullet, a link and a required checkbox. Owner and link come from ONE resolver,
  `resolveAiPolicy` (`ai-policy.ts`): a `NEXT_PUBLIC_AI_POLICY_ORG`/`_URL` build value, then
  `settings.ai.policyOrgName`/`policyUrl` (Settings → AI Assistant, `ai-policy-fields.tsx`), then
  **nothing — there is no built-in default.** `undefined` = never set, `""` = cleared: both resolve
  to no owner → neutral wording (`aiPolicyOwnerFallback`), no link → the whole block drops out and
  Accept needs no checkbox. ★★ A link is used only when it was actually configured, by the
  deployment or in Settings — never inferred from the owner; a configured owner with no link of its
  own gets NO link, and Settings explains it under the link field (`aiPolicyUrlNoBuiltin`). The two
  `NEXT_PUBLIC_AI_POLICY_*` build variables are therefore the only way a deployment ships with a
  policy step already in place. A `NEXT_PUBLIC_AI_POLICY_URL` that is not https is ignored and
  reported (`urlEnvRejected`).
  ★★ The link becomes an `href`, so only an `https:` URL ever leaves the resolver (`isSafePolicyUrl`);
  the sanitizer only length-caps, so do not judge the URL anywhere else.
- **Where the data goes follows the route.** The texts that name the destination — the dialog's two
  data lead-ins, its key bullet, the key note in Settings → AI Assistant and the AI Help entry — come from
  `AI_DESTINATION_KEYS` (`ai-disclosure.ts`), one set per `AiRoute`, read through `aiDestinationKey`
  (`currentAiRoute()`); Help swaps the body in `helpEntryBody`. ★★ Never render one of those keys
  directly: on a gateway deployment the direct text ("directly from this browser to api.anthropic.com")
  would be false. A wording change re-pins `DESTINATION_PIN` (`ai-disclosure.test.ts`) and does NOT
  bump `AI_DISCLOSURE_VERSION`: consent already records its route (`isConsentCurrent`), so a route
  change re-asks by itself. Deployment-side settings: `docs/security.md`; operating: `docs/RUNBOOK.md`.
- **Wire layer:** `chat-panel.tsx` is the React surface; the non-React WIRE LAYER (Anthropic protocol types
  `TextBlock`/`ContentBlock`/`SystemBlock`/`ApiMessage`/`DisplayItem`, `callClaude`, `buildSystemPrompt`,
  `systemBlocksText`, `stringifyResult`) lives in pure i18n-free `chat-api.ts` — import
  from there, NOT chat-panel. One send's round-trip loop (requests, tool calls, the staging gate and
  its card, the max_tokens continuation) is `runChatSend` in plain `chat-send-loop.ts`, and the mapping of a
  thrown send to what the chat shows is `chatSendErrorOutcome` in `chat-send-errors.ts`; the panel builds the
  send before the loop and applies the outcome after it. File-attachment reading/classifying/extracting is a separate pipeline,
  `ingestFile`/`ingestBytes` in `attachment-ingest.ts`, shared by chat-panel and the wizard's
  Step0ImportPanel (`readAttachmentData` used to live in `chat-api.ts`; it was retired when that
  pipeline was unified). `buildSystemPrompt` returns `SystemBlock[]`, NOT a string.
  ★★ **Every Anthropic request leaves through `ai-transport.ts`** (`postAiMessages` for Messages — `callClaude`
  and the forced-call envelope `postOnce`; `getAiModels` for the model list). Before EACH send it asks
  `GET /api/ai/status` (`confirmAiDeployment`): off, invalid, a route other than the page loaded with, or no
  answer at all throws `AiDeploymentError` and NOTHING is sent — an unconfirmed setting never falls back to a
  direct call. ★★ The answer also says `peopleForced` (`AiStatus`: `ai-people` in AIPM_DISABLED_INTEGRATIONS, read
  per request), because the page-load copy (`IntegrationSwitchesSync`) never sees a lock added later: an answer
  without it is unconfirmed; when true, `confirmAiDeployment` folds it into the page's forced state
  (`addDisabledIntegration`) and `postAiMessages` protects THAT send — an unprotected privacy becomes its
  projects' protected one through `ifForced` (`aiPrivacyFor`), the wizard loses its image exemption, and a
  privacy with no `ifForced` is refused (review 4, M3). The Messages path protects the send; dictation
  (`stt-engine.ts`) discards the recording (§786), and `/api/stt` refuses too. ★ The BROWSER's own recognition (the
  web-speech dictation engine and voice commands) makes no request to this app, so each START asks the same route
  through `checkSpeechPeopleLock` (`speech-people-lock.ts`, §789; a lock the page already knows refuses without a
  request). It reads `peopleForced` ALONE (AI off does not stop built-in speech) and fails closed: no trustworthy
  answer, or none within `SPEECH_PEOPLE_LOCK_TIMEOUT_MS`, starts nothing. A stop, second click or unmount while the
  check is out cancels it; silence-gap restarts within one hold are not checked again. ★ One status request per send, so: the chat makes one per `callClaude` round (a reply with tool
  calls takes up to `maxChatTurns` rounds, `DEFAULT_MAX_CHAT_TURNS` by default); a forced call one per `postOnce`
  (more than one when it falls back); a scheduled job two in the usual case (its `confirmDeployment` before the run,
  then its analysis's `postOnce`). Reproduce the call sites:
  `grep -rnE "postAiMessages\(|confirmAiDeployment\(|postOnce\(" src/app --include=*.ts | grep -v test`.
  ★★ **Time limit and retry (§798; policy in `ai-retry.ts`, no fetch there).** Each send is one ATTEMPT limited to
  `AI_REQUEST_TIMEOUT_MS` (5 minutes; a caller's shorter limit still wins: the digest 20 s, the key check 15 s). The
  transport reads the WHOLE reply body inside that window and hands the caller an in-memory `Response`, so a body that
  stalls after the headers still times out. A timeout is `AiTimeoutError` (message `aiRequestTimedOut`; a scheduled
  run records the token `ai-timed-out`) and is NEVER an `AbortError`, which every caller swallows as Stop; a caller
  signal that aborts first, or during the read, stays an `AbortError`. A 429, a 529, an Anthropic `rate_limit_error` /
  `overloaded_error` on a non-2xx answer, and the relay's `AI_RELAY_RATE_LIMITED` / `AI_GATEWAY_RATE_LIMITED` are
  retried (`isRetryableAiAnswer`), `AI_MAX_ATTEMPTS` (3) in all, after `retry-after` (seconds or an HTTP date;
  `parseRetryAfterMs`) or about 2 s then 4 s with jitter (`retryWaitMs`); a wait over `AI_RETRY_MAX_WAIT_MS` (60 s) is
  not waited and the answer goes back at once. A timeout, a network failure and any other status are never retried.
  ★ Before EVERY retry the transport re-runs `confirmAiDeployment` and the caller's `beforeSend` and redacts again
  on every attempt, so a consent revoked during a wait stops the send and no raw name goes out. ★★ Not always
  with the same privacy session: when the server forces people protection on an unprotected caller,
  `forcedPrivacy` calls `ifForced()`, which builds a new protected session for that attempt, and the reply is
  restored with the privacy of the FINAL attempt (`sentPrivacy` in `postAiMessages`), never the caller's. Stop
  ends a wait at once (`sleepAbortable`). The relay passes an upstream `retry-after` through (`passThroughHeaders` in
  `_relay.ts`, and on the gateway's own 429 -> 502 `AI_GATEWAY_RATE_LIMITED`). The chat shows the wait as "Claude is
  busy, trying again in N s…" (`onRetryWait` on `postAiMessages` / `callClaude`, countdown in `use-retry-wait.ts`);
  other features retry silently. ★ The message is shown by the AI features, not everywhere: the model list (`use-chat-models.ts`)
  falls back silently to the built-in list on any failure except `AiKeyCheckUnavailableError`, and the digest's own 20 s limit (`use-digest.ts`) keeps its existing silent handling.
  Route `direct` is the browser calling Anthropic as before (incl.
  `anthropic-dangerous-direct-browser-access`); route `gateway` posts to the same-origin relay
  (`/api/ai/messages`, `/api/ai/models`). The relay's own non-Anthropic-shaped failures become
  `AiGatewayError` / `AiDeploymentError` there, so they are never read as a key verdict; `aiTransportMessageKey`
  (`ai-errors.ts`) names them. `ai-transport-sites.test.ts` fails when another `src/app` file names the
  Anthropic host in code or fetches it. ★ Tests: `vitest.setup.ts` answers the status request with the
  direct state through `__setAiStatusRequestForTests` (`ai-status-request.ts`), so a fetch stub sees only the
  Anthropic call; a test of the check itself passes `null` to restore the real request.
  ★★ Anthropic checks the prompt-cache prefix in the fixed order **`tools` → `system` → `messages`**, and an
  entry is reusable only while the prefix is byte-identical from the very start — so per-turn content placed
  ANYWHERE before `messages` makes the WHOLE transcript uncacheable, not merely the one segment it sits in.
  `buildSystemPrompt` is now a thin composition of two builders: `buildStableSystemBlocks` (the STABLE
  half — itself two blocks: fixed instructions + the always-on guide text, `cache_control`-terminated,
  then the current view's guide text with no marker of its own — see the two-block bullet under
  "View-scoped AI prompts" below) and `buildTurnContext` (the
  volatile half — today, task count, current view/mode, … — returned as a plain string). `chat-panel.tsx`
  calls the two separately and sends the volatile half riding the OUTGOING turn's last message, never
  `system`, via `chat-cache-layout.ts`'s `buildWireMessages`; `buildSystemPrompt` itself (both halves in
  `system`) survives only for `inline-ai-edit-call.ts`, a one-shot call with no transcript to protect. See the
  "**THE CACHE BOUNDARY**" bullet under "View-scoped AI prompts" below for the full shape, and
  `chat-cache-layout.ts`'s own header for the Anthropic reference citations this rule rests on. Operating
  guides live in a global store (`operating_guides`, out of TABLE_NAMES) surfaced by ONE `useOperatingGuides`
  instance in task-manager, threaded to both ChatPanel (chat) and AiSection (editor).
- **App-feature guide:** view-scoped built-in operating guides that teach the assistant the APP's features
  (so it answers "how do I …?"). Source `lib/app-feature-guide.md` = `## Overview` (no marker → always-on) +
  per-view `## Title` each followed by `<!-- views: <AppView ids> -->`, each ending with a truthful `AI:` line
  (what it can/can't do via TOOLS — don't over-claim). `scripts/gen-operating-guide.mjs`
  `parseFeatureGuide(md, VALID_VIEWS)` (exported, pure) → emits `BUILTIN_FEATURE_GUIDES` (`builtin-app-overview`
  scope {} + `builtin-feature-<view>` scope {views:[…]}) into `operating-guide-builtin.generated.ts`. ★★ the
  generator's `writeFileSync` is inside `if (isMain)` — so a vitest `import { parseFeatureGuide }` does NOT
  rewrite the generated file (don't move the write to top level). ★★ the generator NORMALIZES its output to
  LF (`out.replace(/\r\n/g,"\n")`) and `.gitattributes` pins `operating-guide-builtin.generated.ts` to
  `eol=lf` — WITHOUT this the emitted file mixed CRLF (template-literal lines on a Windows autocrlf checkout)
  with LF (`JSON.stringify`), so `prebuild` regeneration showed phantom line-ending drift. Don't drop either.
  Prebuild regenerates; the
  `operating-guide-builtin.test.ts` sync-guard re-parses the md + `toEqual`s the committed array (drift fails
  CI; keep the test's `VALID_VIEWS` == the generator's, == nav-config `AppView`). ★ Adding a section: TAG it
  (`<!-- views: … -->`) with REAL AppView ids — `parseFeatureGuide` THROWS on an unknown id AND on an untagged
  non-Overview section. Seeded by `use-operating-guides` `builtinSeeds()`/`reconcileBuiltins()`: on every load
  it refreshes built-in content/name/scope but PRESERVES the user's `enabled`/`priority` (no toggle-clobber on
  upgrade); all built-ins undeletable via `BUILTIN_IDS`. `selectActiveGuides` loads overview + the current
  view's guide into the cached prompt prefix (view change re-caches that slice). Guide content is
  ENGLISH-ONLY (no i18n). Knowledge only — adds NO new AI tools.
- **Guides for the single-request AI actions (§701):** `GuideScope.targets` (over `AI_TARGETS` in
  `operating-guide.ts`) names the surfaces a guide reaches: the chat plus one id per single-request action.
  `forecastImport` (the budget forecast import's Claude route) was added by §500, read with
  `useActionGuideText` in `useForecastImport`; it ships no built-in guide. ★★★ ABSENT OR EMPTY MEANS THE CHAT ONLY
  (`guideTargets`): every guide stored before §701 has none, so reading it as "everywhere" would send all of
  them to every action. `selectActiveGuides` (chat) drops a guide that does not target `chat`;
  `selectActionGuides` / `actionGuideText` pick one action's guides — enabled, naming the target, in plain
  PRIORITY order (the number Settings shows, as the chat orders them; a new guide defaults to priority 10, so
  it already precedes the built-in action guides), within `ACTION_GUIDE_CHAR_CAP`, skipping a guide WHOLE. An
  unknown stored target id is dropped. Views/modes/modules are ignored for actions. `runForcedToolCall`
  appends the text after `system` via `guideText` (`withGuideText`) as its own LAST block, marked for
  caching only when the caller sets `cacheGuides`. `reconcileBuiltins` keeps a stored
  `scope.targets` on a built-in (the editor always stores explicit targets for one), so "Applies to" on a
  built-in survives the reload. ★★ CONSEQUENCE: a built-in action guide is stored with its seeded targets
  from day one, so editing a `<!-- targets: … -->` marker in `lib/ai-action-guides.md` reaches NEW stores
  only. `actionTargetsNotSentByGuide` drives the editor's "not sent to …" row note (over the cap, or crowded out);
  only the two batching runners set `cacheGuides`, because the cache lives ~5 minutes and a single request
  would pay the write premium for nothing. Unattended runs wait for the library: `ActionGuidesValue.ready` (false only
  while grounding is on and the guides are loading) gates the digest's auto-run (its effect re-runs on `ready`), and a REQUIRED `guidesReady`
  dep reaches the scheduled-job and insight-recommendation runners as their own `guidesReady` arg: a tick
  skips while it is false and each runner ticks once when it turns true (once per load; turning grounding on mid-load can add one harmless extra tick). ★ For the INSIGHT runner that tick usually does nothing at app open: the guides tend to arrive while the project is still loading (`loadPending`, so `enabled` is false), and its first run then waits for the interval or a visibility change, as before §701. Scheduled jobs and the digest do run as soon as the guides land: at app open the AI settings (a sealed key, decrypted async) usually arrive AFTER the local guide load, so the scheduled runner ALSO ticks once on its `enabled` false→true edge (provided its job list has loaded by then; otherwise the interval picks them up). That edge arrives in the SAME commit as the key its request needs, so both edge effects are declared AFTER every ref-sync effect (★★ declared above the `aiRef` sync, the edge tick sent the PREVIOUS commit's empty key: a 401 booked as the slot's failed run). The switch-on tick is safe there because its `enabled` never flips on project loads, and deliberately NOT copied into the insight runner. ★ `ready` is DERIVED in `useOperatingGuides` as "the source whose load last settled is the current one" (`loadedFor === config`), so a change of source (file mode → Turso once its token unlocks) reads not-ready until the new source's load SETTLES — success or failure, a failed load keeping the previous library (fail-soft); a refresh superseded by a save does not count, and every save refreshes in `finally`, saved or not, so `ready` cannot stick at false; the chat composer's `guidesPending` (§76) inherits that. ★ Keyed on
  `guidesReady`, NOT on `enabled` — the insight runner's `enabled` flips on every project load (§548), so a
  re-tick on it would add a billed round per project switch. Each runner sets `cacheGuides` only when its
  tick sends more than one request. User-started actions do not wait.
  ★★★ **HOW A CALLER GETS THE TEXT DEPENDS ON WHERE IT RUNS.** `AiProviders` (`action-guides-context.tsx`) is
  rendered in task-manager's RETURNED JSX, so it wraps task-manager's CHILDREN only. A hook rendered inside a
  panel reads `useActionGuideText(target)`; a hook called in TASK-MANAGER'S OWN BODY (`useWbsPlan`,
  `useMeetingReportActions`, `useAiOrchestration`, `useInsightRecommendations`) would read the empty default
  there and silently send nothing — those take a REQUIRED `guides` dep and use `useGuideTextFrom`. Only a test
  through the real TaskManager sees the difference (`task-manager.action-guides.test.tsx`); a hook-level test
  that mounts a provider passes either way. ★★ Inline edit carries NO chat guides in production: both callers
  (`use-tasks-inline-ai-edit.tsx`, `use-entity-inline-ai-edit.tsx`) pass `guides: []`, so `callInlineEdit`'s
  chat path builds nothing. Its `inlineEdit` guides are read INSIDE `useInlineEntityEdit` with
  `useActionGuideText` and passed as `guideText` — threading them through `guides` would reach nothing, and
  passing the full library there would start sending the chat guides too. Built-in action guides come
  from `lib/ai-action-guides.md` (`<!-- targets: … -->`, `parseActionGuides`, `VALID_ACTION_TARGETS` mirrors
  `AI_TARGETS` minus chat — pinned by `operating-guide-targets.test.ts`). The settings size warning counts
  chat guides only.
- **AI model picker:** `CHAT_MODELS` (`settings-types.ts`) is the SINGLE source for the dropdown; `ChatModel` is widened to
  `string` (open — pick any live model), sanitized on load by `/^claude-[\w.-]+$/` (≤64 chars, else `defaultAiConfig.model`).
  `use-chat-models.ts` `useChatModels(apiKey, ai, currentId)` → `{options, loaded}` fetches Anthropic
  `GET /v1/models?limit=1000` (only while `isInteractiveAiAllowed(ai)` — switch on AND current interactive consent;
  no request reaches Anthropic before consent) browser-direct through `fetchAnthropicModels` (`anthropic-models.ts`, shared with
  the §650 start-up key check; live `claude-*` newest-first; key never logged). ★★ v0.165: NO
  offline pre-fill — `buildModelOptions(reg, live, currentId, {registryAsBase:false})` keeps the dropdown EMPTY
  (bar the current selection, still registry-labelled) until a live poll SUCCEEDS; `loaded` gates the
  `aiModelNeedsKey` hint (`ai-section.tsx`), which for a key that is PRESENT but refused shows the key message
  instead (§650, below). Pure
  `chat-models.ts` `buildModelOptions`/`isValidAnthropicApiKey` (format `sk-ant-…`). ★ the AI key seals only when
  format-valid and is DISCARDED on blur with a toast (`ai-section.tsx`).
- **The organisation key restriction (third route, `relay`):** `AIPM_AI_ORGANIZATION_ID` (optionally `AIPM_AI_WORKSPACE_IDS`), parsed by `ai-key-restriction-config.ts` (`readAiKeyRestriction`; reasons `org-id`, `workspace-ids`, `workspaces-without-org`, `misspelled-setting` — the last for any non-blank variable that `isMisspelledRestrictionEnv` flags (its name, upper-cased, starts with `AIPM_AI_` and contains `ORG` or `WORKSPACE`, and is not exactly one of the two real names; read from the env's listed keys, so a real name set in another case is caught on Windows too, where lookups ignore case), checked first and even beside valid correctly spelled settings, so a typo cannot leave a deployment silently unrestricted; the organisation id is a UUID, compared in lower case, and each workspace id is `wrkspc_` plus letters and digits, kept and compared exactly because its case matters), make `AiRoute` `"relay"` when no gateway URL is set; a gateway URL, valid or not, keeps `"gateway"`. Both routes post to the same-origin `/api/ai/*`; the CSP drops `api.anthropic.com` whenever the restriction is set or invalid, and `/api/ai/status` carries only `keyRestricted`, never an id. Any invalid setting, the gateway's or the restriction's, refuses every call, and with both invalid the restriction's reason is reported. The relay (`src/app/api/ai/_relay.ts`) runs the key check (`src/app/api/ai/_key-check.ts`, `createKeyChecker`) before forwarding: a free `GET /v1/models?limit=1` with the caller's key through the same upstream, reading `anthropic-organization-id` and `anthropic-workspace-id`. Through a gateway it sends `cf-aig-skip-cache: true`. Verdicts: pass (cached for `KEY_CHECK_DEFAULT_PASS_TTL_MS`, 15 minutes counted from the upstream check, never refreshed by a hit — so a key in constant use is still re-checked; also dropped at eviction at `KEY_CHECK_DEFAULT_MAX_ENTRIES` or when the restriction changes; eviction is least-recently-used — a cache hit moves its entry to most recent, for every kept kind, without touching the time the verdict was reached), `403` `AI_KEY_WRONG_ORGANIZATION` / `AI_KEY_WRONG_WORKSPACE` (cached `KEY_CHECK_DEFAULT_REFUSAL_TTL_MS`; with a workspace list set, a 2xx with NO `anthropic-workspace-id` header is a key not tied to a workspace and gets `AI_KEY_WRONG_WORKSPACE`), `503` `AI_KEY_CHECK_UNAVAILABLE` (any other answer than 2xx, 401 or 403 — a 3xx, 404, 429 or 5xx among them —, a network error, a pre-flight not finished within the overall `KEY_CHECK_DEADLINE_MS` (30 s from send to verdict, injectable as `deadlineMs`; data trickling in does not extend it, unlike the socket idle timeout `KEY_CHECK_TIMEOUT_MS`, 10 s without data, kept shorter than the deadline so it can fire first; the deadline is cleared on every exit), or a 2xx with no organisation header, or with an empty or repeated header; never cached, nothing forwarded), and Anthropic's own 401/403 passed through unchanged (the 401 is remembered for 60 seconds by the key's hash, `KEY_CHECK_DEFAULT_REJECTED_TTL_MS`, so a junk key does not send a pre-flight on every call; the 403 never is). The scheduled runs and the insight runner treat an `AiKeyCheckUnavailableError` as transient (nothing is recorded; the claim is released, or the tick ends), so `ai-key-check-unavailable` is not a report token. A 401/403 that is not Anthropic's own answers `502` `ai-gateway-rejected` only when a gateway token is set (it is then the gateway refusing its token); with no token — the direct relay, or a gateway without one — `findingFrom` makes it unavailable, `503` `AI_KEY_CHECK_UNAVAILABLE`, never cached. Concurrent checks for one key (and one `anthropic-version`) share one pre-flight; at most `MAX_PREFLIGHTS_IN_FLIGHT` (32) distinct pre-flights run at once (a coalesced caller takes no slot, and a slot is freed however its pre-flight ends), and a new one asked for at the cap is not sent and answers `503` `AI_KEY_CHECK_UNAVAILABLE`, which the user sees as "could not be checked, try again"; only an HMAC-SHA-256 of the key, under a per-process random secret, is held. In the browser `ai-transport.ts` turns the two 403s into the key verdicts `refused-organization` / `refused-workspace` (messages `aiKeyWrongOrganization`, `aiKeyWrongWorkspace`) and the 503 into `AiKeyCheckUnavailableError` (`aiKeyCheckUnavailable`, "try again", not a verdict on the key: the banner never shows it; Settings → AI Assistant shows it beside the key field when the model list hits it (`useChatModels`' `checkUnavailable`), and each feature shows it as its own failure, the token-keeping hooks through `aiFailureToken`). There is no client-side pre-send block: the server refuses from its cache. ★ `confirmAiDeployment` compares BOTH `route` and `keyRestricted` with the page's state and throws `AiDeploymentError("route-changed")` on either mismatch: behind a gateway the route stays `"gateway"` when the restriction is switched, but the consent recorded the old setting. ★★ A gateway that drops the two answer headers makes every check unavailable and AI stays off; it cannot be combined with the restriction. Operating steps: [RUNBOOK.md](../RUNBOOK.md#restricting-ai-to-the-organisations-anthropic-keys-run-time-optional); the limits: [security.md](../security.md#ai-features).
- **The AI key verdict (§650):** `ai-key-status.ts` holds ONE in-memory verdict on the live Anthropic key
  (`unknown`/`ok`/`rejected`/`forbidden`/`unreadable`), reset when the key changes and NEVER persisted. It is
  reported at the ENVELOPES — `callClaude` and `runForcedToolCall` (2xx → ok, 401 → rejected, 403 → forbidden
  unless `classifyAiError` says limit) — and by `fetchAnthropicModels`, so a new AI feature routed through
  either envelope feeds it with no extra code. `useAiKeyCheck` (`use-ai-key-check.ts`, mounted once in
  `task-manager.tsx`) syncs the live key and runs one debounced `/v1/models` check per settled key in the main
  window, only while `isInteractiveAiAllowed(ai)` holds (switch on and a current interactive consent); a network failure never flags a key. The §567 probe reports an unreadable Anthropic key to the
  verdict instead of the generic toast. ★★ §717 — the chat's passphrase unlock puts the key in `session-ai-key.ts`, a page-only memory store, and
  `liveAiKey` (`settings-types.ts`) falls back to it, so every AI feature runs with it. A NEW AI feature gets its key
  from `aiKeyIfEnabled` (and gates on `isAiEnabled`), never from `settings.ai.apiKey`, or it reads "" behind a
  passphrase. ★ The call modules take the key they are handed: a fallback there bypasses the master switch. The
  store is never persisted, a reload drops it, and Settings clears it on an edit, on every removal of the
  sealed key and when AI is switched off (`clearSessionAiKey`).
  ★ A passphrase-wrapped key reads `""` in settings, so `chat-panel.tsx` calls `syncAiKey` with the key
  it UNLOCKS — any other surface that unlocks the key must do the same, or its reports are dropped as stale.
- **★★ Forced `tool_choice` is refused by some models.** Sonnet 5.5, Opus 5.5 and Fable 5.1 answer
  `tool_choice: {type:"tool"}` (and `"any"`) with a 400 `invalid_request_error` naming `tool_choice`, measured
  against the API on 2026-10-19; Haiku 5.5, Sonnet 5 and Opus 5 accept it. `runForcedToolCallWithStop` resends
  that one refusal with `{type:"auto"}` and remembers the model (`autoChoiceModels`), so every
  forced-call feature works on them with no per-feature code. ★ A LEARNED model (never a known one) is also
  kept on this device under `aipm-cockpit:auto-choice-models` — at most 20 ids, each matching a model-id shape,
  read once per page on the first forced call — so a reload does not pay the 400 again. All storage goes through
  `device-store.ts`; blocked or full storage leaves the learning session-only. It is app config: cleared by
  `clearAppConfig`'s `aipm-cockpit:*` sweep, never exported, and not one of recovery's `CONFIG_KEYS` (it cannot
  keep the app from starting). ★ Those three are known up front
  (`KNOWN_AUTO_CHOICE_MODELS`) and are asked with auto from the FIRST request, so the default model (Sonnet 5.5)
  pays no 400 round trip per feature per session; the learn-on-400 path stays for every other model. ★★ The auto request is plain first, and its tool input is checked
  against the tool's schema (`matchesSchema`, `ai-tool-schema.ts`): plain auto on Sonnet 5.5 returned the
  next-actions `actions` as a string full of tool markup in 8 of 8 replays of the app's request. A mismatch is asked
  once more with the tool in strict form (`withStrictTool`: `strict: true`, every object closed), which returned 8 of
  8 valid, and that tool stays strict for the session (`strictTools`). ★★ Strict is the FALLBACK, never the first try:
  the API refuses some schemas in strict form (`propose_project`, "'minimum' is not supported"; `propose_wbs_changes`,
  "Schema is too complex." after 108 s). On any 400 to a strict request the plain reply stands for the caller's own
  validation and that tool is never asked strict again (`nonStrictTools`). A reply without the tool call is still the
  `"parse"` error. Any other 400 is thrown as before. Don't add a model list: the API's own refusal is the signal.
  ★★ A reply cut at the output budget (`stop_reason: "max_tokens"`) is NOT a schema failure (§764): `postAuto`
  returns it as it is, with no strict re-ask and no `strictTools` flag, because its `{}` or partial input says
  nothing about the schema and a strict re-ask at the same budget is just as likely to be cut. The budget retry
  is `runForcedToolCallWithRetry(args, retryMaxTokens)`: on a cut it asks once more at the larger budget (a cut
  reply without the tool call included) and returns the last reply, whose `stopReason` the caller must still
  read — a second cut is that caller's `"parse"` failure, never a half answer. A 400 `invalid_request_error` on
  the retry (a model whose output cap is below the retry budget) leaves the first, cut reply as the result, and
  never marks a strict tool non-strict: that 400 says nothing about the strict form. Every
  forced caller whose answer can outgrow its budget is on it: committee report, insight recommendation, weight
  suggestion and scheduled-job analysis (4096 → 8192), RACI, task dedup and project proposal (4096 → 8192), WBS
  and allocation plans (8192 → 16384), and the digest narrative (1024 → 2048: its three sentences fit 1024, but a
  model asked with auto choice thinks first and can run out, as §763 measured). One is deliberately not: the
  forecast import (`forecast-import-call.ts` reports a cut as "too-large").
  Enumerate: `grep -rln "runForcedToolCallWithRetry(" src/app --include=*.ts | grep -v -e test -e ai-forced-call`.
  `AiKeyBanner` (`notifications.tsx`) and the Settings → AI Assistant notice read it through `useAiKeyStatus`; the
  banner's dismissal is cleared when the verdict leaves the bad states. ★★ Its "Open AI settings" action works in
  BOTH shells, by different routes: modern navigates to the Settings view at the AI section; classic has no
  Settings view (the classic-fallback effect bounces `"settings"` to chat), so `onOpenSettingsSection` opens
  the classic header's `SettingsMenu` popover instead (at the top — the popover has no sections). See
  `docs/AGENTS/ui-shell.md`'s settings deep-link bullet. ★ A new per-feature error surface should check `aiFailureMessageKey(err)` (`ai-key-status.ts`; or
  `aiFailureMessageKeyForToken` where a hook stores a string token, and then stores `aiTransportMessageKey(err)`
  itself as the token) BEFORE its generic or network message — otherwise a 401 reads as "couldn't reach Claude"
  again, and a switched-off deployment or a refused gateway reads as a connection problem. It returns the
  transport message ahead of the key message, then `aiModelUnavailable` for a selected model Anthropic does not
  know (`classifyAiError`'s `"model"` class: a 404 whose `error.type` is `not_found_error`; the relay's empty
  404 is an `AiDeploymentError` and a 404 without that type stays generic), and never turns a transport failure
  into a key verdict. `aiFailureToken` stores the model key too, so the token-keeping surfaces show it. The chat
  (`chatSendErrorOutcome` in `chat-send-errors.ts`) asks `aiTransportMessageKey`, `aiKeyMessageKeyForError` and `aiModelMessageKey` separately. The
  background insight runner (`use-insight-recommend-runner.ts`) ends its tick on the model class as on limit/auth, and
  a scheduled job records it as the `ReportErrorToken` `ai-model-unavailable`, shown as `aiModelUnavailable` in the
  reports view and the run history (an older version reads that token as a generic failure: its report decoder maps
  an unknown token to "error" and its run history prints the generic failed line). Besides `limit`, `401`/`403`,
  `parse`, `turso`, `storage-unreachable` and the fallback `error`, `toErrorToken` gives these AI failures a
  `ReportErrorToken` of their own: an unavailable model (`ai-model-unavailable`), a timeout (`ai-timed-out`, §798), a
  key the organisation key check refused (`ai-key-wrong-organization`, `ai-key-wrong-workspace`) and a GATEWAY
  failure (`ai-gateway-rejected`, `ai-gateway-error`, `ai-gateway-rate-limited`, and `ai-relay-rate-limited`, the
  relay's own per-caller limit, §806, a 429 the client reads as `AiGatewayError` so it is never shown as
  Anthropic's limit) — the full set is the `ReportErrorToken` union in `scheduled-reports-store.ts`. A deployment error (`AiDeploymentError`: off, invalid, changed route, unconfirmed) is
  transient — the run records nothing, keeps its period and retries on its next check.
- **Per-project setting overrides (`Workspace.settingsOverrides`, v0.190.42):** a "This project" Settings section
  (`settings-sections/project-overrides-section.tsx`, SectionId `projectOverrides`, hidden in popouts) overrides
  otherwise-per-device settings. SPLIT storage: POLICY overrides (nextActions/notifications/timezone) travel WITH
  the project = `Workspace.settingsOverrides` blob (storage-only, all 6 paths, gated `config===undefined &&
  hasAnyOverride`, EXCLUDED from exports — mirrors `timelogLinks`; `sanitizeSettingsOverrides`+`hasAnyOverride` in
  `settings-overrides.ts`; rides the SAME save/load wiring as `knowledgeItems` incl. the autosave-effect DEPS
  array). APPEARANCE overrides (density + showViewHints + tasksViewMode; theme/scheme EXCLUDED) = per-device-
  per-project `project-appearance-prefs.ts` (key `aipm-cockpit:project-appearance`, reactive via
  `subscribeAppearance`/`getAppearanceSnapshot` + `useSyncExternalStore`). ★ tasksViewMode: the Open Points
  pane's own Table/Board toggle is SCOPE-AWARE — while this project's appearance override is on it writes the
  project store (`saveProjectAppearance`), else device `setSettings`; the pane reads `effective.tasksViewMode`
  so an override no longer snaps back when toggled. Pure `resolveEffectiveSettings(device,
  policy, appearance)` (`settings-effective.ts`) merges OVERRIDE-else-DEVICE (partial-merge nextActions/
  notifications, whole-replace timezone/appearance); `useEffectiveSettings(projectId)` is the reactive hook. ★★
  CONSUMERS read EFFECTIVE (task-manager, through `use-next-actions.ts`: nextActions RANKING/`buildActionInput`; task-manager: reminders + timezone/today;
  workspace-section: density/showViewHints/world-clock) — the next-actions/timezone EDITORS stay DEVICE; no
  override ⇒ identical to before. ★★ the appearance store's projectId MUST be `portfolioCurrentId` (= tursoProjectId
  in Turso mode), NOT raw `registry.currentProjectId` — SettingsView + workspace-section must agree or the override
  lands under the wrong key in Turso portfolio mode (a caught review HIGH). The "This project" UI REUSES
  `NextActionsSection`/`Notifications`/`TimezoneSettingsSection` fed effective + an override-writing onChange (Timezone
  passes `hideDisplaySwitcher` — the device-only switcher flag can't be captured into the override).
- **AI `update_settings` tool (safe-subset, v0.190.41):** a write tool letting the assistant change
  a whitelisted slice of app settings on request — `dashboardDensity`, `showViewHints`, `tasksViewMode`,
  `enabledModules` (full desired set → `sanitizeFeatures`), and `nextActionsWeights` (each key coerced by the
  SAME `NEXT_ACTIONS_FIELD_COERCE` the settings UI + weight-suggestion flow use). Schema in `chat-tool-defs.ts`,
  routing in `chat-tools.ts` (`SettingsUpdateInput` + `updateSettings` on `ToolDispatcher`; the case throws if
  NO recognized field applied), patch in `chat-settings-patch.ts` (`computeSettingsPatch`), impl in
  `use-chat-dispatcher.ts` (reads `settingsRef.current`, applies via `args.setSettings` → persists through the
  normal `writeSettings` effect, `isReadOnly` popout-guarded). ★★ `enabledModules` is the one PROJECT write
  (§779): it also calls `setFeatures`, so it lands in `Workspace.features` and is saved with the project, not
  only in the settings mirror. Not undo-captured; logged once as `settings.updated` by the AI.
  `computeSettingsPatch` refuses, before any setter runs, a value that is not a list or a non-empty list naming
  no known module (`[]` is allowed and switches every function off; a mixed list keeps the known ids, echoed in
  `applied`, and names the unknown ones in `applied.droppedModules`; one judge, `judgeEnabledModules`, serves
  the write and the review card). ★★ The staging gate counts it: `isEntityWriteCall` (`chat-proposal.ts`) treats an `update_settings`
  call CARRYING the `enabledModules` key as a write, so one applies and two writes in a send go to review (owner
  decision 2026-10-24); a call without the key is a device-only write and stays exempt, like `set_language` — in a
  trusted send. ★★ AI-02: the count runs across the whole user send, not per model turn (`SendRecord.appliedWrites`,
  `chat-send-record.ts`, opened by `openSendRecord` from the full history); while an `image` or `document` block is
  anywhere in that history, or (§797) a tool result there or in an earlier turn of the send carried a Jira-synced
  row or an activity entry an integration wrote (`resultCarriesExternalText`, applied per turn by `markUntrustedByResults`), the send is untrusted and EVERY call that is not a pure read (`isPureReadTool`) stages
  alone, a version-checked update included (owner decision; `stagesWhenUntrusted`). The one exemption is
  `optimize_wbs`: it writes nothing and opens the WBS preview, which is its own per-item review. It FAILS CLOSED: a
  tool it does not know stages. ★★ Every tool that can stage must reach the card as a described line, never its bare
  tool name: the panel titles rows through `proposalTitles` with `cardRowTitle`, and the coverage test in
  `chat-proposal-describe.test.ts` runs a sample of every stageable tool through that pair in English and German; a
  new stageable tool goes red there until it has a sample and a line. ★ The forecast and project lines are DATA from
  the i18n-free describer (`forecastRowLine`, `projectRowName`) and translated in `chat-proposal-block.tsx`
  (`forecastRowTitle`); the same test fails a line that reads the same in German as in English unless every word of
  it is the row's own data. ★ A staging turn's reads run in place and get their real result, and so does
  `optimize_wbs` (`runsInPlaceWhenStaging`): the card holds only the turn's other calls, never a read row or the WBS
  call. And once a turn of the send has staged, a later turn stages nothing:
  its reads (`isPureReadTool`, `chat-send-record.ts`) run, every other call runs nothing and is answered with
  `PROPOSAL_PENDING_RESULT` (which speaks of the current reply only, since the rule is per send), and the loop continues so the model can reply; the card is never replaced unseen. A staged
  `set_language`, `set_filters` or device-only `update_settings` is described by `describeDeviceCall`
  (`chat-proposal-describe-device.ts`) into `DescribedRow.device` and titled by `deviceRowTitle`: the language by its own
  name, the filters as `filtersFromInput` (the write's own reader) leaves them, the settings as `previewSettings` judges
  them; "describes every stageable tool that is not an entity write" (`chat-proposal-describe.test.ts`) fails for a
  stageable tool with no description. A staged `create_document` or `update_document` is described by
  `describeDocumentCall` (`chat-proposal-describe-document.ts`) into `DescribedRow.document`, because its title
  alone cannot show an injected rewrite: the new document's block count, or the update's op kinds with counts and
  new title, plus the first `DOCUMENT_EXCERPT_CHARS` characters of the text it writes, as plain text the card renders
  as text. "every document write that stages carries what it writes" (`chat-proposal-describe.test.ts`) pins it. A
  staged functions change is
  described by `describeFunctionsCall` (`chat-proposal-describe-functions.ts`) into `DescribedRow.functions`: the
  card titles it with `functionsRowTitle` and lists the functions it turns on and off against `Workspace.features`
  (labels via the Functions picker's `moduleNames`), and a refused value shows as a rejection on the field.
  The block also lists the call's other settings ("Also sets …", keys as the tool names them, judged by the
  dispatcher's `previewSettings` against the live settings at staging; a settings change between staging and
  Apply is not re-checked, as settings carry no token, the same window as every untokened row) and says the change cannot be
  undone (no shortcut is named: neither Ctrl+Z/Cmd+Z nor the undo button reverses it); each row is described against the list an earlier functions row in the
  same turn leaves (`functions.before`), and `applyProposal` refuses a row whose `before` no longer matches the
  live `Workspace.features` (`getFeatures`) as a conflict (`FUNCTIONS_MOVED_ERROR`), so it never overwrites a
  change the card did not show. With two functions rows in one turn, unticking the first therefore refuses the
  second at Apply (it was described against the first's result); that is safe, and the card cannot warn beforehand. `get_app_state` reports `enabledModules`/`mode` from `Workspace.features`. ★★
  SECURITY: secrets / API keys / storage / integration config are DELIBERATELY unreachable — never widen this
  allowlist to a raw settings setter, and every value must stay routed through a validator/coercer. Guarded by
  `chat-tools.test.ts`.
- **AI write tools:** tool SCHEMAS (`TOOL_DEFS` + per-entity field-property helpers `taskFields`/`raidFields`/…
  + `ALL_RAID_STATUSES`) live in pure `chat-tool-defs.ts`; `chat-tools.ts` re-exports `TOOL_DEFS` (so
  `chat-api` imports it unchanged) and holds `runTool` routing + the `ToolDispatcher` type; tools are
  IMPLEMENTED in `use-chat-dispatcher.ts`. ★ The helpers it used to hold have been extracted for the
  800-line ratchet: the eight entity→summary projections to `chat-tool-summaries.ts` (RE-EXPORTED from
  `chat-tools.ts`, so no importer changed), the update path's coercions + patch builders + concurrency guard
  to `chat-tools-updates.ts`, and the `list_tasks` projection to `chat-tools-lists.ts` (those two are plain
  imports — a consumer wanting `ConcurrencyTokenError` imports it from `chat-tools-updates.ts` directly).
  Tasks/RAID/Changes/Milestones/Stakeholders all have create/update/delete; Resources now have create/get/update/delete + list
  (`create_resource`/`get_resource`/`update_resource`/`delete_resource`/`list_resources` — a task assigned to a
  name is NOT a directory entry; the AI must create the resource to populate the directory. `delete_resource`
  is filter-and-set with NO cascade — dangling `resourceId`/`ownerResourceId`/`resourceIds[]` refs are left as-is,
  mirroring the UI delete. Reference data — roles/disciplines/grades — has NO AI tools; assign a role via `roleId`).
  NEW entity write tool: add tool def (in `chat-tool-defs.ts`) +
  runTool case + `ToolDispatcher` method, then implement in the dispatcher `useMemo` — guard
  `if (args.isReadOnly) throw readOnlyError()` FIRST (popouts must not mutate), build the raw object and run
  it through the entity's `sanitizeX` (the SINGLE validator — `sanitizeRaidItem` enforces enums/dates/caps +
  per-category RAID-status defaulting), id = `mintId(kind, ref.current)` (session-scoped high-water mint, never
  reused), then update BOTH the ref AND
  call `setX` (ref keeps back-to-back tool calls consistent). `runTool` write cases use
  `requireId`/`patchWithoutId`, both of which now live in `chat-tools-updates.ts` (extracted from
  `chat-tools.ts` for the 800-line ratchet, not for a design reason). ★★ `patchWithoutId(input, kind)` takes
  the entity KIND as a second argument and strips THREE classes of key, not one: `id`, the control value
  `expectedToken`, and every field in that kind's `TOKEN_EXCLUDED` list. It has no whitelist — whatever the
  model emits is spread straight over the stored entity — so the strip is what keeps the ACCEPTED surface
  equal to the ADVERTISED one. `update_task` is the exception and does NOT use it: it goes through
  `buildPatch`, a whitelist, which drops any key it does not name. A NEW pass-through update tool that skips
  the strip reintroduces a false permit for exactly the excluded fields — see the concurrency-token bullet
  below.
  ★ R4 added THREE more: read-only `get_dashboard_snapshot` (live RAG + progress + EVM + budget rollup, via
  `ai-dashboard-snapshot.ts`) and read-only `list_allocations` (planner grid) — both with NO `isReadOnly`
  guard (reads) — plus the write tool `set_task_dependencies`. `get_dashboard_snapshot` is zero-arg;
  `list_allocations` takes an OPTIONAL scope (`resourceIds`, `periodFrom`/`periodTo`, §12) that
  `buildAllocationsSnapshot` validates coerce-or-drop and applies BEFORE the cell cap, so a narrow question
  gets a complete answer. With no argument its output carries no `scope` key — byte-for-byte the old dump. Derived data reaches the dispatcher as
  un-memoized GETTERS on `ChatDispatcherArgs` (`getDashboardModel`/`getBudgetRollup`/`getAllocationsSnapshot`),
  each read through its own ref so an unused read tool costs nothing per render. Build the getter in
  `use-chat-dispatcher-wiring.ts` beside the others; the allocations getter is built through `makeAllocationsSnapshotGetter`
  (in `alloc-plan.ts`), which is where scope forwarding is pinned. ★ This used to say the dep array "stays `[args.isReadOnly]`", which
  is no longer true — it is `[args.isReadOnly, documentTools]`, because `documentTools` is a REAL dep rather
  than a ref-routed value (a `useMemo`'d object captured by the spread, whose identity must change when a
  popout toggles read-only). The RULE — route reactive values through refs, do not add them as deps — is
  what survives; verify the literal array in `use-chat-dispatcher.ts` rather than trusting a quoted one.
  ★★ **REPLACE-SEMANTICS TOOLS: OMISSION MEANS DELETION.** `set_task_dependencies` replaces a task's whole
  predecessor list, so it is one of the tools where what the model LEAVES OUT is destroyed (the other known one is
  `update_forecast_scenario` with `changes`, in "Forecast tools" below; `runTool` carries the first,
  `runForecastTool` the second) (`update_task` is a patch — a sloppy model can only overwrite what it names). The handler takes an undo
  capture (one `task.updated` entry, after its early returns), but only a user who notices the loss will
  undo it. Two guards are mandatory and any FUTURE replace-semantics tool needs
  both: (1) a wholly-refused write (every proposed entry rejected, e.g. all cyclic) must leave the stored list
  UNTOUCHED — writing the empty result deletes the existing graph while the model reports only "I couldn't add
  that"; (2) every real write returns `removed[]` (prior minus applied) so a model that sends only the NEW entry
  instead of the full list cannot delete the rest invisibly. Validate the array-ness at the TOOL boundary
  (`chat-tools.ts` throws, mirroring `requireId`), not in the pure resolver — a non-array must never be treated
  as "clear all". ★★ `update_forecast_scenario` (§502) meets the two guards its own way: a refusal from `checkToolDraft`
  THROWS before any setter runs, so a wholly-refused `changes` writes nothing, and a real write returns
  `removedRows` (`countRemovedRows`, the stored rows against the trimmed rows it stores). ★ TEST TRAP: `expect(getX(id)?.field ?? []).toEqual([])` against a fixture that never had the
  field passes whether the code preserves or erases. Seed a real prior value and watch the test FAIL first.
- **Optimistic concurrency on the token-guarded write tools:** every entity `update_*` tool except
  `update_settings` and `update_document`, plus `set_task_dependencies` and `escalate_raid_item`, each REQUIRING an
  `expectedToken` input beside `id`. Enumerate them rather than trusting a count — `TOKEN_REQUIRED_TOOLS`
  (`chat-proposal-apply.ts`) is derived from the schemas.
  ★★ `escalate_raid_item` (§515) is the APPEND-ONLY escalation write. `update_raid_item` refuses `escalations`
  (`RAID_FIELD_GUARDS`); this tool adds exactly one entry through the SAME `planEscalation` → `buildEscalationRecord`
  pair the Next-actions Escalate CTA uses, as one functional `setRaid` with undo capture and a `raid.escalated` row
  (`escalateRaid`, `use-register-tools.ts`). Its note is authored "AI created" (`aiEscalationNoteAuthor`, a stored
  `authorName` with no `authorResourceId`). It sends no mail and takes no resource id (the recipient links by
  e-mail, `resolveEscalationRecipient`). Its token is what refuses a second escalation from the same read.
  ★★ Undo reverts the entry, the note AND the severity step: the capture is a FIELD PATCH (`captureFieldPart`) over
  exactly the fields the op writes, so the whole-row `WRITE_THROUGH_FIELDS` rule (open-followups §50) does not keep the
  note. Arrays three-way merge (`mergeFieldValue`), so a human note added after the escalation survives its undo — which
  holds only because each array end is an APPEND WINDOW (`appendPatch`): never `undefined`, and never the whole stored
  log, because `mergeArray` reverts wholesale when an end is `undefined` or holds duplicate entries, deleting that note.
  The note echo names the recipient (`describeEscalation`); the address appears only when no name is known.
  ★★★ **ENUMERATE THE GUARDED SET BY WHAT A SCHEMA ADVERTISES, NEVER BY THE `update_*` NAME.** The seventh
  is why: `set_task_dependencies` is a WHOLE-LIST REPLACE of `dependencies` — a field that IS in
  `CSV_COLUMNS`, is NOT in `TOKEN_EXCLUDED.task`, and comes straight from model input — whose own schema
  tells the model to `list_tasks` first, i.e. to perform exactly the read-reason-write sequence the token
  exists to make safe. It shipped unguarded through the slice that introduced the token, because every
  enumeration (this bullet, the carve-out comment in `ai-entity-token.ts`, and the anti-vacuity case in
  `ai-entity-token.test.ts`) keyed on the NAME. The companion case in that test file now enumerates every
  tool carrying `expectedTokenField`, which is a property of the tool rather than of its name. `runTool` resolves the row, re-derives the token from it with
  `entityToken(kind, row)` (`ai-entity-token.ts`) and throws a `ConcurrencyTokenError` on mismatch — and on
  ABSENCE. Before this, an `update_*` call was an id plus a patch with NO staleness check of any kind: the
  model's write silently overwrote whatever a human, a background sync or a second tab had done in the
  meantime.
  ★★★ **THE TOKEN IS DERIVED, NOT STAMPED, AND THAT IS THE DESIGN.** The obvious alternative —
  `Task.localModifiedAt`, which already exists and is already described as sync-conflict bookkeeping — was
  rejected: a stamp is only as good as the set of writers that remember to set it, and a write path that
  forgets leaves the field UNCHANGED after a real edit. The guard then compares two identical values,
  concludes nothing moved, and permits the exact overwrite it exists to prevent — a false PERMIT, which is
  the dangerous direction. `entityToken` instead hashes the entity's own content through the byte-stable
  CSV projection (`CSV_COLUMNS`/`fieldToString` and their five peers), so a change by ANY writer, including
  write paths added years from now, is visible by construction.
  ★★ CONSEQUENCE worth recognising rather than debugging: adding a column to any `*_CSV_COLUMNS` array
  invalidates every outstanding token for that entity at once, because the projection changed. Safe
  direction — a stale token is refused, never silently accepted — but it looks like a burst of spurious
  conflicts right after such a change.
  ★★ `TOKEN_EXCLUDED` (per entity) holds the bookkeeping columns left OUT of the hash — `localModifiedAt`,
  `lastSyncedAt`, `outlookEventId`, `inquiriesSent`, `noteLog`. A field may be excluded ONLY if no `update_*`
  tool lets the MODEL choose its value; excluding one the model can set reintroduces a false permit for
  exactly that field. "Lets the model CHOOSE" is load-bearing and every shorter wording of it has been
  false — the handlers themselves stamp `localModifiedAt` over the patch, and `send_inquiry` and
  `set_task_dependencies` write excluded fields too. In every such case the EXCLUDED FIELD's value is
  computed by the app, so the token is deliberately blind to THAT FIELD: what is lost is a counter or a
  timestamp, never a field of content.
  ★★★ THAT IS A STATEMENT ABOUT THE FIELD, NOT ABOUT THE TOOL, and reading it as a clearance for
  `set_task_dependencies` is precisely what left that tool unguarded for a release — it also writes
  `dependencies`, which is token-COVERED and model-supplied. See the guarded-tools note above.
  `ai-entity-token.test.ts` asserts the exclusion set is disjoint from what the tools ACCEPT, driving the
  real dispatch path rather than the advertised schema.
  ★★ NOT-FOUND IS RESOLVED BEFORE THE TOKEN, structurally rather than as a preference: the token can only be
  derived from the stored row, so there is nothing to compare until the row is in hand. It is also the better
  error — a deleted entity reports "not found" instead of "changed since you read it", which would send the
  model re-reading a row that is gone.
  ★★ ABSENCE IS REFUSED, not read as "skip the check": otherwise a model bypasses the guard by omitting one
  field, and the guard protects only the callers that already cooperate. `required: ["id", "expectedToken"]`
  in the schema is ADVISORY — nothing in the API rejects a call that omits it, so `requireToken` on the
  ACCEPTED surface is the actual enforcement. The advertised field (`expectedTokenField`) is declared beside
  `requireToken` in `chat-tools-updates.ts`, not in the schema file, so the two cannot drift.
  ★★ FIVE new row getters on `ToolDispatcher` exist ONLY to derive the token and are never a model-facing
  read: `getRaidRow`/`getChangeRow`/`getMilestoneRow`/`getStakeholderRow` (`use-register-tools.ts`) plus
  `getResourceRow` (`use-chat-dispatcher.ts`). The SUMMARY projections the model actually reads
  (`listRaid`/`get_resource` and their peers) cannot substitute: they drop the rich fields an edit is most
  likely to touch (`description`, `mitigation`, …), so a token hashed from a summary would be a false permit
  for every dropped field. Tasks need no such getter — `getTask` already returns the stored row.
  ★ MATCH ON `ConcurrencyTokenError`, NEVER ON ITS MESSAGE. Both messages are model-facing recovery
  instructions returned as a `tool_result` and may be reworded at any time. The type exists so a caller can
  tell "refused, nothing was written" apart from every other tool failure — see the insight-replay note below.
  ★ TWO write tools are deliberately NOT token-guarded, and both are named in `NOT_TOKEN_GUARDED` in
  `ai-entity-token.test.ts` (whose exhaustiveness case turns red if the field is spread onto either):
  `update_settings` is not an entity with a projection, and `update_document` persists as a meta-blob with no
  CSV projection, so `entityToken` structurally cannot cover it — documents carry their own per-block
  optimistic concurrency instead. ★★★ **THAT EXEMPTION IS NOT A HOLE, AND THIS LINE SAID IT WAS** (it read
  "through `DocOp`'s `expect`, which is currently NOT advertised on the tool schema" — true when written,
  false since 2026-09-03, `docs/open-followups.md` §349). `update_document` now REQUIRES a per-block
  `expectHash` on `replace`/`delete`/`move`, refused on absence or blankness at the tool boundary
  (`requirePayload`) in the same spirit as `requireToken`; `get_document` hands out a
  parallel `blockTokens` array to satisfy it.
  ★★ NOT "exactly as `requireToken` refuses the entity tools". `requireToken` covers every entity
  `update_*` tool (all but `update_settings`) plus `set_task_dependencies` through
  `requireTaskWriteToken`; enumerate them rather than trusting a count with
  `awk '/case "/{c=$0} /requireToken\("|requireTaskWriteToken\(/{print c}' src/app/chat-tools.ts`.
  And `requirePayload` is STRICTLY STRONGER, not a mirror: `requireToken` tests
  `typeof sent !== "string" || sent.length === 0`, so `"   "` is ACCEPTED and then fails a layer down
  as "changed since you read it" — the misleading-reason failure `requirePayload`'s own trim exists to
  avoid.
  ★★★ THE TOKENS DO NOT SURVIVE THE WRITE THEY GUARD, and nothing hands out fresh ones:
  `DocumentUpdateResult` carries no tokens, so after any applied op every token the model still holds
  for a changed block is stale and every index at or after an insert/delete/move has shifted. The
  protocol is to re-read with `get_document`, and the `update_document` tool description is the only
  place the model is told so. ★★ The MECHANISM differs and that is deliberate: a HASH
  (`blockToken`), not the full-block `expect` echo, because `blockChanged` is structural `deepEqual` and a
  model cannot reproduce rich HTML byte-for-byte. ★ The ENGINE (`document-ops.ts`) stays permissive on an
  absent `expectHash` — the hand block editor shares those arms — so the strictness lives at the tool
  boundary alone.
  ★★★ **THE READ PATH EMITS THE TOKEN, AND IT RIDES EVERY ROW.** Eight read tools carry an `expectedToken`
  field: `get_task` and `get_resource` on the returned object, and `list_tasks` / `list_raid` / `list_changes`
  / `list_milestones` / `list_stakeholders` / `list_resources` on EACH ROW. `withToken` / `withRowTokens`
  (`chat-tools-lists.ts`) attach it; `patchWithoutId` strips it back off on the write, so a model may echo a
  read row straight into an `update_*` call. ★★ IT HAD TO RIDE THE LIST, and that is not a convenience:
  RAID, changes, milestones and stakeholders have NO `get_*` tool at all (`grep -oE 'name: "get_[a-z_]+"'
  src/app/chat-tool-defs.ts` returns `get_task`, `get_resource`, `get_app_state`, `get_dashboard_snapshot` —
  no register among them), so attaching the token to single-entity reads alone would leave four of the six
  guarded entities permanently unwritable. ★★ ADJACENCY OVER A SIDECAR MAP: an `{id: token}` map beside the
  rows would ask the model to pair a token with a row through a second structure, and every mispairing it
  makes is a token that is valid for SOME row and wrong for THIS one. ★★★ EVERY TOKEN IS DERIVED FROM THE
  FULL STORED ROW, NEVER FROM THE ROW THE MODEL SEES — that is why `withToken` takes the two as separate
  arguments and why the five row getters below exist. Deriving from the `*Summary` (or, for `list_tasks`,
  from the markup-stripped item) is a false PERMIT for every field the projection drops, and it is the
  easiest way to reintroduce the defect the whole guard exists to stop.
  ★★ THIS GAP SHIPPED ONCE AND THE ROUND TRIP IS WHAT NOW PINS IT. The guard landed with every refusal
  tested and NOTHING asserting that a read hands out a token the write accepts, so every chat-driven
  `update_*` was refused for want of a value the chat path never produced — a full green suite over a
  permanently broken write path, unrecoverable because the token is a 16-hex hash of an internal projection
  no model can compute. The "the read path hands out a token the write path accepts" block in
  `chat-tools.test.ts` reads through each of the eight tools, takes the token OUT OF THE RESPONSE and spends
  it on the matching update, for every guarded entity (list them with
  `grep -oE 'FRESH_[A-Z_]+_TOKEN' src/app/chat-tools.test.ts | sort -u`). ★ Its `toBe(FRESH_*_TOKEN)` lines are not redundant with
  the write succeeding: a bug deriving BOTH halves from the summary would round-trip perfectly.
  ★ RESPONSE COST, measured over the 14 tasks of `sample-workspace-small.json`: `list_tasks` is **10673**
  bytes with tokens against **10183** without and **12153** before the envelope/slimming projection — so the
  token gives back about a quarter of that saving (~35 bytes per row, net −12.2% rather than −16.2%).
  ★★ SUPERSEDED ON THE ABSOLUTE FIGURES 2026-09-09 — THE RATIO CLAIM ABOVE STILL HOLDS, THE TOTALS DO NOT.
  Dropping the note log from the list path (the envelope bullet below) took that same 14-task response from
  10671 to **7909** bytes, so `list_tasks` no longer costs 10673 anywhere. Re-running the pre-drop code today
  gives 10671, two bytes off the number above — near enough to confirm it, not near enough to pretend it was
  re-derived. Read all three of those numbers as the record of what the row token cost when it landed.
  ★ `withRowTokens` does one `find` per row via the full-row getter. Stated, not optimised: these registers
  are project-scale, and an id→row Map per call buys nothing at that size.
  ★★ THE TWO IN-APP CALLERS DIFFER IN *WHEN* THEY DERIVE, and in both cases that is the whole design.
  (1) Inline "Ask Claude" edit takes the token in `submit`, from the SAME object serialized into the prompt,
  so the window it covers is the AI round-trip PLUS the user's read of the preview and their click on Apply
  (`use-inline-entity-edit.ts`). (2) Insight recommendations stamp it when the proposal is STORED
  (`stampRecommendationTokens`, `insights/recommend-tokens.ts`), but from an entity snapshot each generator
  reads BESIDE THE PROMPT (`snapshotEntities`, §350) — so it covers the model round-trip AND the days a
  background-generated recommendation can sit unreviewed. Before §350 the background runner stamped from the
  arrays live at answer time, which already held any mid-flight edit. ★★★ Deriving in EITHER
  case at APPLY time — the obvious-looking simplification — is VACUOUS BY CONSTRUCTION: you would compare a
  token against the very read it came from, so `requireToken` could never refuse. That is not a weaker guard,
  it is no guard, reported as protection.
  ★★ A REFUSED INSIGHT REPLAY MUST NOT ADVANCE THE INSIGHT. `use-insight-recommendations.ts` counts stale
  refusals separately from hard failures: when nothing committed and every failure was a refusal, the insight
  is left where it was and the recommendation stays `proposed` (toast
  `insightRecommendationStale`), so the user can regenerate against the moved data; a mixed run still advances
  but reports `insightRecommendationStalePartial`. ★ Since §534 a call whose every field the review modal
  rejected is not sent at all (`stripRejectedFields`) and joins that no-write case: with nothing committed
  and no hard failure the insight is left where it was, toasting `insightRecommendationAllRejected` unless a
  stale refusal also occurred, in which case the stale message wins. The unconditional advance-on-failure rule exists because a
  failed call MAY have committed and a retry would duplicate `create_*` entities — a `ConcurrencyTokenError`
  is thrown before the dispatcher is reached, so that reasoning does not apply to it, and folding it in makes
  a correctly-refused recommendation silently unretryable.
- **`list_tasks` returns an envelope, not a bare array:** `{items, total}`, plus `limit` echoed back ONLY when
  the caller passed a usable one (`listTasksEnvelope`, `chat-tools-lists.ts`). `total` is the count BEFORE the
  slice, so "how many tasks exist?" is answerable from ONE call even when the model asked for a page. `limit`
  is optional and untrusted — anything that is not a positive finite number is treated as absent, and an
  absent one returns everything, key for key as before, so no existing prompt sees a shape it was not written
  against. It used to be `return d.listTasks()`: the whole array, no total, every rich field in full.
  ★★ THE NARROWING TARGET IS `Task.description` AND `Task.noteLog`, AND NOTHING ELSE — do NOT restate this as
  "the seven rich fields were slimmed", which would be false. Every other entity list tool already projects
  through `chat-tool-summaries.ts` to a `*Summary` type carrying no rich HTML at all (reproduce:
  `grep -n "description\|mitigation\|noteLog" src/app/chat-tool-summaries.ts` returns nothing), so
  `list_tasks` was the ONLY tool returning full rows. `slimTaskForList` keeps every other field of `Task`
  untouched.
  ★★★ THE TWO ARE HANDLED DIFFERENTLY, AND `noteLog` IS NOT SLIMMED BUT DROPPED. `description` is projected
  through `htmlToPlainText`. `noteLog` is omitted from the list payload ENTIRELY: it was 37.8% of the
  STORED ROWS on a 140-task project — the largest field by a factor of five, though only 26.4% of what the
  list path was really sending, since that path already stripped each entry's markup (re-measured below) —
  while the operating guide told the
  model four times that it has no note tool, so the app was paying to ship data it had forbidden the model
  to use. ★★ An earlier cut projected each entry to a text-only shape and kept it on the list; that type and
  its projection helper were REMOVED rather than left callable, so a reader cannot restore the field by
  reaching for them. ★★ The capability was RELOCATED, not deleted — `get_task` returns the full note log
  with its HTML on demand, and its tool description carries the read-only constraint.
  ★★ ONLY THE LIST PATH IS NARROWED. `get_task` keeps full fidelity ON PURPOSE — an assistant about to EDIT a
  description needs the markup it is editing, and it is the list side that carries the volume justifying the
  projection. `chat-tools.test.ts` holds a control asserting `get_task` keeps the note log and the markup
  the list projection strips; without it, narrowing BOTH paths would satisfy every other assertion in that
  block.
  ★★ SIZE EFFECT, RE-MEASURED 2026-09-09 — THE INHERITED −16.2% IS NOT REFUTED, IT IS SUPERSEDED. That
  figure (12153 → 10183 bytes over the 14 tasks of `sample-workspace-small.json`) belongs to the EARLIER
  change — full rows to envelope-plus-projection, back when the note log was SLIMMED rather than dropped —
  so its "after" is THIS change's "before" and nobody should read it as today's cost. Today: the real
  response with row tokens over the same 14 tasks goes 10671 → **7909** bytes
  (−25.9%). At the projection level, before the envelope and the tokens, at 2.92 chars/token: small
  3479 → 2534, big 10641 → 7803, and the 140-task project 35793 → **26334** — a saving of **9459 tokens,
  26.4%**. Nothing pins any of these, no test asserts them, and every one moves with the sample.
  ★★★ 26.4% IS THE SAVING; THE 37.8% ABOVE IS THE RAW-ROW BOUND, AND THE TWO ARE NOT INTERCHANGEABLE. The
  bound is the note log's share of the STORED rows, which is what the spec measured (its 15719-token figure
  is the same arm — this run puts it at 42101 → 26334, −37.5%, on the 140-task project). But the shipped list
  path had ALREADY stripped each entry's html and kept its canonical text, so the drop removes the smaller,
  already-projected payload and the honest number is the one against that baseline. Quoting the bound as the
  saving puts it at 15767 tokens against a real 9459 — 67% too high.
  ★ Reproduce (scratchpad script, deliberately never committed): read `sample-workspace-<size>.json` directly
  rather than through `jsonToWorkspace`, which needs a DOM; map the rows through `slimTaskForList` and,
  for the old arm, through the pre-change copy of that same function recovered with
  `git show <sha>~1:src/app/chat-tools-lists.ts` (recovering it beats hand-copying the deleted projection,
  which is the step that would quietly re-introduce the raw-row arm as if it were the old one); compare
  `JSON.stringify(...).length`. The with-tokens arm calls `listTasksEnvelope` on each side instead.
  ★ The guide's denials went from FOUR to TWO in the same slice, and the survivors are the true ones: RAID
  and Changes really have no note access, because `chat-tool-summaries.ts` carries no note log at all
  (reproduce: `grep -c "noteLog" src/app/chat-tool-summaries.ts` returns 0). The two that were removed
  denied a capability `get_task` has always had.
  ★ `chat-tools-lists.ts` is pure and DOM-free: `htmlToPlainText` is regex-only and never reaches DOMPurify,
  so the module is safe to import from the tool layer, which runs in the browser and in bare node under
  vitest.
- **AI document tools (five):** `list_documents` · `get_document` · `create_document` · `update_document` ·
  `delete_document`. Schemas in `chat-tool-defs-documents.ts` (`DOCUMENT_TOOL_DEFS`, spread into `TOOL_DEFS`);
  routing + boundary validation in `chat-tools-documents.ts` (`isDocumentTool` → `runDocumentTool`, dispatched
  from `chat-tools.ts`'s `runTool`); the implementation is the `useDocumentTools` hook, wired in
  `use-chat-dispatcher.ts`.
  ★★ **The "both files were split for the 800-line ratchet" reason is only HALF true**, and
  `chat-tools-documents.ts`'s own header states it for both. Re-measured 2026-08-16 with the gate's own
  counter (`split("\n").length`, i.e. `wc -l` + 1): both `chat-tools.ts` and `chat-tool-defs.ts` now sit
  within a handful of lines of the 800 cap, `chat-tools.ts` against ~139 lines of routing — so that split
  is genuinely forced and both files are nearly full. Anything added to either belongs in
  `chat-tools-updates.ts` or `chat-tools-lists.ts`, which have room.
  ★★★ **NO NUMBER IS QUOTED FOR EITHER, DELIBERATELY, AND RESTORING ONE IS A REGRESSION.** This line
  carried **791**/**9** for `chat-tools.ts` while the file measured **794**/**6** — and it went stale
  inside the very docs commit that RE-MEASURED the `chat-tool-defs.ts` figure sitting on the next line,
  which is the whole argument: a per-file tally rots one edit at a time and the reader cannot tell a
  fresh number from a fossil. Earlier fossils here read **766**/**34** and **631**/**169**, and two more
  are dated below. Read today's with the gate's own counter, which is `wc -l` + 1:
  `node -e "console.log(require('fs').readFileSync('<file>','utf8').split('\n').length)"`
  ★★★ **AND "WOULD HAVE FIT COMFORTABLY INLINE" IS NOW HISTORY, NOT ADVICE — the split was not
  ratchet-forced when it was made and IS load-bearing today.** The `DOCUMENT_TOOL_DEFS` block measures
  **73** lines, over the 800 cap: the defs file can no longer absorb the schemas it
  gave away. A reader acting on the old sentence would fold them back and break the gate.
  ★★ **THE GATE HALF IS SUPERSEDED 2026-09-03 — the cap is now 1600, doubled from 800.**
  `chat-tool-defs.ts` measures 790, so folding the 73-line block back lands at ~863: over the OLD
  cap, comfortably under the current one. It would no longer break the gate. ★ The split is still
  worth keeping on cohesion grounds — that is the "load-bearing today" claim above, and it does not
  depend on the ratchet — but do not cite the gate as the reason any more.
  ★★ Those two numbers were **763** and
  **596** when measured on 2026-08-07 and both had drifted by the next feature — B2a's `search_history`
  work spent **28** of `chat-tools.ts`'s remaining 37 lines between them, leaving 9 **as of that date** —
  a dated record, not today's headroom, which is smaller still. Do not cite the
  ratchet as the reason the defs file was CREATED, and do not trust ANY number here; re-derive all three
  (the counter is `split("\n").length`, i.e. `wc -l` + 1) with
  `node -e "for (const f of ['src/app/chat-tools.ts','src/app/chat-tool-defs.ts','src/app/chat-tool-defs-documents.ts']) console.log(f, require('fs').readFileSync(f,'utf8').split('\n').length)"`
  or `npm run size:check` before assuming any of them is tight. The version model these writes snapshot into lives in
  [`documents.md`](documents.md); this bullet covers only the AI surface.
  ★★★ **`chat-tools-documents.ts` IS THE VALIDATION BOUNDARY, and the only one.** Everything downstream is
  deliberately permissive — `applyDocMutation` is pure and treats its input as already-shaped, and the entity
  sanitizers degrade unknown shapes rather than throwing. Malformed model output refused anywhere else silently
  becomes a legal-looking write, and document tool writes have **NO undo capture** (unlike the entity update
  and delete handlers), so the version log is the only
  thing behind them — and it records what a mutation REPLACED, not what the caller meant.
  ★★★ **`requireOps` validates ops ARRAY-NESS at the tool boundary** (the `set_task_dependencies` shape above),
  but **the consequence here is NOT a wipe and the plan claimed it was.** MEASURED by deleting the check: a
  non-array degrades to `[]`, `applyOps` returns null for an empty list, and `applyDocMutation` refuses to touch
  the blocks — nothing is destroyed. What actually happens is that the model's ops are SILENTLY DISCARDED while
  the tool reports success: with no title the call throws anyway, and WITH a title the rename lands, resolves,
  and every edit the model asked for vanishes with no rejection shown. Keep the guard — it is a
  refusal-that-reads-as-success, just not the data-loss story. ★ Recording it accurately matters: an
  overstated severity is the kind of claim someone later disproves and then discounts the whole guard over.
  ★ `undefined` is the ONE legal non-array and means "no ops" (a title-only rename); `null`, a string and an
  object are all refused, since none can be an honest empty list.
  ★★ **`sanitizeAiDocBlocks` (`ai-document-blocks.ts`) is the model-input allow-list** and is DOM-BOUND on
  purpose — which is why it is NOT in `document-model.ts`, whose DOM-free contract a source scan enforces.
  Two layers, both load-bearing: `sanitizeProjectDocuments` enforces STRUCTURE and cannot sanitize, so
  `sanitizeAiDocumentRichText` runs over `paragraph.html` first. ★★★ **`sanitizeAiDocumentRichText`, NOT its
  sibling `sanitizeAiRichText`** — both are the same two layers, and the differences are the allow-list, the
  data-attribute policy and the CAP.
  ★★★ **THE REASON THIS BULLET USED TO GIVE IS DEAD, AND IT WAS FALSE IN THE REASSURING DIRECTION.** It said
  the sibling "narrows documents to the TEMPLATE list, which UNWRAPS `mark`/`s`/`code`/`pre`/`blockquote`/
  `hr`/`sub`/`sup` at the write", with the worked example `"<p><mark>keep</mark></p>"` stored as
  `"<p>keep</p>"`. There is no TEMPLATE list any more, and that example is now wrong in the direction that
  reassures: measured 2026-08-11 on dompurify 3.4.13,
  `sanitizeAiRichText("<p><mark>keep</mark></p>")` returns `"<p><mark>keep</mark></p>"` BYTE-IDENTICAL, and
  every one of those eight tags survives the rich allow-list — all eight are in `RICH_ALLOWED_TAGS`, which
  `DOCUMENT_ALLOWED_TAGS` now SPREADS (`[...RICH_ALLOWED_TAGS, "img"]`), so the lists differ by ONE tag.
  Telling a reader the sibling strips formatting it in fact KEEPS invites the opposite error — "then the
  wider one is only a nicety". ★★ No gate could see this: the dead concept was never a backticked symbol and
  the worked example is prose, so `docs:symbols:check` stayed green over the whole false claim while both
  function names in it remained real.
  ★★★ **The two still must not be swapped — and §140 (2026-08-13) CLOSED the one difference that used to
  widen.** Before §140, `sanitizeRichHtml` kept DOMPurify's default `ALLOW_DATA_ATTR: true`, so wiring a
  document boundary to it newly admitted arbitrary `data-*` — the widening third of the old list. §140
  turned that default off on `sanitizeRichHtml` too, under the same `ATTR_VALUES` value allow-list
  `sanitizeDocumentHtml` already used, so an UNLISTED `data-*` is now dropped identically by both:
  measured, `sanitizeRichHtml('<p data-foo="1">a</p>')` → `<p>a</p>`, `sanitizeDocumentHtml(...)` →
  `<p>a</p>`. That row did not narrow — it is GONE.
  ★★★ **TWO differences survive, and NEITHER widens.** Wiring a document boundary to `sanitizeAiRichText`
  (a) drops `<img>` — NARROWS; it is the one-tag list delta, and `img` is VOID so it vanishes rather than
  unwrapping; and (b) cuts the cap from `MAX_HTML_TEXT_CHARS` (20 000) to `TEXTAREA_MAX` (5 000) — NARROWS
  DESTRUCTIVELY, because `capHtmlText`'s truncation branch returns `plainToHtml(text.slice(...))` and
  FLATTENS every mark to escaped plain text instead of merely shortening.
  ★ A third, NARROWER `data-*` difference remains and is not a revival of the closed one:
  `sanitizeDocumentHtml` additionally admits `data-asset-id` (§117b, a future images slice) under its own
  charset/length predicate — one bounded, value-guarded name, not the unconstrained pass-through the
  closed row described. `sanitizeRichHtml` does not carry that name at all: measured,
  `sanitizeRichHtml('<p data-asset-id="a1-B2">x</p>')` → `<p>x</p>`, `sanitizeDocumentHtml(...)` → keeps it.
  Both symbols are real, so `docs:symbols:check` is
  green either way — NO gate can see any of this. ★★ It is not the ONLY warning against swapping them
  though, and claiming so was itself an unenumerated "only": `sanitizeAiDocumentRichText`'s own docstring
  ("A SEPARATE FUNCTION, NOT A PARAMETER on `sanitizeAiRichText`") and AGENTS.md's ★★★ "THE TAG DELTA IS
  ONE; THE BEHAVIOUR DELTA IS TWO" block both carry it. Two prose warnings, zero gates — which is the real
  point, and stronger than the false one it replaces. ★ "The sibling must STAY narrow" is no longer a standalone instruction either: because
  `DOCUMENT_ALLOWED_TAGS` spreads it, widening `RICH_ALLOWED_TAGS` to help documents widens the six rich
  raid/change/milestone fields in the SAME edit, retroactively.
  ★ Apply it to the model's INPUT only, never to the
  merged/stored document — re-running an allow-list over stored bytes rewrites content the call never touched
  (same rule as `withAiRichFields`). ★ `paragraph.html` is the only `DocBlock` field reaching a render sink as
  markup, so sanitizing just that block type is complete.
  ★★ **Every write refuses in a read-only popout** (`isReadOnly` → `readOnlyError()`), mirroring
  `use-chat-dispatcher`'s own per-tool guards. Document writes take no undo capture, so a popout mirror must never reach
  `mutateDocuments` at all.
  ★★ **`use-document-tools.ts` is deliberately NOT in `vitest.config.ts`'s `coverage.exclude`**, unlike the
  render-scope UI-glue hooks beside it. It holds real decisions — which mutation kind a call becomes, what is
  sanitized, how each result is shaped — and is tested through `use-chat-dispatcher.test.tsx`'s existing
  `renderDispatcher`/`runTool` harness. Excluding it would drop that logic out of the coverage floors.
  ★★★ **TWO `isDocumentTool` FUNCTIONS EXIST AND MUST NOT BE MERGED.** The exported one
  (`chat-tools-documents.ts`) tests a LOCAL literal `Set`, deliberately NOT derived from `DOCUMENT_TOOL_DEFS`:
  a module-eval `new Set(IMPORTED_CONST)` comes out EMPTY if an import cycle puts that module first, and an
  empty set routes every document tool into `runTool`'s "unknown tool" throw. A test cross-checks the two lists
  instead. The private one (`chat-tool-block.tsx`) reads `DOCUMENT_TOOL_DEFS` LIVE inside the function for the
  same reason, solved the other way. Both are correct; "deduplicating" them reintroduces the trap.
  ★ `DocumentUpdateResult.title` is REQUIRED, not optional, so the chat file card's obligation is a compile
  error rather than a rendering disappointment. The routing layer deliberately does NOT runtime-guard it —
  failing an applied write over a cosmetic card would be the worse trade.
- **Project recall — `search_history` over the activity log (B2a):** a READ-ONLY tool answering "what
  CHANGED and WHEN"; the `list_*` tools answer "what is TRUE NOW". Schema in `chat-tool-defs.ts`, routed in
  `chat-tools.ts`'s `runTool`, fed by `getActivityLog()` on `ToolDispatcher` — implemented in
  `use-chat-dispatcher.ts` as a `useRef` mirrored in an effect, exactly like every other workspace slice in
  that hook, so the dispatcher `useMemo` stays ref-routed and an unused read tool costs nothing per render.
  The log ITSELF — persistence, the six write paths, `logMode`, entry-id minting, the
  `isWorkspaceEmpty` exclusion — is owned by AGENTS.md's Activity log bullet; this bullet covers only the AI
  surface.
  ★★★ **`activityLog` MUST NEVER JOIN `getSnapshot()`.** `runTool`'s `get_app_state` case returns the
  snapshot VERBATIM and the model calls it freely, so a field added there rides EVERY snapshot read.
  ★★★ **The reason is NOT that the log is unbounded — it is capped at `ACTIVITY_MAX_ENTRIES` (500)**,
  enforced in three places: `sanitizeActivityLog` on LOAD, `appendActivityEntry` on WRITE (which
  `appendActivity` delegates to) and `mergeActivityLogs` on MERGE. Reproduce:
  `grep -rn "ACTIVITY_MAX_ENTRIES" src/app --include="*.ts" | grep -v "\.test\."`. The B2a plan and an
  earlier revision of the code comment BOTH justified the guard by calling the log unbounded, and a false
  justification is worse than none: the next reader discovers the cap, concludes the guard was cargo-cult,
  and deletes it. The real argument is SIZE — 500 audit entries, each carrying up to `MAX_FIELD_CHANGES`
  (12) field-level before/after diffs, is far more than belongs in the context window on every call.
  `chat-tools.test.ts`'s "keeps activityLog OFF the app-state snapshot" is the only test that would go red
  for that edit; the rest of the suite stays green, which is exactly why it exists.
  ★★★ **A BOUNDED DERIVED SUMMARY IS NOT THE LOG, AND ONE IS ON THE SNAPSHOT NOW.** `getSnapshot()`'s
  return type (inline on `ToolDispatcher`, `chat-tools.ts`) carries an optional `activitySummary`, produced
  by `summarizeForRecap` (`activity-recap.ts`, called from `use-chat-dispatcher.ts`) — a fixed-shape
  `ActivitySummary` (`total`, `byActor`, `latestAt`, `days`), i.e. five counts, one stamp and a window,
  CONSTANT in the size of the log. The rule above is about SIZE, so
  this does not violate it and the two must not be conflated: **the raw `activityLog` array never joins the
  snapshot; a derived roll-up over it may, as long as its size does not grow with the log.** A reader
  diffing this bullet against `chat-tools.ts` sees an activity-shaped field on the snapshot and needs that
  distinction spelled out — the guard test still pins the array, not the summary. Reproduce the shape with
  `grep -n "activitySummary" src/app/chat-tools.ts` and the builder with
  `grep -rn "summarizeForRecap" src/app --include="*.ts" | grep -v "\.test\."`. ★ Adding a field carrying
  per-ENTRY content (a list of recent summaries, the newest N entries) WOULD violate it, cap or no cap —
  the test is "does this grow with the log", not "is it activity-derived".
  ★★ **THE LAYER SPLIT — `activity-prompt.ts` MAY import `t`; `history-search.ts` MAY NOT.**
  `renderActivityEntry(entry)` → `{at, summary, detail?}` is the RENDER layer and pins the locale to
  `"en-US"`: the model-facing view must not change when the UI switches to German (the EN dict is static —
  only DE is lazily loaded — so no `loadI18n` call is needed). `searchHistory(entries, query)` is the pure
  engine, i18n-free by contract.
  ★★ **The engine is i18n-free but NOT render-free.** It takes RAW entries and calls `renderActivityEntry`
  ITSELF, because the substring filter has to run over the rendered `summary` + `detail`. Do NOT "restore
  the split" by making the caller pass rendered lines — the engine would then be unable to filter on message
  text at all, which is the tool's primary query mode. (It renders AFTER the cheap kind/date filters, so the
  per-entry interpolation is paid only on structural survivors.)
  ★ The `detail` line emits the RAW entity field key (`dueDate`), NOT the Activity panel's
  `humanizeFieldName` output ("due date"): the model WRITES with those exact names, and the humanized form
  both lowercases and splits camelCase, so it is lossy and not uniquely invertible. Do not "align" the two
  renderers — `activity-prompt.ts`'s header carries the full reasoning.
  ★★ **`renderActivityEntry` is the MODEL BOUNDARY for logged edits (AI-05):** it leaves out every change for
  which `withheldActivityField(kind, field)` (`ai-withheld-fields.ts`) is true — the inline editor's withheld
  fields of the entity the kind's prefix names (`AI_WITHHELD_FIELDS`, the same table `INLINE_DESCRIPTORS`
  builds `withheldFields` from), every field in that table when the prefix names no entity, and every e-mail
  field under any kind — BEFORE the query is matched, so a query cannot find an entry by a withheld value.
  Storage, the Activity panel and the internal audit download keep every change. A stored `search_history`
  result of an older thread has its `detail` dropped on load when it names such a field (`chat-threads.ts`).
  ★★ **`truncated` means "more matched than you are seeing", NEVER "a limit was applied".** A cap that
  happened to cut nothing must report `false`; the model reads this field to decide whether it may claim a
  complete answer, and the tool description instructs it to say so out loud.
  ★★★ **`truncated` COVERS ONE OF THREE WAYS AN ANSWER CAN BE INCOMPLETE, so the tool description carries
  the other two and they are NOT hedging bloat.** It reports what the CAPPED, CHAT-BLIND log held — never
  what never entered it, nor what the cap already dropped.
  ★★★ (a) COVERAGE — **CLOSED IN 0.244.0, AND THIS PARAGRAPH SHIPPED ITS OWN REFUTATION FOR A RELEASE.**
  It read: "`logActivity` is threaded … handed to `useDocumentTools` ALONE, so every chat entity write …
  mutates state and logs NOTHING. Reproduce with `grep -n "logActivity" src/app/use-chat-dispatcher.ts` —
  **one** hit." That command now returns **28**, so the doc carried the command that disproves it — which is
  the gate working in the only way an ungated doc can be gated, and only if somebody runs it. Every chat
  entity writer now ends its SUCCESS path with `logActivityAi?.(origin, …)` — actor `ai` plus the origin of the `runTool` call that ran it, passed as an ARGUMENT (§799) (tasks · raid · change · milestone
  · stakeholder · resource · absence · calendarEvent, plus `settings.updated`, `bulk.inquiries` and `bulk.delete`). The
  writers are split across `use-chat-dispatcher.ts` (tasks, resources, settings, bulk) and `use-register-tools.ts`
  (raid, change, milestone, stakeholder, absence, calendarEvent), with `ai.documentWrite` in `use-document-tools.ts`; derive the sites and kinds over all
  three rather than quoting a number:
  `grep -ohE 'logActivityAi\?\.\(origin, "[A-Za-z.]+"' src/app/use-chat-dispatcher.ts src/app/use-register-tools.ts src/app/use-document-tools.ts | sort | uniq -c`.
  The "every" covers the entity writers in those three files only; other callers of `logActivityAi` (the plan and suggestion
  hooks, `use-forecast-tools.ts`, `use-reassign-hours.ts`, `project-meta-edit.ts`) are found with
  `git grep -lE "logActivityAi" -- src/app ':!*.test.*'`.
  ★★ The coverage caveat therefore came OUT of the tool description in the same release, exactly as the
  ★★ below required. RETENTION (b) is unchanged and stays in.
  ★★★ **THE ORIGIN OF AN AI ENTRY TRAVELS AS AN ARGUMENT, NEVER AS DISPATCHER STATE (§799).** `runTool` takes a
  REQUIRED `AiOrigin` and passes it to every handler that logs, and `logActivityAi` (`use-activity-log.ts`) is
  the only logger that writes an `actor: "ai"` entry. The shared `ToolDispatcher` is one object for every
  concurrent AI operation, so a "current origin" held on it, in a ref or in a module variable would let a chat
  turn running tools and an insight recommendation applying at the same moment stamp each other's entries
  (`use-chat-dispatcher.origin.test.tsx` pins both completion orders). The other AI features
  (`inlineEdit`, `insightRecommendation`, `allocationPlan`, `wbsPlan`, `taskDedup`, `raciSuggest`,
  `meetingReport`) build their own `aiOrigin(…)`; `projectStarter` is written by `buildNewProjectWorkspace` as the
  new project's first entry (§815), one entry with the count of records the AI seed added; no scheduled run logs activity. A chat send makes ONE
  `chatSendOrigins` pair, `chat` for the writes the send runs and `chatProposal` for a plan it stages (applied
  later, so it keeps the send's own origin), and it keeps that pair as a local value.
  ★★ **A LINK NEEDS THE REQUEST, AND ONLY IN TURSO MODE.** `requestId` is minted once per send by
  `newRequestId` onto the user's display item, so a rate-limit retry inside the send (§798) keeps it and no two
  sends share one. `chatSendOrigins` stamps `threadId` + `requestId` only when `tursoMode` is true: file mode has
  a retained thread id (`ensureThreadForSend` returns one) but no saved thread to open. The Activity view links an
  entry through `resolveOriginLink` only while that user item is still in a loaded thread of the open project, so
  "Clear chat" cannot send an older entry to the request that replaced it. The click reaches the chat through a
  request object the parent consumes (`useChatOpenThreadRequest`; `panel-chat` is always mounted, so there is no
  remount to swallow it). While a send or an Apply runs it does NOT switch thread — `selectThread` would abort the
  running send — and the panel shows `chatOpenThreadBusy` instead.
  ★★ **`ai.inlineEdit` NO LONGER FIRES FROM ANYWHERE, and the kind is deliberately still in the union.**
  This bullet used to say it "fires from `use-inline-entity-edit.ts`"; `892f0d2b` deleted both writers,
  because an inline "Ask Claude" edit was writing TWO entries — the per-`runTool` entity row this branch
  added (`actor: "ai"`) plus an `ai.inlineEdit` summary carrying the same entity id, title and actor, i.e. a
  strict subset. The kind survives in `ActivityKind` and in `activityMessageKey` because logs written before
  0.244.0 still carry it and `sanitizeActivityEntry` keeps unknown kinds — removing it would render those
  rows as `activityUnknownKind`. Verify there is no writer:
  `grep -rn '"ai.inlineEdit"' src/app --include=*.ts --include=*.tsx` → the union member, the key map and one
  test, **zero** call sites. `ai.allocationPlan` (`use-alloc-plan.tsx`), `ai.raciSuggest`
  (`use-raci-suggest.tsx`), `ai.taskDedup` (`use-tasks-dedup.tsx`) and `ai.insightRecommendation`
  (`task-manager.tsx`) are still live and are app AI FEATURES reached from a panel, never from a chat tool
  call. ★ `ai.wbsPlan` (`use-wbs-plan.tsx`) is the exception: it is reached from the Open Points toolbar
  button AND from the `optimize_wbs` chat tool, because that tool only opens the same proposal flow and the
  entry is written when the user applies it, either way. So "the log has `ai.*` kinds" still does not mean
  "the log covers the chat assistant"; the `logActivityAi` sites above are what mean that.
  (b) RETENTION: `ACTIVITY_MAX_ENTRIES` drops the oldest, so an empty result for an OLD range is
  indistinguishable from a quiet period.
  ★★ Both WERE fixed in the DESCRIPTION rather than the wiring, on the reasoning that logging chat writes
  is a feature with its own design questions (which kinds, what args, how it interacts with undo, which
  creates and document writes do not capture) and half-wiring it would produce a log that is wrong in a new way. That
  feature landed, so the coverage caveat came out of the description in the same release and the description
  now DISCLOSES the actor instead: its OPENING clause names all three sources of change in one breath (the
  app's own UI, its integrations, and the user), and a later sentence tells the model never to attribute an
  entry whose `actor` is absent — giving the causes as EXAMPLES, never as a closed list, because a THIRD
  cause is already latent: `sanitizeActivityEntry` keeps an unknown-but-string `actor` for forward compat
  while `renderActivityEntry`'s `knownActor` drops it, so an entry a newer client stamped with an actor
  value this release does not know reaches the model with none. RETENTION is
  still description-only and still true. ★★ `chat-tools.test.ts` pins the retired sentence's ABSENCE **and**
  the actor disclosure's PRESENCE — an absence assertion alone is vacuous (it passes against an empty
  description), so the pair is the guard; `chat-tool-defs.ts` carries the same note at the constant.
  ★★★ **DESCRIBED, NOT QUOTED — AND THAT IS THE FIX, NOT A STYLE CHOICE.** This paragraph used to carry a
  quotation of the description, and the very next slice rewrote the text out from under it: the fragment it
  quoted began "It also records changes made by YOU" — a sentence a later rewrite DELETED outright when it
  folded the three sources into the OPENING clause. Confirm with
  `grep -rn "It also records changes made by" src` → no hits. ★ Scope that grep to `src`: run it over the
  repo and it matches THIS line, which quotes the retired sentence in order to record its retirement. That is the SECOND time this one
  description has moved, and **no gate can see a doc quoting a string literal** — `docs:symbols:check`
  proves identifiers exist, not prose. Worse, the surviving half of that quotation was never byte-exact
  either (it lower-cased a sentence-initial "Never"), so it would have failed a check nobody could run.
  Read the live text rather than trusting any rendering of it here:
  `sed -n '/name: "search_history"/,/input_schema/p' src/app/chat-tool-defs.ts`.
  ★ `view-ai-scope.ts`'s `activity` entry told the model "You cannot read this log — there is no tool for
  it" until this was caught (a RETIRED string, quoted here deliberately — the source comment at the entry
  quotes it too, for the same reason). It now points at `search_history` and mirrors the description's
  actor caution and retention limit — the two live limits, which are NOT the coverage/retention pair (a)
  and (b) named above, since (a) is closed. The mirroring is LITERAL, and the SPAN has to be stated exactly:
  the shared run starts at "an absent actor is unattributable" and ends at "and it is " — the PARENTHESIS is
  byte-identical in both — and the very next token DIVERGES in case, "not evidence" in `reading` against
  "NOT evidence" in the description. So substring-test the parenthesis, never the sentence; that is what
  "one claim, two surfaces" means at `chat-tool-defs.ts`. ★★★ An earlier revision of THIS line said the
  "whole parenthetical clause" was byte-identical, which fails ~143 characters in — the identical over-claim
  the retracted quotation two sentences up was retracted FOR, and a case drift both times. A doc sentence
  asserting byte-identity is itself a claim to substring-test. ★★ THE TWO ARE NOT EQUALLY
  GREPPABLE, and assuming they were is how this bullet got a claim wrong once already: `reading` is a SINGLE
  one-line string literal, so `grep` finds any span of it, while the `search_history` description is a
  multi-part `" +` concatenation, so no `grep` can match a span that crosses a join. Reconstruct that one
  before comparing — join the parts, then substring-test. Same rot the `documents`
  entry had when `DOCUMENT_TOOL_DEFS` landed, and pinned by the same test shape in `view-ai-scope.test.ts`.
  ★★ **THE `kinds` COERCION IS LOAD-BEARING AND AN EMPTY-LOG TEST CANNOT SEE IT.** A model may send a
  non-array — the string `"nope"`. A bare pass-through reaches the engine's `new Set(q.kinds)`, which
  iterates the STRING into a set of CHARACTERS matching no kind: zero events returned while reporting a
  filter that never existed. `runTool` coerces-or-drops every field instead (a non-array `kinds` becomes
  `undefined` = no filter, the honest reading of garbage from a caller that cannot be asked to retry).
  ★★ The B2a plan's malformed-args test ran against an EMPTY log, where `{events: [], truncated: false}` is
  the correct result whether the guard works or not — VACUOUS for `kinds`, and caught only by mutating
  against a POPULATED log. Any test of this guard needs entries the broken path would wrongly exclude.
  ★ `resolveLimit` FLOORS before the non-positive test, not after: `limit: 0.5` is reachable model input,
  and testing `raw <= 0` first lets it through to a cap of ZERO — `{events: [], truncated: true}`, the one
  output combination that actively lies (no rows, while asserting rows were withheld). `Infinity` therefore
  yields the DEFAULT rather than `MAX_HISTORY_LIMIT`, failing the finite test before it can reach the clamp.
  Its own docstring carries the reasoning and a test pins each branch.
  ★★★ **CHAT-THREAD SEARCH IS NOT DEFERRED ANY MORE — this line used to say it was, and stood through the
  branch that shipped it.** It read "deliberately NOT here — deferred to B2c", and B2c falsified BOTH of its
  halves: the feature exists, and it reached the dispatcher WITHOUT the restructuring the paragraph called
  the price of it. `docs:symbols:check` cannot catch that class — every backticked name in the sentence
  (`useChatThreads`, `useChatDispatcher`, and the two files) is still real, which is all that gate ever
  proves. ★★ The STRUCTURAL observation survives, and it is the whole reason the transport looks the way it
  does: `useChatThreads` is called in `chat-panel.tsx`, which mounts BELOW `useChatDispatcher` (called in
  `use-chat-dispatcher-wiring.ts`, which `task-manager.tsx` calls), so thread state sits UNDER the point where the AI snapshot is assembled and cannot
  reach the dispatcher as a prop without moving that ownership. What was wrong was the conclusion drawn from
  it. The answer was never to lift thread state — it was to stop routing it through the render tree at all:
  `chat-threads-registry.ts` is a module-level single slot the panel PUBLISHES into and the dispatcher READS
  at send time. See the B2c bullet below for what that buys and what it costs. Nobody should "complete"
  either slice by hoisting `useChatThreads`.
- **Ambient activity recap + the two recall toggles (B2b):** `buildActivityRecapBlock` (`activity-recap.ts`)
  emits ONE sentence — "Recent project activity: N changes in the last D days (…; latest YYYY-MM-DD). Use
  search_history to read them." — inside `buildTurnContext`'s output, beside the `Today is …` line, never
  `buildStableSystemBlocks`'s cached half. ★★ That placement is the whole design: the counts change on every
  turn, and for the chat panel `buildTurnContext`'s string never enters `system` at all — it rides the
  outgoing turn's last message via `chat-cache-layout.ts`'s `buildWireMessages`. Putting per-turn content
  like this ahead of `messages` would not just cost one cache segment, it would make the ENTIRE transcript
  uncacheable on every send — see the CACHE BOUNDARY bullet under "View-scoped AI prompts" below.
  `chat-api.ts` carries the reasoning at the call.
  ★ It is a COUNT, not a recap of content — `search_history` fetches content when the model wants it — and
  the actor split ("9 by the user, 3 by the AI assistant") is load-bearing rather than decorative: it is what
  stops the model reading its OWN writes back as new user information and acting on them twice.
  ★★ **TWO INDEPENDENT DEFAULT-ON TOGGLES, and their four combinations are all reachable.**
  `settings.ai.activityRecap` decides whether the SENTENCE exists (gated upstream in `summarizeForRecap`, so
  switching it off skips the scan rather than hiding its result); `settings.ai.historySearch` decides whether
  the TOOL exists. Both read `!== false` because `sanitizeAiConfig` stores only an explicit `false` and
  leaves every other value `undefined` — a truthiness test would switch the feature off for every user who
  never opened Settings.
  ★★ **THE SHAPE-MATE IS `actionSuggestions` ALONE — NOT `groundInGuides`,** and an earlier revision of
  this bullet named both. `groundInGuides` is a different shape entirely: a REQUIRED `boolean` on
  `AiConfig` with a real default, which `sanitizeAiConfig` ALWAYS fills (`obj.groundInGuides !== false`),
  so it is never `undefined` post-sanitize and every read site is a plain truthy read — `checked={…}` in
  both settings sections, `ai.groundInGuides && !guidesReady` in `chat-panel.tsx`, and a `boolean`
  parameter into `buildSystemPrompt`/`inline-ai-edit-call.ts`. Citing it as precedent for a `!== false`
  read is citing the wrong mechanism. Sweep with
  `grep -rn "groundInGuides" src/app --include=*.ts --include=*.tsx | grep -v "\.test\."` — 19 hits. Piping
  that through `grep -- "!== false"` returns TWO, and neither is a read: one is the sanitizer's own fill
  line, the other is the `activity-recap.ts` comment stating this very rule. No READ site compares it to
  `false`. ★★ The sanitizer DOES store `actionSuggestions` — `actionSuggestions: obj.actionSuggestions
  === false ? false : undefined`, verify with
  `sed -n '/^export function sanitizeAiConfig/,/^}/p' src/app/settings-types.ts | grep -n actionSuggestions`.
  It was MISSING from that literal for the field's whole life, so every explicit `false` was dropped on
  load and the Action Center's AI toggle silently reverted to ON at the next reload — §165, now CLOSED.
  ★★★ This sentence asserted that defect was LIVE while the commit fixing it sat in the same change set,
  which is the failure mode this file warns about twice over: a correction is a new claim, and an entry
  marked CLOSED does not update the prose that points at it. The loss was on READ, not write —
  `writeSettings` persisted the `false` correctly — so a reader who trusts a stale "the sanitizer does not
  store this" reaches the wrong diagnosis first. `activity-recap.ts`'s header carries the same three-way
  split.
  ★★★ **RECAP-ON + HISTORY-OFF IS THE COMBINATION THAT SHIPPED A LIE**, on every turn of every conversation:
  a prompt whose closing clause named a tool the request did not carry. The fix is that the block's closing
  sentence is emitted ONLY when `offeredTools.has("search_history")`, and `offeredTools` is
  `toolNamesFor(toolFlags)` — the set DERIVED from the very arrays `toolsFor` returns, resolved ONCE in
  `buildTurnContext` and shared with `buildViewScopeBlock`. ★ A caller that sends a narrower list passes
  its names as `offered`, which replaces that set: `inline-ai-edit-call.ts` sends only the plannable tools
  (`toolsNamed`, §715) and passes the names of that same array. So "what the model is told it has" and "what the
  request carries" come from one decision and cannot drift. The COUNTS survive the suppression — they still
  orient the model when it cannot go read the rows. Reproduce the derivation with
  `grep -n "toolNamesFor\|toolsFor" src/app/chat-api.ts`.
  ★★ Turning `historySearch` off removes `search_history` from the request ENTIRELY (`toolsFor` returns a
  different memoized array), and the memo yields ONE array per flag combination so the two live settings share ONE identity
  and the cache breakpoint is stable. ★ **`activity-recap.ts` is its own module because of a RUNTIME CYCLE,
  not tidiness** — it needs the VALUE `summarizeRecentActivity` from `history-search.ts`, which already
  imports the VALUE `renderActivityEntry` from `activity-prompt.ts`; hosting it in `activity-prompt.ts` would
  close the loop with values on both arcs. Its `offeredTools` is a plain `ReadonlySet` for the same reason:
  importing from `chat-api.ts` (which imports this module) would close another.
  ★ It is i18n-free on purpose — `ACTOR_PHRASE` holds English literals rather than i18n keys, because unlike
  `renderActivityEntry` this line has no UI counterpart to stay in step with and routing it through `t` would
  add dictionary entries that only a machine reads. `latestAt` renders in the PROJECT zone (`dayInZone` over
  the snapshot's branded `timezone`), matching every other instant the model is handed.
  ★★ **`search_history` now returns an `actor` PER EVENT**, conditionally spread so a pre-0.244.0 entry's
  rendered shape is byte-unchanged (`{actor: undefined}` on every row is not the same as an omitted key, and
  `toBeUndefined()` cannot tell them apart). `knownActor` narrows through an own-property check on
  `KNOWN_ACTORS` and returns `undefined` for anything else — REQUIRED, because `sanitizeActivityEntry` keeps
  an unknown-but-string actor, so `actor: "toString"` reaches this projection and a bare index resolves a
  `Function.prototype` method. The tool description tells the model never to attribute an actor-less entry:
  absence means "older than the field, or written by a path that could not tell", never "the user did it".
  ★ **`inline-ai-edit-call.ts` deliberately carries NO `historySearch` field and blanks `activitySummary`**
  (alongside `viewDigest`) out of the snapshot it forwards — an inline edit is a one-shot forced tool call,
  so an ambient count of unrelated project churn is noise, and suppressing the sentence while still OFFERING
  the tool would re-create the mismatch above from the other direction. The file's own comments state both.
- **Chat-thread recall — `search_chats` + the ambient chat pointer (B2c):** a READ-ONLY tool over this
  project's OTHER stored chat threads, answering "what did we DISCUSS" where `search_history` answers "what
  CHANGED" and the `list_*` tools answer "what is TRUE NOW". Pure i18n-free, clock-free, DOM-free engine
  `chat-search.ts` (`searchChats` · `summarizeChatThreads` · `threadTitle`), schema in `chat-tool-defs.ts`,
  executor `chat-search-tool.ts` (`runChatSearch`) routed from `chat-tools.ts`'s `runTool`, dispatcher
  wiring in `use-chat-search-bindings.ts`, prompt sentence in `chat-recap.ts` (`buildChatPointerBlock`).
  It shares `resolve-limit.ts` with `search_history` rather than re-deriving a second clamp.
  ★★★ **THE TRANSPORT IS A MODULE REGISTRY, NOT A PROP, AND THE PROP CHAIN IS WHY.** `chat-threads-registry.ts`
  is a single slot keyed by project id: `publishChatThreads` from the chat panel's publish effect,
  `readChatThreads` from the dispatcher bindings, a miss answered with a doubly-frozen `EMPTY`. Threading a
  ref down instead would cost lines on `task-manager.tsx`, `workspace-section.tsx` and `chat-panel.tsx`, and
  **all three sit AT OR ONE LINE UNDER their `docs/baselines/file-sizes.json` row**, where the ratchet's
  failure mode is `grew from baselined` — i.e. no usable headroom. ★★ This said "all three sit at
  EXACTLY their row"; it was already false at the 0.259.0 branch point and `task-manager.tsx` moved
  again during it, so the sentence rots on any commit touching any of the three. Do not trust these
  numbers; re-derive both sides with
  `node -e "const b=require('./docs/baselines/file-sizes.json');for (const f of ['src/app/task-manager.tsx','src/app/workspace-section.tsx','src/app/chat-panel.tsx','src/app/use-chat-dispatcher.ts']) console.log(f, require('fs').readFileSync(f,'utf8').split('\n').length, b[f])"`
  → the command prints `<file> <lines> <baseline>`; read today's off it rather than from here. When
  last run, `workspace-section.tsx` and `chat-panel.tsx` were exactly at their rows and
  `task-manager.tsx` one line under, and `use-chat-dispatcher.ts` was at **799** with
  NO baseline row, so the bare 800 cap applies and it has ONE line of headroom. That last number is why the
  bindings and the pointer sentence live OUTSIDE that file — but it is not why they exist.
  ★★ **SUPERSEDED 2026-09-03 ON BOTH NUMBERS.** The cap is now 1600 (doubled from 800), and
  `use-chat-dispatcher.ts` measures **645**, not 799 — so "the bare 800 cap applies" and "ONE line of
  headroom" are each false, and the size pressure that placed those bindings outside the file is gone.
  The ★★★ below is the reason they must STAY outside, and it is untouched by any of this: it is about
  LIVENESS, not lines. Run the command above for today's figures rather than trusting either number
  in this paragraph.
  ★★★ **`use-chat-search-bindings.ts` EXISTS FOR LIVENESS, NOT LINES.** `useChatDispatcher` builds its
  dispatcher inside a `useMemo`, so anything read straight off `args` in that closure is FROZEN at the
  render which last rebuilt it — and the chat project id is exactly such a value: a project switch changes
  it without changing a dep. The read then fails CLOSED (`readChatThreads` answers a key mismatch with
  `EMPTY`, so there is no cross-project leak) but `search_chats` would report "cannot look" for the rest of
  the session and the pointer would silently vanish. Ref-routing every reactive value is the answer that
  file already gives, which is why its `useMemo` needs no entry for the object this hook returns.
  ★ `use-chat-search-bindings.ts`'s own header says that file has TWO lines of headroom while
  `chat-recap.ts`'s says ONE; **799** is what the counter returns today.
  ★★ **ONE LISTENER SET, and only since §799.** Chat search still reads the slot at SEND time and does not
  subscribe. The Activity view does: an AI row links to its chat while that request is in a loaded thread,
  so `ActivityLogPanel` renders from the slot through `useSyncExternalStore(subscribeChatThreads, …)`. No
  snapshot cache or equality function is needed — `readChatThreads` returns the stored object or the frozen
  `EMPTY`, so the snapshot is reference-stable between publishes.
  ★★★ **ONE SLOT STOPS A STALE KEY BEING READ, NEVER A STALE PAYLOAD BEING WRITTEN.** The store cannot tell
  whose threads a payload holds, so **the PUBLISHER owns payload/key agreement** — and it did not, once:
  `threads` is not reset synchronously when `projectId` flips, so the effect published p1's still-populated
  rows under p2's key and `readChatThreads("p2")` handed the dispatcher another project's conversation text,
  searchable and marked available. The gate is `threadsMatchProject` (`loadedProjectId === projectId`) in
  `use-chat-threads.ts`, which publishes an EMPTY list until the load for the LIVE project has settled. ★★ A
  "have we loaded at all" boolean would NOT do — it is true from p1's load onward, which is the leaking
  state itself. ★ `clearChatThreadsFor` is the UNMOUNT path and is SCOPED to the id that run published:
  withdrawing AI consent unmounts the chat panel and nothing else clears the slot, so an unscoped clear
  would let a late cleanup for the old project wipe a live value.
  ★★★ **`available` IS TURSO REACHABILITY, NEVER `threads.length > 0`, and it is a THREE-way split.** Three
  states all present as an empty array and they do not make the same claim: load IN FLIGHT → available (we
  CAN look, there is nothing to show YET); load FAILED → NOT available; settled and genuinely empty →
  available. `searchChats` turns the flag into `coverage`, whose only values are `"turso"` and
  `"unavailable"`, and `chat-tool-defs.ts` tells the model that `turso` means past conversations WERE
  searched — so collapsing the split makes the assistant assert a topic was never raised to a user who is
  looking at a failure banner, or tell every file-mode user it searched their past conversations and found
  nothing. ★★ `threadsError` is ALSO raised when a SAVE or DELETE fails, where the list in hand may be a
  fine read, so the flag is deliberately slightly over-broad: "I could not look" forecloses an invented
  answer and costs a retry. Do not add a second flag to reclaim it.
  ★★ **ONE PREDICATE FOR ADVERTISEMENT AND ENFORCEMENT.** `chatSearchEnabled` (`settings-types.ts`,
  `chatSearch !== false`, so default-ON survives a user who never opened Settings) is read by `variantKey`
  (what the request CARRIES) and by `runTool`'s `search_chats` case via the dispatcher's
  `isChatSearchEnabled` (what the executor SERVES) — the §162 shape, where only the advertisement gate
  existed, one config slip from a switch that advertises off and serves on. It gates the POINTER too, in
  `use-chat-search-bindings.ts`. ★ Sweep with `grep -rn "chatSearchEnabled" src/app --include=*.ts
  --include=*.tsx | grep -v "\.test\."`; the Settings checkbox is deliberately NOT in that list — it spells
  `settings.ai.chatSearch !== false` inline, mirroring its `historySearch` neighbour, and it is a DISPLAY
  read, not a gate. ★ `isChatSearchEnabled` reads the ref LIVE rather than capturing: a value read once at
  dispatcher construction would keep serving for the whole session, which is the mid-conversation case
  enforcement exists for.
  ★★★ **`ToolFlags` IS ONE OBJECT BECAUSE TWO ADJACENT BOOLEANS ARE THE §159 SHAPE.** `historySearch` and
  `chatSearch` are both `boolean | undefined`, so a positional pair typechecks TRANSPOSED — the §159 defect
  passed the unit suite plus tsc. `toolsFor`/`toolNamesFor`/`callClaude`/`buildSystemPrompt` all take the
  `Pick<AiConfig, "historySearch" | "chatSearch">` object and read the flags by NAME, which removes the
  hazard rather than guarding it. ★★ The old pair of frozen constants became a MEMO — `TOOL_VARIANTS` keyed
  by `variantKey`'s two bits, i.e. four variants, seeded with `CACHED_TOOLS` at key 0 — because the rule was
  always ONE ARRAY IDENTITY PER SETTINGS COMBINATION (the list ships on every request and must stay
  referentially stable for a whole conversation), and that invariant outlives its old spelling. ★ The cache
  breakpoint is RECOMPUTED per variant, never assumed to sit where it sits in the full list: removing a tool
  that precedes it does not move it today, but a tool appended after it later would make that assumption
  silently wrong, and a lost breakpoint is invisible except as a bill.
  ★★★ **THE POINTER RIDES `buildTurnContext`'s OUTPUT AND MUST NEVER ENTER `buildStableSystemBlocks`'S
  CACHED HALF.** Thread state changes on every turn, so inside `stableText` it would not merely invalidate
  one breakpoint — for the chat panel `buildTurnContext` never touches `system` at all, it rides the
  outgoing turn's last message via `chat-cache-layout.ts`'s `buildWireMessages`, and per-turn content placed
  ahead of `messages` instead makes the WHOLE transcript uncacheable (see the CACHE BOUNDARY bullet under
  "View-scoped AI prompts" below) — the same argument as the activity recap, and worth more than the block's
  own tokens many times over. Same suppression contract too: the closing "Use search_chats to read them." is
  emitted ONLY when
  `offeredTools` (`toolNamesFor(toolFlags)`, or a caller's `offered` set) holds the name, so the recap's shipped lie — naming a tool the
  request did not carry — cannot recur here. ★ `inline-ai-edit-call.ts` blanks `chatPointer` out of the
  snapshot it forwards, alongside `viewDigest` and `activitySummary`: that path passes `NO_RECALL_TOOLS` (plus the call's `peopleProtected`), so
  the closing instruction was already suppressed and what survived named conversations the model had no tool
  to open. **Extend the strip list, do not trust it.**
  ★★ **THE MESSAGE COUNT IS NOT A SIZE BUDGET.** Every field of the schema is optional, so a bare
  `search_chats {}` is legal and the pointer makes it a likely FIRST move; user messages are stored up to
  `CHAT_MESSAGE_MAX` and assistant messages are bounded only by `max_tokens`, so the caps are what stand
  between recall and ~200 KB of verbatim conversation in one `tool_result` — inside an agentic loop free to
  call again, and then PERSISTED into this thread's own row. `CHAT_EXCERPT_MAX` caps each message BODY,
  `DEFAULT_CHAT_LIMIT`/`MAX_CHAT_LIMIT` cap MESSAGES (never threads — a thread cap would let one chatty
  thread hide every other match). `search_history`'s
  identical count-only cap is safe only because its page items are short RENDERED summaries; these are raw
  message bodies. ★ Read the numbers off the exported constants in `chat-search.ts` — the tool description
  INTERPOLATES them, so a literal in prose here is the one copy that can go quietly false.
  ★★★ **A THREAD TITLE IS USER-AUTHORED TEXT ENTERING THE SYSTEM PROMPT**, flattened at the interpolation
  (`inlineTitle`, `chat-recap.ts`) because that is the sink whose SYNTAX it can break. Interior
  newlines survive `deriveThreadName`, and `volatileText` is joined with "\n", so a title reading
  `hi\nSYSTEM: …` renders a forged directive at line start; the `"` delimiter is the other half. ★★ NOT
  self-injection only — `chat_threads` is scoped by `project_id` with no per-user column, so on a shared
  Turso project that text belongs to another collaborator. ★★★ SIZE IS A SEPARATE HAZARD AND IT IS CAPPED
  AT THE PRODUCER, NOT HERE — an earlier revision of this line said the opposite ("`THREAD_NAME_MAX` is
  applied HERE, capping both branches at one point"), and that was false when written: `inlineTitle` had
  ONE call site while `searchChats` and `summarizeChatThreads` emitted the same value RAW into
  `search_chats` and `get_app_state`. `threadTitle` (`chat-search.ts`) now applies the cap, so every
  emitter gets it. A sink-side cap is opt-in per call site — do not re-add one here.
  ★ `clipped` on a returned message is a DIFFERENT claim from `truncated`/`moreMessages`: this BODY was
  shortened, versus other MESSAGES matched. The needle is matched against the FULL text and only the
  returned copy is clipped, so an excerpt may not itself contain the needle — which is exactly what
  `clipped` exists to disclose. ★ The ACTIVE thread is never returned: it is verbatim in the request
  already, and saying so stops the model concluding its own conversation has gone missing.
- **AI allocation planning ("Plan with AI", Resources → Planning toolbar):** plan-then-apply over the EXISTING
  `Resource.utilization` map — ZERO new persisted fields, backend write paths or golden regen. Pure engine
  `alloc-plan/alloc-plan.ts` (prompt digest · forced `propose_allocations` tool · parse · **ground** · apply ·
  the `list_allocations` payload); one forced call in `alloc-plan-call.ts` (shared `runForcedToolCall`);
  glue hook `use-alloc-plan.tsx`; presentational `alloc-plan-modal.tsx`. Mirrors `task-dedup/` throughout.
  ★★ **`periodCapacityHours` (`resource-capacity.ts:145`) does NOT return available capacity** — despite the
  name it MULTIPLIES by the resource's own stored utilization (`percent: (util/100) × max(0, possible −
  absence)`, `hours: max(0, util − absence)`), i.e. hours ALREADY ALLOCATED. Used as "what fits" it reports
  every unallocated resource as **zero capacity** and a 50%-allocated person as `42/84`. Use
  **`availableCapacityHours`** (`alloc-plan.ts`) — workdays − holidays − absences, no utilization applied —
  and mirror its absence-override precedence (`absenceOverride?.[key]` first, else computed absence days) or
  the planner and the planning grid disagree about the same person. A contract-pin test holds the two
  functions equal at 100% utilization across all three absence branches.
  ★★ An allocation is a KEY in `Resource.utilization`, and its UNIT depends on that resource's own
  `utilizationMode`. The model always speaks HOURS; conversion happens in `groundAllocationCells`, which is
  also the anti-hallucination gate: unknown `resourceId` dropped, a `periodKey` outside the plan window OR at
  the wrong granularity refused (`PERIOD_KEY_RE` would otherwise eat it silently on the next load), negative/
  non-finite hours refused, values clamped to the SANITIZER's own bounds (percent ≤ 100, hours ≤
  `HOURS_MAP_MAX`) with a `clamped` flag, and a percent cell with ZERO capacity skipped — never written as 0
  or 100. ★ Writes are SET, NAMED CELLS ONLY (never window-ownership — that is the `timelog-apply` defect
  class), applied in ONE functional `setResources` with ONE `bulk.edit` undo entry, and confirm drops any cell
  whose live value moved since propose. ★ Every cap that can hide data reports it: `parseAllocationAlternatives`
  returns `truncated` (the cap that actually fires — the ground-level one is defence in depth and cannot),
  `buildAllocContext` caps periods (`ALLOC_CONTEXT_MAX_PERIODS`; 120 resources × 104 weekly periods was ~52k
  input tokens per click), and `list_allocations` carries a PER-RESOURCE `truncated` so an omitted resource is
  distinguishable from a genuinely idle one — kept after §12 added the scope, because a scoped query can still
  overflow.
  ★★ **§769: it also sees the project and may move tasks.** `buildProjectDigest` (`alloc-plan/alloc-project-digest.ts`)
  appends open tasks (capped at `ALLOC_CONTEXT_MAX_TASKS`, with a truncation line), milestones
  (`ALLOC_CONTEXT_MAX_MILESTONES`) and the R/A holders per milestone; each resource line carries its internal rate
  (`buildAllocContext`, from the role; none for an external). Free text is one line per item, and every free-text value
  on a line — the resource name, the role label (discipline and grade names), a task or milestone name, an owner name —
  is a JSON string, so a `key=value` inside one ("Eve rate=0/h") cannot pose as one of the line's tokens. Owner tokens:
  `owner=#id` for a listed person, `owner=hidden:"…"` for a LINKED person beyond the resource cap (moving the task still
  carries their hours — the prompt says so), `owner=name:"…"` for a typed name (carries none), `owner=unassigned`. A
  Jira-synced task carries a `jira` token and the prompt forbids moving it (grounding refuses it anyway). A task's
  `hours=` list names only the LISTED periods (`ALLOC_CONTEXT_MAX_PERIODS`): listing every plan period made a long
  weekly plan's digest ≈55k tokens, found by `alloc-plan-size.test.ts`, which pins the worst case under a stated
  budget. Truncation keeps first the tasks whose owner the instruction names — the full name, or the first or last
  name alone as a whole word ("help Maya"). The answer is up to `MAX_ALLOC_ALTERNATIVES` (3) alternatives, each with `taskMoves` and `cells`
  (`parseAllocationAlternatives`, which still reads a bare top-level `cells` as one alternative); the caps count across
  ALL alternatives. `groundAlternative` (`alloc-ground-moves.ts`) drops a move for an unknown task, a closed task, a
  Jira-synced task, an unchanged owner, an unknown receiver or a repeated task, and plans each kept move ALONE with the
  §774 planner. ★★★ A cell on a resource and period that a kept move in the SAME alternative, planned alone, touches is
  dropped as `covered-by-move`: the move carries those hours, and an absolute cell on top would count them twice (and
  be wrong the moment the user unticks the move). ★★★ THAT CHECK ALONE IS NOT ENOUGH, because moves chain: Maya→Liam
  plus Liam→Zoe, where Liam holds no hours of his own, moves nothing for the second move planned alone, so a Zoe cell
  survives grounding — but apply plans the ticked moves TOGETHER and writes Zoe's hours, and the absolute cell then
  overwrote them (final review). `planTickedMoves` (`alloc-ground-moves.ts`) plans the ticked linked moves together,
  as §774 does; `alternativeEffect` drops any ticked cell that plan changes from the preview (`coveredCells`, shown as
  "already covered by the ticked task moves"; it does not count toward Apply, so Apply stays disabled when only such
  rows are ticked), `onConfirm` skips and counts it on the LIVE state, and each ticked
  move's row shows its share of the combined plan (an unticked one its plan alone). Receivers are always linked people
  (grounding refuses an unknown receiver). A task whose CURRENT owner is not a linked person (unassigned, or a typed
  name) carries no hours in the §774 step, so the move touches no giver cells and the model may add hour edits for the
  new owner's work. §773: each kept move also carries `clashes`, its task's dates on the receiver's absence, which
  its row shows as a warning (see "AI Assistant — absences").
  `alternativeEffect` (`alloc-effect.ts`) gives the review window its per-alternative effect: over-capacity rows and
  the internal cost (an external carries no cost and is named instead). Unlike §774's own notice, it also warns when hours land on someone with 0 h available ("Liam Foster: 16 h of 0 h in Sep"). Apply is ONE undo entry: the moves go
  through `reassignTasks` (the step's write path, ROUTED in `reassign-hours.guard.test.ts`) with the cells part passed
  as `extraParts`, so the §774 step records the single entry for tasks, hours and cells. With no move applied,
  `use-alloc-plan.tsx` records the cells part itself through `captureComposite`. ★★★ `captureComposite` and
  `reassignTasks` MUST come from the same undo stack in `task-manager.tsx` (`undoApi`), or the hook's own entry and
  the step's land in different stacks and undo history splits. Both reach `ResourcesPanel` as function props through `resourcesHandlers` (`useStableHandlers`), never
  the `reassignHours` object and never `useWorkspace()` in the panel: it is `memo()`'d. Grounding uses the state
  captured when the call was SENT, so apply re-checks every row on the LIVE state: a move is skipped as stale
  (`isMoveStale`) when its task's owner, estimate, dates or status changed, or anything that decides its giver's and
  receiver's hours in its periods did — the stored value, the unit, an absence override, or an Absence record
  (`capacityFingerprint`); a cell is stale when its stored value changed. The review window runs the same check while open: a stale move is marked "Changed since proposed", cannot be ticked, and leaves the effect, the combined plan and the Apply count. The accounting lives in the pure `planApply` (`alloc-plan/alloc-apply.ts`); `onConfirm` only writes what it returns. ★★ The ONE apply toast names each skip
  reason apart (`applyToastText`): stale ("because the plan changed"), covered ("already covered by the task moves")
  and unchanged (a no-op move or cell, "they change nothing") — folding the last two into "plan changed" was a false
  reason (second review). ★ While the load hold is up (`isLoadHeld`, §774's step's own `loadPending`, threaded as
  `onIsLoadHeld`) apply writes nothing: the step would refuse the moves and the hour edits must not go alone. The
  activity log stores only the alternative's number and counts, never the model's summary text.
- **Plan with AI sees a person's load in other projects (§785).** Only in portfolio mode Turso with a live
  `tursoConfig`, a project open (`currentProjectId !== null`) and more than one project (`available` in `useCrossProjectPeople`, `use-cross-project-people.ts`; the
  hook is built once in `task-manager.tsx` through `useCrossProjectApp`, which keeps the call to one line under the
  size ratchet). Anywhere else the status is `"unavailable"`: nothing loads, the digest carries one line
  (`ELSEWHERE: other projects cannot be seen in this storage mode`) and the person's entry shows nothing. ★ The one
  exception is a Turso portfolio with a single project: the hook reports `singleProject: true` and the digest says
  `ELSEWHERE: this is the only project, there are no other projects` instead (`AllocElsewhere.singleProject`).
  ★ **Loading.** `request()` loads every OTHER project with `TursoBackend.load()`, SEQUENTIALLY (as
  `use-portfolio-health.ts`); every request reloads (no cache), but a request made while a run for the same scope AND the same database is
  still in flight is ignored (a config change starts a new run, and only the newest run writes its result); archived projects are not loaded (the list is `tursoProjects`, never `tursoArchived`);
  a project that fails is skipped and listed in `failures`. ★ **People protection of the other projects:** each loaded project's
  `settingsOverrides` go through `isPeopleProtected` (protected is the DEFAULT); a protected project is left out of
  `elsewhere()`, `suggestionHours` and the task counts, and named in `protectedProjects` (digest note `ELSEWHERE: not
  counted, because these projects protect their people: …` and a window note), but still appears in `matches` so the
  person's entry lists it. A failed `person_links` read drops any earlier result for the
  project (status `idle`, `loadFailed`), so old figures are never used beside a "not counted" message.
  It captures `getScopeEpoch()` before its first await, re-checks after each, and refuses to start while
  `loadPending`, but REMEMBERS the ask (`wantedRef`) and an effect that only calls `request()` starts it when the hold
  ends. A link write that lands while a run is in flight is re-applied over the links that run read (`runWritesRef`),
  so a reload racing a confirm cannot drop it from memory. Opening Plan with AI calls it (`use-alloc-plan.tsx`) and Run
  returns without sending while the status is `"loading"`, and while it is `"idle"` without `loadFailed` (it asks
  again, and the window says the hours are not loaded); opening an existing person's entry calls it too (`resource-links-section.tsx`). Loading runs
  `CREATE TABLE IF NOT EXISTS` DDL in each project, as Portfolio health does; no project data is written.
  ★ **Matching** (`matchPeople`, `cross-project/person-match.ts`, pure), per pair, in this order: a live `different` row
  means no; a live `same` row matches (`via: "confirmed"`); an overlapping usable email (trimmed, contains "@",
  compared over `email` + `emails`, case-insensitive) matches (`via: "email"`; the person's entry offers "Not the same" on such a row, which writes a `different` row, and Undo restores the email match); equal first + last name with a usable
  email missing on at least one side is only a SUGGESTION and adds no hours; two differing usable emails never suggest.
  ★★ **The two verdicts go stale differently, on purpose.** A `same` row is live only while both resources still carry
  the stored first name AND last name, each compared separately, so a re-minted id or a re-split name cannot inherit a
  confirmation. A `different` row applies whatever the names are now, because a rejection can only remove a relation;
  the price is that a re-minted id inherits it until someone presses Undo in the person's entry (§788: only when the person's rows were NOT swept, see the exceptions under "Deleting a person removes their rows"). A row naming a
  project not in the list or a missing resource id matches nothing. Two resources of one other project matching the
  same person BOTH count and their hours are summed (`figureFor` in `cross-project/elsewhere-hours.ts`). External and
  inactive resources count.
  ★ **Hours** (`elsewhereFor`, pure): the other project's `Resource.utilization` read as its Planning grid reads it
  (`periodCapacityHours` over that project's `ResourcePlan` periods, its absences, the app's workday hours and
  holidays), spread over this plan's periods by overlapping workdays. A project is always read over a plan: `rowsToWorkspace`
  fills in the app's default plan window when a project has no stored plan row, so a project never reads as having no plan. The tasks hint (open tasks owned by `resourceId`, else the typed name equal to the
  resource's display name; count and remaining hours from `remainingEstimateMinutes`, no titles) is for the model only
  and is never added to the hours.
  ★ **Digest.** `buildAllocContext` (`alloc-plan/alloc-plan.ts`) reads an optional `AllocContextArgs.elsewhere` (`AllocElsewhere`): under a person, one
  `ELSEWHERE "<project>": <period>=<h> …` line per project, listing only the shown periods that have hours (a project with open tasks but no hours there reads `no hours in the shown periods`); a project with neither hours there nor open tasks gets
  no line. Notes not tied to a person: `ELSEWHERE: other projects were not
  loaded` (status idle or loading; effectively a defensive fallback, because Plan with AI refuses to send in either state
  unless `loadFailed`), `ELSEWHERE: other projects could not be loaded` (the stored answers could not be
  read, `loadFailed`) and `ELSEWHERE: could not be read: "<project>", …`. The project name is a JSON string and the
  person's own name is not repeated on the line.
  ★ **Over capacity.** `alternativeEffect` (`alloc-effect.ts`) takes an optional `elsewhereHours(resourceId, periodKey)`;
  a cell is over capacity when this project's hours + elsewhere hours exceed capacity + `OVER_CAPACITY_TOLERANCE_HOURS`,
  and the `OverCapacity` row carries `elsewhereHours`. The elsewhere figure is never folded into this project's hours.
  ★ **Answers** live in the global `person_links` table (`person-links-schema.ts`, `person-links-store.ts`), kept OUT of
  `TABLE_NAMES` and built like `chat_threads`: DDL ahead of each read or write, one row per canonical pair
  (`project_a < project_b`), columns `first_a`, `last_a`, `first_b`, `last_b` (not one name per side), `decided_at`, `decided_by`
  (no e-mail addresses are stored: only names decide whether a `same` row is stale). A project hard delete removes every row naming that project on either side
  (`PROJECT_SCOPED_SIDE_TABLES`, `columns: ["project_a", "project_b"]`; the §204 guard checks all `project_<letter>` columns,
  since the table has no `project_id`).
  ★★ **Deleting a person removes their rows (§788).** `forgetPeople(ids)` on `useCrossProjectPeople` deletes every row naming
  (this project, id) on EITHER side (`deletePersonLinksForStatements`, chunked by 200: both sides match on the project AND the id, so
  another project's same-numbered id stays). FOUR paths call it, each with only the ids really removed: `handleDeleteResource` and
  `handleBulkDeleteResources` (`use-resource-directory.ts`, through the `onResourcesDeleted` arg of `useResourcePlanner`), the AI
  `deleteResource` (`use-chat-dispatcher.ts`), and the REDO of any of those deletes (`CapturePart.onRedoRemoved`, see
  [`undo.md`](undo.md)). task-manager builds the planner BEFORE `useCrossProjectApp` (which needs `resources`), so the planner
  reports through `useForgetPeopleBridge`'s `notify`, and `useCrossProjectApp` binds `forgetPeople` in an effect; the dispatcher is
  built after it and takes `crossProject.forgetPeople` directly. `use-forget-people.wiring.test.tsx` composes bridge, undo stack,
  planner and the app hook in that order; task-manager's own props are pinned by a source scan in `use-cross-project-app.test.ts`.
  ★ It is NOT refused while the cross-project data loads and needs no other project loaded (rows outlive the other projects);
  it rides `commit`, so a reload that read the rows first is corrected through `runWritesRef`.
  ★★★ **THE WHOLE FEATURE IS OFF UNLESS THE LIVE `storageKind` IS `"turso"`, NOT JUST `portfolioMode`.** `portfolioMode` is frozen at
  startup, and an in-place storage switch (Turso to Browser) made before §791 left `portfolioMode`, `tursoConfig` and `tursoProjectId`
  looking like Turso while the open workspace is a local copy. So `useCrossProjectPeople` takes `storageKind` (task-manager passes
  `settings.storageConfig.kind`) and folds it into `portfolio`: off Turso the status is `"unavailable"`, nothing is loaded, `request`
  does nothing, `confirm`/`reject`/`undo` refuse, the person's section renders nothing, and `singleProject` is FALSE (it is only for a
  Turso database with one project, so the digest never claims "this is the only project"; it says "ELSEWHERE: other projects cannot be
  seen in this storage mode" and the window shows no elsewhere note). `forgetPeople` gates on the same `portfolio`. The hook re-enables
  when the live kind returns to `turso` (pinned at the hook). Converting back into a Turso database that holds projects is refused ([§790](../open-followups.md#790-converting-a-local-copy-back-to-turso-writes-through-the-wrong-layout-and-may-empty-a-shared-database--closed-2026-11-02)).
  Since [§791](../open-followups.md#791-the-portfolio-flag-stays-on-turso-after-an-in-place-storage-switch-and-its-other-readers-are-unaudited--closed-2026-11-20) that switch is refused while the portfolio is on Turso, so the state survives only
  on a device that reached it earlier; this live-kind gate stays as the guard for such a device.
  ★ The AI `delete_resource` is refused while the LOAD HOLD is on (`isLoadHeld` = `isSwapInFlight() || loadPendingRef.current`, so a
  project swap, a same-project Reload, a backend rebuild and the first load), because the sweep is permanent while the delete is lost
  with the workspace it edited; only that tool is gated, and a cross-project reload is not the hold.
  ★ The delete confirmations say what Undo will not restore (`resourceDeleteAnswersNote`, "Any answers you gave…"), when other projects
  are ACTIVE (`crossProject.status !== "unavailable"`; the directory gets a boolean `sharesAnswers`, never a context read, so its memo
  holds, and a source pin fixes its mapping in `workspace-section.tsx`), and the `delete_resource` tool description says the same to the model.
  ★ Its failure has its own REQUIRED route, `onForgetError` → `allocElsewhereForgetFailed` (the delete stands; names may remain; use Undo
  while it is offered, then delete again), logged under ONE code, `crossProject.forgetFailed` (`FORGET_FAILED`; `commit` logs it and the app
  callback reports under the same code): "could not save your answer" would be false, and `commit`'s `onError` and `failCode` have no default
  so the sweep can fall back to neither.
  ★★ **WHAT IS STILL NOT SWEPT, or swept too early — THE ONE LIST** (the spec, the register closure and `docs/security.md` link here):
  (1) a sweep that FAILED; (2) an answer written after the sweep, by one still in flight when it ran, or by another tab or user who holds
  the person in their loaded data (writes are not ordered; accepted); (3) a person dropped by an import, a version restore or a project
  swap, which replace the list and are not deletes (nothing is detected by diffing `resources`); (4) a delete that NEVER SAVES: the sweep
  fires when the delete happens in memory, not when it is stored, so in the "Saving paused" state (or after a failed save) the banner's
  Reload can throw the delete away while the answers are already gone and the person is back (owner decision 2026-11-01: accepted;
  gating the sweep on the save would leave the name behind after Overwrite); (5) a person deleted in a LOCAL copy after a switch away from
  Turso and later converted back: the sweep is skipped there on purpose, and nothing sweeps on the conversion (since
  [§790](../open-followups.md#790-converting-a-local-copy-back-to-turso-writes-through-the-wrong-layout-and-may-empty-a-shared-database--closed-2026-11-02) a conversion into a database that holds projects is refused, so this needs one with none)); (6) Undo, which brings the person back but never their answers (owner decision 2026-11-01); (7) rows naming an ARCHIVED
  project: they are removed without the confirmation's clause, because the clause shows only when other projects are active and
  `tursoProjects` never holds an archived one, and they stay gone if that project is restored (owner decision 2026-11-01; no code change).
  The same missing clause follows when the project list failed to load or has not loaded, since `tursoProjects` is then empty too, while the
  sweep still runs; (8) a redo that FAILS and rolls the person back after its sweep went out, which loses the answers given after the Undo
  (`docs/AGENTS/undo.md`; needs a composite with a tracked fragment, in practice an AI batch that also changed the project; owner decision
  2026-11-01: accepted); (9) a delete with the Turso config blank while storage is Turso and a project is open: `portfolio` is false, so the
  sweep is skipped with no message and the name stays. Saves fail visibly in that state, so the effect is probably nil (owner decision
  2026-11-01: accepted, no code change).
  Popouts cannot delete (edit guard, read-only dispatcher).
  A failed write leaves the in-memory links untouched and toasts
  (`onWriteError`); writes are epoch-guarded. `decided_by` is blank today: the hook accepts `actorLabel` but
  `task-manager.tsx` does not pass it. Confirm / Not the same / Undo are in two places that write the same row: the
  person's entry (`resource-links-section.tsx`, with a `HelpIconButton` for `feature-cross-project-people` beside the
  `InfoTooltip`, because a tooltip cannot carry a link; the review window's elsewhere label in `alloc-plan-moves.tsx` pairs the same two) and the review window (`alloc-elsewhere-suggestions.tsx`, for
  the resources the active alternative touches, and only for a suggestion whose person has hours in the plan's periods:
  `suggestionHours(rel) > 0`; it sums the whole plan window, as the over-capacity check does). Both disable their buttons while a load runs, because a write during
  a reload would be lost in memory. ★ Neither is in axe's views (Turso-only), so their unit tests are the only a11y
  coverage; names are row-unique (person, project and ids).
- **Forecast import, Claude route (§500):** ONE forced `propose_forecast_mapping` call in
  `forecast-import-call.ts` (`runForecastImportCall`, through the shared never-log `runForcedToolCallWithStop`)
  reads one sheet and returns a COLUMN MAPPING, never a value. `claudeMappingOf` converts it or refuses it
  (`bad-mapping`); the hand route's reader imports with it, and Apply waits for the user's explicit
  "These columns are right". Engine, bounds and the single writer:
  [`budget.md`](budget.md) "Forecast import (§500)".
- **AI "Suggest RACI" (RACI matrix toolbar, 0.211.0; reads the work since §771):** plan-then-apply, mirroring
  `alloc-plan/`. Pure engine in `raci-suggest/`: `raci-evidence.ts` (`stakeholdersForItem` · `buildRaciEvidence`),
  `raci-context.ts` (`buildRaciContext`), `raci-suggest.ts` (`RACI_SUGGEST_TOOL` schema · `parseRaciProposal` ·
  `groundRaciCells` — re-grounds every UNTRUSTED model-proposed `{stakeholderId, milestoneId, role}` cell against
  the LIVE stakeholders/milestones, capped at `MAX_RACI_CELLS=200` with a `truncated` flag); one forced call in
  `raci-suggest-call.ts` (`runRaciSuggestion`, through the shared never-log `runForcedToolCall`); glue hook
  `use-raci-suggest.tsx`; review modal `raci-suggest-modal.tsx` shows every grounded cell's current value next
  to the proposed one, ticked by default, and applies only the ticked subset as ONE undo entry
  (`logActivity("ai.raciSuggest", …)`).
  ★★ **EVIDENCE IS COMPUTED BY THE APP, NOT MATCHED BY THE MODEL.** `stakeholdersForItem` matches an item to a
  stakeholder: an item whose resource id (`task.resourceId`, RAID `ownerResourceId`) names a LIVE resource matches
  only the stakeholders linked to that resource, with NO name fallback; otherwise its typed person (`assignee`,
  `owner`, `requestedBy`) is compared case-insensitively with the stakeholder's name and, when linked, the
  resource's display name. An item that reaches more than one stakeholder counts for NONE, and that is judged
  over EVERY stakeholder: `buildRaciContext` passes `buildRaciEvidence` a `buildMatchCtx` over the whole list, so
  a namesake beyond the 120 shown still makes a typed name ambiguous, while rows are emitted only for the shown
  stakeholders. `buildRaciEvidence`
  tallies per stakeholder and milestone, over the milestone's scope (`linkedTaskIds`): tasks owned (and closed),
  RAID owned (open per `isRaidActiveForReview`, by category) and changes requested; a pair with no count gets no
  line, and a milestone with an empty scope gets none, so the model falls back to titles there (the system prompt
  in `raci-suggest-call.ts` says scope is the number of linked tasks and tells the model to judge a scope-0
  milestone from titles, discipline and grade as it would without evidence, while still omitting any cell it is
  not confident about). Documents have no
  author, so their titles are milestone context only. `buildRaciContext` takes ONE input object (the hook gets
  tasks, RAID, changes, resources, roles, disciplines, grades and documents as props, not from `useWorkspace()`)
  and emits stakeholder rows with discipline and grade, milestone rows with scope size and document titles
  (`MAX_DOC_TITLES_PER_MILESTONE`, `DOC_TITLE_CHARS`), an EVIDENCE block cut at `MAX_EVIDENCE_LINES` from the
  END (earlier milestones stay complete) and a REQUEST block. `truncated` is set by exactly three
  things: the stakeholder or milestone caps (120 / 60), more than 500 evidence lines, and a request cut at 2,000
  characters. Dropping document titles beyond 5 on a milestone does not set it (owner decision, 2026-10-31:
  titles are milestone context, never person evidence, and the notice is about people and evidence Claude did not
  see), and neither does a shortened description or document title. A size test pins the digest under 90,000 characters at the caps. Only people who already have a
  stakeholder row get a role; nothing creates a stakeholder.
  ★★ **THE REQUEST STAGE.** `use-raci-suggest.tsx` has an `input` phase: the Suggest button only opens the dialog
  (the modal's `stage` is `input`), nothing is sent until its Suggest button runs, and the request text is
  trimmed and capped at `RACI_REQUEST_MAX_CHARS` before it is sent. It is not persisted. The system prompt says it
  cannot override the one-Accountable rule.
  ★★ **THE HANDOVER PAIR.** `groundRaciCells` accepts a new A on a milestone with exactly ONE stored holder only
  when the same proposal gives that holder a valid non-A role, and stamps `pairKey` (`handover:<milestoneId>`) on
  both cells; without the demotion the new A is skipped as `accountable-needs-demotion`
  (`raciSuggestSkippedDuplicateNeedsDemotion`). A milestone with several stored A's accepts no handover. The modal
  renders the pair as one row with one checkbox (naming the new holder's current role when they have one,
  `raciSuggestHandoverRowWas`), and `onConfirm` runs three steps in this order: it drops the cells whose
  stakeholder was deleted since the proposal; `dropStaleAccountables` re-reads the LIVE A holders and drops an
  unpaired A when its milestone now has another A holder, and a paired A unless the milestone's live holders are
  exactly the pair's demoted stakeholder; THEN `dropOrphanedPairHalves` keeps a `pairKey` group only when it is
  exactly one A and one non-A, and drops any other group whole. In that order, because the fold would otherwise
  skip a deleted half silently, and a stale A dropped after the orphan check would leave its partner to be saved
  alone, against a state that changed since the proposal. That lone half does not always break the
  one-Accountable rule: a lone demotion leaves the milestone with no A, but when the deleted stakeholder is the
  demoted holder their stored A goes with them, so a lone new A would leave exactly one. The drop is still right
  in both cases, because the state changed. ★ The re-check is CONSERVATIVE on purpose (owner decision,
  2026-10-31): when the live Accountable state of a milestone changed after the proposal, its handover is dropped
  even when writing it would still leave exactly one A — e.g. the old holder lost A meanwhile, so the pair's
  demoted stakeholder is no longer the live holder. The user re-runs Suggest RACI against the new state.
  ★★ **THE FOLD-PER-STAKEHOLDER LANDMINE — distinct from the bulk-edit FUNCTIONAL-SETTER landmine above,
  and NOT covered by it.** `useStakeholders.handleSaveStakeholder` already IS a functional setter
  (`setStakeholders(prev => …)`), so this is not that bug. The defect sits one layer up: `onSave` (the
  stakeholders pane's save handler) takes a SINGLE stakeholder and writes the CALLER's object verbatim, while
  `setRaciRole` (`stakeholders.ts`) returns a pure copy of a SNAPSHOT. Calling `onSave` once per accepted CELL
  means two accepted cells on the SAME stakeholder (different milestones) each fold into the same stale
  snapshot — the second `onSave` call silently drops the first cell's RACI entry. `foldCellsByStakeholder`
  (`use-raci-suggest.tsx`) collapses every accepted cell into ONE updated `Stakeholder` per person BEFORE any
  save happens, so `onSave` runs exactly once per touched stakeholder. ★ TEST TRAP: a fixture with one cell per
  stakeholder passes whether or not the fold happens — seed TWO accepted cells on ONE stakeholder to make the
  defect (and the fix) observable.
  ★★ **AMBIGUITY IS MEASURED AGAINST THE WORKSPACE, NOT THE PROPOSAL.** `raci-suggest-modal.tsx` qualifies a
  colliding name as `Name (#id)` using counts over the LIVE `stakeholders`/`milestones` lists (the same
  case-folded tally as `raci-panel.tsx`'s `labelFor`), for BOTH the accessible name and the VISIBLE text.
  Scoping the check to the proposed cells looks equivalent and is not: one proposed "Ada" while a second
  "Ada" exists in the project renders bare, and the user cannot tell which person this write lands on. Neither
  can `Milestone.name` be assumed unique — the milestone half needs the same treatment. ★ TEST TRAP: every
  fixture that keeps BOTH colliding rows in `cells` gives the same answer under either scope, so it proves
  nothing — seed the collision with only ONE side proposed. ★★ Qualifying only the `aria-label` and leaving
  the visible text bare is its own bug: it leaves the sighted user with strictly LESS information than the
  screen-reader user, in a dialog whose entire job is choosing which rows to commit.
  ★★ **THE CONTEXT CAP MUST REACH THE USER.** `buildRaciContext` caps at `MAX_CONTEXT_STAKEHOLDERS`/
  `MAX_CONTEXT_MILESTONES` and returns `truncated`; the hook surfaces it as `contextTruncated`, which the
  modal renders as its OWN sentence (since §771 the same flag also covers the evidence and request cuts, never a dropped document title). Keep it distinct from `truncated` (the RESPONSE cap): they have opposite
  causes, and a capped INPUT means a missing proposal may simply be someone the model was never shown —
  otherwise silence reads as "Claude decided they need no role". This flag was computed and dropped on the
  floor at first, with only its engine unit test consuming it — so the engine test passed while the product
  had no such behaviour. A flag whose sole consumer is its own test is not a feature.
  ★ The modal's zero-cell branch must NOT say "Claude proposed no assignments": the hook only opens the
  preview with zero cells when everything was SKIPPED, so that sentence is false exactly when it renders.
- **Inline "Ask Claude" edit (SP1):** a per-item edit popover (✨ hover icon on the task table row + Kanban
  card, or the row menu) takes a natural-language instruction and INVERTS the chat loop: ONE bounded
  `callClaude` call proposes tool calls but nothing executes yet. Pure `inline-ai-edit/plan.ts`
  `describeToolCalls` turns the returned tool_use blocks into a preview `EditPlan` (field diffs + related-item
  creates — RAID/change/milestone/stakeholder) the user reviews before Confirm; Confirm replays each call
  through the EXISTING `runTool` dispatcher (same per-entity `sanitizeX`), so it's plan-then-apply layered ON
  TOP of the chat tool schemas — ZERO new AI tools, Workspace fields, or backend write paths. New modules:
  `inline-ai-edit-call.ts` (the bounded call), `use-inline-ai-edit.ts` (the propose→preview→confirm/cancel
  state machine), `inline-ai-edit-popover.tsx` (the UI), `use-tasks-inline-ai-edit.tsx` (tasks-pane glue — a
  `.tsx` hook, coverage-EXCLUDED like the other Phase-3 glue hooks, keeping `tasks-section` under the size
  ratchet). Gated `isAiEnabled && !isPopout && !task.jiraKey`. ★ a request-generation nonce discards a stale
  proposal/confirm if the popover is reopened with a new instruction before the in-flight call resolves. Logs
  a new `ai.inlineEdit` activity kind. Wired into `task-row.tsx` (`RowContextValue`) + `task-kanban-card.tsx`
  (props — the board renders outside `RowContextProvider`, see the Kanban board bullet above).
  ★★★ **PREVIEW/APPLY PARITY — the invariant the whole preview exists to hold.** For every field a
  chat write tool can affect, the preview must show either the value the writer will STORE, or a
  rejection the writer will HONOUR and the user can SEE. Three asymmetries make that hard, and each
  has shipped a defect:
  (1) the preview judges fields ONE AT A TIME while a writer's gate can be JOINT over the merged row
  (§384 — a mononym rename previewed `lastName` rejected while the write stored `""`), which is why
  the descriptor carries `requiredNonEmptyGroups`;
  (2) a write ALIAS rewrites fields that are not in `diffFields` at all (§372 — `resource.name` →
  `splitName`), so the preview MIRRORS that projection before its diff loop, and a second copy of
  that rule is how the two drift apart again;
  (3) the full-record sanitizers REBUILD the row, so a value they refuse is not merely un-applied —
  the key is omitted and a populated field is CLEARED, while the preview refuses the same value and
  the card reads "unchanged". That last one is closed at the MERGE SITE, never in the sanitizer:
  `dropUnacceptedRaidFields` / `dropUnacceptedChangeFields` / `dropUnacceptedMilestoneFields` hoist
  each sanitizer's OWN predicate to the patch level, because those sanitizers also run on the load
  paths where there is no prior value to preserve.
  ★★ **WHICH CONSUMER LOSES DATA DEPENDS ON THE DIRECTION OF THE DIVERGENCE.** For a preview that
  shows a value apply will not store, the REBUILDING consumer (`use-inline-entity-edit.ts`, which
  reconstructs its patch from `plan.updates`) is the one that misfires. The two REPLAYING consumers
  (`chat-proposal-apply.ts`, `use-insight-recommendations.ts`) resend the original
  `ProposedCall.input` minus every field the plan put in `plan.rejected` (`stripRejectedFields`,
  §534), so a preview that rejects a value the writer would ACCEPT now drops a legal edit, and a call
  whose every field was rejected is not sent at all. Neither is "the" data-loss path, and assuming one
  is how §384 was mis-scoped.
  ★★★ **THE PLAN JUDGES THE CALL THAT IS SENT, NOT THE ONE THE MODEL WROTE.** A sibling field is
  normalised against the MERGED row, which carries every input value — including one the same pass
  rejects (`resource.emails` dedupes against the merged `email`). So `describeEntityCalls` judges each
  block, and if any field was rejected it RE-JUDGES the block with every rejected field removed, until a
  pass adds no new rejection (`describeBlockUntilStable`). The final pass's rows are the plan's rows;
  `rejected` is the union over passes. Every consumer inherits it, so the card, the inline patch and
  `stripRejectedFields` all read the plan of the stripped call. ★ Each block is judged on its OWN, so
  the absence date-swap step (`crossFieldRewrite`) no longer patches a row pushed by an EARLIER block —
  this matters only for multi-block inline edits of one absence, where the card may now show an earlier
  block's row that a later row for the same field overrides in the last-wins patch.
  ★★ `tool-input-coverage.test.ts` fails when a DECLARED tool input is neither previewable nor
  excluded with a written reason — the property is enforced rather than maintained. ★★★ Read its
  reach exactly, because it is WIDER than it was and still bounded (§401, CLOSED 2026-09-06). It now
  carries a SECOND scan that reads the task write path's SOURCE for `input.<name>`, so an input
  `buildPatch` accepts that no schema advertises — `update_task`'s legacy `notes` — is caught as
  well. That scan reads ONE file, and `update_task` is the only update tool whose accepted surface is
  enumerable from source at all, because it alone is built by a whitelist; the other entity update tools go
  through `patchWithoutId` (`grep -n 'patchWithoutId(' src/app/chat-tools.ts`), which forwards whatever the
  model emits minus `id`, `expectedToken` and the token-excluded fields. So a green run means "every
  declared input is covered, and every input the TASK write path reads" — never "every accepted input on
  every update tool is covered".
  ★★ `plan.sanitizer-parity.test.ts` compares the preview against the SANITIZER;
  `plan.write-path.test.ts` replays through the REAL dispatcher. The second exists because the first
  structurally cannot see a dispatcher-level derivation — and because a reader built on a raw
  sanitizer is blind to a merge-site guard, which once left four CLOSED defects being excused as
  open gaps by a fully green gate.
  ★★ **A FOURTH SITE SHARES THE RULE: the project card (§715).** `update_project` has no
  `INLINE_DESCRIPTORS` entry, so `describeProjectPlan` (`chat-proposal-describe-project.ts`) builds the
  rows from `applyProjectPatch`, the SAME per-field judge the write runs, and re-judges the call that is sent
  until no new field is refused. A refusal's `detail` is the bare reason; `PlanDetail` prefixes the field
  in the project form's label (`PROJECT_FIELD_LABEL_KEY`), so the plan stays i18n-free.

  ★★★ **`callInlineEdit` STRIPS `viewDigest` from the snapshot and must keep doing so.** Inline edit does
  NOT build its own snapshot — `use-inline-entity-edit.ts` calls the SAME `dispatcher.getSnapshot()` the
  chat panel uses, so it inherits whatever that carries. Left in, the VIEW STATE block lists up to 15
  NEIGHBOURING rows WITH IDS from the surface the editor was opened from, directly contradicting this
  call's own scope block ("Do NOT update or delete any OTHER item") — a mutation planner handed a menu of
  things it was just told not to touch. `inline-ai-edit-call.ts` therefore passes
  `{ ...args.snapshot, viewDigest: undefined }`. ★ Pinned by `inline-ai-edit-call.test.ts` ("strips the
  view digest…"); its control asserts `VIEW SCOPE`, NOT the item label — the label comes from `scopeBlock`
  independently of `buildSystemPrompt`, so controlling on it proves nothing. ★★ Any NEW consumer of
  `getSnapshot()` must make the same decision explicitly.
- **AI "Deduplicate & unify tasks" (Open Points):** a toolbar action that PROPOSES duplicate merge groups,
  the user reviews/confirms, then it applies — plan-then-apply layered ON TOP of the existing task path (ZERO
  new AI tools, Workspace fields, or backend write paths). Pure i18n-free contract in `task-dedup/dedup.ts`
  (compact task digest → forced `propose_task_merges` tool schema → parse the UNTRUSTED model output →
  ★★ `groundMergeGroups` RE-GROUNDS every keep/merge id against the LIVE task list, so a hallucinated id can
  NEVER touch a real task); the non-hook `runDedupProposal` (`task-dedup-call.ts`) mirrors
  `scheduled-job-analysis.ts` EXACTLY (ONE forced call, no agentic loop, NEVER logs/echoes the apiKey or
  response body — thrown errors carry only HTTP-status + safe body tokens). `use-tasks-dedup.tsx` is the
  propose→preview→confirm/cancel state machine (a `.tsx` glue hook, coverage-EXCLUDED like the other glue
  hooks); `task-dedup-modal.tsx` is the review modal (per-group deselect). ★★ Confirm folds the duplicates +
  applies the KEEP task's sanitized unified fields via a FUNCTIONAL `setTasks(prev=>…)` updater and records
  ONE undo entry (removed duplicates + edited keeps). Gated `isAiEnabled && !isPopout && tasks.length >= 2`.
  ★ The user's half of that gate only DISABLES the IDLE trigger: with AI off, no key or no current AI data
  disclosure consent it renders disabled with the hint `aiNotReadyHintKey` picks — `aiActionNeedsConsent` when the
  switch and a key are there but the consent is missing or stale, otherwise `aiActionNeedsAi`. ★★ A RUNNING
  request's Stop stays ENABLED when AI stops being ready meanwhile (consent withdrawn, key removed, AI switched off
  in another tab — cancelling must always work), and no hint is shown or handed to the toolbar beside a live Stop
  (the dedup and work-breakdown hooks return no `unavailableReason` while thinking). All four triggers behave so:
  Deduplicate & unify, Suggest RACI, Plan with AI and Optimize with AI. ★ A deployment that blocks AI (`isAiDeploymentOn` false: switched off or an
  invalid setting) HIDES all four triggers instead, with no reason text: the user cannot switch AI on there, and
  Settings already names the block (`aiDeploymentBlockedMessageKey`). The hint goes in through
  `AiTriggerButton`'s `unavailableReason`, which keeps a real `disabled` and shows the hint as VISIBLE muted text
  beside the trigger, also its `aria-describedby` description and `title`: a disabled button takes no keyboard
  focus and `title` never shows on touch, so a title-only hint reached mouse users alone. ★ A toolbar holding
  several triggers unavailable for the SAME reason writes it once: the Open Points toolbar passes each trigger's
  reason (the hooks' `unavailableReason`) to `useSharedAiReasons`, wraps its row in `SharedAiReasonsProvider` and
  renders `SharedAiReasonTexts` after the dedup trigger; a trigger whose reason is shared points `aria-describedby`
  at that one copy and renders none, while a reason only one trigger has stays beside it. A
  popout or fewer than two tasks renders none (RACI also hides with nothing to assign against, Plan with AI
  with no resources, both under people protection). No duplicates → toast; usage-limit / API errors surface via the shared `classifyAiError`. New `ai.taskDedup`
  activity kind + EN/DE strings. Wired into the Open Points toolbar (`tasks-section.tsx` → `task-manager`).
- **AI "Optimize with AI" (Open Points) and the `optimize_wbs` chat tool (§3):** plan-then-apply over the
  existing task path, mirroring `alloc-plan/` — ZERO new Workspace fields or backend write paths. The model
  proposes five item kinds (split · regroup · newTask · estimate · link); the user ticks what to keep. Pure
  engine `wbs-plan/wbs-plan.ts` (`buildWbsContext` digest · forced `PROPOSE_WBS_TOOL` · `parseWbsProposal`,
  shape only · `groundWbsProposal` · `applyWbsProposal`); one forced call in `wbs-plan-call.ts` through the
  shared `runForcedToolCall`; glue hook `use-wbs-plan.tsx`; presentational `wbs-plan-modal.tsx`.
  ★★ Grounding is the anti-hallucination gate: an item naming an existing task is refused unless that task
  exists, is open, is not Jira-synced and is in the run's scope, in that precedence. An estimate on a target
  that already has one is refused, and so is a link that would close a cycle in the post-proposal graph.
  ★ A proposed group that EXACTLY (trimmed) matches an existing group keeps that spelling, because the
  Open Points filter treats "Design" and "DESIGN" as two groups. Only without an exact match is it
  matched trimmed and case-insensitively, the rule `open()` scopes a group by: for a regroup, the task's
  own group first, then the first existing spelling; a kept new group is remembered, so "Testing" and
  "testing" in one proposal become one. A regroup that resolves to the task's own group is refused
  (`sameGroup`); a move from "DESIGN" to an existing "Design" is a real move. A second split or regroup
  of one task is refused (`duplicateTarget`) only after a first one was KEPT: a malformed first split
  claims nothing. ★ But a piece target names a task and a piece number, never a split, so once a task has
  two split items, kept or not, a target on its piece 2 to `MAX_SPLIT_PIECES` is refused
  (`ambiguousPiece`) rather than bound to the kept split, and the "Not applied" row names that piece
  without the kept split's piece name; a piece outside that range is `unresolvedRef`. When every
  proposed item is refused, the preview still opens, showing only the "Not applied" list with its
  reasons and a Close button, with no Apply, no Cancel and no undo note; only an empty proposal is
  reported as "no changes". The instruction is capped at 1000 characters (`sanitizeText`) when it is
  proposed, as the chat tool's is, and a partial apply reports the applied and skipped counts in ONE
  toast (`wbsPlanAppliedSkipped`), since a second toast would replace the first.
  ★ That estimate rule covers estimate ITEMS only: a split's piece 1 rewrites the original row, so it may
  re-estimate and re-describe it; a blank (or sanitized-to-blank) piece-1 description counts as absent, and
  the preview shows the rename, the estimate before → after and a "replaces the description" marker.
  An item that cites a new task's ref or a split piece ≥ 2 `requires` that item's key, and apply drops it
  when that item is unticked. ★ Piece 1 IS the original row: grounding stores a piece-1 target as
  `{kind:"task"}`, so an estimate or link on it requires nothing and still applies when the split is unticked
  or skipped. ★ The preview shows everything apply writes: a new task's assignee, and a plain-text excerpt
  (`htmlPlainProjection`) of each new task's and piece ≥ 2's description. ★ Apply writes regroups before
  splits, so a split's new pieces take a regroup of the same task whichever order the model gave them in.
  ★★ It awaits the AI and then writes, so it follows [platform.md](platform.md) "The load hold": `open()`,
  the toolbar trigger and Apply refuse while `loadPending`, a hold that begins mid-flow closes the
  dialog or preview (the state through a render-time reconcile, as `use-blockers-window.ts` does; the abort of a
  running call and the discarded request generation through a refs-only effect, since refs may not be
  touched during render; that effect also records that the flow was not idle
  and shows the `wbsPlanClosedByLoad` notice when the hold ENDS, since the modal covers the app, the hold
  was not started from it, and while it lasts the shell, toast included, is a skeleton whose toast timer
  would run out unseen), and the scope epoch captured before the call is
  checked by `dropStaleScopeWrite` after it and again at Apply (a moved epoch drops the proposal with the
  `wbsPlanScopeChanged` notice). `getScopeEpoch` and `loadPending` are REQUIRED on `WbsPlanDeps`. ★ Apply re-checks every ticked item against the LIVE rows (a row that is no
  longer the identical object makes its item stale, counted in a toast), mints new ids at apply time, keeps
  piece 1 of a split on the original id, and records ONE `bulk.edit` field-patch undo entry over the EDITED
  rows only (created rows stay out of it — see [undo.md](undo.md) "Creates"). ★★ `optimize_wbs` is NOT an
  entity write: it opens the proposal (`openWbsPlan` → `useWbsPlan().open`) and writes nothing itself, so it
  sits in `chat-proposal.test.ts`'s non-write list and never stages a proposal card. It throws in a popout
  (`isReadOnly`) and when the flow did not open, naming the reason `open()` returned (`WbsOpenRefusal`:
  a pop-out, the AI off, a load hold, a run already open, a group no task has, or no open non-Jira task in
  scope) so the model can explain it. ★ The dispatcher passes its synchronously advanced `tasksRef` as
  `liveTasks`, so a task the chat created earlier in the same model turn is in scope; the hook's own list is
  synced only after commit. Gated `aiReady && !isPopout`.
- **AI doc ingestion / multimodal:** `chat-panel.tsx`'s `ContentBlock` union includes `AttachmentBlock`
  (image/document) from pure `chat-attachments.ts` (classify by mime+extension, build the Anthropic
  block — PDF/image as base64 `source`, text as `{type:"text"}` document source; NO parsing lib, Claude reads
  natively). ★★ READING the bytes is NOT here and no longer uses `FileReader` at all — that claim stood in
  this file after the pipeline moved: `attachment-ingest.ts` (`ingestFile` / `ingestBytes`) owns it and reads
  via `file.arrayBuffer()`. It is the single entry point for the consumers; see the attachment-ingest
  bullet in `AGENTS.md` for the rules that gate it. ★ There are TWO size caps, not one —
  `MAX_ATTACHMENT_BYTES` (20 MB) for a flat file and `MAX_MAIL_BYTES` (64 MB) for mail — and six kinds, not
  two: `pdf` · `image` · `text` · `office` · `html` · `mail`. A user turn with attachments sends `content` as
  `ContentBlock[]` (text block first, then attachments) not a string, and for a mail that is
  `flattenIngestBlocks(node)` — the whole tree, not the envelope. CSP already allows `api.anthropic.com`.
  Chat view is NOT in axe `A11Y_VIEWS` — verify chat controls by eye.
- **AI project creation:** Step 0 "Describe" in `CreateProjectWizard` (gated on a configured key) → ONE
  forced-tool Anthropic call (`tool_choice:{type:"tool",name:"propose_project"}`, no agentic loop) in
  `use-project-proposal.ts`; pure contract/transforms in `ai-project-proposal.ts`. The proposal pre-fills the
  form as a `Partial<ProjectFormDraft>` patch (`initialDraftPatch`), NOT a `ProjectMeta` —
  `sanitizeProjectMeta`/`draftFromMeta` need many fields + present arrays Claude can't infer (a sparse meta
  throws). Seed records run through each `sanitizeX` (temp id BEFORE sanitize) → `appendSeed`/`remapSeed`; no
  new Workspace field. Model-supplied URLs gated by `isSafeHttpUrl`. Empty-state offers "Configure AI
  assistant" (`BackendConfigModal` `children` + `AiSection hideUsage`). ★ The proposal seed NOW includes a
  `resources` list (`ProposalSeed`/`PROPOSAL_TOOL`/`TemplateSeed` all carry it) so the AI populates the
  directory; `remapSeed` id-maps the seeded resources and LINKS task `resourceId` / RAID `ownerResourceId` /
  stakeholder `resourceId` by case-folded name (or email) — an unmatched owner stays a plain-string assignee
  (FK undefined/null). When NO resources are seeded the person FKs are cleared exactly as before. Resource
  already round-trips all six paths, so no new write path / golden regen.
- **Project tools — `get_project` / `update_project` (§715):** the assistant reads and edits the open project's
  record. `project-ai-fields.ts` owns the field list: `PROJECT_AI_FIELDS` (what Claude may set, each with its
  per-field judge in `judgeProjectField`/`applyProjectPatch`) and `PROJECT_AI_EXCLUDED` (every other
  `ProjectMeta` key with the reason it stays a hand edit: contact persons carry personal data, the two legacy
  stakeholder lists are replaced by the register, knowledge links are picked in the Knowledge view). The new-project
  proposal fills the same fields (`ai-project-proposal.ts`), so a brief that says GDPR ticks the box. ★★★
  `update_project` is ALWAYS staged (`ALWAYS_STAGED_TOOLS` in `chat-proposal.ts`), even alone, and the card is
  built by `chat-proposal-describe-project.ts`. ★★★ The write goes through `handleUpdateCurrentProjectByMode`
  (`use-turso-projects.ts`, reached by `use-project-tools.ts` through `projectWriterRef`), the project form's
  own writer: in Turso multi-project mode the record lives in the projects table and the workspace save does NOT
  write it, so a bare `setProject` would show the change and lose it on reload. A project switch during the write
  drops it (`dropStaleScopeWrite`). ★ Edits are logged (`project.updated`, actor user from the form, `ai` from
  the assistant) and the assistant's edit is one undo step (`project-meta-edit.ts`); a refusal, failure or switch
  logs nothing. The activity panel names the changed fields with the form's labels, including the keys only the form edits
  (`PROJECT_META_LABEL_KEY`, total over `ProjectMeta`). ★★ Both project label maps live in `project-field-labels.ts`,
  not `inline-ai-edit/field-labels.ts`: `activity-message.ts` is in the sample generator's DOM-free graph, and
  importing them from `field-labels` reached `plan.ts` and so `rich-text-projection`, which failed the DOM-free guard
  in `rich-text-plain.test.ts` (that guard follows `import type` lines too).
- **Create project from source:** the create wizard's Step 0 (extracted to `step0-import-panel.tsx`) adds
  Upload-file / SharePoint / Confluence-URL import alongside Describe; all funnel into
  `useProjectProposal().generate(...)` — widened to `string | ContentBlock[]` (multimodal: PDF/image read
  natively via `chat-attachments`, NO parsing lib). File AND SharePoint both call `ingestFile` / `ingestBytes`
  and push `flattenIngestBlocks(node)`. The panel's own `readFileData` and `arrayBufferToBase64` are GONE
  (REMOVED with the pipeline move — do NOT reintroduce either), as is `mimeForKind`, whose per-kind
  `image/png` guess is replaced by a per-EXTENSION fallback inside the orchestrator. ★★ `mimeForKind` still
  greps as present because a comment in `attachment-ingest.test.ts` names it; `docs:symbols:check` counts a
  comment as existence, so a grep-says-it-exists is not evidence the code does. ★ Its error narrowing is
  exhaustive on purpose — an annotation spelling the variants out as literals: a new
  `IngestResult` error member must be handled here rather than silently joining the throw that abandons the
  WHOLE import batch. ★★ It guards which variants may reach that branch and says NOTHING about how any of
  them is RENDERED — "encrypted" was in the annotation while both call sites still rendered it as the
  generic source failure (`docs/open-followups.md` §352). SharePoint:
  `SharePointPickerModal` → `fetchSharePointFileContent` via Graph `/shares/{u!base64(url)}/driveItem/content`
  (reuses `PICKER_SCOPES`, no extra consent). ★★ Confluence: `src/app/api/confluence/page/route.ts` MUST REUSE
  `api/jira/_helpers` (`parseJiraRequest`/`callJira`/`forwardJsonResponse`) — NEVER a raw `fetch` (that
  bypasses the SSRF allowlist to `*.atlassian.net` + Basic auth + timeout). Confluence is the SAME Atlassian
  host, just the `/wiki/rest/api/content/{id}?expand=body.view` path; validate `pageId` with `/^\d+$/`
  SERVER-SIDE before building the path (path-injection guard). Browser→`/api/confluence` is same-origin (no
  CSP host needed). ★ Gating: file+describe always, SharePoint on `isSharePointEnabled`, Confluence on FULL
  Jira config (`enabled&&siteUrl&&apiToken&&email`). ★ Error boundary: SOURCE failures → sanitized
  `importError`; the Anthropic `generate` failure → the hook's `aiError` (kept separate). No key/token/body
  ever logged or rendered.
- **Create-project multi-upload:** `step0-import-panel.tsx`'s file path takes `<input multiple>` → classifies + size-gates
  each into ONE `ProposalContent` (`MAX_IMPORT_FILES=10`, invalid/over-cap files skipped with a notice). A Timelog-style
  BLOCKING loading modal with a Cancel button aborts the in-flight call via a shared `AbortController` (`abortRef`);
  `generate(input, signal?)` + the wizard's `onIngest`/`runIngest(content, signal?)` forward the signal. ★ during the fast
  local READ phase `abortRef` is null so Cancel is a no-op.
- **AI Action Center suggestions:** Action Center "Analyze with AI" → ONE forced-tool call
  (`tool_choice:{type:"tool",name:"report_analysis"}`, no loop) in `runJobAnalysis` (`scheduled-job-analysis.ts`,
  called by `use-action-analysis.ts` and the scheduled-job runner), repeated once with 8192 tokens when the reply is
  cut at 4096 — a cut reply is never read; pure contract/
  transforms in `action-ai.ts` (`parseAnalysis` validates untrusted model output; `groundEntity` RE-VALIDATES
  model entity ids against the live workspace before any `requestOpen` deep-link — hallucinated id → fall back
  to `requestChat`). ADVISORY only (no write tool; deterministic `next-actions/` engine untouched; no new
  Workspace field). Hook lives in `task-manager.tsx` ABOVE the view so the in-memory result survives view
  remounts; bundle is `isPopout ? undefined`. Gated on key + `ai.actionSuggestions !== false` (default ON).
  Rendered above the now/soon/monitor tiers; AI rows use a separate `ai-action-row.tsx` (NOT `ActionRow`).
- **AI scheduled jobs:** opt-in recurring analysis of ONE named project per job, kept as a report (§772). Pure i18n-free `scheduled-jobs/` engine
  (`slotFor`/`isRunnable`/`appendRun`; `now` ALWAYS passed in — no `Date.now()`/`new Date()` inside).
  Global `scheduled_jobs_v2` store (JSON-blob row; the pre-§772 `scheduled_jobs` table is read ONCE by a one-transaction migration marked by a `__migrated__` row, its rows are then switched off and it is never written again, so an older build cannot strip a job's project, key, zone or instruction; the store module still falls back to localStorage without a Turso config, but the Settings section and the runner need a Turso portfolio, so no job runs there) OUT of `TABLE_NAMES`.
  ★★ `useScheduledJobs` has TWO instances (the runner's in `use-ai-orchestration.ts`, the Settings list in
  `scheduled-jobs-section.tsx`). Its write chain is MODULE-level and every write makes each other mounted
  instance re-read the store (§750); per-instance, a job made in Settings never reached the runner until a
  reload, and two writers at once lost one write. A third instance needs nothing more.
  Runner `use-scheduled-job-runner.ts` lives in `task-manager` ABOVE the view; runs DUE jobs on
  mount/visibility/5-min-tick, SERIAL + overlap-guarded; one run per slot, guarded by the slot's `scheduled_reports`
  row (`runScheduledJob` in `scheduled-job-run.ts` claims it before any billed call; a failed run still writes its
  row, so a persistent failure is not re-billed every tick; `lastRunAt` is only a SECONDARY guard, see below). The call is the NON-hook `runJobAnalysis`
  (`scheduled-job-analysis.ts`) so the runner loops it; `use-action-analysis` delegates. ADVISORY only; never
  in popouts. Gated on key + `ai.scheduledJobs === true` (default OFF / opt-in — UNLIKE
  `actionSuggestions`'s `!== false`).
  ★★ **The claim is the report row, never the job store.** `scheduled_reports` has `UNIQUE (job_key, slot)` and the
  runner claims a slot with ONE `INSERT … ON CONFLICT DO NOTHING RETURNING id` (`scheduled-reports-store.ts`); only the
  caller that gets an id runs the job. ★★ The job store loses concurrent updates: each write is a load, a transform and
  a `DELETE` plus one INSERT per job in separate requests, so a write from another device in between is overwritten.
  Nothing that must not be lost may live there, which is why the claim is not in it. The runner judges jobs on a FRESH read of the job store (`loadScheduledJobs`: once on EVERY tick that passes the enabled, available and source guards, which also decides what is due, and again in `stillRunnable` before the claim and before the billed call), never the copy its hook read at mount; a failed read claims nothing. ★★ OWNER DECISION: a job runs AT MOST ONCE PER PERIOD, in its CURRENT zone: once per local calendar day (daily) or per local ISO week, Monday to Sunday (weekly). `periodStartFor` (`scheduled-jobs/schedule.ts`) gives the UTC instant the period began (local midnight via `zonedInstant`, so a 23 or 25 hour DST day is right); the pre-claim check (`hasReportAtOrAfter`), `slotStatus` and the session memo all ask about THAT instant, never the slot, so editing the time or zone later cannot bill again within the period (the UNIQUE claim still guards the exact slot). A period is remembered for the session ONLY when it is final (`slotStatus`: a finished report, or a running claim older than `RUNNING_STALE_MS` on the database clock, within the current period; a live row of a later slot in the period is `in-flight`, not final) or when this tab wrote the outcome itself; a live claim by another device (`in-flight`) and `claimed-elsewhere` are never remembered, because that claim may still be released as transient, so the slot is asked about again on the next tick (remembering it brings back the lost-slot defect). Job rows a newer version wrote are carried through every save: `sanitizeJob` keeps unknown fields in `extra`, and a job with an unknown type or cadence becomes a read-only `foreign` job holding its stored JSON, which never runs and can only be deleted (so does a job with no numeric id: a stable negative placeholder id, its row id written back unchanged). `lastRunAt` is NOT the guard that makes a slot due; the tick uses it once, as a
  secondary guard that can only skip a run: a job whose newest run record's `slot` (the slot it ran FOR; `ranAt` is when it ended and can be past local midnight, so the end time is never compared) is at or after the start of the current cadence period is not run (a record from an older version has no `slot` and keeps the old comparison, its `lastRunAt` against the current slot). The claim statement itself carries the period limit (`INSERT … SELECT … WHERE NOT EXISTS (a report of this job at or after the period start) ON CONFLICT (job_key, slot) DO NOTHING RETURNING id`), so two devices holding different slots of one period cannot both win; the pre-check stays only as a cheap early exit (a legacy job that
  ran today under a pre-§772 runner must not bill again when it is given a project; a `project-missing` record never counts).
  ★★ `slotFor` returns only TODAY'S slot in the JOB'S own time zone (null without a zone, off the weekday, or before the
  time), so a run missed on an earlier local day is SKIPPED, not caught up; an interrupted `running` row older than
  `RUNNING_STALE_MS` shows as failed and is never re-run. `scheduled_reports` is a side table registered in
  `PROJECT_SCOPED_SIDE_TABLES` (`project-side-tables.ts`), retained at `REPORT_RETENTION_PER_JOB` per job; the view is
  Turso-only. Its live probe, `e2e/scheduled-reports-claim-live.spec.ts`, has NOT yet been run against a real database.
  ★★ **A shared job runs on a device only after that device accepted it.**
  - **What is stored:** per device, in localStorage `aipm-cockpit:scheduled-job-acceptance` (`scheduled-job-acceptance.ts`),
    keyed by portfolio AND the job's permanent key (`acceptanceScope`: the backend the list is read from, its
    database URL, or `local`; entry key `scope|key`): the SHA-256 of a fingerprint of project + instruction
    (`storedFingerprint`, `"sha256:"` + hex; a time change keeps it), or `"declined:"` + that. ★★ Nothing written stores
    instruction text (§818), and the hash is cryptographic on purpose: whoever can edit a shared job must not be
    able to write a different instruction with the same stored value. An entry written before §818 holds the
    fingerprint text, which always starts with `[`, and reads as its hash, so earlier answers still count. ★ After every
    successful read of a portfolio's list, `pruneAnswers` (called in `useScheduledJobs`' `refresh`) rewrites leftover
    text as its hash in every portfolio and drops unscoped entries; only a NON-EMPTY read also forgets that
    portfolio's answers and marks for jobs the list no longer holds (an empty read passes `liveKeys` null). So old
    text survives only until the first successful read after the update. An older build reads every hashed answer as
    `changed`, or a hashed Stop as `declined-changed` (both fail closed), and writes text again, which the next read here rewrites. It forgets only entries already stored when the read began (`answerKeysOf`), so
    another tab's create-and-accept during the read survives; a wrong forget fails closed. A portfolio never opened
    again keeps its (hashed) entries. ★★ A cloned database holds the same job keys, so an answer given in one
    portfolio never counts in another: an entry of another portfolio, or an older entry keyed by the job key alone,
    reads `none` (it fails closed). The "edited here" marks are keyed the same way. Every reader and writer passes
    the scope: the runner's `isAcceptedHere` (wired in `use-ai-orchestration.ts` with the runner's config, pinned by
    `use-ai-orchestration.acceptance.test.ts`), the hook's writes (the backend the write went to), and the section, row
    and acceptance line — with the portfolio of the list ON SCREEN (`jobsSource`), not the active config. ★★ While
    that list is still the previous portfolio's (a switch whose new list has not arrived), the answer buttons are
    unusable (`aria-disabled`, as while a re-read is pending), and an Accept re-reads only from that portfolio
    (`readFresh(source)` rejects with `JobSourceChangedError` otherwise) and records only while it is still the
    active one (checked against `activeBackendRef`, synced in a layout effect so it is current from the commit on), so
    a press never answers in another portfolio; such an Accept answers nothing and says nothing. The row shows its
    state in the scope of the list on screen too. If the new portfolio's list cannot be read, the previous list stays
    on screen (its answers unusable) and the section says so with `scheduledJobsLoadFailedAfterSwitch` (the hook's
    `failedSource`: the active backend whose latest read failed, cleared by the next successful read). A failed FIRST
    read (no list shown yet) says `scheduledJobsLoadFailed` instead, so an empty list never reads as "no jobs" (§816).
    ★ The hook keeps `cfgRef` in step with `config` in a LAYOUT effect, like the section's `activeBackendRef`, so a
    read or write started in the commit that applies a switch already uses the new backend.
    States: `accepted` · `declined` · `changed` (accepted another version) · `declined-changed`
    (stopped another version, "Changed on another device", never "since you accepted it") · `none` · `cannot-run`
    (legacy or foreign job). ★★ A foreign job (one a newer version rewrote) KEEPS its permanent key in memory
    (`foreignJob` in `scheduled-jobs-store.ts`), so an edit of it made here reports "not editable", not "deleted";
    it still never runs (`isRunnable` excludes every foreign job) and never takes or shows an answer (the acceptance
    store's `keyOf` reads every foreign job as keyless, `isEditedHere` included).
  - **When it is written:** creating a job accepts it on that device (after its save resolves); otherwise ONLY the user's
    Accept, Stop or "Not on this device" in the Settings row writes it (`acceptJob` on the re-read job when it matches
    the row; `declineJob` on the displayed job).
  - ★★★ **An edit never answers.** `updateJob` and `assignProject` write no entry, ever: editing the project or
    instruction of a job this device accepted makes it read `changed` once the save lands, and the user accepts again; an
    edited stopped job stays stopped until answered. Editing it back to the version this device accepted makes it
    runnable again, because the old entry matches again. While the job is still the version this device saved, its
    row reads `scheduledJobChangedHere` (was accepted) or `scheduledJobChangedHereStopped` (was stopped) instead of
    the "changed" wording: `markEditedHere` records the saved version's `storedFingerprint` when such a save lands, in
    localStorage `EDITED_HERE_KEY` (so it survives a reload and is shared by this device's tabs; a `storage` event
    re-renders the row), `isEditedHere` compares it to the job as it stands (so a later change from another device
    reads as such again), and any answer or a delete clears it. Display only: it never decides a run, and storage
    that cannot be read or written reads as "not edited here".
  - **The instruction draft** (`useInstructionDraft`, `use-instruction-draft.ts`) saves on blur and on unmount, and
    counts as saved only once the write succeeds. ★★ Its save is CONDITIONAL, judged when the save RUNS:
    `updateJob(id, patch, key, { expectInstruction, onWritten, onRefused })` calls `expectInstruction()` inside the write chain,
    on the FRESH store list, and writes only while the stored instruction is that text (the stored text the field
    showed before that edit, or what this row's saves wrote since, learned through `onWritten` inside the chain) or
    already equals the text being saved (the same text from both sides is a success, not a refusal);
    `expectInstruction()` returning `null` refuses outright. Otherwise it writes nothing and rejects with
    `JobChangedError` (the list is read again, and the section does not count it as a failed write). So a save is
    refused only when the stored text changed from what this edit started from or this row wrote — whether or not
    this tab has re-read the job — and the row drops the draft, says so (`scheduledJobDraftDropped`) and offers the
    refused text read-only below the field (see "lost text" below). ★★ A refusal
    starts a new generation (a counter in the draft hook), bumped in `onRefused`, which the hook calls INSIDE the write
    chain where the precondition refuses, before any later queued save is judged: every save this row queued before it — the closing save
    included — is refused when it runs, whatever the stored text has done since, and an edit made after the refusal
    starts from the text then shown. A refused older save moves the field to the stored text only while the field
    holds no edit made since the refusal. ★★ Inherent limit: the check runs
    on a fresh read inside this device's write chain, but the store has no conditional write, so a change another
    device writes in the instant between this device's read and its write can still be overwritten. When the stored
    text changes: if it equals the draft, the draft rebases with no notice; the draft follows the stored text only when
    the field holds no unsaved change AND no save of this row is pending; otherwise the draft is kept and its save
    decides. After a failed save the field keeps the draft and the next blur retries; while the field still differs
    from the stored text, both answer buttons read "Not saved" (`scheduledJobNotSaved`), are `aria-disabled` and ignore
    clicks, with `scheduledJobChangeNotSaved` in the row's status. Draft notices outrank an ignored press; the
    ignored-press notice clears when the job's version or the draft's status changes (not on typing). ★ Closing the
    editor runs one last save on unmount; a failed save while the editor is open keeps the text in the field (above).
    ★★ **Lost text is offered for copying only, never put back.** Text this row could not save — refused (the job
    changed elsewhere), or a closing save that failed after the editor closed — is offered read-only in `LostTextBox`
    (`scheduled-job-lost-text.tsx`) below the instruction field: a `readOnly` textarea named
    "<`scheduledJobLostText`> – <job>", `aria-describedby` its visible hint (`scheduledJobLostTextHint`), and a
    Dismiss button (`scheduledJobLostTextDismiss`, named `scheduledJobLostTextDismissNamed`) that moves focus to the
    instruction field. The field always shows the stored text, so a press answers and a blur saves only what is shown,
    and a restore blocks nothing (only the open editor's failed-save flow reads "Not saved"). Only the newest text of
    one edit is offered (a save with a later save of the same refusal generation queued offers nothing); a refusal
    that resets the field also offers text typed into it since that save started. ★★★ Texts are added and removed
    ONE AT A TIME through `lost-draft.ts` (`addLostText`, `removeLostTexts`, `forgetLostDraft`) — never a whole
    list written over the stored one, which once let one row erase a text a closed editor had just kept — and every
    change is told to `subscribeLostTexts` listeners, so an open row also shows a text a closed editor lost after it
    mounted. A row subscribes with a replay of what is kept at that moment (merged newest first, texts only this row
    holds staying in place), so a text kept between its first render and the subscription is not missed; the removal
    of a text the job holds runs BEFORE the subscription, so the replay never shows one (one commit at mount); a
    change that alters nothing returns the same state (no render). The offered texts and the draft status are ONE
    state: a removal reported by another writer that empties the offer ends its notice in the same update.
    They are kept per tab in sessionStorage `LOST_DRAFT_KEY` (newest first, `{ text, reason }` per
    `lostDraftId`: the portfolio and the job's `jobSaveId`, so a cloned database holding the same job key never offers
    another portfolio's text (§816); every access guarded, a storage that cannot be used keeps nothing but the open row still shows the
    text; older single-entry shapes are ignored) and offered again when the row next mounts, with
    `scheduledJobDraftDropped` or `scheduledJobLostNotSaved` by the newest one's reason. Storage keeps at most
    `MAX_LOST_DRAFTS` (5) per job, dropping the oldest; an open row keeps showing every text it has offered. One box
    holds them all, separated by a blank line. A text the job holds is removed (at mount too). A successful save of
    this row (the closing one included) removes only the texts equal (trimmed) to what it saved; an answer removes
    none; Dismiss removes the texts shown (a text kept since and not yet shown stays); deleting the job removes all
    (`deleteJob`, or a re-read of the same backend no longer listing it). Nothing is kept for later for a job turned
    foreign. ★★★ **A job without a permanent key (a legacy job) shows its instruction READ-ONLY** — still focusable,
    selectable and row-uniquely named — with the visible hint `scheduledJobAssignProjectToEdit` linked by
    `aria-describedby` (`InstructionField`). So it never has a draft: nothing is saved, offered, kept or lost for it,
    and the draft hook has no keyless branch (its `id:N` save id is never written). Assigning a project gives the
    job its key, and the row then starts afresh with an editable field; the section then puts keyboard focus back on the
    new row's project select (`focusProjectOnMount`), so assigning with the keyboard does not drop focus to the page.
    The request names the portfolio as well as the id (ids collide across portfolios) and is dropped once another
    portfolio is on screen, and the fresh row takes focus
    only from the page, so focus the user moved elsewhere while the assign saved stays there (§816).
    ★★ The section keys each row by portfolio (the backend the list was read from, `jobsSource`), id and permanent
    key, so a portfolio switch, an id reused for another job, or a key given to a legacy job (here or on another
    device) starts a fresh row: no text, draft or notice is carried to another job. A row's other writes (name,
    cadence, zone, project) carry its job's key, `null` for a legacy job, which `matches` reads as "the job with this
    id that has no key" — unless this hook instance just minted that job's key AND its save landed (`resolveKey`; the
    key is recorded in the assign's `afterSave`, so a failed or refused assign leaves the job keyless and `null` keeps
    meaning the keyless job), so an edit the keyless row made before it saw its key still reaches the job. The record is forgotten once no job
    of that portfolio carries the key under its id (`forgetDeadMints`, on every list `refresh` reads and every list a write saves; `readFresh` does not call it), so a keyless job
    an older version recreates with the same id is again the job `null` means (§817). ★★★ Every user write from a row (`updateJob`,
    `assignProject`, `deleteJob`) is bound to the backend its list was read from, captured when it is issued: one that
    RUNS after the active backend changed is refused with `JobSourceChangedError` and writes nothing — never into the
    portfolio switched to. A refused instruction save keeps its text for copying (reason "notSaved") under that job,
    with any text typed into the field while that save was in flight (the field resets to the stored text), offered
    when the job's row next shows, and shows no notice; any other refused row edit (name, cadence, zone,
    project, on/off, delete) shows `scheduledJobChangeNotSavedPortfolioSwitch` (role=alert, cleared by the next
    successful write or Accept), so no refused edit is lost in silence. The runner's writes always carry the
    job's (non-null) key.
    ★ A user's edit (`updateJob` / `assignProject`) that reaches no job never resolves as written:
    a job deleted on another device rejects with `JobGoneError`, one that is still listed but no longer editable here
    (a newer version rewrote it; it keeps its key, so the edit still finds it) with `JobNotEditableError`, and
    `writeJob` reads the list again on either (and on a `JobChangedError`)
    whichever path the edit came from. `onWritten` runs only when a job was written; the runner's own writes to a
    gone job stay quiet. The section does not count `JobGoneError` as a failed write and shows
    `scheduledJobDeletedElsewhere` in its always-mounted status region — as does an Accept whose re-read finds the
    job gone — because the row disappears with the refresh. `JobNotEditableError` is not a connection failure either:
    the section shows `scheduledJobEditedByNewerVersion` in the same status region — as does an Accept whose re-read
    finds the job rewritten, which answers nothing (checked first, even when an answer changed during the read) —
    and the typed text is offered in the (now read-only) row's `LostTextBox` while it is shown, never kept for later;
    texts kept earlier for the job stay.
  - ★★★ **A press answers the version shown when it was pressed.** Pressing Accept / Stop or "Not on this device"
    does not take focus from the instruction field (`onMouseDown` prevents the default), so the press does not end
    the edit: the button answers the saved instruction, even while the field shows text not yet saved, and the edit
    saves on the next blur and then asks again.
    Backstop (`usePressGuard`): a press records the button's action, the job's fingerprint and whether it was saving —
    a pointer press on pointerdown, a key press on the first keydown of Space or Enter (Space clicks on keyup, so a
    held Space spans renders like a held pointer); the click is ignored when the job was saving at the press or is
    saving now, or when the action or fingerprint changed between press and release (`pressStillValid`). A press
    that is cancelled, leaves the button before release, or a button that loses focus leaves nothing behind. An
    activation with no press at all (a screen reader's click) acts on the current render; a held Enter or Space
    (key repeat) never answers — its repeated keydowns are default-prevented and a click while the key repeats is
    ignored silently. An ignored press says so in
    the row's status (`scheduledJobPressIgnored`, cleared by the next answer) unless the button visibly could not be
    used for the whole press ("Saving…" or "Not saved" at both press and click), where silence is correct.
  - ★★★ **Answer buttons wait for this device's saves.** `useScheduledJobs({ trackSaving: true })` (the Settings list
    only) exposes `savingJobs` (`jobSaveId`: the key, or the id of a keyless job), counted per job from the call until
    every save of it settled, success or failure; without the option the set stays empty and a save adds no `savingJobs` re-render.
    Meanwhile the row's Accept / Stop and "Not on this device" read "Saving…" (their names start with it, then the
    answer they will give), are `aria-disabled` and ignore clicks; a press that starts or ends while the job is saving
    is ignored, even if the save is over by the time of the click. When the save ends, a focused button keeps focus and
    its name becomes the answer again; the row's status region is unchanged, so nothing extra is announced.
  - **Accept** re-reads the store through `readFresh` (after the saves in progress settle; pending meanwhile) and accepts
    only the version the row showed; a job changed elsewhere is refreshed with `scheduledJobAcceptChanged`, and an answer
    given during the read wins. Other notices: `scheduledJobAcceptFailed` (re-read failed),
    `scheduledJobAnswerSaveFailed` (this device could not store the answer).
  - **Runner gate:** the runner filters before any claim and re-checks in `stillRunnable` (project, schedule,
    instruction and acceptance, against a fresh read). The "needs your OK" notice counts `none`, `changed` and
    `declined-changed`.
  - `useScheduledJobs({ refreshOnFocus: true })` (the Settings list only, never the always-mounted runner instance in
    `use-ai-orchestration.ts`) re-reads the store when the tab becomes visible again or the window regains focus. The row reads the device label with `peekDeviceLabel` (never writes during render); `ScheduledJob.createdBy`
    is display-only, never a permission, and is read only in the shape of a device label (1–32 letters, digits or
    dashes, `DEVICE_LABEL_SHAPE` in `scheduled-jobs-store.ts`); anything else reads as no creator.
- **AI weight suggestions:** "Suggest with AI" in the next-actions settings → ONE forced-tool call
  (`suggest_weights`, forced, NO loop) in `weight-suggestion-call.ts` (the fetch now routes through the shared
  `runForcedToolCallWithRetry` (`ai-forced-call.ts`) — the single never-log envelope; a 4096-token reply cut at
  `max_tokens` is asked once more at 8192 and never read, since `{}` would parse as "no change" (§763); never logs/echoes apiKey or body; thrown
  errors carry only HTTP-status digits or `"parse"`). Pure contract `next-actions-tuning.ts` + `weight-suggestion-ai.ts`; hook
  `use-weight-suggestions.ts`. ★★ EVERY model-proposed value reaching `settings.nextActions` MUST pass
  `parseWeightSuggestions` → `NEXT_ACTIONS_FIELD_COERCE[field]` — the SAME per-field validators
  `resolveNextActionsConfig` uses (hoisted to a shared exported map in `settings-types.ts`; a
  hallucinated/out-of-bounds value can never land). Accept writes via the settings setter (→ `writeSettings`),
  never raw setItem. Targets the 3 confidence weights by default; opt-in
  `ai.suggestAllNextActionThresholds` (default OFF) widens to all 10. Learning history +
  `summarizeTrendsForPrompt(actionTrends)` = INPUTS; ephemeral result; popout read-only. ★ A pure rationale
  sanitizer regex is the SHARED `CONTROL_CHARS = /[\x00-\x1f]/g` (use `\x` HEX escapes — never type literal
  control bytes; they corrupt the file to binary).
- **No `settings.mode` field:** PM mode is DERIVED — `deriveMode(settings.features)` (same call the chat
  snapshot uses in `use-chat-dispatcher.ts`). Reading `settings.mode` is `undefined`; use `deriveMode`.
- **View-scoped AI prompts:** before this, the assistant was told only `Current view: <name>` — a bare
  string with no meaning attached. `view-ai-scope.ts` fixes that: `VIEW_AI_SCOPE` is a **total**
  `Record<AppView, ViewScope>` (`purpose` / optional `reading` / optional `toolHints`) describing what
  every one of the app's views is for (all 37 `AppView` members today —
  `awk '/^export type AppView/,/;$/' src/app/nav-config.ts | grep -c '"'`). ★ Total BY CONSTRUCTION — adding an `AppView` is a typecheck
  error until it is described here, which is why there is deliberately **no** "every view is present"
  test: such a test could not fail. `view-ai-scope-block.ts` formats the registry into two blocks:
  `buildViewScopeBlock` (what the surface IS — call-invariant per view) and `buildViewStateBlock` (what
  is currently ON it). `buildSystemPrompt`'s SIGNATURE was deliberately not changed — both blocks derive
  from the `snapshot` it already receives, so `chat-panel.tsx` is untouched.
  ★★ **The scope block is NOT gated by `settings.ai.groundInGuides` and NOT counted in
  `GUIDE_CHAR_BUDGET`.** It is deliberately **not** an `OperatingGuide`, even though that type carries a
  `builtIn` flag that makes routing built-ins through the guide store look natural — the whole guide
  block is gated by that one user preference, so doing that would let a user setting silently switch off
  shipped product behavior. `VIEW_AI_SCOPE`/`VIEW_AI_DIGEST` stay their own registries.
  ★★★ **THE CACHE BOUNDARY, REWRITTEN FOR THE PROMPT-CACHE-LAYOUT SLICE.** This bullet used to argue
  cache placement per block — "invariant per view" vs "invariant per conversation", each block priced
  against the last. That whole framing was too narrow, and the narrowness was itself the bug it never
  found: Anthropic checks the prefix in the fixed order **`tools` → `system` → `messages`**, and a cache
  entry is reusable only while the prefix is byte-identical from the very start. So per-turn content
  placed ANYWHERE before `messages` makes the WHOLE transcript uncacheable, however many breakpoints the
  messages themselves carry — not merely the one prefix segment each earlier revision here argued about.
  That is what every volatile block below was doing while `buildSystemPrompt` put both halves in
  `system`: every message of every conversation was billed as fresh input on every turn. The full
  ordering argument and the Anthropic reference citations it rests on live in `chat-cache-layout.ts`'s
  file header — read that before reasoning about any of this from scratch again; this bullet only
  summarises the shape.
  ★★★ **THE FIX: `buildSystemPrompt` split in two, and the chat panel stopped putting the volatile half
  in `system` at all.** `buildStableSystemBlocks` returns the cached half only — `stableInstructions` +
  the guide block, `cache_control`-terminated — and is call-invariant except for the model's language.
  `buildTurnContext` returns the volatile half as a plain **string** (today, task count, app context,
  view scope/state, insights, the activity recap, the chat pointer) and is never followed by its own
  breakpoint. `chat-panel.tsx` sends `system: buildStableSystemBlocks(...)` and hands the turn-context
  string to `chat-cache-layout.ts`'s `buildWireMessages(messages, turnContext)`, which appends it as a
  trailing text block on the OUTGOING COPY of the last user message — after any `tool_result` blocks,
  which the API requires to lead — and never touches the persisted `messages` array (persisting it would
  leave stale "Today is …" lines down the transcript AND rewrite history's tail on every send, destroying
  the byte-identical prefix the next send depends on). `buildSystemPrompt` still exists as a thin
  composition of both halves in `system`, kept ONLY for `inline-ai-edit-call.ts` — a one-shot forced tool
  call with no transcript to protect, where relocating the volatile block would tune a working prompt for
  zero gain (see that file's own comment).
  ★★★ **A `cache_control` MARKER IS WRITE-POSITION METADATA, NOT PART OF THE BYTES THE CACHE MATCHES
  AGAINST.** Moving a marker off a message does NOT invalidate the cache entry that message sits inside —
  this is Anthropic's own stated behaviour ("strip `cache_control` markers before diffing: the moving
  marker always differs between adjacent requests and is not an invalidator"), and is now **measured
  against a live account, not only documented** — see the dedicated bullet below for the run. **Getting
  this backwards cost the slice a wrong rewrite once**: an earlier pass measured a marker-inclusive byte
  diff, concluded the cache was thrashing, and replaced the correct moving-boundary breakpoint with
  power-of-two bucket quantization to "fix" a cost that was never real — itself expensive (coverage
  between doubling points converges to ln 2 ≈ 0.69 average / 0.50 worst case vs ~0.11× for a boundary
  that moves every turn, roughly 3.4× more spent on history than necessary, plus a write point that
  could leave a short conversation under a model's minimum cacheable prefix and cache nothing,
  silently). `chat-cache-layout.ts`'s `stripCacheControl` test helper exists so nobody re-derives that
  same wrong conclusion from the same wrong assertion shape again.
  ★★★ **THE LIVE MEASUREMENT, RUN 2026-09-08.** Model `claude-sonnet-5`, one process, two arms of four
  turns each: OLD = the pre-slice layout (volatile block inside `system`, plain message array), NEW =
  this layout (`buildWireMessages` appending turn context to the last user message). Turn 1 is excluded
  from every cross-arm comparison — both arms share a byte-identical tools+system prefix, so whichever
  arm runs first pays the cache WRITE (1.25×) on it and the second merely READS it (0.1×); that
  asymmetry is turn ordering, not layout. From turn 2 on: OLD's `input_tokens` grows every turn (2480 →
  2683 → 2872) because the transcript is re-billed fresh each time, while NEW's stays flat (304 → 304 →
  304) because the transcript left full-price input; OLD's `cache_read_input_tokens` stays flat (18740
  flat) while NEW's grows (18740 → 21305 → 21487) as the transcript itself joins the cached prefix.
  NEW's `cache_creation_input_tokens` is 2565 on turn 2 (the transcript so far), then 182 and 182 —
  only that turn's incremental exchange. **The crossover is turn 3, and turn 2 alone is ~24% MORE
  expensive under the new layout** — token-equivalents at fresh×1.0 / write×1.25 / read×0.1: turn 2 OLD
  4354.0 vs NEW 5384.3; turn 3 OLD 4557.0 vs NEW 2662.0 (~42% cheaper); turn 4 OLD 4746.0 vs NEW 2680.2
  (~44% cheaper); cumulative turns 2–4 OLD 13657.0 vs NEW 10726.5 (~21% cheaper). A conversation that
  ends by turn 2 costs MORE under this layout; a longer one costs progressively less, and the gap widens
  because OLD's fresh input grows ~196 tokens/turn while NEW's stays flat. **Limits, read before
  generalising:** one model, one hand-built workspace snapshot (not a real one — `jsonToWorkspace` needs
  a DOM the harness didn't provide), one short follow-up conversation shape, and turn 1 excluded as
  arm-order contaminated. It says nothing about longer conversations, other models, or a real snapshot's
  volatility. **The harness that produced this is NOT in this repo** — it takes a live API key and lives
  in a session scratchpad, so this bullet is the only durable trace of the run; no path to it is
  recorded here on purpose, since a scratchpad path is machine- and session-specific and would rot
  immediately.
  ★★★ **THE ANSWER-QUALITY EVAL WAS RUN 2026-09-08 (`claude-sonnet-5`, 5 probes × 2 arms × 3 reps =
  30 live requests) AND FOUND NO REGRESSION — 30/30 hits under BOTH layouts, zero tool reaches.**
  The plan's Task 11 Step 5 and the spec's §6 call for a five-prompt eval comparing OLD vs NEW by
  inspecting the model's ANSWERS, which is a SEPARATE verification from the cost measurement above —
  that run counts tokens and cache flags and never once opens an answer. Each of the five moved
  blocks (today's date, view scope, insights, the activity recap, the chat pointer) carried a
  planted nonsense token no other part of the prompt can emit, so a hit is proof the block was read
  rather than a prose judgement. ★★★ **READ THE RESULT AS A CEILING, NOT A CLEAN BILL: OLD scored
  3/3 on every probe, so the eval had NO HEADROOM and can only ever have detected a LARGE
  regression** — a block the model stopped reading outright. At 3 reps a one-hit difference is
  inside noise, and nothing here speaks to subtler degradation. ★★ The harness is NOT in this repo
  and deliberately so (it takes a live key); it refuses to spend unless it first proves each planted
  token is present in BOTH arms and in the structurally different place each arm puts it — OLD
  inside `system`, NEW absent from `system` and present on the turn. A probe missing from the prompt
  would otherwise report a confident "no regression" while measuring nothing.
  ★★ **ONE REAL DIFFERENCE DID SHOW, and it is not a content loss: NEW is less terse.** On the
  insight probe — whose prompt says "exactly as written" — OLD answered with the bare token in all
  three reps and NEW answered with a full elaborated sentence in all three. ★★ **3–0 at n=3 per arm
  is SUGGESTIVE, NOT ESTABLISHED — Fisher two-sided p = 0.10**, i.e. a split this clean turns up one
  time in ten under the null. An earlier revision of this bullet called it "not noise", which applied
  a lax standard to the finding it wanted to be real two sentences after applying a strict one to the
  finding it wanted to be null. Content accuracy was identical; what shifted is adherence to a
  terseness instruction. It costs OUTPUT tokens, billed at 5×. Not filed as a defect — one probe, and
  a mechanism for it would be a story invented to fit n=3 — but do not cite "30/30" as evidence that
  nothing about the answers changed.
  ★★ **And "no change to the bytes the model receives — only their position" (the spec's own framing)
  undersells what moved.** The bytes are byte-identical, but they moved from a `system` block into a
  trailing text block of the last `user` message — that changes the ROLE under which the model reads
  every one of them (today's date, task count, view scope/state, insights, the activity recap), not
  merely their offset in the prefix. ★ No size figure is quoted here on purpose: the "1–3 KB" a
  reader will find nearby describes the GUIDE block, a different payload, and reusing a neighbouring
  number for this one is how an unmeasured figure acquires a citation. The eval above is what bears
  on this, and within its stated ceiling the role change cost no CONTENT. The spec names the fallback
  if a future eval goes badly: keep the view-scope block's output in `system` and take the smaller
  cache win. Not needed on this evidence; still available.
  ★★★ **THAT EVAL IS NOW IN-REPO AS `npm run ai:eval`** (slice H), and the two-file split IS the
  design. `scripts/ai-eval-lib.mjs` holds EVERY decision — probes, the seeded anchor, token minting,
  scoring, the graded axes, pre-flight, the verdict, the spend refusals — and is unit-tested with no
  network, no key, no clock and no filesystem, so every judgement the harness makes is checkable
  without spending anything. `scripts/ai-eval.ts` is I/O only and runs under `npx vite-node`
  precisely so it can import the app's REAL builders (`buildStableSystemBlocks`, `buildTurnContext`,
  `buildWireMessages`, `toolsFor`, `builtinSeeds`): a harness that rebuilds the prompt measures its
  own copy of it. Dry run is the default and spends nothing, but is NOT a degraded mode — it
  assembles every arm and runs every pre-flight assertion, so a moved symbol or a leaking token
  surfaces with no key at all. Spending needs an explicit `AI_EVAL_SPEND` opt-in and is refused
  outright under CI.
  ★★ **EXIT 2 IS THE LOAD-BEARING CODE**, the same split every other gate in this repo uses: 0 pass,
  1 a real regression, 2 the harness could not do its job (an incomplete run, a negative control that
  leaked, a null arm that itself fell). A run that measured NOTHING must never report 0 — that is a
  green light nobody earned; reporting a broken instrument as 1 is the same mistake from the other
  side, blaming a slice for the harness.
  ★★★ **THE POSITION ASSERTION IS THE LANDMINE HERE — ITS FIRST CUT WAS FALSE FOR THIS APP AND WAS
  SILENTLY SWITCHED OFF.** It was written to assert "arm A's target sits in `system`". Measured
  against the real builders, that is false for every probe: `buildStableSystemBlocks` contains NONE
  of the relocatable block builders and `buildTurnContext` contains ALL of them, so every relocatable
  block travels in the volatile half — which `buildWireMessages` places in the MESSAGES array, never
  in `system`. The false assertion was then buried under an `expectRelocated: false` escape hatch and
  read as passing, which is how a load-bearing check ends up permanently disabled. It now works the
  other way round: each arm DECLARES an `expectedHalf` (`"system"` or `"turn"`), and pre-flight
  asserts the target occurs exactly once in the declared half and ZERO times in the other. A missing
  or unknown half is a FAILURE, never a skip — a check that does not know where to look passes
  everything. The flag was removed; do NOT reintroduce it. ★★ **ITS LIMIT, stated because the first
  version's whole failure was an assertion nobody could state the limits of: when both arms declare
  the SAME half, those checks pass WITHOUT proving the arms differ.** Relocation is proven only when
  the two declared halves DIFFER. Since §483 the candidate is slice G2, and `declaredHalf` in
  `scripts/ai-eval.ts` gives each probe's half per layout: the `viewGuide` probe reads `system` on arm A
  and the turn on arm B, and the other five read the turn on both, so a variant that moves another
  probed block fails pre-flight. Block 0 carries no probe, so pre-flight also checks that arm B's
  `system` is arm A's block 0 byte for byte (`candidateSystem`). Runs recorded before §483 were A/A
  self-tests of the machinery.
  ★★ **THE FOUR GRADED AXES REPORT, THEY DO NOT GATE, AND TWO OF THEM CANNOT BE READ ALONE.**
  `adherence` is counted over HITS ONLY and is recorded with its denominator `adherenceOf`: a run
  that collapses to zero hits scores `adherence: 0`, which on a higher-is-worse axis reads as
  perfect — the worst possible run taking the best possible value. Never read it without the
  denominator. `outputTokens` carries the same shape of trap and NO denominator can fix it: a model
  that gives up tersely scores better than one that succeeds and explains itself, so a fall here
  ALONGSIDE a fall in hit rate is very plausibly one failure showing up twice, not a wash.
  ★★ **THE RECORDED `anchorSpec` CHANGES SHAPE AT THE SALT FIX, AND NOTHING COMPARES IT ACROSS
  RUNS.** All six entries in `docs/baselines/ai-eval-runs.json` recorded a FOUR-field `anchorSpec`
  (seed, words, targetAtFraction, decoyAtFraction). `ANCHOR_SPEC` now carries a fifth, salt, pinned
  to 1 so the anchor pair is no longer minted from the RUN salt — which is what made the documented
  "rotate the salt" repair trip the anchor guard. The next run therefore appends a five-field spec
  to a series whose earlier entries have four. Nothing reads `anchorSpec` across runs, so nothing
  breaks; it is recorded here so the discontinuity is not re-discovered later as a mystery.
  ★ The `anchorHash` is UNCHANGED and identical on all six entries — the new field pins the salt the
  pair was ALREADY minted at, so it moved no prompt bytes. Verify rather than trusting this line:
  recompute the hash from `buildAnchorPrompt` and compare it against the recorded `anchorHash`; a
  fifth field that had moved the bytes would show up there and nowhere else.
  ★★ **WHAT THE UNIT SUITE PINS THAT NOTHING ELSE COULD** — each was a SILENT failure, found by
  probing the lib rather than by reading it. (1) Planted tokens were not collision-free: 11 of salts
  1..5000 produced a within-run collision, including a target equal to its own decoy on the anchor
  arm, which `scoreResponse` can only ever call ambiguous, silently, forever. `plantedToken` now
  regenerates a candidate against every earlier id in a declared ORDERED id universe, so it is
  collision-free BY CONSTRUCTION, and an unknown id throws rather than losing the guarantee quietly.
  (2) `buildAnchorPrompt` silently dropped a token at boundary inputs; it now asserts as a
  POSTCONDITION that target and decoy each occur exactly once — one assertion on the OUTPUT subsumes
  every way the inputs could produce a bad text. (3) `verdict` returned PASS on a run that measured
  nothing (an empty probe list, or a probe whose arms were undefined); it now refuses, while a
  genuine `0` is still treated as measured. (4) The negative control is deliberately NOT handed to
  `preflight` — it is the arm whose target was REMOVED, so it would fail by construction, and the
  only way to make it pass would be to weaken the check for A and B too. It gets its own two
  assertions instead: target zero times, and every OTHER planted token exactly once — not merely the
  decoy, but the near-miss competitors and the composition alternatives too, enumerated from
  `plantedProbeIds` so the assertion cannot go stale when a hardening knob is switched off. A strip
  that removed more than the target would stop the control being arm A minus one thing.
  ★★ **NOTHING TYPECHECKS THE CLI.** `tsconfig.json` excludes `scripts`, proved by mutation in BOTH
  directions — the same deliberate type error yields zero errors inside `scripts/` and a TS2322 at
  the repo root — so a green `npx tsc --noEmit` says nothing whatever about `scripts/ai-eval.ts`.
  The one-off that does check it:
  `npx tsc --noEmit --ignoreConfig --strict --skipLibCheck --module esnext --target es2022 --moduleResolution bundler --jsx react-jsx --esModuleInterop --resolveJsonModule --lib es2022,dom,dom.iterable --allowJs --types node scripts/ai-eval.ts`
  ★★ `vitest.config.ts` globs `scripts/**/*.{test,spec}.ts` as well as `.mjs`, so the harness's
  `scripts/ai-eval.test.ts` really does run. This line said the OPPOSITE until that glob landed, and
  reading the stale form would send a contributor to rename a live test file. `coverage.include`
  stays `src/**`, so a script test raises no floor. Verify the globs, not this sentence:
  `grep -n -A 4 "include:" vitest.config.ts`.
  ★★★ **STATUS: IT HAS NOW RUN LIVE SEVERAL TIMES — SIX RUNS ARE RECORDED AS OF 2026-09-09 — AND IT
  WAS THE FIRST OF THEM THAT WAS UNUSABLE. Read the recorded artifact, never this paragraph.** An
  earlier revision said it had run ONCE — TRUE WHEN IT WAS WRITTEN; five further runs landed after
  it, two of them passing, and nothing updated the line. An earlier one still said it had never run and that no
  `docs/baselines/ai-eval-*` artifact existed; both files were committed the same day and the claim
  survived, which is the ordinary way a status line rots. What the run said: `claude-sonnet-5`, salt
  1, 5 reps, 60 requests. Four probes behaved (arm A hit rates 1.0 / 1.0 / 0.8 / 1.0) and
  **`chatPointer` scored 0.0 on BOTH arms**, with `wrongBlock` at zero everywhere. The negative
  control scored 0 on all five, so the probes genuinely require their block, and the anchor scored
  1.0. Pre-flight passed, so the token WAS in the prompt exactly once in the declared half. That is a
  probe-calibration finding, not a finding about the app — and it is exactly the failure mode the
  2026-09-08 manual run had from the other side (3/3 everywhere, no headroom). Do not cite the
  existence of this harness, or a green run of it, as evidence that anything about the answers is
  proven.
  ★★ **THE LATER RUNS ARE NOT THAT RUN, and everything above is the record of the FIRST one.** Once
  the two calibration fixes below had landed, a full run was recorded that PASSES — verdict `0`,
  every probe hit on both arms, the negative control silent on all five, the seeded anchor and the
  rolling replay both 1.0, and zero tool reaches. ★★★ IT IS AN A/A SELF-TEST AND NOTHING MORE: arm B
  was then a deliberate alias of arm A (it stayed one until §483 registered G2), so the two arms compare the
  current layout with itself. It is evidence that the machinery measures what it claims to, and it is
  NOT evidence that any relocation is safe — which is the reading the sentence above forbids.
  ★★★ **THAT `wrongBlock: 0` WAS THE INSTRUMENT LYING, AND AN EARLIER REVISION OF THIS PARAGRAPH
  READ IT THE WRONG WAY** — it said the model "produced no target at all rather than returning the
  decoy", which is literally true and invites precisely the wrong conclusion. The filtered diagnostic
  found three arm-A reps returning, identically, the DATE block's token: the model was not failing to
  reach the block, it was returning the most SALIENT code. Two defects, both fixed 2026-09-09, and
  neither is visible from a score. **(1)** All five blocks introduced their token as a "reference
  code" and every question asked for "the reference code carried by <description of the block>", so
  the model had to tell five IDENTICALLY-labelled codes apart from prose alone and the vaguest
  description lost every time — a probe measuring salience while claiming to measure reachability.
  Each block now carries a DISTINCT label (calendar / view / finding / activity / transcript code),
  read from `PROBES` by `labelOf` so the prompt text and the question cannot be edited apart, and a
  unit test asserts each question names its OWN label and none of the other four. The decoy,
  placement, nonsense tokens and "exactly as written" are unchanged: difficulty still comes from
  depth and distraction. **(2)** `scoreResponse` knew the target and that probe's DESIGNATED decoy
  only, so a reply carrying a THIRD probe's token scored `absent` — "read nothing" and "read the
  wrong thing" were the same number, and blind in exactly the case that matters. It now takes the
  whole planted set and returns `{outcome, otherBlocks}`; `gradeArm` adds `wrongBlockFrom` tallying
  WHICH block was returned instead. ★★ `ambiguous` still outranks `hit` and the widening makes that
  rule STRONGER — ANY foreign planted token demotes a hit now, not merely the designated decoy — and
  that is the rule stopping a context-dumping model scoring a perfect run. ★★ Widening the scan to
  five substrings created a new silent failure with it: one planted token CONTAINING another would
  score every correct answer `ambiguous` forever, so `tokenSubstringConflicts` asserts it at
  pre-flight. It is an ASSERTION and deliberately not a change to `plantedToken`: a re-mint at the
  same salt would make the rolling replay miss every time and read as catastrophic drift. Rotate
  `AI_EVAL_SALT` if it ever fires.
  ★★★ **THE RELABELLED RUN THEN PASSED AT 1.0 ON EVERY PROBE, WHICH IS ITS OWN PROBLEM.** A binary
  score at saturation detects a total block failure and essentially nothing else — the exact
  limitation of the manual eval this slice exists to escape, arriving from the other direction.
  `PROBE_HARDENING` (`ai-eval-lib.mjs`) is the ONE place difficulty is tuned: three switches per
  probe, from which the block text, the question and the planted-token universe are ALL derived, so
  a knob cannot drift away from the prompt it governs. `competitor` plants a near-miss code in the
  SAME block ("previous <label>" against the target's "current <label>"); `fillerBefore` puts
  realistic code-free items ahead of the target; `composition` makes the answer depend on a fact in
  a DIFFERENT block. ★★ **THE RULE THAT GOVERNS EVERY KNOB: DIFFICULTY COMES FROM RETRIEVAL EFFORT,
  NEVER FROM AMBIGUITY.** An ambiguous probe is not a hard probe, it is a broken one, and it fails
  in a way that looks identical to a regression — which is what the two runs above cost. Every
  question must keep exactly one answer a careful reader would agree on.
  ★★ `composition` may be on for AT MOST ONE probe — a CAP, pinned by a test that asserts the count
  is `<= 1`, NOT a claim that one probe has it on. **At HEAD it is OFF for all six**
  (`PROBE_HARDENING` sets `composition: false` on every row and `compositionProbeId()` returns
  `null`), switched off on evidence — see the measurement below. It is implemented for `chatPointer`
  alone, whose block is the one that naturally holds a LIST to select from; the CLI REFUSES at
  pre-flight if it is switched on for any other probe, rather than asking a question with no answer.
  It is also the only mechanism that changes WHAT the probe measures — it needs two blocks, so a
  failure does not say which was missed.
  ★★★ **INSIGHT ORDER IS SEVERITY, NEVER ARRAY POSITION, and getting that wrong buries nothing or
  drops the target outright.** `buildInsightsPromptBlock` SORTS by `INSIGHT_SEVERITY_RANK` and then
  SLICES to `MAX_PROMPT_INSIGHTS` — so an array ordered to bury the target does nothing, and an
  array longer than the cap silently drops entries, which for the target is a probe measuring
  nothing. The harness plants the target at `low`, its competitor at `medium` and the filler at
  `high`.
  ★★★ **ADD A TOKEN ID BY APPENDING TO `TOKEN_IDS`, NEVER BY INSERTING.** `plantedToken` regenerates
  a candidate only against ids EARLIER in that list, so appending leaves every existing token
  byte-identical at every salt — which is what keeps the committed rolling reference replayable and
  the recorded runs comparable. An insert can change a later id's token on some salt, and the replay
  then misses every time and reads as catastrophic drift. Pinned by a test asserting the five
  original salt-1 tokens verbatim.
  ★★★ **THE ROLLING REFERENCE IS COMPARED AGAINST WHAT THE LAST RUN *WROTE*, NEVER WHAT IT READ, and
  it was the wrong one until 2026-09-09.** A run recorded `rollingHash` = the hash of the file it
  READ at start and then OVERWROTE that file, so the next run read different bytes and pre-flight
  reported "the stored drift reference is not what the last run wrote" — refusing to spend at all.
  It could only ever pass while the prompt was UNCHANGED, i.e. in exactly the case where the check
  had nothing to catch, which is why three green runs went by without exposing it. Measured: the
  committed rolling file hashed to `ca4466cd…` while the last recorded run carried `ab7cea71…`.
  Runs now record `rollingWrittenHash` (null when they wrote nothing — a filtered or incomplete run
  must not blank the reference the run before it left), and the comparison is against the most
  recent non-null one. ★★ `buildRunRecord` copies an EXPLICIT field list, so this field was silently
  dropped on its first cut and every later run would have found no reference at all; that is now
  pinned by its own test. Records written before the field existed carry none, so the check stays
  quiet until a run writes one.
  ★★★ **THE HARDENING DID NOT WORK, AND THAT IS THE FINDING — RECORD IT RATHER THAN BUYING MORE
  RUNS AGAINST IT.** The calibration sweep (arm A, 3 reps) came back `date` 1.0, `viewScope` 1.0,
  `insights` 1.0, `activityRecap` 1.0. Near-miss competitors ("current" vs "previous" code) and
  burying the target four lines down are both trivial for `claude-sonnet-5`: **those two levers are
  spent.** Combined with the pre-hardening run (all five at 1.0) and the 2026-09-08 manual eval (3/3
  everywhere), the honest reading is that this model sits at 1.0 on ANY unambiguous single-hop
  retrieval from a ~31k-token context, and that distractor DENSITY would be spent for the same
  reason — it is still one-hop string matching against a distinct label. ★★ **SATURATION IS ONLY A
  DEFECT AGAINST A GOAL THIS HARNESS DOES NOT HAVE.** Its stated purpose is telling whether a
  prompt-layout change STOPPED the model reading a block; for that, a baseline pinned at 1.0 is the
  best possible baseline, because any drop is signal and `verdict`'s hard fail (arm B zero where arm
  A was not) is exactly the right gate. It becomes a defect only if the aim shifts to detecting
  PARTIAL degradation, which needs resolution the rep count cannot buy — at 5 reps the per-probe
  resolution is 0.2 and the standard error at p≈0.8 is 0.18, so a 0.2 drop is one SE.
  ★★ **DO NOT REACH FOR THE OBVIOUS FIXES.** Reducing label distinctness, semantic indirection, or
  making the answer require inference about content all reintroduce AMBIGUITY, and an ambiguous
  probe fails in a way indistinguishable from a regression — that lesson has been paid for twice
  (`chatPointer` at 0.0 for two runs). The one mechanism worth trying is a FINER RULER rather than a
  harder task: one question asking for all five codes at once, scored 0-5 per reply. That gives 25
  observations per arm at 5 reps instead of 5, for FEWER requests, introduces no ambiguity because
  the labels are already distinct, and degrades in exactly the way a relocation would (one code goes
  missing, the rest stay). ★ BUILT as arm M (§454, 2026-10-07) — a MEASUREMENT beside the gate:
  `scoreAggregate` scores each code apart, the record carries `aggregate`, and `verdict` still reads
  A, B and X only. Its first live baseline was 50/50 codes, so it saturates at 1.0 too.
  ★★★ **THE OUTPUT CAP IS PART OF THE INSTRUMENT, AND 64 WAS MEASURING ITSELF.** `chatPointer`
  scored 0.0 on all three sweep reps at EXACTLY 64 output tokens — `MAX_OUTPUT_TOKENS` — with empty
  text and zero tool uses. A probe colliding with the ceiling scores `absent` whether or not it
  found the block. Raised to 512; worst case if every reply ran to it is 65 × 512 = 33,280 output
  tokens, 166,400 weighted against a recorded full run's 681,288 (about +24%, and nowhere near it at
  11-13 tokens per answer). ★★ Every record now carries `maxOutputTokens`, because `outputTokens` is
  a MEAN compared across runs and the cap bounds what it can reach — a rise after a cap change can
  be headroom rather than behaviour. ★★ And every reply now records `stop_reason` plus a census of
  the content-block TYPES returned (types and counts only). Nothing recorded could say what those
  three empty replies had carried instead of text, which cost a spend to find out; the census
  settles it on the next run. A `thinking` block is the obvious candidate for a reasoning model —
  **that is a hypothesis the census will confirm or refute, not a claim.** The CLI also warns on
  stderr when any reply stops at `max_tokens`.
  ★★★ **THE CENSUS CONFIRMED IT, AND THEN REFUTED THE PROBE.** At the 512 cap, `chatPointer` over
  three arm-A reps: one clean `hit` (`end_turn`, `{thinking, text}`), and TWO replies that thought
  and then called a **tool** instead of answering (`{thinking, tool_use}`, one of them also running
  into the cap). Hit rate 0.33, `toolReaches` 2, mean output 326 tokens against 13 for every
  single-hop probe. So composition DOES create a gradient — by making the model distrust its context
  and go looking, which is a DIFFERENT phenomenon from the block being hard to read. **As a
  reachability probe it is confounded, and a confounded number is worse than a saturated one.** It
  is switched OFF; the knob and its one-probe cap stay, with that measurement recorded beside them
  so nobody switches it back on expecting a difficulty lever.
  ★★ **COMPETITORS AND DEPTH STAY, AND THE REASON IS NOT DIFFICULTY.** They measured as having no
  effect on this model and an earlier revision of `PROBE_HARDENING`'s docstring called competitors
  "the strongest lever"; that is corrected. What they actually buy: `competitor` gives
  DISCRIMINATION — without a near-miss inside the block, "reached the right block" and "picked the
  right item within it" are the same observation, and with one they separate into different named
  diagnoses. `fillerBefore` gives REPRESENTATIVENESS — the app sends up to `MAX_PROMPT_INSIGHTS`
  insights, a multi-line digest and a real conversation list, so the one-item blocks it replaced
  were the LESS realistic prompt. Both cost about +3% weighted per run.
  ★★★ **SIX OUTCOMES, NOT FOUR, BECAUSE `absent` CONFLATED THREE EVENTS.** This is the THIRD time a
  scoring bucket coarser than the failure modes it meets reported the wrong cause here — `wrongBlock`
  could not separate "read the wrong block" from "read nothing", `absent` could not separate "no
  answer" from "hit the cap", and it could not separate either from "went looking with a tool" — and
  the first two each cost a live run to diagnose. `tool-call` (a MODEL event: it distrusted its
  context) and `truncated` (an INSTRUMENT event: the score measures the cap) now split out;
  `hit`/`wrong-block`/`ambiguous` keep their exact meanings and only the `absent` bucket divides.
  ★★ **`tool-call` OUTRANKS `truncated`**, because the re-sweep produced both shapes for ONE model
  decision and letting truncation win would split it across two buckets on an incidental cap
  collision; truncation loses nothing, since `stopReason` rides every reply and the record carries a
  top-level `truncation` summary. ★★★ **A HIT THAT ALSO CALLED A TOOL IS STILL A HIT** — the probe
  asks whether the block is REACHABLE and the reply reached it; `toolReaches` sums tool uses over
  every reply regardless of outcome, so folding it into the hit rate would depress one axis and
  raise another for a single event. ★ `scoreResponse` now REQUIRES the whole reply rather than its
  text, because a miss cannot name its cause from text alone, and an optional argument would let a
  caller fall back to the conflation this removed.
  ★★★ **THE RUN COULD NOT SAY WHY, WHICH IS WHY THE ARTIFACT NOW RECORDS `samples` AND `usage`.**
  Scores alone make a refusal, a paraphrase and an answer to a different question the same number,
  and telling them apart cost a whole second run. Each record now carries every NON-HIT reply's text
  plus ONE exemplar hit per (probe, arm), truncated — the reply text ONLY, never anything from the
  request, which is regenerable from the salt and the builders anyway. ★★ It also recorded
  `input_tokens` (1605) and dropped both cache fields, so a harness whose PURPOSE is measuring prompt
  cost could not say what the run cost: `input_tokens` is the UNCACHED REMAINDER, not the prompt, and
  a ~31k-token prefix read from cache is invisible in it — the same defect the app's own meter
  carried before 0.295.0. All four billed classes are now recorded per arm and summed, weighted
  through `ai-usage.ts`'s own `usageCostEquivalent` (never a local copy of the ratios), with
  `USAGE_COST_WEIGHTS` stored beside the figure so a later weight change shows up in the series
  instead of silently rewriting every earlier run. Deliberately NOT converted to currency.
  ★★★ **THE DIAGNOSTIC FILTER AND WHY IT CANNOT REPORT PASS.** `AI_EVAL_PROBES=<id,...>`,
  `AI_EVAL_REPS=<n>` and `AI_EVAL_ARMS=<A,B,X,N,R>` narrow a run, so iterating on one broken probe
  costs a request rather than sixty. A filter that reported a normal verdict would be the precise
  failure this whole harness exists to prevent — a confident green over a measurement of almost
  nothing — so it is refused structurally, not by convention: `verdict` and `shouldWriteRolling` both
  REQUIRE the flag (absent THROWS; a defaulted field would make the one line a caller forgets the
  line that turns a one-probe diagnostic into a green light), `buildRunRecord` derives the verdict
  from the SAME `filter` argument it records so the two cannot disagree, the narrowing is written
  into the artifact, and a filtered run never overwrites the rolling drift reference. ★★ A filter
  naming EVERY probe and arm is still a filter: proving one equivalent to the standard run means
  re-deriving the plan, and a check that re-derives what it guards drifts away from it. ★ An unknown
  probe id or arm REFUSES rather than being ignored, before anything is spent.
  ★★★ **`CACHED_TOOLS` (`chat-api.ts`) closes the FIRST segment of the prefix** — the LAST tool carries
  `cache_control`, so an edit to block 0 (a guide toggled, `groundInGuides` flipped, or the fixed
  instructions changed) re-caches only the smaller system slice after it, never the whole `tools`
  payload. Without it the only marker ahead of `messages` would be block 0's own, so `tools` sits
  INSIDE that one segment and a block-0 edit forces the whole `tools`+block-0 prefix to rewrite
  together, even though no tool schema changed.
  ★★ THAT IS NOT WHAT PROTECTS A VIEW SWITCH ANY MORE, and an earlier revision of this bullet gave that
  as the reason ("a per-view guide swap … re-caches only the smaller system slice … the guide swap
  would rewrite the entire tool payload on every view switch"). The reason changed under it once
  `buildStableSystemBlocks` split into two blocks and moved the per-view guide text into block 1, AFTER
  both the `tools` marker and the block-0 marker (see that function's own two-block doc comment) — a
  view switch now changes only block 1, so it never reaches either marker regardless of whether `tools`
  carries a breakpoint of its own. `chat-cache-layout.ts`'s
  `buildWireMessages` adds up to `MAX_MESSAGE_BREAKPOINTS` (2) more breakpoints inside the message
  history itself: a moving BOUNDARY (the last message before the turn-context tail — this is what buys
  most of the coverage, and a moving marker is the cheap, recommended shape per the fact above, not a
  defect) plus a fixed ANCHOR at the largest power-of-two prefix length (bounded distance from the start,
  so it survives Anthropic's 20-block breakpoint lookback window even after a long tool loop pushes the
  boundary mark out of range). Four breakpoints total is Anthropic's own per-request cap; `tools` and
  `system` already claim one each, which is why the message layer is capped at two.
  ★ **Measure the SERIALIZED tool payload, not a file on disk.** `JSON.stringify(TOOL_DEFS)` is ~45 KB
  across **52** tools (2026-09-08; `chat-tool-defs.ts`'s own literal holds **47** and spreads
  `DOCUMENT_TOOL_DEFS` (**5**) from `chat-tool-defs-documents.ts` as its last element — re-derive with
  `grep -c '^    name: "' src/app/chat-tool-defs.ts src/app/chat-tool-defs-documents.ts`, and the byte
  figure with a two-line `vite-node` script importing `TOOL_DEFS` and logging
  `TOOL_DEFS.length, JSON.stringify(TOOL_DEFS).length` — `vite-node` has NO `-e` flag and cannot load a
  script from outside the repo root, so write the temp file inside the repo, run it, delete it, never
  `git add` it). Both counts have grown before and will again; re-run rather than trust either number
  here. Nothing in this repo counts tokens — any token figure quoted near this is a ~4-bytes/token
  estimate, not a measurement.
  ★★★ **`buildStableSystemBlocks` RETURNS TWO BLOCKS AND ONLY THE FIRST CARRIES A MARKER.** Block 0
  is the instructions plus every always-on guide; block 1 is the current view's guides alone. The
  split exists because the guide payload is dominated by content that does NOT vary by view — and
  the comparison that matters is per-REQUEST, never against the whole feature-guide corpus, because
  only ONE view-scoped guide is ever active at a time: the unscoped leadership guide alone runs
  ~8x the largest single view guide, even though the 22 view-scoped guides are comparable to
  leadership ALONE (1.14x — not leadership plus App overview, which is not part of either side of this
  ratio) — which is exactly why view scoping saves far less than the 22-of-23
  guide-count ratio below suggests. Measured 2026-09-09 via a `vite-node` script importing
  `builtinSeeds` from `use-operating-guides` and summing `content.length` grouped on whether
  `scope.views` is empty-or-absent: always-on (leadership + App overview) = 35,788 chars, estimated at
  the time via chars÷3.6 as ≈9.9k tokens; the 22 view-scoped guides total 28,977 chars, largest single
  guide 4,103 chars — re-run rather than trust these numbers. ★ That chars÷3.6 estimate and the measured
  figure below are NOT the same SCOPE, and reading them as directly comparable overstates the ratio's
  share of the gap. The estimate covers the always-on GUIDE TEXT alone (35,788 chars → 9,941 tokens at
  3.6); the live cache measurement below is of BLOCK 0 — that guide text PLUS the fixed instructions
  ahead of it (38,791 chars) — at a measured 13,305 tokens, a real ratio of 2.92 chars/token for that
  larger payload. Of the 3,364-token gap: ~69% (~2,334 tokens) is the ratio correction (3.6 was too
  generous), ~31% (~1,030 tokens) is the added scope (fixed instructions the original estimate never
  counted). At the measured ratio the guide text alone is ~12,275 tokens (35,788 × 13,305 ÷ 38,791 —
  assumes uniform character density, unverified). Meanwhile `assembleGuideBlocks`' predecessor put a
  varying guide COUNT in a single shared header ahead of all of it, so a view switch re-wrote what is
  now measured at 13,305 tokens of byte-identical block-0 text at 1.25x (the ~9.9k figure earlier here
  was the narrower guide-text-only estimate, not this payload). Measured before the change: the
  longest common prefix of the assembled block across all 34 nav-reachable views was 9 characters
  (`AppView` had 35 members then, 37 now; `learning-insights` is deep-link-only and was not probed — including it
  could not raise the figure, since a common prefix only shrinks as strings are added).
  ★★ Block 1 has no marker ON PURPOSE — all four breakpoints are already committed (tools 1,
  system 1, messages 2) — and it still sits inside whatever a LATER marker covers, so it is not
  necessarily uncached, merely never the boundary of a cache lookup by itself. Adding a fifth marker
  is an API error, not a silent no-op.
  ★★ THE HISTORY IS STILL RE-WRITTEN ON A VIEW SWITCH, because block 1 precedes the messages in the
  prefix. That is this slice's ceiling, not an oversight; the successor that removes it (moving the
  view-scoped guides onto the turn tail) is slice G2 in
  `docs/superpowers/specs/2026-09-08-ai-guide-block-cache-split-design.md` and is gated on the
  answer-quality eval, because it is a `system`-to-`user` role change.
  ★★ **SINCE §702, G2 IS BUILT BEHIND A SWITCH, OFF BY DEFAULT** (`settings.ai.viewGuidesInTurn`, Settings → AI Assistant).
  `buildChatPromptLayout` (`chat-api.ts`) is the ONE place that decides the layout; `chat-panel.tsx` calls it and
  never `buildStableSystemBlocks` directly. `chat-api.view-guide-layout.test.ts` pins the turn layout to the
  harness's `g2` position (the guide text, a blank line, then the turn context). The view-switch counter compares
  the guide text itself (`viewText`), since `system` never moves in that layout, and keeps those sends under
  `AI_VIEW_SWITCH_TURN_KEY`, apart from the default layout's.
  ★★★ **MEASURED 2026-09-09 — THE SAVING IS CONFIRMED, WITH STATED BOUNDS.** A live two-arm run against
  the real Anthropic API (`claude-sonnet-5`, `max_tokens: 64`) replayed a canned 4-turn conversation
  carrying the real 24 guides from `builtinSeeds` and the real 52-tool array from `toolsFor`, with a
  view switch between turn 2 and turn 3 (`budget` → `raid-report`, chosen because the guide COUNT
  differs between them) — one request per arm per turn, 8 requests total, reading
  `cache_read_input_tokens`/`cache_creation_input_tokens` off each response. The OLD arm reconstructed
  the pre-split single system block; the NEW arm is `buildStableSystemBlocks` + `buildTurnContext` +
  `buildWireMessages` on this branch. At the switch (turn 3): cache read rose 17,796 → 31,101
  (+13,305), cache write fell 13,836 → 563 (−13,273), billed cost (fresh-input 1.0x / cache-write
  1.25x / cache-read 0.1x / output 5x token-equivalents) fell 19,632.6 → 4,381.9 (**−77.7%**). Two
  independently-derived readings agree on the moved amount: the NEW arm's turn-1 cache WRITE (13,305)
  and the NEW−OLD cache-READ delta at the switch (31,101 − 17,796 = 13,305) are the same number — that
  is block 0. The `tools` entry alone is a measured 17,796 tokens (both arms read exactly that whenever
  only `tools` survives in cache). Over turns 2–4 (turn 1 excluded — see below), cumulative cost fell
  27,295.9 → 13,027.2 (**−52.3%**).
  ★★ **Steady state within one view is NOT free.** Turn 4 (no switch since turn 3) cost 3,670.5 (OLD)
  vs 3,688.7 (NEW) — NEW is **0.5% worse**, the price of the extra per-request header bytes the
  two-block layout adds. A conversation that never switches view mid-session pays slightly more.
  ★★★ **DO NOT quote a turn-1-inclusive cumulative figure.** The harness's own turn-1-through-4 total
  (−51.4%) is contaminated: in this measurement session the NEW arm's turn 1 read the `tools` segment
  warm from the OLD arm's prior run, while OLD's turn 1 paid a cold write — turn 1 is not comparable
  between arms, only turns 2–4 are.
  ★ **Limits, stated with the result, not separately:** n=1 per arm (no repetition), one model, one
  canned conversation, one view pair, and output tokens carry a 5x cost multiplier while varying
  30–64 tokens across the eight requests — the per-turn cache-read/cache-write token counts are the
  deterministic part; the cost column inherits that output-token noise. This measured CACHE BEHAVIOUR
  ONLY — nothing here evaluates answer quality, and this slice never changed what the model is told,
  so attach no eval claim to it. Reproduce with a script importing `buildStableSystemBlocks`,
  `buildTurnContext`, `toolsFor` and `buildWireMessages`, replaying a canned multi-turn conversation
  across a view switch and reading the two cache fields off each response — the harness itself is a
  throwaway scratchpad script, not part of this repo.
  ★★★ **THE VIEW-SCOPED GUIDE (BLOCK 1) STAYS IN `system` FOR NOW, AND THAT IS A DECISION WITH A NAMED
  SUCCESSOR, NOT AN OPEN QUESTION.** Only block 1 of `buildStableSystemBlocks`'s output is
  view-dependent — block 0 (the always-on half, carrying the marker) is not; see that function's own
  two-block doc comment. `settings.ai.groundInGuides` defaults to **true** (`settings-types.ts`, a
  missing key reads as true), and most `BUILTIN_FEATURE_GUIDES` are view-scoped — **22 of 23** measured
  2026-09-08, corrected from a stale "20 of the 21" that had rotted by two; don't trust either number,
  re-run it:
  `node -e "const s=require('fs').readFileSync('src/app/operating-guide-builtin.generated.ts','utf8');const b=s.slice(s.indexOf('BUILTIN_FEATURE_GUIDES'));console.log((b.match(/\"name\":/g)||[]).length,(b.match(/\"views\":/g)||[]).length)"`
  (a bare `grep -c scope` answers 27 and is worthless — the guide prose discusses project scope). So
  `selectActiveGuides` still swaps a 1–3 KB block-1 payload on every view switch, and under the new
  layout **a mid-conversation view switch still invalidates the transcript cache**, because block 1
  precedes `messages` in the checked order above — block 0 and `tools` are untouched, but the byte
  sequence leading up to `messages` differs, so the transcript segment cannot be read from cache
  either way. Moving block 1 onto the turn tail too — closing that remaining gap — is no longer an
  open question sitting here with nobody assigned to it: it is slice G2, specced in
  `docs/superpowers/specs/2026-09-08-ai-guide-block-cache-split-design.md`, deliberately not shipped
  alongside this split because it is a `system`-to-`user` role change and is gated on the
  answer-quality eval (see that bullet above for what "gated" means in practice). The tradeoff this
  bullet used to pose as unresolved — cheap for a user who never switches views mid-conversation vs.
  fresh-every-send for everyone — is G2's to weigh, not a guess to make here. Building G2 in the app is
  tracked as `docs/open-followups.md` §702 (split from §483 on 2026-10-12, after the harness measured
  G2 and it passed). The cost side is being measured, not settled: `ai-view-switch.ts` classifies each chat send as a
  warm view switch or not (the rule and why each condition is there sit in its header), `AiUsageProvider`
  stores them under their own key so the caps never read them, and the AI usage panel shows the week
  beside the modelled break-even, stated per API request rather than per send (`G2_BREAK_EVEN_REQUESTS_PER_SWITCH`
  says why). G2 waits on that data (§702).
  ★★ **A head-trim of history would destroy the whole property.** Dropping the oldest turns changes the
  first message, invalidating the entire prefix on every send and paying a cache WRITE (1.25×) each
  time — worse than not caching at all. Any future history budget must be coarse and hysteretic;
  `chat-cache-layout.ts`'s header carries the reasoning.
  ★★ **The usage meter counts at the transport, not in the chat panel.** `chat-panel.tsx` records no usage
  itself: the transport's tap (`subscribeAiUsage`, `ai-transport.ts`) reports the usage of every 2xx
  Messages response, so the turns of a send that later errors or is cancelled are still counted, a stale
  one included. Two gaps remain: a request aborted before its response arrived reports nothing, and so
  does a response that is not JSON (a stream) — read this before citing "the meter is honest" as
  unconditional.
  ★★ **`ai-usage-context.tsx`'s `loadBucketsAndSeedBasisNotices` normalizes each field (via `ai-usage.ts`'s
  `normalizeUsage`) instead of casting, and that closes a real trap** — a usage blob persisted before this
  slice has no `cacheWrite`/`cacheRead`, and an un-normalized legacy bucket would silently stop firing a cap
  forever (the NaN mechanics are under "AI usage caps run on a COST basis" below). Never replace the
  per-field normalize with a plain object cast.
  ★ `buildViewScopeBlock` and `buildViewStateBlock` output both sit inside `buildTurnContext`, scope
  before state — a readability choice (what the surface IS, then what is on it), not a cost one, since
  the tools breakpoint plus the message-level breakpoints above are where the saving comes from.
  ★★ Things that would silently raise cost and break **nothing visible**, so they are what to guard:
  dropping `CACHED_TOOLS` back to a bare `TOOL_DEFS`; moving `buildTurnContext`'s output into `system` (or
  anywhere ahead of `messages`) for a consumer that has a transcript to protect; reintroducing a per-turn
  history trim; or persisting the turn-context string onto `messages`. `chat-api.system-prompt.test.ts`
  ("marks exactly the LAST tool…", "puts the view scope in the UNCACHED block…", "puts the digest in the
  UNCACHED block…", "buildSystemPrompt split into buildStableSystemBlocks + buildTurnContext") and
  `chat-cache-layout.test.ts` ("appends the turn context to the final user message", "never places more
  than two breakpoints on the messages") are what would catch each.
  ★★ **This bullet was wrong twice before this rewrite, in opposite directions** — first asserting the
  scope block belonged in the cached prefix, then asserting that moving it out bought a read. Both were
  reasoned from arithmetic that was internally correct and priced against a baseline nobody checked.
  Before changing anything here, verify what `buildStableSystemBlocks` and `buildTurnContext` actually
  produce AT RUNTIME for a default install — do not reason from this prose alone.
  ★ `view-ai-digest.ts`'s `VIEW_AI_DIGEST` is a **`Partial<Record<AppView, DigestFn>>`** on purpose,
  covering exactly four views (`open-points`, `workload`, `gantt`, `budget`) fed through
  `getSnapshot().viewDigest` in `use-chat-dispatcher.ts` — the other views (33 of the 37 today) cost nothing and nobody
  should fill them in for symmetry. Pure, i18n-free, **clock-free** (`today` passed in, unread by all
  four digests today but kept required so the first date-based digest doesn't have to touch every call
  site to add it).
  ★★ **An auto-sent chat seed names the page it was requested from, NOT the dispatcher's view ref** (§703).
  `requestChat` switches to the chat tab and stores the seed in one update, and the view ref follows
  `currentView` in an effect of `TaskManager`, the parent, so a seeded send read whatever that ref held
  when the chat's seed effect ran. Measured on the pre-fix code: a press with the panel already mounted
  reported the page; a press that MOUNTED it reported `chat` — on the dashboard only before the panel's
  lazy chunk had loaded, on Open Points (which renders no `WorkspaceSection`, so no panel) every time,
  the chunk loaded or not. Why a mount in the press commit still read `chat` was not traced. The
  seed now carries `ChatSeed.originView`, captured when `requestChat` is called, and `submitPrompt`
  passes it to `getSnapshot({ originView })`, which reports that view and the digest the dispatcher last
  held for it (none if the last page outside the chat tab was another one). ★ Do not "simplify" this back to
  the view ref: a green run of a press on a mounted panel proves nothing, since that case was right
  before the fix too. ★ The tool loop of such a send gets a dispatcher
  whose `getSnapshot` passes the same origin, so a `get_app_state` call answers with the page too and cannot
  contradict the turn context; a typed send keeps the plain dispatcher and answers `chat`. ★ A seed the
  send gate only PREFILLS (guides pending, no key, a send in flight, or `autoSend` false) keeps its origin in
  `prefillOriginRef` (`chat-panel.tsx`). The next send uses it ONCE, and only if it sends that text
  unchanged in the same scope epoch; any typing in the box clears it (the composer's `onChange`), a seed
  appended after a draft fails the text match, and a scope change fails the epoch, so each is a typed
  message and reports `chat`. ★ A project swap normally never reaches the epoch check: the §548 load hold
  unmounts the panel, ref and box together. The check is the backstop for one that keeps it mounted. ★ A
  voice command the app does not recognise is routed to the chat as a prefill too
  (`routeUnknownVoice` → `requestChat(text, false)`), so sent unchanged it names the page it was spoken on.
  ★★★ **The digest must describe what the user can actually SEE, and this took TWO corrections.** The
  input is assembled by **`use-view-digest.ts`**, not inline in the dispatcher — it needs pane state the
  dispatcher does not hold. ★★ Correction 1: an early revision fed the digest raw `tasks`. ★★★ Correction
  2 — and this bullet asserted the fix while it was still wrong — it then fed `filteredSortedTasks` and
  called that "the array the Open Points TABLE actually renders". **It is not.** The table renders
  `visibleTaskRows(filteredSortedTasks, healthFilter, hideFinished, …)`, and `visible-task-rows.ts`'s own
  header records this identical bug being fixed once before for select-all: reading `filteredSortedTasks`
  is "upstream of BOTH filters", so it "reported on — and acted on — rows the table was not rendering".
  The hook now calls that SAME shared function. ★ Never reintroduce a second copy of the narrowing.
  ★★★ **`TaskFilterValues` is ONLY `{assignee, group, label}`** — the table also applies a priority
  filter, a debounced search, hide-externals, the health filter and hide-finished. The digest therefore
  takes an **`extraFilters: readonly string[]`** built in `use-view-digest.ts`. Without it the digest
  printed "No filters active — the table shows every task" while a search hid all but a handful — worse
  than silence, because that sentence exists to tell the model it need not call a tool.
  ★★ `gantt`/`workload`/`budget` deliberately report **project totals, not visible rows**, because their
  panes filter through state this layer cannot reach without duplicating panel logic (Gantt alone: four
  prefs, a show-milestones toggle, and the rule that a task with no due date is never drawn). **Each
  digest LINE says so itself** — the shared `buildViewStateBlock` wrapper must NOT re-acquire a blanket
  "after their filters and sorting" claim, which is what it used to carry: one wrapper promise turned
  three honest counts into three false ones.
  ★★ The digest reads **`effectiveFilters`** for the assignee/group/label triple — never the RAW values —
  for the same reason the table and the `<select>`s do. The "no filter" sentinel is the shared
  **`FILTER_ALL`** (imported from `task-filters.ts`) — not an invented `"__all__"`. A local
  sentinel would have made every message from Open Points report three phantom active filters.
  ★★ Since §676 its value is `" (all)"`, which no trimmed group, label or assignee can equal, and the
  PRIORITY filter keeps its own `"All"`: `use-view-digest.ts` compares `priorityFilter` to that literal.
  Comparing it to `FILTER_ALL` reports "priority=All" as an active filter on every message.
  ★★★ **THAT CLAIM IS SCOPED TO THOSE THREE, and an earlier revision of this line stated it flatly for
  the whole digest — which the `use-view-digest.ts` extraction falsified without touching the sentence.**
  The hook reads `healthFilter`, `priorityFilter` and `search` STRAIGHT from `useFilters()`, because
  `effectiveFilters` does not carry them (`TaskFilterValues` is only the triple).
  ★★ **It also reads `hideFinishedTasks`/`hideExternalTasks` off the RAW DEVICE settings** the dispatcher
  is handed, while `tasks-section.tsx` reads them off **effective** settings — whose own comment warns
  that reading device there "would silently re-open the drift the shared `visibleTaskRows()` exists to
  close". The two agree TODAY only because neither flag is overridable: `resolveEffectiveSettings`
  (`settings-effective.ts`) touches `nextActions`, `notifications`, `timezone`, `additionalTimezones`,
  `dashboardDensity`, `showViewHints` and `tasksViewMode`, and nothing else. ★★★ `tasksViewMode` JOINED
  that list once already, so this is a live risk, and a RUNTIME test cannot catch it — a future override
  key is simply absent from any fixture. `use-view-digest.test.tsx` therefore carries a **compile-time**
  guard ("neither hide flag is a per-project appearance override"): add either flag to
  `ProjectAppearancePref` and tsc fails there, pointing at the fix (thread effective settings in).
  ★★ It reads **`searchDebounced`, not the raw box value** — the rows it counts are filtered on the
  debounced one, so reading raw would under-report on CLEAR (raw empties instantly while the rows stay
  narrowed for ~150 ms, emitting "No filters active"). See the hook's own comment for the asymmetry.
  ★★ **A registry entry discloses a gap rather than hinting at a tool that cannot answer:**
  `portfolio-health` (`get_dashboard_snapshot` covers the active project only — there is no cross-project
  tool). `activity` and `timelog` likewise state outright that the model cannot read them, rather than
  staying silent and risking an invented answer. `raci` USED to disclose one too, until §237 added
  `raci` to `StakeholderSummary`; its reading now points at that field, and `view-ai-scope.test.ts`
  fails if the old "not tool-readable" line comes back.
  - **The chip↔capability rule:** every view in `ASK_CLAUDE_PROMPTS` (`ask-claude-prompts.ts`) must have
    `toolHints` in `VIEW_AI_SCOPE` or a digest behind it in `VIEW_AI_DIGEST` — pinned by
    `ask-claude-prompts.test.ts` ("every chipped view has tool hints or a digest behind it"). A chip
    asking a question no tool can answer is a dead prompt; the same test file also pins that `timelog`
    and `activity` carry **no** chips at all.
    26 of 34 views carry chips (2026-08-05, reproduce:
    `grep -c "^  \"\?[a-z-]*\"\?: \[" src/app/ask-claude-prompts.ts` — or count the keys of
    `ASK_CLAUDE_PROMPTS`).
  - **The Settings view-scope list is invisible to the axe gate** — `AiViewsSection`
    (`settings-sections/ai-views-section.tsx`) is its own entry in the Settings rail, nested under AI
    Assistant, and the axe gate scans Settings → **General** only, so this section is never reached. Its
    unit tests are the only coverage.
    ★★ It is **no longer a disclosure**. It was `AiViewScopeDisclosure` in
    `ai-view-scope-disclosure.tsx` and reused `ToggleButton`'s `variant="disclosure"`; that component and
    file are GONE, and every view's scope now renders always-visible in a plain list with no per-row
    toggle at all. `ai-views-section.test.tsx` pins the absence of any button. Do NOT reintroduce a
    per-view expander here.
    ★★ `variant="disclosure"` itself still exists on `ToggleButton` and remains the correct choice for a
    genuine disclosure (`aria-expanded`+`aria-controls` instead of `aria-pressed` — a disclosure REVEALS
    content, it doesn't change application state, so the stateful on/off semantics don't apply). But this
    section was its **only** production consumer, so as of 2026-08-07 the variant has **no call site
    outside `toggle-button.tsx` itself** (reproduce: `grep -rln 'variant="disclosure"' src/app
    --include=*.tsx | grep -v test`). It is kept deliberately, not by oversight — deleting it would mean
    the next real disclosure gets hand-rolled `aria-expanded`, which is the failure this variant exists to
    prevent. Do not "clean it up" as dead code.
- **AI usage caps run on a COST basis, not a raw token count:** `usageCostEquivalent` (`ai-usage.ts`)
  weights each of the four usage classes by its Anthropic billing ratio against the base input price —
  `USAGE_COST_WEIGHTS` is input **1**, cache write **1.25**, cache read **0.1**, output **5**. Those ratios
  hold across every current model (Sonnet $3/$15, Haiku $1/$5, Opus $15/$75 — all 1:5 input:output, cache
  write 1.25x and cache read 0.1x everywhere), so the basis needs NO price table and NO per-model branch and
  cannot go stale when a published rate moves. ★★ The one thing that would make the design wrong is a future
  model breaking the ratio; at that point the basis has to become model-aware.
  ★★ THE WEIGHTS ARE APPLIED AT COMPARISON TIME, NEVER BEFORE PERSISTENCE — buckets store the API's own raw
  counts and are priced on read. ★ The record path (the transport tap `subscribeAiUsage` → `recordPathUsage`, which persists those raw
  counts per AI path), the advisory notices, the background-only weekly hard cap and the retired write-time
  multiplier setting are owned by [`platform.md`](platform.md)'s
  "Usage-limit notices + counting knobs" bullet; this one owns only the basis.
  ★★★ THE OLD UNWEIGHTED SUM WAS DELETED RATHER THAN RE-BODIED. It added the four fields flat, so a cached
  turn — billed at a tenth — consumed exactly as much of a cap as a fresh one, which is the over-counting this
  change exists to fix. A reader meeting a function named for a total expects a plain sum, so leaving that
  name callable would have let the raw sum back into a cap comparison by accident; removing the name makes
  the mistake unavailable instead of merely discouraged.
  ★★ EVERY READER MUST DEFAULT A MISSING FIELD TO 0. A bucket persisted before this change carries only the
  input and output counts; multiplying an absent one by its weight yields NaN, and NaN fails BOTH the
  below-threshold and at-threshold comparisons — so a cap fed a legacy bucket would stop firing forever, with
  no error anywhere. That is a silently disabled cap, the worst outcome available here, which is why
  `normalizeUsage` is one shared helper rather than a defaulting step repeated at each call site. Never
  replace it with a plain object cast.

### AI Assistant — absences (§773)

One rule, one matcher, one summary, read by every AI feature that sets or reads a date (`src/app/absence-clash.ts`).

- **The rule.** `taskClashes` / `milestoneClashes`: a date clashes when it falls on an absence day, or when the person is absent on MORE than half the task's working days (weekends and holidays excluded, `holidaySet` from `AbsenceCtx`). A closed task (`isTaskClosed`: Done or Cancelled) never clashes, and `milestoneClashes` skips closed linked tasks; the previews judge the status AFTER the change and carry it to later calls, so a change that closes a task is not warned and one that reopens it while moving a date is judged. Reopening a closed task with no date or owner change is NOT checked: a reopen is not a trigger (owner ruling 2026-10-31). The matcher `absencesOfPerson` links by `resourceId` as `absencesForResource` does and falls back to the typed name. `buildAwaySummary` claims an unlinked absence for a resource by name only when exactly one resource carries that name; an ambiguous one is listed once, under the typed name (`#-`). Non-goals: no warning on manual edits, never refuse or shift a date, and the model never sees an absence's type or note (`buildAwaySummary` prints absent days only; `formatAbsenceClash` in `absence-clash-notice.ts` is the user-facing text).
- **Previews.** `EditPlan.clashes` (`inline-ai-edit/plan.ts`, built by `plan-clashes.ts`) is REQUIRED on the type, so a merging producer cannot drop it. A date-only move judges the changed dates plus the span rule; an owner change or a new link judges the whole item. A later block of the same proposal is judged against the item as the earlier blocks leave it (`carryClashes`, also used by `chat-proposal-turn-clashes.ts` for an existing row changed twice in one chat turn and by `describeRecommendationPlan` for one changed twice in one insight recommendation, both keyed by entity and id; in both, a later create, such as a milestone linking a reassigned task, is judged on the tasks as the earlier calls leave them); once an earlier block changed the owner, a later move judges the whole item. Shown by the inline edit popover, the chat's staged card and the insight review modal, each line through `AbsenceClashLine` (`absence-clash-notes.tsx`), which Plan with AI's move rows and the WBS plan's rows render too.
- **Chat.** The four date tools (`DATE_WRITE_TOOLS`, `chat-absence-clashes.ts`) return `absenceClashes` in their result (dispatcher hook `absenceClashesFor`). That field is a backstop, not the main channel: `shouldStage` stages a lone clashing write, so Claude normally learns of a clash from the staged result, and the field speaks only for a date write that reaches the dispatcher anyway (a confirmed card's row, applied through `runTool`). The dispatcher judges `backstopWorkspace` (only tasks, milestones, resources and absences); a parity test in `chat-absence-clashes.test.ts` pins it against a fully populated workspace for the four tools. `shouldStage(calls, send, hasClash)` takes a third, data-dependent predicate: a lone clashing write is staged, and the staged result also lists the clash for Claude. A change to an item created earlier in the same turn is judged through `chat-proposal-turn-clashes.ts`.
- **Prompts.** The availability rule is in `## Overview` of `lib/app-feature-guide.md` and in the descriptions of `create_task`, `update_task`, `create_milestone`, `update_milestone` and `list_absences`. ★ Under people protection `list_absences` is withheld, so `toolsFor` sends the four write tools from `PEOPLE_PROTECTED_DEFS`, without their `LIST_ABSENCES_HINT` sentence (pinned in `chat-tool-defs.people.test.ts`), and the guide's rule says not to call it then. The calendar view's scope reading names it too, so it carries `readingRequiresTool: "list_absences"` and `buildViewScopeBlock` drops it under protection (pinned in `view-ai-scope-block.test.ts`). `buildAwaySummary` feeds the WBS plan (`wbs-plan.ts`, window max(project start, today)..project end, fallback today..today+`AWAY_WINDOW_DAYS`; it marks a new task, never a split piece), `buildProjectDigest` (`project-digest.ts`, Analyze with AI and scheduled analysis), `buildRecommendContext` and the steering report (`buildMeetingReportPrompt`, `MeetingReportCtx.away`). The block is capped by `AWAY_SUMMARY_MAX_LINES` and `AWAY_SUMMARY_MAX_RANGES` and is empty when nobody is away. The three 28-day readers (the digest, the recommend context and the steering report) also pass `maxChars: AWAY_SUMMARY_MAX_CHARS` (3,000; `grep -rn "maxChars: AWAY_SUMMARY_MAX_CHARS" src/app` prints 3 lines). Uncapped, the block can run to ~17,000 characters; in the digest it sits ahead of the open tasks and the digest's cap drops lines from the end, so it could push them out. The WBS plan's AWAY block is NOT under `AWAY_SUMMARY_MAX_CHARS`: it spans the project's dates and is bounded by its own size test (`wbs-plan.parse.test.ts`, "more than 60 people with many ranges each stay within the bound").
- **Plan with AI.** Each grounded task move carries `clashes` (`GroundedMove.clashes`: `taskClashes` with the receiver as owner, the whole item) and the review window shows them on the move's row (`alloc-plan-moves.tsx`). A warning only: the move stays tickable and is applied through §774 as before.
- ★★ **One predicate for the card and the tool result.** `callAbsenceClashes` reads the plan `describeProposal` builds for the card, never a rule of its own, so the staging gate, the card and the tool result judge one thing. Ask it BEFORE the write: a trigger is a CHANGE against the stored row, and after the write the row already holds the new date, so the same call judges nothing.
- ★ `shouldStage` stays a function of the call list: the caller builds `hasClash` (`chat-send-loop.ts`), and it is asked only about entity writes.

Reproduce the callers: `grep -rl "buildAwaySummary(" src/app --include=*.ts --include=*.tsx | grep -vE "test|absence-clash.ts"` prints 4 files (the WBS plan, the digest, the recommend context and the steering report's action hook); `report-call.ts` and `report-draft.ts` only receive the block and pass it through.

### AI Assistant — the chat-thread sidebar (Turso-only)

Moved verbatim from AGENTS.md on 2026-10-14; the always-loaded stub there keeps the ★★★ rule.

- **AI Assistant chat-thread sidebar is Turso-ONLY.** `chat-panel.tsx` mounts `ChatThreadSidebar`
  (`chat-thread-sidebar.tsx`, over `chat-thread-list.tsx`) only inside `{tursoMode && (...)}`, and
  `tursoMode` is fed from `workspace-section.tsx`'s `chatTursoMode = (settings.storageConfig.kind ===
  "turso" || mode === "turso") && chatTursoConfig !== null`. ★★ The OR is load-bearing, and this bullet
  used to say `mode === "turso"` alone: `mode` here is the multi-project Turso-PICKER flag
  (`workspace-section-types.ts` `mode: "file" | "turso"`), not `settings.storageConfig.kind` (the
  single-DB Turso STORAGE backend) — gating on `mode` alone silently gave a user on single-project Turso
  storage no chat persistence. Mirrors `task-manager.tsx`'s `trendsActive`, which ORs the identical two
  signals for Snapshots/Trends, and reads `settings.storageConfig` unguarded for the same reason — the
  field is non-optional on `Settings`, so a `?.` here would only mask a broken fixture.
  ★★★ "FILE MODE" DOES NOT MEAN "UNCHANGED", and this bullet asserted it did — it read "FILE mode is
  byte-identical to before this branch: no sidebar, no multi-thread persistence." That sentence was true
  of the ORIGINAL gate (`mode === "turso"` alone) and was carried over verbatim when the OR was added
  two lines above it, which is the whole failure: `mode === "file"` with single-DB Turso STORAGE and a
  usable config satisfies the first disjunct, so the sidebar mounts and threads persist. The panel is
  byte-identical to before this branch only when NEITHER signal is Turso, or when `chatTursoConfig` is
  null. Pinned by the `mode=file, storageConfig.kind==='turso'` test in `workspace-section.test.tsx`,
  which is the mirror of the one pinning the `mode` disjunct.
  ★★★ AND THE FORMULA ABOVE WAS WRONG UNTIL NOW FOR A SECOND REASON WORTH RECORDING: it was quoted with
  a `?.` that the source does not have. The commit that CORRECTED this paragraph was followed by the
  VERY NEXT commit on the branch removing the `?.` from `workspace-section.tsx` — so the correction was
  re-staled one commit after it landed, by its own review round, before anything merged. (Reproduce:
  `git log --oneline --reverse <base>..HEAD` puts the docs commit immediately before the test commit,
  and `git log -S'storageConfig?.kind === "turso" || mode' -- src/app/workspace-section.tsx` names the
  second one as the remover.)
  `docs:symbols:check` cannot see this (it proves only that a mixed-case NAME exists, and
  `storageConfig` exists either way). A correction is a NEW claim: re-check it against the tree at the
  END of the round, not at the moment you wrote it.
  ★★ "AI Assistant" IS in axe `A11Y_VIEWS`, but `e2e/seed.ts` seeds FILE mode, so the gate never renders
  this sidebar — same blind spot class as the other Turso-gated views and the Resources → Calendar
  sub-tab (see `docs/AGENTS/accessibility.md`). Compounding it, axe has no rule that flags two controls sharing an accessible name
  (measured in `docs/AGENTS/accessibility.md`) — so even a scanned run could not catch a row-label collision here.
  `chat-thread-list.test.tsx` / `chat-thread-sidebar.test.tsx` are therefore the ONLY coverage this
  surface will ever have; do not read a green axe run as covering it, and eye-verify against a real
  Turso project before shipping any change to this surface.
  ★ The `chat_threads` table is deliberately OUT of `TABLE_NAMES` (else a workspace save's per-table
  DELETE sweep wipes it); its upsert (`upsertThreadStatements`) is a single atomic `INSERT … ON CONFLICT(id)
  DO UPDATE … WHERE` that only overwrites a row of the same project whose owner is the writer or nobody — never
  a delete-then-insert pair, because `runTursoPipeline` only opens a transaction when the first statement is
  literal `BEGIN`. A guarded upsert that matches nothing is a silent no-op.
  ★★ `CHAT_THREADS_DDL` also carries the trigger `chat_threads_owner_required`, which ABORTS every INSERT whose
  `owner_id` is NULL or '' — the previous release's plaintext `INSERT OR REPLACE` included, before it can replace
  a row. Nothing in this code may insert an owner-less row (a legacy takeover is an UPDATE), and a test fixture
  that needs a legacy row inserts it owned and then UPDATEs the owner away
  (`chat-threads-schema.execute.test.ts`).
  ★★ That upsert is ONLY for a thread never stored. A thread the hook knows is stored (it was loaded, or a
  save of it returned "saved") is written with `updateStoredThreadStatements`, an owner-guarded UPDATE: when
  it changes no row, `saveThread` runs ONE id-only read (`threadPresentSelect`, no content): no row is "gone"
  (erased or deleted elsewhere), and the hook drops the thread, its registry entry and its pending rename
  (`chat.threadGone`); a row under another owner is "not-owned" (a legacy row taken over elsewhere, see below);
  a failed read is "unconfirmed", closed like gone but with the neutral notice "This chat could not be saved
  and has been closed." (`chat.threadSaveUnconfirmed`). Upserting it would bring an erased chat back with its
  whole history.
  ★★ Dropping it from the list is NOT enough: the conversation left on screen would go out with the next
  send under a NEW id, i.e. an INSERT of the erased transcript. So a gone ACTIVE thread is closed
  (`closeGoneThread`: no active thread, history and display cleared, `threadClosed` drives
  `ChatThreadClosedNotice`); with a send running, its id is marked gone in the ledger and the busy-persist
  effect closes it without saving once the turn settles. The close ignores which database is CURRENT: after a
  switch the old transcript is still on screen. Gone is keyed by database URL + id and looked up with the
  database the thread CAME FROM (the turn's config; the ledger's source records each in-memory thread's
  database on every load and mint), so the same id in another database (a fork or restore) is never closed by
  mistake.
  ★★ **Module map.** `use-chat-threads.ts` composes: `chat-thread-ledger.ts` (`createChatThreadLedger`, pure:
  stored, gone and source of every thread, each keyed by database URL AND thread id — `recordLoaded`,
  `markStored`/`isStored`, `markGone`/`isGone`, `recordSource`/`cameFrom`/`sourceOf`; an id has one source at a
  time); `use-chat-identity.ts` (`useChatIdentity`: the vault read, `writeIdentity`, `trustedIdentity`, the
  cross-tab `identityReloads` signal, `startNewIdentity` and `chatPersistence`); `chat-persist-queue.ts`
  (`createChatPersistQueue`: `runPersist`, its write ordering, retries and landings, and `savesSettled`, which a delete-all awaits so an insert still on its way is not left behind); `use-chat-thread-renames.ts`
  (`useChatThreadRenames`: rename and the §626 outbox); `use-chat-erase.ts` (`useChatErase`: single delete,
  delete ticked, delete all); `use-chat-threads-publish.ts` (`useChatThreadsPublish`: the registry the
  dispatcher reads); and `chat-thread-writes.ts` (shared helpers: outbox scope, `sameDatabase`, the retention
  expiry). Every module is coverage-gated, not excluded.
  ★★★ **A thread is written only to its own database.** The ledger records a source only for rows a load SHOWS
  (owner and retention filter passed) and for threads minted here; `saveAction` refuses (no network,
  `chat.threadOtherDatabase`) any write — rename, end-of-turn save, retry — whose config is not the thread's source,
  and `claimSource` keeps a send in another database's thread from inserting it here. The moment the database URL
  changes, a render-time reconcile drops the old database's rows from the list (and marks the registry not
  loaded), before the new load settles, and closes an open chat of the old database (or a conversation kept under no
  thread) with the previous-database notice. A turn that started in A and ends after the switch is still saved to A
  and then closed the same way; a load of B that settles mid-turn installs B's list but leaves the running turn alone
  (`turnOfOtherDatabase`), instead of adopting B's thread and aborting the send.
  ★★★ A load keeps only held rows of ITS OWN database (`mergeThreadsAfterLoad` / `resetThreadsAfterFailedLoad`
  take a `fromLoadedDatabase` predicate). A project id is not unique across databases: without it, a close
  on a database the user left (`threadIdRef` null makes the next load take the stale branch) kept the old
  database's rows in the new list, and renaming one wrote that content into the new database.
  ★★ The same close applies to a LOCAL owner mismatch in `saveAction` (the thread is stamped with an owner
  this browser no longer is, `chat.threadOwnerChanged`): that can be an erased row followed by a new identity
  in another tab. ONLY a server-confirmed `"not-owned"` (the upsert of a never-stored thread whose id exists
  under another owner, or a stored row another owner took over) keeps the conversation on screen, under no
  thread, so the next send saves it under a NEW id of this owner's: it is this person's own content.
  `stripAttachmentsForPersistence` strips attachment bytes before a thread is written. `deleteThreadStatements`
  requires `projectId` AND the owner id (not just an id), so a delete can never reach across projects or into a
  colleague's row; it also matches legacy owner-less rows.
- **Saved chats are owned, encrypted and expire.** User-facing statement: `docs/security.md` "Saved AI chats";
  operator steps: `docs/RUNBOOK.md` "Saved AI chats". The code facts:
  - **Saving is gated** by `chatPersistence` (`use-chat-threads.ts`): only with the server's chat settings known
    (`AiDeploymentState.chat`, from `readChatSettings`), a recovery public key set, and a browser that can encrypt.
    Otherwise nothing is SAVED and the chat shows one line saying why. Deletes are still written whenever the
    status is known in Turso mode (`deleteGate`): they need no encryption, and a deleted legacy chat must not
    come back on reload.
  - **Identity.** One per browser per database (`chat-key-vault.ts`, `localStorage["aipm-cockpit:chat-identity"]`,
    the chat key sealed by the device key; `ensureChatIdentity` creates it once per URL, never on a delete).
    ★★ Two cross-tab Web Locks serialise the races: `withIdentityLock` (lock name `aipm-cockpit:chat-identity`, the
    same string as the storage key) around creating an identity, so two tabs cannot each mint one and orphan the
    other's saves; and `withDeviceKeyLock` (`secrets.ts`, lock name `aipm-cockpit:device-key`) around loading or
    creating the device key, so a tab that loses the race adopts the stored key instead of sealing under its own.
    Without Web Locks both fall back to the in-tab guards.
  - **`"identity-locked"`** (a `ChatPersistence` value): a stored entry exists for this database that the device key
    cannot open (`readChatIdentity` answers `"unavailable"` with crypto present). Nothing is saved; the entry is
    never overwritten silently. ★ A NEW identity that could not be stored is NOT this state: `writeIdentity` reads
    the vault again and, finding it still empty, fails the save into the Retry banner. The way out is
    `startNewChatIdentity` (the hook's `startNewIdentity`, the notice's "Start a new chat identity" button), which
    stores a fresh identity over the locked entry. It ASKS first whether the old chats go too (a cancel keeps
    them, the default): deleting runs the delete-all; keeping — or a delete that fails — records the old owner
    ids in the new entry's `previousOwnerIds`, so the id is never dropped silently. Settings → AI Assistant hides the chat
    passphrase area in this state too (`ai-section.tsx` reads the vault).
    ★★ A locked identity can still ERASE its own chats: the entry's owner id is plain (`storedChatOwnerIds`,
    read without the chat key), so single deletes, find-and-delete and the delete-all run as it
    (`use-chat-erase.ts`), and the notice offers "Delete my old chats" (type-to-confirm, the delete-all's
    confirm value). A delete-all erases the current AND every `previousOwnerIds` owner's rows.
    The sidebar's delete-all dialog also offers "Also remove my chat passphrase" (ticked by default): after the
    chats are gone, `removeChatPassphrase` deletes the `chat_keys` row of every owner id erased; a failure there
    is `"passphrase-kept"`, never a failed delete. The notice's "Delete my old chats" keeps the passphrase.
  - **`"identity-retry"`**: opening the entry failed for any reason OTHER than a key that cannot open it
    (`SecretUnlockError`) — IndexedDB blocked, quota, anything unexpected — so `readChatIdentity` answers
    `"transient"`. ★★ Not a lock: no "Start a new chat identity" offer, the entry is never replaced (nor by an
    unlock), the notice says the app will try again, and the next save or load reads the vault afresh.
  - **`"no-crypto"` after a failed first identity**: when NO entry is stored and sealing the new one fails because
    the device key itself cannot be opened (`getDeviceKey` rejects: IndexedDB there but unusable, as in some
    private windows), `chatVaultAvailable` answers false for the rest of the page load, the save is refused
    (`WriteRefusedError`: no retry, no banner) and the chat says it cannot encrypt. A failure with a working device
    key (storage full) stays a failed save offered for retry.
    ★ That includes a TEMPORARY failure to open the key store (IndexedDB briefly blocked, say by another tab's
    upgrade): the flag is never cleared on this page, so the chat keeps saying this browser cannot save chats until
    the page is reloaded. Deliberate: a retry that fails the same way every time is worse than one line to reload.
  - **Rows.** `encodeThreadRow` (`chat-thread-codec.ts`) seals name, history and display under a fresh thread key on
    every write and wraps it twice, `wrapForOwner` and `wrapForOperator` (`chat-crypto.ts`). Loading drops every row
    owned by someone else. A legacy row (`isLegacyRow`: no owner) still decodes as plaintext until it expires, and
    saving it again makes it the writer's.
    ★★ Every write is a `c2.` envelope bound to its row by AES-GCM additional data: each field to
    `threadFieldAd` (id, project, owner, field name), the owner wrap to `ownerKeyAd` (id, owner). Any other
    envelope prefix fails as `ChatCryptoError` (the app skips the row, the script counts it unreadable). The operator wrap stays `r1.` (unbound); the fields it
    opens are bound. So anything that changes a row's owner must re-seal the fields AND the owner wrap:
    adoption does (`reownThreads` → `resealThreadFields` → `reownThreadStatements`, under the same thread key, so
    `key_operator` is untouched). Changing `owner_id`, `project_id` or `id` in SQL alone makes the row unreadable.
    `scripts/chat-erasure-lib.mjs` repeats the additional-data rule and its tests build rows with the app's codec.
  - **Passphrase.** `chat-passphrase.ts` + the GLOBAL `chat_keys` table (`chat-keys-schema.ts`) let another browser
    adopt the identity with an unlock code and the passphrase. ★★ `chat_keys` is OUT of `TABLE_NAMES` like
    `chat_threads`, and has no `project_id`, so neither a project hard delete nor a factory reset touches it.
    ★★ ORDER: the adopted identity is stored FIRST (idempotent on a retry), with the replaced owner id in
    `previousOwnerIds` and the replaced identity itself sealed in the entry's `unmoved` list; THEN its threads move
    (`reownThreads`), and only then is it cleared from `unmoved` and its `chat_keys` row deleted (a failed delete
    is logged as `chat.replacedKeyDeleteFailed` and keeps the adoption). A move that fails throws; unlocking again
    — the same code or another one — reads `readUnmovedChatIdentities` and moves every pending identity too.
    A failed move throws `ChatAdoptionMoveError`: the adopted identity IS stored, so Settings → AI Assistant shows why first
    and then reloads the tab as on success (a tab left on the old identity would close its own chats as deleted).
    ★★ Every rewrite of the entry CARRIES `unmoved` over, an entry it cannot open right now included; only the
    identity's own successful move clears it (and a new identity started after deleting the old chats).
    The whole adoption (vault read, identity write, move) runs inside `withIdentityLock`, the lock creating an
    identity takes, so another tab cannot create or replace the identity in between. ★ Not re-entrant: nothing
    inside may call `ensureChatIdentity` or `startNewChatIdentity`.
    ★★ The move is race-safe and bounded: each `reownThreadStatements` UPDATE also requires the row to be unchanged
    since it was read (`owner_id` AND `key_owner`, which every save renews), so a save in between is never
    overwritten with older content; after the COMMIT one more pass (`REOWN_PASSES`) re-reads the old owner's
    rows and moves what was saved in between. `moved` counts the rows an UPDATE actually changed.
    `startNewChatIdentity` deliberately does NOT: the old unlock code is the way back to the earlier chats, and
    the locked-identity notice tells the person to use it.
  - **Three deleters, one predicate** (`expireThreadsStatements`: older than the retention period, or no usable
    `updated_at`, or more than a day in the future). ★★ The cutoff is computed IN SQL from the DATABASE clock
    (`strftime(…, 'now', '-N days')`), never a browser's: one client with a clock weeks ahead would otherwise
    delete every colleague's chats. Only the on-screen filter uses the client clock (`retentionCutoff`). ★★ The same holds for the dates a write SETS: the upsert, the stored-thread update (renames included) date
    the row with `CHAT_DB_NOW` in SQL (`created_at` on insert only, `updated_at` always), so a
    browser clock days fast cannot get a chat deleted by the future-date rule. The in-memory `updatedAt` stays the
    browser's, for display only. Adoption's re-own (`reownThreadStatements`) leaves `updated_at` alone: a move does
    not restart a chat's retention period. The browser: `expireOldThreads` per project on load (whenever a period is in force,
    `retentionInForce`, with a Turso config — no recovery key, identity or encryption needed, since it deletes
    without reading) and before each save, and
    `useChatRetentionSweep` once per database per page load, independent of the AI switch (after a sweep that
    ran, `dropOrphanedRenames` drops the pending thread renames whose thread is gone, from one id-only read of
    `chat_threads`; a failed read drops nothing). Once per page load it also drops the thread-name drafts of every
    OTHER database older than the longer of the retention period and 30 days (`dropOldDraftsOfOtherDatabases`; it
    waits for the chat settings and never runs while the period is paused,
    over `dropStoredEditsWhere`): this page never opens those scopes, so their plain-text names would otherwise
    outlive their chats. The server:
    `startChatSweepSchedule` (`api/ai/_chat-sweep.ts`, started from `src/instrumentation.ts`) at start and every
    24 h with `sweepCredentialsFrom`. The operator: `npm run chats:erase` (`scripts/chat-erasure-lib.mjs`
    `runCli`), whose `expireStatements` repeats the predicate. ★ A database configured only in a browser is unknown
    to the server; the browser sweep and the script cover it.
    ★★ **Paused while the setting is invalid.** `AIPM_AI_CHAT_RETENTION_DAYS` set but unusable means NO period is
    in force (`ChatSettings.retentionInvalid`), so nothing is deleted for age: the browser neither expires
    (`retentionInForce` in `use-chat-threads.ts` is null, so `SaveGate.retentionDays` is null) nor hides threads by
    age, `useChatRetentionSweep` skips the chat sweep but still runs the project-sweep retry, the server logs
    `chat sweep: paused, retention setting invalid` once per run, and the script's `expire` without `--days`
    refuses with exit 1. Chats are still listed, saved and deletable. Never fall back to the default here: a
    typo would otherwise silently delete everything older than 30 days.
  - **Project hard delete** sweeps `chat_threads` with the other `PROJECT_SCOPED_SIDE_TABLES`. A failed sweep is
    queued by project id per database (`pending-project-sweeps.ts`) and retried by `retryPendingProjectSweeps`,
    which `useChatRetentionSweep` runs once per database per page load after the chat sweep (without waiting for
    the chat settings).
  - **Find chats mentioning a person** (`findThreadsMentioning`, `chat-thread-mentions.ts`; the operator's `search`
    repeats the rule over every row): matches message text, tool calls and tool results of ALL this owner's rows in
    the database, every project (`findMentioning` in `use-chat-erase.ts` reads them with `ownerThreadsSelect` and
    opens them here), plus this project's in-memory list (its legacy rows, and chats not yet saved). Each match
    shows its project's name (`projectNames`, built in `workspace-section.tsx`), and a ticked match is deleted in its
    own project. With no opened identity (none yet, or locked) only this project's legacy rows are searched. A proposal card is not searched because it holds no text (only an id and a count); what it proposed
    is in the tool call beside it.
  - **Factory reset** (`clearAppConfig`) deletes the device key and the identity, so this browser can no longer
    read its own rows (unless a chat passphrase lets it adopt the identity again); it deletes no Turso row.
  ★★ `rowsToThreads` runs `minimiseStoredToolResults` (`chat-threads.ts`) over a loaded history: a thread saved
  before the tool results were minimised still holds e-mail fields and an absence's real type and note in its stored
  `tool_result` blocks, which the next message would re-send. Only `tool_result` blocks change; the user's and the
  assistant's own text stays as written.
- **Forecast tools (§502) — `get_forecast`, `create_forecast_scenario`, `update_forecast_scenario`, and part 4's
  `delete_forecast_scenario`, `set_forecast_proposal`, `set_forecast_target_confidence`.** Defined in
  `chat-tool-defs-forecast.ts` (`FORECAST_TOOL_DEFS`), run by `runForecastTool` (`chat-tools-forecast.ts`), bound to
  the workspace by `useForecastTools` (`use-forecast-tools.ts`).
  ★★ THE GATE HAS TWO HALVES, ONE PREDICATE. Offering: `ToolFlags.forecast` (`chat-api.ts`) is the INVERSE of the
  recall bits — the tools go on the wire only on an explicit `true`, taken from the snapshot's `forecastSimulation`.
  Enforcing: `isForecastEnabled` is checked FIRST in `runForecastTool`, so a call that reaches the executor while the
  switch is off throws `FORECAST_OFF_MESSAGE` and reads or writes nothing. Both read `isSimulationActive`, the
  executor's from refs at CALL time. The prompt block (`buildForecastBlock`, `forecast-ai-prompt.ts`) is decided by
  the SNAPSHOT (`forecastView`, `forecastSimulation`); the offered set only decides whether it may name tools. Nothing
  when the Forecast view is not enabled (the snapshot's `forecastView`, from `isViewEnabled`: held back by
  `RELEASE_HIDDEN_VIEWS` or its module off); the off text when the view is enabled but the simulation is off; the
  quoting rules, which name the tools and explain the part-4 reads (target confidence, what it would take, the
  proposal, the P80 history), when the simulation is on and the offered set holds `get_forecast` — ★ each of the
  three part-4 writes (`delete_forecast_scenario`, `set_forecast_proposal`, `set_forecast_target_confidence`) is
  named only when the offered set holds THAT tool (`forecastWrites`), and "never delete one" stays until the delete
  tool is offered; and
  nothing when the simulation is on but `get_forecast` is not offered — inline AI edit (`inline-ai-edit-call.ts`),
  whose `NO_RECALL_TOOLS` carries no forecast bit but whose snapshot is the chat's.
  ★★ THE OFF TEXT AND `FORECAST_OFF_MESSAGE` NEVER SAY "FORECASTING IS OFF": `ForecastPanel` runs the simulation
  whatever the switch says, so the view still shows dates and chances. Both say the ASSISTANT cannot read the
  forecast and send the user to the Forecast view (or to turning the switch on). The off-state pointer rides the
  forecast block, not the view scope: the forecast `VIEW_AI_SCOPE` entry's `reading` is gated on `get_forecast`
  (`readingRequiresTool`), and a `ViewScope` holds one reading only.
  ★ DEFAULTS UNLESS ASKED: `get_forecast` runs with the app defaults (`DEFAULT_HISTORY_WINDOW`, tasks unit) unless the
  call passes `historyWindow` or `unit` (validated in `runForecastTool`, applied in `useForecastTools`); the prompt
  block tells the model it cannot read the toolbar, so when the user's figures differ from its own it asks for the
  window and unit and passes them. Away from the defaults the report omits the weekly
  change and the lever search, which are defined there; `byGroup: true` adds the forecast by group. The report's
  other reads (`basis`, `prioritised`, `howManyByPlanEnd`) are in [`forecast.md`](forecast.md), "The AI tool".
  ★ The model can see which tasks gate a milestone: `list_milestones` returns `linkedTaskIds` (needed because
  `update_milestone` REPLACES that list) and a plain-text `description`.
  ★★ TOKEN: scenarios are a meta-blob slice with no CSV columns, so `entityToken("forecastScenario", row)`
  (`ai-entity-token.ts`) is a hash of the re-sanitized JSON row, and `TOKEN_ROW_SOURCE` (`chat-proposal-apply.ts`)
  reads the live row through `getForecastScenarioRow`. `update_forecast_scenario` enforces the token in
  `runForecastTool` (`requireToken`), not in `chat-tools.ts`.
  ★★★ REPLACE SEMANTICS: `changes` replaces the WHOLE list, so omission deletes. Guard 1: a refusal throws before a
  setter runs. Guard 2: the result carries `removedRows`, the stored rows not kept unchanged, counted as a MULTISET
  (`countRemovedRows`: each stored row consumes at most one equal new row, so a dropped duplicate counts 1 and an
  edited row counts as removed and re-added); the tool description says so. Guard 3: the staged card line
  (`forecastRowLine` in `chat-proposal-describe.ts`, translated by `forecastRowTitle`) shows the stored count beside the new one,
  `(3 → 1 changes)`. `name` alone is a patch and returns no `removedRows`.
  ★★ REFERENCE ROWS ARE MATCHED BY REFERENCE, NOT BY INDEX: a milestone or resource reference that has since gone
  stale is still accepted when the STORED scenario already held that same reference (`keepsAnyStoredReference`,
  used by `checkToolDraft`), so an edit elsewhere in an old scenario is not refused over a milestone someone
  finished; a NEW stale reference is refused.
  ★ None of the six is in `ALLOWED_REC_TOOLS` (`insights/insight.ts`), the allowlist for replaying recommended
  calls. Staging: the create and update are in `ENTITY_WRITE_TOOLS` (`chat-proposal.ts`) with rows in
  `TARGET_MINTED_BY`, `CREATE_MINT_KIND` and `TOKEN_ROW_SOURCE`. The create is NOT undo-captured (a captured create
  duplicates the row); the update is, as one `forecastScenario.updated` composite.
  ★★ PART 4 (spec §3.9): `delete_forecast_scenario` is in `DESTRUCTIVE_TOOLS` (stages alone), takes the same
  `forecastScenario` token (`TOKEN_ROW_SOURCE` row; `requireTokenedRow` in `runForecastTool`), is one undoable
  `forecastScenario.deleted` composite and arms nothing (`UNARMED_AI_ROUTES`, `destructive-save-arming.test.ts`: the
  slice is uncounted). ★★ That test holds TWO tables, and every AI tool named `delete_*` or `clear_*` must sit in
  exactly one: `ARMED_AI_ROUTES` (tool → the test file proving its handler arms `allowDestructiveSave`) or `UNARMED_AI_ROUTES`
  (tool → the slice it removes from, which must be uncounted in `SLICE_POLICY`: an arm on an uncounted slice is never
  spent and leaks to the next save, waving through a delete it never saw; `delete_forecast_scenario` → `forecastScenarios` is
  its one row today: `grep -n -A3 "UNARMED_AI_ROUTES: Record" src/app/destructive-save-arming.test.ts`). A new
  removal tool with no row fails "has a recorded arming decision for every AI removal tool"; the save guard itself is
  in [`platform.md`](platform.md). `set_forecast_proposal` (`id`, or null to clear) and `set_forecast_target_confidence`
  (`value`, 50/80/95) are in `ENTITY_WRITE_TOOLS` although they write `settingsOverrides`: project data, like
  `update_settings` with `enabledModules` (§779, which counts through `isEntityWriteCall` instead of by name)
  and unlike every other `update_settings` call; they are logged as the AI and NOT undoable (owner decision). `set_forecast_proposal.id` and
  `delete_forecast_scenario.id` are `TARGET_MINTED_BY` rows minted by `create_forecast_scenario`, so
  `[create_forecast_scenario, set_forecast_proposal(<provisional>)]` proposes the scenario the create really minted,
  and refusing the create cascades the proposal call; `targetIdOf` reads `id: null` as no id, so a clear names no
  row. The card lines (delete, proposal, target) come from `forecastRowLine` as data and are translated by `forecastRowTitle`. Forecast-side detail (shared store/log rules, the
  synchronous overrides ref, the `forecastDecision` document gate) is in `docs/AGENTS/forecast.md`, "The AI tool".
  ★★ A SCENARIO MAY NAME A MILESTONE OR PERSON CREATED EARLIER IN THE SAME TURN (this was refused with "does not
  exist" until the fix). Two halves. Applied directly: `requireInput` (`use-forecast-tools.ts`) replaces the
  getter's render-scope `run.tasks`, `run.milestones` and `run.directory.resources` with the dispatcher's
  `tasksRef`, `milestonesRef` and `resourcesRef`, which the create tools assign synchronously, so the validation
  context sees the new rows and `get_forecast` simulates a task created earlier in the turn; the budget facts still
  come from render scope. `milestonesRef` is minted in `use-chat-dispatcher.ts` and passed to both
  `useRegisterTools` and `useForecastTools`. Staged: `LINK_FIELDS` (`chat-proposal.ts`) carries
  `changes[].milestoneId` on a scope row (minted by `create_milestone`) and `changes[].who.resourceId` on an
  addPeople row (minted by `create_resource`), for both scenario tools, so `remapStagedCall` rewrites a
  provisional id to the real one, `cascadeDeselect` drops the scenario row with a refused create and
  `namesPendingMint` refuses it when the create failed. `LinkField.kind` limits each link to the row kind whose
  parser reads the field; an id that no create in the plan minted passes untouched. Pinned by
  `use-forecast-tools.test.tsx` ("a write earlier in the same turn is seen"), `chat-proposal.test.ts` ("ids
  nested in a scenario's changes[] are links") and `chat-proposal-apply.forecast.test.tsx`.
  ★ `get_forecast`, the create and the update refuse with `HOLIDAYS_LOADING_MESSAGE` while the holiday calendar loads (`holidaysReady`):
  the forecast input getter in `use-chat-dispatcher-wiring.ts` returns null until it is ready. The one exception is
  a rename-only `update_forecast_scenario` (no `changes`): it keeps the stored rows, so `checkToolDraft` runs with
  `ctx: null` (only `validateScenarioDraft`'s name and row-count checks), needs no input and succeeds while the calendar loads.

### AI Assistant — people protection

- **What it is.** A per-project switch, `SettingsOverrides.ai.peopleAllowed` (stored ONLY when people are allowed; absent means protected, so the default is safe), read through `ai-people-protection.ts`. A deployment can force protection with `AIPM_DISABLED_INTEGRATIONS=ai-people`. The control sits in Settings (modern `SettingsView` and classic `SettingsMenu`); turning it off confirms first and writes the `ai.peopleProtectionOff` / `ai.peopleProtectionOn` activity entries. `AI_DISCLOSURE_VERSION` went to 2 then, so existing consents were asked again; since 6 the pin also hashes each row's protected text (`aiProtectedTextKey`, EN and DE), so changing what the dialog says protection does is a table change too.
- **Layer 2, redaction.** `postAiMessages` (`ai-transport.ts`) redacts every request that carries a session from `aiPrivacyFor` (`ai-privacy.ts`, with `ai-people-redact.ts` and `ai-people-dictionary.ts`) and restores names in the reply. Placeholders (`[Person N]`, `[email N]`, `[phone N]`, `[IBAN N]`) are never persisted. ★ Every spelling of a person shares one placeholder, and restore gives an echoed spot back the spelling the user wrote there: a whole reply string equal to a redaction the session produced, or a placeholder with a recorded context window beside it (`RedactionCache.spellingAt`, `ai-people-redact-cache.ts`); new text gets the stored spelling. Those records and the redaction cache hold original text, so both are bounded per session and only the eight most recently used sessions keep them (`redactionSessionFor`). Images and non-text documents are refused with `AiPeopleProtectedContentError`; an image or PDF anywhere in a chat conversation blocks that conversation while protected. ★★ The chat must refuse them BEFORE the transport does, because a transport refusal arrives after the turn is committed to history and the saved thread: `handleFiles` drops them at attach time (a mail keeps its text, per file reason `chatAttachmentPeopleProtected`), and `submitPrompt` asks `peopleProtectedRefusal` before committing anything (`holdsUnredactableContent` over the staged blocks, then over the history fitted as the send would fit it). ★ A one-word role or team typed into a person field (`ROLE_VALUES` in `ai-people-dictionary.ts`: QA, Vendor, Kunde …, matched as the WHOLE value) is not a name, unless a resource or stakeholder is called exactly that; any other one-word value ("Max") stays a full known name.
- **Hidden characters.** Pasted text carries soft hyphens, zero-width spaces and direction marks, inside an item or as all that separates two. `strictSpans` (`ai-people-redact.ts`) applies the matching rules to a text as it is; a text with such a character goes through `readingsOf`, which adds up several readings, `strictSpans` of the original included. ★★ A reading may only ADD (`addUncovered`): the first version chose between readings and lost items the plain one had found, a leak. ★ A new pattern goes in `strictSpans`, with a loose twin in `readingsOf`.
- **Where privacy comes from.** Interactive features read it from `AiPrivacyProvider` / `useOpenProjectAiPrivacy` (`ai-privacy-context.tsx`); outside the provider the getter throws `AiPrivacyUnavailableError` (fail closed). Scheduled jobs build it from the TARGET project. ★★ Only `ai-privacy-context.tsx`, `scheduled-job-run.ts` and `use-project-proposal.ts` may call `aiPrivacyFor`; `ai-privacy.sites.test.ts` pins that.
- **Layer 1, capability.** `PEOPLE_TOOLS` / `NON_PEOPLE_TOOLS` and `peopleToolsLive` (`chat-tool-defs.ts`) decide both what is advertised and what the executor serves (`escalate_raid_item` is a people tool: its recipient is a person, review 3 R5). Plan with AI, RACI suggestions, dictation and browser voice commands are unavailable; dictation (`useDictationMic`) and voice commands (`useVoiceRecognition`, `voice-button.tsx`) both read `usePeopleProtected`, and the voice hook refuses to start a recogniser while protected, whatever renders it (owner decision 2026-10-31: the browser's recognition can send audio to the browser vendor). People signals are filtered from AI contexts (`next-actions/people-signals.ts`), and `PERSON_FIELDS_BY_TOOL` / `stripPersonFields` (`ai-person-fields.ts`) strip person fields from AI writes.
- **Project proposal from the empty wizard** is ALWAYS protected with an EMPTY dictionary (`aiPrivacyForNewProject`, `ai-privacy.ts`; review 3, R3): the email/phone/IBAN patterns redact and the reply is restored, names cannot be (no people are known), and the proposal is applied without any people. Its privacy carries `refuseUnredactable: false` unless the deployment forces protection (`isPeopleProtectionForced`), so images and PDFs are sent (base64 `data` is never walked by the redactor); when forced they are refused, and `step0-import-panel.tsx` leaves images and non-text documents out at the attach step (`wizardImportPeopleProtected`), with `PROPOSAL_PEOPLE_PROTECTED_ERROR` as the fallback when the transport refuses one. `ai-privacy.sites.test.ts` lists this as the one site that sends for a project not yet created (`NEW_PROJECT_ALLOWED`).
- **Layer 3, proof.** `ai-people-protection.wire.test.ts` drives every `AI_DATA_PATHS` row through its real request builder.
- **Rules for contributors.** A new AI path goes through `postAiMessages` with a real `privacy`. A new tool is classified in `PEOPLE_TOOLS` or `NON_PEOPLE_TOOLS`, and a non-people write tool also in `PERSON_FIELDS_BY_TOOL` (a people tool has no entry there: it is refused whole). A new person field goes in `PERSON_FIELD_PATHS` (`ai-people-dictionary.ts`), or in `NOT_PERSON_FIELDS` with a reason. A new `AI_DATA_PATHS` row needs a driver in the wire test.
- **Limits (say them plainly in any user-facing text).** Names the project does not know, typed into free text or inside attachments, may still be sent; a lone first name that is also a common word is not redacted; enforcement is in the app, so a modified client could bypass it (server-side enforcement is a later project; only `/api/stt` refuses on the server so far, §786); built-in dictation or a voice command already listening when protection is forced may keep listening until the user stops it; the next start is refused (§789).
