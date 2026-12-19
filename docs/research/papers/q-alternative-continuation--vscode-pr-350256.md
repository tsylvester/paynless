# Q-ALTERNATIVE-CONTINUATION — microsoft/vscode PR 350256 primary-source capture

## Identity, acquisition, and scope

- **Source:** `microsoft/vscode` pull request **350256**, “byok: preserve Gemini thought_signature and add skip validator fallback.”
- **State at capture:** **open**, created **2026-11-24T21:29:30Z**, updated **2026-12-01T05:35:22Z**, 17 files, +720/−25. The page labels `f4b074495fe848aab67cfc96d0466043b97ed330` as “Merge commit”; its open state means this is not treated as evidence of merge or shipment.
- **Primary URL:** https://github.com/microsoft/vscode/pull/350256
- **Access:** the PR's problem statement, change list, reviewer notes, manual test instructions, author validation claims, and December 1 status comment were obtained and read through `web_search`. Direct fetch and the 17-file diff were unavailable. Test results below are author-reported, not run by this research run and not evidence of a released build.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Problem coverage claimed by the open PR

> Gemini 3 and newer thinking models strictly validate `thought_signature` across all `functionCall` steps in an active multi-step turn and reject replayed tool calls that omit it with `400 INVALID_ARGUMENT: Function call is missing a thought_signature in functionCall parts` (which Agent Host's `ByokLmProxyService` surfaces as a `502` after retrying).

> 1. **Unsigned historical `functionCall` steps in Native Gemini BYOK (`#339255`, `#325425`)**: `apiContentToGeminiContent` only attaches `thoughtSignature` when a signed `LanguageModelThinkingPart` precedes the tool call. When models switch mid-session or across subagents, when session history is compacted or resumed without `encryptedContent`, or when an empty-summary reasoning item between progress text and a tool call is dropped, the replayed `model` step carries no `thoughtSignature` and Gemini rejects the turn with `400`.
> 2. **Trailing stream signatures and `functionResponse` mismatches in Native Gemini BYOK**: `GeminiNativeBYOKLMProvider._makeRequest` drops `pendingThinkingSignature` when Gemini delivers `thoughtSignature` in a trailing chunk after an unsigned `functionCall` chunk; `geminiMessageConverter` derives `functionResponse.name` via `part.callId?.split('_')[0]` (turning UUID `callId`s from `generateUuid()` into UUID strings instead of the tool name) and leaves consecutive parallel `functionResponse` user messages split across separate `Content` blocks.
> 3. **OpenAI-compatible BYOK endpoints strip `tool_calls[].extra_content` (`#296713`, `#325425`)**: Gemini on OpenAI-compatible Chat Completions endpoints (`/v1beta/openai/chat/completions`, OpenRouter, Ollama, or gateways) returns each tool call's signature in `tool_calls[].extra_content.google.thought_signature`, which `StreamingToolCall`, `defaultNonStreamChatResponseProcessor`, `groupThinkingParts`, and `OpenAIEndpoint` previously dropped.

**Capture note:** the PR names subagents, compaction, resumed history, native Gemini, OpenAI-compatible BYOK, and Agent Host. It does not name the exact host-fabricated `read_agent` trigger or provide its wire trace.

## Claimed native and OpenAI-compatible implementation

> - **Native Gemini BYOK (`geminiMessageConverter.ts`, `geminiNativeProvider.ts`)**:
>  - Preserve real `thoughtSignature` values whenever present, normalize base64-encoded bypass sentinels if encountered, and attach trailing `LanguageModelThinkingPart` signatures within the same assistant message.
>  - When a `model` `Content` step contains one or more `functionCall` parts and none carries a stored `thoughtSignature`, inject Google's documented `skip_thought_signature_validator` sentinel on **only the first** `functionCall` part of that step, leaving subsequent parallel `functionCall` parts unsigned per Gemini's parallel tool-calling rules.
>  - Flush `pendingThinkingSignature` at stream end when an unsigned `functionCall` was emitted earlier in the stream.
>  - Resolve `functionResponse.name` from prior `LanguageModelToolCallPart` `callId`s (falling back to `callId.split('_')[0]` when unmatched) and coalesce consecutive `user` `Content` entries composed solely of `functionResponse` parts.

> - **OpenAI-compatible BYOK & Agent Host (`openai.ts`, `fetch.ts`, `stream.ts`, `chatEndpoint.ts`, `chatStream.ts`, `languageModelAccess.ts`, `languageModelAccessPrompt.tsx`, `agentHostByokLmHandler.ts`, `openAIEndpoint.ts`)**:
>  - Capture `tool_calls[].extra_content` in both streamed and non-streamed Chat Completions responses (replacing `extra_content` with its serialized length in length-only telemetry).
>  - Retain metadata-bearing `LanguageModelThinkingPart`s in `groupThinkingParts` when `id` and `text` are empty, and round-trip `toolExtraContent` through Agent Host's `vscode-reasoning-metadata:` envelope.
>  - Replay stored `extra_content` onto matching `tool_calls` in `OpenAIEndpoint` without populating `cot_id` / `reasoning_content` from synthetic metadata-only envelopes, and inject `extra_content.google.thought_signature = 'skip_thought_signature_validator'` on `tool_calls[0]` of unsigned assistant steps when targeting Gemini Chat Completions endpoints/models.
>  - Copilot-hosted CAPI endpoints and non-Gemini Chat Completions endpoints without `extra_content` are unchanged.

From “Things reviewers should know”:

> - Real model-issued `thoughtSignature` / `extra_content` values always take precedence; `skip_thought_signature_validator` is only injected when an entire assistant tool-call step has zero stored signatures (Google's documented fallback for cross-model or reconstructed history).
> - Per Gemini's parallel function-calling specification, only the first `functionCall` / `tool_calls[0]` in a single step carries `thought_signature`; subsequent parallel calls in the same step remain unsigned.
> - `GeminiNativeBYOKLMProvider` only flushes a trailing `pendingThinkingSignature` at stream completion when an unsigned `functionCall` was emitted in that stream, avoiding synthetic empty thinking parts on plain text responses.

## Manual test instructions and author-reported validation

From “How to test”:

> 1. **Native Gemini BYOK in Agent Host (`#339255`, `#325425`)**: Configure a Gemini 3+ BYOK model, run a multi-step agent turn invoking tools (including parallel tool calls, subagents, or switching from a non-Gemini model mid-session to Gemini), and verify subsequent steps succeed instead of failing with `400 Function call is missing a thought_signature`.
> 2. **OpenAI-compatible Gemini BYOK (`#296713`)**: Configure a Custom OAI / OpenAI-compatible BYOK model pointing at `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` (or a Gemini-backed gateway), run a multi-turn Agent tool call, and verify the second and subsequent turns complete without `400 INVALID_ARGUMENT`.

From “Validation,” all reported by the PR author:

> - `pnpm -C extensions/copilot exec vitest --run src/extension/byok/common/test/geminiMessageConverter.spec.ts src/extension/byok/vscode-node/test/geminiNativeProvider.spec.ts src/extension/byok/node/test/openAIEndpoint.spec.ts src/extension/conversation/vscode-node/test/languageModelAccessPrompt.spec.ts src/platform/networking/test/node/networking.spec.ts` — passed, 5 test files (75 tests).
> - `pnpm -C extensions/copilot run typecheck` — passed.
> - `pnpm -C extensions/copilot run lint` — passed (2,267 files).
> - `pnpm run typecheck-client` — passed.
> - `pnpm run transpile-client && node ./node_modules/mocha/bin/mocha.js test/unit/node/index.ts --delay --ui=tdd --exit --run src/vs/platform/agentHost/test/node/byokResponsesTranslation.test.ts --run src/vs/platform/agentHost/test/node/byokLmProxyService.test.ts` — passed (60 tests).
> - `node test/unit/browser/index.js --browser chromium --run src/vs/workbench/contrib/chat/test/browser/agentSessions/agentHostByokLmHandler.test.ts` — passed (18 tests).

The December 1 comment says the branch was rebased onto `main` at `4027af6a`, including PR 349506, and re-verified. No Windows-specific run or exact idle/background `read_agent` trace is included in the captured validation.

## End of PR capture

The PR is the closest examined implementation statement for both native Gemini and OpenAI-compatible Agent Host traffic. It remains an open proposal with author-reported tests, not an installable package or a demonstrated resolution of the exact host-fabricated `read_agent` failure.

