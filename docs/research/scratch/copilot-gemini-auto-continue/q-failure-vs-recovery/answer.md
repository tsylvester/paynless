# Q-FAILURE-VS-RECOVERY — working record

## Selection and completion criterion

Area: `copilot-gemini-auto-continue`, Step 5 — Failed-turn classification.

Question: which Copilot hook first observes a successful recovered call, what hook-free interval can precede the next tool call, and what error-burst-end and quiet-period rule distinguishes a failed turn from recovery without sending `Continue` into a running turn?

Required inputs:

- R-ERROR-SIGNAL appends `{ sessionId, timestamp }` only when `errorContext` is `model_call` and `error.message` contains `thought_signature` (`docs/research/copilot-gemini-auto-continue-requirements.md`, lines 19–20).
- R-ACTIVITY-SIGNAL records last activity from `preToolUse`/`postToolUse` or `userPromptSubmitted` (line 20).
- R-FAILED-TURN requires an ended error burst and no subsequent session activity for a quiet period longer than the retry window, without sending during recovery or a running turn (line 21).
- The approximately 17-second observation is an investigation input, not a threshold (requirements line 21; notebook line 86; critical path line 13).

The notebook and critical path contain no settled or excluded entries to reopen. This run did not change their premises and did not edit them.

## Bottom line

**No documented Copilot hook reports a successful model call as such.** If a recovered response requests a tool, `preToolUse` is the first documented hook after that response and before the tool executes. If recovery instead ends with a final answer, `agentStop` can observe the finished turn, but that is not a model-success observation and is outside R-ACTIVITY-SIGNAL's admitted activity families. If the response continues through another model call, there need be no hook between those model calls.

Consequently, the interval from a recovered response to the next tool hook exists whenever that response requests a tool, and no upper bound for it is established by the examined sources. More importantly, R-ERROR-SIGNAL plus R-ACTIVITY-SIGNAL cannot distinguish every failed turn from every recovered turn: a retry that succeeds with a final answer and no later user prompt or tool produces the same admitted signals as a retry burst that fails and goes quiet.

A fixed gap can define a **provisional** timer, but cannot by itself prove that the error burst or turn ended. The safe current send decision is therefore **no send from the quiet timer alone**. A conforming positive classification needs independent terminal-failure evidence from Step 6 (or another versioned runtime guarantee), a measured burst-gap bound, and treatment of recovered final-answer activity. No numeric G or Q is justified by the evidence collected, and no safe duration is invented here.

## Source-acquisition record and limits

Primary sources were searched and their relevant passages captured under `docs/research/papers/`, with filenames unique to this question. Direct `webfetch` and browser-page access were denied by the background tool-permission environment, so the captures explicitly identify themselves as relevant passage captures rather than whole-page mirrors. No source claim rests on model recall.

Evidence kinds kept separate below:

- **Source claims** are statements in the official documentation, exact source snapshots, or versioned issue/PR reports.
- **Deductions** follow from those claims and the requirement-defined signal sets.
- **Proposed compositions** are mechanisms to integrate only with their assumptions and limits attached; none is presented as a proven safe implementation.

No public, timestamped VS Code trace was found that contains all of the following together: the `thought_signature`/`read_agent` failure, `errorOccurred` for each failed attempt, a successful retry, the next `preToolUse` or `agentStop`, and exact VS Code/Copilot/runtime/Gemini versions. The evidence therefore settles the interface gap and falsifies a universal 17-second bound, but does not complete a numeric failed-versus-recovered timing bridge.

## Source claims

### E-HOOK-REFERENCE — documented lifecycle interface

Source: GitHub Docs, **GitHub Copilot hooks reference**, live `latest` page, no product release number. Captured passages: `docs/research/papers/q-failure-vs-recovery--github-copilot-hooks-reference.md`.

The source says its table lists every supported event. The examined rows put `preToolUse` before each tool, `postToolUse` after successful tools, `postToolUseFailure` after failed tools, `errorOccurred` on errors, and `agentStop` when the main agent finishes a turn. `sessionEnd` is session termination. The source gives no post-model-call or model-call-success event. `agentStop` has `stopReason: "end_turn"` and can force another turn; it is not a per-model-response event. Parallel tool calls can run their `preToolUse` hooks concurrently, so no cross-call ordering guarantee is available.

### E-VSCODE-HOOKS — relevant harness

Source: VS Code documentation, **Configure agent hooks in Visual Studio Code**, live Preview page. Captured passages: `docs/research/papers/q-failure-vs-recovery--vscode-agent-hooks.md`.

VS Code, the GitHub Copilot app, and Copilot CLI share the Copilot harness and hook format when **Copilot** is selected as Session Target. The page refers to the Copilot hooks reference for event semantics and warns that provider implementations can differ in lifecycle status and release schedule. It separately identifies the Local harness as deprecated. Local-harness timing therefore cannot be substituted for the required Copilot-harness trace.

### E-CHAT-HOOK-TYPE-V6 — exact versioned VS Code API surface

Source: `microsoft/vscode-copilot-chat`, `src/extension/vscode.proposed.chatHooks.d.ts`, commit `5863f5a7088958050792b5dccbe8b46c6e13eccc`, in-file `version: 6`. Captured declaration: `docs/research/papers/q-failure-vs-recovery--copilot-chat-hook-type-v6.md`.

The exact union is `SessionStart`, `SessionEnd`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PreCompact`, `SubagentStart`, `SubagentStop`, `Stop`, and `ErrorOccurred`. It contains no successful-model-call member. This is exact implementation evidence, but it belongs to the archived Copilot Chat repository and proposed API v6, not to a demonstrated VS Code 1.149/1.150 Copilot-harness runtime trace.

### E-AGENT-SESSION-99489178 — internal events available for measurement

Source: `microsoft/vscode`, `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`, commit `994891784e3db89cc0613525642fc79f25b29386`, dated 2026-06-02. Captured passages: `docs/research/papers/q-failure-vs-recovery--vscode-copilot-agent-session-99489178.md`.

The examined initialization wires `onPreToolUse` and `onPostToolUse` for edit tracking. Separate listeners forward `session.error` with `errorType`, `message`, and `stack`, and handle `session.idle` by clearing activity and calling `_completeActiveTurn()`. The accompanying test verifies one forwarded `SessionError` action for a fired error. These are distinct underlying SDK events that can be used as investigation ground truth; they are not additional R-ACTIVITY-SIGNAL hooks.

### E-FAILED-RETRY-351289 — exact failed-retry wait

Source: `microsoft/vscode` issue 351289, VS Code **1.148.0**, macOS arm64. Captured report: `docs/research/papers/q-failure-vs-recovery--vscode-issue-351289-retry-wait.md`.

The report says an Agent Host BYOK provider error becomes HTTP 502 before output, the runtime retries five times, and the final message reports `total retry wait time: 14.31 seconds`. The upstream deterministic error was a context-window overflow. This is a failed-turn example, not a recovery example. It contains no hook timeline and does not match the `thought_signature` filter.

### E-STILL-RUNNING-353363 — exact timestamped VS Code counterexample

Source: `microsoft/vscode` issue 353363, VS Code **1.150.0**, commit `c1c08d4bc39acf595a956a93846b9cd257d466af`, Copilot harness, official Ollama extension **0.0.14**, Ollama **0.40.22**. Captured report: `docs/research/papers/q-failure-vs-recovery--vscode-issue-353363-still-running.md`.

On 2026-12-12 the reported turn started at 18:54:45. Recoverable model-call timeouts occurred at 19:04:45, 19:14:46, 19:24:47, 19:34:48, and 19:44:49, followed by manual abort at 19:45:57. The `errorOccurred` inputs had `errorContext: "model_call"` and `recoverable: true`. Ollama's two successful HTTP requests lasted 27m20s and 38m50s, and generation continued while Copilot reported errors. There was no `assistant.message` or `session.usage_record` before abort. This is direct VS Code evidence of approximately 600-second gaps in a still-running turn. Its timeout is not `thought_signature`, so it is a timing counterexample, not an R-ERROR-SIGNAL trace.

### E-GEMINI-PR-350256 — stated failure's retry path

Source: `microsoft/vscode` PR 350256, **byok: preserve Gemini thought_signature and add skip validator fallback**, open at capture, created 2026-11-24. Captured passages: `docs/research/papers/q-failure-vs-recovery--vscode-pr-350256-gemini-retry.md`.

The PR says unsigned Gemini `functionCall` replay is rejected with 400 and that Agent Host's `ByokLmProxyService` surfaces this as 502 after retrying. It identifies native Gemini and OpenAI-compatible paths but supplies no `read_agent` hook timeline and is not a shipped-version demonstration. This evidence is **lead** for implementation behavior, not proof that the PR fixed or shipped in the owner's version.

## Deductions

### 1. First observation after a recovered call

There are three distinct cases; combining them into “the first successful call fires X” would be wrong.

| Recovered model result | First relevant documented observation | Does it observe the successful model call? | Is it admitted by R-ACTIVITY-SIGNAL? |
| --- | --- | --- | --- |
| Response requests a tool | `preToolUse`, before that tool executes | No; it observes the requested tool | Yes |
| Response finishes the main agent's turn without a tool | `agentStop`, when the main agent finishes | No; it observes turn completion | No |
| Response is followed by more model work without an intervening tool, or by a later tool after generation/scheduling delay | No model-success hook; the later hook occurs only at its own lifecycle point | No | Only when that later hook is `preToolUse`/`postToolUse` |

`postToolUse` cannot be the first tool observation when `preToolUse` is registered for the same call, because the pre-hook precedes execution. `userPromptSubmitted` belongs to a user prompt, not the runtime's internal retry. `sessionEnd` concerns session termination, not a recovered model response. The exact Copilot-harness version used by the owner still needs verification, but neither the current documented interface nor the exact v6 API union supplies a model-success callback.

### 2. Hook-free interval decomposition

For a recovered response that eventually requests a tool, define:

- `E`: receipt time of the last matching error in the burst;
- `R`: time the recovered model response actually succeeds (ground truth, not an R signal);
- `P`: receipt time of the next `preToolUse` for the same session.

The hook-free interval relevant to the question is `P − R`. The invisible interval available to the R-only classifier is larger: `P − E = (R − E) + (P − R)`.

`R − E` includes retry scheduling/backoff and the recovered model call's latency. `P − R` includes response processing, any subsequent model-only work, and tool-hook dispatch/scheduling. Neither component is given a maximum by the hook reference or the examined implementation. The approximately 17-second input and issue 351289's 14.31-second “total retry wait time” address retry waiting, not the sum above. Issue 353363 supplies concrete VS Code evidence that model-call error gaps can be about 600 seconds and provider calls can continue for tens of minutes.

Therefore **no finite upper bound for `P − R` or `P − E` is established**. This is not a claim that the runtime can never time out; it is a statement that no bound usable for automatic sending has been documented or measured for the target configuration.

### 3. Why R-only failed and recovered traces can be identical

Consider two hypothetical traces after one matching error at `E`:

- **Failed:** all retries fail; no later tool or user prompt occurs.
- **Recovered with final answer:** the next model call succeeds and the agent finishes with text; `agentStop` and `session.idle` may occur internally, but no later tool or user prompt occurs.

R-ERROR-SIGNAL records the same one error in both. R-ACTIVITY-SIGNAL records no new activity in either, because `agentStop`, `assistant.message`, and `session.idle` are outside its admitted families. At every finite deadline, the two R-only histories are indistinguishable. Increasing Q only delays the false classification; it cannot remove it.

A recovered response that eventually requests a tool adds a third case. If `P` is before the send deadline, `preToolUse` supplies a useful recovery veto. If `P` is after the deadline, the R-only history at the deadline is again identical to the failed case. Hence `preToolUse` is a useful negative signal only when it arrives in time, not a proof that quiet means failure.

### 4. Meaning of “error burst ended”

A gap after the last observed error has two possible meanings: retry exhaustion/terminal failure, or a longer retry/model-call interval that has not yet produced another observable event. Issue 353363 demonstrates the second meaning on VS Code 1.150.0. A burst-gap rule can therefore declare only **provisional burst separation**, never actual turn termination by itself.

The failed-retry reports do show that a runtime can eventually exhaust a finite retry count. Knowing that some retries are finite does not reveal, from R signals alone, which error was the last one. A retry count in an error payload, an explicit retry-exhausted event, or a terminal-turn event could supply that missing fact; the stated R-ERROR-SIGNAL record has none of these.

### 5. Status of the 17-second input

The input remains useful for designing a measurement: it predicts a short backoff cluster worth capturing at sub-second resolution. It is not a valid quiet-period floor because it omits recovered-call latency and the post-response hook-free interval, varies by provider and runtime, and is contradicted as a general model-call gap by the 1.150.0 still-running trace. Q > 17 seconds is neither a sufficient safety condition nor, without a measured target-specific retry distribution, a justified numeric requirement.

## Proposed composition C-TERMINAL-GATED-QUIET — a veto, not a timer-only send

### Source and mechanism

This composition is derived from E-HOOK-REFERENCE and the indistinguishability proof above. It does **not** claim that R-FAILED-TURN is already implementable. Its only safe present behavior is to withhold `Continue` until Step 6 supplies independent terminal-failure evidence.

For each `sessionId`, hold a pending failure record with:

- `failureId`: a new identifier generated from the first matching error, not from an error count assumed to be six;
- `firstErrorMono` and `lastErrorMono`: monotonic local receipt times;
- payload timestamps for diagnostics, not for cross-process deadline arithmetic;
- `cancelled`: set when any admitted activity for the same session arrives after `firstErrorMono`;
- `terminalFailure`: set only by a separately established Step 6 terminal-failure signal, which is not currently available.

Use two symbolic durations:

- **G — burst-separation gap.** A candidate burst separator is `B = lastErrorMono + G`. Every new matching error replaces `lastErrorMono` and moves B later. G would have to exceed the target version's maximum inter-matching-error gap plus hook delivery, file-append, watcher, and clock jitter. No such maximum is established.
- **Q — post-separation quiet period.** A candidate quiet deadline is `S = B + Q`. R-FAILED-TURN makes Q > W necessary, where W is the **measured full recovery-observation window**, not the 17-second backoff observation. W must include the last error to recovered-response ground truth and the relevant post-response observation interval. No W is established, and a final-answer recovery has no admitted R activity to bound.

At S, atomically re-read the pending record and both signals. Continue only if all of these hold:

1. `terminalFailure` is true and belongs to this exact `failureId`/session/turn;
2. no later matching error has moved B or S;
3. no admitted activity after `firstErrorMono` has set `cancelled`;
4. the failure has not already produced a send;
5. the submission layer independently confirms that the chat is still the failed, non-running destination.

If any condition is false, do not send. If activity arrives before S, cancel the pending failure rather than starting a new quiet timer that could later send into an already recovered turn. If `terminalFailure` never arrives, the pending record may expire for resource management, but expiry must not authorize a send.

### Participants at each lifecycle event

| Event | R-ERROR-SIGNAL writer | R-ACTIVITY-SIGNAL writer | Extension/watch actor | Step 6 / submission dependency |
| --- | --- | --- | --- | --- |
| First matching error | Appends session/timestamp | No change | Creates pending `failureId`; starts no authorized send | No send; actual retry state still unknown |
| Another matching error | Appends again | No change | Updates `lastErrorMono`, moves B and S | No send; a fixed error count is not treated as terminal |
| `preToolUse`/`postToolUse` | No change | Appends/updates last activity | Marks pending record cancelled if activity follows `firstErrorMono` | Tool activity is a recovery/running veto, not proof of turn completion |
| `userPromptSubmitted` | No change | Updates last activity | Cancels pending send for that failure | Prevents an automatic duplicate after an owner's prompt/new turn |
| Recovered response with no tool | No new matching error | No admitted activity | Cannot observe success from R inputs | Needs `agentStop`/terminal semantics or another non-R signal; timer alone must not send |
| Provisional B/S | No change assumed | No activity assumed | Recomputes and re-reads; still only a candidate | `terminalFailure` and destination/non-running confirmation are mandatory |
| Actual terminal failure | Existing error records remain | No new activity | Marks only after Step 6 evidence arrives | Quiet gate may then be evaluated |
| Extension reload/crash | Existing files may be stale | Existing files may be stale | Restores pending state conservatively; never sends from an unresolved record | Needs persistence/deduplication work outside this question |

### Assumptions and costs

- Monotonic receive-time and payload-time capture add small per-hook file I/O; G must include append/watcher jitter rather than assuming payload timestamps are directly comparable.
- Session identity and parent/subagent identity must be exact. Parallel tool hooks can arrive concurrently, so cancellation should be monotonic (`cancelled = true`) and not depend on tool ordering.
- A user prompt is treated as a veto even though it is not proof of model recovery; this is conservative and prevents duplicate user/driver messages.
- Persistent pending records survive extension reloads but can become stale. Stale records require revalidation against Step 6 and destination state, never blind timer firing.
- The final atomic re-read narrows but does not eliminate the race between checking and invoking `workbench.action.chat.open` (or another command). Q-CHAT-SUBMISSION must provide a non-running/destination guard or define the command's behavior if activity begins between check and submission.
- The mechanism spends storage and complexity without supplying availability until Step 6 succeeds. It is a suppression/veto layer, not the missing failure classifier.

### Cases examined

- **Failed, Step 6 terminal evidence present, no activity:** eligible after S, subject to the separate destination guard and once-per-failure state.
- **Failed, no Step 6 terminal evidence:** no send at any G/Q.
- **Recovered, next tool before S:** activity cancels; no send.
- **Recovered, next tool after S:** a timer-only implementation could already have sent; therefore S alone is not authorization. Terminal evidence and the submission-time running guard must reject the send, and late activity must cancel any not-yet-submitted action.
- **Recovered with final answer:** R inputs cannot cancel; the conditional `agentStop` composition below or another terminal-success signal is required.
- **Still running with 600-second inter-error gaps:** G/Q below 600 seconds would fail. Values above 600 seconds are not thereby proven safe for other traces.
- **Watcher/extension offline then online:** no send until current Step 6 and destination state are re-established; elapsed wall time while offline is not evidence of failure.

## Proposed composition C-AGENTSTOP-RECOVERY-VETO — conditional and outside current R inputs

### Source, mechanism, and assumptions

E-HOOK-REFERENCE documents `agentStop` when the main agent finishes a turn. A conditional extension to the activity recorder could treat a same-session `agentStop` after the first matching error as a recovery/turn-boundary veto, covering the final-answer case that tool hooks miss.

This is **not currently conforming** with R-ACTIVITY-SIGNAL, which admits only `preToolUse`/`postToolUse` or `userPromptSubmitted`. It becomes a candidate only if integration decides that the activity-signal premise can change and Q-VSCODE-HOOK-EVENTS proves the exact target version's `agentStop` semantics. If `agentStop` also fires after the stated failure, it cannot be treated as success; it may only be a boundary requiring separate outcome evidence.

Participants are the runtime, `agentStop` logger, pending-failure store, and extension. On error the store arms; on tool/user activity it cancels as above; on `agentStop` it marks a turn boundary and cancels only if Step 6 has established that this event represents non-failure; otherwise it retains uncertainty and sends nothing. Costs are an additional hook and transcript/session correlation, plus false cancellation if a subagent or another turn is misattributed. Cases: recovered final answer, failed turn, subagent stop, `agentStop` blocking and forcing another turn, and a stop arriving concurrently with the send check. Each requires a target-version trace.

### Why this is not promoted to settled

The live reference describes turn finish, not model success or failure outcome. No exact VS Code Gemini trace establishes whether `agentStop` fires after recovery only, after both outcomes, or not at all for this path. The candidate therefore records a possible missing signal, not a safe composition to implement now.

## Candidate rejected: a timer-only rule with G/Q chosen from 17 seconds

A rule such as “wait 18 seconds after the sixth error” or “wait 17 seconds plus a small margin after the last error” is rejected for the exact construction being investigated:

- It can fire during a recovered model call whose first tool appears later than the margin.
- It always misfires for a recovered final-answer turn when only R inputs are available, because no admitted activity distinguishes that turn from terminal failure.
- Issue 353363 shows model-call errors separated by about 600 seconds in a turn that remained active, so the proposed retry-window premise is not general.
- The number six is not an established terminal count in R-ERROR-SIGNAL, and issue 351289's five retries/14.31 seconds is a different provider failure, not a universal schedule.

Reopening condition: a new construction supplies independent terminal-failure and recovered-final-answer signals, plus exact-version measurements establishing G and W. Merely collecting more samples of a 15–17-second backoff cannot reopen it.

## Trace matrix using only R-ERROR-SIGNAL and R-ACTIVITY-SIGNAL

The following traces separate source observations from deductions. `E` means a matching `thought_signature` error; `P` means `preToolUse`; `U` means `userPromptSubmitted`; `Stop` means `agentStop` and is shown only as non-R ground truth. Times are symbolic, not measurements.

| Trace | R-visible sequence | Ground truth outside R signals | R-only classification at any finite timer deadline | No-premature-send result |
| --- | --- | --- | --- | --- |
| Failed turn | `E … E`, then no activity | Retry budget exhausted; turn failed | Quiet candidate; could be failed, but not proven | Send only with independent terminal-failure evidence |
| Recovered, next tool soon | `E … E`, then `P` before S | Retry succeeds; tool requested | `P` vetoes before deadline | No send if veto is processed atomically first |
| Recovered, next tool late | `E … E`, no activity through S; `P` after S | Retry succeeds; model/tool scheduling continues past S | Identical to failed at S | Timer-only send can be premature; no authorization from quiet |
| Recovered, final answer | `E … E`, then no R activity | Successful response; `Stop`/`session.idle` may occur | Identical to failed forever | Timer-only send violates recovered-turn exclusion; needs non-R outcome signal |
| Still running, long retry gap | `E`, no activity for longer than G/Q, then another `E` | More retry/model work follows | False provisional burst end possible | G must be measured; no current safe value |
| Still running, no further error yet | `E`, then no activity | Model/provider work continues without tool or prompt | Identical to failed | No send without independent running/terminal status |
| Owner manually continues | `E`, then `U` | New user-driven turn | `U` vetoes | No automatic duplicate |
| Recovered subagent/parallel activity | `E`, then one or more `P`/post-tool events, possibly concurrent | Agent/subagent work resumes | Activity vetoes if session mapping is correct | No send; do not infer call ordering across parallel tools |

The still-running row is consistent with the mechanism reported in E-STILL-RUNNING-353363, but its error text is different and therefore not an actual R-ERROR-SIGNAL sample. The recovered rows are necessary hypothetical cases derived from the documented hook surface, not claims of an observed Gemini timeline.

## Exact evidence still necessary

### A. Version and reproduction identity

Capture one immutable environment record containing:

- VS Code version and full commit;
- Copilot Chat extension version (or built-in extension commit);
- `@microsoft/copilot-sdk` version and `copilotRuntimeVersion`/runtime binary version;
- selected Gemini model identifier, provider/BYOK path, OS, agent harness and mode;
- whether the failing `read_agent` was root or subagent activity, and the pre-fix thought-signature history path.

Cross-version reports cannot be merged into one threshold. In particular, VS Code 1.148.0's failed 14.31-second wait, VS Code 1.150.0's 600-second timeout cadence, and an unknown owner's approximately 17-second CLI observation are different measurement sets.

### B. Timestamped hook and ground-truth logs

Register every potentially relevant hook, not only R's current two families: `errorOccurred`, `preToolUse`, `postToolUse`, `postToolUseFailure`, `userPromptSubmitted`, `agentStop`, `sessionEnd`, `preCompact`, `subagentStart`, and `subagentStop`. Record payload timestamp, monotonic receipt timestamp, `sessionId`, any `agentId`/`agentType`/`parentAgentId`, tool-call ID when available, `errorContext`, `recoverable`, error message, stop reason, and hook start/end success. The parallel-tool warning makes per-call IDs and receipt times necessary.

Correlate those logs with the runtime's ground truth:

- `~/.copilot/session-state/<session-id>/events.jsonl`: `assistant.turn_start`, `assistant.message`/delta and reasoning events, `tool.execution_start`, `tool.execution_complete`, `session.error`, `session.idle`, `hook.start`, `hook.end`, and `abort`, retaining event IDs/parent IDs and timestamps;
- `~/.copilot/logs/process-*.log` and the Agent Host log for provider request start/end, retry scheduling, proxy status, and turn outcome;
- provider-side request timestamps where available, because an error hook does not prove that the earlier provider request stopped.

Redact message contents and credentials while retaining the `thought_signature` match boolean, tool name, request/turn IDs, and timing. A log line's own timestamp and the extension's monotonic receive time are both required to measure delivery and file-watcher jitter.

### C. Required traces and measurements

Run the same target failure under a controllable provider/proxy so that the failed attempt count and successful response are deterministic, and capture all of these traces on the exact version:

1. **Failed:** every attempt rejects the unsigned replay. Measure each `E[i]`, final `session.error`, `session.idle`, `agentStop` presence/absence, and terminal UI state. G's input is the set of `E[i+1] − E[i]`, plus hook and watcher jitter; the last error's terminal evidence must be explicit rather than inferred from count.
2. **Recovered with a tool:** fail selected attempts, then return a successful response that requests a harmless tool. Measure `R − E[last]`, `P − R`, and `P − E[last]`, where R is the first ground-truth successful response event, not a hook. Repeat with the response/tool delay larger than any candidate Q to test the no-premature-send condition.
3. **Recovered with a final answer:** fail selected attempts, then return successful text with no tool call. Measure `assistant.message`, `agentStop`, `session.idle`, and whether any admitted R activity ever appears. This is the essential counterexample to a timer-only rule.
4. **Still running:** delay the recovered response and introduce multiple inter-error gaps, including gaps greater than the proposed G and Q. Confirm that no send occurs while provider work or a later tool remains pending.
5. **Concurrent controls:** include another session and a subagent to prove that session/turn identity cannot cancel or authorize the wrong record.

Report raw timelines, not just maxima. A sample maximum is not a universal safe bound; if no versioned runtime deadline covers model success and next-tool scheduling, the correct result remains “no numerically safe Q established.”

### D. Source paths that can substitute for or explain missing measurements

Examine the versions actually bundled in the reproduction, not `main` by default:

- `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`: current `session.error`, `session.idle`, assistant-event, tool-event, and hook wiring;
- `src/vs/platform/agentHost/node/copilot/byokLmProxyService.ts`: provider error status mapping and partial-stream behavior;
- the exact bundled Copilot runtime's model-call retry loop, backoff/deadline implementation, `errorOccurred` dispatcher, successful-response event emission, and `agentStop` dispatcher. The runtime source path/revision must be identified from the bundled build or source map; it was not established by this run and must not be invented;
- the exact native Gemini/BYOK replay conversion named by PR 350256 if the reproduction uses that path: `apiContentToGeminiContent`, `GeminiNativeBYOKLMProvider._makeRequest`, and `geminiMessageConverter`.

Even a source-proven finite retry count and backoff schedule would not alone bound a successful model call's generation time or prove a post-response tool interval. Those bounds must be separately proved or measured, and the final-answer signal gap must be closed.

## Empirical-versus-static conclusion

The exact still-running VS Code trace is sufficient to reject a universal short error-gap assumption. The exact failed-retry report explains the scale of the observed backoff. Neither supplies the required recovered Gemini timeline. Static interface evidence identifies the missing model-success observation and the conditional role of `preToolUse`, but cannot produce a safe duration. Q-FAILURE-VS-RECOVERY therefore has a firm negative answer about the adequacy of the proposed R-only quiet classifier and an open empirical obligation for any future positive classifier.

## Answer

1. **First hook:** no examined Copilot hook observes successful completion of the recovered model call itself. For a recovered response that requests a tool, `preToolUse` is the first relevant documented hook after the response. For a final-answer recovery, `agentStop` is the relevant later turn-boundary event, not a model-success event and not an R-ACTIVITY-SIGNAL input. No hook is required between two model calls.
2. **Hook-free interval:** for a tool-producing recovery it runs from actual response success R to the next `preToolUse` P; the R-only blind interval from the last error E is `P − E = (R − E) + (P − R)`. Neither interval has an established upper bound. A final-answer recovery can have no admitted activity at all, so this is not merely a missing measurement of a fixed delay.
3. **Burst-end rule:** only a provisional separator is definable: `B = lastErrorMono + G`, rearmed by every matching error. G must exceed the target version's maximum inter-matching-error gap plus delivery/watcher jitter. Silence before B is not proof of retry exhaustion or turn termination. No numeric G is established.
4. **Quiet rule:** a candidate quiet deadline is `S = B + Q`, with Q > W as a necessary condition. W must be the measured full recovery-observation window, including recovered model latency and the post-response observation interval; the approximately 17-second backoff is not W. At S, re-read errors/activity atomically. Any same-session admitted activity after the first error cancels the pending send.
5. **Authorization:** **S is only a veto deadline, never sufficient authority to send.** Send eligibility additionally requires independent terminal-failure evidence for the same failure and a submission-time non-running/destination check. With only R-ERROR-SIGNAL and R-ACTIVITY-SIGNAL, a failed turn and a recovered final-answer turn can be identical, so no finite Q satisfies R-FAILED-TURN. The current rule is no send until Step 6 and the missing recovery/terminal observations are resolved.

Step 5 therefore remains open for a positive automatic-continuation bridge. The answer closes the narrower questions about the documented model-success hook and the validity of deriving a safe quiet period from approximately 17 seconds.

## Proposed settled entries

### S-DOCUMENTED-MODEL-SUCCESS-HOOK-ABSENT

**Conclusion:** The examined Copilot hook interface has no successful-model-call event. `preToolUse` is the first relevant hook only when the recovered response requests a tool; `agentStop` marks a later turn boundary and is outside R-ACTIVITY-SIGNAL.

**Support:** E-HOOK-REFERENCE, E-VSCODE-HOOKS, E-CHAT-HOOK-TYPE-V6.

**Limit/reopen:** This is documented-interface evidence, not a completed trace on the owner's exact VS Code/Copilot/Gemini build. Reopen if that build exposes a model-success hook or a versioned trace contradicts the conditional ordering.

### S-R-ONLY-OUTCOME-INDISTINGUISHABLE

**Conclusion:** R-ERROR-SIGNAL and R-ACTIVITY-SIGNAL alone cannot distinguish terminal failure from every recovery. A recovered final answer with no subsequent tool/user prompt has the same R-visible history as a failed turn that goes quiet. A recovered tool call can also arrive after any chosen finite quiet deadline.

**Support:** E-HOOK-REFERENCE plus the requirement-defined signal sets; E-STILL-RUNNING-353363 independently demonstrates long model-call gaps.

**Limit/reopen:** The deduction is about the current admitted inputs, not about whether another runtime signal can solve the problem. Reopen only with a new admitted signal or changed requirement premise.

### S-RETRY-WAIT-NOT-SAFE-BOUND

**Conclusion:** A roughly 15–17-second retry wait is not an upper bound from error to recovery or next tool and cannot justify a safe quiet period. G and Q remain unestablished.

**Support:** E-FAILED-RETRY-351289 reports 14.31 seconds of retry waiting before failure on VS Code 1.148.0; E-STILL-RUNNING-353363 reports approximately 600-second error gaps during a 51-minute active turn on VS Code 1.150.0; E-GEMINI-PR-350256 connects the thought-signature class to BYOK retry behavior without timing recovery.

**Limit/reopen:** The cited traces are not the owner's exact `thought_signature` trace and are not pooled into a target distribution. New exact-version failed/recovered/still-running measurements could establish a bounded configuration-specific value, but cannot remove the final-answer signal gap by themselves.

## Proposed exclusion entries

### X-SEVENTEEN-SECOND-QUIET

**Failed instance:** A quiet period of 17 seconds or a small margin above it, derived only from the observed retry wait, fires before a recovered response's later tool hook; a final-answer recovery never supplies an R activity veto at all. E-STILL-RUNNING-353363 also shows a model-call trace whose gaps are about 600 seconds.

**Requirement failed:** R-FAILED-TURN's prohibitions on sending during recovery or a running turn.

**Reopen only if:** a new construction supplies terminal-failure and final-answer recovery signals and exact-version evidence establishes the relevant bounds. More samples of short retry waits alone are insufficient.

### X-BURST-GAP-AS-TERMINAL-PROOF

**Failed instance:** Treating `now − lastError >= G` as proof that the burst ended misclassifies the still-running intervals between the five errors in E-STILL-RUNNING-353363 when G is below their roughly 600-second spacing. That source is a different error message, so it is a mechanism counterexample rather than an R-ERROR-SIGNAL sample; no target-specific maximum gap has been supplied to repair the rule.

**Requirement failed:** R-FAILED-TURN's requirement that the error burst actually have ended before sending.

**Reopen only if:** an exact-version runtime guarantee or terminal event establishes retry exhaustion, and target-specific evidence bounds inter-error and watcher gaps. A quiet gap alone remains provisional separation, not terminal proof.

## Proposed candidate entries

### C-TERMINAL-GATED-QUIET

- **Exact source/version:** composition derived from live GitHub Copilot hooks reference E-HOOK-REFERENCE and VS Code 1.150.0 counterexample E-STILL-RUNNING-353363; no duration is sourced.
- **Mechanism:** per-session monotonic error rearm, `B = lastErrorMono + G`, `S = B + Q`, activity cancellation, atomic send-time re-read, and mandatory independent terminal-failure plus non-running/destination evidence. G exceeds measured inter-error/jitter bounds; Q > full measured recovery window W; both are currently unset.
- **Assumptions:** Step 6 supplies terminal failure; exact session/turn identity is available; G/W can be bounded; the submission layer closes the final check/send race. Without any of these, no send.
- **Participants/lifecycle:** error writer arms and rearms; activity writer cancels on pre/post-tool or user prompt; extension stores `failureId`, timestamps and terminal status; Step 6 supplies outcome; submission layer revalidates destination/running state. Recovered final-answer turns remain unsolved without C-AGENTSTOP-RECOVERY-VETO or another outcome signal.
- **Costs:** extra hook I/O and persistent state, watcher jitter, stale records after restart, parallel-tool/session attribution, and no availability until Step 6 and destination checks exist.
- **Cases:** failed with/without terminal evidence, recovered tool before/after S, recovered final answer, long-gap still-running turn, owner prompt, concurrent sessions/subagents, and extension restart. Full trace table is above.
- **Disposition:** candidate veto layer only; not a proven positive bridge and not authorization to implement a timer-only sender.

### C-AGENTSTOP-RECOVERY-VETO

- **Exact source/version:** live GitHub Copilot hooks reference E-HOOK-REFERENCE; exact archived proposed chat-hooks API v6 E-CHAT-HOOK-TYPE-V6 includes `Stop`; exact target VS Code behavior remains unmeasured.
- **Mechanism:** record same-session `agentStop` after a matching error and cancel the pending send only if target-version evidence proves the event's outcome semantics; otherwise retain uncertainty and send nothing.
- **Assumptions:** integration may expand R-ACTIVITY-SIGNAL beyond its currently admitted families, and Q-VSCODE-HOOK-EVENTS establishes whether `agentStop` fires on recovery, failure, both, or neither. `agentStop` must not be equated with success without that evidence.
- **Participants/lifecycle:** runtime emits turn stop; stop logger records session/timestamp/stop reason; pending-failure store marks a turn boundary; extension cancels only under proven non-failure semantics; forced continuation and subagent stops require separate identity handling.
- **Costs:** one more hook and outcome/identity correlation; possible false cancellation or false authorization if failure also emits stop; does not close the final submission race.
- **Cases:** recovered final answer, failed turn, subagent stop, `agentStop` forcing another turn, and stop concurrent with send evaluation.
- **Disposition:** conditional candidate outside current R inputs; not settled and not currently conforming.

## Proposed evidence entries

| ID | Primary source and exact identity/version | Level | Evidence and use |
| --- | --- | --- | --- |
| E-HOOK-REFERENCE | GitHub Docs, **GitHub Copilot hooks reference**, live `latest`, unversioned. Capture: `docs/research/papers/q-failure-vs-recovery--github-copilot-hooks-reference.md`. | reviewed | Event timing, error payload, tool hooks, `agentStop`, session end; supports no documented model-success hook and no timing bound. Live page is not release-specific. |
| E-VSCODE-HOOKS | VS Code Docs, **Configure agent hooks in Visual Studio Code**, live Preview page, unversioned. Capture: `docs/research/papers/q-failure-vs-recovery--vscode-agent-hooks.md`. | reviewed | Copilot harness shares Copilot hook format; provider lifecycle can differ; prevents Local-harness substitution. |
| E-CHAT-HOOK-TYPE-V6 | `microsoft/vscode-copilot-chat`, `src/extension/vscode.proposed.chatHooks.d.ts`, commit `5863f5a7088958050792b5dccbe8b46c6e13eccc`, API version 6. Capture: `docs/research/papers/q-failure-vs-recovery--copilot-chat-hook-type-v6.md`. | reviewed | Exact hook-type union has no model-success member; archived API evidence, not a current runtime timeline. |
| E-AGENT-SESSION-99489178 | `microsoft/vscode`, `copilotAgentSession.ts` and test, commit `994891784e3db89cc0613525642fc79f25b29386`, 2026-06-02. Capture: `docs/research/papers/q-failure-vs-recovery--vscode-copilot-agent-session-99489178.md`. | reviewed | Tool callbacks, `session.error` forwarding and `session.idle` completion; identifies ground-truth events for measurement, not R activity or a current-version proof. |
| E-FAILED-RETRY-351289 | `microsoft/vscode` issue 351289, VS Code 1.148.0, macOS arm64, created 2026-11-30. Capture: `docs/research/papers/q-failure-vs-recovery--vscode-issue-351289-retry-wait.md`. | reviewed | Five retries then failure; reported total retry wait 14.31 seconds; shows retry wait is not full recovery window; no hook timeline and not thought-signature-specific. |
| E-STILL-RUNNING-353363 | `microsoft/vscode` issue 353363, VS Code 1.150.0 commit `c1c08d4bc39acf595a956a93846b9cd257d466af`, Ollama extension 0.0.14/runtime 0.40.22, created 2026-12-13. Capture: `docs/research/papers/q-failure-vs-recovery--vscode-issue-353363-still-running.md`. | reviewed | Timestamped five-error, 51-minute active-turn trace with about 600-second gaps; direct counterexample to a universal short gap; not a thought-signature or recovery trace. |
| E-GEMINI-PR-350256 | `microsoft/vscode` PR 350256, open at capture, created 2026-11-24. Capture: `docs/research/papers/q-failure-vs-recovery--vscode-pr-350256-gemini-retry.md`. | lead | Problem statement links unsigned Gemini calls to Agent Host BYOK 502 retrying; full diff/tests and shipped behavior unchecked; no read_agent recovery timing. |

Model signature: OpenAI GPT-5.2 (Devin subagent).
