# Q-ALTERNATIVE-CONTINUATION — AIFlowBridge primary-source capture

## Identity, acquisition, and scope

- **Project:** `LaurentOngaro/AIFlowBridge`, MIT license.
- **Release identity examined:** AIFlowBridge **2.26.0**, data snapshot **2026-10-24**, Marketplace item `LaurentOngaro.aiflowbridge`. The source links below are moving `main` documents whose own text identifies that release; the release workflow also names tag `v2.26.0` and short commit `2dc8153`.
- **Primary URLs:**
  - https://github.com/LaurentOngaro/AIFlowBridge
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/architecture.md
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/providers.md
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/kilo-code.md
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/gateway.md
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/standalone.md
  - https://github.com/LaurentOngaro/AIFlowBridge/blob/main/docs/cost.md
  - https://github.com/LaurentOngaro/AIFlowBridge/security
  - https://github.com/LaurentOngaro/AIFlowBridge/actions
- **Access:** relevant primary-page text was obtained and read through `web_search`. Direct `webfetch`, GitHub API, and Browser access were denied in this background run. The TypeScript implementation and a live Copilot run were not examined; this is a documentation/interface capture, not a code or runtime claim.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Provider routing: Gemini is not a Copilot Chat picker provider

From `docs/architecture.md`:

> The extension registers a **single** vendor through VS Code's `languageModelChatProviders` contribution point: `aiflowbridge`.
> Behind it, one `vscode.LanguageModelChatProvider` implementation (`UnifiedChatProvider` in `src/provider/unified.ts`) dispatches each request to the sub-provider matching the model id from the registry:
>
> | Model family | Sub-provider | Copilot Chat picker |
> | DeepSeek V4.1 Flash / V4 Pro | `src/provider/index.ts` | Yes |
> | MiniMax M3 / M3.1 Flash | `src/provider/minimax.ts` | Yes |
> | Xiaomi MiMo V2.5 -> V2.6 | `src/provider/xiaomi.ts` | Yes |
> | Google AI Studio, Z.ai, MoonshotAI, OpenRouter | none (gateway-only) | No |

From the project README:

> The Copilot Chat picker natively carries the direct vendors only (DeepSeek, MiniMax, Xiaomi MiMo); OpenRouter, Gemini, Z.ai and MoonshotAI are gateway-only and reach Copilot Chat through Kilo Code or Continue, which sit on top of the same gateway.

From `docs/providers.md`, snapshot 2026-10-24 / AIFlowBridge 2.26.0:

> | Google AI Studio | No (gateway-only) | Gemini 3.8 Flash, 3.7 Flash, 3.6 Flash, `gemini-flash-latest`, `gemini-flash-lite-latest` (BYOK API key) | upstream | Yes |
>
> A vendor appears in the Copilot Chat picker only when it has a `vscode.LanguageModelChatProvider` implementation (DeepSeek, MiniMax, Xiaomi, all three under the single `aiflowbridge` vendor id). Gateway-only vendors are reached from Kilo Code, Continue, JetBrains AI Assistant, Open WebUI and `curl` at `http://127.0.0.1:8787/v1`, which costs them nothing: the call is forwarded verbatim.

**Capture note:** these passages limit the advertised Gemini route; they do not prove that an independently hand-configured Copilot custom endpoint can or cannot reach the gateway.

## Signature propagation and bounded process cache

From `docs/kilo-code.md`:

> Gemini 2.5+ / 3.x thinking models (including `gemini-3.8-flash`) attach an opaque `thought_signature` to every `functionCall` part they return, and reject the next request with `400 Function call is missing a thought_signature` when the signature is not echoed back.
>
> The gateway propagates the signature in both directions on the OpenAI `extra_signature` extension: `tool_calls[i].extra_signature` on the way out (response) and back in (request).
>
> Kilo Code CLI's `openai-chat` protocol, however, drops unknown `extra_signature` fields when it persists conversation history between turns: the signature returned on turn N never reaches the gateway on turn N+1, so the upstream rejects the request even though the gateway translated everything correctly.
>
> Workaround: set `aiflowbridge.gateway.injectThoughtSignature` to `true`. The gateway then keeps an in-memory cache (`tool_call` id to signature, bounded to 500 entries, 30 min TTL, per gateway process) fed from every model response, and re-injects the cached signature into the Gemini envelope when the client replays a turn without it. Client-supplied signatures always win over the cache; the cache only fills gaps.

From `docs/gateway.md`:

> `aiflowbridge.gateway.injectThoughtSignature` | `false` | When `true`, re-injects cached `thought_signature` values into the Gemini native envelope when the client replays a tool turn without `extra_signature`. Default `false` keeps the pure pass-through contract (client-supplied signatures propagate, missing ones stay missing). Enable when the OpenAI-compatible client drops unknown `extra_signature` fields from its persisted history (e.g. Kilo Code CLI `openai-chat` protocol) - the gateway then closes the gap server-side from its in-memory cache (bounded to 500 entries, 30 min TTL) without the client changing anything

From the maintainer's `BRAIN.md` implementation history:

> 1. La gateway émettait la signature comme enfant de `functionCall`, alors que l'API Gemini l'attend en sibling sur la part, et l'ignorait silencieusement.
> 2. Le cache serveur n'était alimenté que sur le chemin non-streaming, alors que le client streame toujours.
> 3. Aucun log ne montrait si la signature partait réellement vers l'amont. Correction : shape sibling partout, snoop passif des chunks streaming, et une ligne de log dédiée.

**Capture note:** the documented cache fills a previously observed call's missing signature. No `skip_thought_signature_validator` or other synthetic fallback for a never-observed host call is documented in the examined source set.

## Installation, Windows, and direct cost

From the README:

> **Runs as a VS Code extension or as a standalone Node.js binary (~30 MB RAM).**

> The `aiflowbridge-server` CLI runs the gateway as a pure Node.js process: no VS Code, no extension host, ~30 MB RAM. Start it at boot with systemd / launchd / Task Scheduler, point Kilo Code, Continue, or the JetBrains AI Assistant custom endpoint at `http://127.0.0.1:8787/v1`, and the metrics stay consolidated across VS Code and the CLI. If both are running, the second one joins the first instead of starting a duplicate.
>
> **Three install paths:**
>
> A) **AIFlowBridge: Install standalone gateway** command in the VS Code extension - one click, platform-matched binary from GitHub Releases (~30 s).
> B) **Manual download** of the prebuilt archive for your OS - extract and run.
> C) **Build from source** - `git clone` + `npm ci` + `npm run build:standalone`.

The release workflow names `aiflowbridge-server-win-x64.zip`, Node.js 20+ on the target. `docs/standalone.md` gives `%LOCALAPPDATA%\aiflowbridge\` as the Windows default and Task Scheduler as an autostart option.

From `docs/providers.md` and `docs/cost.md`:

> This is the default route on 2.17.0+ and is the only route verified to work in the field, for every Google account. It needs no programme enrolment and no OAuth. Bring-your-own Gemini API key, point at the public Gemini API, pay only what you consume on the GCP project tied to the key.

> | Google AI Studio (BYOK, default route) | $0.10 - $0.30 | $0.40 - $2.50 | USD | Gemini 3.8 / 3.7 / 3.6 Flash, Flash-Lite Latest, Flash Latest | Per-token (real charge on the user's GCP project; INDEPENDENT from any AI Studio Pro subscription) |

Those values are the project's 2026-10-24 indicative snapshot, not a live quote.

## Local and persisted-data security posture

From `SECURITY.md`:

> - API keys are stored exclusively in VS Code `SecretStorage` (the OS keychain). They never touch `settings.json` or any other file committed to the repo. On the standalone CLI, keys live in `AIFLOWBRIDGE_<VENDOR>_API_KEY` env vars or `<storageDir>/secrets.json` (`chmod 600` on POSIX).
> - Telemetry is local - request counts, tokens, and cost estimates stay on your machine. There is no remote analytics endpoint.
> - The local gateway binds to `127.0.0.1` only - it is not reachable from other machines on your network. On top of that, every request must pass the loopback `Host` / `Origin` guard (see Hardening Highlights).

> When `aiflowbridge.telemetry.captureSessionLog` is `true` (the default), every recorded request carries a sanitized + truncated `promptSummary` (max 500 chars) and `responseSummary` (max 1000 chars). Both are persisted to the on-disk telemetry file (`<globalStorageUri>/telemetry.json`) so the Shared Session panel + `GET /v1/sessions` + `GET /v1/replay/{id}` can replay them.

The documented controls include `captureSessionLog = false`, a session-log purge, per-entry byte cap, retention pruning, and local-only telemetry.

From `docs/standalone.md`:

> **Windows limitation.** Windows does not honor POSIX mode bits, so the `chmodSync(0o600)` call is a no-op there.
> NTFS ACLs apply, and by default `secrets.json` inherits the user's profile ACL (other local users on the same machine could read it).
> This is an accepted limitation of the current implementation: a future hardening pass could shell out to `icacls` on first write to lock the file down to the current user only.
> For now, the recommendation on Windows is to prefer the env-var resolution path (1) for any multi-user host.

**Capture note:** local prompt/response persistence and the Windows secret-file ACL are adoption costs separate from signature handling.

