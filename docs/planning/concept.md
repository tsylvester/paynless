<!-- Template: concept_record.md -->
# Auto-continue after Copilot's unsigned `read_agent` rejection

{{#section:concept}}
## Concept
An orchestrator session running under a Gemini model in GitHub Copilot agent mode (VS Code) can die with a chat error when Gemini rejects a request whose active turn holds a function call without a thought signature. The Copilot host injects unsigned `read_agent` calls that the agent cannot prevent.

When this error would otherwise end a turn, enable the orchestrator to continue automatically until it reaches its own halt conditions. Sending `Continue` through a hook and a small local VS Code extension is a proposed method, not a requirement. An existing extension or proxy, or a mechanism reused from one, may be adopted instead if it resolves the exact failure.

This is a capability addition to the `paynless` repository (this repo). `paynless` was developed by the owner for their own use and released publicly as FOSS because of its general utility; the owner is not concerned with maximizing user count.

It is also desirable to convert `paynless` from a GitHub repository template into a VS Code-compatible extension available in the VS Code Marketplace; work resolving `thought_signature` that contributes to that transformation is an acceptable scope extension.
{{/section:concept}}

{{#section:users_and_problem}}
## Users and Problem
The user is the owner of an orchestrator session running under a Gemini model in GitHub Copilot agent mode (VS Code).

Gemini rejects any request whose active turn holds a function call without a thought signature. The Copilot host injects unsigned `read_agent` calls that the agent cannot prevent: on an idle wake-up when a subagent completes, and when a background terminal command finishes between the orchestrator's polls. The resulting chat error reports that the request failed after retries.

The owner recovers by typing `Continue`. This works because a new user message starts a new turn, so the unsigned call is no longer in the active turn Gemini checks.
{{/section:users_and_problem}}

{{#section:use_cases}}
## Use Cases
### UC-01: Recovering an orchestrator turn ended by the unsigned-call rejection

An owner is running an orchestrator session under a Gemini model in GitHub Copilot agent mode in VS Code. A subagent completes during an idle wake-up, or a background terminal command finishes between the orchestrator's polls. The Copilot host injects an unsigned `read_agent` call, Gemini rejects the request, and the turn dies with the chat error. The owner currently recovers by typing `Continue`; the owner needs the orchestrator to continue automatically after the rejection, whether through automatic `Continue`, an existing extension or proxy, or a reused mechanism that resolves the exact failure.
{{/section:use_cases}}

{{#section:user_stories}}
## User Stories
| ID | User story | Use case |
| --- | --- | --- |
| US-01 | As the owner of an orchestrator session running under a Gemini model in GitHub Copilot agent mode in VS Code, I want the orchestrator to continue automatically after the unsigned `read_agent` rejection, using automatic `Continue` or another evidenced method that resolves the exact failure, so that I do not have to recover the session manually. | UC-01 |
{{/section:user_stories}}

{{#section:outcomes_sought}}
## Outcomes Sought
- Enable the orchestrator to continue after the unsigned `read_agent` rejection until it reaches its own halt conditions, using automatic `Continue`, an existing extension or proxy, or a mechanism reused from one.
- Evaluate adopting an existing extension or proxy when it resolves the exact failure; otherwise evaluate reusing its signature-preservation or fallback mechanism within `paynless`.
- If the hook/`Continue` method is selected, distinguish a recovered retry from a failed turn and send once per failure without a consecutive-send cap, without sending into a turn that is still running.
- Convert `paynless` from a GitHub repository template into a VS Code-compatible extension available in the VS Code Marketplace where the `thought_signature` work contributes to that transformation.
{{/section:outcomes_sought}}

{{#section:requirements}}
## Requirements
| ID | Requirement | Owner's statement |
| --- | --- | --- |
| REQ-ERROR-SIGNAL | If the hook/`Continue` method is selected, detect the specific model-call failure and record its session and time. | "When `errorContext` is `model_call` and `error.message` contains `thought_signature`, append `{ sessionId, timestamp }` to a signal file." |
| REQ-ACTIVITY-SIGNAL | If the hook/`Continue` method is selected, record session activity so recovery can be distinguished from failure. | "a `preToolUse`/`postToolUse` (or `userPromptSubmitted`) hook that records each session's last activity time, so a retry that recovered is told apart from a turn that failed." |
| REQ-FAILED-TURN | If automatic `Continue` is selected, send only after the error burst and subsequent quiet period establish a failed turn. | "When a burst of `thought_signature` errors ends and no activity for that session follows within a quiet period longer than the retry window (the observed retries took about 17 s in total), it treats the turn as failed and submits `Continue` to the chat." |
| REQ-CHAT-SUBMISSION | Enable the orchestrator to continue after the failure, using automatic `Continue`, an existing extension or proxy, or a reused mechanism that resolves the exact failure. | "If these actually solve the problem of continuation, that is sufficient. The manual 'continue' injection was a proposed solution, not a requirement per se." |
| REQ-SEND-LIMITS | For automatic `Continue` sends, send once per failure without imposing a consecutive-send cap; the continued agent retains authority over its own halt conditions. | "No limit, the agent being continued has its own halt conditions, all we are doing is stepping it past the harness bug so it can reach its own halt conditions." |
{{/section:requirements}}

{{#section:constraints}}
## Constraints
- The Copilot host injects the unsigned `read_agent` calls; the agent cannot prevent them.
- `errorOccurred` fires for a failed model call once per retry, with no terminal event, and its output is not consumed: the event can observe, not act.
- `agentStop` does not fire on a failed turn as far as every source shows, so no hook can answer a failed turn with a continue prompt.
- No identified setting retries or continues a failed request.
- The observed retries took about 17 seconds in total; the proposed quiet period must be longer than the retry window.
{{/section:constraints}}

{{#section:preferences_concessions_non_goals}}
## Preferences, Concessions and Non-Goals
| ID | Topic | Disposition | Owner's statement |
| --- | --- | --- | --- |
| P-HOOK-EXTENSION | Detection and action | Preference | "Detection is a hook; the action is a small local VS Code extension, because no hook runs after the failed turn." |
| P-LOCAL-EXTENSION | Extension packaging | Preference for investigation | "Can a workspace-local, unpublished extension (for example installed from a folder) do this without a marketplace publish, and does it need any proposed API?" |
| P-ALTERNATIVE-METHODS | Continuation method | Preference | "If these actually solve the problem of continuation, that is sufficient. The manual 'continue' injection was a proposed solution, not a requirement per se." Existing tools may be adopted, or their methods reused within `paynless`. |
| P-VSC-MARKETPLACE | Extension transformation | Accepted scope extension | "it is desirable to convert paynless from a GitHub repo template into a VSC-compatible extension available in the VSC marketplace, so if the work resolving thought_signature contributes to transforming this into a VSC package, that is an acceptable scope extension." |
{{/section:preferences_concessions_non_goals}}

{{#section:research_areas}}
## Research Areas
| Area | Outcome without a known method | Gated document |
| --- | --- | --- |
| `copilot-gemini-auto-continue` | Resolve how to enable the orchestrator to continue after the unsigned `read_agent` rejection, including evaluation of existing extension/proxy adoption or mechanism reuse, the fallback hook/`Continue` construction, and transformation into a VS Code-compatible extension suitable for Marketplace distribution. | `technical_approach` |
{{/section:research_areas}}

{{#section:answers}}
## Answers to Document Questions
| Document | Question | Owner's answer |
| --- | --- | --- |
| `business_case` | OQ-OWNER-01: Is the intended scope solely automatic recovery for the owner's local orchestrator sessions, or a product for other users as well? If broader use is intended, which user segment and distribution objective apply? | "capability addition to paynless repo (this repo)" |
| `business_case` | OQ-OWNER-02: What value and financial constraints apply? | "Not relevant" |
| `business_case` | OQ-OWNER-03: What is the maximum permitted number of consecutive automatic sends, what resets the count, and what happens at the cap? | "No limit, the agent being continued has its own halt conditions, all we are doing is stepping it past the harness bug so it can reach its own halt conditions." |
| `business_case` | RO-VALIDATION-01: Should occurrence/recovery evidence and representative-user validation be pursued? | "Not relevant" |
| `business_case` | RO-COMPETITIVE-01: Should current alternatives be researched and compared? | "Not relevant" |
| `business_case` | RO-MARKET-01: Is broader market sizing or user-growth evidence required? | "The paynless product was developed by owner for their own use, released to public as FOSS because of its general utility. Owner isn't concerned with maximizing user count since it's a publicly released personal utility." |
| `success_metrics` | OQ-METRICS-01: Who owns evidence collection, reconciliation, measurement review, and escalation? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `success_metrics` | OQ-METRICS-02: How often should measures be reviewed or reported, and should qualifying failures or guardrail breaches trigger additional reports? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `success_metrics` | OQ-METRICS-03: Who should be notified of each breach or miss, through what route, and what action should follow? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `technical_approach` | Is manual `Continue` injection mandatory, or may existing tools or their mechanisms be used? | "If these actually solve the problem of continuation, that is sufficient. The manual 'continue' injection was a proposed solution, not a requirement per se. If we discover that they can act in lieu of the proposed method, resolving the problem, we can evaluate adopting them instead. Even if the existing AIFlowBridge or gemini-thought-signature-proxy aren't suitable for this specific case, their method may show us how to resolve it within our context." |
| `technical_approach` | Is conversion into a VS Code Marketplace-compatible extension in scope? | "it is desirable to convert paynless from a GitHub repo template into a VSC-compatible extension available in the VSC marketplace, so if the work resolving thought_signature contributes to transforming this into a VSC package, that is an acceptable scope extension." |
{{/section:answers}}

{{#section:references}}
# References
- [Owner-supplied handoff: auto-continue after Copilot's unsigned `read_agent` rejection](../background/copilot-gemini-auto-continue.handoff.md)
- [Copilot/Gemini harness notes cited by the handoff](../background/copilot-gemini.md)
- [microsoft/vscode#349561](https://github.com/microsoft/vscode/pull/349561), cited by the handoff for Copilot SDK hooks.
- [vanillagreencom/kendex#3558](https://github.com/vanillagreencom/kendex/pull/3558), cited by the handoff for measured `errorOccurred` behavior.
- [microsoft/vscode#350011](https://github.com/microsoft/vscode/pull/350011), cited by the handoff for VS Code's model-failure path.
- [GitHub Copilot hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference), cited by the handoff for hook behavior and payloads.
- [AIFlowBridge on the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=laurentOngaro.aiflowbridge), an owner-identified alternative-method candidate.
- [Keklick Copilot Custom Endpoints on the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=keklick1337.keklick-copilot), a signature-preservation candidate identified during research.
- [`gemini-thought-signature-proxy`](https://github.com/john-raymon/gemini-thought-signature-proxy), an owner-identified alternative-method candidate.
{{/section:references}}
