<!-- Template: thesis_success_metrics.md -->
{{#section:outcome_alignment}}
# Outcome Alignment

**Source — `docs/planning/concept.md`, “Concept” and “Outcomes Sought” (lines 8–12 and 40–43), and `docs/planning/feature-spec.md`, “Feature Objective” (lines 13–17):** This is a `paynless` capability whose successful outcome is automatic continuation of the affected orchestrator after the qualifying unsigned-`read_agent` rejection, until the orchestrator reaches its own halt conditions, by an evidenced method that resolves the exact failure. Automatic `Continue` is a candidate, not a predetermined requirement. If it is selected, success also requires no send into a running or recovered turn, exactly one send per confirmed failure, and no consecutive-send cap. Where the `thought_signature` work contributes, conversion into a VS Code-compatible extension suitable for Marketplace distribution is an accepted conditional outcome.

**Source — `docs/planning/concept.md`, UC-01 and US-01 (lines 26–35), and `docs/planning/feature-spec.md`, SM-01 through SM-03 (lines 73–75):** The measurement unit is a distinct qualifying unsigned-`read_agent` rejection that would otherwise end the owner's Gemini-backed orchestrator turn in VS Code, not an individual error event. For automatic `Continue`, the per-send unit is the distinct confirmed qualifying failure. The aligned outcomes are automatic continuation without owner-manual recovery and, conditionally, exactly one automatic `Continue` for each confirmed failure and zero automatic sends into recovered or running turns.

**Source — `docs/planning/concept.md`, “Outcomes Sought” and P-VSC-MARKETPLACE (lines 43 and 73), and `docs/planning/feature-spec.md`, SM-04 (line 76):** The conditional Marketplace transformation is measured separately from each qualifying failure. It is a conversion-and-suitability outcome where the `thought_signature` work contributes, not a user-adoption or distribution-volume target.

**Source — `docs/planning/concept.md`, “Constraints” (line 60):** `errorOccurred` fires once per retry and supplies no terminal event. Raw error counts therefore must not be presented as counts of failed turns or recoveries.

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 7) and `docs/planning/concept.md`, “Concept” and “Answers to Document Questions” (lines 10 and 87–92):** The current owner record controls over the preserved business case. Value and financial questions, representative-user validation, and competitive research are “Not relevant.” The owner's RO-MARKET-01 answer identifies `paynless` as a personal utility released publicly as FOSS for its general utility and rejects user-count maximization as an objective. Accordingly, this document defines behavioral and conditional transformation measures only and sets no commercial, market-sizing, user-growth, adoption, revenue, cost, or return target.
{{/section:outcome_alignment}}

{{#section:north_star_metric}}
# North Star Metric

**Source — `docs/planning/feature-spec.md`, SM-03 (line 75), grounded in `docs/planning/concept.md`, US-01 and “Users and Problem” (lines 21 and 35):** The north star is **owner-independent continuation after qualifying unsigned-`read_agent` rejections**, measured as the number of such rejections after which the owner must recover the session manually, including by typing `Continue`, instead of the selected method enabling automatic continuation until the orchestrator's own halt conditions.

| Measure | Target | Source |
| --- | --- | --- |
| Qualifying unsigned-`read_agent` rejections that still require owner-manual recovery instead of automatic continuation until the orchestrator's own halt conditions. | Zero. | `docs/planning/feature-spec.md`, SM-03 (line 75). |

**Source — `docs/planning/feature-spec.md`, SM-01, AC-05, and AC-07 (lines 41, 43, and 73):** An outcome counted as automatic continuation must use an evidenced method that resolves the exact failure and enables the same orchestrator to continue without owner-manual recovery. If automatic `Continue` is selected, exactly one submission must reach the affected existing agent chat while keeping its session; submission to another chat or a replacement session does not satisfy that fallback's required behavior.
{{/section:north_star_metric}}

{{#section:primary_kpis}}
# Primary KPIs

**Source — `docs/planning/feature-spec.md`, “Success Metrics,” AC-05, and AC-08 (lines 41, 44, and 65–76):** The primary KPIs are the behavioral and conditional transformation outcomes declared by the validated feature specification, plus the existing-chat/session continuity check that applies when automatic `Continue` is selected.

| ID | Measure | Target | Source |
| --- | --- | --- | --- |
| SM-01 | Automatic `Continue` submissions to the affected existing chat for each distinct confirmed qualifying failure, when that method is selected. | Exactly one per confirmed failure, with no consecutive-send cap. | `docs/planning/feature-spec.md`, SM-01 (line 73). |
| SM-02 | Automatic `Continue` submissions into a retry that recovered or a turn that is still running, when that method is selected. | Zero. | `docs/planning/feature-spec.md`, SM-02 (line 74). |
| SM-03 | Qualifying unsigned-`read_agent` rejections after which the owner must recover the session manually instead of the selected method enabling automatic continuation until its own halt conditions. | Zero. | `docs/planning/feature-spec.md`, SM-03 (line 75). |
| SM-04 | Conversion of `paynless` from a GitHub repository template into a VS Code-compatible extension suitable for Marketplace distribution, where the `thought_signature` work contributes. | Converted and suitable for Marketplace distribution where the work contributes. | `docs/planning/feature-spec.md`, SM-04 (line 76). |
| AC-05 continuity check | Automatic `Continue` submissions sent to a different chat or that substitute a new session for the failed chat's session, when that method is selected. | Zero. | `docs/planning/feature-spec.md`, AC-05 (line 41). |

**Source — `docs/planning/feature-spec.md`, lines 65–76, and `docs/planning/concept.md`, REQ-SEND-LIMITS (line 54):** SM-01 through SM-03 are per-failure behavioral targets; SM-04 is a separate conditional transformation outcome. None supplies a numerical failure-frequency baseline or goal. No consecutive-send total is a success target or stopping rule.
{{/section:primary_kpis}}

{{#section:leading_indicators}}
# Leading Indicators

**Source — `docs/planning/feature-spec.md`, AC-01 through AC-05 and AC-07 (lines 37–41 and 43):** Leading indicators show whether the evidence and preconditions required for a valid continuation are present before lagging outcomes are assessed. LI-01 through LI-03 apply only to the fallback hook/`Continue` method; LI-04 applies to an adopted, adapted, or reused alternative.

| ID | Leading behavioral measure | Required behavior | Source |
| --- | --- | --- | --- |
| LI-01 | If the hook/`Continue` method is selected, qualifying `model_call` errors containing `thought_signature` that have `{ sessionId, timestamp }` appended to the signal file. | Every such error event is recorded with its session and time. | `docs/planning/feature-spec.md`, AC-01 (line 37). |
| LI-02 | If the hook/`Continue` method is selected, sessions whose last activity time is recorded from `preToolUse`/`postToolUse` or `userPromptSubmitted` activity. | Activity is recorded for each session so recovery can be distinguished from failure. | `docs/planning/feature-spec.md`, AC-02 (line 38). |
| LI-03 | If automatic `Continue` is selected, automatic sends preceded by an ended error burst and no subsequent activity for that session during a quiet period longer than the retry window. | Every automatic send follows failure confirmation; none occurs while the turn is running or recovered. | `docs/planning/feature-spec.md`, AC-03 and AC-04 (lines 39–40). |
| LI-04 | Adopted existing extensions or proxies, or adapted or reused mechanisms, supported by evidence that they resolve the exact failure. | Evaluate adoption first and otherwise evaluate adaptation or reuse; do not select or claim a candidate without the required evidence. | `docs/planning/feature-spec.md`, AC-07 and D-04 (lines 43 and 55). |

**Source — `docs/planning/concept.md`, “Constraints” (lines 60–63), and `docs/planning/feature-spec.md`, AC-03 (line 39):** LI-01 counts error events, not distinct failures. LI-03 cannot be reduced to the observed about-17-second retry total: that observation is not a concluded quiet-period value, and the fallback confirmation method remains part of RO-TECH-01.
{{/section:leading_indicators}}

{{#section:lagging_indicators}}
# Lagging Indicators

**Source — `docs/planning/feature-spec.md`, SM-01 through SM-04 and AC-05 (lines 41 and 73–76):** SM-01 through SM-03 and the continuity check are evaluated after each distinct qualifying rejection, using the distinct confirmed failure for automatic-`Continue` send reconciliation. Together they show whether the selected method continued the same orchestrator without owner intervention and, for the fallback, without an inappropriate send. SM-04 is evaluated separately where the conditional transformation applies.

| Lagging outcome | Measure and target | Source |
| --- | --- | --- |
| Automatic continuation occurred as required. | Zero qualifying rejections requiring owner-manual recovery instead of the selected evidenced method enabling the same orchestrator to continue until its own halt conditions. | SM-03 and AC-05, `docs/planning/feature-spec.md` lines 41 and 75. |
| Fallback automatic recovery was exactly once per failure. | If automatic `Continue` is selected, exactly one `Continue` to the affected existing chat for the confirmed failure; no consecutive-send cap. | SM-01, `docs/planning/feature-spec.md` line 73. |
| The fallback failed chat retained its identity. | If automatic `Continue` is selected, zero submissions to a different chat and zero substitutions of a new session for the failed chat's session. | AC-05, `docs/planning/feature-spec.md` line 41. |
| Fallback recovery did not interfere with an active turn. | If automatic `Continue` is selected, zero sends into a retry that recovered or a turn still running. | SM-02, `docs/planning/feature-spec.md` line 74. |
| The accepted conditional transformation was completed. | Where the `thought_signature` work contributes, `paynless` is converted into a VS Code-compatible extension suitable for Marketplace distribution. | SM-04, `docs/planning/feature-spec.md` line 76. |

**Source — `docs/planning/feature-spec.md`, lines 65–67:** No failure-frequency baseline, measured time saving, numerical trend target, user-growth target, or market-sizing target is supplied; none is added here.
{{/section:lagging_indicators}}

{{#section:guardrails}}
# Guardrails

| Guardrail | Required bound | Source |
| --- | --- | --- |
| Recovered or running turn | If automatic `Continue` is selected, zero submissions into a retry that recovered or a turn still running. Session activity must discriminate recovery from failure. | `docs/planning/feature-spec.md`, SM-02 and AC-04 (lines 40 and 74). |
| Duplicate or missing recovery send | If automatic `Continue` is selected, exactly one submission per distinct confirmed qualifying failure. | `docs/planning/feature-spec.md`, SM-01 and AC-06 (lines 42 and 73). |
| Chat and session continuity | If automatic `Continue` is selected, do not submit to a different chat or replace the failed chat's session. | `docs/planning/feature-spec.md`, AC-05 (line 41). |
| Failure confirmation | If automatic `Continue` is selected, send only after the error burst has ended and no session activity follows within a quiet period longer than the retry window. | `docs/planning/feature-spec.md`, AC-03 (line 39), and `docs/planning/concept.md`, REQ-FAILED-TURN (line 52). |
| Continuation-method evidence | Do not treat automatic `Continue`, an existing extension or proxy, or an adapted or reused mechanism as concluded without evidence that the selected method resolves the exact failure. Do not impose fallback-only criteria on an alternative method. | `docs/planning/feature-spec.md`, AC-05, AC-07, and D-04 (lines 41, 43, and 55). |
| Continued-agent autonomy | For automatic `Continue`, impose no consecutive-send cap and do not substitute a send-count stopping rule for the continued agent's own halt conditions. Every selected method must allow the orchestrator to reach its own halt conditions. | `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS (lines 40–42 and 54), and `docs/planning/feature-spec.md`, D-06 (line 57). |
| Conditional transformation scope | Apply SM-04 only where the `thought_signature` work contributes; do not turn Marketplace suitability into a user-growth or adoption target. | `docs/planning/feature-spec.md`, AC-08 and SM-04 (lines 44 and 76), and `docs/planning/concept.md`, RO-MARKET-01 answer (line 92). |

**Source — `docs/planning/concept.md`, “Constraints” and “Research Areas” (lines 60–63 and 80):** No safe numerical quiet period is concluded for the fallback. The about-17-second observation is an investigation input only; using it as a settled threshold would bypass RO-TECH-01.
{{/section:guardrails}}

{{#section:measurement_plan}}
# Measurement Plan

1. **Source — `docs/planning/concept.md`, UC-01 and US-01 (lines 26–35), and `docs/planning/feature-spec.md`, SM-03 (line 75):** Establish the measurement population as distinct qualifying unsigned-`read_agent` rejections that would otherwise end turns in the owner's Gemini-backed GitHub Copilot orchestrator sessions in VS Code. Automation reconciles each qualifying failure separately. For automatic `Continue`, it reconciles sends by distinct confirmed failure, using session identity and time to relate the evidence; raw retry-error volume is not the denominator.
2. **Source — `docs/planning/feature-spec.md`, AC-01, AC-02, AC-05, and AC-07 (lines 37–38, 41, and 43), and `docs/planning/concept.md`, OQ-METRICS-01 answer (line 93):** Automation continuously emits and collects the evidence required for the selected method. If the hook/`Continue` method is selected, this includes the error signal file's `{ sessionId, timestamp }` entries and per-session last-activity records. For any method, it collects evidence of exact-failure resolution, automatic continuation of the same orchestrator until its own halt conditions, and any owner-manual recovery. It checks that the applicable evidence is present before outcomes are interpreted.
3. **Source — `docs/planning/feature-spec.md`, AC-03 and AC-04 (lines 39–40):** If automatic `Continue` is selected, automation classifies a turn as failed only after the error burst ends and no activity for that session follows within a quiet period longer than the retry window. It does not count a recovered or still-running turn as a confirmed failure or as an eligible automatic-send outcome. This fallback-specific classification is not imposed on an alternative method.
4. **Source — `docs/planning/feature-spec.md`, SM-01 through SM-03 and AC-05 (lines 41 and 73–75):** For each qualifying failure, automation reconciles whether the selected method enabled the same orchestrator to continue without owner-manual recovery. If automatic `Continue` is selected, it also reconciles exactly one `Continue` to the affected existing chat, preservation of its session, and zero sends into a recovered or running turn for each distinct confirmed failure. It evaluates separate failures separately and detects breaches; no consecutive-send cap applies.
5. **Source — `docs/planning/feature-spec.md`, SM-03 (line 75), and `docs/planning/concept.md`, US-01 (line 35):** Automation collects whether the owner still has to recover the session manually, including by typing `Continue`, after each qualifying rejection instead of automatic continuation until the orchestrator's own halt conditions. This is the north-star outcome; no elapsed-time or time-saving target is inferred.
6. **Source — `docs/planning/feature-spec.md`, AC-08 and SM-04 (lines 44 and 76), and `docs/planning/concept.md`, “Outcomes Sought” and P-VSC-MARKETPLACE (lines 43 and 73):** Where the `thought_signature` work contributes, automation collects and reconciles evidence that `paynless` has been converted into a VS Code-compatible extension suitable for Marketplace distribution. It evaluates SM-04 separately from per-failure recovery and does not convert suitability into an adoption, user-growth, or distribution-volume measure.
7. **Source — `docs/planning/feature-spec.md`, D-03 through D-05 (lines 54–56), and `docs/planning/concept.md`, “Research Areas” (line 80):** Treat evaluation or adaptation of existing methods, the fallback's failed-session mapping or confirmation and existing-chat submission, local packaging, and the conditional Marketplace transformation as unresolved research dependencies. No candidate or technical method is selected here, and this plan does not claim that chat, continuation, transformation, or manual-recovery outcomes are programmatically observable by a particular API. Concrete evidence-storage, reporting, and notification implementations remain choices for the downstream technical documents that own them.
8. **Source — `docs/planning/concept.md`, OQ-METRICS-01 through OQ-METRICS-03 answers (lines 93–95):** After reconciliation, automation generates the event-driven failure report and includes applicable transformation status in the reporting route, detects guardrail and primary-KPI breaches, routes reports and notifications through the configurable responsibility mapping and notification route, tracks delivery and acknowledgment, and issues reminders and escalations. The route ends by presenting actionable data to the responsible human party; no named individual is embedded in the measurement logic.

**Source boundary — `docs/planning/feature-spec.md`, lines 65–67, and the current owner record's answers at `docs/planning/concept.md` lines 88–92:** The sources supply no failure-frequency baseline, quantified time saving, representative-user sample, commercial measurement plan, user-growth objective, or market-sizing target. Those measures are not added. The owner answers at lines 93–95 resolve the operational ownership, cadence, recipient, route, and follow-up gaps through the automation prescriptions below.
{{/section:measurement_plan}}

{{#section:risk_signals}}
# Risk Signals

| Risk signal | Why it matters | Source |
| --- | --- | --- |
| If automatic `Continue` is selected, any submission enters a retry that recovered or a turn still running. | This is a nonzero SM-02 result and violates the fallback requirement to discriminate recovery from failure. | `docs/planning/feature-spec.md`, SM-02 and AC-04 (lines 40 and 74). |
| If automatic `Continue` is selected, a distinct confirmed failure receives no submission or receives more than one. | Either outcome misses SM-01's exactly-once behavior; repeated sends for one failure are not justified by the absence of a consecutive-send cap. | `docs/planning/feature-spec.md`, SM-01 and AC-06 (lines 42 and 73). |
| The owner still recovers the session manually, including by typing `Continue`, after a qualifying rejection. | This is a north-star and SM-03 miss because the selected method did not provide automatic continuation until the orchestrator's own halt conditions. | `docs/planning/feature-spec.md`, SM-03 (line 75). |
| If automatic `Continue` is selected, a submission goes to another chat or a new session replaces the failed chat's session. | This violates the fallback's existing-chat recovery and session continuity. | `docs/planning/feature-spec.md`, AC-05 (line 41). |
| Evidence that an adopted, adapted, or reused method resolves the exact failure is absent. | The method cannot be counted as successful continuation, and no candidate may be presumed suitable. | `docs/planning/feature-spec.md`, AC-07 and D-04 (lines 43 and 55). |
| Required fallback session/time error signals or session activity records are absent. | The evidence needed to relate retries, activity, and distinct confirmed failures is incomplete, so fallback recovery claims cannot be established from the declared signals. | `docs/planning/feature-spec.md`, AC-01 and AC-02 (lines 37–38). |
| Where the `thought_signature` work contributes, the transformation is absent or the result is not a VS Code-compatible extension suitable for Marketplace distribution. | This is an SM-04 miss; it is not to be hidden by user-growth or adoption measures. | `docs/planning/feature-spec.md`, AC-08 and SM-04 (lines 44 and 76). |
| Alternative-method evaluation or adaptation, fallback confirmation or submission, local packaging, or the conditional transformation has no resolved method. | These are open RO-TECH-01 dependencies, not measurable successful behavior and not permission to assume a design or outcome. | `docs/planning/concept.md`, “Research Areas” (line 80), and `docs/planning/feature-spec.md`, D-04 and D-05 (lines 55–56). |

**Source — `docs/planning/concept.md`, “Constraints” (line 60):** A change in raw `errorOccurred` volume is not by itself a change in distinct failed-turn frequency because the event fires once per retry. No frequency-risk threshold is set without a supported baseline.
{{/section:risk_signals}}

{{#section:next_steps}}
# Next Steps

1. **Source — `docs/planning/concept.md`, “Research Areas” (line 80), and `docs/planning/feature-spec.md`, “Open Question and Research Outcome Register” (lines 86–92):** Leave RO-TECH-01 with the active `copilot-gemini-auto-continue` research area at its declared `technical_approach` gate. Evaluate adopting existing extensions or proxies or, if unsuitable, adapting or reusing their signature-preservation or fallback mechanisms. For fallback hook/`Continue`, resolve failure confirmation and recovery discrimination, establish and validate the quiet period without treating about 17 seconds as a concluded threshold, resolve failed-session mapping and existing-chat submission with session continuity, and resolve local packaging. Resolve the conditional VS Code Marketplace transformation. Do not treat any candidate, adaptation, packaging result, transformation, or distribution outcome as concluded.
2. **Source — `docs/planning/concept.md`, OQ-METRICS-01 through OQ-METRICS-03 answers (lines 93–95):** Carry the prescribed automation route into the downstream documents that read `success_metrics`: continuous evidence collection and per-failure reconciliation, event-driven failure and weekly aggregated reports, applicable conditional transformation status, immediate breach and KPI-miss notifications, configurable responsibility mapping and notification routes, delivery tracking, acknowledgment, reminders, and escalation. Select concrete technologies or vendors only in the later technical documents that own those choices; do not recreate owner questions for ownership, cadence, recipient, route, or follow-up.
3. **Source — `docs/planning/feature-spec.md`, AC-01 through AC-08 and SM-01 through SM-04 (lines 37–44 and 73–76):** Once the research dependencies are resolved, apply the measurement plan and its automated reporting and escalation route to the validated acceptance behavior, with fallback-specific measures applied only when that method is selected and SM-04 applied only where the `thought_signature` work contributes. Report the targets without inventing a baseline, failure-frequency target, time-saving claim, consecutive-send cap, quiet-period threshold, adoption or user-growth target, or commercial target.
4. **Source — `docs/agents/process/roles/document/author-document.md`, “Routes” (line 11), and `docs/agents/standards/planning/planning-documents/chain.md` (lines 34, 38, and 41):** Route this amended document to `validate-document`; its validated measures are available to the downstream non-functional requirements, product requirements, and technical requirements documents that read `success_metrics`.
{{/section:next_steps}}

{{#section:data_sources}}
# Data Sources

| Data source | Supported measurement use | Limitation and source |
| --- | --- | --- |
| If the hook/`Continue` method is selected, the error signal file containing `{ sessionId, timestamp }` for the specified `model_call`/`thought_signature` errors. | Relate qualifying error events to a session and time; support LI-01 and fallback failure reconciliation. | `docs/planning/feature-spec.md`, AC-01 (line 37). Raw entries are retry events, not distinct failures (`docs/planning/concept.md`, line 60). |
| If the hook/`Continue` method is selected, per-session last-activity records from `preToolUse`/`postToolUse` or `userPromptSubmitted` activity. | Support LI-02 and discrimination between a recovered retry and a failed turn. | `docs/planning/feature-spec.md`, AC-02 through AC-04 (lines 38–40). No terminal failed-turn event is supplied (`docs/planning/concept.md`, lines 60–61). |
| If automatic `Continue` is selected, failed-turn determination after the error burst and subsequent quiet period. | Define the distinct-confirmed-failure unit used by SM-01 and fallback reconciliation. | `docs/planning/feature-spec.md`, AC-03 (line 39). The method and safe quiet-period value remain unresolved under RO-TECH-01. |
| Evidence for the selected continuation method, the affected orchestrator identity, automatic continuation until its own halt conditions, and exact-failure resolution. | Assess SM-03 and whether an adopted, adapted, reused, or fallback method satisfies AC-05 and AC-07. | `docs/planning/feature-spec.md`, AC-05, AC-07, SM-03, and D-04 (lines 41, 43, 55, and 75). No candidate or observation method is concluded. |
| If automatic `Continue` is selected, the affected existing VS Code agent chat and its session identity. | Assess whether exactly one `Continue` reached the required chat without substituting another chat or session. | `docs/planning/feature-spec.md`, AC-05 and D-03 through D-04 (lines 41 and 54–55). Session mapping, submission, and observation methods are not concluded. |
| The owner's observed manual recovery action after a qualifying rejection, including typing `Continue`. | Measure SM-03 and the north star: whether the owner still needs manual recovery instead of automatic continuation until the orchestrator's own halt conditions. | `docs/planning/concept.md`, “Users and Problem” and US-01 (lines 21 and 35), and `docs/planning/feature-spec.md`, SM-03 (line 75). The OQ-METRICS-01 answer at `docs/planning/concept.md` line 93 requires automated collection; the concrete observation method remains a later technical implementation choice, not a claimed existing API. |
| Where the `thought_signature` work contributes, evidence of conversion into a VS Code-compatible extension and suitability for Marketplace distribution. | Measure SM-04 separately from per-failure continuation. | `docs/planning/concept.md`, “Outcomes Sought” and P-VSC-MARKETPLACE (lines 43 and 73), and `docs/planning/feature-spec.md`, AC-08 and SM-04 (lines 44 and 76). No transformation, suitability, or distribution outcome is concluded; the concrete evidence method remains a downstream technical choice. |

**Source — `docs/planning/concept.md`, “Concept” and “Answers to Document Questions” (lines 10 and 87–92):** The data scope is the owner's `paynless` capability experience and accepted conditional transformation. Representative-user research, competitive data, and financial data are “Not relevant.” The FOSS personal-utility disposition supplies no user-growth or market-sizing objective and activates no broader-market data source.
{{/section:data_sources}}

{{#section:reporting_cadence}}
# Reporting Cadence

**Source — `docs/planning/concept.md`, OQ-METRICS-02 answer (line 94), and `docs/planning/feature-spec.md`, SM-01 through SM-03 and AC-05 (lines 41 and 73–75):** Automation generates an event-driven report after reconciling each distinct qualifying failure, using the distinct confirmed failure for fallback send reconciliation. The report presents the failure and applicable session identity, selected method and supporting evidence, SM-01 through SM-03 outcomes, any applicable AC-05 continuity outcome, any breach classification, and the action required from the responsible human party. It is presented through the responsibility mapping and notification route defined under “Ownership”; raw retry-error counts are not presented as failed-turn counts.

**Source — `docs/planning/concept.md`, OQ-METRICS-02 and OQ-METRICS-03 answers (lines 94–95), and `docs/planning/feature-spec.md`, SM-01 through SM-04 (lines 73–76):** Every guardrail breach or primary-KPI miss, including a north-star miss and an applicable SM-04 miss, triggers an immediate automated notification to the responsible human party through the configured route. The notification carries the applicable event or transformation evidence and an acknowledgment request. A qualifying failure without a breach still receives its event-driven report, but no escalation.

**Source — `docs/planning/concept.md`, OQ-METRICS-02 answer (line 94), and `docs/planning/feature-spec.md`, SM-01 through SM-04 (lines 73–76):** Automation also generates and routes a **weekly aggregated review**. It summarizes the period's distinct qualifying failures, automatic continuation and residual manual recoveries, conditional exactly-once and inappropriate sends, fallback chat/session continuity, method-evidence gaps, applicable SM-04 transformation status, and open acknowledgment or resolution items. Weekly is the operational reporting cadence, not a failure-frequency baseline or target; no other reporting period or quantitative trend target is invented.

**Source — `docs/planning/concept.md`, “Constraints” (line 63):** The observed about-17-second retry total is neither a reporting interval nor a concluded quiet period.
{{/section:reporting_cadence}}

{{#section:ownership}}
# Ownership

**Source — `docs/planning/concept.md`, “Users and Problem” and US-01 (lines 17 and 35):** The owner of the affected orchestrator session is the identified user whose manual recovery behavior SM-03 measures. That identification does not, by itself, assign responsibility for operating measurements or reviewing reports.

**Source — `docs/planning/concept.md`, OQ-METRICS-01 and OQ-METRICS-03 answers (lines 93 and 95):** Automation owns continuous evidence emission and collection, per-failure and applicable conditional-transformation reconciliation, report generation, breach and KPI-miss detection, notification routing, delivery tracking, and reminders. These are automated operational responsibilities, not manual collection or reporting duties assigned to the session owner.

**Source — `docs/planning/concept.md`, OQ-METRICS-01 through OQ-METRICS-03 answers (lines 93–95):** At the end of the automation route, actionable data is presented to the responsible human party selected by a **configurable responsibility mapping**. For each report and breach class, the configuration identifies the responsible human party, a primary notification route, and a fallback responsible party and route for delivery failure or escalation. No named person is hardcoded. The selected human acknowledges the item, reviews the evidence, and records its disposition and resolution; automation keeps unacknowledged and unresolved items visible for follow-up.

**Source — `docs/planning/concept.md`, “Research Areas” (line 80):** RO-TECH-01 remains routed to the declared `technical_approach` research gate. That research route is not represented as an assigned operational metrics owner.
{{/section:ownership}}

{{#section:escalation_plan}}
# Escalation Plan

**Source — `docs/planning/feature-spec.md`, AC-01 through AC-08 and SM-01 through SM-04 (lines 37–44 and 73–76):** Escalation triggers are observable breaches of the declared behavior or applicable conditional transformation, classified by the requirement or metric they violate.

| Trigger | Classification and evidence to carry into escalation | Source |
| --- | --- | --- |
| If automatic `Continue` is selected, any send into a recovered or running turn. | SM-02/AC-04 guardrail breach; use the related session activity and error timing evidence. | `docs/planning/feature-spec.md`, lines 38–40 and 74. |
| If automatic `Continue` is selected, no send or more than one send for a distinct confirmed failure. | SM-01/AC-06 exactly-once miss; keep separate failures distinct and do not impose a consecutive-send cap. | `docs/planning/feature-spec.md`, lines 42 and 73. |
| Any residual owner-manual recovery, including typing `Continue`, after a qualifying rejection. | SM-03 and north-star miss; carry the selected method's continuation and halt evidence. | `docs/planning/feature-spec.md`, line 75. |
| If automatic `Continue` is selected, submission to another chat or substitution of a new session. | AC-05 continuity breach. | `docs/planning/feature-spec.md`, line 41. |
| An adopted, adapted, or reused method lacks evidence that it resolves the exact failure. | AC-07 method-evidence gap; do not count or present the method as successful. | `docs/planning/feature-spec.md`, lines 43 and 55. |
| Where the `thought_signature` work contributes, the conversion or Marketplace-suitability target is missed. | SM-04/AC-08 conditional transformation miss; carry the conversion and suitability evidence. | `docs/planning/feature-spec.md`, lines 44 and 76. |
| Missing declared fallback error/activity evidence or an unresolved confirmation/submission method. | Measurement-evidence gap or RO-TECH-01 dependency; do not interpret it as successful recovery. | `docs/planning/feature-spec.md`, AC-01 through AC-05 and D-04 (lines 37–41 and 55). |

**Source — `docs/planning/concept.md`, OQ-METRICS-01 through OQ-METRICS-03 answers (lines 93–95), and `docs/planning/feature-spec.md`, AC-01 through AC-08 and SM-01 through SM-04 (lines 37–44 and 73–76):** Automation applies the following route to the triggers above:

1. **Detect and present.** Automation classifies the trigger, attaches the applicable failure and session identity, requirement or metric, supporting evidence, and current continuation or transformation outcome, and generates the event report or operational item. A guardrail breach or primary-KPI miss is notified immediately; an evidence or delivery gap is presented as an operational item rather than successful continuation or transformation. The requested human action is to acknowledge, investigate, and record a disposition and resolution.
2. **Route and track delivery.** Automation resolves the responsible human party and primary route through the configurable responsibility mapping, sends the report or notification, and records its delivery state. A failed delivery is recorded and presented through the mapped fallback route without waiting for the periodic review.
3. **Acknowledge, remind, and escalate.** The responsible human acknowledges through the configured route and records the follow-up disposition and eventual resolution. If acknowledgment is not recorded within the configured acknowledgment window, automation sends a reminder; continued non-acknowledgment is escalated to the mapped fallback responsible party through the fallback route. Automation repeats reminders according to the configured reminder schedule until acknowledgment and keeps the item in the weekly aggregated review until resolution. These operational settings do not create new owner questions or behavioral metric targets.
4. **Preserve continuation autonomy and method neutrality.** Escalation changes notification responsibility only. It does not send another `Continue`, impose a consecutive-send cap, disable or re-enable recovery, select or change the continuation method, mark a transformation complete, or replace the continued agent's own halt conditions. Any remediation is a separate human-directed change.
{{/section:escalation_plan}}

{{#section:_extra_content}}
# Additional Content

## Current Owner Record and Source Precedence

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 7), `docs/planning/concept.md` (lines 10, 12, 40–43, 54, 72–73, and 87–92), and the preserved `docs/planning/business-case.md`, “Open Question and Research Outcome Register” (lines 155–167):** The preserved business case remains unchanged, but the current owner record controls downstream differences. The following dispositions govern this document:

| Owner or earlier item | Current controlling disposition | Measurement consequence |
| --- | --- | --- |
| OQ-OWNER-01 product scope | This is a capability addition to the `paynless` repository. Automatic `Continue` is a proposed method rather than a requirement, and the conditional VS Code Marketplace transformation is an accepted scope extension. | Measure automatic continuation by an evidenced method and SM-04 where applicable; do not presuppose the fallback or a broader-market objective. |
| OQ-OWNER-02 value and financial questions | “Not relevant.” | No financial, commercial, pricing, revenue, cost, or return measure is required. |
| OQ-OWNER-03 consecutive-send limit | No limit for automatic `Continue`; the continued agent's own halt conditions govern stopping. | Exactly once per confirmed failure remains the fallback bound; no consecutive-send cap or post-cap metric is introduced, and every selected method must allow the orchestrator's own halt conditions. |
| RO-VALIDATION-01 occurrence/recovery and representative-user evidence | “Not relevant.” | Do not add a representative-user validation or measured recovery-burden target. |
| RO-COMPETITIVE-01 alternatives research | “Not relevant.” Existing methods are instead evaluated technically under AC-07 and RO-TECH-01. | Do not add competitive comparison or superiority measures; require evidence of exact-failure resolution for a selected method. |
| RO-MARKET-01 broader-market evidence | The owner describes a personal utility released publicly as FOSS for its general utility and is not concerned with maximizing user count. | Open no addressable-market, user-growth, or adoption measure; the conditional Marketplace-suitability outcome is not a growth target. |
| P-ALTERNATIVE-METHODS | Evaluate adopting an existing extension or proxy, or adapting or reusing its mechanism, when evidence shows that it resolves the exact failure. | Apply SM-01, SM-02, and fallback-only continuity and signal measures conditionally; keep SM-03 method-neutral. |
| P-VSC-MARKETPLACE | Where the `thought_signature` work contributes, convert `paynless` into a VS Code-compatible extension suitable for Marketplace distribution. | Measure SM-04 as conversion and suitability, without inferring publication volume, installations, or adoption. |

**Source — `docs/planning/concept.md`, “Research Areas” (line 80), and `docs/planning/feature-spec.md`, lines 86–92:** RO-TECH-01 is the only active research outcome carried into this document. Its gate is `technical_approach`; it does not gate authoring `success_metrics`, and it supplies no concluded candidate, adaptation, technical method, packaging or transformation outcome, distribution result, or safe quiet-period number.

## Open Question and Research Outcome Register

**Source — `docs/planning/concept.md`, OQ-METRICS-01 through OQ-METRICS-03 answers (lines 93–95):** OQ-METRICS-01, OQ-METRICS-02, and OQ-METRICS-03 are answered and are no longer open. The prescriptions above assign the operational work to automation, present each qualifying-failure report and weekly aggregate to the responsible human party through a configurable responsibility mapping and notification route, notify guardrail breaches and primary-KPI misses immediately, and define delivery tracking, acknowledgment, reminders, and escalation. No owner question remains for measurement ownership, cadence, recipient, route, acknowledgment, or follow-up.

| Source or source gap | ID | Route | Required answer or outcome |
| --- | --- | --- | --- |
| `docs/planning/concept.md`, OQ-METRICS-01 answer (line 93). | OQ-METRICS-01 | Closed — prescribed in “Measurement Plan” and “Ownership” | Automation performs the operational work; a configurable responsibility mapping presents actionable data to the responsible human party. |
| `docs/planning/concept.md`, OQ-METRICS-02 answer (line 94). | OQ-METRICS-02 | Closed — prescribed in “Reporting Cadence” | Automation reports each qualifying failure and applicable transformation status, notifies guardrail breaches and primary-KPI misses immediately, and routes a weekly aggregated review. |
| `docs/planning/concept.md`, OQ-METRICS-03 answer (line 95). | OQ-METRICS-03 | Closed — prescribed in “Ownership” and “Escalation Plan” | A configurable mapping selects the responsible human party and primary/fallback routes; automation tracks delivery, acknowledgment, reminders, escalation, and resolution visibility without changing recovery-send behavior. |
| `docs/planning/concept.md`, lines 38–43, 50–54, 57–63, and 66–80, together with `docs/planning/feature-spec.md`, RO-TECH-01 (line 92) | RO-TECH-01 | Research in the active `copilot-gemini-auto-continue` area at its declared `technical_approach` gate | Evaluate adopting existing extensions or proxies or, if unsuitable, adapting or reusing their signature-preservation or fallback mechanisms. For fallback hook/`Continue`, resolve failure confirmation and recovery discrimination; validate a quiet period longer than the retry window, treating about 17 seconds as an observation rather than a threshold; resolve existing-chat submission with session continuity, session mapping or confirmation, and local packaging, including workspace-local unpublished installation and proposed-API need. Resolve the conditional transformation of `paynless` into a VS Code-compatible extension suitable for Marketplace distribution. No method, adoption, adaptation, packaging, transformation, or distribution outcome is concluded. |

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 5):** RO-TECH-01 remains the only open item and the only active research outcome; it is not replaced with assumptions. All other research outcomes named in the preserved business case are either “Not relevant” under the current owner record or settled by the RO-MARKET-01 personal-utility and no-user-growth answer.

## References

**Source — the admitted read set for this document:**

- [Current owner record: `docs/planning/concept.md`](concept.md), especially “Concept,” UC-01, US-01, “Outcomes Sought,” “Requirements,” “Constraints,” “Research Areas,” and “Answers to Document Questions.” This is the controlling substantive source.
- [Preserved business case: `docs/planning/business-case.md`](business-case.md), including its risk treatment and open-item register. Where it differs from the current owner record, the owner record controls without amending the preserved document.
- [Validated feature specification: `docs/planning/feature-spec.md`](feature-spec.md), especially AC-01 through AC-06, D-01 through D-06, SM-01 through SM-03, and its current-owner-record precedence and research register.
- [Success metrics descriptor: `docs/templates/Document descriptors.md`, line 5](../templates/Document%20descriptors.md). This supplies the required metric, measurement-plan, risk-signal, next-step, data-source, cadence, ownership, and escalation coverage.
- [Success metrics template: `docs/templates/proposal/thesis_success_metrics.md`](../templates/proposal/thesis_success_metrics.md). This supplies the section structure, not product evidence.
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`, lines 5 and 7](../agents/standards/planning/planning-documents/authoring.md). This supplies source-attribution, open-question, and current-owner-record precedence rules.
- [Document chain: `docs/agents/standards/planning/planning-documents/chain.md`, lines 24–41](../agents/standards/planning/planning-documents/chain.md). This supplies the Read set and downstream document routes.

**Source boundary — `docs/planning/concept.md`, “References” (lines 92–99), and the role's admitted read set:** The owner record's background and external references were not independently read or used as evidence. No concluded research area gates this document or its Reads; the active research area supplies no settled implementation, integration, observation, packaging, or quiet-period claim here.
{{/section:_extra_content}}
