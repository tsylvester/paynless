<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# product-discovery-and-learning.proposal.md

**Document:** `docs/background/product-discovery-and-learning.proposal.md` (whole, lines 1–50)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This is an agent-drafted feature proposal (dated 2026-12-23, requested by the owner, with the header explicitly noting that its details are the agent's and not yet the owner's statements). It proposes extending the planning and delivery harness so that the riskiest product assumption is tested cheaply before building work that rests on it, and evidence from real use is compared against planned success metrics and per-story outcomes to bring proposed changes back to the owner—via an `observe` role, a learning log, a project kind chosen in the interview, privacy-first aggregation, and structured experiments including A/B tests. It sounds provisional and exploratory: it is an unapproved proposal with three open research questions on evidence ingestion, small-user thresholds, and which planning documents a project kind may omit.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-01` | `claim` | Planning states what the product is worth and how success will be measured, but nothing currently requires a cheap test of the riskiest assumption before a full build, and nothing compares the finished product with its success metrics afterwards; a product can be built well and still be the wrong one. | `## Problem` (line 7) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-02` | `want` | Test the riskiest assumption before the work that rests on it, and bring evidence from real use back to the owner as proposed changes. | `## Problem` (line 9) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-03` | `claim` | The story book (`../templates/planning/parenthesis_story_book.md`) already closes first the story that tests the most defining assumptions, but that test comes only after the story is built. | `## Existing knowns` (line 13) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-04` | `claim` | Existing research settles how an outcome can be reached and is not aimed at whether anyone wants it. | `## Existing knowns` (line 14) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-05` | `claim` | Success metrics are already planned in full (north star, indicators, guardrails, data sources, cadence, ownership, and escalation) and read by later planning documents, but no role compares them with results. | `## Existing knowns` (line 15) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-06` | `claim` | The interview (`../agents/process/roles/document/interview.md`) takes a user report the owner passes on and turns it into a rejected story or a story change, but nothing gathers reports or finds patterns in them. | `## Existing knowns` (line 16) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-07` | `claim` | Not every project needs product discovery and learning from use; for this repo's own concept, the owner answered "Not relevant" to questions on finances, representative-user validation, and competing products. | `## Existing knowns` (line 17) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-08` | `design` | Start with an `observe` role that compares evidence from use with the success metrics and drafts proposals. | `## Proposed solution` (line 21) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-09` | `design` | An `observe` role reads the evidence the owner makes available (such as usage figures, errors, and user reports), sets it beside the success metrics and each story's intended outcome, and drafts proposals with their evidence for the owner to answer like any other proposal. | `## Proposed solution` (line 23) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-10` | `design` | Add a riskiest-assumption step before the chain builds on an assumption: name the assumption, the cheapest test that could prove it wrong, and the result that would change the plan (vague on which role performs this step and where it is recorded). | `## Proposed solution` (line 24) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-11` | `want` | State an intended outcome for each story before it is built, so that later evidence has something to be compared with. | `## Proposed solution` (line 25) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-12` | `want` | Maintain a record of what was learned, including ideas tested and dropped, so no dropped idea is proposed again without new evidence. | `## Proposed solution` (line 26) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-13` | `design` | Choose a project kind in the interview (such as personal tool, open-source utility, or commercial product) to set which business questions and documents apply; it becomes part of the product's application profile (`application-profiles.proposal.md`) if that proposal is taken up (vague on the complete list of project kinds). | `## Proposed solution` (line 27) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-14` | `limit` | Gather evidence in aggregate ("in total") rather than by person wherever that is enough, and identify nobody in the repo. | `## Proposed solution` (line 28) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-15` | `want` | Support experiments, including A/B tests, as framed in the `## Experiments` section. | `## Proposed solution` (line 29) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-16` | `claim` | An A/B test shows different versions to similar groups at the same time to learn which one serves them better. | `## Experiments` (line 33) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-17` | `limit` | Before an experiment starts, decide the question, the single measure that decides it, the measures that must not get worse, how many people it needs, and when it ends. | `## Experiments` (line 35) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-18` | `limit` | Assign experiment participants to groups at random and keep them in the same group. | `## Experiments` (line 36) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-19` | `limit` | Every experiment ends in a decision (keep, drop, or test something else), and the result is recorded even when it shows no difference. | `## Experiments` (line 37) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-20` | `limit` | Run A/B tests only when there are enough users; with few users, use a gradual rollout, interviews, or watching people use the product instead (vague on what threshold separates "enough users" from "few"). | `## Experiments` (line 38) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-21` | `limit` | No experiment may hide a safety, privacy, or price change from those it affects. | `## Experiments` (line 39) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-22` | `question` | How does evidence reach the repo: files the owner exports, or a connection to the running product? | `## Research items to resolve` (line 43) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-23` | `question` | How much evidence is enough to support a proposal in a product with few users? | `## Research items to resolve` (line 44) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-24` | `question` | Which planning documents can each kind of project leave out without weakening the ones that read them? | `## Research items to resolve` (line 45) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-25` | `design` | Rely on `delivery-and-operations.proposal.md` to supply signals from the running product and the feature flags that put an experiment in front of users. | `## Related proposals` (line 49) |
| `BG-PRODUCT-DISCOVERY-AND-LEARNING-26` | `claim` | `harness-learning.proposal.md` applies the same learning loop to the harness itself. | `## Related proposals` (line 50) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- `# Proposal: product discovery and learning from use` (lines 1–3): Title and drafting provenance ("Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements."); recorded in the Gist and register as attribution metadata rather than a product statement. All other headings were read in full.
{{/section:set_aside}}
