<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# administration-and-support.proposal.md

**Document:** `docs/background/administration-and-support.proposal.md` (whole, lines 1–68)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This agent-drafted proposal (2026-12-23) argues that the harness should plan and build safe administration and support tools—driven by an interview question on each core story, a dashboard, runtime admin settings, and a per-user support view—so the person running a product can diagnose and fix common user problems without touching the database or code. It sounds mostly tentative and exploratory: the preamble explicitly states that the details are the agent's and not yet the owner's statements, except where the owner is named. The only settled owner decision recorded is that any core story creating user accounts must also pull the few minimal account-support admin actions into the core as a stated exception to `owner-records.md`, while three design questions remain open for research.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-ADMIN-SUPPORT-01` | `claim` | The owner calls administration "the other side of IAM" and names the lack of an admin suite as a common gap in apps built by novices, forcing them to manually resolve user-facing admin-level problems instead of using prebuilt admin switches and knobs. | `Problem` (line 7) |
| `BG-ADMIN-SUPPORT-02` | `claim` | Fixing user problems by hand usually means editing live data directly, which is slow, easy to get wrong, and leaves no record. | `Problem` (line 9) |
| `BG-ADMIN-SUPPORT-03` | `want` | The person running a product can find and fix its users' common problems safely, without touching the database or the code. | `Problem` (line 11) |
| `BG-ADMIN-SUPPORT-04` | `claim` | No existing harness rule or template mentions admin tools, dashboards, or user support. | `Existing knowns` (line 15) |
| `BG-ADMIN-SUPPORT-05` | `claim` | The interview asks what each story needs and leaves behind, and not what happens when a story goes wrong for someone. | `Existing knowns` (line 16) |
| `BG-ADMIN-SUPPORT-06` | `claim` | The person running the product is a kind of user, so admin work can already be written, planned, built, and accepted as ordinary user stories. | `Existing knowns` (line 17) |
| `BG-ADMIN-SUPPORT-07` | `claim` | Built code already reports what it does (citing `required-instrumentation.md`), which gives a dashboard something to show. | `Existing knowns` (line 18) |
| `BG-ADMIN-SUPPORT-08` | `design` | Add one interview question for each core story—"When this goes wrong for someone, who fixes it, and how?"—and offer each answer that needs a tool to the owner as an admin story. | `Proposed solution` (line 22) |
| `BG-ADMIN-SUPPORT-09` | `want` | Common admin tasks are drawn from user stories: for sign up, find, suspend, restore, or close an account; for sign in, end sessions and restart account recovery; for pay, refund, credit, or correct a charge; for post content, review, hide, or restore it; for receive messages, see whether one was sent and resend it. | `Proposed solution` (lines 24–32) |
| `BG-ADMIN-SUPPORT-10` | `limit` | Admin sign-in support (ending sessions and restarting account recovery) must work without the admin seeing a user's password. | `Proposed solution` (line 29) |
| `BG-ADMIN-SUPPORT-11` | `want` | Prefer user self-service over an admin tool wherever users can safely fix a problem themselves. (Vague on what counts as "safely".) | `Proposed solution` (line 34) |
| `BG-ADMIN-SUPPORT-12` | `want` | Provide a dashboard showing whether the product is healthy, what needs attention, and how each rollout is going. (Vague on specific health signals, alerts, or layout.) | `Proposed solution` (line 35) |
| `BG-ADMIN-SUPPORT-13` | `want` | Provide settings an admin may change without a release, each with its limits and a way back. (Vague on what limits or rollback mechanism are required.) | `Proposed solution` (line 36) |
| `BG-ADMIN-SUPPORT-14` | `want` | Provide a support view of one user's account and recent activity, enough to answer "what happened?". (Vague on which account fields or activity window are shown.) | `Proposed solution` (line 37) |
| `BG-ADMIN-SUPPORT-15` | `design` | Consider an existing admin tool before building a custom one, on the same terms as any other dependency. | `Proposed solution` (line 38) |
| `BG-ADMIN-SUPPORT-16` | `want` | Owner decision: any core story that creates user accounts also brings into the core the few admin actions needed to support those accounts. (Vague on which specific actions are included; left open in `BG-ADMIN-SUPPORT-25`.) | `Admin actions in the core` (line 42) |
| `BG-ADMIN-SUPPORT-17` | `design` | Because `owner-records.md` keeps a story out of the core when the main story can still happen without it—a test admin tools rarely pass—adopting this proposal requires adding the owner's account-support rule to `owner-records.md` as a stated exception, while every other admin story meets the usual test. | `Admin actions in the core` (line 44) |
| `BG-ADMIN-SUPPORT-18` | `claim` | Admin tools can do the most harm of anything in a product, so they are held to stricter safety rules than the rest of the product. | `Keeping admin tools safe` (line 48) |
| `BG-ADMIN-SUPPORT-19` | `limit` | Admin roles must be narrow so support staff can do support tasks and few people can do everything. (Vague on exact roles or what counts as "few".) | `Keeping admin tools safe` (line 50) |
| `BG-ADMIN-SUPPORT-20` | `limit` | Every admin action must go through the application's own checks and never write around them. | `Keeping admin tools safe` (line 51) |
| `BG-ADMIN-SUPPORT-21` | `limit` | Every admin action must be recorded with who, what, to whom, when, and why. | `Keeping admin tools safe` (line 52) |
| `BG-ADMIN-SUPPORT-22` | `limit` | Harmful admin steps must be hard to do by accident: they ask for confirmation, can be undone where possible, and show how many people they affect. (Vague on what counts as "harmful" or "where possible".) | `Keeping admin tools safe` (line 53) |
| `BG-ADMIN-SUPPORT-23` | `limit` | Viewing as a user must require a reason, expire, be recorded, and must not allow acting as that person unless the product truly needs it. (Vague on expiry length and what qualifies as "truly needs it".) | `Keeping admin tools safe` (line 54) |
| `BG-ADMIN-SUPPORT-24` | `limit` | Every admin account must use stronger sign-in. (Vague on what "stronger sign-in" means; no mechanism is named.) | `Keeping admin tools safe` (line 55) |
| `BG-ADMIN-SUPPORT-25` | `question` | Which admin actions are the few that every product with accounts needs from the start? | `Research items to resolve` (line 59) |
| `BG-ADMIN-SUPPORT-26` | `question` | When should admin tools be a separate application, and when a protected part of the product? | `Research items to resolve` (line 60) |
| `BG-ADMIN-SUPPORT-27` | `question` | How does the owner recover when they lose access to the only admin account? | `Research items to resolve` (line 61) |
| `BG-ADMIN-SUPPORT-28` | `design` | Responsibility boundaries with related proposals: `identity-and-access-management.proposal.md` decides who is an admin and what each admin role may do; `delivery-and-operations.proposal.md` supplies the health signals and flags an admin watches and changes; `databases-and-data-stewardship.proposal.md` limits direct access to live data; and `expert-interview-prompting.proposal.md` carries the interview question that finds admin stories. | `Related proposals` (lines 65–68) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None found. The rule pulling minimal account-support admin actions into the core (`BG-ADMIN-SUPPORT-16`) is explicitly reconciled with the general core-story rule as a stated exception (`BG-ADMIN-SUPPORT-17`), and the impersonation restriction (`BG-ADMIN-SUPPORT-23`) includes an explicit conditional exception.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Document header / preamble (lines 1–3): title, drafting date (`2026-12-23`), and authorship disclaimer stating that the details are the agent's and not yet the owner's statements except where the owner is named. These bear on attribution and settledness (recorded in the Gist and statement wording) rather than on a separate product decision.
{{/section:set_aside}}
