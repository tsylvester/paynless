<!-- Template: thesis_feature_spec.md -->
{{#section:feature_name}}
# Feature Name

**Source — `docs/planning/concept.md`, title and “Concept” (lines 2 and 6–10):** Auto-continue after Copilot's unsigned `read_agent` rejection.

**Source — `docs/planning/concept.md`, “Concept” and “Answers to Document Questions” (lines 10 and 87):** This feature is a capability addition to the `paynless` repository (this repo).
{{/section:feature_name}}

{{#section:feature_objective}}
## Feature Objective

**Source — `docs/planning/concept.md`, “Concept,” “Users and Problem,” “Outcomes Sought,” and “Research Areas” (lines 6–10, 15–21, 38–41, and 76–80):** Enable the affected orchestrator to continue automatically when Gemini's rejection of a request whose active turn contains the host-injected unsigned `read_agent` call would otherwise end its turn, until it reaches its own halt conditions and without requiring the owner to type `Continue`. Automatic `Continue` through a hook and small local VS Code extension is one candidate, not a requirement. An existing extension or proxy may instead be adopted, or its signature-preservation or fallback mechanism adapted or reused within `paynless`, when evidence shows that it resolves the exact failure. The agent is not required to prevent the host injection, and no continuation method is selected here.

**Source — `docs/planning/concept.md`, “Concept,” “Outcomes Sought,” and P-VSC-MARKETPLACE (lines 10, 12, 43, and 73):** Where the `thought_signature` work contributes, the accepted scope extension is conversion of `paynless` from a GitHub repository template into a VS Code-compatible extension suitable for VS Code Marketplace distribution.

**Source — `docs/planning/concept.md`, “Outcomes Sought” and REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, and REQ-SEND-LIMITS (lines 38–42, 51–52, and 54):** If automatic `Continue` is selected, recovery must distinguish a retry that recovered from a failed turn, wait for the error burst and subsequent quiet period to establish failure, and send exactly once per confirmed failure. Automatic sends have no consecutive-send cap. Whatever evidenced method is selected, the continued agent's own halt conditions govern stopping; the fallback's hook- and submission-specific criteria do not become requirements for an alternative method.
{{/section:feature_objective}}

{{#section:user_stories}}
## User Stories

**Source — `docs/planning/concept.md`, UC-01 and US-01 (lines 24–28 and 31–35):** The owner record supplies one use case and one user story; no additional actor or story is assumed.

| ID | User story | Use case |
| --- | --- | --- |
| US-01 | As the owner of an orchestrator session running under a Gemini model in GitHub Copilot agent mode in VS Code, I want the orchestrator to continue automatically after the unsigned `read_agent` rejection, using automatic `Continue` or another evidenced method that resolves the exact failure, so that I do not have to recover the session manually. | UC-01 |
{{/section:user_stories}}

{{#section:acceptance_criteria}}
## Acceptance Criteria

**Source — `docs/planning/concept.md`, “Outcomes Sought,” “Requirements,” “Constraints,” “Preferences, Concessions and Non-Goals,” and “Research Areas” (lines 38–43, 46–54, 57–63, 66–73, and 76–80):** These criteria express the required feature behavior and accepted scope extension without selecting the unresolved technical method. Hook- and automatic-`Continue`-specific criteria apply only if that candidate is selected.

| ID | Source | Acceptance criterion |
| --- | --- | --- |
| AC-01 | REQ-ERROR-SIGNAL, `docs/planning/concept.md` line 50 | If the hook/`Continue` method is selected, when `errorContext` is `model_call` and `error.message` contains `thought_signature`, append `{ sessionId, timestamp }` to a signal file. |
| AC-02 | REQ-ACTIVITY-SIGNAL, `docs/planning/concept.md` line 51 | If the hook/`Continue` method is selected, record each session's last activity time from `preToolUse`/`postToolUse` (or `userPromptSubmitted`) hook activity so a retry that recovered can be distinguished from a turn that failed. |
| AC-03 | REQ-FAILED-TURN and “Constraints,” `docs/planning/concept.md` lines 52 and 63 | If automatic `Continue` is selected, treat a turn as failed only when its burst of `thought_signature` errors has ended and no activity for that session follows within a subsequent quiet period longer than the retry window. The observed retries took about 17 seconds in total; that observation does not by itself establish the final quiet-period value. |
| AC-04 | “Outcomes Sought,” REQ-ACTIVITY-SIGNAL, and REQ-FAILED-TURN, `docs/planning/concept.md` lines 42, 51, and 52 | If the hook/`Continue` method is selected, do not send `Continue` into a turn that is still running or a retry that recovered. Use activity for the affected session to discriminate recovery from failure; absence of that activity is necessary for AC-03 failure confirmation. |
| AC-05 | US-01, “Outcomes Sought,” and REQ-CHAT-SUBMISSION, `docs/planning/concept.md` lines 35, 38–40, and 53; `docs/planning/business-case.md`, RO-TECH-01 (line 82) | After the unsigned-`read_agent` rejection would otherwise end the turn, enable the same orchestrator to continue automatically until its own halt conditions without requiring the owner to type `Continue`. Use automatic `Continue`, an adopted existing extension or proxy, or an adapted or reused mechanism that resolves the exact failure. If automatic `Continue` is selected, submit to the affected existing agent chat while keeping its session; do not substitute a different chat or new session. |
| AC-06 | “Outcomes Sought” and REQ-SEND-LIMITS, `docs/planning/concept.md` lines 40, 42, and 54 | For automatic `Continue` sends, send `Continue` once per confirmed failure and impose no consecutive-send cap. The continued agent retains authority over its own halt conditions. |
| AC-07 | “Outcomes Sought” and P-ALTERNATIVE-METHODS, `docs/planning/concept.md` lines 41 and 72 | Evaluate adopting an existing extension or proxy when it resolves the exact failure; otherwise evaluate adapting or reusing its signature-preservation or fallback mechanism within `paynless`. Adoption or adaptation requires evidence that the exact failure is resolved; this criterion does not select a candidate. |
| AC-08 | “Outcomes Sought” and P-VSC-MARKETPLACE, `docs/planning/concept.md` lines 43 and 73 | Where the `thought_signature` work contributes to the accepted transformation, convert `paynless` from a GitHub repository template into a VS Code-compatible extension suitable for VS Code Marketplace distribution. |
{{/section:acceptance_criteria}}

{{#section:dependencies}}
## Dependencies

| ID | Source | Dependency and status |
| --- | --- | --- |
| D-01 | `docs/planning/concept.md`, “Concept” and “Users and Problem” (lines 6–8 and 15–19) | The feature operates for an orchestrator session running under a Gemini model in GitHub Copilot agent mode in VS Code. Its triggering condition is Gemini's rejection of a request whose active turn holds the Copilot host's unsigned `read_agent` call; the agent cannot prevent that host injection. |
| D-02 | REQ-ERROR-SIGNAL, REQ-ACTIVITY-SIGNAL, and “Constraints,” `docs/planning/concept.md` lines 50–51 and 60–61 | If the hook/`Continue` method is selected, detection depends on the specified error and activity hook signals and their session/time records. `errorOccurred` fires once per retry, has no terminal event, and its output is not consumed; `agentStop` is not shown to fire on the failed turn. Detection and post-failure action therefore cannot be assumed to be the same hook. |
| D-03 | P-HOOK-EXTENSION and REQ-CHAT-SUBMISSION, `docs/planning/concept.md` lines 53 and 70 | If the fallback hook/`Continue` method is selected, the owner's preferred separation is hook-based detection and action by a small local VS Code extension. |
| D-04 | `docs/planning/concept.md`, “Outcomes Sought,” P-ALTERNATIVE-METHODS, and “Research Areas” (lines 38–41, 72, and 76–80), and `docs/planning/business-case.md`, RO-TECH-01 (line 82) | Continuation depends on an evidenced method that resolves the exact failure. Evaluate adopting an existing extension or proxy; if candidates are unsuitable, evaluate adapting or reusing their signature-preservation or fallback mechanisms within `paynless`. The fallback also requires failed-turn confirmation, failed-session mapping or confirmation, failure-versus-recovery discrimination, and existing-chat submission with session continuity. No candidate, adaptation, or fallback method is selected or concluded. |
| D-05 | P-LOCAL-EXTENSION, P-VSC-MARKETPLACE, and “Research Areas,” `docs/planning/concept.md` lines 71, 73, and 76–80 | For the fallback, the preferred local actor packaging is a workspace-local, unpublished extension, potentially installed from a folder. Whether that packaging works and whether it needs a proposed API remain investigation outcomes. Separately, where the `thought_signature` work contributes, conversion of `paynless` into a VS Code-compatible extension suitable for VS Code Marketplace distribution is an accepted scope extension. No local-packaging, proposed-API, transformation, or Marketplace-distribution outcome is concluded. |
| D-06 | “Outcomes Sought” and REQ-SEND-LIMITS, `docs/planning/concept.md` lines 40, 42, and 54 | The continued agent's own halt conditions govern stopping after recovery. Once-per-failure sending without a consecutive-send cap applies to automatic `Continue` sends; this feature must not introduce such a cap. These send-specific criteria do not constrain an alternative method that resolves the exact failure. |

**Source — `docs/planning/concept.md`, “Research Areas” (lines 76–80), `docs/agents/standards/planning/planning-documents/chain.md` (lines 29–31), and the current run selection:** The `copilot-gemini-auto-continue` research area is active and has no admitted conclusion for this document. Its declared outcome covers evaluation, adoption, or adaptation of existing methods, the fallback hook/`Continue` construction, and the VS Code Marketplace transformation. Its declared gate is `technical_approach`, not `feature_spec` or its `business_case` Read. It is therefore a dependency for resolving the later technical method, not a gate on authoring this feature specification and not a source of settled design claims here.
{{/section:dependencies}}

{{#section:success_metrics}}
## Success Metrics

**Source — `docs/planning/concept.md`, US-01, “Outcomes Sought,” REQ-SEND-LIMITS, and P-VSC-MARKETPLACE (lines 35, 38–43, 54, and 73):** The supported success measures are behavioral outcomes for the qualifying failure and the accepted conditional transformation. The owner record supplies no measurement cadence, failure-frequency baseline, or quantified time-saving target, so none is assumed.

**Source — `docs/planning/concept.md`, “Concept” and the answer to RO-MARKET-01 (lines 10 and 92):** `paynless` is the owner's personal utility, released publicly as FOSS for its general utility; maximizing user count is not an objective, so these measures include no user-growth or market-sizing target.

**Source — `docs/planning/concept.md`, the answers to OQ-METRICS-01 through OQ-METRICS-03 (lines 93–95):** The existing decisions for evidence collection, reconciliation, measurement review, reporting, breach notification, and escalation are preserved by reference: prescribe industry-standard solutions and automations that, at the end of the automation route, present the data to the responsible human party. This amendment adds no metrics owner question.

| ID | Source | Metric | Target |
| --- | --- | --- | --- |
| SM-01 | “Outcomes Sought,” REQ-FAILED-TURN, and REQ-SEND-LIMITS, `docs/planning/concept.md` lines 40, 42, 52, and 54; `docs/planning/business-case.md`, RO-TECH-01 (line 82) | Automatic `Continue` submissions to the affected existing chat for each distinct confirmed qualifying failure, when that method is selected. | Exactly one per confirmed failure, with no consecutive-send cap. |
| SM-02 | “Outcomes Sought” and REQ-FAILED-TURN, `docs/planning/concept.md` lines 42 and 52 | Automatic `Continue` submissions into a retry that recovered or a turn that is still running, when that method is selected. | Zero. |
| SM-03 | US-01, “Users and Problem,” and “Outcomes Sought,” `docs/planning/concept.md` lines 19, 21, 35, and 40 | Qualifying unsigned-`read_agent` rejections after which the owner must recover the session manually, including by typing `Continue`, instead of the selected method enabling automatic continuation until the orchestrator's own halt conditions. | Zero. |
| SM-04 | “Outcomes Sought” and P-VSC-MARKETPLACE, `docs/planning/concept.md` lines 43 and 73 | Status of the accepted transformation where the `thought_signature` work contributes: conversion of `paynless` from a GitHub repository template into a VS Code-compatible extension suitable for VS Code Marketplace distribution. | Converted and suitable for Marketplace distribution where the work contributes. |
{{/section:success_metrics}}

{{#section:_extra_content}}
## Additional Content

### Current Owner Record and Source Precedence

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 7) and `docs/planning/concept.md` (lines 10, 38–43, 53–54, 72–73, and 85–97):** The preserved business case remains as-is, while the current owner record controls any downstream difference. This specification therefore records a capability addition to `paynless`; automatic continuation until the orchestrator's own halt conditions by automatic `Continue` or another evidenced method; once-per-failure sending with no consecutive-send cap for automatic `Continue`; and, where the `thought_signature` work contributes, the accepted transformation into a VS Code-compatible extension suitable for Marketplace distribution. Items the current owner record marks “Not relevant” are not carried forward as feature requirements or open questions.

### Open Question and Research Outcome Register

**Source — `docs/planning/concept.md`, “Concept,” “Outcomes Sought,” “Requirements,” “Research Areas,” and “Answers to Document Questions” (lines 10, 38–43, 46–54, 76–80, and 83–97):** No owner question remains for the feature scope or behavior specified here. The existing OQ-METRICS-01 through OQ-METRICS-03 answers preserve automated measurement and reporting with presentation to the responsible human party; this amendment does not reopen them or add another metrics owner question. The single open item is the research outcome below; its unresolved parts are not replaced with assumptions.

| Source or source gap | ID | Route | Required answer or outcome |
| --- | --- | --- | --- |
| `docs/planning/concept.md`, lines 38–43, 50–54, 57–63, and 66–80; `docs/planning/business-case.md`, RO-TECH-01 (line 165) | RO-TECH-01 | Research in the active `copilot-gemini-auto-continue` area at its `technical_approach` gate | Evaluate adopting existing extensions or proxies or, if unsuitable, adapting or reusing their signature-preservation or fallback mechanisms. For fallback hook/`Continue`, resolve failure confirmation and recovery discrimination; validate a quiet period longer than the retry window, treating about 17 seconds as an observation rather than a threshold; resolve existing-chat submission with session continuity, session mapping or confirmation, and local packaging, including workspace-local unpublished installation and proposed-API need. Resolve the conditional transformation of `paynless` into a VS Code-compatible extension suitable for Marketplace distribution. No method, adoption, adaptation, packaging, transformation, or distribution outcome is concluded. |

### References

**Source — the admitted read set for this document:**

- [Current owner record: `docs/planning/concept.md`](concept.md), especially “Concept,” UC-01, US-01, “Outcomes Sought,” “Requirements,” “Constraints,” “Preferences, Concessions and Non-Goals,” “Research Areas,” and “Answers to Document Questions.” This is the controlling substantive source.
- [Preserved business case: `docs/planning/business-case.md`](business-case.md). This is the earlier chain document read by `feature_spec`; where it differs from the current owner record, the owner record controls without amending the business case.
- [Feature specification descriptor: `docs/templates/Document descriptors.md`, line 3](../templates/Document%20descriptors.md). This supplies the required feature-name, objective, user-story, acceptance-criterion, dependency, and success-metric coverage.
- [Feature specification template: `docs/templates/proposal/thesis_feature_spec.md`](../templates/proposal/thesis_feature_spec.md). This supplies the section structure, not product evidence.
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`, lines 5 and 7](../agents/standards/planning/planning-documents/authoring.md). This supplies the source-attribution, open-question, and current-owner-record precedence rules.
- [Document chain: `docs/agents/standards/planning/planning-documents/chain.md`, lines 24–31](../agents/standards/planning/planning-documents/chain.md). This supplies the document's Read set and proposal-stage position.

**Source boundary — `docs/planning/concept.md`, “References” (lines 100–110), and the role's admitted read set:** The owner record's background and external references, including the identified extension, proxy, and signature-preservation candidates, were not independently read or used as evidence for this feature specification. No technical, adoption, adaptation, packaging, Marketplace-transformation, or distribution conclusion is attributed to them or to the active research area.
{{/section:_extra_content}}
