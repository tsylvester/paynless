<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# Proposal: delivery and operations

**Document:** `docs/background/delivery-and-operations.proposal.md` (whole, 58 lines)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This agent-drafted feature proposal (2026-12-23, created at the owner's request) wants the harness to extend past story acceptance into delivery, CI checks on push, operations, and feature-flagged gradual rollouts so that every core story reaches a real environment via a repeatable route with a tested rollback and a visible health signal. It sounds tentative overall: the header explicitly marks the details as the agent's rather than the owner's statements, and it leaves five open research questions. Only two points are attributed to the owner—noting that feature flags and partial rollouts are currently missing, and deciding that a story is accepted when it works behind its flag with rollout tracked separately.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-DELIVERY-OPS-01` | `claim` | The current flow ends when the owner accepts a story, leaving deployment to users, keeping the product running, and recovering from failures to the owner with no rules to follow, so an unskilled owner can finish with a working application and no safe way to run it. | Problem |
| `BG-DELIVERY-OPS-02` | `want` | As a starting delivery standard, every core story reaches a real environment by a repeatable route, with a tested rollback path and a visible health signal (vague on what counts as a "real environment" or a "visible health signal"). | Problem; Proposed solution |
| `BG-DELIVERY-OPS-03` | `claim` | Owner records already make putting the product in its users' hands a core story of its own. | Existing knowns |
| `BG-DELIVERY-OPS-04` | `claim` | The end-to-end test topic already names publishing a release as a step no test can take, keeping publishing with the owner. | Existing knowns |
| `BG-DELIVERY-OPS-05` | `claim` | Existing planning templates include Deployment (technical approach), Release Plan (product requirements), and DevOps Tooling (technical requirements), but no standards topic defines what a good one holds. | Existing knowns |
| `BG-DELIVERY-OPS-06` | `claim` | Required instrumentation already covers boundary calls, effects, outcomes, and reached limits, but nothing states who reads it or what they do next. | Existing knowns |
| `BG-DELIVERY-OPS-07` | `claim` | The repo has no GitHub workflows, so checks run only inside an agent session and nothing runs them on a push or a pull request. | Existing knowns |
| `BG-DELIVERY-OPS-08` | `claim` | As the owner has noted, feature flags and partial rollouts (for limiting risk or A/B testing) are missing from all topics and templates. | Existing knowns |
| `BG-DELIVERY-OPS-09` | `design` | Add a delivery standards topic covering environments, configuration and secrets per environment, building once and promoting the same artifact, staged release, and rollback. | Proposed solution |
| `BG-DELIVERY-OPS-10` | `want` | Run checks on every push using the same commands the allowlist already binds, so changes made outside an agent session meet the same bar. | Proposed solution |
| `BG-DELIVERY-OPS-11` | `design` | Add an operations standards topic covering health signals, alerts that name an action, a short runbook for each likely failure, and a blameless review after an incident. | Proposed solution |
| `BG-DELIVERY-OPS-12` | `limit` | Delivery and operations weight must fit the product: a command-line tool needs a versioned release and a way to go back, while a hosted service with users needs the full set (vague on how intermediate product types are weighted). | Proposed solution |
| `BG-DELIVERY-OPS-13` | `limit` | Agents prepare and prove a release, and only the owner decides when it goes out. | Proposed solution |
| `BG-DELIVERY-OPS-14` | `want` | Support feature flags and gradual rollout so finished code can be deployed with its feature off, exposed to a few people first, and turned off without another release. | Proposed solution; Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-15` | `design` | Distinguish three flag kinds: *release* flags (gradual feature introduction), *off switches* (emergency disabling of a risky part), and *experiment* flags (comparing versions). | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-16` | `limit` | Permissions (who is allowed to do something) are an access rule owned by identity and access management, never a feature flag. | Feature flags and gradual rollout; Related proposals |
| `BG-DELIVERY-OPS-17` | `design` | Roll out in steps—the owner, then a small share of users, then wider, then everyone—with each step stating the health signals that must hold, how long to wait, and what turns the feature off (vague on concrete shares and wait durations). | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-18` | `limit` | Every flag must be declared with its kind, purpose, owner, safe setting, and removal date; if the flag service cannot be reached, the safe setting applies. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-19` | `design` | Read each flag in one place through an injected port and pass it inward as a typed value, ensuring the same person gets the same answer each time. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-20` | `limit` | Owner decision: a story is accepted when it works behind its flag, and its rollout is tracked separately so a slow rollout does not hold up dependent stories. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-21` | `design` | Track rollout progress outside the repo (watched on a telemetry dashboard and widened or turned off in the flag service or an admin screen), keeping only the rollout plan (steps, required health signals, and removal date) in the repo. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-22` | `limit` | Test both sides of a flag for as long as both can run, and ensure stored data works with either side. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-23` | `limit` | Once a rollout or experiment ends, report the flag and the losing path for removal like other unneeded code. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-24` | `limit` | A product with one user needs none of the feature-flag or gradual-rollout machinery. | Feature flags and gradual rollout |
| `BG-DELIVERY-OPS-25` | `question` | Which delivery targets should the first version support, and which can be described without naming a vendor? | Research items to resolve |
| `BG-DELIVERY-OPS-26` | `question` | How does a delivery run fit the terminal policy, which denies agents installs and changes outside the repo? | Research items to resolve |
| `BG-DELIVERY-OPS-27` | `question` | How is a rollback proven when the release also changed stored data? | Research items to resolve |
| `BG-DELIVERY-OPS-28` | `question` | Should flags use an existing service or library, or the product's own configuration, and at what product size does that change? | Research items to resolve |
| `BG-DELIVERY-OPS-29` | `question` | How do flags fit the rule that a value is supplied or refused, never defaulted, when a safe setting is needed during an outage? | Research items to resolve |
| `BG-DELIVERY-OPS-30` | `claim` | Scope boundaries with sibling proposals: rollback depends on migrations, backups, and restores owned by databases and data stewardship; product discovery and learning reads the signals delivery and operations makes visible and designs the experiments its flags deliver; telling users when an incident exposes their data belongs to security and privacy. | Related proposals |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
- `BG-DELIVERY-OPS-02` vs. `BG-DELIVERY-OPS-12`: `BG-DELIVERY-OPS-02` demands a visible health signal for every core story, whereas `BG-DELIVERY-OPS-12` states that a command-line tool needs only a versioned release and a way to go back (omitting health signals and operations machinery).
- Tension noted by the document itself (`BG-DELIVERY-OPS-18` vs. `BG-DELIVERY-OPS-29`): `BG-DELIVERY-OPS-18` requires a flag's safe setting to apply when the flag service cannot be reached, which `BG-DELIVERY-OPS-29` flags as potentially conflicting with an existing harness rule that values are supplied or refused and never defaulted.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- **Title / header note (lines 1–3):** Provenance and authorship disclaimer stating the proposal was drafted by an agent on 2026-12-23 at the owner's request; reflected in Gist rather than as a product statement.
- **Related proposals (cross-links):** Markdown links to sibling proposal files; the ownership boundaries they describe are captured in `BG-DELIVERY-OPS-16` and `BG-DELIVERY-OPS-30`, and the document-to-document links are already tracked in the register.
{{/section:set_aside}}
