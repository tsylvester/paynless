# Handoff: auto-continue after Copilot's unsigned `read_agent` rejection

## Problem

An orchestrator session running under a Gemini model in GitHub Copilot agent mode (VS Code) dies with this chat error:

> Sorry, your request failed. Please try again. … Reason: Failed to get response from the AI model; retried 5 times … Last error: 502 … 400 … "Function call is missing a thought_signature in functionCall parts. … function call default_api:read_agent, position 735 …" INVALID_ARGUMENT

Gemini rejects any request whose active turn holds a function call without a thought signature. The Copilot host injects unsigned `read_agent` calls that the agent cannot prevent: on an idle wake-up when a subagent completes, and when a background terminal command finishes between the orchestrator's polls. [copilot-gemini](copilot-gemini.md) documents both and the rules that avoid what can be avoided. The owner recovers by typing `Continue`, which works because a new user message starts a new turn, so the unsigned call is no longer in the active turn Gemini checks.

Goal: when this error ends a turn, send `Continue` to that chat automatically.

## Existing knowns

1. **VS Code's Copilot agent runs on the Copilot SDK runtime, which executes user hooks.** `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts` imports `SessionHooks` and `SessionEvent` from `@microsoft/copilot-sdk`; [microsoft/vscode#349561](https://github.com/microsoft/vscode/pull/349561) says "the Copilot runtime reports a failed `hook.end`". Hooks load from `.github/hooks/*.json`, `~/.copilot/hooks/`, and the `hooks` key of `.claude/settings.json`.
2. **`errorOccurred` fires for a failed model call, once per retry, with no terminal event.** Measured on Copilot CLI 1.0.91 in [vanillagreencom/kendex#3558](https://github.com/vanillagreencom/kendex/pull/3558): six payloads for one failed turn, all `errorContext: model_call, recoverable: true`, and "Copilot has no turn-failure event". The error above reports 5 retries, which matches six payloads. Its output is not consumed: the event can observe, not act.
3. **`agentStop` does not fire on a failed turn, as far as every source shows.** The [hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference) describes it as "The main agent finishes a turn" and documents only `stopReason: "end_turn"`. [microsoft/vscode#350011](https://github.com/microsoft/vscode/pull/350011) says VS Code treats a `session.error` as the end of the turn, emitting "a chat error with Try Again" and clearing the active turn. No stop hook runs on that path, so no hook can answer a failed turn with a continue prompt.
4. **Payload fields.** The event-name casing in the config selects the format. camelCase (`errorOccurred`, `agentStop`): `sessionId`, `timestamp` (number, ms), `cwd`; `errorOccurred` adds `error` (`message`, `name`, optional `stack`), `errorContext` (`"model_call" | "tool_execution" | "system" | "user_input"`), `recoverable`; `agentStop` adds `transcriptPath`, `stopReason`, `stop_hook_active`. PascalCase (`ErrorOccurred`, `Stop`) uses snake_case fields (`session_id`, `error_context`, `transcript_path`, `stop_reason`) and an ISO 8601 `timestamp`.
5. **`agentStop` output.** `{ "decision": "block" | "allow", "reason": string }`; `block` "forces another agent turn using `reason` as the prompt"; after 8 consecutive blocks the runtime ends the turn anyway.
6. **No setting retries or continues a failed request.** Neither the VS Code hooks page nor the hooks reference names one.

## Proposed solution

Detection is a hook; the action is a small local VS Code extension, because no hook runs after the failed turn.

1. **Detector: an `errorOccurred` hook.** When `errorContext` is `model_call` and `error.message` contains `thought_signature`, append `{ sessionId, timestamp }` to a signal file.
2. **Activity signal: a `preToolUse`/`postToolUse` (or `userPromptSubmitted`) hook** that records each session's last activity time, so a retry that recovered is told apart from a turn that failed.
3. **Actor: a VS Code extension.** It watches the signal file. When a burst of `thought_signature` errors ends and no activity for that session follows within a quiet period longer than the retry window (the observed retries took about 17 s in total), it treats the turn as failed and submits `Continue` to the chat through a VS Code command such as `workbench.action.chat.open` with `{ query: "Continue" }`. It sends once per failure and caps consecutive sends.

## Research items to resolve

1. **Confirm knowns 2 and 3 in VS Code, not just the CLI.** Register a logging hook for `errorOccurred` and `agentStop`, reproduce the error, and read the log: does `errorOccurred` fire six times with `errorContext: model_call`, and does `agentStop` stay silent? Alternatively read the model-failure path in `copilotAgentSession.ts` (about 830k characters; only the first ~40k have been read).
2. **The submit command.** Does `workbench.action.chat.open` with `{ query, isPartialQuery: false }` submit into the existing agent chat, in agent mode, keeping its session? Is there a command or API that targets a chat session by id? What happens with several chat sessions open, or with the chat view hidden?
3. **Mapping the hook session to the chat.** Does the hook payload's `sessionId` correspond to anything an extension can address (a chat session resource or id)? If not, can the extension at least confirm the active chat is the failed one?
4. **Telling failure from recovery.** Which hook, if any, fires on the first successful model call after a recovered retry? If none fires before the next tool call, how long must the quiet period be to avoid sending `Continue` into a turn that is still running?
5. **Session end as a signal.** Does `sessionEnd` (whose reasons include `"error"`) fire when the turn fails, or only when the chat session closes? If it fires on failure, it is the terminal event knowns 2 and 3 lack.
6. **Extension packaging.** Can a workspace-local, unpublished extension (for example installed from a folder) do this without a marketplace publish, and does it need any proposed API?
