# Q-ALTERNATIVE-CONTINUATION — VS Code Agent Host `read_agent` path primary-source capture

## Identity, acquisition, and scope

- **Sources:**
  - `microsoft/vscode` issue/closed PR record **323380**, “agentHost: handle all Copilot system notifications,” created 2026-06-29, updated 2026-08-13.
  - `microsoft/vscode` issue/closed PR record **318511**, “Agent Host Copilot CLI: Support async shell completion notifications,” created 2026-05-27, updated 2026-07-14.
  - `microsoft/vscode` pull request **340194**, “chat: support background execution for runSubagent,” **open**, created 2026-10-07.
  - `microsoft/vscode` current-`main` `copilotAgentSession.ts`, moving and unversioned.
- **Primary URLs:**
  - https://github.com/microsoft/vscode/issues/323380
  - https://github.com/microsoft/vscode/issues/318511
  - https://github.com/microsoft/vscode/pull/340194
  - https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts
- **Access:** relevant text was obtained and read through `web_search`; direct fetch was denied. These sources establish the host's system-initiated notification/turn mechanisms, not the owner's exact unsigned Gemini payload. PR 340194 is not treated as shipped.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Idle subagent notification can synthesize a turn and call `read_agent`

From closed record 323380:

> - handle every current Copilot SDK `system.notification` kind
> - support `agent_idle` so async multi-turn subagents resume through the existing system-initiated turn path, using the agent ID in labels
> - keep inbox and instruction-discovery notifications passive, and use `assertNever` so new notification kinds fail type-check until handled

> - live Agents-window validation with a background agent becoming idle and automatically resuming to call `read_agent`

Its review text states:

> - Introduce `startsTurn` on translated notifications so passive notifications only render within an active turn, while `agent_idle`/completion notifications can synthesize a system-initiated turn.

From current-`main` `copilotAgentSession.ts`:

> // A turn-starting notification is an authoritative new root boundary,
> // even though it completes without an assistant.turn_start event.
> this._dropLateRootTurnEvents = false;
> this._failedExecutionIdlePending = false;
> const turnId = generateUuid();
> this.resetTurnState(turnId);

**Capture note:** this supports the owner's idle-wakeup path structurally. It does not reveal the signature metadata on the resulting `read_agent` call and is moving-source evidence, not an exact-version failure trace.

## Shell completion uses the same system-initiated follow-up family

From closed record 318511:

> - Listen for Copilot SDK `system.notification` events from Agent Host Copilot sessions when the custom terminal tool is disabled and the SDK native shell tool is in use.
> - Translate SDK shell/background-agent completion notifications into Agent Host system notifications, covering `shell_completed`, `shell_detached_completed`, and `agent_completed`.
> - Start a system-initiated Agent Host turn when the session is idle, without sending another SDK message; the runtime already queued the follow-up work.
> - Reuse `SystemNotificationResponsePart` when a notification arrives during an active turn, so in-turn notifications do not create duplicate turns.
> - Carry the compact system-initiated label through Agent Host turn state, chat session server-request plumbing, restored history, and progress adaptation.
> - Clear completed Agent Host turn state on `session.idle` so later async completions do not attach to a stale turn.

**Capture note:** this supports the background-shell wake-up topology. It does not establish that every shell completion creates an unsigned `read_agent`; the exact outbound call still has to be captured.

## Open background-`runSubagent` PR is not a current fix

From open PR 340194:

> `runSubagent` now starts in the background by default and returns an agent ID. `mode: "sync"` keeps inline execution. The new `read_agent` tool provides status, result retrieval, explicit waiting, cancellation, and a list of agents in the current chat.

> - Updates completion state without submitting another parent request, while preserving the selected model and agent instructions.

> This ports the behavior from vscode-async-agent-patch into the TypeScript sources and regression tests. The bundle installer is not included.

**Capture note:** the open workbench PR could change the trigger being investigated, but it is open and its completion-update design is not evidence for the owner's current Copilot Agent Host path. It must not be presented as an available fix or used to erase the reproduction obligation.

## End of host-path capture

The two closed notification records corroborate system-initiated follow-up turns for idle subagents and shell completions; the open workbench PR is a separate possible future design. None supplies the missing versioned wire capture showing an unsigned host-fabricated `read_agent` and the effect of a candidate bridge on that exact request.

