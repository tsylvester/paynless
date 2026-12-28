<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# security-and-privacy.proposal.md

**Document:** `docs/background/security-and-privacy.proposal.md` (whole)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This proposal wants the harness to ensure that any built product with private data or public access has a deliberate answer to likely abuse and keeps personal data only for a stated reason and under the person's control. It proposes starting with a short per-story threat model for stories that cross a trust boundary, paired with standards topics for public-product abuse, personal-data privacy, secure-by-default surfaces, weakness reporting, and breach notification. It is tentative and unsettled: the header states it was drafted by an agent on 2026-12-23 at the owner's request (with identity and access split out), notes that the details are the agent's and not yet the owner's statements, and leaves three open research questions.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-SECURITY-AND-PRIVACY-01` | `limit` | Identity and access ("who may do what") is out of scope for this proposal and is split into `identity-and-access-management.proposal.md` at the owner's request. | Header (line 3); Related proposals (line 36) |
| `BG-SECURITY-AND-PRIVACY-02` | `claim` | Existing harness rules make code hard to misuse from the inside, but nothing asks how someone might abuse the finished product or what the product owes the people whose data it holds. | Problem (line 7) |
| `BG-SECURITY-AND-PRIVACY-03` | `claim` | An unskilled owner is unlikely to raise product-abuse or personal-data-obligation questions on their own. | Problem (line 7) |
| `BG-SECURITY-AND-PRIVACY-04` | `want` | Any product with private data or public access has a deliberate answer to likely abuse. | Problem (line 9) |
| `BG-SECURITY-AND-PRIVACY-05` | `limit` | Any product keeps personal data only for a stated reason and under the person's control. | Problem (line 9) |
| `BG-SECURITY-AND-PRIVACY-06` | `claim` | Existing rules already require untrusted input to be refused at the boundary, fuzzed, and parsed into typed values. | Existing knowns (line 13) |
| `BG-SECURITY-AND-PRIVACY-07` | `claim` | Existing rules already require each dependency to be admitted on stated terms (`third-party-capabilities.md`) and published advisories to be checked at the start of each orchestrate session. | Existing knowns (line 14) |
| `BG-SECURITY-AND-PRIVACY-08` | `claim` | Existing rules already require secrets to stay wrapped and custodied secrets to be encrypted at rest (`secret-and-single-use-products.md`). | Existing knowns (line 15) |
| `BG-SECURITY-AND-PRIVACY-09` | `claim` | Non-functional requirements and technical requirements each have a security section, and system architecture has a compliance-controls section, but no standards topic currently says what those sections must settle. | Existing knowns (line 16) |
| `BG-SECURITY-AND-PRIVACY-10` | `design` | Start with a short threat model for each story that crosses a trust boundary — covering what someone could abuse, what it would cost, and what stops them — whose answers become requirements and show which of the other topics a product needs. Vague on what counts as "short" and how the resulting requirements are structured. | Proposed solution (lines 20, 22) |
| `BG-SECURITY-AND-PRIVACY-11` | `design` | Add an abuse standards topic for public products covering rate limits, spam, automated sign-ups, uploaded files, and spending that an attacker could drive up. Vague on concrete thresholds or controls for each area. | Proposed solution (line 23) |
| `BG-SECURITY-AND-PRIVACY-12` | `design` | Add a privacy standards topic covering what personal data is kept and why, keeping no more than is needed, consent where required, and how a person sees, corrects, exports, and deletes their data. Vague on what counts as personal data and when consent is required. | Proposed solution (line 24) |
| `BG-SECURITY-AND-PRIVACY-13` | `design` | Add a secure-by-default standards topic for the product's own surface, such as browser protections, encrypted connections, and errors that reveal nothing useful to an attacker. Vague: gives examples rather than a complete scope for all product surfaces. | Proposed solution (line 25) |
| `BG-SECURITY-AND-PRIVACY-14` | `want` | Provide a way to report a weakness and a plan for telling users when their data has been exposed. Vague on reporting channels, disclosure process, and notification timing or contents. | Proposed solution (line 26) |
| `BG-SECURITY-AND-PRIVACY-15` | `question` | Which privacy duties depend on where users live, and how is the owner told that a question needs legal advice? | Research items to resolve (line 30) |
| `BG-SECURITY-AND-PRIVACY-16` | `question` | How small can a threat model be and still find what matters to a first-time owner? | Research items to resolve (line 31) |
| `BG-SECURITY-AND-PRIVACY-17` | `question` | Which security checks can run automatically on every change, and which need a person? | Research items to resolve (line 32) |
| `BG-SECURITY-AND-PRIVACY-18` | `design` | Protecting stored data and carrying out retention and deletion are delegated to `databases-and-data-stewardship.proposal.md`. | Related proposals (line 37) |
| `BG-SECURITY-AND-PRIVACY-19` | `design` | Incident handling is delegated to `delivery-and-operations.proposal.md`. | Related proposals (line 38) |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None.
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- **Header (`# Proposal: security and privacy`, line 3):** Authorship and status metadata stating that the document was drafted by an agent on 2026-12-23 at the owner's request and that the details are not yet the owner's statements (noted in Gist; the owner-requested split of identity and access is recorded in `BG-SECURITY-AND-PRIVACY-01`). All remaining sections were read in full and captured in Statements.
{{/section:set_aside}}
