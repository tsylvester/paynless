# Proposal: security and privacy

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature, with identity and access split into [its own proposal](identity-and-access-management.proposal.md). The details below are the agent's and are not yet the owner's statements.

## Problem

The rules make code hard to misuse from the inside, but nothing asks how someone might abuse the finished product, or what it owes the people whose data it holds. An unskilled owner is unlikely to raise either question.

Goal: any product with private data or public access has a deliberate answer to likely abuse, and keeps personal data only for a stated reason and under the person's control.

## Existing knowns

1. **Untrusted input is refused at the boundary,** fuzzed, and parsed into typed values.
2. **Dependencies are checked.** Each one is admitted on [stated terms](../agents/standards/families/third-party-capabilities.md), and published advisories are checked at the start of each orchestrate session.
3. **Secrets stay wrapped,** and custodied secrets are encrypted at rest ([secret wrappers](../agents/standards/families/secret-and-single-use-products.md)).
4. **Security has headings, not rules.** Non-functional requirements and technical requirements each have a security section, and system architecture has one for compliance controls. No standards topic says what they must settle.

## Proposed solution

**Start with:** a short threat model for each story that crosses a trust boundary, since its answers show which of the rest a product needs.

1. **A threat model per story:** what someone could abuse, what it would cost, and what stops them. Its answers become requirements.
2. **An abuse topic** for public products: rate limits, spam, automated sign-ups, uploaded files, and spending that an attacker could drive up.
3. **A privacy topic:** what personal data is kept and why, keeping no more than is needed, consent where it is required, and how a person sees, corrects, exports, and deletes theirs.
4. **A secure-by-default topic** for the product's own surface, such as browser protections, encrypted connections, and errors that reveal nothing useful to an attacker.
5. **A way to report a weakness,** and a plan for telling users when their data has been exposed.

## Research items to resolve

1. Which privacy duties depend on where users live, and how is the owner told that a question needs legal advice?
2. How small can a threat model be and still find what matters to a first-time owner?
3. Which security checks can run automatically on every change, and which need a person?

## Related proposals

- [Identity and access management](identity-and-access-management.proposal.md) decides who may do what.
- [Databases and data stewardship](databases-and-data-stewardship.proposal.md) protects stored data, and carries out retention and deletion.
- [Delivery and operations](delivery-and-operations.proposal.md) handles incidents.
