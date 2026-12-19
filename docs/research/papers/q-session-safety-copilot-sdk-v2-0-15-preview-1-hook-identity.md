# Q-SESSION-SAFETY captured primary source: Copilot SDK hook identity

## Source identity and evidence level

- Repository: `microsoft/copilot-sdk` (also reachable as `github/copilot-sdk`).
- Release/tag: `v2.0.15-preview.1`, published 2026-12-15T23:36:08Z.
- Snapshot commit: `be88871657874a089fe5f8337a07e5a7f30da936`.
- Release identity reported by the snapshot: SDK `2.0.15-preview.1`, source SHA `0c06bee5a526e833c500592d2a3ce6d45916326a`, runtime `1.0.128-1`, prerelease channel.
- Evidence level: **reviewed**. The hook-input contract and dispatch implementation were examined.
- VS Code dependency pinning this SDK version is captured in the companion Agent Host identity source file.

The texts below are verbatim excerpts from the fetched primary sources. Line numbers refer to the files at the named tag.

## `nodejs/src/types.ts`, lines 1983–2004

Fetched from <https://raw.githubusercontent.com/microsoft/copilot-sdk/v2.0.15-preview.1/nodejs/src/types.ts>.

```typescript
/**
 * Base interface for all hook inputs
 */
export interface BaseHookInput {
    /** Subagent actor ID, absent for root hooks and older runtimes. */
    agentId?: string;
    /** Subagent type, when known by the runtime. */
    agentType?: string;
    /** Immediate parent actor ID, when available. */
    parentAgentId?: string;
    /** W3C trace context for the runtime span associated with this hook, when available. */
    traceparent?: string;
    /** W3C vendor trace state associated with traceparent, when available. */
    tracestate?: string;
    /** The runtime session ID associated with the hook. Child tool hooks use
     * the child session ID; sub-agent lifecycle hooks use the parent session ID,
     * which can differ from `invocation.sessionId`. */
    sessionId: string;
    /** Time at which the hook event was emitted by the runtime. */
    timestamp: Date;
    workingDirectory: string;
}
```

## `nodejs/src/session.ts`, lines 3387–3440

Fetched from <https://raw.githubusercontent.com/microsoft/copilot-sdk/v2.0.15-preview.1/nodejs/src/session.ts>.

```typescript
    /**
     * Handles a hooks invocation from the Copilot CLI.
     *
     * @param hookType - The type of hook being invoked
     * @param input - The input data for the hook
     * @returns A promise that resolves with the hook output, or undefined
     * @internal This method is for internal use by the SDK.
     */
    async _handleHooksInvoke(hookType: string, input: unknown): Promise<unknown> {
        this.assertConnected();
        if (!this.hooks) {
            return undefined;
        }

        // All hook inputs share BaseHookInput, which exposes `timestamp` as a Date.
        // The wire format sends it as Unix epoch ms (number), so we deserialize
        // here, at the one place that knows the input is a hook payload. Bad data
        // is left alone — the user-facing handler types still cast unknown to the
        // specific HookInput, so a runtime type mismatch surfaces as a normal
        // TypeError in user code rather than being silently masked.
        const normalized = normalizeHookError(hookType, deserializeHookInput(input));

        type GenericHandler = (
            input: unknown,
            invocation: { sessionId: string }
        ) => Promise<unknown> | unknown;

        const handlerMap: Record<string, GenericHandler | undefined> = {
            preToolUse: this.hooks.onPreToolUse as GenericHandler | undefined,
            preMcpToolCall: this.hooks.onPreMcpToolCall as GenericHandler | undefined,
            postToolUse: this.hooks.onPostToolUse as GenericHandler | undefined,
            postToolUseFailure: this.hooks.onPostToolUseFailure as GenericHandler | undefined,
            userPromptSubmitted: this.hooks.onUserPromptSubmitted as GenericHandler | undefined,
            userPromptTransformed: this.hooks.onUserPromptTransformed as GenericHandler | undefined,
            sessionStart: this.hooks.onSessionStart as GenericHandler | undefined,
            sessionEnd: this.hooks.onSessionEnd as GenericHandler | undefined,
            errorOccurred: this.hooks.onErrorOccurred as GenericHandler | undefined,
            agentStop: this.hooks.onAgentStop as GenericHandler | undefined,
            subagentStart: this.hooks.onSubagentStart as GenericHandler | undefined,
            subagentStop: this.hooks.onSubagentStop as GenericHandler | undefined,
        };

        const handler = handlerMap[hookType];
        if (!handler) {
            return undefined;
        }

        try {
            const result = await handler(normalized, { sessionId: this.sessionId });
            return result;
        } catch (_error) {
            // Hook failed, return undefined
            return undefined;
        }
```

## `docs/hooks/hooks-overview.md`, hook metadata and invocation context

Fetched from <https://raw.githubusercontent.com/microsoft/copilot-sdk/v2.0.15-preview.1/docs/hooks/hooks-overview.md>.

Hook metadata:

```text
Correlate calls using `(input.sessionId, input.toolCallId)`, not tool names or
arguments. This ID also matches tool-execution events and
`preMcpToolCall.toolCallId`, and argument changes do not change it. Use the
input's session ID, not the hook invocation's session ID: the callback owner can
differ from the child session reported in the input.
```

Lines 261–269:

```markdown
## Hook invocation context

Every hook receives an `invocation` parameter with context about the current session:

| Field | Type | Description |
|-------|------|-------------|
| `sessionId` | string | The callback owner's session ID, which can differ from `input.sessionId` for a child session |

This allows hooks to maintain state or perform session-specific logic.
```
