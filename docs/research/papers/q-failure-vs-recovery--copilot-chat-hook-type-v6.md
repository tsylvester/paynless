# Captured primary source: VS Code Copilot Chat proposed chat-hooks API, version 6

## Identity and version

- Repository: `microsoft/vscode-copilot-chat` (now archived; development moved to `microsoft/vscode`)
- File: `src/extension/vscode.proposed.chatHooks.d.ts`
- Commit: `5863f5a7088958050792b5dccbe8b46c6e13eccc`
- Commit date: 2026-05-20 (the archive-notice commit)
- In-file API version: `// version: 6`
- Permalink: https://github.com/microsoft/vscode-copilot-chat/blob/5863f5a7088958050792b5dccbe8b46c6e13eccc/src/extension/vscode.proposed.chatHooks.d.ts
- Capture scope: the relevant declaration returned by the primary-source web search. This is not a claim to have reviewed every line of the declaration file.
- Evidence level: **reviewed** for the hook-type union. The exact commit and API version are explicit; this is not tied to a particular shipped Copilot Chat extension release or to VS Code 1.149/1.150.

## Passage examined

```typescript
// version: 6

declare module 'vscode' {

    /**
     * The type of hook to execute.
     */
    export type ChatHookType =
        'SessionStart'
        | 'SessionEnd'
        | 'UserPromptSubmit'
        | 'PreToolUse'
        | 'PostToolUse'
        | 'PreCompact'
        | 'SubagentStart'
        | 'SubagentStop'
        | 'Stop'
        | 'ErrorOccurred';
```

The source displays the union on one line; it is expanded above only for readability, without changing its members.

The same declaration describes `ChatHookCommand` as a resolved command with `command`, optional `cwd`, optional environment, and optional timeout. `ChatRequestHooks` collects those commands by hook type.

## Use and limits in this question

The exact versioned union contains no model-call-success hook. `Stop` is the turn-level stop event; `PreToolUse` and `PostToolUse` are tool events; `ErrorOccurred` is the error event. This corroborates the live Copilot hooks reference.

This source alone does not prove the complete runtime behavior of the newer shared Copilot harness, and it supplies no failure/retry/recovery timeline. It is versioned API-surface evidence, not a substitute for a VS Code trace on the owner's exact version.
