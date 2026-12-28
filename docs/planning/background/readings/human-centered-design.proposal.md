<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# Proposal: human-centered design

**Document:** `docs/background/human-centered-design.proposal.md` (whole, lines 1–38)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This proposal wants the harness to ensure that any product with a user interface is planned, built, and checked for the people who use it, including people using assistive technology, rather than only for code structure and module-chain tests. It proposes adding Usability and Accessibility sections to the non-functional requirements template, per-story interface flows and states, a WCAG-based accessibility standard with automated and manual checks, an interface-writing standard, shared design values and components with single ownership, and an unassisted usability check at acceptance, scoped only to products with a user interface. It is unsettled: it was drafted by an agent on 2026-12-23 at the owner's request, explicitly states that its details are not yet the owner's statements, and leaves three open questions for research.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-HUMAN-CENTERED-DESIGN-001` | `claim` | An application can pass every existing check in this repo and still confuse or exclude its users; current rules govern code structure and proof, and say nothing about how a person navigates the product, understands it, or recovers from a mistake. | `## Problem` (line 7) |
| `BG-HUMAN-CENTERED-DESIGN-002` | `want` | A product with a user interface is planned, built, and checked for the people who use it, including people who use assistive technology. | `## Problem` (line 9) |
| `BG-HUMAN-CENTERED-DESIGN-003` | `claim` | The non-functional requirements descriptor (`docs/templates/Document descriptors.md`) asks for a "usable application and good user experience", but its template (`docs/templates/review/antithesis_non_functional_requirements.md`) has no section for either. | `## Existing knowns` (item 1, line 13) |
| `BG-HUMAN-CENTERED-DESIGN-004` | `claim` | Each story-book entry already states the steps taken through the real interface and what the owner should see, which gives a usability check something to follow. | `## Existing knowns` (item 2, line 14) |
| `BG-HUMAN-CENTERED-DESIGN-005` | `claim` | Boundary tests (`docs/agents/standards/testing/scopes/integration/boundary-tests.md`) are the only testing rule for interface code, and they cover UI and client state as module chains rather than as something a person uses. | `## Existing knowns` (item 3, line 15) |
| `BG-HUMAN-CENTERED-DESIGN-006` | `claim` | No existing topic covers user flows, accessibility, interface wording, or the empty, loading, and error states a user meets. | `## Existing knowns` (item 4, line 16) |
| `BG-HUMAN-CENTERED-DESIGN-007` | `design` | Start by adding the missing Usability and Accessibility sections to the non-functional requirements template so planning has to answer for them. | `## Proposed solution` ("Start with", line 20) |
| `BG-HUMAN-CENTERED-DESIGN-008` | `design` | Require a flow for each story with an interface covering each screen or step, what the person sees and can do there, and the empty, loading, error, and success states. | `## Proposed solution` (item 1, line 22) |
| `BG-HUMAN-CENTERED-DESIGN-009` | `design` | Adopt an accessibility standard based on a published one such as WCAG, with automated checks to prove part of it and a short manual check for the rest (vague on which standard or conformance level, and which checks are automated versus manual). | `## Proposed solution` (item 2, line 23) |
| `BG-HUMAN-CENTERED-DESIGN-010` | `design` | Adopt an interface-writing standard requiring plain labels, errors that say what happened and what to do, and one name for each thing. | `## Proposed solution` (item 3, line 24) |
| `BG-HUMAN-CENTERED-DESIGN-011` | `design` | Use shared design values and components, each with one owner, following the repo's one-source rule (vague on what constitutes design values or how ownership is recorded). | `## Proposed solution` (item 4, line 25) |
| `BG-HUMAN-CENTERED-DESIGN-012` | `design` | Run a usability check at acceptance where the owner—or preferably a person who has not seen the product—tries the story without help, and record where they get stuck with the result. | `## Proposed solution` (item 5, line 26) |
| `BG-HUMAN-CENTERED-DESIGN-013` | `limit` | These rules are triggered only by a user interface; a library or background service does not load them. | `## Proposed solution` (item 6, line 27) |
| `BG-HUMAN-CENTERED-DESIGN-014` | `question` | Which accessibility level should be the default, and which of its checks can run without a person? | `## Research items to resolve` (item 1, line 31) |
| `BG-HUMAN-CENTERED-DESIGN-015` | `question` | How does an owner approve a design before it is built: a described flow, a sketch, or a clickable prototype? | `## Research items to resolve` (item 2, line 32) |
| `BG-HUMAN-CENTERED-DESIGN-016` | `question` | Do command-line and developer-facing products need a smaller version of this for messages, help, and errors? | `## Research items to resolve` (item 3, line 33) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Document header (line 3): Authorship and provenance note ("Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements."), reflected in Gist and the register.
- `## Related proposals` (lines 35–38): Cross-references to two other background proposals (`expert-interview-prompting.proposal.md` for raising design questions an owner may not think to ask, and `product-discovery-and-learning.proposal.md` for showing where real users get stuck), recorded as lineage in the register rather than standalone product statements here.
{{/section:set_aside}}
