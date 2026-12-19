# Q-ALTERNATIVE-CONTINUATION — gemini-thought-signature-proxy 2.0.0 primary-source capture

## Identity, acquisition, and scope

- **Package:** `gemini-thought-signature-proxy` **2.0.0**, MIT license, ESM; npm publication timestamp **2026-09-25T15:50:57.895Z**. Runtime dependency shown by npm: `express ^4.21.2`.
- **Repository:** `john-raymon/gemini-thought-signature-proxy`, default branch `main`. The npm version is the immutable identity used for the mechanism below; no commit SHA was inferred.
- **Primary URLs:**
  - https://www.npmjs.com/package/gemini-thought-signature-proxy
  - https://github.com/john-raymon/gemini-thought-signature-proxy
  - https://www.jsdelivr.com/package/npm/gemini-thought-signature-proxy
  - https://github.com/microsoft/vscode/issues/296713
- **Access:** the npm/repository README and issue text were obtained and read through `web_search`. Direct `webfetch`, GitHub API, Browser, and packaged `dist` source access were denied. The capture supports the published interface contract, not an independent code review or live `read_agent` result.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Published v2 three-state capture/replay/fallback contract

From the 2.0.0 README:

> Gemini 3.x models (3.8 Flash, 3.1 Pro, …) sign their reasoning before emitting a tool call. Google's OpenAI-compatible endpoint returns that signature inside each tool call at a non-standard location:
>
> `"extra_content": { "google": { "thought_signature": "..." } }`
>
> Standard OpenAI clients — the Vercel AI SDK (Open Design), VS Code Copilot BYOK, the OpenAI Python/Node SDKs — deserialize the response into their own types and **strip non-standard fields**. When the tool result goes back on the next turn, the history no longer contains the signature, and Google rejects the request with the 400 error.
>
> One more wrinkle: for **parallel tool calls**, Gemini attaches the signature to the **first** tool-call part only. The sibling calls arrive unsigned and must be returned unsigned.

> The proxy keeps an in-memory cache (`tool_call.id → thought_signature`) and applies a strict three-state rule on every turn:
>
> | Cache state | Meaning | Outbound action |
> |---|---|---|
> | `string` | Real signature captured from Google | Inject it back into `extra_content.google.thought_signature` |
> | `null` | Known **unsigned parallel sibling** | Forward **exactly as received** — unsigned |
> | miss | Never seen (restart, eviction, handoff) | Inject Google's documented bypass sentinel `skip_thought_signature_validator` — **only** for models matching the model filter |
>
> Extraction is model-agnostic (harmless no-op for non-Gemini traffic); only the sentinel fallback is gated — by default to any model id matching `/gemini/i`, overridable with an exact list via `PATCHED_MODELS`.

> ```text
> [ Client (Open Design / Vercel AI SDK / VS Code / SDKs) ]
>                         |  chat/completions
>                         v
>         [ gemini-thought-signature-proxy ]
>          1. scan assistant tool_calls in history
>          2. inject cached sig / leave sibling bare / sentinel
>          3. strip hop-by-hop headers, recompute framing
>                         v
>         [ Google generativelanguage.googleapis.com ]
>                         |  response (SSE or JSON)
>                         v
>         [ gemini-thought-signature-proxy ]
>          1. bytes forwarded to client VERBATIM
>          2. side-channel parser extracts signatures
>          3. commit to cache at [DONE] (aborted turn = discard)
>                         v
>                      [ Client ]
> ```

**Capture note:** the published table is keyed by individual `tool_call.id`. The captured README does not state a current-turn boundary or a “first cache-miss only” rule; whether packaged code adds those constraints remains unreviewed.

## Cache bounds and stream-commit behavior

From the 2.0.0 README configuration table:

> | `PORT` | `3000` | Port the proxy listens on |
> | `HOST` | `127.0.0.1` | Bind address. Loopback by default — do not expose this proxy to a network |
> | `UPSTREAM_BASE_URL` | `https://generativelanguage.googleapis.com` | Upstream Gemini endpoint (override for testing) |
> | `PATCHED_MODELS` | *(unset)* | Comma-separated exact model IDs eligible for the sentinel fallback (e.g. `gemini-3.8-flash,gemini-3.1-pro`). A `models/` prefix is tolerated on either side. When unset, any id matching `/gemini/i` is eligible |
> | `CACHE_MAX_ENTRIES` | `5000` | Max cached signatures (LRU eviction beyond this) |
> | `CACHE_TTL_MS` | `3600000` | Signature time-to-live in milliseconds (1 hour) |
>
> Real cached signatures are injected for **any** model regardless of this filter — the filter only gates the sentinel fallback on cache misses.

From “Technical details”:

> - **Streaming integrity:** SSE responses pass through a `SignatureTap` transform that forwards every byte to the client unmodified (proper backpressure, multi-byte UTF-8 safe) while a side-channel parser extracts signatures. Zero added latency; token-by-token streaming is unaffected.
> - **Commit semantics:** signatures commit to the cache the moment `data: [DONE]` arrives — clients that disconnect immediately after (as the Vercel AI SDK does) still get their signatures cached. A stream that ends **without** `[DONE]` (aborted turn, upstream error) discards its pending signatures instead of caching a partial turn.
> - **Header hygiene:** hop-by-hop headers (`host`, `content-length`, `connection`, …) are stripped and recomputed; `accept-encoding` is forced to `identity` upstream so the SSE parser never sees compressed bytes; upstream errors (400/429/…) are forwarded verbatim — never masked by a proxy 500.
> - **Cache:** in-memory LRU with fixed TTL and a background sweep. Keys are `tool_call.id`s only.

**Capture note:** “zero added latency” is the project's claim and was not measured here. A restart, one-hour expiry, eviction, or handoff reaches the documented cache-miss fallback, not a real signature.

## Installation and VS Code configuration

From “Quick start”:

> No install needed:
>
> `pnpm dlx gemini-thought-signature-proxy`
>
> or
>
> `npx gemini-thought-signature-proxy`
>
> The proxy listens on `http://127.0.0.1:3000` and prints its upstream, model filter, and cache settings at boot. `GET /healthz` returns `{"status":"ok"}`.

For reproducible evaluation, the package identity to pin is `gemini-thought-signature-proxy@2.0.0`; the README's unversioned commands otherwise resolve whatever is current at invocation.

From “VS Code Copilot BYOK”:

> VS Code appends `v1/chat/completions` to the configured base URL, producing `/v1beta/openai/v1/chat/completions`. The proxy mounts **both** that path and the plain `/v1beta/openai/chat/completions`, rewriting to Google's real upstream path either way — configure exactly as before:
>
> ```json
> [
>   {
>     "name": "OpenAI Compatible",
>     "vendor": "customoai",
>     "apiKey": "",
>     "models": [
>       {
>         "id": "gemini-3.8-flash",
>         "name": "Gemini 3.8 Flash",
>         "url": "http://localhost:3000/v1beta/openai/",
>         "toolCalling": true,
>         "vision": true,
>         "maxInputTokens": 1000000,
>         "maxOutputTokens": 66000
>       }
>     ]
>   }
> ]
> ```
>
> Then set your API key via **`Chat: Manage Language Models`** in the command palette.

**Capture note:** this is specifically Google's OpenAI-compatible Chat Completions route and the `customoai` configuration shape. It is not a native `streamGenerateContent` interceptor. Compatibility with the owner's actual `customoai`/`customendpoint`/Agent Host version must be checked rather than assumed.

## Privacy and operational security

From the README:

> - Binds to `127.0.0.1` by default; the proxy is only reachable from your machine.
> - API keys are forwarded to Google and never logged or stored.
> - Message contents are never logged; the only persisted state is `tool_call.id → signature` in memory (gone on restart).
> - Logs are limited to routes, models, and extraction counts.

The configuration explicitly warns not to expose the proxy to a network. The proxy nevertheless terminates the client's OpenAI request and API key locally, then forwards them to Google; “no third-party proxy service” does not mean “no local process handles secrets.” No Windows-specific test, service manager, or remote Agent Host topology is documented in the captured text.

## Prior VS Code report identity — not an exact `read_agent` trace

`microsoft/vscode` issue 296713 reports VS Code Insiders with Copilot Chat extension **0.38.2026022002**, `models/gemini-3.1-pro-preview-customtools` through `https://generativelanguage.googleapis.com/v1beta/openai/`, and failure on the second Agent-mode turn. Its workaround points to this proxy. It establishes the older OpenAI-compatible BYOK use case, not the owner's host-fabricated `read_agent`, idle/subagent/background triggers, current version, or Windows result.

