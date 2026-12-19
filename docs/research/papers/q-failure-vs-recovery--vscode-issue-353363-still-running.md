# Captured primary source: VS Code issue 353363, timestamped still-running trace

## Identity and version

- Title: **Agents window: Copilot reports “Native model HTTP stream timed out” every 10 minutes with local Ollama, while inference continues**
- Repository: `microsoft/vscode`
- Issue: https://github.com/microsoft/vscode/issues/353363
- Issue author: `efflixi`
- Created: 2026-12-13T01:24:47Z; updated in the captured metadata at 2026-12-13T01:37:37Z
- Reported environment:
  - VS Code **1.150.0**, x64, commit `c1c08d4bc39acf595a956a93846b9cd257d466af`
  - Linux Mint 22, kernel 6.8.0-139-generic
  - Agents window, Copilot harness, interactive agent session, local workspace
  - Official `ollama.ollama` **0.0.14**, Ollama **0.40.22** on loopback, native `POST /api/chat`
  - Local alias based on `qwen4:35b-a3b-q4_K_M`, 65,536-token context
  - Reported generation rate about 13–15 tokens/s; expected individual model calls to take 20–30 minutes
  - Copilot Chat extension version was not separately reported
- Capture scope: issue metadata and the relevant timeline/correlation passages returned by the primary-source web search. This is a user report, not a reproduction run by this research run.
- Evidence level: **reviewed** for the reported timeline and environment.

## Passages examined: summary and actual behavior

The issue says that during one follow-up turn the UI kept showing activity for **51 minutes**. Copilot recorded **five recoverable model-call timeouts about 600 seconds apart**, while Ollama continued generating tokens and another near-identical request appeared to queue while the first was still running.

Under “Actual,” the reporter says the turn appeared to be working. There was no usable answer and no `assistant.message` or `session.usage_record` between turn start and abort. The timeline, local time on 2026-12-12, is:

| Time | Copilot session event |
| --- | --- |
| 18:54:45 | User message and assistant turn start |
| 19:04:45 | First recoverable model-call timeout |
| 19:14:46 | Second |
| 19:24:47 | Third |
| 19:34:48 | Fourth |
| 19:44:49 | Fifth |
| 19:45:57 | Manual abort and turn end |

All five `hook.start` events had this relevant shape, and every corresponding `hook.end` reported success for the error hook:

```json
{
  "hookType": "errorOccurred",
  "input": {
    "error": {
      "name": "Error",
      "message": "Native model HTTP stream timed out"
    },
    "errorContext": "model_call",
    "recoverable": true
  }
}
```

## Passages examined: provider correlation

| Ollama HTTP end | Duration | Approximate start | Status |
| --- | ---: | --- | --- |
| 19:22:13 | 27m 20s | 18:54:53 | 200 |
| 19:43:39 | 38m 50s | 19:04:49 | 200 |

The reporter says the second request appeared about four seconds after the first error while the first request was still active. The first inference evaluated 37,793 input tokens and generated 19,506 tokens at 13.30 tokens/s with `truncated = 0`. At 19:22:13, the same runner slot began a new prompt with substantial cache overlap. The reporter explicitly does **not** claim to map every hook to a particular HTTP request or to prove identical payloads.

## Use and limits in this question

This is direct, exact-version VS Code evidence that an `errorOccurred`/`model_call` sequence can have roughly **600-second inter-error gaps while the turn remains active**. Any burst-gap or quiet rule below that gap can declare a false “ended” state between retries. Even a rule above 600 seconds would not be proven safe for other models or for a recovered final response with no subsequent tool hook.

The trace does not show a successful recovered call and does not match the `thought_signature` filter. It is a still-running counterexample to treating a 17-second observation as a general bound, not a replacement for the missing failed/recovered Gemini timelines.
