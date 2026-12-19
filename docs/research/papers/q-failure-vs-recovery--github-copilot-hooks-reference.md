# Captured primary-source passages: GitHub Copilot hooks reference

## Identity and version

- Title: **GitHub Copilot hooks reference**
- Publisher: GitHub Docs
- Canonical URL: https://docs.github.com/en/copilot/reference/hooks-reference
- Versioned URL returned by the source search: https://docs.github.com/en/copilot/reference/hooks-reference?productId=copilot&versionId=free-pro-team%40latest
- Version: the live `latest` documentation; the page supplies no Copilot CLI, SDK, or VS Code release number. It is not, by itself, evidence for one exact VS Code release.
- Capture scope: relevant passages returned by the primary-source web search during Q-FAILURE-VS-RECOVERY. This is a passage capture, not a claim that the whole page was retrieved. Direct page fetch was unavailable to this background run.
- Evidence level for the passages below: **reviewed** (the relevant event interface was examined).

## Passages examined: event table

The source introduces the table with: “The table below lists every supported event.” Relevant rows returned by the source search are:

| Event | Fires when | Output processed |
| --- | --- | --- |
| `agentStop` | The main agent finishes a turn. | Yes — can block and force continuation. |
| `errorOccurred` | An error occurs during execution. | No |
| `postToolUse` | After each tool completes successfully. | Yes — can modify the tool result or inject additional context for the model. |
| `postToolUseFailure` | After a tool completes with a failure. | Yes — can provide recovery guidance via `additionalContext`. |
| `preCompact` | Context compaction is about to begin (manual or automatic). | No — notification only. |
| `preToolUse` | Before each tool executes. | Yes — can allow, deny, or modify. |
| `sessionEnd` | The session terminates. | No |
| `sessionStart` | A new or resumed session begins. | Optional — can inject `additionalContext` into the session. |
| `subagentStart` | A subagent is spawned (before it runs). | Optional — cannot block creation, but `additionalContext` is prepended to the subagent's prompt. |
| `subagentStop` | A subagent completes. | Yes — can block and force continuation. |

The same source search returned `userPromptSubmitted` for “The user submits a prompt,” `userPromptTransformed` for the point after runtime prompt transformation, and `permissionRequest` before permission processing. The source says `permissionRequest` is Copilot CLI only. No returned event is a model-call-success or post-model-call event. This is a conclusion about the documented event interface, not a claim that internal runtime events do not exist.

## Passages examined: tool timing

For `preToolUse`:

> `preToolUse` — Before each tool executes.

Its camelCase payload contains `sessionId`, millisecond `timestamp`, `cwd`, `toolName`, and `toolArgs`. The PascalCase VS Code-compatible payload contains `hook_event_name: "PreToolUse"`, `session_id`, ISO 8601 `timestamp`, `cwd`, `tool_name`, and `tool_input`.

For `postToolUse`:

> `postToolUse` — After each tool completes successfully.

For `postToolUseFailure`:

> `postToolUseFailure` — After a tool completes with a failure.

The reference also says parallel tool calls have concurrent `preToolUse` hooks for different calls; hooks for one call still run in order. Thus cross-call arrival order must not be assumed when using tool hooks as a recovery signal.

## Passages examined: error input

The `errorOccurred` camelCase input is:

```typescript
{
    sessionId: string;
    timestamp: number;
    cwd: string;
    error: {
        message: string;
        name: string;
        stack?: string;
    };
    errorContext: "model_call" | "tool_execution" | "system" | "user_input";
    recoverable: boolean;
}
```

The VS Code-compatible form uses `hook_event_name: "ErrorOccurred"`, `session_id`, an ISO 8601 timestamp string, and `error_context` in place of the corresponding camelCase names.

The source's SDK error-handling documentation says `recoverable` means whether the error can potentially be recovered from. Returning no output uses default error handling; an SDK callback can instead request `retry`, `skip`, or `abort`, with `retryCount` for retry. Neither statement supplies a retry duration or a successful-retry notification.

## Passages examined: turn and session stop

For `agentStop`, the table says:

> The main agent finishes a turn.

The payload contains `sessionId`, `timestamp`, `cwd`, `transcriptPath`, `stopReason: "end_turn"`, and `stop_hook_active`. The VS Code-compatible event name is `Stop`, with snake_case fields. A block decision forces another agent turn using `reason` as the prompt.

For `sessionEnd`, the event is “The session terminates,” not “a model call succeeds.” Its reasons are `complete`, `error`, `abort`, `timeout`, and `user_exit`.

## Use and limits in this question

These passages support the following limited conclusions:

1. `preToolUse` can be the first documented hook after a recovered model response **when that response requests a tool**, but it does not observe the model response itself.
2. `agentStop` observes a finished turn, not a successful model call, and is outside R-ACTIVITY-SIGNAL's admitted `preToolUse`/`postToolUse`/`userPromptSubmitted` families.
3. `postToolUse` observes a tool result, not model success.
4. The reference supplies no timing bound between an error, a recovered response, and the next hook.

The passages do not establish VS Code's actual event sequence for the stated Gemini `thought_signature` failure, whether `agentStop` fires after that failure, or any safe quiet-period duration.
