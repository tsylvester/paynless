<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# Proposal: identity and access management

**Document:** `docs/background/identity-and-access-management.proposal.md` (whole, lines 1–45)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This agent-drafted feature proposal (2026-12-23) argues that the harness rules should ensure any product with users has a deliberate identity and access management (IAM) design and refusal tests proving unauthorized access is blocked. It proposes starting with a plain-language planning access table, then adding standards for third-party identity handling, default-deny server-side authorization with record-ownership checks, role lifecycle management, multi-tenant isolation, service identities, refusal tests, and a secret-free audit trail. It is tentative and unsettled: only the owner's request for IAM to be its own proposal and their framing of IAM as a major weak point are attributed to the owner, while all proposed details are explicitly marked as agent-drafted and four design questions remain open.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-IAM-001` | `want` | Owner-attributed: the owner asked for identity and access management (IAM) to be its own proposed feature. | `# Proposal: identity and access management` (line 3) |
| `BG-IAM-002` | `claim` | Owner-attributed: IAM is one of two significant weak points in the existing rules, which "many, if not most, users will run into, especially unskilled users." | `## Problem` (line 7) |
| `BG-IAM-003` | `claim` | Most applications need to know who is using them and what that person may do; the existing rules do not say how to decide either; and IAM mistakes (such as one user reading another's records) are easy to make, hard for an unskilled owner to see, and costly because they look like working software until someone tries them. | `## Problem` (line 9) |
| `BG-IAM-004` | `want` | Any product with users should have a deliberate design for who they are and what each may do, and tests that prove access is refused where it should be. | `## Problem` (line 11) |
| `BG-IAM-005` | `claim` | Existing least-authority rules scope what each module's port handle may do inside the code, but do not say what each user may do. | `## Existing knowns` (item 1, line 15) |
| `BG-IAM-006` | `claim` | Existing secret-wrapper rules keep secrets out of logs and errors once inside, but nothing covers sign-in, sessions, account recovery, or issuing and rotating credentials. | `## Existing knowns` (item 2, line 16) |
| `BG-IAM-007` | `claim` | Existing third-party-capabilities rules favor using rather than rebuilding capabilities, which already points toward an established identity provider or library. | `## Existing knowns` (item 3, line 17) |
| `BG-IAM-008` | `claim` | User stories already begin with "As a `<user>`", which gives an access design its starting list of user kinds. | `## Existing knowns` (item 4, line 18) |
| `BG-IAM-009` | `design` | Start IAM work with the access table, because an owner can check it without technical knowledge and every later piece depends on it. | `## Proposed solution` (line 22) |
| `BG-IAM-010` | `design` | Include an access table in planning mapping each kind of user against each action and kind of data in plain words, with each cell becoming a requirement. | `## Proposed solution` (item 1, line 24) |
| `BG-IAM-011` | `limit` | Use an established identity provider or library and never build password handling by hand. | `## Proposed solution` (item 2, line 25) |
| `BG-IAM-012` | `design` | Add an identity topic covering sign-in, multi-factor sign-in, sessions and their expiry, sign-out, account recovery, and closing an account (vague on the specific rules for each lifecycle stage). | `## Proposed solution` (item 2, line 25) |
| `BG-IAM-013` | `limit` | Access must be refused unless a rule allows it, every request must be checked on the server, and ownership of each record must be checked as well as the user's role. | `## Proposed solution` (item 3, line 26) |
| `BG-IAM-014` | `design` | Add an access topic in which the access rules live in one place. | `## Proposed solution` (item 3, line 26) |
| `BG-IAM-015` | `design` | Cover role lifecycle rules: how a role is granted, reviewed, and removed, who may grant it, and how the first administrator is created (vague on what the specific rules should be). | `## Proposed solution` (item 4, line 27) |
| `BG-IAM-016` | `limit` | In a multi-tenant product serving several organizations (tenants), every request must be tied to one tenant taken from the signed-in session and never trusted from the request itself. | `## Proposed solution` (item 5, line 28) |
| `BG-IAM-017` | `limit` | In a multi-tenant product, roles are held within a tenant so an administrator of one tenant has no rights in another. | `## Proposed solution` (item 5, line 28) |
| `BG-IAM-018` | `design` | In a multi-tenant product, staff who work across tenants have a separate role, and each use of that role is recorded. | `## Proposed solution` (item 5, line 28) |
| `BG-IAM-019` | `limit` | In a multi-tenant product, refusal tests must include a user from the wrong tenant. | `## Proposed solution` (item 5, line 28) |
| `BG-IAM-020` | `design` | Each service has its own identity with narrow, rotated credentials (vague on credential mechanism and rotation policy). | `## Proposed solution` (item 6, line 29) |
| `BG-IAM-021` | `limit` | For each protected action, include one test as the wrong user and one test signed out, both of which must be refused. | `## Proposed solution` (item 7, line 30) |
| `BG-IAM-022` | `want` | Keep an audit trail of sign-ins, role changes, and refused attempts. | `## Proposed solution` (item 8, line 31) |
| `BG-IAM-023` | `limit` | The audit trail must hold no secrets. | `## Proposed solution` (item 8, line 31) |
| `BG-IAM-024` | `question` | Which access model should be the default for a small product, and what signs show it has been outgrown? | `## Research items to resolve` (item 1, line 35) |
| `BG-IAM-025` | `question` | When both the application and the database can enforce a rule, how do the two stay in step with one access table? | `## Research items to resolve` (item 2, line 36) |
| `BG-IAM-026` | `question` | Can the refusal tests be derived from the access table so that a new cell cannot go untested? | `## Research items to resolve` (item 3, line 37) |
| `BG-IAM-027` | `question` | How does an agent build and test sign-in without ever handling a real user's credentials? | `## Research items to resolve` (item 4, line 38) |
| `BG-IAM-028` | `design` | Database roles and row-level security, which enforce the access table where the data lives, belong to the databases-and-data-stewardship proposal rather than this one. | `## Related proposals` (line 42) |
| `BG-IAM-029` | `design` | Operational tools for people running the product to manage its users belong to the administration-and-support proposal rather than this one. | `## Related proposals` (line 43) |
| `BG-IAM-030` | `design` | Abuse and personal data are covered by the security-and-privacy proposal rather than this one. | `## Related proposals` (line 44) |
| `BG-IAM-031` | `design` | Raising access questions during planning is handled by the expert-interview-prompting proposal. | `## Related proposals` (line 45) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None. (Item 3's single-place rules in `BG-IAM-014` and the database enforcement split in `BG-IAM-028` are explicitly noted as an open synchronization question in `BG-IAM-025` rather than an unresolved contradiction.)
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- `# Proposal: identity and access management` (line 3): drafting date (`2026-12-23`) and agent authorship disclaimer ("The details below are the agent's and are not yet the owner's statements, except where the owner is named"), recorded in the register and gist rather than as product statements.
- `## Existing knowns` (lines 15–17) and `## Related proposals` (lines 42–45): linked target files were not opened during this reading (per reading rules, only the register and this document were read).
{{/section:set_aside}}
