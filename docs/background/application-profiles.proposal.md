# Proposal: application profiles

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements, except where the owner is named.

## Problem

The owner wants the harness eventually to help with development "from the simplest 'my dentist office needs a website' to the most complex business applications." Those products need very different things. If every project meets every rule, the simple ones drown. If the rules suit the simple ones, the complex ones have gaps nobody points out.

Goal: each product gets the domains it needs, to the depth it needs, and can grow by adding a domain and not by starting over.

## Existing knowns

1. **Rules already load by task.** The [index](../agents/index.md) routes each agent to the topics its work needs. What is missing is a way to say which domains a *product* needs.
2. **The product already starts small.** [Owner records](../agents/standards/planning/planning-documents/owner-records.md) hold a concept to the main story and what it can't happen without, and growth comes later as story changes and features.
3. **Every project gets the same planning documents.** The [chain](../agents/standards/planning/planning-documents/chain.md) doesn't vary with the size or kind of product.
4. **The other proposals each say when they apply,** such as a user interface, stored data, or people with accounts. Nothing yet brings those together.

## Proposed solution

**Start with:** two profiles at opposite ends, a small business website and a business application with paying organizations. If one format serves both, the ones between should fit.

1. **A profile** describes a kind of product: the domains it needs, how deeply each applies, and the planning documents it can do without.
2. **Chosen by describing, not by picking.** The interview works out the closest profile from the main story and offers it. The owner never has to know the profile names.
3. **Depth in steps.** Each domain states what a basic, a standard, and a demanding product must meet, so "security" doesn't mean the same work for every product.
4. **A safe floor.** Some rules hold at every depth, such as never exposing private data. No profile can lower them.
5. **Growth by addition.** When a new story brings in a domain, the owner is told what it adds before agreeing to it.
6. **Profiles point to the standards** and never restate them.

## An example

A dentist's website needs a way to edit content, accessibility, a contact form, and to be found by people nearby. Adding online booking brings in stored data, accounts, reminders, and an admin screen, and may bring in health-privacy rules. The first version pays for none of that, and nothing in it has to be thrown away to get there.

## Domains still without a proposal

These are gaps between the current guidance and what an enterprise-grade application needs. They stay one list here until one is big enough to stand alone:

- **Common building blocks:** payments and billing, file handling, search, scheduled jobs, and reporting.
- **Notifications:** drawing a user's attention to an event that matters to them.
  - **In the app:** a notification list with read and unread items, a count, short-lived messages, and banners for things everyone must know. Each one links to what it is about, and is announced to assistive technology.
  - **Outside the app:** email, text message, and push, for people who aren't using it at the time.
  - **One event, one source.** A single event feeds every channel, so the channels agree and nobody is told twice without reason.
  - **The user's control:** which events, which channels, quiet hours, and grouping, so that the ones that matter aren't lost among the rest. Security and account notices can't be turned off.
  - **Safe content.** A notification reaches only people allowed to see what it is about, and one sent outside the app holds no private detail.
- **Multi-tenancy:** one running product serving many customer organizations, each a *tenant*. It covers creating and closing a tenant, inviting its members, people who belong to several, plans and limits for each, one tenant's load not slowing the others, and exporting or deleting one tenant's data. It is costly to add later, so the interview asks early whether the product may ever serve more than one organization. [Identity and access management](identity-and-access-management.proposal.md) and [databases and data stewardship](databases-and-data-stewardship.proposal.md) own keeping tenants apart.
- **Business customers:** single sign-on, bulk import and export, public APIs and webhooks, and settings each customer manages.
- **Reach:** languages, time zones, content editing, and being found in search engines.
- **Obligations:** compliance evidence, support commitments, and records that satisfy an accountant.

## Research items to resolve

1. How many profiles are enough, and when is a product better described by its domains alone?
2. Which planning documents can each profile leave out without weakening the ones that read them?
3. What happens to finished work when a domain moves to a greater depth?
4. Which domains need advice from a professional, such as a lawyer or accountant, and how is the owner told?

## Related proposals

- [Expert prompting in the interview](expert-interview-prompting.proposal.md) asks the questions that show which domains apply.
- [Product discovery and learning](product-discovery-and-learning.proposal.md) proposes a project kind, which sets the business questions. A profile would include it.
- [Administration and support](administration-and-support.proposal.md) is one of the domains a profile brings in.
- [Harness learning](harness-learning.proposal.md) can use each profile as a sample project for its evals.
