# Q-ALTERNATIVE-CONTINUATION — Keklick Copilot Custom Endpoints primary-source capture

## Identity, acquisition, and scope

- **Project:** `keklick1337/custom-copilot`, default branch `master`, MIT license; Marketplace item `keklick1337.keklick-copilot`, listed as Free.
- **Version identity:** the examined live repository and Marketplace text requires VS Code **1.134.0 or newer** but did not expose the extension package version. A third-party directory shows 1.0.28 dated 2026-07-30 with an older VS Code requirement; that stale third-party value is **not** used as the current version. A pinned VSIX/manifest remains necessary for implementation or adoption claims.
- **Primary URLs:**
  - https://github.com/keklick1337/custom-copilot
  - https://marketplace.visualstudio.com/items?itemName=keklick1337.keklick-copilot
- **Access:** relevant primary-page text was obtained and read through `web_search`. Direct `webfetch`, GitHub API, Browser, and packaged-source access were unavailable. The captured text is the project's README/interface claim, not a review of its bundled TypeScript or an exact-failure run.
- **Capture convention:** quoted passages are verbatim within the excerpt boundaries shown. Omitted material is marked with an ellipsis. Capture notes are not source claims.

## Provider and claimed real-signature replay

From the project README and Marketplace text:

> This extension registers a **Language Model Chat Provider** for GitHub Copilot Chat. It lets
> you add your own models — from a self‑hosted server, a cloud OpenAI‑compatible router, a local
> Ollama install, or the native Anthropic / Gemini / Z.AI APIs — and use them directly inside the
> Copilot Chat model picker, with full support for tools, vision, and reasoning/thinking output.

> - **Multi‑turn thinking that survives tool calls** — Anthropic thinking signatures and
>  redacted blocks, Gemini `thoughtSignature`s, OpenRouter `reasoning_details` and Responses
>  encrypted reasoning are kept with the chat history and replayed to the same model, so
>  agent‑mode tool loops with thinking enabled keep working. Reasoning is echoed back
>  automatically only where the provider requires it (DeepSeek, Kimi, MiMo).

> | `gemini` | `POST {baseUrl}/v1beta/models/{model}:streamGenerateContent?alt=sse` | Native Google Gemini API; tool schemas sanitized to Gemini's Schema subset, thought signatures preserved, Gemini 3 call ids and multimodal tool results. |

> - **Robust streaming** — in‑stream errors are surfaced instead of silently truncating;
>  output‑limit / content‑filter stops are shown in the answer; an empty response becomes a
>  retryable error; parallel tool calls are assembled correctly even when a server reuses the
>  same index; orphaned tool calls (e.g. after cancelling) are repaired for strict APIs;
>  `Retry‑After` is honored.

**Capture note:** the examined README does not specify a synthetic-signature fallback, cache key, TTL, eviction policy, or behavior for a tool call that Gemini never emitted. No such behavior is inferred from “preserved.”

## `#delegate` background reports and automatic idle resume

From the README:

> `#delegate` starts a **subagent**: its own tool loop in a **fresh context**, on **exactly the model
> selected in the chat** (like VS Code's built-in `runSubagent`) — the same config, even when several
> configs share one model id (e.g. five `glm-5.3` with different settings are told apart by their
> `provider:idx:id::configId` identifier). Unlike `runSubagent`, it runs in the
> **background** (Claude Code style): the call returns immediately with the agent id and the main
> agent keeps working or talking to you while one or several agents run in parallel.

> **How reports reach the main agent** when an agent finishes:
>
> 1. The main agent is blocked in `#waitAgents` (only when chat pausing is off, or for agents that
>  do not post to the chat) → it wakes up at once with the report.
> 2. The main turn is still running (it is busy with other work) → a short notice is added to
>  its next model request (our models) until it reads the report with `#waitAgents`.
> 3. The main turn has ended → after `customcopilot.subagent.autoResumeIdleMs` of idle time the
>  report is **posted as a new message to the chat session that started the agent**, so the main
>  agent starts working again (`customcopilot.subagent.autoResume`, on by default). If that session
>  is not the focused one, it is opened first; your unsent draft in the input box is kept. The post
>  waits until the main turn has really ended (its last model response called no tools), so it never
>  cancels a tool confirmation the chat is waiting for. Agents you stop yourself are not reported this way
>  (their state stays readable in the agent list). The post shows up as a **📨 Background agent
>  report** message with each agent's report. If the chat is busy at that moment it is queued like a
>  message you typed. If you pressed **Stop** in the chat (VS Code then holds your queued messages and
>  would ask *"You already have pending requests"*), the report is not posted by itself — a
>  notification offers **Post report to chat** instead.

> **No round limit by default** (like Claude Code, where the built-in agents have no `maxTurns`):
> an agent works until its task is done — its context is auto-compacted when it fills up. Guards
> instead of a budget: a **loop detector** (the very same tool call 3× in a row → the agent is told to
> change approach, 6× → it must write its report; waiting on its own sub-agents does not count) and a
> **safety cap of 500 rounds**. A cap can still be set per agent (`maxSteps`), per custom agent type
> (`maxTurns` in its frontmatter) or for all agents (`customcopilot.subagent.maxSteps`, `0` = no limit).

**Capture note:** this is a new-user-message lifecycle for reports from Keklick's own `#delegate` agents. The passage does not claim to observe built-in `task`/`runSubagent` agents, background shell completions, or arbitrary `thought_signature` errors.

## Requirements, installation, proposed API, and privacy

From the README:

> - VS Code **1.134.0** or newer.
> - GitHub Copilot Chat installed.
> - An endpoint URL and (usually) an API key.

> This extension uses the `chatProvider` proposed API. VS Code logs a
> warning (`CANNOT USE these API proposals 'chatProvider'`) if the extension isn't in VS Code's
> pre-approved allowlist, but this is **non-blocking** — the extension only uses the proposed API
> for model registration, not for the gated enhanced capabilities (`editTools`, `isDefault`,
> `requiresAuthorization`). Models appear in the picker and chat works normally without any
> extra flags. If you want to silence the warning, launch with:
>
> `code --enable-proposed-api=keklick1337.keklick-copilot`

> 1. Install **Copilot Custom Models Endpoint** from the Marketplace (or `code --install-extension extension.vsix`).
> 2. Open the **Custom Copilot** view from the activity bar (the sidebar icon) to open the configuration panel.
> 3. Add a provider: pick a **preset** from the grouped Quick‑Setup dropdown (or type a custom base URL), then fetch the model list or add models manually.
> 4. Set the provider's API key when prompted, or run **Custom Copilot: Set API Key For Source** from the Command Palette.
> 5. In Copilot Chat, open the model picker → **Manage Models…** → choose **CustomCopilot**, and enable the models you want.

> **Bring Your Own Key (BYOK).** You supply the endpoint and API key; nothing is proxied through any third party. A built‑in privacy default disables VS Code telemetry on first run so the names of the models/providers you use are not reported.

> - **Privacy‑conscious logging** — full conversation dumps require an explicit opt‑in
>  (`customcopilot.logMessageContent`); header values are masked denylist‑by‑default in the
>  curl‑reproduction debug output, so custom auth headers never leak into logs.

> `customcopilot.logLevel` | `off` | File log level → `~/.copilot/customcopilot/logs/`.
> `customcopilot.logMessageContent` | `false` | Privacy opt‑in: when enabled AND `logLevel` is `debug`, full chat message content is written to the log file.

Provider secrets are named `customcopilot.apiKey.<providerLowercase>`; key pools can rotate across requests. The README does not supply a Windows-specific exact-failure validation.

## Source and configuration limits for this investigation

The native Gemini adapter is selected per model with `apiMode: "gemini"` and a Gemini base URL; the adapter posts to `{baseUrl}/v1beta/models/{model}:streamGenerateContent?alt=sse`. The README's broad feature set includes multi-key rotation and optional remote key sources, so a validation run must pin the actual key/model/configuration and must not silently rotate provider, model, or project during a signature test.

The README credits `oai-compatible-copilot by JohnnyZ93`, `microsoft/vscode`, and Hermes Agent. Those sources are leads for code review, not substitutes for a versioned Keklick implementation capture. No exact host-fabricated `read_agent`, built-in background-shell failure, or Windows trace was found in the captured project text.

