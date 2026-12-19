# Captured primary-source passages: VS Code PR 350256, Gemini `thought_signature`

## Identity and version

- Title: **byok: preserve Gemini thought_signature and add skip validator fallback**
- Repository: `microsoft/vscode`
- Pull request: https://github.com/microsoft/vscode/pull/350256
- Author: `sks`
- State in the captured metadata: **open**
- Created: 2026-11-24T21:29:30Z; updated in the captured metadata at 2026-12-01T05:35:22Z
- Reported size: +720/-25 in 17 files
- Version limit: this is an open PR's proposed implementation, not a shipped VS Code version and not a runtime reproduction by this research run.
- Capture scope: PR metadata and its “Context & Problem” passages returned by the primary-source web search; the complete diff was not examined.
- Evidence level: **lead** for implementation behavior because the full construction and tests were not checked. The PR's problem statement itself was reviewed.

## Passages examined

The PR states:

> Gemini 3 and newer thinking models strictly validate `thought_signature` across all `functionCall` steps in an active multi-step turn and reject replayed tool calls that omit it with `400 INVALID_ARGUMENT: Function call is missing a thought_signature in functionCall parts` (which Agent Host's `ByokLmProxyService` surfaces as a `502` after retrying).

It lists three paths:

1. Unsigned historical `functionCall` steps in native Gemini BYOK, including model switches, subagents, compaction/resume without `encryptedContent`, or a dropped empty-summary reasoning item.
2. Trailing stream signatures and `functionResponse` mismatches in native Gemini BYOK.
3. OpenAI-compatible BYOK endpoints stripping `tool_calls[].extra_content`.

For the first path, the PR says `apiContentToGeminiContent` attaches `thoughtSignature` only when a signed `LanguageModelThinkingPart` precedes the tool call, leaving some replayed model steps unsigned and rejected with 400. For the second, it names `GeminiNativeBYOKLMProvider._makeRequest` and `geminiMessageConverter` as implementation areas. For the third, it identifies the OpenAI-compatible field-stripping path.

## Use and limits in this question

The PR connects the stated `thought_signature` failure class to Agent Host and to the BYOK proxy's retrying 502 behavior. Together with the exact-version failed-retry report in issue 351289, it explains why a roughly 15–17 second **retry wait** is plausible. It does not make that wait a measured bound for the owner's `read_agent` case.

The PR provides no `read_agent`-specific hook timeline, no recovered-call observation, no first-tool timestamp, and no proof that its changes shipped in the owner's environment. It cannot justify a quiet-period number. The exact VS Code/Copilot/runtime/model versions and the pre-fix `copilotAgentSession.ts`/runtime event path still need to be captured for the actual reproduction.
