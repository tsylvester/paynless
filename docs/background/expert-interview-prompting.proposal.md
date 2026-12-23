# Proposal: expert prompting in the interview

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements.

## Problem

The interview records only what the owner states or confirms. An owner who doesn't know that a subject exists can't state it, defer it, or send it to research, so the gap reaches the finished product with nobody having decided on it. The less experienced the owner, the more this happens.

Goal: raise what an expert in the relevant domain would ask, at the moment it bears on the core story, in a form the owner can answer with a yes.

## Existing knowns

1. **The answer mechanism exists.** [Owner records](../agents/standards/planning/planning-documents/owner-records.md) define a proposal as a drafted statement that is never a source until the owner answers it, with the answers *accepted*, *revised*, *misread*, *unwanted*, and *defect*.
2. **Proposals have two sources today:** the as-built record of existing code, and the background record. Neither helps an owner who starts from a blank page with nothing written down.
3. **The interview already offers an answer with every question** and says which part is a guess ([interview prompt](../../.cursor/commands/interview.prompt.md)).
4. **The interview is held to the core.** It asks nothing about later ideas, so expert prompts must bear on the core story too.

## Proposed solution

**Start with:** identity and access, and stored data, since the owner expects most users to meet them.

1. **A third source of proposals: domain knowledge.** Its evidence is the core story that raised it and the domain rule behind it. The owner answers it like any other proposal.
2. **One prompt list per domain, each with a trigger.** Triggers are facts about the core story: people have accounts, money moves, personal data is kept, files are uploaded, the public can reach it. A list is read only when its trigger holds.
3. **Each prompt is a consequence and an offer,** in plain words. For example: "You keep customer emails. People may ask you to delete theirs. Should they be able to do that themselves?"
4. **Prompts are ranked by the cost of missing them,** and only the costliest are asked. The rest stay proposed and hold nothing up.
5. **The mechanics stay in the standards.** A prompt list raises a decision. The domain's own topic says how to carry it out.

## Research items to resolve

1. How many prompts can an interview add before owners stop reading them and just say yes?
2. When an owner refuses a prompt with serious consequences, what is recorded, and is it raised again before release?
3. Which roles write and check a domain-knowledge proposal, given that only survey writes proposals today?

## Related proposals

Each of the other domain proposals supplies a prompt list: [identity and access management](identity-and-access-management.proposal.md), [administration and support](administration-and-support.proposal.md), [security and privacy](security-and-privacy.proposal.md), [databases and data stewardship](databases-and-data-stewardship.proposal.md), [delivery and operations](delivery-and-operations.proposal.md), [human-centered design](human-centered-design.proposal.md), and [product discovery and learning](product-discovery-and-learning.proposal.md).
