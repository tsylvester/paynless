<!-- Template: research_requirements.md -->
# Copilot Gemini Auto-Continue Requirements

{{#section:gated_document}}
## Gated Document
<!-- The chain document the conclusion gates, or `milestone <name>` where the area gates that milestone's refine. -->
`technical_approach`
{{/section:gated_document}}

{{#section:objective}}
## Objective
Resolve how to enable the orchestrator to continue after the unsigned `read_agent` rejection until it reaches its own halt conditions. Evaluate adopting an existing extension or proxy and reusing its signature-preservation or fallback mechanism within `paynless`. Retain the hook/`Continue` construction as a fallback, including failed-turn confirmation, existing-chat submission with session continuity, failed-session mapping, and recovery discrimination. Establish local packaging and evaluate transforming `paynless` from a GitHub repository template into a VS Code-compatible extension suitable for Marketplace distribution.
{{/section:objective}}

{{#section:requirements}}
## Requirements
| ID | Requirement | Reading | Source |
| --- | --- | --- | --- |
| R-ERROR-SIGNAL | If the hook/`Continue` method is selected, when `errorContext` is `model_call` and `error.message` contains `thought_signature`, append `{ sessionId, timestamp }` to a signal file. | The hook detects only the stated unsigned-call failure. | [Handoff, Proposed solution 1](../background/copilot-gemini-auto-continue.handoff.md#proposed-solution) |
| R-ACTIVITY-SIGNAL | If the hook/`Continue` method is selected, record each session's last activity time with a `preToolUse`/`postToolUse` or `userPromptSubmitted` hook. | The activity signal must distinguish a retry that recovered from a turn that failed. | [Handoff, Proposed solution 2](../background/copilot-gemini-auto-continue.handoff.md#proposed-solution) |
| R-FAILED-TURN | If automatic `Continue` is selected, treat the turn as failed only when the error burst has ended and no session activity follows within a quiet period longer than the retry window. | The observed retries took about 17 seconds in total; `Continue` must not be sent into a turn that is still running. | [Handoff, Proposed solution 3](../background/copilot-gemini-auto-continue.handoff.md#proposed-solution) |
| R-CHAT-SUBMISSION | Enable the orchestrator to continue after the failure, using automatic `Continue`, an existing extension or proxy, or a reused mechanism that resolves the exact failure. | Manual `Continue` injection is a proposed solution, not a requirement per se; any method must let the continued agent reach its own halt conditions. | [Owner answer on continuation methods](../planning/concept.md#answers-to-document-questions) |
| R-SESSION-SAFETY | Determine what happens with several chat sessions open or with the chat view hidden when the selected method needs chat targeting. | If the hook session cannot be mapped to a chat, establish whether the extension can at least confirm that the active chat is the failed one. | [Handoff, Research items 2–3](../background/copilot-gemini-auto-continue.handoff.md#research-items-to-resolve) |
| R-SEND-LIMITS | For automatic `Continue` sends, send once per failure without imposing a consecutive-send cap. | The agent being continued has its own halt conditions; automatic recovery only steps it past the harness bug so it can reach those halt conditions. | [Owner answer OQ-OWNER-03](../planning/concept.md#answers-to-document-questions) |
| R-ALTERNATIVE-ADAPTATION | Evaluate adopting an existing extension or proxy when it resolves the exact failure; otherwise evaluate reusing its signature-preservation or fallback mechanism within `paynless`. | Suitability requires the exact host-injected `read_agent` path, not merely a generic claim of `thought_signature` support. | [Owner answer on alternative methods](../planning/concept.md#answers-to-document-questions) |
{{/section:requirements}}

{{#section:preferences_concessions_non_goals}}
## Preferences, Concessions and Non-Goals
| ID | Topic | Disposition | Source |
| --- | --- | --- | --- |
| P-HOOK-EXTENSION | Detection and action | Preference: detection is a hook; the action is a small local VS Code extension, because no hook runs after the failed turn. | [Handoff, Proposed solution](../background/copilot-gemini-auto-continue.handoff.md#proposed-solution) |
| P-SUBMIT-COMMAND | Chat submission | Preference to investigate `workbench.action.chat.open` with `{ query: \"Continue\", isPartialQuery: false }`; this is not yet a settled command. | [Handoff, Research item 2](../background/copilot-gemini-auto-continue.handoff.md#research-items-to-resolve) |
| P-LOCAL-PACKAGING | Extension packaging | Preference to investigate a workspace-local unpublished extension, installed from a folder, without a marketplace publish; any proposed-API requirement must be identified. | [Handoff, Research item 6](../background/copilot-gemini-auto-continue.handoff.md#research-items-to-resolve) |
| P-ALTERNATIVE-METHODS | Continuation method | Preference: adopt an existing extension or proxy if suitable, otherwise reuse its method within `paynless`; manual `Continue` injection is not mandatory. | [Owner answer on alternative methods](../planning/concept.md#answers-to-document-questions) |
| P-VSC-MARKETPLACE | Extension transformation | Accepted scope extension: convert `paynless` from a GitHub repository template into a VS Code-compatible extension available in the VS Code Marketplace where the `thought_signature` work contributes to that transformation. | [Owner answer on Marketplace transformation](../planning/concept.md#answers-to-document-questions) |
{{/section:preferences_concessions_non_goals}}

{{#section:open_interpretations}}
## Open Interpretations
| ID | Interpretation | What is undecided | Question that settles it |
| --- | --- | --- | --- |
| I-VSCODE-HOOK-EVENTS | CLI measurements show repeated `errorOccurred` events and no terminal event; VS Code treats `session.error` as the turn's end. | Knowns 2 and 3 are not confirmed in VS Code. | In VS Code, does `errorOccurred` fire six times with `errorContext: model_call`, and does `agentStop` stay silent? Confirm with logging hooks or the model-failure path in `copilotAgentSession.ts`. |
| I-SUBMIT-COMMAND | `workbench.action.chat.open` with `{ query, isPartialQuery: false }` may submit `Continue`. | The target chat, mode, session retention, multiple sessions, and hidden-view behavior are unknown. | Does the command submit into the existing agent chat in agent mode while keeping its session? Is there a command or API that targets a chat session by ID, and what happens with several sessions or a hidden chat view? |
| I-SESSION-MAPPING | The hook payload supplies `sessionId`. | Its relationship to an extension-addressable chat session is unknown. | Does `sessionId` correspond to a chat session resource or ID? If not, can the extension at least confirm that the active chat is the failed one? |
| I-FAILURE-VS-RECOVERY | Last activity and a quiet period may distinguish failure from recovery. | The first successful model call after a recovered retry may have no observable hook before the next tool call. | Which hook fires on the first successful recovered call, if any? If none fires before the next tool call, how long must the quiet period be to avoid sending `Continue` into a running turn? |
| I-SESSION-END | `sessionEnd` has reasons including `error` and might supply the missing terminal event. | It may fire only when the chat session closes. | Does `sessionEnd` fire when the turn fails, or only when the chat session closes? |
| I-EXTENSION-PACKAGING | A workspace-local unpublished extension may be sufficient. | Installation and API restrictions are unresolved. | Can an extension installed from a folder do this without marketplace publication, and does it need any proposed API? |
| I-ALTERNATIVE-METHODS | Existing extensions or proxies may prevent the failure or supply a reusable signature-preservation/fallback mechanism. | Their applicability to the host-injected `read_agent` path, subagent/background triggers, Windows, and the owner's exact VS Code/Copilot versions is unverified. | Can AIFlowBridge, Keklick, `gemini-thought-signature-proxy`, or their methods resolve the exact failure and support continuation, and should one be adopted or adapted within `paynless`? |
| I-MARKETPLACE-TRANSFORMATION | `paynless` may be transformed from a repository template into a VS Code-compatible extension suitable for Marketplace distribution. | The required repository, manifest, runtime, packaging, validation, and publication changes are not established. | What must change to produce a VS Code-compatible extension and make it available through the VS Code Marketplace, and how can the `thought_signature` work contribute? |
{{/section:open_interpretations}}

{{#section:references}}
# References
- [Owner-supplied handoff](../background/copilot-gemini-auto-continue.handoff.md)
- [Copilot/Gemini harness notes cited by the handoff](../background/copilot-gemini.md)
- [microsoft/vscode#349561](https://github.com/microsoft/vscode/pull/349561)
- [vanillagreencom/kendex#3558](https://github.com/vanillagreencom/kendex/pull/3558)
- [microsoft/vscode#350011](https://github.com/microsoft/vscode/pull/350011)
- [GitHub Copilot hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)
- [AIFlowBridge on the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=laurentOngaro.aiflowbridge)
- [Keklick Copilot Custom Endpoints on the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=keklick1337.keklick-copilot)
- [`gemini-thought-signature-proxy`](https://github.com/john-raymon/gemini-thought-signature-proxy)
{{/section:references}}
