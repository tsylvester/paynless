# Q-CHAT-SUBMISSION working record

## Selection and bounds

- Area: `copilot-gemini-auto-continue`, backward-chain Step 2, existing-chat `Continue` submission.
- Question: which VS Code command or API submits `Continue` into the existing GitHub Copilot agent chat in Agent mode while keeping its session; whether `workbench.action.chat.open` with `{ query, isPartialQuery: false }` really submits; exact arguments, view-state requirements, versions, and resource/ID targeting.
- Requirements used: R-CHAT-SUBMISSION and P-SUBMIT-COMMAND. Multiple-session and hidden-view behavior is covered only where it changes this submission bridge; Q-SESSION-SAFETY owns destination identity and the full matrix.
- The notebook and critical path had no settled reasoning, candidates, exclusions, or evidence entries when this run began. No settled or excluded entry was reopened.
- Method: fetched and examined implementation, checked-in tests, interface declarations, and a versioned third-party extension composition. No tests, application runs, dispatched agents, or commits were performed.

## Source and version ledger

| Proposed evidence ID | Exact primary source | Passages examined | Level and limit |
| --- | --- | --- | --- |
| E-chat-open-implementation | `microsoft/vscode@e8db8ed841340908b39db8e1be8da6dc162fa45f`, package version 1.131.0; `chatActions.ts` and `chatWidget.ts` | `IChatViewOpenOptions`; `OpenChatGlobalAction.run`; mode switching; `ChatWidget.acceptInput`/`_acceptInput`; final `sendRequest` | **reviewed** implementation. Shows submission path and session/mode arguments; not a live Copilot result. Capture: [VS Code 1.131.0 chat-open implementation](../../../papers/q-chat-submission-vscode-1.131.0-chat-open-implementation.md). |
| E-chat-target-implementation | Same commit and package version; `chatSessions.contribution.ts`, `chatUri.ts`, `chatServiceImpl.ts` | Contribution registration; `openSessionWithPrompt.${contribution.type}`; local-contribution distinction; local resource encoding; acquire/load path | **reviewed** implementation. Establishes a contributed-type resource-targeted command, not a built-in-local registration or Agent-mode preservation. Capture: [VS Code 1.131.0 session targeting](../../../papers/q-chat-submission-vscode-1.131.0-session-targeting.md). |
| E-chat-open-api-test | `microsoft/vscode@b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`, stable package version 1.151.0; built-in Copilot Chat 0.79.0; `chat.test.ts` and `chat.ts` | Two checked-in history tests; widget-service destination/reveal documentation; skipped `blockOnResponse` tests; version manifests | **reviewed** checked-in test/interface source, not test output. The suite says it is flaky with built-in Copilot and the blocking tests are skipped. Capture: [VS Code 1.151.0 API test](../../../papers/q-chat-submission-vscode-1.151.0-chat-open-api-test.md). |
| E-copilot-monitor-composition | `nanoleft-gh/copilot-monitor@extension-v2.1.0`, extension 2.1.0, engine `^1.125.0`, README requirement VS Code 1.128+; `chatBridge.ts`, manifest, README, unit test | Runtime command probing; targeted-local preference; focus/confirm fallback; local URI construction; manual same-panel instructions; missing `sendPrompt` test | **reviewed** third-party implementation. Does not establish which branch exists in a Microsoft build or prove a before/after Agent-mode session. Capture: [Copilot Monitor 2.1.0 composition](../../../papers/q-chat-submission-copilot-monitor-2.1.0-session-composition.md). |

No first-release or minimum-version claim is made. The implementation conclusions are pinned to 1.131.0; the checked-in same-history demonstration and bundled Copilot version are pinned to 1.151.0/0.79.0; the third-party composition is pinned to its 2.1.0 tag.

## Source claims, kept separate from deductions

### `workbench.action.chat.open`

From E-chat-open-implementation:

1. `IChatViewOpenOptions.query` is a required string when the options object is used. `isPartialQuery?: boolean`, `mode?: ChatModeKind | string`, and `blockOnResponse?: boolean` are optional. A string argument is normalized to `{ query: stringArgument }`.
2. The action begins with `widgetService.lastFocusedWidget`; for the primary open action (`this.mode` absent), it calls `revealWidget()` when that condition is evaluated. If no widget results, it returns without submitting.
3. With a truthy `query` and `isPartialQuery: true`, it calls `setInput(query)` and does not call `acceptInput`. With false or omitted `isPartialQuery`, it waits for a view model if needed, waits for the default agent for the current mode, sets the query, and calls `acceptInput()`.
4. `acceptInput()` reaches `chatService.sendRequest(this.viewModel.sessionResource, input, options)`. The options include the widget's current `modeKind` and `modeInfo`. This call does not create a new session.
5. An explicit `mode` is resolved against the widget's modes and passed through `handleSwitchToMode`. When source and destination mode kinds are equal, `handleModeSwitch` returns `{ needToClearSession: false }`. Some Edit transitions with existing requests can instead execute `workbench.action.chat.newChat`.
6. The default path focuses the input and returns `undefined`. `blockOnResponse` is the separate opt-in path that awaits a response/terminal condition. In the examined 1.131.0 default immediate-send path, `setInput(query)` replaces the input contents before acceptance.

From E-chat-open-api-test:

1. The 1.151.0 checked-in `participant and slash command history` test first opens a Local chat, then invokes `chat.open` twice with only `{ query: '@participant /hello friend' }`. It expects the second participant request to contain two history entries and the first participant/command in history.
2. The `isolated participant history` test similarly expects a participant's second `chat.open` request to see its own earlier request/response. These tests establish intended immediate submission with retained local history; neither checks a Gemini model, Agent-mode kind, or a session resource directly.
3. `IChatWidgetService.lastFocusedWidget` is documented as the most recently focused widget and warns callers to prefer `getWidgetBySessionResource` for multiple widgets. `revealWidget` reveals a registered/last-active widget **or creates a new chat if necessary**. The internal service separately has `openSession(sessionResource, ...)`, documented as retaining the model while moving between widgets.
4. The default-nonblocking test is skipped along with the other `blockOnResponse` tests. No passing result for those skipped tests is claimed here.

### Resource-targeted `openSessionWithPrompt`

From E-chat-target-implementation:

1. Each registered `chatSessions` contribution gets a command named `workbench.action.chat.openSessionWithPrompt.${contribution.type}`. The argument shape is `{ resource: UriComponents; prompt: string; attachedContext?: IChatRequestVariableEntry[] }`.
2. The action revives `resource`, calls `acquireOrLoadSession(resource, ...)`, and calls `chatService.sendRequest` with that same `sessionResource` and `chatOptions.prompt`. This is targeting by session resource, not by a bare string ID and not by last focus.
3. The shown send options are `{ agentIdSilent: type, attachedContext }`; the command argument has no `mode`. It awaits a queued request or the sent response's `responseCompletePromise`. Its implementation uses the chat service directly rather than revealing a chat widget, so the examined path has no visible-view prerequisite.
4. The extension-point handler only processes extensions enabled for proposed `chatSessionsProvider`. Built-in `local` is expressly documented as an example of a session type with no contribution entry. Therefore this registration does not prove that `workbench.action.chat.openSessionWithPrompt.local` is registered for the ordinary built-in Copilot chat.
5. A local session resource has scheme `vscode-chat-session`, authority `local`, and path `/<base64url(sessionId)>`. This is an encoding rule only; it does not map the hook's `sessionId` to a VS Code session.

### Third-party composition

From E-copilot-monitor-composition:

1. Copilot Monitor 2.1.0 calls `vscode.commands.getCommands(true)` and uses `workbench.action.chat.openSessionWithPrompt.local` only if the running build lists it. Otherwise it focuses the intended resource and invokes `workbench.action.chat.open` with `{ query: prompt }`.
2. Its focus fallback tries `_chat.voice.switchToSession` and polls `_chat.voice.getCurrentSession` for resource equality, then has an editor/open-in-sidebar fallback. The voice bridge is conditional on `agents.voice.enabled`; failures throw rather than proving a send.
3. Its manifest declares no `enabledApiProposals`, and its README supplies a manual same-panel check. Its unit test does not exercise `sendPrompt`, and no captured result records before/after resource and mode. It is evidence of a concrete composition and runtime-availability guard, not evidence that the local targeted branch is always present.

## Candidate bridge A — confirmed active Agent chat plus `chat.open`

**Source and exact invocation.** E-chat-open-implementation and E-chat-open-api-test support this candidate:

```ts
await vscode.commands.executeCommand('workbench.action.chat.open', {
	query: 'Continue',
	isPartialQuery: false,
});
```

If, and only if, the caller has already established that the selected widget is the intended Agent-mode chat, omitting `mode` avoids a mode transition and uses that current Agent mode. An explicit `mode: 'agent'` is also accepted by the interface and is session-retaining in the Agent-to-Agent case, but it is not an unconditional same-session safeguard.

**Mechanism and participants over the lifecycle.**

| Lifecycle event | Local extension | VS Code widget service/action | Chat widget/model | Copilot participant |
| --- | --- | --- | --- | --- |
| Before invocation | Holds `Continue`; Q-SESSION-SAFETY must have confirmed the intended destination and Agent mode. | Holds last-focused/registered widget state. | Holds the existing `viewModel.sessionResource`, current Agent `modeKind`/`modeInfo`, and any draft. | Existing conversation is failed/idle; this candidate does not classify that state. |
| Reveal | Awaits command execution. | Uses last-focused/registered state and calls `revealWidget`; a hidden view is revealed. If no widget can be supplied, the action returns. | The intended existing widget must be the one returned for session retention. | No new request yet. |
| Submit | Supplies query and false partial flag. | Waits for view model/default agent, sets `Continue`, calls `acceptInput`. | Sends to `viewModel.sessionResource` with current mode information. | Receives a new user request in the retained conversation. |
| Return | Receives the default `undefined` result, not a delivery receipt. | Focuses input; unless `blockOnResponse` is requested, does not use the response-wait path. | Response proceeds independently. | Subsequent activity must be observed separately if confirmation is needed. |

**Assumptions.** The intended existing chat is the selected/last-active widget; it is already in Agent mode; it is not read-only or blocked by another pre-send branch; no send is attempted when destination is unconfirmed. Session mapping and quiet-period classification remain outside this question.

**Costs and failure cases examined.**

- **Several sessions/widgets:** last-focused is not an ID. It can be the wrong destination, so this candidate is invalid without Q-SESSION-SAFETY's activation/confirmation step.
- **Hidden view:** reveal is part of the command path. This is not a headless/no-focus send; focus and visibility can change.
- **No prior widget:** no widget means no send, while `revealWidget` can create a new chat when necessary. The command must not be treated as proof that an existing session was retained when no existing widget was confirmed.
- **Draft:** the examined default path replaces the input with `Continue`. This candidate does not claim to preserve an unsent draft.
- **Mode:** Agent-to-Agent does not clear. Forcing Agent during a covered Edit transition can create a new chat, so `mode: 'agent'` must not be used blindly to satisfy session retention.
- **Delivery:** `undefined` is not evidence that a model accepted or completed the request. Other widget guards/pre-send branches can return without a request.

**Cases supporting the bridge.** The implementation shows immediate `acceptInput` and same-resource/current-mode send. The 1.151.0 checked-in tests show two successive commands retaining conversation history. Together these cover submission and same-conversation retention; Agent-to-Agent retention follows from the mode-switch implementation, not from the tests.

## Candidate bridge B — resource-targeted contributed-session command

**Source and exact invocation pattern.** E-chat-target-implementation supports the following only for a registered contribution type:

```ts
await vscode.commands.executeCommand(
	`workbench.action.chat.openSessionWithPrompt.${contributionType}`,
	{
		resource: targetSessionUri,
		prompt: 'Continue',
	},
);
```

`targetSessionUri` is a `vscode.Uri`/`UriComponents`-compatible value, revived by the workbench. Optional `attachedContext` is available but unnecessary for `Continue`.

**Mechanism and participants.** The extension supplies a resource and prompt; the contribution-specific action acquires or loads that exact session; the chat service sends the prompt to the same resource; the action waits for queued/sent completion and releases the acquired reference. No chat view is revealed by this implementation, so hidden-view and multiple-session cases are addressed structurally by the resource rather than focus.

**Assumptions.** The contribution and command are registered and enabled; the caller has the correct session resource; the provider can acquire/load it; the caller does not require this command to set or prove local Agent mode. The hook-ID-to-resource mapping remains Q-SESSION-SAFETY's work.

**Costs and cases examined.** The command waits for response completion, unlike the default `chat.open` path. It has no `mode` argument and does not use the widget's current `modeKind`/`modeInfo` path. Wrong/unloadable resource behavior was not established in this run and must not be guessed. This is strong evidence for contributed resource types, not a generic public typed API for every Copilot chat.

**Built-in-local failure.** The examined registration is contribution-driven while built-in `local` has no contribution entry. Consequently `openSessionWithPrompt.local` cannot be promoted from the generic pattern alone. Copilot Monitor's runtime probe is the correct caution, not proof of availability. A local variant requires a separate registration observation plus same-local-Agent-mode evidence.

## Candidate bridge C — conditional target/focus composition from Copilot Monitor

The 2.1.0 third-party implementation supplies a composition rather than a new submission primitive: enumerate commands; use a targeted local command only if present; otherwise activate/confirm the intended resource, then call `chat.open`. Its participants and costs add the voice bridge's `agents.voice.enabled` precondition, polling, and possible editor/sidebar UI movement to Candidate A. Its fallback throws when no activation route exists. This is useful evidence for Q-SESSION-SAFETY but does not supersede that question or prove its targeted branch ran.

## Deductions from the examined sources

1. **The preferred command is a submit operation, not merely an opener or input filler.** `isPartialQuery: false` (or its omission) selects the `acceptInput` branch. The checked-in repeated-request history tests are consistent with that implementation.
2. **The existing session is retained when the returned widget is already the intended Agent-mode chat.** The request uses that widget's existing `viewModel.sessionResource` and current mode information, and Agent-to-Agent mode selection does not invoke New Chat. This is an implementation deduction corroborated by history tests, not a Gemini runtime observation.
3. **The safest Step 2 invocation omits `mode` after destination/mode confirmation.** Adding `mode: 'agent'` is valid and harmless in the already-Agent case, but unnecessary there and potentially session-replacing in an Edit transition.
4. **`chat.open` does not answer resource targeting.** Its destination is focus/reveal based. The separate contribution command is resource-targeted and view-independent, while internal `IChatWidgetService.openSession` is a resource-targeted reveal primitive but not a public extension submission API.
5. **Step 2 and Step 3 remain separable.** Candidate A can close the submission mechanism for a confirmed active Agent chat without claiming that the failed session has been mapped or confirmed. Step 3 must prevent invocation when the destination is ambiguous.
6. **No examined source establishes a stable, typed public VS Code extension API that submits to an arbitrary built-in-local chat by bare ID.** The established extension-callable mechanisms are workbench commands; the resource-targeted command is contribution-specific, and the direct widget/chat services are internal. This is not a claim that no such API exists anywhere.

## Exact failures and missing evidence

- No live `Continue` was sent in this run. A before/after capture of submitted text, `sessionResource`, Agent mode, and absence of a replacement chat on VS Code 1.151.0/Copilot 0.79.0 with Gemini is still absent. The queue permits examined implementation evidence, so this is a stated residual rather than a silent upgrade to runtime proof.
- The checked-in history suite is marked flaky with built-in Copilot; its `blockOnResponse` tests are skipped. This research did not execute either test and does not report a pass.
- No Microsoft source examined here registers `workbench.action.chat.openSessionWithPrompt.local` for built-in Local chat, and no runtime `getCommands(true)` result was captured for the owner's build. Its availability and local Agent-mode semantics are unresolved. It must not be the settled construction.
- For contributed `openSessionWithPrompt` commands, no versioned before/after Agent-mode demonstration was examined. The implementation proves same-resource submission, but the command has no mode argument. Its applicability to the owner's exact chat type requires identifying that type and its mode semantics.
- The behavior for a nonexistent, wrong-type, or unloadable resource passed to `openSessionWithPrompt` was not traced to a terminal result. No claim is made that it fails safely or cannot address another model.
- A default `chat.open` result of `undefined` is not a send receipt. If the extension needs proof of acceptance rather than invocation, another observation is required; this question does not supply it.
- The examined default immediate-query path replaces the current input. No draft-preserving argument is included in the established 1.131.0/1.151.0 construction, and none is assumed.
- Full multiple-session/hidden-view safety, hook `sessionId` mapping, active-chat confirmation, and no-send behavior remain assigned to Q-SESSION-SAFETY. This run establishes only the submission-specific consequences: focus-based `chat.open` can reveal/focus or create, while the contributed resource command does not require a visible view.

## Answer

**Use `workbench.action.chat.open` with `{ query: 'Continue', isPartialQuery: false }` after Q-SESSION-SAFETY has activated and confirmed the failed existing chat in Agent mode.** In the examined 1.131.0 implementation, false/omitted `isPartialQuery` calls `acceptInput`; the widget sends `Continue` to its existing `viewModel.sessionResource` with its current mode. The 1.151.0 checked-in API tests corroborate immediate submission with retained local history. It is not merely a populate/open operation.

Do not add `mode` when the confirmed chat is already in Agent mode: omission preserves that mode without entering mode-switch logic. `mode: 'agent'` is a valid optional argument and retains the session in the Agent-to-Agent case, but it is not a universal guarantee because covered Edit transitions can invoke New Chat. Do not use the command's default `undefined` result as a delivery receipt.

The view-state boundary is exact: the command operates on the last-focused/revealed widget, reveals a hidden view, focuses input, returns without sending if no widget is obtained, and can create a new chat if no existing widget was established. It replaces the current input in the examined default path. With several sessions it does not target by ID, so an unconfirmed invocation is unsafe. The session-safety bridge is still required even though the submission mechanism is established.

For resource targeting, VS Code 1.131.0 also implements `workbench.action.chat.openSessionWithPrompt.${contribution.type}` with `{ resource: UriComponents, prompt: 'Continue', attachedContext? }`. It acquires/loads and sends to that resource without using the visible widget and waits for completion. This is established for registered contributed session types, not as a universal local-Copilot API. Built-in `local` has no contribution entry in the examined source, and `openSessionWithPrompt.local` remains unverified for the owner's chat; no stable public typed submit-by-bare-ID API was established.

**Step 2 disposition:** the submission bridge is established for a confirmed existing Agent-mode chat through Candidate A. This does not close Step 3, does not prove a Gemini runtime trace, and does not promote the conditional local targeted command.

## Proposed candidate entries

| ID | Candidate and disposition |
| --- | --- |
| C-confirmed-active-chat-open | **Recommended Step 2 construction.** After destination/mode confirmation, call `chat.open` with `query: 'Continue'` and `isPartialQuery: false`, omitting `mode`. Sources E-chat-open-implementation/E-chat-open-api-test; mechanism, participants, assumptions, costs, hidden/no-widget/multi-session/draft/delivery cases are in Candidate bridge A. Reopen if the implementation stops using the existing resource/current mode or a versioned runtime test contradicts retained Agent-session submission. |
| C-contributed-session-targeted-prompt | **Established only for registered contributed types.** Use `openSessionWithPrompt.${contribution.type}` with `resource` and `prompt`. Source E-chat-target-implementation; direct service acquire/load/send, hidden-view independence, resource-mapping prerequisite, completion wait, missing mode argument, and wrong/unloadable-resource evidence gap are in Candidate bridge B. Do not transfer this conclusion to built-in Local without new evidence. |
| C-runtime-probed-target-then-open | **Third-party composition candidate, subordinate to Q-SESSION-SAFETY.** Probe `getCommands(true)`; conditionally use a targeted local command, otherwise activate/confirm then `chat.open`. Source E-copilot-monitor-composition; voice-setting precondition, polling/UI costs, throws, and missing automated proof are in Candidate bridge C. It is not proof that `openSessionWithPrompt.local` exists. |

## Proposed settled-reasoning entries

| ID | Conclusion | Limit and reopening condition |
| --- | --- | --- |
| S-chat-open-submits-existing-agent | `workbench.action.chat.open` with `{ query: 'Continue', isPartialQuery: false }` submits through `acceptInput` into the selected existing chat; the send uses that widget's `viewModel.sessionResource` and current mode. A confirmed Agent-mode chat therefore retains its Agent session, corroborated by 1.151.0 checked-in retained-history tests. | Valid only when Q-SESSION-SAFETY has confirmed the selected existing Agent chat. The command reveals/focuses, can create when no existing widget is established, replaces the examined input, and returns no default delivery receipt. Reopen for contrary implementation/versioned runtime evidence or a changed destination/mode premise. |
| S-contributed-open-session-with-prompt-targets-resource | In VS Code 1.131.0, `workbench.action.chat.openSessionWithPrompt.${contribution.type}` accepts `{ resource, prompt, attachedContext? }` and sends to the revived/acquired resource without a visible-view prerequisite. | Contribution registration and correct resource are required; mode is not established, and wrong/unloadable-resource behavior is unexamined. It supplies no built-in-local registration or hook-ID mapping. Reopen with contrary implementation evidence or a versioned demonstration changing these limits. |

## Proposed exclusion entries

| ID | Exact failed instance | Requirement failure and reopening condition |
| --- | --- | --- |
| X-partial-query-for-auto-continue | `workbench.action.chat.open` with `{ query: 'Continue', isPartialQuery: true }`. | It calls `setInput` without `acceptInput`, so it does not submit as R-CHAT-SUBMISSION requires. Reopen only if the desired operation changes to preparing a user-reviewed draft. |
| X-unconditional-mode-force-for-session-retention | Adding `mode: 'agent'` as an unconditional same-session guarantee. | The interface accepts it and Agent-to-Agent does not clear, but examined Edit transitions can invoke New Chat. Use only after Agent-mode confirmation or omit `mode`; reopen if mode switching is proven session-preserving for the actual source mode/state. |
| X-assumed-local-targeted-command | Settling on `workbench.action.chat.openSessionWithPrompt.local` solely because the contribution command pattern and Copilot Monitor's conditional branch exist. | Built-in Local has no contribution entry in the examined Microsoft source, and no runtime registration or local Agent-mode before/after demonstration was obtained. Reopen with separate registration evidence plus a versioned same-resource/Agent-mode submission demonstration. This excludes the assumption, not the whole command family. |
| X-unconfirmed-last-focused-send | Calling `chat.open` for recovery merely because some chat was most recently focused. | Last focus is not failed-session identity and can send to the wrong session, violating R-SESSION-SAFETY. Reopen only when Q-SESSION-SAFETY supplies destination confirmation or a supported unambiguous case. |

## Proposed evidence entries

| ID | Primary source and level | Evidence and use |
| --- | --- | --- |
| E-chat-open-implementation | **Reviewed** `microsoft/vscode@e8db8ed841340908b39db8e1be8da6dc162fa45f`, 1.131.0; [capture](../../../papers/q-chat-submission-vscode-1.131.0-chat-open-implementation.md). | Exact `chat.open` arguments, partial/immediate branches, reveal/focus behavior, mode-clear boundary, and same-resource/current-mode `sendRequest`. |
| E-chat-target-implementation | **Reviewed** same commit/version; [capture](../../../papers/q-chat-submission-vscode-1.131.0-session-targeting.md). | Exact contributed resource-targeted command and arguments, no-view direct send, completion wait, local-resource encoding, and missing built-in-local registration inference. |
| E-chat-open-api-test | **Reviewed** `microsoft/vscode@b0a88f1ae0e77a6c2f8c67a67ff4f514ab307a97`, 1.151.0/Copilot 0.79.0; [capture](../../../papers/q-chat-submission-vscode-1.151.0-chat-open-api-test.md). | Checked-in repeated `chat.open` history demonstrations and widget-service warnings. Not runtime output; flaky-suite and skipped-blocking-test limits retained. |
| E-copilot-monitor-composition | **Reviewed** `nanoleft-gh/copilot-monitor@extension-v2.1.0`; [capture](../../../papers/q-chat-submission-copilot-monitor-2.1.0-session-composition.md). | Versioned third-party command probe, target/focus/open composition, conditional voice bridge, and explicit missing `sendPrompt` automated demonstration. |
