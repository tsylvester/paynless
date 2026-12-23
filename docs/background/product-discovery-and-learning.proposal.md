# Proposal: product discovery and learning from use

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements.

## Problem

Planning states what the product is worth and how success will be measured. Nothing requires a cheap test of the riskiest assumption before a full build, and nothing compares the finished product with its success metrics afterwards. A product can be built well and still be the wrong one.

Goal: the riskiest assumption is tested before the work that rests on it, and evidence from real use comes back to the owner as proposed changes.

## Existing knowns

1. **Order already favors risk.** The [story book](../templates/planning/parenthesis_story_book.md) closes first the story that tests the most defining assumptions. That test comes only after the story is built.
2. **Unknown methods become research.** Research settles how an outcome can be reached, and is not aimed at whether anyone wants it.
3. **Success metrics are planned in full:** north star, indicators, guardrails, data sources, cadence, ownership, and escalation. Later planning documents read them, and no role compares them with results.
4. **User reports have a route.** The [interview](../agents/process/roles/document/interview.md) takes a report the owner passes on and turns it into a rejected story or a story change. Nothing gathers reports or finds patterns in them.
5. **Not every project needs this.** For this repo's own concept, the owner answered "Not relevant" to questions on finances, representative-user validation, and competing products.

## Proposed solution

**Start with:** an `observe` role that compares evidence from use with the success metrics and drafts proposals.

1. **The observe role** reads the evidence the owner makes available, such as usage figures, errors, and user reports. It sets that beside the success metrics and each story's intended outcome, then drafts proposals with their evidence. The owner answers them as any other.
2. **A riskiest-assumption step** before the chain builds on it: name the assumption, the cheapest test that could prove it wrong, and the result that would change the plan.
3. **An outcome for each story,** stated before it is built, so that later evidence has something to be compared with.
4. **A record of what was learned,** including ideas tested and dropped, so none is proposed again without new evidence.
5. **A project kind chosen in the interview,** such as personal tool, open-source utility, or commercial product. It sets which business questions and documents apply, and becomes part of the product's [application profile](application-profiles.proposal.md) if that proposal is taken up.
6. **Privacy first.** Evidence is gathered in total rather than by person wherever that is enough, and identifies nobody in the repo.
7. **Experiments, including A/B tests,** framed below.

## Experiments

An A/B test shows different versions to similar groups at the same time, to learn which one serves them better.

- **Decided before it starts:** the question, the one measure that decides it, the measures that must not get worse, how many people it needs, and when it ends.
- **Fair groups.** People are assigned at random and stay in the same group.
- **It ends in a decision:** keep, drop, or test something else. The result is recorded even when it shows no difference.
- **Only with enough users.** With few, a gradual rollout, interviews, or watching people use the product teaches more than an A/B test that can't reach an answer.
- **Fair to the people in it.** No experiment hides a safety, privacy, or price change from those it affects.

## Research items to resolve

1. How does evidence reach the repo: files the owner exports, or a connection to the running product?
2. How much evidence is enough to support a proposal in a product with few users?
3. Which planning documents can each kind of project leave out without weakening the ones that read them?

## Related proposals

- [Delivery and operations](delivery-and-operations.proposal.md) supplies the signals from the running product, and the feature flags that put an experiment in front of users.
- [Harness learning](harness-learning.proposal.md) applies the same loop to the harness itself.
