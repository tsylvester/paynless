# Proposal: harness learning

Drafted by an agent on 2026-12-23. The owner asked for the agent's proposals to be added as proposed features. This one holds the retrospective and evals, which fit none of the others. The details below are the agent's and are not yet the owner's statements.

## Problem

The harness improves only when the owner notices a recurring fault and writes a rule for it. When a rule changes, nothing shows whether agents did better, did worse, or only read more.

Goal: repeated faults in the harness's own runs become proposed rule changes, and each rule change can be judged by measured results.

## Existing knowns

1. **Evidence exists but is scattered.** Resolved [owner-queue items](../agents/process/orchestration/owner-queue.md) are deleted, with the resolution stated in a commit message or a report. Prior [handoffs](../agents/process/orchestration/handoff.md) are archived, and hold no history by design. No role reads across them.
2. **Repeated failure is already counted.** Each path carries its redispatch, validation, test, cost, and lint attempts against `loopBound`, and an exhausted count goes to the owner queue.
3. **Rules are already split and indexed** so an agent loads only what its task needs ([index](../agents/index.md)). A new rule therefore costs reading only where it is routed, and evals can measure that cost where it falls.
4. **Canaries show whether a rule was followed.** They don't show whether following it improved the result.

## Proposed solution

**Start with:** the retrospective, which can use evidence the repo already keeps. Build the evals before the rulebook grows much further.

1. **A retrospective role** reads validation findings, exhausted retry limits, rejected stories, and the owner's corrections. It groups the ones with a common cause and proposes one rule change for each, with its evidence.
2. **A lasting record of findings,** one short line each with its kind, role, and governing topic, so patterns can be found without searching commit messages.
3. **Evals:** a few small sample projects with known good outcomes, run before and after a rule change. They compare defects, rework, owner interruptions, time, and cost.
4. **Rules can be removed.** A rule that shows no benefit is proposed for removal or merging, on the same evidence.
5. **The owner decides.** No agent changes the rules it works under. It proposes, and the owner accepts, revises, or refuses.

## Research items to resolve

1. How many eval runs does it take to tell a real improvement from the normal variation between runs?
2. Which sample projects represent both languages, and both skilled and unskilled owners?
3. How can findings from someone else's use of the harness reach this repo without exposing their project?

## Related proposals

- [Product discovery and learning](product-discovery-and-learning.proposal.md) is the same loop for the product being built.
- The evals here can judge the rules that every other proposal adds.
