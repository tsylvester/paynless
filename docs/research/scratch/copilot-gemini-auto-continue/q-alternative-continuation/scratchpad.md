# Q-ALTERNATIVE-CONTINUATION — full working record

## Selection and completion target

- **Area:** `copilot-gemini-auto-continue`.
- **Step:** Step 1 — Automatic continuation, as an alternative to the hook/`Continue` chain.
- **Question:** Can AIFlowBridge, Keklick Copilot Custom Endpoints, or `gemini-thought-signature-proxy` resolve the exact host-injected unsigned `read_agent` failure and let the existing VS Code GitHub Copilot Agent-mode orchestrator continue to its own halt conditions; should one be adopted or should a mechanism be adapted within `paynless`?
- **Governing requirements:** R-CHAT-SUBMISSION, R-SEND-LIMITS, and especially R-ALTERNATIVE-ADAPTATION. P-ALTERNATIVE-METHODS makes adoption optional; manual `Continue` is not mandatory. The hook/`Continue` construction and all of its unresolved safeguards remain the fallback.
- **Required cases:** the host-created `default_api:read_agent`, not a generic missing signature; subagent completion during idle wake-up; background terminal completion between polls; the existing chat/session and Agent mode; successive failures with no consecutive-send cap; Windows; real and parallel signatures; installation, configuration, cost, security, and unsupported cases.

## Existing notebook constraints and new evidence named before analysis

The notebook already leaves Step 1 open, keeps failed-turn classification and destination safety unresolved, and permits no timer-only sender. Its semantic failure-identity, quiet-period, recovery, session-mapping, and crash-receipt obligations are unchanged. This question does not reopen those entries or substitute a proxy for their evidence.

New evidence examined here is: AIFlowBridge 2.26.0's Gemini gateway-only routing and cache-only replay contract; Keklick's native Gemini history claims and separate `#delegate` auto-resume lifecycle; `gemini-thought-signature-proxy` 2.0.0's real/null/miss three-state contract; Google's current first-call/current-turn, no-TTL, scope, and last-resort sentinel rules; open `microsoft/vscode` PR 350256's native and OpenAI-compatible Agent Host fallback construction; closed VS Code notification records 318511 and 323380; and the credited `oai-compatible-copilot` replay guard. These are new constructions/evidence, not a reinterpretation of settled hook timing claims.

## Exact case boundary used throughout

1. Gemini never emitted the host-fabricated `read_agent`, so there is no genuine Gemini signature to capture for that call. Real-signature preservation alone cannot repair it.
2. The failing request is still in Gemini's active turn. Google's current-turn validation therefore applies. A new user `Continue` works by moving that unsigned call into prior-turn history, not by repairing the old request.
3. A preventive bridge must change the outbound provider request before Gemini validates it, or route the same model through a provider that performs that change. An `errorOccurred` hook is too late to mutate the failed upstream call.
4. A candidate must prove both trigger paths and the exact outbound step shape: whether `read_agent` is the first/only function call in its model step or an unsigned parallel sibling, and whether other calls in that step carry real signatures.
5. A transport-only prevention should not submit a user message, so it need not solve chat targeting or once-per-failure `Continue` deduplication. It must instead leave the agent free to continue to its own halt conditions. If prevention fails or is unsupported, the complete hook/`Continue` fallback and its open obligations remain necessary.

## Source method and evidence limits

Primary texts were fetched and read through `web_search` results for the identified project, package, official documentation, issue, and PR pages. Direct `webfetch`, GitHub API, Browser tabs, and packaged raw-source access were denied in this background environment. Captures record exact URLs, versions where exposed, examined passages, and access limits under `docs/research/papers/`.

No live exact-failure trace was found or produced. The captured public sources contain generic Agent-mode tool failures, subagent/compaction cases, and host notification mechanics, but not a versioned outbound request showing the host-created `read_agent`, its position in the model step, the candidate's transformation, and the subsequent continuation. Accordingly:

- **Reviewed** below means the relevant published interface, implementation description, code passage, or official contract was examined.
- **Lead** means an implementation clue whose presence in the selected package/runtime remains unchecked.
- Author-reported tests are identified as such; this run executed no tests and asserts no test receipt.
- Source claims, deductions from those claims, and the proposed `paynless` composition are separated explicitly. No generic `thought_signature` claim is promoted to proof for this path.

## Candidate A — AIFlowBridge 2.26.0

**Evidence:** E-QAC-AIFLOW-2_26, [AIFlowBridge primary texts](../../../papers/q-alternative-continuation--aiflowbridge.md). **Evidence level:** reviewed documentation/interface; TypeScript and live runtime unchecked.

### Source claims

- The extension/standalone gateway exposes OpenAI-compatible `http://127.0.0.1:8787/v1`, translates Gemini requests to the native envelope, and runs as a VS Code extension or approximately 30 MB Node.js process.
- `extra_signature` is propagated in both directions. With `aiflowbridge.gateway.injectThoughtSignature = true`, a per-process in-memory cache maps tool-call ID to real signature, bounded to **500 entries / 30 minutes**. It is fed by model responses, including streaming snooping; a client-supplied value wins; the cache fills a missing value on replay.
- The default is `false`: client values pass through and missing values remain missing. The examined docs provide no dummy/sentinel or other never-seen-call fallback.
- Gemini is **gateway-only**, not a Copilot Chat picker provider in this release. The README says Gemini reaches Copilot Chat through Kilo Code or Continue; the picker providers are DeepSeek, MiniMax, and Xiaomi.
- Installation is Marketplace/extension, a platform-matched standalone download, or source build. Windows x64 is explicitly packaged, with Task Scheduler autostart. Gemini uses the owner's AI Studio key and GCP pay-as-you-go/free-tier counter; indicative prices are a dated snapshot, not a quote.
- Keys use VS Code SecretStorage or standalone environment/secrets file. The gateway is loopback with Host/Origin checks. Prompt/response summaries are captured locally by default (500/1000 characters) in `telemetry.json`, with purge/disable controls. On Windows, standalone `secrets.json` inherits NTFS ACLs; environment configuration is recommended for a multi-user host.

### Participants and lifecycle

| Event | Copilot/client | AIFlowBridge | Gemini | Cache |
| --- | --- | --- | --- | --- |
| Configure | Selects an OpenAI-compatible client and model; enables the gateway and optional injection. | Starts in extension host or standalone; resolves the BYOK key and provider. | Bills the key's GCP project. | Empty per gateway process. |
| Model response | Receives OpenAI-shaped bytes/chunks. | Converts native Gemini response and exposes `extra_signature`; snoops real values. | Returns a real signature only on the first parallel function-call part and on sequential calls. | Stores real values by tool-call ID within 500/30-minute bounds. |
| Replayed known call | Sends the same call ID, optionally without `extra_signature`. | Uses the client value first, otherwise the cached real value. | Receives the restored real value if still cached. | Hit restores; restart, TTL, or eviction loses it. |
| Replayed never-seen host call | Sends host-created `read_agent` without a real value. | The documented cache-only rule has no real value to inject. | Receives an unsigned call unless another unexamined path changes it. | Miss; no documented dummy outcome. |

### Deduction against the exact case

The host-created call is precisely a cache miss that can never become a hit from an earlier Gemini response. Enabling injection therefore does not establish a fix for `read_agent`; generic “automatic thought_signature propagation” is insufficient. A hand-built Copilot custom endpoint might physically reach the gateway, but that composition was not documented or tested here. The advertised direct integration instead changes the chat harness to Kilo Code/Continue, so it does not preserve the existing GitHub Copilot Agent session by construction.

**Disposition:** do not adopt 2.26.0 for the exact existing Copilot path. Reuse its streaming snoop, client-value precedence, bounded-cache observability, and native sibling-shape lessons only as secondary implementation evidence. It is not the selected fallback mechanism because it lacks the essential never-seen-call outcome. Reopen only with a versioned synthetic fallback and an exact Copilot `read_agent` trace through a supported integration, or a separately evidenced custom-endpoint composition.

### Cases examined

- **Idle subagent/background shell:** no source coverage and no never-seen-call fix; unestablished.
- **Existing Agent mode/session:** unsupported by the advertised Gemini picker route; independent custom-endpoint composition remains a reproduction obligation.
- **Real known signature, parallel sibling, stream abort:** real-value cache and streaming history are relevant, but exact current-turn/first-only behavior still needs verification.
- **Restart/TTL/eviction:** loses the real value; no documented fallback other than leaving it missing.
- **Windows:** gateway artifacts and secrets guidance exist, but no exact failure trace exists.
- **Own halt/no send cap:** no automatic continuation result; no basis to evaluate successive recoveries.

## Candidate B — Keklick Copilot Custom Endpoints

**Evidence:** E-QAC-KEKLICK-LIVE and E-QAC-OAI-GEMINI-0_2_1; [Keklick README/Marketplace](../../../papers/q-alternative-continuation--keklick-custom-copilot.md); [credited upstream Gemini implementation](../../../papers/q-alternative-continuation--oai-compatible-gemini.md). **Evidence levels:** reviewed Keklick published interface; **lead** for credited implementation because exact Keklick parity is unchecked.

### Source claims and version boundary

- Keklick registers a `LanguageModelChatProvider` for GitHub Copilot Chat, with a native `gemini` API mode posting to `{baseUrl}/v1beta/models/{model}:streamGenerateContent?alt=sse`. Its README says real Gemini `thoughtSignature` values remain with chat history and replay to the same model.
- It requires VS Code **1.134.0+** and Copilot Chat. Install from Marketplace or VSIX, add a provider/model and key, then enable CustomCopilot under Manage Models. The `chatProvider` proposed API warning is described as non-blocking for model registration; optional `--enable-proposed-api` only silences it. This is not evidence that the package is suitable for a stable-API Marketplace transformation.
- The live README/Marketplace text did not expose the current extension version or a full implementation. The older third-party 1.0.28 listing is not treated as current. A pinned VSIX and manifest are required before an adoption decision.
- BYOK goes directly to the configured endpoint, with no third-party proxy. Telemetry defaults off; message-content logging is opt-in and default false; headers are masked denylist-by-default. Keys can rotate, so a signature test must pin provider/model/project and disable uncontrolled rotation.

### Real capture/replay evidence

The Keklick README does not state a sentinel/fallback, cache key, TTL, or never-seen-call result. Its credited `oai-compatible-copilot` implementation shows the narrower real-history mechanism:

- `GeminiToolCallMeta` holds name, optional real `thoughtSignature`, optional thought, and creation time.
- Streaming code accumulates `pendingThoughtSignature` and accepts camelCase/snake_case values on the part or nested call.
- Replay adds `fcPart.thoughtSignature` **only if** `meta?.thoughtSignature` is truthy. Function-response names come from current history or cached metadata; consecutive results are coalesced into one user turn.

That code is a lead, not a Keklick parity proof. In either the documented claim or the examined guard, a host-created call supplies no genuine value to replay. Preservation of real signatures is therefore not evidence for the exact host-created call.

### Separate `#delegate` continuation lifecycle

Keklick also supplies its own background agent system, not just a model provider:

1. `#delegate` starts a fresh-context subagent on the chat's selected provider/config.
2. While the root is active, reports are added to its next request or returned to a waiting `#waitAgents` call.
3. After the root has genuinely ended (last response called no tools), `customcopilot.subagent.autoResume` posts the report as a **new message to the chat session that started the agent**, after `autoResumeIdleMs`; it opens an unfocused session, retains the draft, and queues if busy. A user-stopped chat requires a manual Post report action.
4. Subagents default to no configured round limit but have loop detection and a **500-round safety cap**; this cap is agent-specific, not a consecutive `Continue` cap.

This is direct evidence for a new-user-turn recovery composition, but only for Keklick's own `#delegate` reports. The source does not claim that it observes built-in `task`/`runSubagent`, host background-shell notices, or arbitrary signature errors. It must not be cited as proof that the exact existing orchestrator recovers.

### Deduction and disposition

Keklick is architecturally closer than AIFlowBridge because it can appear in the Copilot model picker and uses native Gemini. Nevertheless, the required synthetic outcome for an unknown host call is unestablished, and a pinned implementation/version plus exact trace is absent. **Do not adopt the current package as an evidenced fix.** Its provider integration and real-history handling are reusable leads only after code parity review. Its `#delegate` auto-resume is a possible future orchestrator migration, not a drop-in repair and not the selected answer.

Reopen with a pinned VSIX demonstrating either (a) real replay plus the documented first-call sentinel on an unknown `read_agent`, or (b) a complete migration of both trigger producers to supported Keklick mechanisms, preserving the existing Agent session and reaching the orchestrator's own halt conditions on Windows.

### Costs, security, and unsupported cases

- **Costs:** extension installation/configuration, proposed-API compatibility risk, BYOK charges, provider/key management, fresh-context migration if `#delegate` is used, and possible 500-round subagent termination. No exact latency measurement was obtained.
- **Security:** local keys and direct endpoints are positives, but debug content can be opted into logs; remote key sources and key rotation complicate provider scope; chat reports can open/focus sessions and alter focus. No signature-specific log audit was available.
- **Unsupported/unproven:** unknown host call, built-in subagent and background shell triggers, exact session/mode retention, current package version, native first-only/parallel miss behavior, Windows, and continuation across repeated errors.

## Candidate C — `gemini-thought-signature-proxy` 2.0.0

**Evidence:** E-QAC-PROXY-2_0_0 and E-QAC-GOOGLE-THOUGHT-SIGNATURES; [proxy 2.0.0 primary texts](../../../papers/q-alternative-continuation--gemini-proxy-2.0.0.md). **Evidence level:** reviewed immutable npm package documentation; packaged source and exact runtime unchecked.

### Exact published mechanism

- The proxy sits between an OpenAI-protocol client and Google's OpenAI-compatible Gemini endpoint. Real values live at `tool_calls[].extra_content.google.thought_signature`.
- A side-channel parser inspects streamed SSE or non-streamed responses while forwarding response bytes verbatim. Pending values commit only on `data: [DONE]`; an aborted/error stream without `[DONE]` discards them. Hop-by-hop headers are recomputed, upstream compression is disabled for the parser, and upstream errors pass through.
- The in-memory LRU has **5,000 entries / one-hour TTL**, keyed by **tool-call ID only**, with background sweep. It has three states:
  - **string:** inject the real cached signature;
  - **null:** a known unsigned parallel sibling, forwarded bare;
  - **miss:** never seen after restart/eviction/handoff, inject literal `skip_thought_signature_validator`, but only for an eligible model.
- `PATCHED_MODELS` restricts sentinel eligibility to exact IDs; unset defaults to any `/gemini/i` model. Real cache hits are injected independent of that filter.
- Start with `pnpm dlx` or `npx`; pin `@2.0.0` for reproducibility. Defaults are `127.0.0.1:3000`, upstream `https://generativelanguage.googleapis.com`. The VS Code example uses `customoai` and `http://localhost:3000/v1beta/openai/`; the proxy handles both the `/v1/chat/completions` and plain Chat Completions path shapes described in its README.
- The project says API keys and message contents are not logged, only routes/models/extraction counts are logged, and state is memory-only. The local process still handles prompts and forwards the key to Google. Loopback must not be exposed to a network.

### Participants and lifecycle

| Event | VS Code/Copilot | Proxy/cache | Google |
| --- | --- | --- | --- |
| Startup | Administrator configures an OpenAI-compatible Gemini model to the loopback URL and supplies its key through Chat: Manage Language Models. | Starts a local Express process, prints upstream/filter/cache settings, and offers `/healthz`. | No model call yet. |
| Normal model response | Receives unchanged bytes. | Taps IDs and real signatures; commits only at `[DONE]`; records known unsigned siblings as null. | Produces real signature on the first parallel call and sequential calls. |
| Known replay | Sends prior assistant history. | Uses supplied real value first, then matching cached value; known null remains unsigned. | Receives the original real value where available. |
| Unknown host replay | Injects a new unsigned `read_agent` into active history. | ID is a miss; for an eligible model, injects the sentinel rather than a real value. | Can skip validation; no reasoning is restored. |
| Abortion/restart/expiry/handoff | Continues an existing chat or another process. | Loses/does not share real state and uses the miss fallback where eligible. | Receives dummy rather than a genuine prior signature, with possible quality loss. |

### Why it is the closest existing package — and why that is not adoption proof

Unlike AIFlowBridge and the evidenced Keklick guard, this package explicitly defines a **never-seen** outcome. That is the necessary case for the host-created call. For an eligible OpenAI-compatible Gemini route, an unknown `read_agent` maps structurally to the sentinel fallback, without submitting `Continue`, changing chat focus, or imposing a send cap. This is a deduction from the documented state machine and Google's synthetic-call exception, not a live result.

Four blockers prevent unconditional adoption:

1. **Route/version:** the package intercepts OpenAI Chat Completions only. It cannot repair native `streamGenerateContent` traffic. Its `customoai` example must be checked against the owner's actual `customoai`/`customendpoint` and Agent Host versions. If the Agent Host executes on another machine, its loopback URL refers to that machine; the proxy must run beside the BYOK client, not merely on the Windows UI.
2. **Step shape:** the published table is per tool-call ID. It does not state a current-turn boundary or first-miss-only rule. If the host call is an unknown parallel sibling, the documented miss outcome may stamp a dummy where Google requires a bare sibling. Packaged code must be inspected and the exact `read_agent` step captured before use.
3. **Scope and fidelity:** bare ID keys omit conversation/model/project. Collisions can replay an incompatible signature. A one-hour TTL/restart/eviction discards real reasoning even though Google has no provider TTL; sentinel use can degrade quality and newer Gemini guides warn of `MALFORMED_FUNCTION_CALL`.
4. **Evidence:** no source demonstrates the exact idle/subagent/background `read_agent`, existing-session continuation, Windows execution, or repeated failures to the orchestrator's own halt conditions.

**Disposition:** keep 2.0.0 as the nearest **conditional adoption pilot**, not as the production decision. Adoption becomes reasonable only if the pinned package passes every reproduction obligation below on the owner's OpenAI-compatible route, including the unknown-sibling and real-signature controls. Otherwise adapt its three-state idea with the tighter PR 350256/Google step rules inside `paynless`.

### Installation, operational cost, and security decision inputs

- Pin the npm artifact rather than run an unversioned `npx` latest; keep a resident process and health check; configure the actual endpoint and exact `PATCHED_MODELS`; keep it loopback; run it in the same network namespace as the BYOK client.
- Expect local process/memory overhead and no separate proxy fee; Google token charges remain. The project's “zero added latency” claim was not measured.
- Review the npm supply chain and bundled `dist` before installation. Confirm logs contain no key, prompt, or signature material; treat signatures as opaque variable-length data and do not expose the listener.
- Native Gemini, remote-host mismatch, unsupported model filter, aborted stream, restart/expiry/eviction, ID collision, unknown parallel sibling, non-Gemini/Copilot-hosted traffic, and upstream rejection after fallback all require explicit no-adoption or fallback behavior.

## Directly relevant upstream evidence — VS Code PR 350256 and Agent Host records

**Evidence:** E-QAC-VSCODE-PR-350256, E-QAC-AGENTHOST-NOTIFICATIONS, and E-QAC-GOOGLE-THOUGHT-SIGNATURES; [open PR 350256](../../../papers/q-alternative-continuation--vscode-pr-350256.md); [Agent Host `read_agent` path](../../../papers/q-alternative-continuation--agent-host-read-agent.md); [Google contract](../../../papers/q-alternative-continuation--google-thought-signatures.md). **Evidence levels:** reviewed PR/interface and official contract; the PR diff and exact live failure remain unchecked.

### Why PR 350256 is the strongest mechanism evidence

The open PR explicitly covers both provider routes that matter here:

- **Native Gemini BYOK:** preserve real `thoughtSignature`; attach trailing thinking-part signatures in the same assistant message; when an entire model step has no stored signature, put the sentinel on **only the first** function-call part and leave parallel siblings unsigned; flush a trailing pending signature at stream completion only after an unsigned call; resolve function-response names from prior call IDs and coalesce response-only user contents.
- **OpenAI-compatible BYOK and Agent Host:** capture `tool_calls[].extra_content` in streamed and non-streamed responses; retain metadata-only thinking parts; round-trip `toolExtraContent` through Agent Host's reasoning metadata envelope; replay stored extra content on matching tool calls; inject `extra_content.google.thought_signature = 'skip_thought_signature_validator'` only on `tool_calls[0]` of an unsigned assistant step for Gemini targets. Copilot-hosted CAPI and non-Gemini endpoints are unchanged.
- Real model-issued values take precedence. Its stated subagent/compaction/resume cases address the same missing-real-signature class as the host-created call, without pretending a real signature exists.

The PR's manual instructions cover native Agent Host, parallel tools, subagents, model switching, and OpenAI-compatible Agent loops. Author-reported validation lists 75 tests in five Copilot files, 60 Agent Host tests, 18 browser tests, typechecks, and lint. Those are not receipts from this run, not a Windows trace, and not an exact `read_agent` trace. The PR remains **open** at capture; the displayed commit identifier is not a merge/release claim.

### Host-trigger evidence versus missing exact payload

Closed VS Code record 323380 says `agent_idle` resumes through a system-initiated turn and reports live validation of a background agent automatically calling `read_agent`. Record 318511 says `shell_completed`, `shell_detached_completed`, and `agent_completed` can start a system-initiated Agent Host turn while the session is idle without another SDK message. These corroborate the owner's two trigger topologies.

They still do not show the outbound provider JSON, its signature fields, the `read_agent` position, or a candidate's success. Open workbench PR 340194 is separate: it adds background `runSubagent`/`read_agent` and says completion updates avoid another parent request. It is open and not evidence that the owner's current host has that behavior or that the bug is already fixed.

### Google's contract constrains every candidate

- Replay the genuine signature byte-exact in its original part. Only the first function call in a parallel response carries one; sequential steps each carry one.
- Validation covers the current turn, beginning at the latest ordinary user message rather than function responses. The first function call of every current-turn step needs its real signature.
- Keep parallel calls together and their responses ordered; do not interleave calls/results.
- For function calls not generated by the API, official dummy values include `skip_thought_signature_validator` and `context_engineering_is_the_way_to_go`. This skips validation as a last resort; it does not restore reasoning and can reduce performance.
- Current Gemini 4 guidance is stricter about quality: duplicating a signature onto siblings can return 400, while replacing earlier real signatures with bypass values can degrade output and cause `MALFORMED_FUNCTION_CALL`.
- Genuine values have no platform TTL, have variable length, and are scoped to conversation, model, and project. A short local TTL may be a resource/quality choice, not a correctness assumption. Bare global tool-ID caches omit that scope.

**Disposition:** PR 350256 is the primary mechanism to adapt, not an installable alternative. Prefer an official released VS Code fix if and when the exact PR (or equivalent) ships and passes the same target reproduction; do not patch Microsoft sources in the owner's installation or claim the open PR is available.

## Evidence test matrix for the exact path

Evidence: E-QAC-AIFLOW-2_26, E-QAC-KEKLICK-LIVE, E-QAC-PROXY-2_0_0, E-QAC-VSCODE-PR-350256, E-QAC-GOOGLE-THOUGHT-SIGNATURES, and E-QAC-AGENTHOST-NOTIFICATIONS.

“Structural” means a source-defined mechanism covers the necessary wire case by deduction. It does **not** mean demonstrated on the owner's build.

| Case | AIFlowBridge 2.26.0 | Keklick live README/VSIX unpinned | Proxy 2.0.0 | Open PR 350256 |
| --- | --- | --- | --- | --- |
| Unknown host-created unsigned call | **Not met by documented cache:** no real entry or dummy outcome. | **Unproven:** real replay has no value for this call; no fallback documented. | **Structural only for eligible OpenAI-compatible traffic:** miss produces sentinel. | **Structural for both native/OpenAI routes:** unsigned step gets first-call sentinel. |
| `read_agent` first/only call in step | Not established. | Not established. | Likely miss→sentinel by the published table; exact source/runtime not traced. | Explicit first-call behavior; live trace absent. |
| `read_agent` unknown parallel sibling | No documented null/fallback semantics for this case. | No documented miss semantics. | **Risk:** published miss rule may stamp instead of leaving bare; packaged code must be checked. | Explicitly leaves later siblings unsigned. |
| Other calls in step have real signatures | Client value/cache wins; no whole-step decision documented. | Real values replayed where present. | Per-ID real/null/miss decisions; cross-scope collision risk. | Real values take precedence; sentinel only when entire step has zero stored signatures. |
| Idle subagent completion | No exact evidence. | `#delegate` auto-resume is a different producer; built-in case unproven. | Same wire-miss deduction, no trigger trace. | PR names subagents but not idle `read_agent`; host record 323380 supplies trigger only. |
| Background terminal completion | No exact evidence. | No evidence for built-in shell notices. | Same wire-miss deduction, no shell trace. | Host record 318511 supplies system-turn trigger; PR trace absent. |
| Existing chat/session and Agent mode | Advertised Gemini path uses Kilo/Continue, not existing Copilot; custom endpoint unproven. | Picker integration is plausible; before/after resource/mode unverified. | Transport does not submit chat or change focus; model config and existing session must be verified. | Intended for existing BYOK/Agent Host paths; open/unshipped and exact session trace absent. |
| Continues to own halt, repeated failures | No recovery evidence. | Subagent safety cap is separate; main recovery unproven. | No `Continue` send/cap, but long-run and repeated-trigger evidence absent. | No cap in wire rule; open PR, no long-run exact trace. |
| Windows | Explicit standalone x64 and secrets guidance; exact case untested. | VS Code extension is installable, exact case/version untested. | Node/npx is documented generally, but no Windows/service/remote topology result. | No Windows-specific validation captured. |
| Native Gemini | Yes, gateway translation. | Yes, native adapter. | **No:** OpenAI-compatible only. | Yes, native converter/provider. |
| OpenAI-compatible Gemini | Yes, gateway input. | Other API modes exist; Gemini signature claim is native-mode-specific. | Yes, sole supported route. | Yes, including Agent Host. |
| Real signature across restart/expiry | Miss after process restart/30-minute expiry; no dummy. | Persistence details unverified. | Miss after restart/one-hour/eviction→dummy, quality cost. | Round-trip metadata rather than global cache; exact restart/compaction cases named. |
| Security/privacy | Loopback guards and SecretStorage; local prompt summaries; Windows ACL caveat. | Direct BYOK and opt-in content logs; key rotation/source complexity. | Loopback and no content/key logs claimed; local secret custody and global ID cache need review. | Real values in reasoning metadata; length-only telemetry for extra content; diff not independently reviewed. |
| Current disposition | Reject exact adoption; secondary reuse only. | Do not adopt without pinned fallback/trace; alternate `#delegate` migration is separate. | Nearest conditional pilot; not production-adopted yet. | Best mechanism to adapt; not a package/released fix. |

### Decisive deductions from the matrix

1. **Real replay alone cannot solve the host-created call.** It answers “Gemini emitted a signed call and the client dropped metadata,” not “the host fabricated an unsigned call.”
2. **The proxy's miss state is necessary but not sufficient.** The exact step position determines whether the dummy is legal and useful; the current-turn/parallel controls cannot be waived.
3. **PR 350256 has the best branch semantics for this host**, including Agent Host and both transport shapes. Its open status and missing target trace prevent treating it as a shipped solution.
4. **Transport prevention avoids, rather than answers, chat-submission questions.** Session/mode still need before/after verification because the model/provider configuration changes, but no automatic `Continue` or send budget is introduced.
5. **No candidate currently merits production adoption.** The supported decision is adaptation with an optional proxy pilot, while retaining the hook/`Continue` fallback.

## Proposed composition to adapt within `paynless` — C-QAC-STEP-SCOPED-WIRE-BRIDGE

This is a **proposed composition**, not a claim that any candidate implements it whole. It combines the proxy's pass-through/tap and three-state idea (E-QAC-PROXY-2_0_0), PR 350256's whole-step fallback and Agent Host metadata lessons (E-QAC-VSCODE-PR-350256), AIFlowBridge's streaming/sibling lessons (E-QAC-AIFLOW-2_26), and Google's scope rules (E-QAC-GOOGLE-THOUGHT-SIGNATURES).

### Placement and compatibility boundary

Put the bridge at the **outbound BYOK provider boundary**, before the request leaves the client. Use a local OpenAI-compatible proxy when the owner's current provider can be pointed at it without changing chat/session semantics. If a native `paynless` Gemini provider is selected later, apply the same pure transformation to native `Content`/`Part` values. Do not place the repair in `errorOccurred`; that event observes a failure after the request has already been rejected.

A VS Code extension may manage the proxy's lifecycle/configuration using stable process/file APIs. Do not claim that a proposed `chatProvider` API is Marketplace-safe; Keklick's warning proves only its own asserted non-blocking behavior. The packaging/API choice belongs to Q-MARKETPLACE-TRANSFORMATION. If the owner's native Microsoft BYOK route cannot be redirected through `paynless`, this adaptation is not a drop-in and the hook fallback remains the only currently permitted local path.

### Exact wire algorithm

1. **Capture without changing the client response.** Tee streamed and non-streamed responses into a side parser while forwarding original bytes and backpressure. Accumulate call ID and signature across deltas, including a trailing signature after an unsigned function-call chunk. Commit only on a valid completed stream (`[DONE]` for Chat Completions or the native terminal contract); discard an aborted partial turn. Keep non-function-call signatures too, because prior-turn reasoning matters even where not validated.
2. **Represent real state per conversation/step, not a global bare ID.** Key by stable conversation/session identity, model family/tier, project, and call ID; retain the model-step identity and whether the value was a first signed call or known unsigned parallel sibling. Store opaque variable-length values byte-exact. Do not use a global ID that can replay another chat's signature. Resource bounds may evict, but eviction means miss→last-resort fallback, not “expired by provider.”
3. **Classify each outgoing assistant model step.** Determine the active-turn boundary at the latest ordinary user message, not a function-response batch. For every step, record supplied real signatures, matching cache hits, known unsigned siblings, and true misses. Preserve every client-supplied `extra_content`/native signature before consulting the cache.
4. **Replay real values first.** Fill a missing real value only from the same conversation/model/project/call ID. Keep known unsigned parallel siblings bare. Do not change stored chat history; mutate only the outbound wire copy. Preserve function-call/result ordering and resolve `functionResponse.name` from prior call IDs; coalesce parallel responses as required.
5. **Apply the dummy only at whole-step level.** If the entire current-turn step has no genuine signature, inject literal `skip_thought_signature_validator` on **only its first** function-call part. Leave all later parallel siblings unsigned. For OpenAI use `extra_content.google.thought_signature`; for native Gemini put `thoughtSignature` as a sibling of `functionCall` on the `Part`, not nested inside it. Do not stamp previous turns, non-Gemini endpoints, or Copilot-hosted CAPI.
6. **Fail closed on ambiguity.** If session/step identity, first-call position, model/provider, or signature encoding is unknown, do not invent a real signature or broadcast a dummy. Record the exact diagnostic and use the fallback chain. If Google still rejects after the sentinel, stop repeating the same request and let the existing recovery machinery classify the failed turn; do not create another retry loop.
7. **Observe quality, not just status.** Count real hits, known-null siblings, misses, sentinel injections by step, upstream 400s, `MALFORMED_FUNCTION_CALL`, repeated/degenerate responses, latency, and cache size. Log only metadata/counts, never key/prompt/signature contents. A successful 200 is not proof that reasoning quality is acceptable.

### Participants and custody

| Participant | Holds/does at each lifecycle event |
| --- | --- |
| Existing Copilot chat | Keeps the existing conversation and Agent mode. It supplies the request history; no automatic user message is generated by the prevention bridge. |
| Host notification/runtime | Produces idle subagent/shell follow-up work and may inject `read_agent`. The bridge treats it as untrusted wire input, not as a signed model response. |
| `paynless` bridge | Owns the outbound copy, active-turn/step classification, transformation, and ambiguity diagnostics. It never edits stored chat history or invokes a tool itself. |
| Signature store | Holds real values and known-null markers with conversation/model/project/step scope. It never authorizes cross-scope replay. Durable storage is optional for correctness because a miss has a fallback, but it is needed for best reasoning across restart. |
| Google Gemini | Returns real values on model-produced responses and validates current-turn calls. A dummy skips validation only; it does not restore thought state. |
| Local administrator | Pins package/model/provider, configures loopback and keys, chooses proxy versus native placement, and verifies the actual Windows/Agent Host topology. |
| Hook/`Continue` fallback | Remains armed for unsupported placement, rejected fallback, process failure, ambiguous step shape, or degraded output. Its failure classification, no-running-send, session mapping, durable dedup, and receipt obligations are unchanged. |
| Continued orchestrator | Retains all task-specific halt conditions. Neither bridge nor fallback imposes a consecutive continuation cap. |

### Assumptions, costs, and security

- A redirectable OpenAI-compatible BYOK route or a deliberately implemented native provider exists; the existing chat can select it without an unacceptable model/session migration.
- The transform can identify current turn and step shapes correctly and can distinguish genuine null siblings from never-seen calls.
- Extra cost is local memory/CPU, response parsing, optional durable storage, proxy lifecycle, and operator configuration. Google token charges continue. No extra model request or automatic `Continue` is required on the preventive path.
- Secrets and full prompts cross the local bridge; use loopback, no network exposure, no content logs, pinned dependencies, and least-privilege storage. Real signatures are sensitive conversation context: scope them, never send them to another provider/model/project, and do not persist them merely for convenience.
- In remote Agent Host, run the proxy beside the actual BYOK client. A listener on the Windows UI's localhost does not intercept a remote host's calls.

### Unsupported until separately proven

Native Microsoft BYOK interception without a redirectable endpoint; current-turn boundary after compaction; unknown sibling placement; ID reuse across sessions; model/project switching; aborted streams; restarted/restored sessions with rewritten IDs; proxy crash during a request; upstream rejection of dummy; Vertex/OpenRouter routes that do not honor the sentinel; and any case where the provider strips or rewrites the signature after this bridge.

## Remaining reproduction obligations — required before adoption or “resolved” claim

No live exact-failure trace is available in the captured evidence. The following are obligations, not optional nice-to-have tests and not a license to infer the missing step shape.

### A. Pin environment and establish the negative control

1. Record VS Code version/full commit; Copilot Chat or built-in extension version/commit; Copilot SDK/runtime and Agent Host versions; Windows build; local versus remote Agent Host; selected Gemini ID; native Gemini versus `customoai`/`customendpoint`/third-party provider; actual endpoint URL; candidate package/VSIX/npm version and artifact hash; and all relevant settings.
2. Record existing chat resource, runtime session ID/generation, Agent mode, model/provider/config ID, and project. Pin key/model/project for the test; disable unnoticed key rotation and model routing.
3. With the candidate disabled, reproduce the exact error containing `thought_signature` and `default_api:read_agent`. Capture the failing outbound request after redaction, retaining turn/step structure, tool names, call IDs, signature-presence booleans, and payload timestamps. A generic second-turn `read_file` failure is not a substitute.
4. Verify the baseline manual `Continue` starts a new user turn in that same chat. This distinguishes the preventive wire case from the already known new-turn workaround.

### B. Capture both host triggers end to end

Repeat independently:

- **Idle/subagent:** start a built-in background subagent, let the root become idle, and capture `agent_idle`/system notification, synthesized turn, host-created `read_agent`, candidate transformation, upstream response, and subsequent root work.
- **Background shell:** finish a background terminal between polls and capture `shell_completed` or `shell_detached_completed`, synthesized follow-up, outbound `read_agent`, transformation, upstream response, and subsequent root work.

For each, log runtime `events.jsonl`, Agent Host logs, relevant hooks, and a wire tap immediately before Google. Record wall and monotonic time, chat resource, runtime session, turn/step/call IDs, current-turn boundary, first-call position, all signature-presence flags, cache decision, and injected field. Redact message arguments and secrets, not the structural evidence.

### C. Required wire cases and expected results

| Case | Required proof |
| --- | --- |
| Host-created single/first `read_agent` | Baseline fails; candidate emits the dummy on that first part for an eligible Gemini target; upstream accepts; root resumes without an injected user message. |
| Host-created unknown parallel sibling | Candidate leaves the sibling bare and does not apply a per-miss dummy blindly. If package behavior differs, adoption fails this case. |
| Step with some real signatures | Real values remain byte-exact; no dummy is added merely because the host added an unsigned call. |
| Normal sequential calls | Every genuine signature survives in its original part and response names/order remain valid. |
| Parallel model-produced calls | First real signature is preserved; all known siblings remain bare; all calls precede all ordered responses. |
| Prior-turn history | No blanket dummy replacement of genuine old signatures; no avoidable reasoning loss. |
| Stream trailing signature | A signature arriving after an unsigned call chunk is captured and replayed; plain text does not acquire a synthetic thinking part. |
| Aborted stream | No partial signature commits; later replay takes the explicit miss path and is logged as such. |
| Restart/TTL/eviction/handoff | No cross-conversation replay; a miss takes only the permitted first-call dummy path or the fallback chain. |
| Model/project/provider switch | No incompatible signature crosses scope; CAPI and non-Gemini requests remain unchanged. |
| Compaction/resume/rewritten IDs | The bridge either correlates safely or declares ambiguity and invokes no fabricated real signature. |
| Upstream still rejects | No endless retry of the same invalid request; preserve the error for the existing fallback. |

### D. Continuation and lifecycle acceptance

1. On Windows, start the candidate using its documented production path and prove health before the trigger. For a proxy, run it in the same network namespace as the actual BYOK client; test the remote topology separately rather than exposing loopback.
2. After each trigger, verify no `Continue`/new user prompt was injected on the preventive path, chat resource and Agent mode are unchanged, and the same runtime conversation resumes. Record any provider/model switch explicitly rather than calling it transparent.
3. Let the agent proceed through several tool calls and its own terminal halt condition. Repeat both failures successively and concurrently where safe; no consecutive recovery cap is permitted. A single 200 or one subsequent tool call is not completion.
4. Exercise proxy/extension restart and VS Code reload before a later trigger. Check restored history, session identity, and reasoning behavior. Verify no duplicate user message or independent retry storm appears.
5. Keep a fallback drill: disable or crash the bridge and show that the existing hook signal is captured, while the notebook's open classification/destination/no-send obligations still gate any automatic `Continue`.

### E. Security, quality, and cost acceptance

- Inspect the exact packaged source/VSIX and dependency lock before installation. Pin artifacts; do not rely on unversioned `npx` or moving `main`/`master`.
- Verify API keys, prompt contents, and real/dummy signatures are absent from logs and telemetry; confirm loopback binding and no unintended network exposure. Inspect cache isolation across two chats and two projects.
- Compare real-replay versus dummy-only runs for repeated text, empty answers, `MALFORMED_FUNCTION_CALL`, incorrect tool arguments, and task completion. Google's sentinel warning makes output quality an acceptance dimension, not merely HTTP status.
- Measure added latency, RSS/cache growth, and upstream request count/token charges. Check that the bridge adds no model request and that cache eviction does not silently turn every call into a dummy.

### Conditional proxy pilot rule

Only after A–E pass for `gemini-thought-signature-proxy@2.0.0` may the owner adopt that package unchanged for the tested OpenAI-compatible configuration. If any native-route, unknown-sibling, scope, Windows/remote, or continuation requirement fails, do not patch around it operationally: use C-QAC-STEP-SCOPED-WIRE-BRIDGE or the hook fallback. Passing one generic Agent-mode tool loop is insufficient.

# Answer

**Decision: ADAPT, not production adoption on the current evidence.** No examined package establishes resolution of the exact host-injected unsigned `read_agent` for both idle/subagent and background-shell triggers in the existing Agent-mode session on Windows.

Adapt **C-QAC-STEP-SCOPED-WIRE-BRIDGE** at `paynless`'s outbound BYOK boundary: passively capture real signatures, preserve them with conversation/model/project scope, distinguish known unsigned parallel siblings, and—only when an entire current-turn assistant step has no real signature—inject `skip_thought_signature_validator` on that step's first function call, leaving siblings bare. Use the native sibling `thoughtSignature` shape or OpenAI `extra_content.google.thought_signature` as appropriate. PR 350256 is the closest branch-semantic model; proxy 2.0.0 supplies the necessary never-seen state and streaming tap; Google's official contract sets the boundary.

Do **not** adopt AIFlowBridge 2.26.0 for this path: its documented cache cannot sign a never-seen host call, and its Gemini route is gateway-only for Copilot. Do **not** adopt Keklick as proven: its real-history replay has no evidenced unknown-call fallback or pinned current implementation, while its `#delegate` auto-resume covers a different agent producer. Keep `gemini-thought-signature-proxy@2.0.0` only as a **conditional adoption pilot** for an OpenAI-compatible BYOK route, after its packaged code and every obligation above pass. PR 350256 is open, not a shipped fix; prefer an official release containing equivalent behavior if it later passes the same target trace.

The hook/`Continue` method remains the required fallback for unsupported placement, bridge rejection/crash, ambiguous step shape, or unacceptable output. Preventing the request avoids chat submission and send caps; it does not discharge any open failure-classification, destination, recovery, deduplication, or receipt obligation when the fallback is used.

## Proposed settled entries

### S-QAC-REAL-REPLAY-INSUFFICIENT

Real-signature capture/cache/replay alone cannot resolve a host-fabricated `read_agent` that Gemini never emitted. The exact path needs either a new ordinary user turn or an explicitly validated synthetic-call outcome. Generic `thought_signature` support is not proof (E-QAC-AIFLOW-2_26; E-QAC-KEKLICK-LIVE; E-QAC-OAI-GEMINI-0_2_1; E-QAC-PROXY-2_0_0; E-QAC-GOOGLE-THOUGHT-SIGNATURES). Reopen only with a versioned source showing that the host call carries a genuine previously issued signature.

### S-QAC-SENTINEL-STEP-SCOPE

For the exact synthetic-call fallback, real values take precedence; apply `skip_thought_signature_validator` only when the whole current-turn assistant step lacks a real signature, only to its first function-call part, and leave parallel siblings unsigned. Do not broadcast it across previous turns or siblings. The dummy skips validation, not reasoning restoration, and can degrade output (E-QAC-GOOGLE-THOUGHT-SIGNATURES; E-QAC-VSCODE-PR-350256). Reopen for a versioned provider contract explicitly changing those rules.

### S-QAC-CACHE-SCOPE

A bare process-global tool-call-ID cache is insufficient for best-effort real replay. Scope genuine values by conversation, model/tier, project, and call/step identity; retain variable-length values byte-exact; treat restart/TTL/eviction as a miss rather than provider expiry. A miss may use the narrow dummy path but must never replay an incompatible real signature (E-QAC-GOOGLE-THOUGHT-SIGNATURES; E-QAC-AIFLOW-2_26; E-QAC-PROXY-2_0_0).

### S-QAC-TRANSPORT-NOT-CHAT-SUBMISSION

A successful preventive transport bridge continues the existing model turn without injecting `Continue`, so R-SEND-LIMITS's consecutive-send cap and automatic-chat deduplication do not arise on that path. Existing chat resource, runtime session, and Agent mode still require before/after evidence. The fallback retains every existing obligation (E-QAC-PROXY-2_0_0; E-QAC-VSCODE-PR-350256; E-QAC-AGENTHOST-NOTIFICATIONS).

### S-QAC-NO-ADOPT-NOW

No candidate currently satisfies R-ALTERNATIVE-ADAPTATION as a production adoption. AIFlowBridge lacks the never-seen outcome and direct Gemini Copilot route; Keklick lacks a proven unknown-call fallback and versioned implementation; proxy 2.0.0 has the necessary miss state but only for OpenAI-compatible traffic and has unresolved first-sibling/scope/version/Windows questions; PR 350256 is open and lacks the exact trace (E-QAC-AIFLOW-2_26; E-QAC-KEKLICK-LIVE; E-QAC-PROXY-2_0_0; E-QAC-VSCODE-PR-350256; E-QAC-AGENTHOST-NOTIFICATIONS). Reopen per candidate when its pinned artifact passes the complete reproduction matrix.

### S-QAC-ADAPT-PR-MECHANISM

The best supported adaptation is PR 350256's whole-step, first-call fallback combined with proxy-style passive stream capture and Google's conversation/model/project scoping. This is a proposed `paynless` composition, not a claim that the open PR or proxy already supplies the whole composition (E-QAC-VSCODE-PR-350256; E-QAC-PROXY-2_0_0; E-QAC-GOOGLE-THOUGHT-SIGNATURES).

## Proposed candidate entries

### C-QAC-STEP-SCOPED-WIRE-BRIDGE — selected adaptation

- **Exact sources/versions:** proxy **2.0.0** (E-QAC-PROXY-2_0_0); open `microsoft/vscode` PR **350256**, updated 2026-12-01 (E-QAC-VSCODE-PR-350256); live Google thought-signature contract plus archived 2026-01-13 FAQ (E-QAC-GOOGLE-THOUGHT-SIGNATURES); AIFlowBridge **2.26.0** streaming lessons (E-QAC-AIFLOW-2_26); credited Gemini converter code at `952846811ad390d411b167d904dbf7dedc514247` and identified moving-main passages (E-QAC-OAI-GEMINI-0_2_1).
- **Mechanism:** an outbound OpenAI/native BYOK transform that tees responses, captures real values only on completed streams, stores them with conversation/model/project/step scope, replays real values before cache misses, keeps known parallel siblings bare, and applies the dummy only to the first call of a wholly unsigned current-turn step. It edits only the wire copy, preserves chat history, resolves function-response names/order, and fails closed to the existing fallback on ambiguity or rejection. Full algorithm and custody are in [Proposed composition](#proposed-composition-to-adapt-within-paynless--c-qac-step-scoped-wire-bridge).
- **Assumptions:** a redirectable OpenAI-compatible route or deliberately implemented native provider exists; current-turn and step identity are recoverable; null sibling and unknown call remain distinguishable; existing chat can select the route without unacceptable session migration; proxy and BYOK client share a network namespace; upstream accepts the dummy.
- **Participants/lifecycle:** existing chat supplies history; host may inject `read_agent`; bridge classifies and transforms; scoped store holds genuine state; Google validates; administrator pins provider/artifact/topology; fallback handles failure; orchestrator alone controls its halt. No automatic user prompt or consecutive send count is introduced.
- **Costs/security:** local parser/process and optional durable store, configuration/lifecycle burden, Google token charges, sentinel-related quality risk, local prompt/key custody, and observability without content logging. Loopback only; no cross-scope replay; pinned dependencies; no secret/signature logs.
- **Cases examined:** first and sibling host calls; real and parallel signatures; both triggers; existing Agent session; Windows/local versus remote host; stream trailing/abort; restart/TTL/eviction/handoff; model/project switch; compaction/resume; upstream rejection; output degradation. These are obligations, not completed live results.
- **Disposition:** adapt this mechanism; do not represent it as already implemented or proven. Reproduction matrix A–E is the completion gate.

### C-QAC-PROXY-CONDITIONAL-PILOT — optional adoption experiment

- **Source/version:** immutable npm `gemini-thought-signature-proxy@2.0.0`, published 2026-09-25 (E-QAC-PROXY-2_0_0).
- **Mechanism:** run the published loopback proxy unchanged and pinned, configure exact eligible Gemini IDs and the OpenAI-compatible Copilot endpoint, and let its real/null/miss state machine process all traffic. No `Continue` injection is used.
- **Assumptions and participants:** the owner actually uses a compatible OpenAI Chat Completions BYOK route; the proxy runs beside the BYOK client; packaged code honors necessary first-sibling behavior; the existing Agent session survives endpoint configuration. VS Code holds chat/session/key configuration; proxy holds only the in-memory ID cache; Google receives the forwarded key/request; hook fallback remains available.
- **Costs/security:** resident Node process, up to 5,000 cached entries and one-hour TTL, supply-chain review, local prompt/key handling, potential global-ID collision, and dummy quality loss. No third-party proxy fee is documented; Google charges remain.
- **Cases examined:** only the older generic OpenAI-compatible Agent-mode failure is documented publicly. Idle/subagent, background shell, exact `read_agent` position, unknown sibling, native route, Windows, current customendpoint version, and repeated continuation remain unproven.
- **Disposition:** **candidate pilot only, not adopted now.** Unchanged adoption is permissible only after the full A–E matrix passes. Any failure returns to C-QAC-STEP-SCOPED-WIRE-BRIDGE or the hook fallback.

### C-QAC-UPSTREAM-PR-TRACK — preferred future simplification

- **Source/version:** open `microsoft/vscode` PR **350256**, updated 2026-12-01, identifier displayed as `f4b074495fe848aab67cfc96d0466043b97ed330`; not merged/shipped on captured evidence (E-QAC-VSCODE-PR-350256).
- **Mechanism:** use a future official VS Code build containing equivalent native/OpenAI signature replay and first-call fallback rather than maintaining a local transform.
- **Assumptions/participants/cost:** Microsoft merges and releases the behavior; the owner can upgrade; exact `read_agent` triggers work on that release. VS Code/Agent Host owns conversion and metadata; Google validates; no `paynless` proxy is needed. Upgrade compatibility and validation remain costs; no installation of an open PR patch is proposed.
- **Cases examined:** PR names subagents/compaction/resume, parallel calls, native and OpenAI BYOK, and author-reported tests. It does not provide exact idle/background `read_agent`, Windows, or owner-session evidence.
- **Disposition:** track and retest before preferring over a local bridge. Do not claim it is currently available.

### C-QAC-KEKLICK-DELEGATE-MIGRATION — deferred alternate architecture, not current answer

- **Source/version:** live Keklick README/Marketplace requiring VS Code 1.134+, package version unpinned (E-QAC-KEKLICK-LIVE).
- **Mechanism:** replace built-in dispatch with `#delegate`, then use its ended-turn report posting to the originating chat as a new user message. This could avoid the built-in host wake-up rather than sign its call.
- **Assumptions/participants/cost:** a deliberate orchestrator rewrite, Keklick-managed agents/terminals, fresh contexts, chat focus changes, 500-round subagent safety cap, and validation that both background terminal and subagent producers are covered. Keklick holds agent registry/report queue; originating chat receives the report; root retains its own halt logic.
- **Cases examined:** README covers `#delegate` wait/active/ended report paths, unfocused session opening, draft retention, busy queueing, and stopped-chat manual gate. It does not cover built-in `task`/`runSubagent`, built-in shell notices, arbitrary signature failure, or existing orchestrator migration.
- **Disposition:** defer. It is not a drop-in alternative or evidence for the exact failure and is not selected for `paynless` at this step.

## Proposed exclusion entries

### X-QAC-AIFLOW-ADOPT-FOR-READ_AGENT

- **Failed instance:** AIFlowBridge **2.26.0**, with or without `injectThoughtSignature`, as a drop-in resolution for the host-created `read_agent` in the existing Copilot Agent chat.
- **Requirement failed:** R-ALTERNATIVE-ADAPTATION/R-CHAT-SUBMISSION. Its documented cache only replays a previously observed real value and provides no never-seen fallback; Gemini is gateway-only and routed through Kilo/Continue rather than the existing Copilot picker (E-QAC-AIFLOW-2_26).
- **Reopen only if:** a named release adds a supported Copilot integration plus a synthetic first-call fallback, and the exact triggers pass in the existing Agent session on Windows. This excludes that instance, not all AIFlowBridge versions or mechanism reuse.

### X-QAC-KEKLICK-GENERIC-REPLAY-AS-PROOF

- **Failed instance:** treating Keklick's generic “thought signatures preserved/replayed” README claim, or the credited converter's truthy real-signature guard, as proof for host-created `read_agent`.
- **Requirement failed:** R-ALTERNATIVE-ADAPTATION. No real signature exists for the host call; no dummy/fallback or pinned current implementation is evidenced (E-QAC-KEKLICK-LIVE; E-QAC-OAI-GEMINI-0_2_1).
- **Reopen only if:** a pinned VSIX exposes a versioned fallback and passes both exact triggers, including unknown parallel sibling and session/mode checks.

### X-QAC-KEKLICK-AUTORESUME-AS-BUILTIN-RECOVERY

- **Failed instance:** using `customcopilot.subagent.autoResume` as evidence that built-in `task`/`runSubagent`, background shell notices, or arbitrary `thought_signature` failures automatically recover.
- **Requirement failed:** R-ALTERNATIVE-ADAPTATION's exact-path condition. The source covers only reports from Keklick's own `#delegate` agents after a genuine no-tool turn end (E-QAC-KEKLICK-LIVE).
- **Reopen only if:** primary implementation evidence covers the built-in producers and error path, or a complete `#delegate` migration passes all trigger/session/halt obligations.

### X-QAC-PROXY-UNCONDITIONAL-ADOPTION

- **Failed instance:** adopting `gemini-thought-signature-proxy@2.0.0` unchanged as a universal fix for the owner's unknown native/OpenAI route and all `read_agent` shapes.
- **Requirement failed:** R-ALTERNATIVE-ADAPTATION and Windows/session cases. It is OpenAI-compatible-only; the published per-ID miss rule does not establish current-turn/first-sibling scope; global ID state lacks conversation/model/project scope; no exact trace exists (E-QAC-PROXY-2_0_0; E-QAC-GOOGLE-THOUGHT-SIGNATURES).
- **Reopen only if:** the pinned artifact and route are identified and the full A–E reproduction matrix passes. The narrower conditional pilot remains a candidate.

### X-QAC-PR350256-AS-SHIPPED-FIX

- **Failed instance:** claiming open `microsoft/vscode` PR **350256** is already merged, released, installed, or proven against the exact failure.
- **Requirement failed:** evidence requirement for adoption. Captured state is open; validations are author-reported and do not include the exact `read_agent`/Windows trace (E-QAC-VSCODE-PR-350256).
- **Reopen only if:** an official release contains the equivalent implementation and that release passes the target reproduction.

### X-QAC-GENERIC-TOOL-TRACE-AS-EXACT-TRACE

- **Failed instance:** substituting a generic second-turn `read_file`/Agent-mode signature report, subagent/compaction case, or host notification record for the exact unsigned `read_agent` trace.
- **Requirement failed:** R-ALTERNATIVE-ADAPTATION's explicit exact-host-path condition. Those sources establish related mechanisms but not the host call's actual step position, signature state, transformation, or continuation (E-QAC-AGENTHOST-NOTIFICATIONS; E-QAC-VSCODE-PR-350256; E-QAC-PROXY-2_0_0).
- **Reopen only if:** a versioned capture contains the host-created `read_agent`, both trigger controls, candidate wire output, and continuation to the agent's own halt on Windows.

## Proposed evidence entries

### E-QAC-AIFLOW-2_26

- **Primary source and capture:** `LaurentOngaro/AIFlowBridge` **2.26.0**, data snapshot 2026-10-24; project README, `docs/architecture.md`, `docs/providers.md`, `docs/kilo-code.md`, `docs/gateway.md`, `docs/standalone.md`, `docs/cost.md`, `SECURITY.md`, and release workflow; [capture](../../../papers/q-alternative-continuation--aiflowbridge.md).
- **Level:** **reviewed** documentation/interface; not TypeScript or runtime.
- **Passages/use:** Gemini gateway-only picker table; `extra_signature` pass-through; 500-entry/30-minute cache and client precedence; default missing-stays-missing; installation/Windows artifacts and Task Scheduler; BYOK cost posture; SecretStorage, loopback guards, telemetry persistence, and Windows ACL limitation. Supports rejection of adoption for the exact never-seen host call and secondary streaming/cache reuse only.

### E-QAC-KEKLICK-LIVE

- **Primary source and capture:** `keklick1337/custom-copilot` live `master` and Marketplace listing, VS Code 1.134+; package version not exposed/pinned; [capture](../../../papers/q-alternative-continuation--keklick-custom-copilot.md).
- **Level:** **reviewed** published README/interface; bundled implementation and exact runtime unchecked.
- **Passages/use:** Language Model Chat Provider and native Gemini mode; real-history replay claim; install/proposed-API note; BYOK/privacy/key configuration; `#delegate` background lifecycle and auto-resume; 500-round agent safety cap. Supports architectural plausibility but not an unknown-call fix; distinguishes its new-message report mechanism from built-in failure recovery.

### E-QAC-OAI-GEMINI-0_2_1

- **Primary source and capture:** `JohnnyZ93/oai-compatible-copilot` 0.2.1 changelog; `ccppww0001/oai-compatible-copilot@952846811ad390d411b167d904dbf7dedc514247`; identified `ccppww0001` and `mangjuned` moving-main `geminiApi.ts` passages; [capture](../../../papers/q-alternative-continuation--oai-compatible-gemini.md).
- **Level:** **reviewed** code/changelog for the named upstream/forks; **lead** for Keklick parity, which remains unproven.
- **Passages/use:** `GeminiToolCallMeta`; streamed pending signature capture; conditional `if (meta?.thoughtSignature)` replay; function-response name resolution and result coalescing. Demonstrates real-history mechanics and why they cannot sign an unknown host call. Does not prove Keklick's current code.

### E-QAC-PROXY-2_0_0

- **Primary source and capture:** npm `gemini-thought-signature-proxy` **2.0.0**, published 2026-09-25; matching repository README and `microsoft/vscode` issue 296713; [capture](../../../papers/q-alternative-continuation--gemini-proxy-2.0.0.md).
- **Level:** **reviewed** immutable package documentation; packaged `dist` and exact runtime unchecked.
- **Passages/use:** real/null/miss table; `extra_content.google.thought_signature`; byte-verbatim stream tap and `[DONE]` commit; 5,000-entry/one-hour ID-only LRU; model filter; loopback/configuration/install; privacy claims; older Copilot Chat 0.38.2026022002 OpenAI-compatible BYOK report. Supports the necessary never-seen fallback and conditional pilot, not universal adoption or exact-path proof.

### E-QAC-GOOGLE-THOUGHT-SIGNATURES

- **Primary source and capture:** live Google Cloud “Thought signatures” and Gemini 4 Hydrogen/Neon guides; archived official Google AI page dated 2026-01-13; [capture](../../../papers/q-alternative-continuation--google-thought-signatures.md).
- **Level:** **reviewed** official API contract.
- **Passages/use:** current-turn boundary; first function call per step; sequential versus parallel signatures; ordered responses; dummy values including `skip_thought_signature_validator`; last-resort/performance warning; no provider TTL; variable length and conversation/model/project scope; Gemini 4 malformed-call/duplicate-sibling cautions. Constrains every proposed replay/fallback mechanism.

### E-QAC-VSCODE-PR-350256

- **Primary source and capture:** `microsoft/vscode` PR **350256**, open at capture, created 2026-11-24, updated 2026-12-01, displayed identifier `f4b074495fe848aab67cfc96d0466043b97ed330`; [capture](../../../papers/q-alternative-continuation--vscode-pr-350256.md).
- **Level:** **reviewed** PR problem/change/reviewer/test passages; full diff and live target unchecked; author validation is not independently reproduced.
- **Passages/use:** native real-signature preservation, whole-step first-call sentinel and sibling exclusion; trailing stream flush; function-response mapping/coalescing; OpenAI `extra_content` capture/replay through Agent Host reasoning metadata; CAPI/non-Gemini exclusions; manual test matrix and author-reported tests. Strongest adaptation evidence, not a released package or exact `read_agent` result.

### E-QAC-AGENTHOST-NOTIFICATIONS

- **Primary source and capture:** closed `microsoft/vscode` records **323380** and **318511**; open PR **340194**; current-main `copilotAgentSession.ts` passage; [capture](../../../papers/q-alternative-continuation--agent-host-read-agent.md).
- **Level:** **reviewed** host lifecycle records/source excerpt; exact owner payload unchecked.
- **Passages/use:** `agent_idle` system-initiated resume with live `read_agent` validation; shell/background completion starting an idle Agent Host turn without another SDK message; current turn-reset boundary; open workbench background-runSubagent design. Corroborates the two triggers while leaving their signature/wire shape and candidate result unproven.

## Final evidence and search limitation

Direct full-page and API retrieval were denied, so the captures contain scoped primary passages rather than whole repositories or whole pages. No candidate's packaged implementation was executed, no test was run, and no exact live failure was available. The answer therefore makes an adapt-versus-adopt decision from documented mechanism coverage and explicitly assigns the remaining reproduction obligations; it does not guess that the exact host call is first in its step or that a generic signature claim succeeded.

Model signature: Devin research-question subagent (exact model identifier not exposed in this environment).
