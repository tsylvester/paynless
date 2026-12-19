<!-- Template: thesis_business_case.md -->
{{#section:executive_summary}}
# Executive Summary

**Source — current `docs/planning/concept.md`, “Concept” and “Answers to Document Questions,” OQ-OWNER-01:** This revision proposes a capability addition to the `paynless` repository, not a standalone commercial product. The capability addresses a Gemini rejection in GitHub Copilot agent mode in VS Code when the active turn contains the Copilot host's unsigned `read_agent` call and the chat reports a `thought_signature` model-call failure. When that rejection ends a turn, the requested recovery is to send `Continue` to the affected existing chat automatically. The owner-preferred form is hook-based detection with action by a small local VS Code extension; this is a preference and research direction, not a concluded implementation method.

**Source — current `docs/planning/concept.md`, “Users and Problem,” US-01, “Outcomes Sought,” and REQ-SEND-LIMITS:** The user is the owner of the affected orchestrator session. The owner reports that manually typing `Continue` starts a new turn without the unsigned call in the active turn Gemini checks. The value of the capability is to remove that manual recovery step while sending only for a confirmed qualifying failure, avoiding sends into recovered or still-running turns, and sending once per failure. There is **no consecutive-send cap**: the continued agent's own halt conditions govern stopping, and automatic recovery only steps it past the harness bug.

**Source — current `docs/planning/concept.md`, “Constraints” and “Research Areas,” and `docs/planning/business-case-critique.md`, “Feasibility”:** The owner-reported manual workaround supports the recovery strategy, but automation remains unproven. Failed-turn confirmation, recovery discrimination, failed-session mapping or confirmation, existing-chat submission with session continuity, the final quiet period, and local-actor packaging remain unresolved. RO-TECH-01 is the only active research outcome, routed to the declared `copilot-gemini-auto-continue` research area at its `technical_approach` gate. The observed about-17-second total retry time is investigation input, not a validated threshold, and no concluded technical method is claimed.

**Source — current `docs/planning/concept.md`, “Answers to Document Questions,” and `docs/planning/business-case-critique.md`, “Disposition of the Preserved Open Register”:** OQ-OWNER-01 and OQ-OWNER-03 are answered; OQ-OWNER-02, RO-VALIDATION-01, and RO-COMPETITIVE-01 are Not relevant and are not routed again. RO-MARKET-01 has no active broader-product trigger but was not separately marked Not relevant. No market-size, adoption, revenue, return-on-investment, representative-user, or competitor claim gates this capability.

{{/section:executive_summary}}

{{#section:market_opportunity}}
# Market Opportunity

**Source — current `docs/planning/concept.md`, “Concept,” “Users and Problem,” UC-01, and “Answers to Document Questions,” OQ-OWNER-01:** The supported opportunity is a `paynless` capability for the owner's Gemini-backed Copilot orchestrator sessions in VS Code. It addresses the two owner-described trigger situations: an idle wake-up when a subagent completes, and completion of a background terminal command between the orchestrator's polls. The intended benefit is automatic recovery after the specified failed turn instead of the owner's manual `Continue` action.

**Source — current `docs/planning/concept.md`, “Outcomes Sought,” and `docs/planning/business-case-critique.md`, “Opportunities” and “Feasibility”:** The opportunity is to let the continued orchestrator proceed toward its own halt conditions with less owner intervention. No admitted source quantifies failure frequency, time saved, an addressable population, adoption, distribution, revenue, or implementation cost, so this revision makes no such estimate and treats none as a prerequisite.

**Source — `docs/planning/business-case.md`, RO-MARKET-01, reconciled to current `docs/planning/concept.md`, “Concept,” “Users and Problem,” and OQ-OWNER-01:** RO-MARKET-01 was conditional on a broader product scope. The current scope is a `paynless` capability with the session owner as user, so that condition is not active. The item was not separately marked Not relevant; it remains historical conditional text, not a current gate. Any future broader-product scope would require a new owner decision rather than an assumed expansion of this case.

**Source — current `docs/planning/concept.md`, “Answers to Document Questions,” OQ-OWNER-02:** Financial value thresholds, budget, pricing, revenue, and return requirements are Not relevant to this capability. OQ-OWNER-02 is closed on that basis and is not replaced with a surrogate financial question.

{{/section:market_opportunity}}

{{#section:user_problem_validation}}
# User Problem Validation

**Source — current `docs/planning/concept.md`, “Users and Problem” and UC-01:** The owner reports that the Copilot host injects unsigned `read_agent` calls, that Gemini rejects the affected request after retries, and that the turn ends in a chat error. The owner recovers by typing `Continue`; the record explains that a new user message starts a new turn, so the unsigned call is no longer in the active turn Gemini checks. This is first-party problem evidence and an owner-reported effective workaround, not independent user research or proof that automatic submission is available.

**Source — current `docs/planning/concept.md`, US-01 and “Outcomes Sought”:** The desired resolution is concrete: send `Continue` to the failed chat automatically, distinguish a failed turn from a retry that recovered or a turn still running, and send once per failure without a consecutive-send cap. These are owner-stated outcomes and acceptance requirements, not measured implementation results.

**Source — current `docs/planning/concept.md`, REQ-ERROR-SIGNAL through REQ-CHAT-SUBMISSION and “Constraints”:** Problem resolution depends on selecting the qualifying `model_call`/`thought_signature` failure, recording session and activity signals, confirming failure after the error burst and a quiet period longer than the retry window, and submitting to the correct existing chat. The absence of a terminal `errorOccurred` event and the unconfirmed failed-turn behavior of `agentStop` mean these requirements do not themselves establish a working recovery mechanism.

**Source — current `docs/planning/concept.md`, “Answers to Document Questions,” RO-VALIDATION-01, and `docs/planning/business-case-critique.md`, “Notes”:** Occurrence, recovery-burden, and representative-user research under RO-VALIDATION-01 is Not relevant and is not pursued. That disposition does not mean the owner's account was independently validated; validation claims remain limited to the recorded owner experience.

{{/section:user_problem_validation}}

{{#section:competitive_analysis}}
# Competitive Analysis

**Source — current `docs/planning/concept.md`, “Users and Problem,” and `docs/planning/business-case-critique.md`, “Recommendations”:** The supported baseline is manual recovery: the owner types `Continue`, which the owner reports starts a new turn without the unsigned call in the active turn Gemini checks. Its supported limitation is that the owner must act after the failed turn. The proposed capability differs by intending to automate that same recovery action; it does not introduce a different owner-reported recovery sequence.

**Source — current `docs/planning/concept.md`, “Constraints”:** The owner record says no identified setting retries or continues a failed request. This records what was identified in that record; it is not evidence that no setting, extension, external tool, or other approach exists.

**Source — current `docs/planning/concept.md`, “Answers to Document Questions,” RO-COMPETITIVE-01:** Third-party alternatives research and comparison under RO-COMPETITIVE-01 are Not relevant and are not commissioned. No admitted source evaluates a third-party automatic-recovery solution, and this revision therefore makes no market-position, uniqueness, superiority, or competitor-share claim. Manual `Continue` remains problem context and the sole supported baseline, not a reason to reopen competitive research.

**Source — current `docs/planning/concept.md`, “Outcomes Sought,” REQ-ERROR-SIGNAL through REQ-SEND-LIMITS, and P-LOCAL-EXTENSION:** Any future technical assessment of the proposed capability should use the owner's actual requirements: narrow failure detection, recovered/active-turn discrimination, post-burst quiet confirmation, correct existing-chat submission with session continuity, once-per-failure sending without a consecutive-send cap, and investigation of workspace-local unpublished packaging. These are assessment criteria, not evidence of advantage over unassessed alternatives.

{{/section:competitive_analysis}}

{{#section:differentiation_&_value_proposition}}
# Differentiation & Value Proposition

**Source — current `docs/planning/concept.md`, “Concept,” “Users and Problem,” US-01, and “Answers to Document Questions,” OQ-OWNER-01:** The value proposition is a `paynless` capability that removes the owner's manual recovery step after the specified unsigned-`read_agent` rejection. Relative only to the supported manual baseline, its differentiation is automatic submission of the owner's known `Continue` workaround to the affected chat. No repository location beyond `paynless`, integration architecture, adoption, or distribution claim is inferred.

**Source — current `docs/planning/concept.md`, “Outcomes Sought” and REQ-ERROR-SIGNAL through REQ-SEND-LIMITS:** The requested behavior combines exact qualifying-error selection with session-and-time recording, session-activity recording, post-burst quiet confirmation, submission through VS Code, and once-per-confirmed-failure sending. There is no consecutive-send cap; stopping remains governed by the continued agent's own halt conditions. These are requirements for the proposed capability, not demonstrated features or proof of technical feasibility.

**Source — current `docs/planning/concept.md`, P-HOOK-EXTENSION, P-LOCAL-EXTENSION, and “Research Areas”:** The preferred form separates hook-based observation from action by a small local VS Code extension because the recorded hook events cannot answer the failed turn. Workspace-local unpublished installation and any proposed-API requirement remain research questions within RO-TECH-01. Neither the example VS Code command nor the packaging preference is treated as proof of a working actor.

**Source — current `docs/planning/concept.md`, “Concept” and “Constraints,” and “Answers to Document Questions,” OQ-OWNER-02 and RO-COMPETITIVE-01:** The value is recovery from the specified failure, not prevention of host-injected unsigned calls, general repair of Gemini, or handling of unrelated Copilot failures. No unique competitive position, quantified customer value, willingness-to-pay, financial return, or superiority claim is asserted; the owner has marked the corresponding financial and competitive follow-ups Not relevant.

{{/section:differentiation_&_value_proposition}}

{{#section:risks_&_mitigation}}
# Risks & Mitigation

| Source | Risk | Source-supported mitigation | Remaining open item |
| --- | --- | --- | --- |
| Current `docs/planning/concept.md`, REQ-ERROR-SIGNAL, REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, and “Constraints” | An unrelated error, a retry that recovered, or a turn still inside its retry window could be treated as the qualifying failed turn and receive an inappropriate `Continue`. | Match the specific `model_call`/`thought_signature` signal; record session activity; wait for the qualifying error burst to end and for a subsequent quiet period longer than the retry window before treating the turn as failed. | RO-TECH-01 must establish exact error selection and failure-versus-recovery discrimination, including evidence that no send occurs for recovered or active turns. |
| Current `docs/planning/concept.md`, REQ-FAILED-TURN and “Constraints” | An unjustified quiet period could cause a premature send or delay recovery unnecessarily. The observed retries took about 17 seconds in total, but that observation is not a final threshold. | Require a quiet period longer than the retry window and validate it against observed behavior. | RO-TECH-01 must establish and validate the final quiet period without rounding the observation or adding an assumed margin. |
| Current `docs/planning/concept.md`, REQ-CHAT-SUBMISSION and “Research Areas” | Submission could target the wrong chat or fail to retain the intended session even if failure detection were accurate. | Map or confirm the failed session and require submission of `Continue` to that existing agent chat while keeping its session. | RO-TECH-01 must resolve correct-session targeting and continuity; the example command is not evidence of either. |
| Current `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS | Automatic recovery could submit more than once for one failure, or the no-cap policy could be misread as permission to do so. | Send once per confirmed failure, without a consecutive-send cap. The continued agent's own halt conditions govern stopping; recovery only steps it past the harness bug. | RO-TECH-01 must establish once-per-failure behavior under this policy. No cap value, reset, or post-cap behavior remains open. |
| Current `docs/planning/concept.md`, P-LOCAL-EXTENSION and “Research Areas” | Workspace-local unpublished installation and any proposed-API requirement are unestablished, so the preferred local actor may not be deployable as assumed. | Investigate installation from a folder as the owner's example and determine whether any proposed API is needed. | RO-TECH-01 must resolve local-actor packaging and proposed-API need; no installation procedure or API fact is assumed. |
| Current `docs/planning/concept.md`, “Concept” and “Constraints” | The Copilot host injects the unsigned calls and the agent cannot prevent them; a recovery capability could be misrepresented as eliminating their cause. | Limit scope to recovery after the specified failed turn. Do not claim prevention of host injection or coverage of unrelated failures. | None within this business case; this is a scope boundary, not a request to research prevention. |
| `docs/planning/business-case-critique.md`, “Threats” and “Errors,” reconciled to current `docs/planning/concept.md`, “Answers to Document Questions” | Carrying forward superseded guidance could reintroduce a consecutive-send cap or owner-rejected commercial research. | Apply the current owner dispositions in “Additional Content”; preserve the earlier documents as history rather than current to-do lists. | None. OQ-OWNER-01 and OQ-OWNER-03 are answered, and the named Not relevant items are not reopened. |

**Source — current `docs/planning/concept.md`, “Research Areas,” and `docs/planning/business-case-critique.md`, “Genuinely Open Questions and Research Outcomes”:** RO-TECH-01 is routed only to the declared `copilot-gemini-auto-continue` research area at its `technical_approach` gate. No concluded research area was admitted to this revision, so the preferred hook/extension arrangement, quiet-period rule, and packaging direction are not represented as a concluded method.

{{/section:risks_&_mitigation}}

# SWOT

{{#section:strengths}}
## Strengths

- **Source — current `docs/planning/concept.md`, “Concept” and REQ-ERROR-SIGNAL:** The capability targets a specific owner-described failure: a `model_call` error whose message contains `thought_signature`, associated with the host's unsigned `read_agent` call. It does not generalize the proposal into an undefined reliability product.
- **Source — current `docs/planning/concept.md`, “Users and Problem” and UC-01:** A known owner-reported recovery action exists. Typing `Continue` starts a new turn without the unsigned call in the active turn Gemini checks, so the proposal automates an action the owner reports as effective rather than inventing a recovery sequence.
- **Source — current `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS:** Current send policy is explicit: send only for a confirmed qualifying failure, send once per failure, and impose no consecutive-send cap because the continued agent's own halt conditions govern stopping. The policy distinguishes duplicate-per-failure prevention from consecutive-send limiting.
- **Source — current `docs/planning/concept.md`, “Constraints” and P-HOOK-EXTENSION:** The preferred separation of hook-based observation from extension-based action responds directly to the recorded limitation that `errorOccurred` can observe but not act and that no hook is shown to answer the failed turn. This is a coherent investigation direction, not proof of feasibility.

{{/section:strengths}}

{{#section:weaknesses}}
## Weaknesses

- **Source — current `docs/planning/concept.md`, REQ-FAILED-TURN and “Constraints”:** Failure must be inferred from an error burst, subsequent activity, and a quiet period because `errorOccurred` has no terminal event and `agentStop` is not shown to fire on the failed turn. The about-17-second observation supplies no concluded quiet-period value.
- **Source — current `docs/planning/concept.md`, “Research Areas,” REQ-CHAT-SUBMISSION, and P-LOCAL-EXTENSION:** Existing-chat submission with session continuity, failed-session mapping or confirmation, recovery discrimination, and local-actor packaging remain outcomes without a known method. The capability has no admitted concluded technical method to cite.
- **Source — current `docs/planning/concept.md`, “Users and Problem,” and “Answers to Document Questions,” RO-VALIDATION-01:** The problem evidence is the owner's first-party account rather than independent or representative-user validation. This limits the strength of general claims, but the owner has marked further validation research Not relevant, so it is not a current evidence task or commercial gate.

{{/section:weaknesses}}

{{#section:opportunities}}
## Opportunities

- **Source — current `docs/planning/concept.md`, UC-01, US-01, and “Outcomes Sought”:** Automating the owner's known `Continue` workaround in the two described trigger situations offers the direct opportunity to remove manual recovery after the specified failure so the orchestrator can continue toward its own halt conditions. No quantified time saving or broader-user benefit is claimed.
- **Source — current `docs/planning/concept.md`, REQ-SEND-LIMITS and the answer to OQ-OWNER-03:** The no-consecutive-send-cap policy clarifies the operating model: automatic recovery steps the agent past the harness bug while the agent retains stopping authority. Once-per-failure sending remains a separate safeguard against duplicate submission.
- **Source — current `docs/planning/concept.md`, P-HOOK-EXTENSION, P-LOCAL-EXTENSION, and “Research Areas”:** If RO-TECH-01 succeeds, the preferred hook/extension separation and workspace-local unpublished packaging could satisfy the owner's requested form without a marketplace-publication assumption. That opportunity remains conditional on correct existing-chat action, session continuity, and packaging feasibility.
- **Source — current `docs/planning/concept.md`, REQ-ERROR-SIGNAL through REQ-SEND-LIMITS, and `docs/planning/business-case-critique.md`, “Opportunities”:** The requirements provide concrete targets for technical evidence: select only the qualifying error, suppress sends during recovered or active turns, confirm the post-burst quiet period, target the correct existing chat with continuity, and send once for one failure without imposing a consecutive-send cap. These are evidence targets, not obtained results.
- **Source — `docs/planning/business-case.md`, RO-MARKET-01, and current `docs/planning/concept.md`, “Concept” and “Answers to Document Questions”:** Retiring answered and Not relevant follow-ups and recognizing the inactive broader-market condition concentrates effort on the single active technical outcome. No broader-market opportunity is asserted; future expansion would require new owner scope.

{{/section:opportunities}}

{{#section:threats}}
## Threats

- **Source — current `docs/planning/concept.md`, REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, and “Constraints”:** A premature `Continue` could enter a turn that is still retrying or has recovered. The absent terminal error event and unconfirmed failed-turn behavior of `agentStop` make reliable discrimination a central unresolved threat.
- **Source — current `docs/planning/concept.md`, REQ-CHAT-SUBMISSION and “Research Areas”:** Submitting to the wrong chat or losing the intended session would fail the request even with accurate detection. The example VS Code command does not establish targeting or continuity.
- **Source — current `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS:** Duplicate submission for one failure remains prohibited. The absence of a consecutive-send cap must not be interpreted as permission to send repeatedly for one failure, to ignore recovered activity, or to transfer stopping authority away from the continued agent.
- **Source — current `docs/planning/concept.md`, “Concept,” “Constraints,” and P-LOCAL-EXTENSION:** The capability operates around a host-injected cause it cannot prevent, while local installation and proposed-API needs remain unresolved. Even a successful recovery actor would not remove the unsigned call or establish coverage of unrelated Copilot/Gemini failures.
- **Source — `docs/planning/business-case-critique.md`, “Threats,” reconciled to current `docs/planning/concept.md`, “Answers to Document Questions”:** Reusing the preserved case's old next steps could reintroduce a cap or irrelevant research; this revision prevents that process threat through the explicit dispositions below. Unassessed competitors and absent representative-user validation are not retained as threats because the owner marked those research items Not relevant.

{{/section:threats}}

{{#section:next_steps}}
# Next Steps

1. **Source — current `docs/planning/concept.md`, “Concept” and “Answers to Document Questions,” and `docs/planning/business-case-critique.md`, “Recommendations”:** Carry forward the `paynless` capability scope and current send policy. Do not ask OQ-OWNER-01, OQ-OWNER-02, or OQ-OWNER-03 again; do not pursue RO-VALIDATION-01 or RO-COMPETITIVE-01; and do not activate RO-MARKET-01 without a future broader-product decision.
2. **Source — current `docs/planning/concept.md`, “Research Areas,” requirements, constraints, and P-LOCAL-EXTENSION:** Address RO-TECH-01 through the declared `copilot-gemini-auto-continue` research area at `technical_approach`. Require the requirement-linked evidence in “Additional Content,” including the final validated quiet period and local packaging/API findings. Until then, retain the verdict “promising owner-reported recovery target, unresolved automation mechanism,” not a claim of implementability.
3. **Source — `docs/agents/standards/planning/planning-documents/authoring.md`, and `docs/planning/business-case-critique.md`, “Areas for Improvement” and “Recommendations”:** Preserve `business-case.md` and `business-case-critique.md` as-is. Use current section names and stable requirement/question IDs in downstream writing rather than the preserved case's historical line positions; do not copy its superseded cap or commercial follow-ups into current guidance.
4. **Source — `docs/agents/process/roles/document/author-document.md`, “Routes,” and `docs/agents/standards/planning/planning-documents/chain.md`, “Documents”:** Route this completed revised business case to `validate-document`. The revision answers the critique in this separate output and does not amend the preserved source documents.

{{/section:next_steps}}

{{#section:proposal_references}}
# References

**Source — the admitted source set used for this revision:**

- [Current owner record: `docs/planning/concept.md`](concept.md), especially “Concept,” “Users and Problem,” UC-01, US-01, “Outcomes Sought,” REQ-ERROR-SIGNAL through REQ-SEND-LIMITS, “Constraints,” P-HOOK-EXTENSION, P-LOCAL-EXTENSION, “Research Areas,” and “Answers to Document Questions.” This is the authoritative source for current scope, requirements, owner decisions, constraints, preferences, and the declared research outcome.
- [Preserved business case: `docs/planning/business-case.md`](business-case.md). This supplies the historical proposal and original open register; its consecutive-send cap and commercial follow-ups are superseded or inactive as reconciled here.
- [Validated critique: `docs/planning/business-case-critique.md`](business-case-critique.md). This supplies the review findings, current-source reconciliation, feasibility assessment, required corrections, and technical evidence targets answered by this revision.
- [Revised-business-case descriptor: `docs/templates/Document descriptors.md`, `business_case_revised`](../templates/Document%20descriptors.md), and [business-case template: `docs/templates/proposal/thesis_business_case.md`](../templates/proposal/thesis_business_case.md). These supply required coverage and section structure, not product evidence.
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`](../agents/standards/planning/planning-documents/authoring.md) and [document chain: `docs/agents/standards/planning/planning-documents/chain.md`](../agents/standards/planning/planning-documents/chain.md). These supply source-attribution, revision, preservation, and read-set rules.
- [Author-document role: `docs/agents/process/roles/document/author-document.md`](../agents/process/roles/document/author-document.md). This supplies the output and validation route, not product evidence.

**Source — current `docs/planning/concept.md`, “References,” and the run's admitted read set:** The owner record lists background and external references, but they were not independently read or used as evidence for this revision. No external market, competitive, financial, or technical reference is cited as support for a claim here. Current citations use section names and stable IDs rather than historical line positions.

{{/section:proposal_references}}

{{#section:_extra_content}}
# Additional Content

## Disposition of the Preserved Open Register

**Source — `docs/planning/business-case.md`, “Open Question and Research Outcome Register,” reconciled to current `docs/planning/concept.md`, “Concept,” “Users and Problem,” “Outcomes Sought,” “Research Areas,” and “Answers to Document Questions,” following `docs/planning/business-case-critique.md`, “Disposition of the Preserved Open Register”:**

| ID | Current status | Source-based downstream handling |
| --- | --- | --- |
| OQ-OWNER-01 | **Answered.** The work is a capability addition to `paynless`. | Do not ask again. Use the capability framing and do not infer a broader distribution objective or a more specific repository design. |
| OQ-OWNER-02 | **Not relevant** by the current owner answer. | Do not request a value threshold, budget, pricing, revenue, ROI, or substitute financial case. |
| OQ-OWNER-03 | **Answered: no consecutive-send cap.** | Send once per confirmed failure; the continued agent's own halt conditions govern stopping. Do not ask for a cap value, reset, or post-cap behavior. |
| RO-VALIDATION-01 | **Not relevant** by the current owner answer. | Do not commission occurrence, recovery-burden, or representative-user research under this ID. Keep claims limited to the owner's recorded experience. |
| RO-MARKET-01 | **Inactive under its stated broader-product condition; not separately marked Not relevant.** | Do not carry it as an active gate. A future broader-product decision would be new scope, not an unanswered current request. |
| RO-COMPETITIVE-01 | **Not relevant** by the current owner answer. | Do not commission competitor research or require superiority claims. Manual `Continue` remains the supported baseline only. |
| RO-TECH-01 | **Still open and the only active research outcome.** | Route only through the declared `copilot-gemini-auto-continue` research area at `technical_approach`; do not claim a concluded method. |

## Requirement-Linked Evidence Required from RO-TECH-01

**Source — current `docs/planning/concept.md`, REQ-ERROR-SIGNAL through REQ-SEND-LIMITS, P-HOOK-EXTENSION, P-LOCAL-EXTENSION, “Constraints,” and “Research Areas,” with the evidence-target derivation in `docs/planning/business-case-critique.md`, “Opportunities,” “Areas for Improvement,” and “Recommendations”:** The following are acceptance targets for the declared technical research, not completed test results or design conclusions.

| Requirement or preference | Evidence the technical outcome must supply | Current evidence status |
| --- | --- | --- |
| REQ-ERROR-SIGNAL | Select the qualifying failure when `errorContext` is `model_call` and `error.message` contains `thought_signature`; record its `sessionId` and `timestamp`; show that unrelated errors do not qualify. | Required by the owner; no admitted demonstration. |
| REQ-ACTIVITY-SIGNAL | Record session activity and establish that recovered or still-running turns are distinguished from the failed turn and receive no `Continue`. | Required signals are specified; discrimination is unproven. |
| REQ-FAILED-TURN | Confirm the failed turn only after the qualifying error burst and a subsequent quiet period longer than the retry window; establish and validate the final period. | Unresolved. About 17 seconds is only the recorded total retry observation. |
| REQ-CHAT-SUBMISSION | Map or confirm the failed session and submit `Continue` to the correct existing agent chat while keeping its session. | Unresolved. The example VS Code command is not proof of targeting or continuity. |
| REQ-SEND-LIMITS | Establish one automatic send for one confirmed failure, without an extension-imposed consecutive-send cap and without displacing the continued agent's halt authority. | Owner policy is clear; once-per-failure behavior remains undemonstrated. |
| P-HOOK-EXTENSION and P-LOCAL-EXTENSION | Establish the detection/action arrangement and workspace-local unpublished packaging of the local actor, including whether any proposed API is required. | Preferences and research direction only; packaging and API needs are unresolved. |

## Genuinely Open Questions and Research Outcomes

**Source — current `docs/planning/concept.md`, “Answers to Document Questions,” and `docs/planning/business-case-critique.md`, “Genuinely Open Questions and Research Outcomes”:** No owner question from the preserved register remains open. OQ-OWNER-01 and OQ-OWNER-03 are answered, OQ-OWNER-02 is Not relevant, and this revision identifies no new owner decision needed to state the business case.

**Source — current `docs/planning/concept.md`, “Research Areas,” REQ-FAILED-TURN, P-LOCAL-EXTENSION, and “Constraints”:** **RO-TECH-01** is the sole genuinely open outcome. Routed to `copilot-gemini-auto-continue` at `technical_approach`, it comprises:

- confirmation that the qualifying error burst represents a failed turn rather than a recovered or still-running turn;
- a validated quiet period longer than the retry window, without treating about 17 seconds as a concluded value;
- mapping or confirmation of the failed session;
- submission of `Continue` to the correct existing agent chat while keeping its session;
- once-per-failure behavior under the current no-consecutive-send-cap policy; and
- workspace-local unpublished packaging of the local actor, including any proposed-API requirement.

**Source — current `docs/planning/concept.md`, “Research Areas” and “Answers to Document Questions”:** These are components of the one existing declared technical outcome, not new research areas. RO-VALIDATION-01 and RO-COMPETITIVE-01 remain Not relevant, RO-MARKET-01 remains inactive without broader scope rather than separately Not relevant, and no financial, market, competitor, or owner-scope question is recreated under another identifier.

{{/section:_extra_content}}
