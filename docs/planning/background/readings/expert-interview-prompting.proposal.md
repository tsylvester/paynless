<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# expert-interview-prompting.proposal.md

**Document:** `docs/background/expert-interview-prompting.proposal.md` (whole, lines 1–36)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This proposal wants the planning interview to proactively surface domain-expert questions during core-story elicitation — phrased in plain words as a consequence and an offer the owner can answer with a yes — by adding triggered, cost-ranked domain prompt lists as a third source of proposals alongside the as-built and background records. It sounds provisional and unsettled: an agent drafted it on 2026-12-23 at the owner's request to add it as a proposed feature, explicitly notes that the details are not yet the owner's statements (aside from noting the owner expects most users to meet identity/access and stored data), and leaves three open research questions on prompt count limits, refused high-consequence prompts, and which roles write and check domain-knowledge proposals.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-EXPERT-INTERVIEW-PROMPTING-01` | `claim` | The interview records only what the owner states or confirms; an owner who does not know a subject exists cannot state it, defer it, or send it to research, so the gap reaches the finished product undecided — more often for less experienced owners. | `Problem` (L7) |
| `BG-EXPERT-INTERVIEW-PROMPTING-02` | `want` | Raise what an expert in the relevant domain would ask, at the moment it bears on the core story, in a form the owner can answer with a yes. | `Problem` (L9) |
| `BG-EXPERT-INTERVIEW-PROMPTING-03` | `claim` | Owner records (`docs/agents/standards/planning/planning-documents/owner-records.md`) already define a proposal as a drafted statement that is never a source until the owner answers it with `accepted`, `revised`, `misread`, `unwanted`, or `defect`. | `Existing knowns` (L13) |
| `BG-EXPERT-INTERVIEW-PROMPTING-04` | `claim` | Proposals currently have two sources — the as-built record of existing code and the background record — neither of which helps an owner starting from a blank page with nothing written down. | `Existing knowns` (L14) |
| `BG-EXPERT-INTERVIEW-PROMPTING-05` | `claim` | The interview already offers an answer with every question and states which part is a guess (citing `.cursor/commands/interview.prompt.md`). | `Existing knowns` (L15) |
| `BG-EXPERT-INTERVIEW-PROMPTING-06` | `claim` | The interview is held to the core and asks nothing about later ideas. | `Existing knowns` (L16) |
| `BG-EXPERT-INTERVIEW-PROMPTING-07` | `limit` | Expert prompts must bear on the core story and ask nothing about later ideas. | `Existing knowns` (L16) |
| `BG-EXPERT-INTERVIEW-PROMPTING-08` | `want` | Start with identity and access, and stored data, since the owner expects most users to meet them. | `Proposed solution` (L20) |
| `BG-EXPERT-INTERVIEW-PROMPTING-09` | `design` | Add domain knowledge as a third source of proposals, with the core story that raised it and the domain rule behind it as evidence, answered by the owner like any other proposal. | `Proposed solution` (L22) |
| `BG-EXPERT-INTERVIEW-PROMPTING-10` | `design` | Maintain one prompt list per domain, each with a trigger based on facts about the core story (such as accounts, money moving, personal data kept, files uploaded, or public reachability); read a list only when its trigger holds. | `Proposed solution` (L23) |
| `BG-EXPERT-INTERVIEW-PROMPTING-11` | `design` | Phrase each prompt in plain words as a consequence and an offer (example: asking whether customers should be able to delete their own stored emails). | `Proposed solution` (L24) |
| `BG-EXPERT-INTERVIEW-PROMPTING-12` | `design` | Rank prompts by the cost of missing them and ask only the costliest, leaving the rest proposed without holding anything up. (Vague: does not define how cost is measured or where the cutoff for "the costliest" sits.) | `Proposed solution` (L25) |
| `BG-EXPERT-INTERVIEW-PROMPTING-13` | `limit` | Prompt lists only raise a decision; the mechanics of carrying it out stay in each domain's own standards topic. | `Proposed solution` (L26) |
| `BG-EXPERT-INTERVIEW-PROMPTING-14` | `question` | How many prompts can an interview add before owners stop reading them and just say yes? | `Research items to resolve` (L30) |
| `BG-EXPERT-INTERVIEW-PROMPTING-15` | `question` | When an owner refuses a prompt with serious consequences, what is recorded, and is it raised again before release? | `Research items to resolve` (L31) |
| `BG-EXPERT-INTERVIEW-PROMPTING-16` | `question` | Which roles write and check a domain-knowledge proposal, given that only `survey` writes proposals today? | `Research items to resolve` (L32) |
| `BG-EXPERT-INTERVIEW-PROMPTING-17` | `design` | Each of seven other domain proposals supplies a prompt list: `identity-and-access-management.proposal.md`, `administration-and-support.proposal.md`, `security-and-privacy.proposal.md`, `databases-and-data-stewardship.proposal.md`, `delivery-and-operations.proposal.md`, `human-centered-design.proposal.md`, and `product-discovery-and-learning.proposal.md`. | `Related proposals` (L36) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None found.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Title and opening provenance note (L1–L3): authorship, draft date (`2026-12-23`), owner request to add as a proposed feature, and disclaimer that the details are agent-drafted and not yet the owner's statements; summarized in `Gist`.
{{/section:set_aside}}
