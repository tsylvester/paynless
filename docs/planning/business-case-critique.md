<!-- Template: antithesis_business_case_critique.md -->
{{#section:executive_summary}}
# Executive Summary

**Source — `docs/planning/business-case.md`, “Executive Summary,” “User Problem Validation,” and “Differentiation & Value Proposition” (lines 5–11, 33–39, and 59–65), checked against current `docs/planning/concept.md`, “Concept,” “Users and Problem,” and US-01 (lines 6–10, 15–19, and 33):** The preserved business case fits the core request: it addresses the unsigned-`read_agent`/`thought_signature` failure, automates the owner's known `Continue` recovery, targets the affected existing chat, and does not claim to prevent the Copilot host's unsigned calls. Its source discipline is strong: it distinguishes owner-reported evidence from independent validation and avoids inventing market, financial, competitor, or technical conclusions.

**Source — current `docs/planning/concept.md`, “Concept” and “Answers to Document Questions” (lines 10 and 82–86), compared with `docs/planning/business-case.md` (lines 22–26, 39, 52, 65, 113, 122, and 129–132):** The current owner record reframes the work as a capability addition to `paynless` and disposes of much of the preserved document's commercial-product framing. OQ-OWNER-01 is answered; OQ-OWNER-02, RO-VALIDATION-01, and RO-COMPETITIVE-01 are explicitly Not relevant. Those items must not be requested or pursued again. The manual `Continue` baseline remains useful problem context, not a trigger for competitive research.

**Source — current `docs/planning/concept.md`, “Outcomes Sought,” REQ-SEND-LIMITS, and the answer to OQ-OWNER-03 (lines 40, 51, and 84), compared with `docs/planning/business-case.md` (lines 9, 37, 50, 75, 80, 93, 104, 129, and 161):** The principal substantive discrepancy is the preserved document's repeated consecutive-send cap. Current owner policy is once per failure with **no consecutive-send cap**; the continued agent's own halt conditions govern stopping. This supersedes the cap, its reset and post-cap questions, and every risk or next step that depends on them. It does not weaken the separate requirement to avoid duplicate sends for one failure.

**Source — `docs/planning/business-case.md`, “Risks & Mitigation” and “Weaknesses” (lines 74–82 and 101–102), and current `docs/planning/concept.md`, “Constraints” and “Research Areas” (lines 56–60 and 75):** Automation feasibility remains unproven. The owner-reported manual workaround supports the recovery strategy, but failed-turn confirmation, recovery discrimination, correct-session submission with continuity, local packaging, and the final quiet period remain unresolved. The about-17-second observation is investigation input, not a validated threshold. No concluded research was admitted to this review, so this critique does not convert RO-TECH-01 into a solution.

**Source — the current-source dispositions above and `docs/agents/standards/planning/planning-documents/authoring.md` (lines 7–9):** The recommended revision should preserve the original documents, reframe value around a `paynless` capability, remove superseded commercial and cap gates, retain the supported owner evidence and technical uncertainties, and answer RO-TECH-01 at its declared technical-approach gate before claiming implementability.

{{/section:executive_summary}}

{{#section:fit_to_original_user_request}}
# Fit to Original User Request

**Source — `docs/planning/business-case.md`, with the current owner record as the authoritative statement of the original request:** The proposal is substantially faithful on the failure, user, recovery action, and technical boundaries, but only partially current on scope and sending policy.

| Source | Request element | Critique of fit |
| --- | --- | --- |
| `business-case.md` (lines 5, 33–35, and 91–92); current `concept.md` (lines 6–8, 17–19, and 47) | Detect the Gemini rejection associated with an unsigned `read_agent` call and a `thought_signature` model-call error. | **Aligned.** The business case keeps the failure specific and records the session-and-time signal rather than generalizing it into an undefined reliability problem. |
| `business-case.md` (lines 7 and 18–20); current `concept.md` (lines 15–26 and 33) | Serve the owner of a Gemini-backed Copilot orchestrator session in VS Code, including the idle-wake-up and background-command trigger situations. | **Aligned.** It preserves the concrete user and UC-01 scenarios without inventing additional users or frequencies. |
| `business-case.md` (lines 33–35 and 46); current `concept.md` (lines 19, 26, and 33) | Automate the owner's effective manual action by sending `Continue` to the failed chat. | **Aligned.** It correctly treats manual `Continue` as the supported baseline and does not claim a novel recovery sequence. |
| `business-case.md` (lines 37, 59–61, and 74); current `concept.md` (lines 39 and 48–49) | Distinguish a recovered retry or running turn from a failed turn before sending. | **Aligned but unresolved.** The requirement is represented faithfully; the method and quiet-period threshold remain research outcomes rather than demonstrated behavior. |
| `business-case.md` (lines 37–38 and 75); current `concept.md` (lines 40 and 51) | Send once per failure. | **Aligned in part.** The once-per-failure rule is correct, but the added consecutive-send cap is no longer part of the request. |
| `business-case.md` (lines 9, 50, 75, 80, and 104); current `concept.md` (lines 40, 51, and 84) | Let the continued agent reach its own halt conditions without a consecutive-send cap. | **Superseded mismatch.** The business case repeatedly requires the opposite policy and asks for cap details that the current owner record has already answered with “No limit.” |
| `business-case.md` (lines 61–63 and 76–78); current `concept.md` (lines 8, 50, 56–58, and 67–68) | Prefer hook-based detection and a small local VS Code extension for action; investigate workspace-local unpublished packaging and proposed-API need. | **Aligned as preference, not proof.** The document appropriately avoids presenting the example VS Code command, local installation, or API requirements as established facts. |
| `business-case.md` (lines 5 and 76); current `concept.md` (lines 6 and 56) | Recover from the host-injected call rather than promise to prevent it. | **Aligned.** This is an important scope boundary and is stated accurately. |
| `business-case.md` (lines 18–26 and 159–164); current `concept.md` (lines 10 and 82–86) | Treat the work as a capability addition to `paynless`, with commercial value, representative-user validation, and competitive research not gating it. | **Not current.** The preserved case treats product scope and commercial evidence as open work. The owner has since answered the scope question and marked the named value, validation, and competitive items Not relevant. |

**Source — current `docs/planning/concept.md` (lines 10 and 82) and the absence of any `paynless` reference in `docs/planning/business-case.md`:** The largest fit omission is contextual rather than behavioral: the preserved case never identifies `paynless` as the receiving repository. The revised case should add that owner-supplied scope without inferring an implementation location, architecture, schedule, or cost that the admitted sources do not provide.

{{/section:fit_to_original_user_request}}

{{#section:strengths}}
# Strengths

- **Source — `docs/planning/business-case.md` (lines 11, 33, 39, 48, 65, 103, and 140–148):** The case is unusually careful about evidence boundaries. It labels the owner's account as first-party evidence, treats the workaround as owner-reported, refuses to infer market or financial evidence, and records that owner-record references were not independently read. Those qualifications remain valid even though the named validation research is now Not relevant.
- **Source — `docs/planning/business-case.md` (lines 33–35 and 91–94), with current `docs/planning/concept.md` (lines 17–19 and 47–51):** The problem and proposed behavior are concrete and traceable. The case ties the error signature, activity signal, failed-turn rule, chat submission, and send-once rule to owner requirements rather than presenting a generic auto-retry product.
- **Source — `docs/planning/business-case.md` (lines 33 and 92), with current `docs/planning/concept.md` (line 19):** The recovery strategy has a meaningful owner-reported baseline: a new user message starts a new turn without the unsigned call in the active turn. This supports why `Continue` is the requested action, while not proving that automatic submission is technically available.
- **Source — `docs/planning/business-case.md` (lines 74–82 and 101–102), with current `docs/planning/concept.md` (lines 56–60 and 75):** The case exposes the real technical obstacles instead of hiding them behind the preferred hook/extension design. In particular, it identifies the absent terminal event, uncertain `agentStop` behavior, correct-session problem, and unvalidated quiet period.
- **Source — `docs/planning/business-case.md` (lines 59–65 and 111–113), read with current `docs/planning/concept.md` (lines 38–40):** The value proposition is appropriately narrow at its core: reduce manual recovery while avoiding sends into running or recovered turns and avoiding duplicate sends for one failure. That core survives the current-source corrections.
- **Source — `docs/planning/business-case.md` (lines 76 and 120), with current `docs/planning/concept.md` (lines 6 and 56):** The SWOT correctly recognizes dependence on externally injected unsigned calls and does not claim the capability can eliminate their cause. This prevents an inflated reliability promise.
- **Source — `docs/planning/business-case.md` (lines 157–167):** The open-item register makes the preserved document auditable. Its IDs allow the current owner answers to resolve or supersede individual items precisely rather than requiring a blanket dismissal of the case.

{{/section:strengths}}

{{#section:weaknesses}}
# Weaknesses

- **Source — `docs/planning/business-case.md` (lines 18–26, 39, 52, 65, 103, 113, 122, and 129–132), superseded by current `docs/planning/concept.md` (lines 10 and 82–86):** The case devotes substantial decision weight to product scope, market sizing, financial justification, representative-user validation, and competitive differentiation. For the now-explicit `paynless` capability, those threads obscure the actual decision: whether bounded-per-failure automatic recovery can be implemented safely. They should be removed as gates, not re-answered with invented evidence.
- **Source — `docs/planning/business-case.md` (lines 9, 37, 50, 59–61, 75, 80, 93–104, 111, 129, and 161), superseded by current `docs/planning/concept.md` (lines 40, 51, and 84):** The cap assumption propagates through the executive summary, validation, comparison criteria, value proposition, risk table, SWOT, next steps, and open register. This repetition turns one superseded premise into a document-wide inconsistency with current policy.
- **Source — `docs/planning/business-case.md` (lines 22–26 and 159–164), with current `docs/planning/concept.md` (lines 10 and 82–86):** The open register is no longer a reliable to-do list. Six of its seven entries are answered, Not relevant, or conditional on a broader-product scope that the current record does not establish; only RO-TECH-01 remains an active declared research outcome for the current capability.
- **Source — the absence of `paynless` in `docs/planning/business-case.md`, and current `docs/planning/concept.md` (lines 10 and 82):** The case frames a standalone local utility rather than expressly situating the value in the receiving repository. The current record supplies the repository identity but no further design detail, so the revision can correct the framing without fabricating integration claims.
- **Source — `docs/planning/business-case.md` (lines 74–82 and 101–102), with current `docs/planning/concept.md` (lines 49–50 and 56–60):** The central value is still easier to state than to realize. No admitted source demonstrates that the extension can confirm the right failed session, submit to that existing chat while retaining its session, or choose a reliable quiet period. The about-17-second observation is not enough to close those gaps.
- **Source — `docs/planning/business-case.md` (lines 113 and 122), with current `docs/planning/concept.md` (lines 82–86):** The broader-market opportunity and the threats from unassessed competitors or absent broader-demand evidence are no longer meaningful weaknesses of this capability's business case. Retaining them as threats would contradict the owner's dispositions and distort prioritization.
- **Source — `docs/planning/business-case.md` (lines 142 and 148), compared with current `docs/planning/concept.md` (lines 89–97):** Many citations depend on line numbers from the earlier owner record. Content insertions have shifted those lines, so the preserved citations are historical rather than stable pointers to the current file. Section names and requirement/question IDs provide the reliable cross-reference mechanism for revision.

{{/section:weaknesses}}

{{#section:opportunities}}
# Opportunities

- **Source — current `docs/planning/concept.md`, UC-01, US-01, and “Outcomes Sought” (lines 24–26, 33, and 38–40):** The direct opportunity is to remove the owner's manual recovery step after the specified failure so the orchestrator can continue toward its own halt conditions. No quantified time saving or broader-user benefit is claimed.
- **Source — current `docs/planning/concept.md`, REQ-SEND-LIMITS and the answer to OQ-OWNER-03 (lines 51 and 84):** Explicitly adopting the no-cap policy clarifies the intended operating model: automatic recovery steps the agent past the harness bug, while the agent—not an extension-imposed consecutive-send count—retains stopping authority. The opportunity is clearer alignment, not permission to duplicate a send for the same failure.
- **Source — current `docs/planning/concept.md`, P-HOOK-EXTENSION, P-LOCAL-EXTENSION, and “Research Areas” (lines 67–68 and 75):** If the declared research succeeds, the hook/extension separation and workspace-local unpublished packaging could satisfy the owner's preferred form without a marketplace publication claim. The opportunity remains conditional on existing-chat action, session continuity, and packaging feasibility.
- **Source — current `docs/planning/concept.md`, REQ-ERROR-SIGNAL through REQ-CHAT-SUBMISSION and “Constraints” (lines 47–50 and 56–60):** The requirements provide concrete scenarios against which RO-TECH-01 can produce evidence: reject unrelated errors, suppress sends during recovered or active turns, wait longer than the retry window, send once for one failure, and target the correct existing chat. These are recommended verification targets derived from the requirements, not results already obtained.
- **Source — `docs/planning/business-case.md` (lines 129–132 and 157–167), superseded in part by current `docs/planning/concept.md` (lines 82–86):** Retiring answered and Not relevant follow-ups gives the revised case an opportunity to concentrate on the single active technical research outcome instead of spending effort on commercial evidence the owner has declared irrelevant.
- **Source — `docs/planning/business-case.md`, RO-MARKET-01 (line 163), and current `docs/planning/concept.md` (lines 10, 15, and 82):** No broader-market opportunity is asserted. The old market-sizing item was conditional on broader product scope; the current record identifies a `paynless` capability and the owner as user. A future expansion would require a new owner scope decision rather than an assumption in this critique.

{{/section:opportunities}}

{{#section:threats}}
# Threats

- **Source — current `docs/planning/concept.md`, REQ-ACTIVITY-SIGNAL, REQ-FAILED-TURN, and “Constraints” (lines 48–49 and 57–60):** A premature `Continue` could enter a turn that is still retrying or has recovered. The absence of a terminal `errorOccurred` event and the unconfirmed failure behavior of `agentStop` make this a central threat, not a solved detail.
- **Source — current `docs/planning/concept.md`, REQ-CHAT-SUBMISSION and “Research Areas” (lines 50 and 75):** Submitting to the wrong chat or losing the intended session would fail the request even if failure detection were accurate. The example VS Code command is not evidence that correct-session targeting and continuity are available.
- **Source — current `docs/planning/concept.md`, “Outcomes Sought” and REQ-SEND-LIMITS (lines 40 and 51):** Duplicate submission for one failure remains prohibited. The no-cap decision must not be misread as permission to send repeatedly for the same failure or to ignore recovered activity.
- **Source — current `docs/planning/concept.md`, REQ-FAILED-TURN and “Constraints” (lines 49 and 60), and `docs/planning/business-case.md` (lines 74 and 82):** An unjustified quiet-period value could either send too early or delay recovery unnecessarily. The observed about-17-second total retry time is only an investigation input; no admitted source supplies a validated final value.
- **Source — current `docs/planning/concept.md`, “Concept” and “Constraints” (lines 6 and 56):** The capability operates around a host-injected cause it cannot prevent. Even a correct recovery actor would not remove the unsigned call or prove that all Copilot/Gemini failures are addressed; scope must remain tied to the specified rejection.
- **Source — current `docs/planning/concept.md`, P-LOCAL-EXTENSION and “Research Areas” (lines 68 and 75):** Workspace-local unpublished installation and any proposed-API requirement remain unresolved. Packaging is therefore a feasibility threat, not merely a distribution detail.
- **Source — `docs/planning/business-case.md` (lines 75, 80, 122, and 129–132), with current `docs/planning/concept.md` (lines 82–86):** Carrying the preserved next steps forward unchanged would create a process threat: downstream documents could reintroduce a cap or spend effort on owner-rejected research. Current owner answers must supersede those rows without editing the preserved case.
- **Source — current `docs/planning/concept.md` (lines 85–86):** Unassessed competitors and absent representative-user validation are **not** retained as threats to this capability. The owner explicitly marked those research items Not relevant; this critique does not recreate them under another label.

{{/section:threats}}

{{#section:problems}}
# Problems

| Source | Problem | Required response |
| --- | --- | --- |
| `business-case.md` (lines 9, 75, 80, and 161); current `concept.md` (lines 40, 51, and 84) | The case requires a consecutive-send cap and asks for its value, reset, and post-cap behavior, contrary to current owner policy. | Replace the policy in the revised case with once per failure and no consecutive-send cap; retire OQ-OWNER-03 rather than answering it with a number. |
| `business-case.md` (lines 24, 39, 52, and 129–132); current `concept.md` (lines 83, 85, and 86) | The next steps route financial/value, occurrence-validation, and competitive work that the owner has declared Not relevant. | Mark OQ-OWNER-02, RO-VALIDATION-01, and RO-COMPETITIVE-01 Not relevant and do not route them again. |
| `business-case.md` (lines 22 and 159); current `concept.md` (lines 10 and 82) | Product scope remains framed as an unanswered owner-versus-broader-market decision. | Record the answer as a capability addition to `paynless`; do not infer a marketplace product or reopen OQ-OWNER-01. |
| `business-case.md`, RO-MARKET-01 (line 163); current `concept.md` (lines 10, 15, and 82) | The register can be read as leaving market sizing active even though its broader-product precondition is not established for the current capability. | Do not carry RO-MARKET-01 as an active gate. Preserve it only as historical conditional text; a future broader scope would need a new owner decision. |
| `business-case.md` (lines 74–82); current `concept.md` (lines 49–50 and 56–60) | The proposed actor has no admitted proof of correct failed-turn detection, session selection, existing-chat submission, or packaging. | Keep feasibility conditional and route the declared technical questions through RO-TECH-01 at `technical_approach`; do not silently supply a method. |
| `business-case.md` (lines 74 and 82); current `concept.md` (lines 49 and 60) | The quiet-period requirement is stated, but only an observed retry duration is available. | Retain a final quiet-period value and its validation as part of RO-TECH-01; do not turn about 17 seconds into a threshold by rounding or assumption. |
| `business-case.md` (lines 142–148); current `concept.md` (lines 78–97) | The preserved source references point to earlier line positions and omit the now-decisive answers section. | In downstream writing, cite the current answers by ID and section, while treating the old line citations as historical context. |

{{/section:problems}}

{{#section:obstacles}}
# Obstacles

1. **Source — current `docs/planning/concept.md`, “Constraints” (lines 57–58):** The observable error event fires once per retry, has no terminal form, and cannot act; `agentStop` is not shown to fire on the failed turn. The obstacle is therefore both detection and custody of the recovery action: the hook can record the signal, but another actor must decide and submit after the burst.
2. **Source — current `docs/planning/concept.md`, REQ-ACTIVITY-SIGNAL and REQ-FAILED-TURN (lines 48–49):** Absence of activity must be interpreted across retries, recovery, and true failure. A timestamp file and quiet period are required signals, but the admitted sources do not prove that those signals cover every transition needed to avoid a premature send.
3. **Source — current `docs/planning/concept.md`, REQ-CHAT-SUBMISSION and “Research Areas” (lines 50 and 75):** The recovery actor must map or confirm the failed session and submit to that existing agent chat while retaining its session. The stated command is only an example (“such as”), so command availability, arguments, targeting, and continuity cannot be assumed.
4. **Source — current `docs/planning/concept.md`, P-LOCAL-EXTENSION and “Research Areas” (lines 68 and 75):** The preferred workspace-local unpublished actor still needs packaging and proposed-API investigation. No admitted source establishes install-from-folder operation for this use or the required API surface.
5. **Source — current `docs/planning/concept.md`, “Research Areas” (line 75), and the run's admitted read set:** RO-TECH-01 remains an outcome without a known method, and no concluded research area was available to this critique. Consequently, the business-case review can identify feasibility gates but cannot clear them.
6. **Source — current `docs/planning/concept.md`, “Answers to Document Questions” (lines 83, 85, and 86):** Financial return, representative-user validation, and competitor coverage are not obstacles to the current capability. Treating them as prerequisites would itself conflict with the owner's answers.

{{/section:obstacles}}

{{#section:errors}}
# Errors

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (line 7), `docs/planning/business-case.md`, and the later answers in current `docs/planning/concept.md` (lines 82–86):** The original is preserved as-is, and the current record postdates its open register. The following are therefore errors **if the preserved statements are treated as current guidance**; they are not accusations that the original author invented the earlier requirements.

- **Source — `docs/planning/business-case.md` (lines 9, 37, 50, 75, and 80), contradicted by current `docs/planning/concept.md` (lines 40, 51, and 84):** “Cap consecutive sends” and “bounded consecutive sends” are now substantively wrong. The correct statement is exactly once per failure, with no consecutive-send cap and stopping governed by the continued agent's halt conditions.
- **Source — `docs/planning/business-case.md`, OQ-OWNER-03 (lines 80 and 161), answered by current `docs/planning/concept.md` (line 84):** Asking for a cap value, reset rule, and post-cap behavior is an obsolete open question. “No limit” answers it; creating a cap anyway would violate the owner record.
- **Source — `docs/planning/business-case.md` (lines 129–132), superseded by current `docs/planning/concept.md` (lines 82–86):** Routing OQ-OWNER-01 and OQ-OWNER-02 to the owner and pursuing RO-VALIDATION-01 and RO-COMPETITIVE-01 would repeat answered questions or execute explicitly Not relevant work. Those next steps must not survive into the revised case.
- **Source — `docs/planning/business-case.md` (lines 59–65 and 93), read against current `docs/planning/concept.md` (lines 38–40):** Unqualified phrases such as “bounded sending” and “send-limit safeguards” are now ambiguous. They may describe the valid once-per-failure bound, but must not imply a consecutive-send cap. Precision is required wherever the phrases recur.
- **Source — `docs/planning/business-case.md` (lines 142 and 148), compared with current `docs/planning/concept.md` (lines 78–97):** The reference section's line ranges no longer locate the same current-record content, and its statement that the concept's references occupy lines 85–90 is stale. This is a citation-currency error, not grounds to amend the preserved document.
- **Source — review of `docs/planning/business-case.md` (lines 11, 33, 48, 61–65, 74–82, and 140–148):** No unsupported numerical market claim, named competitor, quantified return, concluded quiet period, or claimed working VS Code integration was found. The necessary corrections concern superseded scope and send policy, not fabricated evidence.

{{/section:errors}}

{{#section:omissions}}
# Omissions

- **Source — the absence of `paynless` in `docs/planning/business-case.md`; current `docs/planning/concept.md` (lines 10 and 82):** The original omits the receiving-repository context because it predates the answer. The revised case must explicitly call this a `paynless` capability addition. No source supports a more specific repository location or architectural claim here.
- **Source — `docs/planning/business-case.md` (lines 75, 80, and 161); current `docs/planning/concept.md` (lines 40, 51, and 84):** The rationale for the current send policy is absent: recovery merely steps the continued agent past the harness bug so it can reach its own halt conditions. That rationale is necessary to explain why no consecutive-send cap is imposed while duplicate-per-failure sends remain prohibited.
- **Source — `docs/planning/business-case.md` (lines 155–167); current `docs/planning/concept.md`, “Answers to Document Questions” (lines 78–87):** The preserved register lacks the answers and Not relevant dispositions now present in the owner record. This critique supplies a reconciliation in “Additional Content” so downstream work need not rediscover or re-ask them.
- **Source — `docs/planning/business-case.md` (lines 74–82); current `docs/planning/concept.md` (lines 47–50 and 75):** There is no admitted evidence matrix demonstrating the proposed behavior against each technical requirement. Specific error matching, recovered-turn suppression, quiet-period confirmation, correct-chat submission, and once-per-failure behavior remain outcomes to establish under RO-TECH-01, not omitted facts this critique can fill.
- **Source — `docs/planning/business-case.md` (lines 74 and 82); current `docs/planning/concept.md` (lines 49 and 60):** A concluded quiet-period value and validation evidence are absent. This is a genuine open technical outcome; the observed about-17-second total retry time must remain an observation.
- **Source — `docs/planning/business-case.md` (lines 63 and 78); current `docs/planning/concept.md` (lines 10, 68, and 75):** Local-actor packaging is identified but not resolved, now including its context as part of a `paynless` capability. The declared research already includes packaging the local actor, so this omission remains within RO-TECH-01 rather than becoming an assumed folder, manifest, API, or installation procedure.
- **Source — current `docs/planning/concept.md` (lines 83, 85, and 86):** Missing financial projections, representative-user studies, and competitor inventories are **not** omissions to remediate. The owner marked the corresponding items Not relevant; this critique does not substitute surrogate market questions.

{{/section:omissions}}

{{#section:discrepancies}}
# Discrepancies

| Preserved business-case statement | Current owner statement | Disposition |
| --- | --- | --- |
| Product scope is open under OQ-OWNER-01 (`business-case.md`, lines 22 and 159). | This is a “capability addition to paynless repo (this repo)” (`concept.md`, lines 10 and 82). | **Resolved by owner.** Use the capability framing; do not ask OQ-OWNER-01 again. |
| OQ-OWNER-02 asks for value and financial constraints (`business-case.md`, lines 24 and 160). | “Not relevant” (`concept.md`, line 83). | **Closed as Not relevant.** Do not replace it with an assumed ROI threshold or budget. |
| Consecutive sends must be capped, with cap lifecycle open under OQ-OWNER-03 (`business-case.md`, lines 75, 80, and 161). | Send once per failure without a cap; the continued agent's halt conditions govern stopping (`concept.md`, lines 40, 51, and 84). | **Superseded by owner.** Remove the cap and its associated question from current guidance. |
| RO-VALIDATION-01 seeks occurrence, burden, and potentially representative-user evidence (`business-case.md`, lines 39 and 162). | “Not relevant” (`concept.md`, line 85). | **Closed as Not relevant.** Retain the owner's account as the evidence boundary without launching the rejected research. |
| RO-COMPETITIVE-01 seeks current alternatives and comparison (`business-case.md`, lines 52 and 164). | “Not relevant” (`concept.md`, line 86). | **Closed as Not relevant.** Keep manual `Continue` as the stated baseline only. |
| RO-MARKET-01 is conditional on a broader product (`business-case.md`, line 163). | Current scope is a `paynless` capability and the stated user is the session owner (`concept.md`, lines 10, 15, and 82). | **No active broader-product trigger.** Do not carry market sizing as an unconditional gate or claim the owner separately marked it Not relevant. |
| Source citations point to earlier concept line ranges (`business-case.md`, lines 142–148). | The answers now occupy lines 78–87 and references lines 89–97 (`concept.md`). | **Historical citation drift.** Use stable IDs and current section names downstream; preserve the original file. |

**Source — `docs/planning/business-case.md` (lines 74–82) and current `docs/planning/concept.md` (lines 49–50 and 56–60):** The unresolved technical method is not a discrepancy between the two documents. Both treat failed-turn confirmation, correct-chat action, session handling, packaging, and quiet-period validation as unresolved. RO-TECH-01 therefore remains open rather than being superseded by the newer answers.

**Source — `docs/planning/business-case.md` (lines 5 and 76) and current `docs/planning/concept.md` (lines 6 and 56):** There is also no discrepancy over prevention: both state that the Copilot host injects the unsigned calls and the agent cannot prevent them. A revised case must not turn automatic recovery into a prevention claim.

{{/section:discrepancies}}

{{#section:areas_for_improvement}}
# Areas for Improvement

1. **Source — current `docs/planning/concept.md` (lines 10 and 82), against the product-scope framing in `docs/planning/business-case.md` (lines 18–26):** Reframe the revised executive summary and value proposition around a capability added to `paynless` for the owner's orchestrator sessions. Do not imply that repository integration details are already designed.
2. **Source — current `docs/planning/concept.md` (lines 40, 51, and 84):** Normalize all sending language to three distinct rules: send only for a confirmed qualifying failure, send once per failure, and impose no consecutive-send cap. Attribute stopping to the continued agent's own halt conditions. Avoid the ambiguous word “bounded” unless the bound is explicitly once per failure.
3. **Source — current `docs/planning/concept.md` (lines 82–86) and `docs/planning/business-case.md` (lines 157–167):** Replace the old to-do register in the revised case with explicit dispositions: answered, Not relevant, inactive conditional, or still open. Never route the answered or Not relevant items back to the owner or research queue.
4. **Source — current `docs/planning/concept.md` (lines 83, 85, and 86), applied to `docs/planning/business-case.md` (lines 15–67):** Compress market, validation, and competitive sections to the supported scope statement and manual baseline. The improvement is not to manufacture missing commercial evidence but to stop presenting that evidence as necessary.
5. **Source — current `docs/planning/concept.md` (lines 47–50 and 56–60):** Make technical feasibility reviewable by mapping RO-TECH-01 evidence to each requirement: exact error selection, activity-based recovery discrimination, post-burst quiet confirmation, existing-chat submission with continuity, and once-per-failure behavior. Include local packaging and proposed-API findings from lines 68 and 75.
6. **Source — current `docs/planning/concept.md` (lines 49 and 60):** Report the quiet-period investigation as a hypothesis to validate against the retry window. Do not improve the document by selecting a convenient number; that would silently answer an open research outcome.
7. **Source — `docs/planning/business-case.md` (lines 33, 46–50, and 140–148), with current `docs/planning/concept.md` (lines 19 and 78–97):** Preserve the original's careful distinction between owner report and independently demonstrated capability, retain manual `Continue` as the baseline, and use requirement/question IDs plus current section names to avoid line-number drift.
8. **Source — current `docs/planning/concept.md` (lines 6 and 56):** Keep prevention outside the value proposition. Improvement should mean more reliable recovery from the specified rejection, not an unsupported promise to stop host injection or handle unrelated model failures.

{{/section:areas_for_improvement}}

{{#section:feasibility}}
# Feasibility

| Source | Dimension | Assessment |
| --- | --- | --- |
| Current `concept.md` (lines 19, 26, and 33); `business-case.md` (lines 33 and 92) | Recovery strategy | **Owner-supported in manual form.** Typing `Continue` is reported to start a new turn without the unsigned call. This supports the chosen recovery action but does not demonstrate that VS Code can automate it in the required chat. |
| Current `concept.md` (lines 47–49 and 57–58) | Failure detection | **Partially specified, not proven.** The error signal and activity signals are concrete requirements, but retries lack a terminal event and failed-turn behavior of `agentStop` is unconfirmed. Correct discrimination remains an RO-TECH-01 outcome. |
| Current `concept.md` (lines 49 and 60) | Timing | **Unvalidated.** A quiet period longer than the retry window is required; about 17 seconds is an observed total, not a safe universal or final threshold. No numeric threshold is feasible to endorse from the admitted evidence. |
| Current `concept.md` (lines 50 and 75) | Chat action and session continuity | **Unresolved.** The example `workbench.action.chat.open` command with a `Continue` query is not proof of submission to the correct existing chat or preservation of its session. This is a gating technical unknown. |
| Current `concept.md` (lines 68 and 75) | Local actor packaging | **Unresolved.** Workspace-local unpublished installation and proposed-API needs remain investigation items. The preferred form cannot yet be treated as deployable. |
| Current `concept.md` (lines 40, 51, and 84) | Send policy | **Clear as owner policy.** Once per failure with no consecutive-send cap is now decidable and should be reflected in design. It does not resolve detection, targeting, or timing feasibility. |
| Current `concept.md` (lines 10 and 82–86) | Business and scope feasibility | **Not gated by commercial evidence.** The work is a `paynless` capability; financial justification, representative-user validation, and competitive research are not prerequisites under the current answers. |
| `business-case.md` (lines 74–82); current `concept.md` (lines 56–60 and 75) | Overall technical feasibility | **Conditional and unproven.** The admitted sources justify targeted research, not a claim that the extension can already be built and operated as specified. |

**Source — current `docs/planning/concept.md`, “Research Areas” (line 75), and the absence of concluded research in this run's admitted sources:** A responsible feasibility verdict is therefore “promising owner-reported recovery target, unresolved automation mechanism.” The business case is feasible to revise now because the owner has clarified scope and send policy; the capability itself should not be declared technically feasible until RO-TECH-01 supplies the named outcomes.

**Source — the admitted source set, which contains no team, schedule, implementation-cost, or measured reliability evidence:** This critique supplies no estimate for those dimensions. Their absence must not be filled with guesses, and the owner's Not relevant answer to OQ-OWNER-02 must not be expanded into a fabricated financial case.

{{/section:feasibility}}

{{#section:recommendations}}
# Recommendations

1. **Source — `docs/agents/standards/planning/planning-documents/authoring.md` (lines 7–9) and the current-source discrepancies identified above:** Preserve `business-case.md` and this critique as-is. Have `business-case-revised.md` answer the critique by carrying forward the current owner record rather than editing history.
2. **Source — current `docs/planning/concept.md` (lines 10 and 82):** State at the start of the revised value proposition that this is a capability addition to `paynless`, serving the owner's Copilot/Gemini orchestrator recovery need. Make no unsupported claims about repository placement, adoption, distribution, or architecture.
3. **Source — current `docs/planning/concept.md` (lines 40, 51, and 84):** Replace every cap-dependent requirement, risk mitigation, SWOT item, and next step with: “Send once per confirmed failure, without a consecutive-send cap; the continued agent's own halt conditions govern stopping.” Keep premature-send and duplicate-per-failure prevention as separate controls.
4. **Source — current `docs/planning/concept.md` (lines 82–86) and the reconciliation below:** Retire OQ-OWNER-01, OQ-OWNER-02, OQ-OWNER-03, RO-VALIDATION-01, and RO-COMPETITIVE-01 from active follow-up. Do not activate RO-MARKET-01 without a future broader-product decision. Do not create replacement market, financial, or competitor questions.
5. **Source — current `docs/planning/concept.md`, “Research Areas” (line 75), and `docs/planning/business-case.md`, RO-TECH-01 (line 165):** Keep RO-TECH-01 as the active research outcome at `technical_approach`. Require it to address failed-turn confirmation, failure-versus-recovery discrimination, failed-session mapping or confirmation, existing-chat `Continue` submission with session continuity, local-actor packaging, and proposed-API need.
6. **Source — current `docs/planning/concept.md`, requirements and constraints (lines 47–51 and 56–60):** Ask the technical work for requirement-linked evidence rather than a design preference alone: qualifying-error selection, no send on recovered/active turns, post-burst quiet confirmation, correct existing chat, one send for one failure, and no imposed consecutive-send cap. These are acceptance targets derived from owner requirements, not completed test results.
7. **Source — current `docs/planning/concept.md` (lines 49 and 60):** Leave the final quiet period open until validated against behavior longer than the retry window. Cite about 17 seconds only as the recorded observation; do not round it, add an arbitrary margin, or present it as a configured default.
8. **Source — `docs/planning/business-case.md` (lines 33, 46–50, and 140–148), with current `docs/planning/concept.md` (lines 19 and 78–97):** Retain manual `Continue` as the owner-reported baseline and retain explicit evidence qualifiers. In later documents, cite stable requirement/question IDs and current sections rather than relying on the preserved document's stale line positions.
9. **Source — current `docs/planning/concept.md` (lines 6 and 56):** Constrain claims to recovery from the specified unsigned-`read_agent` rejection. Do not broaden the recommendation into preventing host injection, repairing Gemini generally, or handling unrelated Copilot failures.

{{/section:recommendations}}

{{#section:notes}}
# Notes

- **Source — the dispatched selection and `docs/agents/standards/planning/planning-documents/authoring.md` (line 7):** This is the initial critique for single author/reviewer `default`, reviewing proposal author `default`; it is not amend mode and has no held findings. The original business case remains preserved.
- **Source — `docs/planning/business-case.md` (lines 140–148) and the admitted read set for this critique:** The business case used the owner record as its sole substantive product source and did not independently use the background or external references. This critique likewise makes no new external factual claims.
- **Source — current `docs/planning/concept.md` (lines 10 and 78–87):** References to “current” scope or policy in this critique mean the owner record containing the `paynless` clarification and answers table. References to the “preserved” case mean `business-case.md` as written before those clarifications.
- **Source — the run selection and current `docs/planning/concept.md`, “Research Areas” (line 75):** No concluded research area gated this document or its Reads. Accordingly, RO-TECH-01 is reported as open and no technical conclusion is attributed to research that was not read.
- **Source — current `docs/planning/concept.md` (lines 83, 85, and 86):** “Not relevant” is recorded exactly as an owner disposition. It does not mean that a market study was performed, that competitors do not exist, or that the owner's problem was independently validated; it means those work items should not be requested for this capability.
- **Source — `docs/agents/standards/planning/planning-documents/authoring.md` (lines 5 and 7):** Unsupported specifics remain open rather than being silently inferred. Conversely, answered and superseded items are identified explicitly so the preserved open register is not treated as a request to repeat owner decisions.

{{/section:notes}}

{{#section:_extra_content}}
# Additional Content

## Disposition of the Preserved Open Register

**Source — `docs/planning/business-case.md`, “Open Question and Research Outcome Register” (lines 155–167), reconciled to current `docs/planning/concept.md` (lines 10, 15, 38–40, 49–51, 60, 68, 75, and 82–86):**

| ID | Current status | Source-based downstream handling |
| --- | --- | --- |
| OQ-OWNER-01 | **Answered.** The work is a capability addition to `paynless` (`concept.md`, lines 10 and 82). | Do not ask again. Use the capability framing and do not infer a broader distribution objective. |
| OQ-OWNER-02 | **Not relevant** (`concept.md`, line 83). | Do not request a value threshold, budget, pricing, revenue, ROI, or substitute financial case. |
| OQ-OWNER-03 | **Answered: no consecutive-send cap** (`concept.md`, lines 40, 51, and 84). | Do not ask for a cap value, reset, or post-cap behavior. Preserve once-per-failure and the continued agent's halt authority. |
| RO-VALIDATION-01 | **Not relevant** (`concept.md`, line 85). | Do not commission occurrence, recovery-burden, or representative-user research under this ID. Keep claims limited to the owner's recorded experience. |
| RO-MARKET-01 | **Inactive under its stated condition, not explicitly marked Not relevant.** It was conditional on broader product scope (`business-case.md`, line 163); the current record instead states a `paynless` capability and names the owner as user (`concept.md`, lines 10, 15, and 82). | Do not carry it as an active gate or claim a separate owner Not relevant answer. A future broader-product decision would be new scope, not an unanswered current request. |
| RO-COMPETITIVE-01 | **Not relevant** (`concept.md`, line 86). | Do not commission competitor research or require superiority claims. Manual `Continue` remains the supported baseline. |
| RO-TECH-01 | **Still open.** The current owner record retains the same outcome without a known method (`concept.md`, line 75). | Route only through the declared `copilot-gemini-auto-continue` research outcome at `technical_approach`; do not claim a concluded method in the revised business case. |

## Current Requirement Reconciliation

**Source — current `docs/planning/concept.md`, “Requirements” (lines 43–52), compared with the preserved proposal's treatment:**

| Requirement | Critique finding |
| --- | --- |
| REQ-ERROR-SIGNAL | **Aligned.** `business-case.md` (lines 61 and 91) preserves the `model_call`/`thought_signature` signal and session-and-time recording. Keep the detection narrow. |
| REQ-ACTIVITY-SIGNAL | **Aligned but unproven.** `business-case.md` (lines 61 and 74) includes activity recording and recovery discrimination; current `concept.md` (line 48) still requires it. Evidence remains part of RO-TECH-01. |
| REQ-FAILED-TURN | **Aligned but unresolved.** `business-case.md` (lines 74 and 82) preserves the post-burst quiet rule and refuses to choose a threshold; current `concept.md` (lines 49 and 60) leaves that position unchanged. |
| REQ-CHAT-SUBMISSION | **Aligned as a requirement, not a demonstrated mechanism.** `business-case.md` (lines 61 and 77) does not claim working submission; current `concept.md` (lines 50 and 75) still requires correct existing-chat action and session continuity. |
| REQ-SEND-LIMITS | **Superseded mismatch.** `business-case.md` (lines 75, 80, and 161) requires a cap; current `concept.md` (lines 40, 51, and 84) requires once per failure without a cap and assigns stopping to the continued agent's halt conditions. |

## Genuinely Open Questions and Research Outcomes

**Source — current `docs/planning/concept.md`, “Answers to Document Questions” (lines 82–86):** No owner question from the preserved register remains genuinely open. OQ-OWNER-01 and OQ-OWNER-03 have answers; OQ-OWNER-02 is Not relevant. This critique identifies no new owner decision necessary to revise the business case.

**Source — current `docs/planning/concept.md`, “Research Areas,” REQ-FAILED-TURN, P-LOCAL-EXTENSION, and “Constraints” (lines 49, 60, 68, and 75):** The genuinely open outcome is **RO-TECH-01**, comprising:

- confirmation that the qualifying error burst represents a failed turn rather than a recovered or still-running turn;
- a validated quiet period longer than the retry window, without treating about 17 seconds as a concluded value;
- mapping or confirmation of the failed session;
- submission of `Continue` to the correct existing agent chat while keeping its session;
- once-per-failure behavior under the current no-consecutive-send-cap policy; and
- workspace-local unpublished packaging of the local actor, including any proposed-API requirement.

**Source — current `docs/planning/concept.md` (lines 75 and 82–86):** These are components of the one existing declared technical outcome, not newly invented research areas. RO-VALIDATION-01 and RO-COMPETITIVE-01 are not reopened, RO-MARKET-01 is not activated without broader scope, and no financial or owner-scope question is recreated under a different ID.

{{/section:_extra_content}}
