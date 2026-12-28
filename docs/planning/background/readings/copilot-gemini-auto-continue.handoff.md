<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# copilot-gemini-auto-continue.handoff.md

**Document:** `docs/background/copilot-gemini-auto-continue.handoff.md` (whole, lines 1–37)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This is a technical handoff note for a developer-tooling workaround (not a core end-user product feature): automatically submitting `Continue` to a VS Code GitHub Copilot agent chat whenever a Gemini orchestrator turn fails due to an unsigned `read_agent` function call (`thought_signature` missing). It sketches a two-part design (Copilot SDK hooks writing a signal file plus a local VS Code extension that submits `Continue` after a quiet period), but sounds explicitly exploratory and unsettled: it is framed as a handoff with six open research items that must be verified in VS Code before building.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-01` | `claim` | An orchestrator session running under a Gemini model in GitHub Copilot agent mode (VS Code) fails with a chat error reporting 5 retries, 502/400 `INVALID_ARGUMENT`, and `"Function call is missing a thought_signature in functionCall parts"` on `default_api:read_agent`. | Problem |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-02` | `claim` | Gemini rejects any request whose active turn holds a function call without a thought signature, and the Copilot host injects unsigned `read_agent` calls that the agent cannot prevent on an idle wake-up when a subagent completes and when a background terminal command finishes between the orchestrator's polls. | Problem |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-03` | `claim` | The owner currently recovers by typing `Continue`, which works because a new user message starts a new turn so the unsigned call is no longer in the active turn Gemini checks. | Problem |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-04` | `want` | When this unsigned `read_agent` / missing `thought_signature` error ends a turn, automatically send `Continue` to that chat. (Vague on scope: does not specify how the user enables or disables it, or whether it applies to all sessions.) | Problem |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-05` | `claim` | VS Code's Copilot agent runs on the Copilot SDK runtime (`@microsoft/copilot-sdk`), which executes user hooks loaded from `.github/hooks/*.json`, `~/.copilot/hooks/`, and the `hooks` key of `.claude/settings.json`. | Existing knowns (1) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-06` | `claim` | Measured on Copilot CLI 1.0.91, `errorOccurred` fires once per retry for a failed model call (six payloads for 5 retries, all `errorContext: model_call, recoverable: true`) with no turn-failure terminal event, and its output is not consumed so it can observe but not act. | Existing knowns (2) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-07` | `claim` | As far as available sources show, `agentStop` does not fire on a failed turn (docs cover only `stopReason: "end_turn"`, and VS Code treats `session.error` as the end of the turn by emitting a Try Again chat error and clearing the active turn), so no hook can answer a failed turn with a continue prompt. | Existing knowns (3) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-08` | `claim` | Hook payload field format depends on event-name casing in config: camelCase (`errorOccurred`, `agentStop`) uses camelCase fields and a numeric ms `timestamp` (`sessionId`, `timestamp`, `cwd`, plus `error` / `errorContext` / `recoverable` or `transcriptPath` / `stopReason` / `stop_hook_active`), while PascalCase (`ErrorOccurred`, `Stop`) uses snake_case fields and an ISO 8601 `timestamp`. | Existing knowns (4) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-09` | `claim` | `agentStop` accepts `{ "decision": "block" \| "allow", "reason": string }`, where `block` forces another agent turn using `reason` as the prompt, and after 8 consecutive blocks the runtime ends the turn anyway. | Existing knowns (5) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-10` | `claim` | No setting documented on the VS Code hooks page or the hooks reference retries or continues a failed request. | Existing knowns (6) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-11` | `design` | Split detection and action: use a Copilot hook for detection and a small local VS Code extension for the action, because no hook runs after the failed turn. | Proposed solution |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-12` | `design` | Detector: an `errorOccurred` hook that appends `{ sessionId, timestamp }` to a signal file when `errorContext` is `model_call` and `error.message` contains `thought_signature`. (Vague: signal file location, format, and cleanup are not specified.) | Proposed solution (1) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-13` | `design` | Activity signal: a `preToolUse`/`postToolUse` (or `userPromptSubmitted`) hook that records each session's last activity time so a retry that recovered is distinguished from a turn that failed. (Vague: leaves open which hook(s) to use and where the timestamp is stored.) | Proposed solution (2) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-14` | `design` | Actor: a VS Code extension watches the signal file; when a burst of `thought_signature` errors ends and no activity for that session follows within a quiet period longer than the retry window, it treats the turn as failed and submits `Continue` to the chat via a VS Code command such as `workbench.action.chat.open` with `{ query: "Continue" }`. (Vague: exact quiet-period duration is not specified.) | Proposed solution (3) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-15` | `claim` | The observed retries for a failing turn took about 17 seconds in total. | Proposed solution (3) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-16` | `limit` | The extension sends `Continue` once per failure and caps consecutive sends. (Vague: does not state the cap value or behavior once the cap is reached.) | Proposed solution (3) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-17` | `question` | Do knowns 2 and 3 hold in VS Code, not just the CLI: when reproduced with a logging hook (or checked in `copilotAgentSession.ts`), does `errorOccurred` fire six times with `errorContext: model_call` and does `agentStop` stay silent? | Research items to resolve (1) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-18` | `question` | Does `workbench.action.chat.open` with `{ query, isPartialQuery: false }` submit into the existing agent chat in agent mode while keeping its session, is there a command or API that targets a chat session by id, and what happens with several chat sessions open or with the chat view hidden? | Research items to resolve (2) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-19` | `question` | Does the hook payload's `sessionId` correspond to any chat session resource or id an extension can address, and if not, can the extension at least confirm the active chat is the failed one? | Research items to resolve (3) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-20` | `question` | Which hook, if any, fires on the first successful model call after a recovered retry, and if none fires before the next tool call, how long must the quiet period be to avoid sending `Continue` into a turn that is still running? | Research items to resolve (4) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-21` | `question` | Does `sessionEnd` (whose reasons include `"error"`) fire when the turn fails or only when the chat session closes, making it the terminal event knowns 2 and 3 lack if it fires on failure? | Research items to resolve (5) |
| `BG-COPILOT-GEMINI-AUTO-CONTINUE-22` | `question` | Can a workspace-local, unpublished VS Code extension (for example installed from a folder) perform this action without a marketplace publish, and does it require any proposed API? | Research items to resolve (6) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None. (`BG-COPILOT-GEMINI-AUTO-CONTINUE-21` explicitly asks whether `sessionEnd` provides the terminal event that `BG-COPILOT-GEMINI-AUTO-CONTINUE-06` and `BG-COPILOT-GEMINI-AUTO-CONTINUE-07` report as missing, rather than asserting a contradiction.)
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- **Problem:** The verbatim chat error excerpt details (such as `position 735`) and the reference link to `[copilot-gemini](copilot-gemini.md)` (not present under `docs/background/`), which points to external avoidance rules rather than defining this tool's behavior.
- **Existing knowns (1–3):** Source citations (`src/vs/platform/agentHost/node/copilot/copilotAgentSession.ts`, `microsoft/vscode#349561`, `vanillagreencom/kendex#3558`, `microsoft/vscode#350011`, and the GitHub Copilot hooks reference URL) that back the platform claims.
- **Research items to resolve (1):** The reading-progress note that `copilotAgentSession.ts` is about 830k characters and only the first ~40k have been read so far.
{{/section:set_aside}}
