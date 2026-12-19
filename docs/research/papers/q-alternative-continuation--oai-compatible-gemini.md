# Q-ALTERNATIVE-CONTINUATION — credited `oai-compatible-copilot` Gemini implementation capture

## Identity, acquisition, and scope

- **Reason examined:** Keklick's live README explicitly credits “oai-compatible-copilot by JohnnyZ93.” This is implementation evidence for the credited upstream mechanism, **not proof that Keklick's current VSIX contains identical code**.
- **Sources:**
  - `JohnnyZ93/oai-compatible-copilot`, `CHANGELOG.md`, release **0.2.1 (2026-01-04)** and current live `main`.
  - `ccppww0001/oai-compatible-copilot` commit `952846811ad390d411b167d904dbf7dedc514247`, “feat: add Responses + Gemini native API modes,” 2025-12-30, and its `src/gemini/geminiApi.ts` passages indexed on `main`.
  - `mangjuned/oai-compatible-copilot`, `src/gemini/geminiApi.ts`, moving `main` passages used to expose the replay guard and streaming accumulator.
- **Primary URLs:**
  - https://github.com/JohnnyZ93/oai-compatible-copilot/blob/main/CHANGELOG.md
  - https://github.com/ccppww0001/oai-compatible-copilot/commit/952846811ad390d411b167d904dbf7dedc514247
  - https://github.com/ccppww0001/oai-compatible-copilot/blob/main/src/gemini/geminiApi.ts
  - https://github.com/mangjuned/oai-compatible-copilot/blob/main/src/gemini/geminiApi.ts
  - https://github.com/keklick1337/custom-copilot (Credits)
- **Access:** relevant code and changelog text was obtained and read through `web_search`; direct raw-file fetch was denied. Fork variants are identified separately and are not silently equated with JohnnyZ93 or Keklick.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Real-signature capture and conditional replay in the credited implementation

`JohnnyZ93/oai-compatible-copilot` 0.2.1 changelog:

> - Feat: Add Gemini native API mode (`apiMode: "gemini"`, endpoint `.../v1beta/models/{model}:streamGenerateContent?alt=sse`).
> - Fix: Preserve Gemini `thoughtSignature` for tool-calling follow-up requests (required by newer Gemini thinking models).

Commit `952846811ad390d411b167d904dbf7dedc514247` is described as:

> - Add apiMode: openai-responses streaming /responses support
> - Add apiMode: gemini native streaming and preserve thoughtSignature for tool calls

The `GeminiToolCallMeta` shape exposed in the examined implementation is:

> export interface GeminiToolCallMeta {
>  name: string;
>  thoughtSignature?: string;
>  thought?: string;
>  createdAt: number;
> }

The replay guard in `convertMessages` is:

> const fcPart: Record<string, unknown> = {
>  functionCall: { name, args: tc.args },
> };
> const meta = this.toolCallMetaByCallId?.get(callId);
> if (meta?.thoughtSignature) {
>  fcPart.thoughtSignature = meta.thoughtSignature;
> }
> if (meta?.thought) {
>  fcPart.thought = meta.thought;
> }
> parts.push(fcPart as GeminiPart);

The streamed response handling accumulates `pendingThoughtSignature`; the signature lookup accepts `thoughtSignature` or `thought_signature` on the part or nested function call, with the pending value as fallback.

**Capture note:** in these examined branches, replay occurs only when `meta?.thoughtSignature` is truthy. No synthetic value is inserted by this guard. This is not evidence that every Keklick build has the same guard; it shows why real-signature preservation alone cannot sign a host-created call with no cache entry.

## Function-response reconstruction and streaming association

The examined converter resolves a tool response's name by:

> const meta = this.toolCallMetaByCallId?.get(callId);
> const name = toolNameByCallId.get(callId) ?? meta?.name ?? fallbackName;
> if (!name) {
>  return null;
> }

It collects consecutive tool-result messages into one Gemini `user` turn, matching the provider's parallel-call ordering requirement.

The stream parser keeps:

> const toolCallKeyToId = new Map<string, string>();
> let pendingThoughtSoFar = "";
> let pendingThoughtSummarySoFar = "";
> let pendingThoughtSignature = "";

and associates response metadata with the emitted call ID before later replay.

**Capture note:** these are useful real-history mechanics to reuse, but they answer a different case from an unseen host-fabricated call. The examined replay guard has no fallback for an unknown ID, and the cache's lifecycle/persistence semantics must be verified in any Keklick package rather than inherited by assumption.

## Keklick credit boundary

Keklick's README explicitly lists:

> - Hugging Face VS Code Chat Extension
> - oai-compatible-copilot by JohnnyZ93
> - microsoft/vscode
> - Hermes Agent — provider reasoning‑effort vocabularies and thinking‑budget safety patterns were ported from its provider registry.
> - VS Code Language Model Chat Provider API
> - Contributors

**Capture note:** this credit justifies examining the upstream mechanism as a lead. It does not pin a Keklick commit, establish feature parity, or prove the exact host-injected `read_agent` case in any of these projects.

