<!-- Template: background_proposal.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md and owner-records.md ("Proposals"). -->
# What the Background Proposes

**Surveyed commit:** `f415508d`
**Uncommitted files read:** `docs/planning/concept.md`, `docs/planning/background/README.md`, and all 11 files under `docs/planning/background/readings/`

Nothing here is a requirement. Each item is a proposal until the owner answers it.

{{#section:summary}}
## In Short
The owner record (`docs/planning/concept.md`, 2026-12-28) already defines Phase 1's smallest product: `@paynless/harness@0.1.0` and the `paynless` CLI (`STORY-01`–`STORY-04`), giving Rust and TypeScript repository maintainers drift-free standards sync, three scoped standards amendments, `schema_version: 1` overlays, and `paynless check-specs`. The 11 background documents hold 10 earlier (2026-12-23) agent-drafted proposals for broad future harness domain standards and workflows (led by IAM, databases, admin/support, delivery/ops, and harness learning, framed around protecting unskilled owners) plus 1 handoff (`copilot-gemini-auto-continue`) already deferred to `later`. The material disagrees most on whether Phase 1 stays strictly on `@paynless/harness` packaging while holding all 11 topics as later ideas, and whether two owner-attributed workflow decisions (`BG-ADMIN-SUPPORT-16`, `BG-DELIVERY-OPS-20`) amend `owner-records.md` now or later.
{{/section:summary}}

{{#section:main_story}}
## Main Story
| ID | Story | Why | Needs |
| --- | --- | --- | --- |
| `BP-MS-01` | **(Favored)** Keep `docs/planning/concept.md`'s settled Main Story (`STORY-01`): install, upgrade, and CI-verify a pinned SemVer `@paynless/harness` release across independent Rust/TS repositories without drift, internal-file leakage, config overwrites, or runtime coupling, and hold all 11 background topics as later ideas. | `docs/planning/concept.md` is an existing owner record (highest evidence weight) updated 2026-12-28, later than the 2026-12-23 agent-drafted proposals; `STORY-01` can happen without any of the 11 background topics, and `copilot-gemini-auto-continue` is already deferred to `later` (`LATER-AUTOCONTINUE-01`). | `STORY-02` (scoped standards & `schema_version: 1` overlays), `STORY-04` (`paynless check-specs`), `STORY-03` (allowlisted SemVer release packaging), as already recorded in `docs/planning/concept.md`. |
| `BP-MS-02` | Expand `Paynless`'s agent standards and planning interview to close the two owner-named weak points — identity and access management (`BG-IAM-001`–`BG-IAM-004`) and databases/data stewardship (`BG-DATABASES-01`–`BG-DATABASES-04`) — so owners build products with deliberate access control, refusal tests, sound data models, safe migrations, and tested restores. | The owner's quoted words across the 2026-12-23 proposals single out IAM and databases as the "two significant weak points" most users will hit (`BG-IAM-002`, `BG-DATABASES-01`, `BG-EXPERT-INTERVIEW-PROMPTING-08`), and five sibling proposals (`administration-and-support`, `security-and-privacy`, `expert-interview-prompting`, `application-profiles`, `delivery-and-operations`) build on or defer to them. | Existing harness standards and interview flow; IAM access-table and database modeling/migration standards; triggered domain prompts (`expert-interview-prompting`). |
| `BP-MS-03` | Add a harness self-improvement loop (`harness-learning.proposal.md`) so recurring faults across packages, sessions, and CI runs are diagnosed and turned into owner-approved rule changes, sweeps of existing instances, and measured sample-project evals (`BG-HARNESS-LEARNING-02`, `BG-HARNESS-LEARNING-03`). | The only 2026-12-23 proposal with a drafted use case and seven user stories, grounded in the owner's quoted experience with repeated discoveries across packages (`BG-HARNESS-LEARNING-03`, `BG-HARNESS-LEARNING-04`), and framed as evaluating rules added by every other proposal (`BG-HARNESS-LEARNING-33`). | Existing orchestrator and `validate-discovery` flow; a lasting findings log; CI failure intake; sample-project eval suite. |
{{/section:main_story}}

{{#section:conflicts}}
## Conflicts

### PC-SCOPE-CORE: Should Phase 1 core stay strictly on `@paynless/harness` packaging and scoped amendments (`STORY-01`–`STORY-04`), or pull in any 2026-12-23 background proposals?
- **One side:** Keep Phase 1 core strictly on `STORY-01`–`STORY-04` (`ITEM-01`–`ITEM-07`), deferring all 11 background topics to `later` (`docs/planning/concept.md`, Main Story, Use Cases, User Stories, `ITEM-04`, `LATER-AUTOCONTINUE-01`).
- **Other side:** Pull the owner-named weak points — IAM (`BG-IAM-001`, `BG-IAM-002`, `BG-IAM-004`) and databases (`BG-DATABASES-01`, `BG-DATABASES-03`, `BG-DATABASES-04`) — or other 2026-12-23 proposals (`BG-APPLICATION-PROFILES-01`, `BG-HARNESS-LEARNING-02`, `BG-HARNESS-LEARNING-03`) or `copilot-gemini-auto-continue` (`BG-COPILOT-GEMINI-AUTO-CONTINUE-04`) into Phase 1 core.
- **What it changes:** Choosing `concept.md` keeps Phase 1 focused on unblocking downstream `ChainTorrent` and `TorrentChain` adoption with `BP-LATER-01`–`BP-LATER-11` queued as future feature records; pulling any background proposal into Phase 1 widens `STORY-02` and delays `@paynless/harness@0.1.0`. Depends on this: `BP-MS-01`, `BP-MS-02`, `BP-MS-03`, and `BP-LATER-01`–`BP-LATER-11`.
- **Favored:** `docs/planning/concept.md` (`BP-MS-01`), because an existing owner record outranks background documents, `concept.md` is dated 2026-12-28 (later than the 2026-12-23 agent-drafted proposals), and `STORY-01` can happen without any of the 11 background topics.

### PC-AUDIENCE-POSTURE: Is Phase 1 core aimed strictly at experienced Rust/TS multi-repo maintainers, or must it also add novice/unskilled-owner safeguards now?
- **One side:** `Paynless` was built by the owner for their own use and released publicly as FOSS without optimizing for user count; Phase 1 serves maintainers and automated agent runs across independent Rust/TS repositories (`docs/planning/concept.md`, Concept, Users and Problem, `RO-MARKET-01`).
- **Other side:** Multiple 2026-12-23 proposals frame the harness as protecting "unskilled users", "novices", or "first-time owners" building anything from a dentist's website to an enterprise application (`BG-DATABASES-01`, `BG-IAM-002`, `BG-ADMIN-SUPPORT-01`, `BG-DELIVERY-OPS-01`, `BG-EXPERT-INTERVIEW-PROMPTING-01`, `BG-SECURITY-AND-PRIVACY-03`, `BG-APPLICATION-PROFILES-01`, `BG-HARNESS-LEARNING-28`).
- **What it changes:** Keeping `concept.md`'s posture leaves Phase 1 CLI, templates, and standards concise for technical maintainers while allowing novice-focused domain prompts and application profiles to be added later (`BP-LATER-07`, `BP-LATER-08`); adopting novice safeguards in Phase 1 would expand planning templates and interview behavior before `0.1.0`.
- **Favored:** `docs/planning/concept.md`, because it is the owner record and reflects the owner's direct answers (`RO-MARKET-01` and 2026-12-28 intake).

### PC-OWNER-RECORDS-EXCEPTIONS: Should the two owner-attributed workflow decisions in the 2026-12-23 proposals amend Class A `owner-records.md` in Phase 1 (`STORY-02`), or wait for their domain features?
- **One side:** Keep Phase 1 standards amendments strictly to the four files named in `docs/planning/concept.md` (`ITEM-04`: `further-family.md`, `type-parameters.md`, `placement.md`, `boundaries.md`), leaving `owner-records.md` unchanged in `0.1.0`.
- **Other side:** Amend Class A `owner-records.md` now to encode the two owner-attributed decisions recorded in the 2026-12-23 proposals: (1) any core story creating user accounts pulls minimal account-support admin actions into the core as a stated exception (`BG-ADMIN-SUPPORT-16`, `BG-ADMIN-SUPPORT-17`), and (2) a story is accepted when it works behind its feature flag, with rollout tracked separately (`BG-DELIVERY-OPS-20`).
- **What it changes:** Amending `owner-records.md` in Phase 1 puts both rules into `@paynless/harness@0.1.0` immediately (though neither `Paynless` Phase 1 core nor `BG-ADMIN-SUPPORT-25`'s unresolved list of minimal actions is settled yet); deferring keeps `0.1.0` scoped to `ITEM-04` and ships those amendments when `BP-LATER-03` and `BP-LATER-04` are adopted.
- **Favored:** Defer until `BP-LATER-03` and `BP-LATER-04` are adopted, because `docs/planning/concept.md` (`ITEM-04`) is the owner record and `BG-ADMIN-SUPPORT-25` leaves the exact account-support actions unresolved.
{{/section:conflicts}}

{{#section:proposed}}
## The Core

### Concept
Already settled in `docs/planning/concept.md` (`@paynless/harness` + `paynless` CLI). The 11 background readings propose no addition required for `BP-MS-01` (`STORY-01`).

### Users and Problem
Already settled in `docs/planning/concept.md` (independent Rust and TypeScript repository maintainers and automated agent runs). The 11 background readings propose no addition required for `BP-MS-01` (see `PC-AUDIENCE-POSTURE`).

### Use Cases
Already settled in `docs/planning/concept.md` (`UC-02`–`UC-05`, with `UC-01` deferred to `later`). The 11 background readings propose no additional Phase 1 core use case.

### User Stories
Already settled in `docs/planning/concept.md` (`STORY-01`–`STORY-04`, with `US-01` deferred to `later`). Every story in the 11 background readings passes the removal test against `STORY-01` and is listed under Later Ideas.

### Outcomes Sought
Already settled in `docs/planning/concept.md`. The 11 background readings propose no additional Phase 1 core outcome.

### Requirements
Already settled in `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`). The 11 background readings propose no additional Phase 1 core requirement (see `PC-SCOPE-CORE`, `PC-OWNER-RECORDS-EXCEPTIONS`).

### Constraints
| ID | Proposal | Basis | Statements | Depends on |
| --- | --- | --- | --- | --- |
| `BP-CORE-CON-01` | No agent may modify the harness rules it works under; agents only propose rule changes, and the owner accepts, revises, or refuses each change. | `stated` | `BG-HARNESS-LEARNING-07` | none |
| `BP-CORE-CON-02` | Agents prepare and prove a release, and only the owner decides when it goes out. | `stated` | `BG-DELIVERY-OPS-13` | none |

### Preferences and Non-Goals
Already settled in `docs/planning/concept.md` (`NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`). The 11 background readings propose no additional Phase 1 core non-goal.
{{/section:proposed}}

{{#section:methods_and_claims}}
## Methods and Claims
| ID | Method or claim | Bears on | Research question | Statements |
| --- | --- | --- | --- | --- |

None for the favored Phase 1 core (`BP-MS-01`). `docs/planning/concept.md` records that no research area gates Phase 1 core; all domain-specific designs and open research questions in the 11 background readings belong to `BP-LATER-01`–`BP-LATER-11` and wait until an idea is wanted.
{{/section:methods_and_claims}}

{{#section:later_ideas}}
## Later Ideas
| ID | Idea | Builds on | Shut out by | Statements |
| --- | --- | --- | --- | --- |
| `BP-LATER-01` | **Identity and access management (IAM) standards:** planning access table, established identity provider/library, default-deny server-side and record-ownership checks, role lifecycle, multi-tenant isolation, service identities, refusal tests, and secret-free audit trails (owner-named weak point; notes open question on keeping app and DB enforcement in step with one access table). | `STORY-01`, `STORY-02` (Class A standards and templates) | `none` | `BG-IAM-001`–`BG-IAM-004`, `BG-IAM-009`–`BG-IAM-031` |
| `BP-LATER-02` | **Databases and data stewardship standards:** store selection, modeling, zero-downtime versioned migrations, transactions, bounded/indexed queries, backups/restores, real-engine tests, DB roles, RLS, tenant isolation, encryption, masked test data, and opt-in four-part data versioning (owner-named weak point; notes open questions on DB constraints vs. one-source rule and non-relational stores). | `STORY-01`, `STORY-02`; enforces `BP-LATER-01` | `none` | `BG-DATABASES-01`–`BG-DATABASES-04`, `BG-DATABASES-10`–`BG-DATABASES-44` |
| `BP-LATER-03` | **Administration and support tools:** per-story failure-recovery interview question, admin/support stories, health dashboard, runtime admin settings, per-user support view, strict admin safety/audit rules, and owner-decided `owner-records.md` exception pulling minimal account-support actions into core (conflicts with strict removal test unless added as an exception; see `PC-OWNER-RECORDS-EXCEPTIONS`). | `STORY-01`, `STORY-02`; complements `BP-LATER-01`, `BP-LATER-02`, `BP-LATER-04`, `BP-LATER-07` | `none` | `BG-ADMIN-SUPPORT-01`–`BG-ADMIN-SUPPORT-03`, `BG-ADMIN-SUPPORT-08`–`BG-ADMIN-SUPPORT-28` |
| `BP-LATER-04` | **Delivery, CI-on-push, operations, and feature-flagged gradual rollouts:** delivery/operations standards, CI checks on push using allowlist commands, health signals/alerts/runbooks/blameless reviews, and release/off-switch/experiment flags with behind-flag story acceptance (internal tensions: CLI weight vs. universal health signals in `BG-DELIVERY-OPS-02`/`12`, and safe-default fallback vs. no-defaults rule in `BG-DELIVERY-OPS-18`/`29`; see `PC-OWNER-RECORDS-EXCEPTIONS`). | `STORY-01`, `STORY-02`, `STORY-03`; complements `BP-LATER-02`, `BP-LATER-05`, `BP-LATER-09` | `none` (reusable `.github/workflows/**` would be added as Class B `seed-once` when adopted) | `BG-DELIVERY-OPS-01`–`BG-DELIVERY-OPS-02`, `BG-DELIVERY-OPS-08`–`BG-DELIVERY-OPS-12`, `BG-DELIVERY-OPS-14`–`BG-DELIVERY-OPS-30` |
| `BP-LATER-05` | **Security and privacy standards:** per-story trust-boundary threat models, public-product abuse protections, personal-data privacy lifecycle, secure-by-default surfaces, weakness reporting, and breach notification plans (split from IAM at owner's request). | `STORY-01`, `STORY-02`; complements `BP-LATER-01`, `BP-LATER-02`, `BP-LATER-04` | `none` | `BG-SECURITY-AND-PRIVACY-01`–`BG-SECURITY-AND-PRIVACY-05`, `BG-SECURITY-AND-PRIVACY-10`–`BG-SECURITY-AND-PRIVACY-19` |
| `BP-LATER-06` | **Human-centered design (HCD) and accessibility standards:** Usability and Accessibility NFR template sections, per-story UI flows and states, WCAG-based automated/manual checks, interface writing, single-owner shared design values/components, and unassisted acceptance usability checks (loaded only for products with a UI). | `STORY-01`, `STORY-02`; complements `BP-LATER-07`, `BP-LATER-09` | `none` | `BG-HUMAN-CENTERED-DESIGN-001`–`BG-HUMAN-CENTERED-DESIGN-002`, `BG-HUMAN-CENTERED-DESIGN-007`–`BG-HUMAN-CENTERED-DESIGN-016` |
| `BP-LATER-07` | **Expert interview prompting:** domain-knowledge prompt lists triggered by core-story facts as a third source of interview proposals, phrased as plain-language consequence and offer and ranked by cost of omission, starting with IAM and databases. | `STORY-01`, `STORY-02`; aggregates prompt lists from `BP-LATER-01`–`BP-LATER-06`, `BP-LATER-09` | `none` | `BG-EXPERT-INTERVIEW-PROMPTING-01`–`BG-EXPERT-INTERVIEW-PROMPTING-02`, `BG-EXPERT-INTERVIEW-PROMPTING-07`–`BG-EXPERT-INTERVIEW-PROMPTING-17` |
| `BP-LATER-08` | **Application profiles and enterprise domain roadmap:** tiered product profiles (small website to multi-tenant enterprise app) with three domain depths, an immutable safe floor, additive domain growth without exposing profile names, plus six unproposed enterprise domains (common building blocks, unified notifications, multi-tenancy, business customers, reach, obligations). | `STORY-01`, `STORY-02`; composes `BP-LATER-01`–`BP-LATER-07`, `BP-LATER-09`, `BP-LATER-10` | `none` | `BG-APPLICATION-PROFILES-01`–`BG-APPLICATION-PROFILES-03`, `BG-APPLICATION-PROFILES-08`–`BG-APPLICATION-PROFILES-39` |
| `BP-LATER-09` | **Product discovery and learning from use:** riskiest-assumption pre-build tests, per-story intended outcomes, an `observe` role comparing usage/report evidence against success metrics, a learning log, interview project kinds, privacy-first aggregation, and structured A/B experiments. | `STORY-01`, `STORY-02`; relies on `BP-LATER-04` for signals and experiment flags | `none` | `BG-PRODUCT-DISCOVERY-AND-LEARNING-01`–`BG-PRODUCT-DISCOVERY-AND-LEARNING-02`, `BG-PRODUCT-DISCOVERY-AND-LEARNING-08`–`BG-PRODUCT-DISCOVERY-AND-LEARNING-26` |
| `BP-LATER-10` | **Harness learning (retrospective and evals):** a retrospective role and lasting findings log detecting repeated faults across packages, sessions, and CI runs, diagnosing root causes, proposing owner-approved rule changes/removals and sweeps of existing instances, anonymized cross-project feedback, and measured sample-project evals. | `STORY-01` (`paynless update` delivers accepted rules to consumers, answering half of `BG-HARNESS-LEARNING-29`), `STORY-02` | `none` | `BG-HARNESS-LEARNING-01`–`BG-HARNESS-LEARNING-06`, `BG-HARNESS-LEARNING-08`–`BG-HARNESS-LEARNING-12`, `BG-HARNESS-LEARNING-19`–`BG-HARNESS-LEARNING-33` |
| `BP-LATER-11` | **Copilot-Gemini auto-continue after unsigned `read_agent` rejection** *(already deferred to `later` in `docs/planning/concept.md` as `US-01` / `LATER-AUTOCONTINUE-01`)*: Copilot SDK hooks plus a local VS Code extension to recover failed Gemini turns (notes conflict between `BG-COPILOT-GEMINI-AUTO-CONTINUE-16` capping consecutive sends and `concept.md` `REQ-SEND-LIMITS`/`OQ-OWNER-03` specifying no limit, plus `BG-COPILOT-GEMINI-AUTO-CONTINUE-04` vs. `REQ-CHAT-SUBMISSION` on whether manual `Continue` injection is required). | Existing VS Code Copilot orchestrator workflow (independent of `@paynless/harness` Phase 1 core) | `none` | `BG-COPILOT-GEMINI-AUTO-CONTINUE-01`–`BG-COPILOT-GEMINI-AUTO-CONTINUE-22` |
{{/section:later_ideas}}

{{#section:dead_branches}}
## Dead Branches
| Idea | Why it is dead | Statements |
| --- | --- | --- |

None. No idea in the 11 background documents was replaced by a later version of the same document or dropped by the document that raised it (`copilot-gemini-auto-continue` is deferred to `later` in `docs/planning/concept.md`, not dropped).
{{/section:dead_branches}}

{{#section:set_aside}}
## Set Aside
| Statements | Why |
| --- | --- |
| `BG-ADMIN-SUPPORT-04`–`BG-ADMIN-SUPPORT-07`, `BG-APPLICATION-PROFILES-04`–`BG-APPLICATION-PROFILES-07`, `BG-DATABASES-05`–`BG-DATABASES-09`, `BG-DELIVERY-OPS-03`–`BG-DELIVERY-OPS-07`, `BG-EXPERT-INTERVIEW-PROMPTING-03`–`BG-EXPERT-INTERVIEW-PROMPTING-06` | Descriptive `Existing knowns` baseline claims (2026-12-23) motivating the proposals rather than proposing new product behavior; superseded where `docs/planning/concept.md` and current repo files establish the baseline. |
| `BG-HARNESS-LEARNING-13`–`BG-HARNESS-LEARNING-18`, `BG-HUMAN-CENTERED-DESIGN-003`–`BG-HUMAN-CENTERED-DESIGN-006`, `BG-IAM-005`–`BG-IAM-008`, `BG-PRODUCT-DISCOVERY-AND-LEARNING-03`–`BG-PRODUCT-DISCOVERY-AND-LEARNING-07`, `BG-SECURITY-AND-PRIVACY-06`–`BG-SECURITY-AND-PRIVACY-09` | Descriptive `Existing knowns` baseline claims (2026-12-23) motivating the proposals rather than proposing new product behavior; superseded where `docs/planning/concept.md` and current repo files establish the baseline. |
{{/section:set_aside}}

{{#section:missing}}
## Missing
No section of `docs/planning/concept.md` is unfilled: `Concept`, `Users and Problem`, `Main Story`, `Use Cases`, `User Stories`, `Outcomes Sought`, `Requirements`, `Constraints`, and `Preferences, Concessions and Non-Goals` are all populated in the existing owner record.

The only interview confirmations needed from this proposal are:
1. Whether the owner confirms `BP-MS-01` (keeping Phase 1 core on `STORY-01`–`STORY-04` and holding `BP-LATER-01`–`BP-LATER-11` as later ideas) and resolves `PC-SCOPE-CORE`, `PC-AUDIENCE-POSTURE`, and `PC-OWNER-RECORDS-EXCEPTIONS`.
2. Whether the owner accepts `BP-CORE-CON-01` and `BP-CORE-CON-02` as product-wide constraints in `docs/planning/concept.md` (recording all answers in `Answers to Proposals`).
{{/section:missing}}
