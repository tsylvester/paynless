# Proposal: identity and access management

Drafted by an agent on 2026-12-23. The owner asked for identity and access management (IAM) to be its own proposed feature. The details below are the agent's and are not yet the owner's statements, except where the owner is named.

## Problem

The owner names IAM as one of two significant weak points in the existing rules, which "many, if not most, users will run into, especially unskilled users."

Most applications need to know who is using them and what that person may do. The rules don't say how to decide either. The mistakes are easy to make, hard for an unskilled owner to see, and costly: one user reading another's records looks like working software until someone tries it.

Goal: any product with users has a deliberate design for who they are and what each may do, and tests that prove access is refused where it should be.

## Existing knowns

1. **Authority is limited inside the code, not between users.** [Least authority](../agents/standards/code/dependency-injection/least-authority.md) scopes what each module's port handle may do. It doesn't say what each user may do.
2. **Secrets are handled well once inside.** [Secret wrappers](../agents/standards/families/secret-and-single-use-products.md) keep them out of logs and errors. Nothing covers sign-in, sessions, account recovery, or issuing and rotating credentials.
3. **Third-party capabilities are used, not rebuilt** ([third-party capabilities](../agents/standards/families/third-party-capabilities.md)), which already points toward an established identity provider or library.
4. **Stories already name kinds of user.** Each user story begins "As a `<user>`", which gives an access design its starting list.

## Proposed solution

**Start with:** the access table, since an owner can check it without technical knowledge and every later piece depends on it.

1. **An access table in planning:** each kind of user against each action and kind of data, in plain words. Each cell becomes a requirement.
2. **An identity topic:** use an established provider or library and never build password handling by hand; sign-in, multi-factor sign-in, sessions and their expiry, sign-out, account recovery, and closing an account.
3. **An access topic:** access is refused unless a rule allows it; every request is checked on the server; the rules live in one place; and ownership of each record is checked as well as the user's role.
4. **Roles and their life:** how a role is granted, reviewed, and removed, who may grant it, and how the first administrator is created.
5. **Multi-tenancy.** In a product that serves several organizations, or *tenants*, every request is tied to one tenant, taken from the signed-in session and never trusted from the request itself. Roles are held within a tenant, so an administrator of one has no rights in another. Staff who work across tenants have a separate role, and each use of it is recorded. The refusal tests include a user from the wrong tenant.
6. **Services as well as people.** Each service has its own identity, with narrow, rotated credentials.
7. **Tests for refusal.** For each protected action, one test as the wrong user and one signed out, both of which must be refused.
8. **An audit trail** of sign-ins, role changes, and refused attempts, holding no secrets.

## Research items to resolve

1. Which access model should be the default for a small product, and what signs show it has been outgrown?
2. When both the application and the database can enforce a rule, how do the two stay in step with one access table?
3. Can the refusal tests be derived from the access table, so that a new cell can't go untested?
4. How does an agent build and test sign-in without ever handling a real user's credentials?

## Related proposals

- [Databases and data stewardship](databases-and-data-stewardship.proposal.md) owns database roles and row-level security, which enforce the access table where the data lives.
- [Administration and support](administration-and-support.proposal.md) gives the people running the product the tools to manage its users.
- [Security and privacy](security-and-privacy.proposal.md) covers abuse and personal data.
- [Expert prompting in the interview](expert-interview-prompting.proposal.md) raises the access questions during planning.
