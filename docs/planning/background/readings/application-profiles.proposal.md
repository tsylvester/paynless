<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# Proposal: application profiles

**Document:** `docs/background/application-profiles.proposal.md` (whole, lines 1–61)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This is an agent-drafted feature proposal (2026-12-23) written at the owner's request; its details are explicitly marked as the agent's proposals rather than owner statements, except for one quoted owner scope goal. It proposes tiered "application profiles" for the development harness so projects ranging from a simple small-business website to a complex multi-tenant enterprise application receive only the domain standards, depth levels, and planning documents they need, while remaining able to grow by adding domains over time. It is exploratory and unsettled: it outlines a starting experiment (two opposite-end profiles), lists six unproposed enterprise domain gaps, and leaves four structural research questions open.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-APPLICATION-PROFILES-01` | `want` | Owner statement: the harness should eventually support development from the simplest small website ("my dentist office needs a website") to the most complex business applications. | `## Problem` (line 7) |
| `BG-APPLICATION-PROFILES-02` | `claim` | Simple websites and complex business applications need very different rules; applying every rule to every project overwhelms simple ones, while tailoring rules to simple ones leaves unaddressed gaps in complex ones. | `## Problem` (line 7) |
| `BG-APPLICATION-PROFILES-03` | `want` | Each product should receive only the domains it needs, at the depth it needs, and be able to grow by adding a domain without starting over. | `## Problem` (line 9) |
| `BG-APPLICATION-PROFILES-04` | `claim` | Harness rules already load by agent task via `docs/agents/index.md`, but there is no mechanism yet to specify which domains a product needs. | `## Existing knowns` (line 13) |
| `BG-APPLICATION-PROFILES-05` | `claim` | Owner records already keep a product concept scoped to the main story and what it cannot happen without, with growth coming later as story changes and features. | `## Existing knowns` (line 14) |
| `BG-APPLICATION-PROFILES-06` | `claim` | Every project currently receives the same planning-document chain regardless of product size or kind. | `## Existing knowns` (line 15) |
| `BG-APPLICATION-PROFILES-07` | `claim` | Other proposals each state when they apply (such as a user interface, stored data, or user accounts), but nothing yet brings those applicability triggers together. | `## Existing knowns` (line 16) |
| `BG-APPLICATION-PROFILES-08` | `design` | Start with two profiles at opposite ends — a small business website and a business application with paying organizations — using one shared format intended to fit intermediate products as well. | `## Proposed solution` (line 20) |
| `BG-APPLICATION-PROFILES-09` | `design` | A profile defines a kind of product by specifying the domains it needs, how deeply each applies, and the planning documents it can do without. | `## Proposed solution` (line 22) |
| `BG-APPLICATION-PROFILES-10` | `design` | The interview should infer and offer the closest profile from the main story rather than having the owner pick one by name. | `## Proposed solution` (line 23) |
| `BG-APPLICATION-PROFILES-11` | `limit` | The owner must never have to know profile names. | `## Proposed solution` (line 23) |
| `BG-APPLICATION-PROFILES-12` | `design` | Each domain should define requirements in three stepped depths — basic, standard, and demanding — so a domain does not impose the same work on every product. | `## Proposed solution` (line 24) |
| `BG-APPLICATION-PROFILES-13` | `limit` | Certain baseline rules (such as never exposing private data) must hold at every depth, and no profile may lower them (vague: does not enumerate the full set of floor rules). | `## Proposed solution` (line 25) |
| `BG-APPLICATION-PROFILES-14` | `want` | When a new story brings in an additional domain, the owner should be told what that domain adds before agreeing to it. | `## Proposed solution` (line 26) |
| `BG-APPLICATION-PROFILES-15` | `limit` | Profiles must point to domain standards and never restate them. | `## Proposed solution` (line 27) |
| `BG-APPLICATION-PROFILES-16` | `want` | Illustrative growth path: an initial simple website (e.g., a dentist's site needing content editing, accessibility, a contact form, and local discoverability) should pay for none of the requirements of later features (e.g., online booking adding stored data, accounts, reminders, an admin screen, and possible health-privacy rules) and require throwing nothing away when growing into them. | `## An example` (line 31) |
| `BG-APPLICATION-PROFILES-17` | `claim` | Six listed domain areas (common building blocks, notifications, multi-tenancy, business customers, reach, and obligations) represent current gaps between existing guidance and what an enterprise-grade application needs, kept in one list until any is large enough to stand alone. | `## Domains still without a proposal` (line 35) |
| `BG-APPLICATION-PROFILES-18` | `want` | Enterprise-grade guidance should eventually cover common building blocks: payments and billing, file handling, search, scheduled jobs, and reporting (vague: names topics only). | `## Domains still without a proposal` (line 37) |
| `BG-APPLICATION-PROFILES-19` | `want` | Enterprise-grade guidance should cover in-app notifications: a read/unread notification list, a count, short-lived messages, and banners for everyone, with each item linking to its subject and announced to assistive technology. | `## Domains still without a proposal` (lines 38–39) |
| `BG-APPLICATION-PROFILES-20` | `want` | Enterprise-grade guidance should cover out-of-app notifications via email, text message, and push for users not currently using the app. | `## Domains still without a proposal` (line 40) |
| `BG-APPLICATION-PROFILES-21` | `design` | A single notification event should feed every delivery channel so channels agree and no user is notified twice without reason. | `## Domains still without a proposal` (line 41) |
| `BG-APPLICATION-PROFILES-22` | `want` | Users should be able to control which notification events they receive, which channels are used, quiet hours, and grouping. | `## Domains still without a proposal` (line 42) |
| `BG-APPLICATION-PROFILES-23` | `limit` | Users must not be able to turn off security and account notices. | `## Domains still without a proposal` (line 42) |
| `BG-APPLICATION-PROFILES-24` | `limit` | A notification must reach only people allowed to see what it is about, and any notification sent outside the app must contain no private detail. | `## Domains still without a proposal` (line 43) |
| `BG-APPLICATION-PROFILES-25` | `want` | Enterprise-grade guidance should cover multi-tenancy (one running product serving many customer organizations/tenants): creating and closing a tenant, inviting members, users belonging to multiple tenants, per-tenant plans and limits, preventing one tenant's load from slowing others, and exporting or deleting one tenant's data. | `## Domains still without a proposal` (line 44) |
| `BG-APPLICATION-PROFILES-26` | `claim` | Multi-tenancy is costly to add later. | `## Domains still without a proposal` (line 44) |
| `BG-APPLICATION-PROFILES-27` | `design` | The interview should ask early whether the product may ever serve more than one organization. | `## Domains still without a proposal` (line 44) |
| `BG-APPLICATION-PROFILES-28` | `design` | Keeping tenants apart is owned by the `identity-and-access-management.proposal.md` and `databases-and-data-stewardship.proposal.md` proposals rather than by the multi-tenancy domain listed here. | `## Domains still without a proposal` (line 44) |
| `BG-APPLICATION-PROFILES-29` | `want` | Enterprise-grade guidance should eventually cover business-customer features: single sign-on, bulk import and export, public APIs and webhooks, and customer-managed settings (vague: names topics only). | `## Domains still without a proposal` (line 45) |
| `BG-APPLICATION-PROFILES-30` | `want` | Enterprise-grade guidance should eventually cover reach: multiple languages, time zones, content editing, and being found in search engines (vague: names topics only). | `## Domains still without a proposal` (line 46) |
| `BG-APPLICATION-PROFILES-31` | `want` | Enterprise-grade guidance should eventually cover obligations: compliance evidence, support commitments, and records that satisfy an accountant (vague: names topics only). | `## Domains still without a proposal` (line 47) |
| `BG-APPLICATION-PROFILES-32` | `question` | How many profiles are enough, and when is a product better described by its domains alone? | `## Research items to resolve` (line 51) |
| `BG-APPLICATION-PROFILES-33` | `question` | Which planning documents can each profile leave out without weakening the documents that read them? | `## Research items to resolve` (line 52) |
| `BG-APPLICATION-PROFILES-34` | `question` | What happens to finished work when a domain moves to a greater depth? | `## Research items to resolve` (line 53) |
| `BG-APPLICATION-PROFILES-35` | `question` | Which domains need advice from a professional (such as a lawyer or accountant), and how is the owner told? | `## Research items to resolve` (line 54) |
| `BG-APPLICATION-PROFILES-36` | `design` | `expert-interview-prompting.proposal.md` asks the interview questions that show which domains apply. | `## Related proposals` (line 58) |
| `BG-APPLICATION-PROFILES-37` | `design` | A profile should include the project kind proposed in `product-discovery-and-learning.proposal.md` (which sets the business questions). | `## Related proposals` (line 59) |
| `BG-APPLICATION-PROFILES-38` | `design` | `administration-and-support.proposal.md` is one of the domains a profile brings in. | `## Related proposals` (line 60) |
| `BG-APPLICATION-PROFILES-39` | `design` | `harness-learning.proposal.md` can use each profile as a sample project for its evals. | `## Related proposals` (line 61) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Preamble (lines 1–3): drafting date (`2026-12-23`) and authorship/attribution notice; captured in Gist for provenance, carries no product decision itself. Every numbered and headed section of the document was read for statements.
{{/section:set_aside}}
