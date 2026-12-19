<!-- Template: thesis_business_case.md -->
{{#section:executive_summary}}
# Executive Summary

**Source — `docs/planning/concept.md`, “Concept” (lines 6–8):** The proposal is a small local VS Code extension, paired with hook-based detection, that sends `Continue` to the affected GitHub Copilot agent chat when a Gemini model rejects a request whose active turn contains the Copilot host's unsigned `read_agent` call. The proposal addresses the failed turn rather than claiming to prevent the host-injected call.

**Source — `docs/planning/concept.md`, “Users and Problem” and “User Stories” (lines 13–17 and 31):** The identified user is the owner of an orchestrator session running under a Gemini model in GitHub Copilot agent mode in VS Code. The owner currently types `Continue` manually after the chat error; the requested change is to perform that recovery automatically.

**Source — `docs/planning/concept.md`, “Outcomes Sought” and “Requirements” (lines 36–38 and 45–49):** The proposed value is recovery without the owner's manual intervention, bounded by three safeguards: distinguish a failed turn from a retry that recovered, send only after the error burst and a quiet period establish failure, and send once per failure with a cap on consecutive sends.

**Source boundary — the admitted substantive source is `docs/planning/concept.md`; `docs/agents/standards/planning/planning-documents/authoring.md` (line 5) requires unsupported elements to remain open:** The owner record establishes the owner's problem and desired recovery behavior, but it does not independently validate other users, size a market, assess competing products, or supply financial evidence. This document therefore makes no market-size, competitor-share, revenue, cost, or return-on-investment claim; the relevant owner questions and research outcomes are identified below.

{{/section:executive_summary}}

{{#section:market_opportunity}}
# Market Opportunity

**Source — `docs/planning/concept.md`, “Users and Problem” and “Use Cases” (lines 13–24):** The only supported opportunity context is the owner's Gemini-backed GitHub Copilot orchestrator session in VS Code. The record describes two situations that can lead to the failure: an idle wake-up when a subagent completes, and completion of a background terminal command between the orchestrator's polls. Neither situation is assigned a frequency or market population.

**Source — `docs/planning/concept.md`, “Users and Problem” and “Outcomes Sought” (lines 17 and 36–38):** The immediate opportunity is to replace a known manual recovery action with bounded automatic recovery in that specific context. The record supports reduced manual intervention as the intended benefit; it does not support a quantified time saving, adoption rate, market size, or revenue opportunity.

**Source gap — `docs/planning/concept.md` identifies one user and no broader target segment or distribution objective:** **Owner question OQ-OWNER-01:** Is the intended scope solely automatic recovery for the owner's local orchestrator sessions, or a product for other users as well? If broader use is intended, which user segment and distribution objective apply?

**Source gap — `docs/planning/concept.md` states the desired outcomes but contains no value threshold, budget, cost, pricing, revenue, or return requirement:** **Owner question OQ-OWNER-02:** What financial or non-financial value must the utility demonstrate to justify building and maintaining it, and what budget, cost, pricing, revenue, or other financial constraints apply, if any?

**Source gap — no admitted source quantifies an addressable population or failure exposure beyond the owner's described scenarios:** **Research outcome RO-MARKET-01:** If OQ-OWNER-01 establishes a broader product scope, obtain cited evidence for the addressable user population, the population exposed to this exact failure, and the frequency and cost of manual recovery. If the scope is owner-only, record market sizing as inapplicable rather than substituting an estimate.

{{/section:market_opportunity}}

{{#section:user_problem_validation}}
# User Problem Validation

**Source — `docs/planning/concept.md`, “Users and Problem” (lines 13–17):** The owner reports that Gemini rejects the affected request after retries, that the turn ends in a chat error, and that the owner must type `Continue` to recover. The same record explains the reported workaround: a new user message starts a new turn, so the unsigned call is no longer in the active turn Gemini checks. This is first-party problem evidence and an owner-reported workaround, not independent user research.

**Source — `docs/planning/concept.md`, UC-01 and US-01 (lines 22–31):** The concrete validated-by-the-owner scenario is an orchestrator turn ended by the unsigned-`read_agent` rejection after either a subagent completion during idle wake-up or a background-command completion between polls. The requested outcome is automatic submission of `Continue` to that failed chat so the owner need not recover the session manually.

**Source — `docs/planning/concept.md`, “Outcomes Sought” (lines 36–38):** Acceptable problem resolution requires more than sending text: the utility must avoid sending into a recovered or still-running turn, send once per failure, and cap consecutive sends. These are owner-stated outcomes, not measured acceptance results.

**Source gap — the admitted source contains no occurrence log, measured failure frequency, measured recovery burden, or reports from additional users:** **Research outcome RO-VALIDATION-01:** Collect cited occurrence and recovery evidence sufficient to establish failure frequency, severity, and manual recovery burden. If OQ-OWNER-01 establishes a broader product scope, also validate the problem and desired automatic recovery with representative users; until then, limit validation claims to the owner's recorded experience.

{{/section:user_problem_validation}}

{{#section:competitive_analysis}}
# Competitive Analysis

**Source — `docs/planning/concept.md`, “Users and Problem” (line 17):** The supported baseline alternative is manual recovery: the owner types `Continue`, which starts a new turn without the unsigned call in the active turn Gemini checks. Its supported limitation is that it requires owner action after the failed turn; no quantitative comparison is available.

**Source — `docs/planning/concept.md`, “Constraints” (line 57):** The owner record says no identified setting retries or continues a failed request. This is a statement about settings identified in that record, not evidence that no setting, extension, or other product exists.

**Source — `docs/planning/concept.md`, “Outcomes Sought,” “Requirements,” and “Preferences, Concessions and Non-Goals” (lines 36–38, 45–49, and 65–66):** The supported comparison criteria for any alternative are detection of the specific failure, discrimination between failure and recovered activity, submission to the affected existing chat, one send per failure, bounded consecutive sends, and the preference for a workspace-local unpublished extension. No competing solution has been assessed against those criteria.

**Source gap — no admitted source names or evaluates a third-party extension, external tool, or other automatic-recovery approach:** **Research outcome RO-COMPETITIVE-01:** Identify and cite current alternatives for this exact failure, including manual workarounds, VS Code/Copilot settings, extensions, and other approaches. Compare their automatic submission, existing-chat/session continuity, recovered-turn discrimination, send limits, and local packaging against the owner-stated requirements before making any competitive or superiority claim.

{{/section:competitive_analysis}}

{{#section:differentiation_&_value_proposition}}
# Differentiation & Value Proposition

**Source — `docs/planning/concept.md`, “Concept,” “Users and Problem,” and “Outcomes Sought” (lines 6–8, 17, and 36–38):** Relative only to the supported manual baseline, the proposed differentiation is automatic recovery of the failed chat instead of the owner typing `Continue`. The value proposition is reduced manual intervention while preserving the owner-stated safeguards against continuing a recovered or running turn and against repeated automatic sends.

**Source — `docs/planning/concept.md`, REQ-ERROR-SIGNAL, REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, REQ-CHAT-SUBMISSION, and REQ-SEND-LIMITS (lines 45–49):** The proposed behavior combines specific `model_call`/`thought_signature` error detection, session-and-time recording, session-activity recording, a post-burst quiet period longer than the retry window, submission through VS Code, and bounded sending. These are requirements for the proposal, not demonstrated capabilities or proven advantages.

**Source — `docs/planning/concept.md`, P-HOOK-EXTENSION and P-LOCAL-EXTENSION (lines 65–66):** The preferred form is hook-based detection with action by a small local VS Code extension, with investigation of workspace-local, unpublished installation and any proposed-API need. Packaging remains a preference for investigation, not a supported claim that the extension can be installed or can operate without a proposed API.

**Source gap — no alternative has yet been compared under RO-COMPETITIVE-01 and no value threshold has been supplied under OQ-OWNER-02:** No unique market position, superiority claim, quantified customer value, willingness-to-pay claim, or financial return is asserted. Establishing competitive differentiation depends on RO-COMPETITIVE-01; establishing whether the owner-valued benefit justifies the investment depends on OQ-OWNER-02 and, where broader use is intended, RO-VALIDATION-01 and RO-MARKET-01.

{{/section:differentiation_&_value_proposition}}

{{#section:risks_&_mitigation}}
# Risks & Mitigation

| Source | Risk | Source-supported mitigation | Remaining open item |
| --- | --- | --- | --- |
| `docs/planning/concept.md`, “Outcomes Sought,” REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, and “Constraints” (lines 37, 46–47, 55, and 58) | A retry that recovered, or a turn still inside its retry window, could be mistaken for a failed turn and receive an inappropriate `Continue`. `errorOccurred` fires once per retry and has no terminal event. | Record session activity; wait for the error burst to end and for a subsequent quiet period longer than the retry window before treating the turn as failed. The record's observed retries took about 17 seconds in total, but it does not establish a final quiet-period value. | RO-TECH-01 must resolve failure confirmation and failure-versus-recovery discrimination, including validation of the quiet-period rule. |
| `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS (lines 38 and 49) | Automatic recovery could send more than once for one failure or continue without a bound. | Send once per failure and cap consecutive sends. | OQ-OWNER-03 must supply the cap, its reset rule, and the behavior after reaching it. |
| `docs/planning/concept.md`, “Concept” and “Constraints” (lines 6–8 and 54) | The Copilot host injects the unsigned `read_agent` calls, and the agent cannot prevent them. | Scope the proposal to recovery after the failed turn: hook-based detection plus action by a small local VS Code extension. Do not represent the proposal as preventing host injection. | No source-supported prevention method is claimed. |
| `docs/planning/concept.md`, “Constraints,” P-HOOK-EXTENSION, and “Research Areas” (lines 55–56, 65, and 73) | The observable hook events do not supply a terminal failed-turn event that can act, while the method for confirming failure and submitting to the correct existing chat is unresolved. | Prefer a hook for detection and a local extension for action because no hook runs after the failed turn. | RO-TECH-01 must resolve the declared recovery method before it can be treated as feasible or designed. |
| `docs/planning/concept.md`, P-LOCAL-EXTENSION and “Research Areas” (lines 66 and 73) | Workspace-local unpublished installation and any proposed-API requirement are not established. | Investigate installation from a folder as the owner's stated example and determine whether any proposed API is needed. | RO-TECH-01 includes packaging the local actor; no packaging claim is made before that outcome exists. |

**Source gap — REQ-SEND-LIMITS in `docs/planning/concept.md` (line 49) requires a cap but supplies neither its value nor its reset or post-cap behavior:** **Owner question OQ-OWNER-03:** What is the maximum permitted number of consecutive automatic sends, what resets the consecutive-send count, and what should happen when the cap is reached?

**Source — `docs/planning/concept.md`, “Research Areas” (line 73), with the quiet-period input from REQ-FAILED-TURN and “Constraints” (lines 47 and 58):** **Research outcome RO-TECH-01:** Resolve how to confirm the failed turn in VS Code, submit `Continue` to the existing agent chat while keeping its session, map or confirm the failed session, distinguish failure from recovery, and package the local actor. Establish and validate a quiet period longer than the retry window, using the observed about-17-second total retry time as evidence to investigate rather than as a concluded threshold. The owner record assigns this research outcome to `technical_approach`; it is not a concluded technical solution here.

{{/section:risks_&_mitigation}}

# SWOT

{{#section:strengths}}
## Strengths

- **Source — `docs/planning/concept.md`, “Concept” and REQ-ERROR-SIGNAL (lines 6–8 and 45):** The concept targets a specific owner-described failure rather than an undefined reliability problem: a `model_call` error whose message contains `thought_signature`, associated with the host's unsigned `read_agent` call.
- **Source — `docs/planning/concept.md`, “Users and Problem” (line 17):** A known owner-reported recovery action exists: typing `Continue` starts a new turn without the unsigned call in the active turn Gemini checks. The proposal automates an action already described as effective by the owner rather than introducing an unreported recovery sequence.
- **Source — `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS (lines 36–38 and 49):** The requested behavior includes explicit safeguards against acting on recovered activity and against duplicate or unbounded sends.
- **Source — `docs/planning/concept.md`, “Constraints” and P-HOOK-EXTENSION (lines 55–56 and 65):** The preferred separation of hook-based observation from extension-based action responds directly to the recorded limitation that the error event can observe but not act and that no hook answers the failed turn.

{{/section:strengths}}

{{#section:weaknesses}}
## Weaknesses

- **Source — `docs/planning/concept.md`, REQ-FAILED-TURN and “Constraints” (lines 47 and 55–58):** Failure must be inferred from an error burst, absent subsequent activity, and a quiet period because `errorOccurred` has no terminal event and `agentStop` is not shown to fire on the failed turn. The record supplies an observed retry duration of about 17 seconds but no concluded quiet-period value.
- **Source — `docs/planning/concept.md`, “Research Areas” and P-LOCAL-EXTENSION (lines 66 and 73):** Existing-chat submission, failed-session mapping or confirmation, failure-versus-recovery discrimination, and local-actor packaging remain declared outcomes without a known method. The proposal therefore has no admitted concluded technical method to cite.
- **Source gap — the sole substantive source, `docs/planning/concept.md`, contains the owner's account but no independent user validation, market quantification, competitor assessment, or financial case:** The business case is limited to the owner's stated problem and requirements; broader adoption, commercial viability, comparative advantage, and investment return are unestablished.
- **Source gap — REQ-SEND-LIMITS in `docs/planning/concept.md` (line 49) specifies a cap without a value or reset/post-cap rule:** The bound required for safe operation cannot be stated numerically until OQ-OWNER-03 is answered.

{{/section:weaknesses}}

{{#section:opportunities}}
## Opportunities

- **Source — `docs/planning/concept.md`, UC-01, US-01, and “Outcomes Sought” (lines 22–38):** Automating the owner's known `Continue` workaround in the two described trigger situations offers the direct opportunity to remove manual recovery after this failure while retaining the requested activity and send-limit safeguards.
- **Source — `docs/planning/concept.md`, P-LOCAL-EXTENSION and “Research Areas” (lines 66 and 73):** A workspace-local, unpublished extension installed from a folder is an explicit investigation direction. If RO-TECH-01 establishes that it can perform the required action, and whether it needs a proposed API, it could satisfy the owner's local-packaging preference; that result is not yet established.
- **Source gap — OQ-OWNER-01 has not established whether any market beyond the owner is intended:** Broader user, distribution, or commercial opportunities remain conditional on the owner's scope decision and the evidence sought by RO-VALIDATION-01, RO-MARKET-01, and RO-COMPETITIVE-01. No expansion opportunity is assumed.

{{/section:opportunities}}

{{#section:threats}}
## Threats

- **Source — `docs/planning/concept.md`, “Concept” and “Constraints” (lines 6–8 and 54):** The initiating unsigned calls come from the Copilot host and cannot be prevented by the agent. The utility would therefore operate around externally supplied failure behavior rather than eliminate its cause.
- **Source — `docs/planning/concept.md`, “Outcomes Sought,” “Constraints,” and “Research Areas” (lines 37, 55–58, and 73):** Without reliable failure confirmation, recovered-turn discrimination, and failed-session mapping or confirmation, automatic submission could violate the owner's explicit requirement not to send `Continue` into a turn that is still running or has recovered. RO-TECH-01 is the required research response; no resolved control is claimed.
- **Source gap — no admitted source assesses competing automatic-recovery approaches or establishes user demand beyond the owner:** Unassessed alternatives and absent broader-demand evidence prevent a supported claim of defensibility or adoption. RO-COMPETITIVE-01, RO-VALIDATION-01, and, if applicable, RO-MARKET-01 must resolve those evidence gaps before such claims are made.

{{/section:threats}}

{{#section:next_steps}}
# Next Steps

1. **Source — the unsupported elements identified above and `docs/agents/standards/planning/planning-documents/authoring.md` (line 5):** Route OQ-OWNER-01, OQ-OWNER-02, and OQ-OWNER-03 to the owner. Use the answers to establish product scope, the value and financial decision boundary, and the required send-limit behavior; do not insert assumed values meanwhile.
2. **Source — the validation and evidence gaps in `docs/planning/concept.md`, “Users and Problem,” “Use Cases,” and “Constraints” (lines 13–24 and 54–58):** Pursue RO-VALIDATION-01 to substantiate occurrence, severity, and recovery burden. If OQ-OWNER-01 broadens the product scope, pursue RO-MARKET-01 and representative-user validation before making market claims.
3. **Source — `docs/planning/concept.md`, “Constraints” (line 57), together with the owner-stated comparison requirements (lines 36–38, 45–49, and 65–66):** Pursue RO-COMPETITIVE-01 before asserting uniqueness or superiority. Retain manual `Continue` as the supported baseline in the comparison.
4. **Source — `docs/planning/concept.md`, “Research Areas” (line 73):** Leave RO-TECH-01 to the declared `copilot-gemini-auto-continue` research outcome at its `technical_approach` gate. Do not treat the proposed hook/extension preference, the about-17-second observation, or the declared research outcome as a concluded implementation method.
5. **Source — `docs/agents/process/roles/document/author-document.md`, “Routes” (line 11), and `docs/agents/standards/planning/planning-documents/chain.md` (lines 7–9 and 32):** Route this completed initial business case to `validate-document`; the subsequent `business_case_critique` reviews it. Preserve this initial `business-case.md` as-is once written, with any later revision occurring in the separate revised business case rather than by amending this file.

{{/section:next_steps}}

{{#section:proposal_references}}
# References

**Source — the admitted source set used for this document:**

- [Owner record: `docs/planning/concept.md`](concept.md), especially “Concept” (lines 6–8), “Users and Problem” (lines 13–17), UC-01 and US-01 (lines 22–31), “Outcomes Sought” (lines 36–38), “Requirements” (lines 45–49), “Constraints” (lines 54–58), “Preferences, Concessions and Non-Goals” (lines 65–66), and “Research Areas” (line 73). This is the sole substantive source for the product, user, problem, requirements, constraints, preferences, and declared research outcome.
- [Business case descriptor: `docs/templates/Document descriptors.md`, line 1](../templates/Document%20descriptors.md). This supplies the required business-case coverage, not product evidence.
- [Business case template: `docs/templates/proposal/thesis_business_case.md`](../templates/proposal/thesis_business_case.md). This supplies the section structure, not product evidence.
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`, line 5](../agents/standards/planning/planning-documents/authoring.md). This supplies the source-attribution and open-question rule.
- [Document chain: `docs/agents/standards/planning/planning-documents/chain.md`, lines 7–9 and 32](../agents/standards/planning/planning-documents/chain.md), and [author-document role: `docs/agents/process/roles/document/author-document.md`, line 11](../agents/process/roles/document/author-document.md). These supply the preservation and validation/critique routing statements in “Next Steps.”

**Source boundary — `docs/planning/concept.md`, “References” (lines 85–90), and the role's admitted read set:** The owner record lists background and external references, but they were not independently read or used as evidence for this initial business case. No external market, competitive, financial, or technical reference is cited as support for a claim here.

{{/section:proposal_references}}

{{#section:_extra_content}}
# Additional Content

## Open Question and Research Outcome Register

| Source or source gap | ID | Route | Required answer or outcome |
| --- | --- | --- | --- |
| `docs/planning/concept.md` identifies the owner as the user but states no broader product scope. | OQ-OWNER-01 | Owner | Is the intended scope solely automatic recovery for the owner's local orchestrator sessions, or a product for other users as well? If broader use is intended, which user segment and distribution objective apply? |
| `docs/planning/concept.md` states desired outcomes but no value threshold or financial constraints. | OQ-OWNER-02 | Owner | What financial or non-financial value must the utility demonstrate to justify building and maintaining it, and what budget, cost, pricing, revenue, or other financial constraints apply, if any? |
| REQ-SEND-LIMITS in `docs/planning/concept.md` (line 49) requires bounded sends without specifying the bound or its lifecycle. | OQ-OWNER-03 | Owner | What is the maximum permitted number of consecutive automatic sends, what resets the consecutive-send count, and what should happen when the cap is reached? |
| `docs/planning/concept.md` contains the owner's account but no occurrence measurements or additional-user evidence. | RO-VALIDATION-01 | Research | Collect cited occurrence and recovery evidence sufficient to establish failure frequency, severity, and manual recovery burden; if broader use is intended, validate the problem and desired automatic recovery with representative users. |
| No admitted source quantifies an addressable population or failure exposure beyond the owner's scenarios. | RO-MARKET-01 | Research, conditional on OQ-OWNER-01 | For broader product scope, obtain cited evidence for the addressable user population, the population exposed to this exact failure, and the frequency and cost of manual recovery; for owner-only scope, record market sizing as inapplicable. |
| No admitted source names or assesses an automatic-recovery alternative beyond the manual baseline and the statement that no setting was identified. | RO-COMPETITIVE-01 | Research | Identify and cite current alternatives for this exact failure and compare automatic submission, existing-chat/session continuity, recovered-turn discrimination, send limits, and local packaging against the owner's requirements. |
| `docs/planning/concept.md`, “Research Areas” (line 73), declares an outcome without a known method; lines 47 and 58 leave the final quiet-period value unresolved. | RO-TECH-01 | The declared `copilot-gemini-auto-continue` research area at its `technical_approach` gate | Resolve failed-turn confirmation, submission to the existing agent chat with session continuity, failed-session mapping or confirmation, failure-versus-recovery discrimination, and local-actor packaging; establish and validate a quiet period longer than the retry window without treating the observed about-17-second total as a concluded threshold. |

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 5) and the source gaps recorded above:** These items are open rather than implicit assumptions. No answer, estimate, competitor, financial projection, or technical conclusion is supplied for them in this document.

{{/section:_extra_content}}
