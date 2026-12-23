# Proposal: human-centered design

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements.

## Problem

An application can pass every check in this repo and still confuse or exclude the people it is for. The rules govern how code is structured and proven, and say nothing about how a person finds their way through the product, understands it, or recovers from a mistake.

Goal: a product with a user interface is planned, built, and checked for the people who use it, including people who use assistive technology.

## Existing knowns

1. **The intent is stated and then lost.** The [descriptor](../templates/Document%20descriptors.md) for non-functional requirements asks for a "usable application and good user experience". Its [template](../templates/review/antithesis_non_functional_requirements.md) has no section for either.
2. **Stories already describe real use.** Each story-book entry states the steps taken through the real interface and what the owner should see, which gives a usability check something to follow.
3. **Interface code has one testing rule.** [Boundary tests](../agents/standards/testing/scopes/integration/boundary-tests.md) cover UI and client state as module chains, not as something a person uses.
4. **No topic covers** user flows, accessibility, interface wording, or the empty, loading, and error states a user meets.

## Proposed solution

**Start with:** the missing Usability and Accessibility sections in the non-functional requirements template, so planning has to answer for them.

1. **A flow for each story with an interface:** each screen or step, what the person sees and can do there, and the empty, loading, error, and success states.
2. **An accessibility standard,** based on a published one such as WCAG, with the automated checks that can prove part of it and a short manual check for the rest.
3. **An interface-writing standard:** plain labels, errors that say what happened and what to do, and one name for each thing.
4. **Shared design values and components,** with one owner each, following the repo's one-source rule.
5. **A usability check at acceptance.** The owner, or better a person who hasn't seen the product, tries the story without help. Where they get stuck is recorded with the result.
6. **Its trigger is a user interface.** A library or background service doesn't load it.

## Research items to resolve

1. Which accessibility level should be the default, and which of its checks can run without a person?
2. How does an owner approve a design before it is built: a described flow, a sketch, or a clickable prototype?
3. Do command-line and developer-facing products need a smaller version of this for messages, help, and errors?

## Related proposals

- [Expert prompting in the interview](expert-interview-prompting.proposal.md) raises the design questions an owner may not think to ask.
- [Product discovery and learning](product-discovery-and-learning.proposal.md) shows where real users get stuck.
