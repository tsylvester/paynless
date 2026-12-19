<!-- Template: research_critical_path.md -->
# Copilot Gemini Auto-Continue Critical Path

{{#section:chain_walk}}
## Chain Walk
This is the forward walk of the notebook's backward chain, from the existing position toward automatic, bounded `Continue` submission to the failed existing chat. A closed recording rule does not close the separate empirical question of whether VS Code supplies its inputs.

| Forward order | Step | Status | Walk finding and obligation |
| --- | --- | --- | --- |
| 1 | Step 8 — Existing position | **closed** | The owner records working manual `Continue` recovery, the new-turn explanation, the hook/local-extension direction, the initial signal requirements, and the roughly 17-second CLI retry observation. These premises start the investigation; their unconfirmed VS Code equivalents are not promoted to conclusions. |
| 2 | Step 7 — Per-session error and activity records | **closed** | R-ERROR-SIGNAL supplies the specific error filter and `{ sessionId, timestamp }` append; R-ACTIVITY-SIGNAL supplies the session activity record and admitted hook families; P-HOOK-EXTENSION assigns detection to hooks. This closes only the recording bridge. Actual VS Code event emission and recovered-call observability remain open at Steps 5 and 6. |
| 3 | Step 6 — VS Code failure-event semantics | **open** | [Q-SESSION-END](scratch/copilot-gemini-auto-continue/q-session-end/scratchpad.md#answer) establishes that `sessionEnd` is unusable as the currently established R-FAILED-TURN bridge (X-SESSION-END-AS-FAILED-TURN). Standalone SDK disposal differs from VS Code host turn semantics; chat closure need not dispose the backend; `reason: "error"` is session-scoped unless a mode-specific contract says otherwise; and prompt-mode semantics cannot be imported. Q-VSCODE-HOOK-EVENTS and the exact target failure trace remain unresolved. Remaining obligations: exact-failure trace, recovery/running controls, closure/disposal, Windows delivery, session identity, and the independent activity-free quiet period ([obligations](scratch/copilot-gemini-auto-continue/q-session-end/scratchpad.md#remaining-empirical-obligations)). |
| 4 | Step 5 — Failed-turn classification | **open** | Q-FAILURE-VS-RECOVERY establishes the documented model-success-hook absence (S-DOCUMENTED-MODEL-SUCCESS-HOOK-ABSENT), R-only failed/recovered indistinguishability (S-R-ONLY-OUTCOME-INDISTINGUISHABLE), and unsafe 17-second-derived bounds (S-RETRY-WAIT-NOT-SAFE-BOUND; X-SEVENTEEN-SECOND-QUIET; X-BURST-GAP-AS-TERMINAL-PROOF), but no numeric G/Q or terminal-failure signal. C-TERMINAL-GATED-QUIET is only a candidate veto; C-AGENTSTOP-RECOVERY-VETO is conditional and outside current R inputs. A positive bridge still requires Step 6 terminal evidence, exact-version failed/tool/final-answer/still-running traces with measured G/W, final-answer outcome handling, and a submission-time non-running/destination guard ([answer](scratch/copilot-gemini-auto-continue/q-failure-vs-recovery/answer.md#answer); [empirical obligations](scratch/copilot-gemini-auto-continue/q-failure-vs-recovery/answer.md#exact-evidence-still-necessary)). |
| 5 | Step 4 — Workspace-local actor | **closed** | C-QEP-LOCAL-NODE-ACTOR/S-QEP-LOCAL-ACTOR close the local desktop actor, and C-QMT-WHOLE-ROOT-PAYLOAD-ACTOR closes the source-backed transformation construction, subject to the obligations below. Explicit VSIX/folder installation, stable observation/invocation, and no proposed API remain the local path; repository folders do not auto-load, Development Host is development-only, and host/path/engine, catch-up, partial-write, watcher lifecycle, and update limits persist. Production auto-send remains blocked by Steps 1, 3, 5, and 6 and their exact evidence ([Q-EXTENSION-PACKAGING answer][QEP-ANSWER]; [Q-MARKETPLACE-TRANSFORMATION answer][QMT-ANSWER]; S-QMT-CONTINUATION-RELEASE-GATE; X-QEP-PACKAGING-CLOSES-CHAT). |
| 6 | Step 3 — Failed-session and chat-view safety | **open** | R-SESSION-SAFETY is not met by possessing hook `sessionId` alone. Q-SESSION-SAFETY must establish an extension-addressable mapping or active-chat confirmation and define multiple-session and hidden-view behavior, including no-send behavior for an unconfirmed target. |
| 7 | Step 2 — Existing-chat `Continue` submission | **closed** | Closed only for the scratchpad's narrow bridge: after Q-SESSION-SAFETY confirms the existing Agent-mode chat, `workbench.action.chat.open` with `{ query: 'Continue', isPartialQuery: false }` and no `mode` submits through `acceptInput` using the selected widget's existing session resource and current mode (S-chat-open-submits-existing-agent; C-confirmed-active-chat-open). Limits remain focus/reveal rather than bare-ID targeting, possible new chat without an established widget, input replacement, no default delivery receipt, no live Gemini trace, and no verified built-in `openSessionWithPrompt.local`. Step 3 stays open for destination confirmation ([Q-CHAT-SUBMISSION answer](scratch/copilot-gemini-auto-continue/q-chat-submission/README.md#answer); E-chat-open-implementation; E-chat-open-api-test). |
| 8 | Step 1 — Automatic continuation | **open** | **Adapt, not production adoption yet:** C-QAC-STEP-SCOPED-WIRE-BRIDGE combines whole-step first-call sentinel semantics, passive capture/replay, and conversation/model/project scoping. C-QAC-PROXY-CONDITIONAL-PILOT and C-QAC-UPSTREAM-PR-TRACK remain conditional; AIFlowBridge is unsuitable here, Keklick lacks proven unknown-call fallback, and PR 350256 is open/unshipped (S-QAC-ADAPT-PR-MECHANISM; S-QAC-NO-ADOPT-NOW). The hook/`Continue` fallback and every existing safeguard remain mandatory when prevention is unsupported or fails. Local-episode dedup under A1–A4 and S-Q-SEND-LIMITS-SEMANTIC-IDENTITY-GAP remain. Step 1 closes only after the exact failure matrix and semantic failure/dedup obligations pass ([Q-ALTERNATIVE-CONTINUATION answer][QAC-ANSWER]; [Q-SEND-LIMITS answer](scratch/copilot-gemini-auto-continue/q-send-limits/scratchpad.md#answer)). |

- **Step 1 alternative-continuation obligations:** The full A–E matrix is mandatory before adoption or a resolved claim ([Q-ALTERNATIVE-CONTINUATION reproduction obligations][QAC-OBLIGATIONS]).
  - **Exact trigger and wire:** Pin the full environment and artifact; establish the `thought_signature`/`default_api:read_agent` negative control and manual-`Continue` control; independently capture idle/subagent and background-shell triggers; prove first/only and unknown parallel-sibling behavior, real and parallel signature preservation, active-turn boundaries, trailing/aborted streams, restart/TTL/eviction/handoff, compaction/resume/rewritten IDs, model/project/provider switches, ordered responses, and upstream-rejection fallback. A generic tool trace is insufficient (X-QAC-GENERIC-TOOL-TRACE-AS-EXACT-TRACE).
  - **Windows, remote, and continuation:** Start the pinned candidate through its production path on Windows, with proxy and actual BYOK client in the same network namespace; test remote Agent Host separately without exposing loopback. Prove no preventive-path `Continue`, unchanged chat resource/Agent mode/runtime conversation, and continuation through several tools to the orchestrator's own halt under successive and concurrent failures with no recovery cap. Exercise restart/reload and the fallback drill; one 200 or one tool call is not completion.
  - **Security, output quality, and cost:** Inspect pinned package/VSIX/source/lock and supply chain; verify no key/prompt/signature logs, loopback/no unintended exposure, and cross-chat/project cache isolation. Compare real replay versus dummy-only output for repeated/empty answers, `MALFORMED_FUNCTION_CALL`, incorrect tool arguments, and task completion. Measure latency, RSS/cache growth, upstream request count, and token charges; the bridge must add no model request.
  - **Existing fallback safeguards:** Retain A5 causal identity or complete VS Code event ordering; conservative classification and maximum hook-free interval (Q-FAILURE-VS-RECOVERY); automatic-prompt/activity correlation; durable store, writer, cursor, IDs, and restart; submission receipt/idempotency for crash uncertainty; and an empirical bound on the external observation/send race. No consecutive-send cap or reset lifecycle is permitted, and open classification, destination/no-send, session-mapping, recovery, durable-dedup, and receipt obligations still gate automatic `Continue`.

- **Step 4 transformation obligations:** Use a whole-root extension and a pristine, explicit no-overwrite initializer; validate the exact private VSIX first. Publish only after external publisher/name/OIDC, minimum-engine/internal-chat, trust/host/platform, payload, build/package/install/CI, public-support, and release-approval gates. C-QMT-NESTED-ACTOR and native contributions remain limited alternatives/supplements. Marketplace publication is not required for private use ([Q-MARKETPLACE-TRANSFORMATION answer][QMT-ANSWER]; S-QMT-PAYLOAD-SEPARATION; S-QMT-DISTRIBUTION-SEPARATION; S-QMT-PUBLICATION-PATH).

[QEP-ANSWER]: scratch/copilot-gemini-auto-continue/q-extension-packaging/scratchpad.md#answer
[QMT-ANSWER]: scratch/copilot-gemini-auto-continue/q-marketplace-transformation/scratchpad.md#answer
[QAC-ANSWER]: copilot-gemini-auto-continue-research-notebook.md#q-alternative-continuation--alternative-continuation-and-signature-fallback-methods
[QAC-OBLIGATIONS]: copilot-gemini-auto-continue-research-notebook.md#remaining-reproduction-obligations--required-before-adoption-or-resolved-claim

### Requirement, preference, and concession check
- R-ERROR-SIGNAL and R-ACTIVITY-SIGNAL have a closed recording bridge at Step 7, but their VS Code inputs remain subject to Steps 5 and 6.
- R-FAILED-TURN remains open at Step 5 and also prevents Step 1 from closing while submission or recovery classification is unresolved.
- R-CHAT-SUBMISSION remains open at Step 2; R-SESSION-SAFETY remains open at Step 3; R-SEND-LIMITS remains open at Step 1.
- P-HOOK-EXTENSION is reflected without claiming that a hook can act after failure; P-SUBMIT-COMMAND is investigated without being presumed; P-LOCAL-PACKAGING is established for the permitted local desktop actor at Step 4 through S-QEP-LOCAL-ACTOR and C-QEP-LOCAL-NODE-ACTOR: explicit local VSIX or folder installation, stable file observation and command invocation, and no Marketplace publication or proposed API, subject to the recorded host/path, version, activation, partial-write, and lifecycle limits.
- P-ALTERNATIVE-METHODS is answered as **adapt, not production adoption yet**: C-QAC-STEP-SCOPED-WIRE-BRIDGE is selected, C-QAC-PROXY-CONDITIONAL-PILOT and C-QAC-UPSTREAM-PR-TRACK remain conditional, and Step 1 remains open under the exact A–E and semantic failure/dedup obligations ([Q-ALTERNATIVE-CONTINUATION answer][QAC-ANSWER]). P-VSC-MARKETPLACE has a closed source-backed transformation bridge at Step 4 through C-QMT-WHOLE-ROOT-PAYLOAD-ACTOR: private VSIX validation and a pristine initializer precede Marketplace publication, which remains subject to external identity/OIDC, compatibility, build/install, support, and release-approval gates. Production auto-continue remains unready under S-QMT-CONTINUATION-RELEASE-GATE ([Q-MARKETPLACE-TRANSFORMATION answer][QMT-ANSWER]).
- Every open interpretation is carried by at least one queue question. No requirement has an accepted residual, no preference is treated as a hard requirement, and no concluded area adds or removes an obligation.
{{/section:chain_walk}}

{{#section:what_the_walk_shows}}
## What the Walk Shows
{{/section:what_the_walk_shows}}

{{#section:construction}}
## The Construction, Stated Once
{{/section:construction}}

{{#section:open_obligations}}
## Open Obligations
{{/section:open_obligations}}

{{#section:accepted_residuals}}
## Accepted Residuals
{{/section:accepted_residuals}}

{{#section:do_not_re_propose}}
## Do Not Re-Propose
| ID | Excluded |
| --- | --- |
{{/section:do_not_re_propose}}
