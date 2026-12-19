# Captured primary source: VS Code issue 351289, failed retry wait

## Identity and version

- Title: **Agent host BYOK proxy turns extension provider errors into 502, so the Copilot runtime retries non-retryable errors (context window exceeded) 5 times**
- Repository: `microsoft/vscode`
- Issue: https://github.com/microsoft/vscode/issues/351289
- Issue author: `bspeagle`
- Created: 2026-11-30T19:14:10Z; updated in the captured metadata at 2026-11-30T19:22:04Z
- Reported environment: **VS Code 1.148.0**, macOS arm64, built-in Copilot Chat, Copilot agent-host session with an extension-contributed `LanguageModelChatProvider`
- Capture scope: issue metadata and the relevant problem/actual-behavior passages returned by the primary-source web search. Comments not returned by the search are not captured or relied upon.
- Evidence level: **reviewed** for the reported failed-retry behavior and version. This is a user report, not a reproduction run by this research run.

## Passages examined

The issue states:

> In a Copilot (agent host) session using a model from a third-party `LanguageModelChatProvider`, any error the provider throws before streaming output reaches the Copilot runtime as an HTTP 502 from the BYOK loopback proxy. The runtime retries 5xx responses, so errors that can never succeed on retry are retried 5 times before the user sees them.

Its displayed failure is:

```text
Failed to get response from the AI model; retried 5 times (total retry wait time: 14.31 seconds).
Last error: 502 <provider message saying the prompt is too long>
```

The reproduction grows a conversation beyond the model's context window. The provider's upstream API rejects the request with HTTP 400, while the extension throws an error that the BYOK loopback proxy presents to the runtime as 502.

Under “Actual,” the issue says `byokLmProxyService.ts` on `main` returns 502 `api_error` for every provider error before output, and that its comment notes the runtime retries 5xx but surfaces 4xx directly. The report's expected behavior is to surface a non-retryable context-length failure once rather than wait through all five retries.

## Use and limits in this question

This is an exact-version **failed-turn** data point: five retries ended in failure, and the runtime reported 14.31 seconds as “total retry wait time.” It shows why a value around 15–17 seconds can describe retry backoff, not a proven upper bound from the first error to a recovered response or to the next tool hook.

It contains no timestamped `errorOccurred`, `preToolUse`, `postToolUse`, `agentStop`, or successful-recovery sequence. It therefore cannot supply G, Q, or a safe quiet period. It also does not establish that the owner's `thought_signature` failure has the same upstream status or retry count.
