# Q-SESSION-END Scratchpad

- **Area:** `copilot-gemini-auto-continue`
- **Backward-chain step:** Step 6 — VS Code failure-event semantics
- **Question:** Does Copilot `sessionEnd` fire when the stated model-call failure ends the turn, or only when the chat session closes, and can its reason and timing supply the missing terminal-turn event for R-FAILED-TURN?
- **Classification:** **Unusable on the fetched evidence as the established R-FAILED-TURN terminal-turn bridge.** The evidence rejects both simple alternatives as a general rule. A narrow, version-specific `reason: "error"` observation could become corroborating burst-end evidence only after the exact VS Code failure is captured; it would still not replace the required recovered-versus-running quiet-period classification.

## Scope, settled reasoning, and reopening

The notebook has no settled, candidate, excluded, or evidence entries, so this run reopens none. Its framing asks for versioned observations or implementation evidence for both turn failure and chat closure, including timing, reason, payload, and session identity. This scratchpad evaluates only that question. It does not decide the actual `errorOccurred` burst, `agentStop` behavior, recovered-call observability, chat-resource mapping, submission mechanism, or quiet-period duration.

The target remains the unsigned `read_agent` replay rejection whose message contains `thought_signature`, in the owner's VS Code Copilot agent-mode chat. R-FAILED-TURN requires both an ended error burst **and** no activity for that session through a quiet period longer than the retry window. A hook name alone establishes neither condition.

## Answer summary

For a standalone SDK session, `onSessionEnd` is a session-lifetime callback: completing a prompt does not end the session, while disconnecting or disposing it runs the end hook. The command-hook payload carries a runtime session ID, timestamp, working directory, and `reason`; `error` means the **session** ended due to an error, not automatically that an arbitrary turn failed.

VS Code adds host-specific lifecycle behavior rather than faithfully exposing only that standalone rule. A current Agent Host failure path uses root `session.error` followed by terminal `session.idle`, while an actual reported Agent Host trace fired `sessionEnd` after a normal main-agent `end_turn` but about 90 seconds before outer `chat/turnComplete`. Closing a chat tab is also not the same as terminating the backing session: current documentation calls it hiding a reopenable conversation, a merged UI fix explicitly preserves the backend on UI disposal, and VS Code 1.111.0 produced no SessionEnd on tab closure. Therefore `sessionEnd` is not reliably a turn-failure event, not reliably a chat-closure event, and not a reliable timestamp for R-FAILED-TURN.

## Terms kept distinct

| Term | Meaning used in this record |
| --- | --- |
| Model/agent execution turn | One agent invocation, which can include model calls and tools. `agentStop` is documented as its natural stop event. |
| VS Code protocol/chat turn | The outer request/response lifecycle, which can remain active while a child agent still runs. Current host code uses `session.error` and terminal `session.idle` in its failure handling. |
| SDK runtime session | The resumable runtime object identified by `sessionId`; disconnect destroys the live object but preserves durable conversation state for resume. |
| VS Code chat/session UI | The conversation shown in a tab, view, or Agents window. Closing or navigating away need not destroy the backend session. |
| Prompt/piped/ACP modes | Separate Copilot CLI execution surfaces with explicitly different versioned `sessionEnd` behavior. Their behavior is not transferred to VS Code without evidence. |

## Evidence register proposed for integration

All entries below are **reviewed**: the relevant interface, implementation, reproduction, or validation argument was examined through fetched scoped passages. None is abstract-only. Moving-branch captures and missing runtime versions are limits stated in the linked papers, not silently upgraded evidence.

| ID | Primary-source capture | Evidence supplied and exact limit |
| --- | --- | --- |
| E-SDK-SESSION-LIFECYCLE | [Copilot SDK session lifecycle and disposal](../../../papers/q-session-end-copilot-sdk-session-lifecycle.txt) | Standalone sessions stay active between prompts; disconnect/dispose drives the end hook; `agentStop` is separate. A versioned .NET E2E test orders `SendAndWait` then `DisposeAsync` then the hook wait. The test does not cover failure or measure latency. |
| E-COPILOT-HOOK-PAYLOAD | [GitHub command-hook reference](../../../papers/q-session-end-github-hooks-reference.txt) | `sessionEnd` means session termination; payload is `{ sessionId, timestamp, cwd, reason }` or snake_case equivalent. `/clear` uses `user_exit` and detached timing on moving main. No turn ID or `errorContext` is documented for this command payload. |
| E-VSCODE-TURN-SEMANTICS | [VS Code Agent Host turns](../../../papers/q-session-end-vscode-agent-host-turns.txt) | Current main says root `session.error` ends the protocol turn and terminal `session.idle` follows. A versioned tree separately emits SessionError, completes on idle, and disconnects on `destroySession`. A reported Agent Host trace fired `sessionEnd` well before outer turn completion, but omitted runtime versions, reason, and raw payload. A versioned validation issue says SDK presence does not establish VS Code delivery. |
| E-VSCODE-CLOSURE-DISPOSAL | [VS Code closure and disposal](../../../papers/q-session-end-vscode-chat-closure-disposal.txt) | VS Code 1.111.0 close-tab observation had no SessionEnd; later UI disposal deliberately preserves the backend; close/done/delete differ; archive is not disposal. A merged E2E scenario expects SessionEnd on disposal, while current Windows known issues say plugin hooks produce no log. Idle release disconnects the SDK without deleting the resumable conversation. |
| E-COPILOT-CLI-MODES | [Copilot CLI mode variations](../../../papers/q-session-end-copilot-cli-mode-variations.txt) | Interactive 1.0.25 is once per session with `agentStop` per turn. Piped/`-p` 1.0.78 is once per completed turn with `complete` or `error`, and early exit has none. Later changelog entries add `/clear` and post-Stop-continuation timing. ACP 1.0.122 has a user-reported per-prompt/no-closure defect. |

## Source claims, kept separate from deductions

### SDK runtime semantics

The official SDK documentation says a standalone session remains active between prompts. Completing a prompt does not end it; disconnecting or disposing runs its end hook. The same documentation says `agentStop` runs when the top-level agent naturally ends a turn and is separate because the session remains active (E-SDK-SESSION-LIFECYCLE).

The SDK callback input documents `timestamp`, working directory, `reason`, optional `finalMessage`, and optional `error`, with reasons `complete`, `error`, `abort`, `timeout`, and `user_exit`. `error` is described as "Session ended due to an error." Callback invocation carries session identity. The separate command-hook schema contains only session ID, timestamp, working directory, and reason (E-SDK-SESSION-LIFECYCLE, E-COPILOT-HOOK-PAYLOAD).

At tree 477834f8, the .NET implementation sends `session.destroy` on `DisposeAsync`, preserves durable state for resume with the same session ID, and tells the caller to dispose while idle. Its E2E test performs a successful `SendAndWait`, then disposes, then waits for `OnSessionEnd` and checks invocation session identity. This proves the explicit-disposal path, not a failed-turn path and not a latency bound (E-SDK-SESSION-LIFECYCLE).

### VS Code turn-failure semantics

Current `copilotAgentSession.ts` says a root `session.error` ends the protocol turn and that the SDK still emits that failed execution's terminal `session.idle` afterward, potentially after the client has started another turn. At full tree 994891784e3db89cc0613525642fc79f25b29386, the implementation emits SessionError with the current turn ID and error details, handles idle as active-turn completion, and performs SDK disconnect only through a distinct destroy operation (E-VSCODE-TURN-SEMANTICS).

The sources therefore establish error/idle as host turn-lifecycle signals. They do not establish that `sessionEnd` is emitted for the owner's model-call failure. The examined passages are not a claim that no other code path can ever emit it.

### VS Code sessionEnd observations and delivery limits

Issue 322230 reports a normal main-agent `end_turn`, then `sessionEnd`, then about 90 seconds of subagent work, then outer `chat/turnComplete` and session idle. This is a dated Agent Host observation with surrounding session and turn identifiers, but no VS Code/SDK version, no raw hook payload, and no reason. It proves only that this reported `sessionEnd` was neither outer-turn termination nor chat closure (E-VSCODE-TURN-SEMANTICS).

Issue 346231 tested SDK/runtime versions from VS Code 1.145.0 and a development checkout, but explicitly did not drive a VS Code conversation. It says actual SessionEnd delivery and Local parity still require lifecycle testing. This independently preserves the end-to-end empirical obligation rather than allowing SDK API presence to close it (E-VSCODE-TURN-SEMANTICS).

### Chat closure, disposal, and resume

VS Code 1.111.0 produced SessionStart and Stop but no SessionEnd when the reporter closed the chat tab; the maintainer then said SessionEnd was unsupported and its firing point unclear. This is historical evidence for that host/version, not a current universal claim (E-VSCODE-CLOSURE-DISPOSAL).

Later evidence makes the lifecycle distinction sharper. PR 306574, merge 99a7b4b0842dca767b056a303efa2412edfa16d8, removed backend `disposeSession` from UI disposal and added a regression assertion that navigating away does not dispose the backend. Current docs define closing a tab as hiding a reopenable conversation, marking done as archiving retained history, and deletion as permanent removal. Issue 329776 says Mark as Done/archive does not dispose the session (E-VSCODE-CLOSURE-DISPOSAL).

Actual SDK disposal can occur without permanent conversation termination. PR 324854, merge bc9ab02681fa12d2a26f42bb8703a73802ecf166, releases an idle unsubscribed session's SDK resources with `session.disconnect()` only when no restore or active turn is in flight, preserving durable data for transparent resume. PR 329602 added a SessionEnd-on-disposal E2E scenario, but current main's known-issue inventory says all Copilot client-pushed plugin hook variants, including that one, produce no expected log on Windows. No fetched disposal passage reports a measured reason or latency (E-VSCODE-CLOSURE-DISPOSAL).

### Versioned CLI exceptions

Interactive CLI 1.0.25 intentionally fires `sessionEnd` once per session; `agentStop` handles natural per-turn completion. In contrast, piped/`-p` 1.0.78 fires once per completed turn with `complete` or `error`, and no event when the run exits before completing a turn. The 1.0.92 changelog entry places one prompt-mode `sessionEnd` after Stop-hook continuations. ACP 1.0.122 has an open user report of per-prompt `complete` events but no event on `session/close`, EOF, or SIGTERM. These are exact surface/version limits, not inconsistencies that can be averaged into a universal rule (E-COPILOT-CLI-MODES).

## Cases examined

| Case | Source-established event and timing | Reason, payload, and identity | What it does **not** establish |
| --- | --- | --- | --- |
| Standalone SDK, successful prompt then explicit dispose | Hook is observed after the test calls `DisposeAsync`; prompt completion alone does not end the session. | Callback reason vocabulary is documented, but this test does not report the actual reason or latency. Invocation ID matches the SDK session. | No model-failure behavior, no chat closure, no measured failure-to-hook delay. |
| Interactive CLI 1.0.25, assistant response | No `sessionEnd` per response; once per session. `agentStop` is per natural turn. | No new payload observation. | No support for using interactive `sessionEnd` as a per-turn marker. |
| Piped/`-p` 1.0.78, completed failed turn | One `sessionEnd` per completed turn; early exit before completion has none. | Release states `error` for failed turn and `complete` otherwise. | No evidence for VS Code interactive chat or for distinguishing recovery inside an ongoing session. |
| ACP 1.0.122, prompt and closure | User reports per-prompt event; nothing on `session/close`, EOF, or SIGTERM. | Per-prompt payload reported as `complete`. | A user-reported defect, not a contract; no error case. |
| VS Code 1.111.0, close chat tab | SessionStart and Stop observed; no SessionEnd after tab close. | Reporter's PascalCase hooks; no SessionEnd payload exists to inspect. | No statement about later Copilot Agent Host versions. |
| Agent Host issue 322230, normal parent turn with child work | `sessionEnd` follows main `end_turn` but precedes outer `chat/turnComplete` by about 90 seconds. | Surrounding log names session `a867cc0d` and turn `request_fdfc4def`; reason and hook stdin are absent, as are runtime versions. | No outer terminal-turn marker, no error reason, no exact failure equivalence. |
| Current Agent Host implementation, root error | Root `session.error` ends protocol turn; failed execution's terminal `session.idle` follows. | Error action carries host turn ID and error details; this is not a `sessionEnd` payload. | No fetched observation of `sessionEnd` on the stated thought-signature failure. |
| Current docs, close/done/delete | Close hides; done archives; delete permanently removes. | UI identity is not SDK identity. | Close and done are not session destruction or failed-turn evidence. |
| Agent Host idle resource release | SDK disconnect only when idle, unsubscribed, not restoring, and no active turn; durable session resumes. | No reason or fixed latency supplied. | Not a permanent chat end and not a turn-failure classifier. |
| Owner's exact unsigned `read_agent` failure | **Not observed in any fetched source.** | No version-matched reason, timestamp, payload, or session identity captured. | This missing case prevents promotion to an R-FAILED-TURN bridge. |

## Deductions from the source claims

1. **The question's two alternatives are both false as general semantics.** Standalone SDK behavior is session-disposal based, while a reported VS Code Agent Host invocation emitted `sessionEnd` before outer turn completion. It is therefore wrong to assume either "always fires on failed turn" or "fires only when chat closes" (E-SDK-SESSION-LIFECYCLE, E-VSCODE-TURN-SEMANTICS).

2. **`reason: "error"` is not intrinsically a failed-turn discriminator.** The SDK defines it at session granularity. Only the special 1.0.78 prompt/piped contract explicitly maps it to a failed completed turn. No fetched VS Code source supplies that mapping for the target failure (E-SDK-SESSION-LIFECYCLE, E-COPILOT-CLI-MODES).

3. **The timestamp cannot by itself delimit the error burst or start a safe quiet period.** Issue 322230 has `sessionEnd` before outer turn completion. Disposal and idle release have different host timing preconditions. Current Agent Host code instead identifies error and subsequent idle as separate milestones. A `sessionEnd` timestamp may be early relative to outer work, late relative to failure, associated with normal completion, or absent (E-VSCODE-TURN-SEMANTICS, E-VSCODE-CLOSURE-DISPOSAL).

4. **Session identity is useful for correlation but insufficient for safe continuation.** Command hooks carry runtime `sessionId`; SDK callbacks carry invocation identity. They do not carry a host turn ID or extension-addressable chat resource. The SDK can disconnect and later resume with the same session ID, so one ID is not a unique failure episode. Q-SESSION-SAFETY remains untouched (E-COPILOT-HOOK-PAYLOAD, E-SDK-SESSION-LIFECYCLE, E-VSCODE-CLOSURE-DISPOSAL).

5. **Even a perfect terminal marker would satisfy only part of R-FAILED-TURN.** It could help delimit the burst, but the requirement still demands no session activity through a quiet period longer than the retry window. The marker cannot prove the absence of later recovered activity by itself.

## Candidate bridge A: filtered errors followed by `sessionEnd(reason: "error")`

**Source and version.** SDK session-lifecycle docs on moving main; command-hook schema at c9bd77a9 and moving main; VS Code `copilotAgentSession.ts` on moving main and full tree 994891784e3db89cc0613525642fc79f25b29386; Copilot CLI prompt-mode release 1.0.78; Agent Host issue 322230 dated 2026-06-20 but without runtime versions (E-SDK-SESSION-LIFECYCLE, E-COPILOT-HOOK-PAYLOAD, E-VSCODE-TURN-SEMANTICS, E-COPILOT-CLI-MODES).

**Proposed mechanism.** R-ERROR-SIGNAL would first identify only `errorContext: model_call` plus `thought_signature`. A later `sessionEnd` with `reason: "error"`, the same runtime session ID, and a timestamp after the last matching error would declare the error burst terminal. The extension would then run the independently established activity-free quiet period before any send.

**Necessary assumptions, none established for the target.**

- The exact VS Code/Copilot/Gemini versions emit `sessionEnd` after this model-call rejection exhausts retries, rather than after each recoverable error, after normal `end_turn`, on an unrelated disposal, or never.
- Its actual reason is `error`, not `complete`, `user_exit`, or an SDK-version-dependent value.
- Its ordering follows the last matching error and the failed execution's terminal activity, not merely the model's root `end_turn` while child or host work continues.
- Runtime `sessionId` can be joined to the failed chat, or the extension can otherwise confirm the active chat.
- No later recovered activity occurs before the quiet-period decision.

**Participants and lifecycle holdings.**

| Participant | At matching error | At retry/recovery | At `sessionEnd` candidate | At send decision |
| --- | --- | --- | --- | --- |
| Model/runtime | Produces the rejection and `errorOccurred`; may retry. | Either produces more activity or leaves the failed execution idle. | If the candidate exists, marks the runtime session's end reason and trigger time; it does not supply turn identity. | Must remain without activity through the required quiet period. |
| Hook recorder | Appends `{ sessionId, timestamp }` for the stated filter. | Records admitted prompt/tool activity. | Records raw reason, timestamp, payload, and process/runtime generation if the event exists. | Supplies history; cannot infer missing events. |
| VS Code Agent Host | Emits root `session.error` and later terminal `session.idle` in the examined failure path. | May accept a new turn before the failed execution's late idle arrives. | The reported normal-turn case shows outer completion need not coincide with `sessionEnd`. | Owns protocol-turn state; no evidence that it authorizes continuation. |
| Extension actor | Knows an error episode only from recorded signals. | Withholds send while activity or an unresolved retry remains possible. | Must reject absent, mismatched, premature, normal, or wrong-reason events. | Sends only after independent quiet-period and destination checks. |
| Existing chat | Holds the failed conversation and any subsequent retry. | May recover without an early observable model-call hook. | Closing its tab is not equivalent to ending this runtime session. | Receives `Continue` only if all other bridges succeed. |

**Costs and failure modes.** The bridge requires raw-payload logging, monotonic and wall-clock correlation, runtime/version pinning, process/session-generation correlation to handle resume, and explicit tests on Windows where current E2E inventory reports missing client-plugin hook logs. It also adds false-send risk from early events, wrong-reason events, normal-turn events, and wrong-chat identity. No evidence establishes a latency benefit over the existing quiet-period design.

**Cases examined.** Successful SDK disposal, interactive CLI response, failed prompt-mode turn, ACP prompt and close, VS Code 1.111 tab closure, Agent Host normal parent turn with active child, current root error/idle path, and the absent owner-failure case. Only prompt mode 1.0.78 explicitly supplies the desired failed-turn `error` semantics, and it is the wrong host/mode.

**Disposition.** **Exclude as an established bridge (`X-SESSION-END-AS-FAILED-TURN`).** Reopen only with version-matched VS Code evidence satisfying every assumption above for the exact rejection, plus recovery/running controls and a safe identity mapping. This is not a claim that such evidence can never exist.

## Candidate bridge B: any `sessionEnd` timestamp as burst end or quiet-period start

**Source and mechanism.** Use only the event and timestamp documented by the command-hook schema, without requiring `reason: "error"`. This is weaker than Candidate A and was tested against the same SDK, host, closure, and CLI cases (E-COPILOT-HOOK-PAYLOAD).

**Assumptions and participants.** The runtime would have to make every `sessionEnd` a terminal execution boundary; the hook recorder would treat its timestamp as the last error-episode activity; VS Code would have to make outer turn completion coincident; and the extension would have to treat normal completion, user exit, abort, timeout, resource eviction, and failure alike as evidence of failure. Issue 322230 falsifies the coincidence assumption for its reported case. Successful turns and `/clear` supply non-error events, and idle release supplies a resumable-resource teardown rather than a failed turn.

**Costs and cases examined.** This discards the only field that could distinguish failure from normal/user-driven teardown, while still paying all correlation and identity costs. It fails successful turns, `/clear`, idle release, the normal Agent Host trace, and any early-exit/no-hook case.

**Disposition.** **Exclude (`X-SESSION-END-TIMESTAMP-AS-QUIET-START`).** Reopen only if a future versioned contract explicitly defines the exact event as the failed execution's terminal boundary and controls show no normal/recovered/running case can produce an accepted event.

## Candidate bridge C: `sessionEnd` as the chat-closure event

**Source and mechanism.** Wait for chat closure and use its hook payload to classify the preceding failure. The participants would be the UI chat, backend SDK session, hook recorder, and extension actor (E-VSCODE-CLOSURE-DISPOSAL).

**Assumptions, costs, and cases.** This assumes closing a tab disposes the backend and produces a payload. VS Code 1.111 produced no event; PR 306574 intentionally preserves the backend on UI disposal; current close/done docs retain history; archive is not disposal; idle disconnect preserves resume. The bridge also cannot help recover a chat that remains open, which is the owner's actual case. Testing deletion instead would be destructive and irrelevant to ordinary failure recovery.

**Disposition.** **Exclude (`X-SESSION-END-AS-CHAT-CLOSURE`).** Reopen only for a separately defined, explicitly destructive lifecycle action with documented event semantics; that would still not answer R-FAILED-TURN for an open failed chat.

## Candidate bridge D: import prompt-mode `reason: "error"` semantics into VS Code

**Source and mechanism.** Copilot CLI 1.0.78 explicitly fires once per completed prompt-mode turn with `complete` or `error`; 1.0.92 places the event after Stop-hook continuations (E-COPILOT-CLI-MODES).

**Assumptions, participants, and costs.** This would require the VS Code interactive host to run the same one-prompt lifecycle. It instead retains a resumable chat and has host-specific error/idle and UI lifecycles. ACP 1.0.122 already provides a counterexample to transferring one mode's behavior to another. No implementation cost can remove that premise mismatch.

**Disposition.** **Exclude for this selection (`X-PROMPT-MODE-SESSION-END-FOR-VSCODE`).** Reopen only if the target changes to a named prompt-mode runtime/version and the exact failure is reproduced there. This exclusion is limited to the VS Code composition and says nothing against prompt mode itself.

## Evidence and search limits

- Primary sources were fetched through `web_search` and read as scoped result passages. Direct `webfetch` and Browser access were denied by the background permission environment, so the linked papers deliberately identify excerpt rather than whole-file coverage.
- Moving-`main` passages are labeled as such. Immutable or versioned anchors include full VS Code tree 994891784e3db89cc0613525642fc79f25b29386, PR merge commits 99a7b4b0842dca767b056a303efa2412edfa16d8, bc9ab02681fa12d2a26f42bb8703a73802ecf166, and d9ea9f8d74e383f7a738cd4f8f13c8e748d57ca5, SDK tree 477834f8, CLI releases 1.0.25/1.0.78/1.0.92/1.0.122, and VS Code 1.111.0/1.145.0 observations.
- No fetched source reports the owner's exact unsigned `read_agent` / `thought_signature` failure together with `sessionEnd`, its reason, raw payload, and timing. Searches covered official hook docs, SDK lifecycle/types/disposal/E2E code, VS Code Agent Host implementation and issues, VS Code closure/disposal tests and docs, and CLI release/issue mode variations. This is an evidence gap, not a claim that no such observation exists anywhere.
- No tests or live reproductions were run, as required by this dispatch. No owner notebook, critical path, requirements, queue, handoff, or existing paper was edited.

## Remaining empirical obligations

### A. Exact failed-turn trace

Run the exact failure on the intended Windows VS Code build and record VS Code, Copilot Chat/extension, Copilot SDK/runtime, Gemini model, harness (Local versus Copilot Agent Host), hook configuration, and OS. Confirm that the reproduction is the stated unsigned `read_agent` rejection, not a generic model error.

Log raw stdin and both wall-clock and monotonic timestamps for `errorOccurred`, `sessionStart`, `sessionEnd`, `agentStop`, `userPromptSubmitted`, `preToolUse`, `postToolUse`, plus Agent Host `session.error` and `session.idle`. Preserve each event's complete payload, runtime session ID, host chat resource/turn ID where available, process instance, and SDK-session generation. Start before the first error and continue beyond the measured retry window and the candidate quiet period.

The trace must answer:

1. Does `sessionEnd` occur at all before manual `Continue`?
2. If so, is it after the final matching error and failed-execution idle, or after an intermediate retry, normal root `end_turn`, outer completion, disposal, or no event?
3. Is `reason` actually `error`? What are `finalMessage`, `error`, and their runtime types if present? Does the command-hook payload differ from the SDK callback payload?
4. What is the delay from each matching error and from terminal idle to `sessionEnd`? Is the delay compatible with the quiet period rather than a substitute for it?
5. Does `Continue` resume the same conversation/session ID, and does a new `sessionStart` or SDK-session generation follow?

### B. Required controls

Capture the same fields for:

- a normal successful turn, to identify non-error `sessionEnd` behavior;
- a recovered retry, to ensure an early `sessionEnd` is not mistaken for terminal failure;
- a still-running turn and a turn with a live background subagent, to reproduce the issue-322230 timing distinction;
- repeated failures in one chat and concurrent independent chats, to test episode and identity disambiguation;
- a turn with no subsequent prompt before explicit SDK disconnect, to separate failure timing from disposal timing.

A candidate can be upgraded only from `reason: "error"` evidence that is specific to the failed execution. A `complete`, `user_exit`, normal-turn, or unrelated disposal event cannot count. Recovered and running controls must not produce a send.

### C. Closure and disposal matrix

For both a normal and a failed session, independently exercise close tab, hide view, navigate away, Mark as Done/archive, safe test-fixture deletion, explicit SDK disconnect/dispose, idle unsubscribed resource release, Agent Host shutdown, and `/clear` only where supported. Treat process crash separately because SDK docs do not guarantee the hook then.

For each cell record whether the conversation remains reopenable, whether the SDK object was destroyed, whether `sessionEnd` fired, its reason and full payload, and the delay from the action. Do not infer chat closure from an SDK disconnect or infer SDK destruction from closing a tab.

### D. Windows and identity gates

The current E2E known-issue inventory says Copilot client-pushed plugin hooks do not write their expected logs on Windows. The reproduction must therefore demonstrate hook delivery on the intended Windows build rather than cite the disposal fixture as proof.

Finally, join the hook's runtime `sessionId` to the extension-addressable failed chat or establish an active-chat confirmation. If identity remains ambiguous with multiple chats, the result is no-send and belongs to Q-SESSION-SAFETY, not a successful `sessionEnd` bridge.

### Minimum evidence needed to reopen the exclusion

A narrow corroborating burst-end signal can be reconsidered only when a version-matched trace shows `sessionEnd(reason: "error")` after the last matching error and failed-execution terminal activity, not after each recoverable error or normal `end_turn`; recovered/running controls do not produce an accepted event; disposal causes are separately identified; and session identity is safe. Even then, the independent activity-free quiet period remains mandatory. Nothing less would establish R-FAILED-TURN.

## Answer and proposed notebook entries

### Answer

`sessionEnd` is **unusable as the currently established R-FAILED-TURN terminal-turn event**. Standalone SDK semantics make it a disconnect/dispose event, not a per-turn event. VS Code host evidence is not interchangeable with that rule: failure handling uses `session.error` then `session.idle`, while a reported normal Agent Host `sessionEnd` preceded outer turn completion. It is not only a chat-closure hook either; closing a tab retains the conversation and older/current host evidence does not guarantee any hook. `reason: "error"` means session error unless a specific mode says otherwise; prompt-mode's failed-turn mapping does not transfer to VS Code. Its timestamp, reason, and runtime session ID can support diagnostics, but they do not establish the owner's failed-turn boundary, recovery state, quiet period, or safe chat destination.

### Proposed settled entries

- **S-SESSION-END-LIFECYCLE-IS-HOST-DEPENDENT** — Standalone SDK `onSessionEnd` belongs to runtime-session teardown; interactive CLI, prompt/piped mode, ACP, VS Code Local, and VS Code Copilot Agent Host have different lifecycle mappings. VS Code chat close, UI disposal, SDK disconnect, and permanent deletion are different events. Limit: the owner's exact model-call failure still lacks a version-matched hook capture. Reopen on new versioned implementation or observation evidence (E-SDK-SESSION-LIFECYCLE, E-VSCODE-TURN-SEMANTICS, E-VSCODE-CLOSURE-DISPOSAL, E-COPILOT-CLI-MODES).
- **S-SESSION-END-PAYLOAD-IS-NOT-TURN-IDENTITY** — Command `sessionEnd` supplies runtime session ID, timestamp, working directory, and reason; SDK callback forms can add final message/error and invocation identity. They do not supply host turn ID, `errorContext`, or an extension chat resource. `reason: "error"` describes session termination unless a specific runtime contract maps it to a failed one-turn run. Limit: raw payload on the target VS Code version remains unobserved (E-COPILOT-HOOK-PAYLOAD, E-SDK-SESSION-LIFECYCLE).

### Proposed excluded entries

- **X-SESSION-END-AS-FAILED-TURN** — Excluded as the established Step 6/R-FAILED-TURN bridge for the exact VS Code rejection. It fails the evidence condition, not a universal possibility test. Reopen only under the minimum evidence conditions above (E-VSCODE-TURN-SEMANTICS, E-VSCODE-CLOSURE-DISPOSAL).
- **X-SESSION-END-TIMESTAMP-AS-QUIET-START** — Any-reason timestamps do not distinguish failure from success, user exit, normal agent stop, or resumable resource teardown and can precede outer turn completion. Reopen only on a versioned terminal-boundary contract with recovered/running controls (E-VSCODE-TURN-SEMANTICS, E-COPILOT-HOOK-PAYLOAD).
- **X-SESSION-END-AS-CHAT-CLOSURE** — Tab close/navigation/archive does not necessarily dispose the backend, and SDK disconnect does not necessarily end the durable conversation. This exact composition cannot recover the owner's still-open failed chat. Reopen only for a separately defined destructive action with documented semantics, without treating that as R-FAILED-TURN evidence (E-VSCODE-CLOSURE-DISPOSAL).
- **X-PROMPT-MODE-SESSION-END-FOR-VSCODE** — Prompt/piped 1.0.78's per-completed-turn `error` mapping and 1.0.92's post-continuation timing are mode-specific and cannot be imported into interactive VS Code. Reopen only if the target changes to that named runtime surface (E-COPILOT-CLI-MODES).

### Proposed candidate entries

None. All four examined bridges are excluded in their exact current forms. The only future possibility is a narrow, empirically revalidated `errorOccurred`-plus-`sessionEnd(reason: "error")` corroborating signal, and it is not promoted to a candidate while its required target observation is absent.

### Proposed evidence entries

Integrate E-SDK-SESSION-LIFECYCLE, E-COPILOT-HOOK-PAYLOAD, E-VSCODE-TURN-SEMANTICS, E-VSCODE-CLOSURE-DISPOSAL, and E-COPILOT-CLI-MODES at **reviewed** level, with each capture's moving-branch, missing-version, missing-payload, and user-report limits intact.
