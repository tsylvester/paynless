# Captured primary-source passages: VS Code `CopilotAgentSession`

## Identity and version

- Repository: `microsoft/vscode`
- File: `src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`
- Commit: `994891784e3db89cc0613525642fc79f25b29386`
- Commit date: 2026-06-02T04:34:55Z
- Permalink: https://github.com/microsoft/vscode/blob/994891784e3db89cc0613525642fc79f25b29386/src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts
- Related test permalink: https://github.com/microsoft/vscode/blob/994891784e3db89cc0613525642fc79f25b29386/src/vs/platform/agentHost/test/node/copilotAgentSession.test.ts
- Capture scope: relevant implementation and test passages returned by the primary-source web search, not the entire files. This commit is a development snapshot, not a claimed stable VS Code release.
- Evidence level: **reviewed** for the passages below.

## Passage examined: host hook callbacks

During session initialization, the wrapper factory receives:

```typescript
hooks: {
    onPreToolUse: input => this._handlePreToolUse(input),
    onPostToolUse: input => this._handlePostToolUse(input),
},
```

The corresponding handlers perform edit tracking around tool calls. `_handlePreToolUse` calls `trackEditStart` for edit-tool paths; `_handlePostToolUse` calls `completeEdit`. These are tool lifecycle callbacks, not model-response callbacks.

## Passage examined: error and idle events

The session subscribes to `wrapper.onSessionError` and forwards an action containing the turn ID and the SDK error's `errorType`, `message`, and `stack`:

```typescript
this._register(wrapper.onSessionError(e => {
    this._logService.error(`[Copilot:${sessionId}] Session error: ${e.data.errorType} - ${e.data.message}`);
    this._emitAction({
        type: ActionType.SessionError,
        turnId: this._turnId,
        error: {
            errorType: e.data.errorType,
            message: e.data.message,
            stack: e.data.stack,
        },
    });
}));
```

The accompanying test fires `session.error` and asserts that one `SessionError` action is forwarded with the same error type and message.

The session also subscribes to `wrapper.onIdle`. The captured implementation logs `Session idle`, clears any in-progress activity description, and calls `_completeActiveTurn()`:

```typescript
this._register(wrapper.onIdle(() => {
    this._logService.info(`[Copilot:${sessionId}] Session idle`);
    if (this._hasReportedActivity) {
        this._hasReportedActivity = false;
        this._emitAction({
            type: ActionType.SessionActivityChanged,
            activity: undefined,
        });
    }
    this._completeActiveTurn();
}));
```

## Use and limits in this question

The implementation separates SDK `session.error` and `session.idle` events from tool hooks. Those underlying events are candidate **measurement ground truth** for an investigation timeline: `assistant.*`, `session.error`, `session.idle`, and `tool.execution_*` can be correlated without pretending that R-ACTIVITY-SIGNAL observes them.

The passages do not show a successful-model callback, do not establish the order of a recovered retry on the owner's version, and do not prove that `session.idle` means failure or success in every case. A current-version trace must establish those semantics rather than infer them from this older snapshot.
