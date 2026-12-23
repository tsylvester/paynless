# Proposal: harness learning

Drafted by an agent on 2026-12-23. The owner asked for the agent's proposals to be added as proposed features. This one holds the retrospective and evals, which fit none of the others. The details below are the agent's and are not yet the owner's statements, except where the owner is named. The use case and user stories were added the same day, at the owner's request.

## Problem

The harness improves only when the owner notices a recurring fault and writes a rule for it. When a rule changes, nothing shows whether agents did better, did worse, or only read more.

Goal: repeated faults in the harness's own runs become proposed rule changes, and each rule change can be judged by measured results.

## Use case: a repeated discovery becomes a rule

The owner describes it from running the harness: catching the same issue again and again "has also repeatedly led to updates, expansions, or corrections to rules that provide the guidance preemptively so that the issue stops repeating." The owner concludes that the harness needs a method that identifies when the same issue surfaces repeatedly, so that the rules are refined to prevent it.

Three cases in one project that uses the harness show what the method has to handle:

- **Telemetry capture.** Tests in many packages each built their own capture of spans and events. Each passed where it was written, then failed at random on another operating system or test runner. The failures showed up as CI errors, an exhausted test limit, and in-folder fixes, and hardly ever as discovery reports. For about a week each was fixed locally, one package twice, until the owner had a rule and one shared package made ([telemetry capture](../agents/standards/testing/tests/telemetry-capture.md)).
- **Closed-set ordering.** A gap in a rule was fixed, and every package the rule reached was corrected in the same few hours. No later queue item names the issue.
- **Infallible constructors.** Three packages raised the same issue, and a rule was written. Six more raised it one at a time over the next two days, with no recorded sweep of the code written before the rule.

What they show:

- The same cause has different symptoms, so counting one kind of report misses it.
- A rule prevents new instances. Only a sweep ends the old ones.
- The owner has been the only memory that spans packages and sessions.

## User stories

Drafted by the agent for the owner to accept, revise, or refuse.

1. As the owner, I am told when separate problems share one cause, so that I don't have to remember every past problem to notice a pattern.
2. As the owner, I am shown why a problem repeated, with its evidence, so that I can tell a missing rule from one that was never read, was misread, or came later than the code.
3. As the owner, I accept, revise, or refuse one proposed rule change for each cause, so that agents never change the rules they work under.
4. As the owner, I have every existing instance corrected once I accept a rule, so that the same problem doesn't keep coming back one package at a time.
5. As the owner, I learn when a problem returns in work done after its rule, so that a rule that doesn't work is corrected.
6. As the owner, I have failures found outside a session, such as in CI, counted with the rest, so that a defect that appears only on another operating system or test runner is still recognized.
7. As the owner of a project that uses the harness, I can send what my project learned back to the harness without exposing the project, so that later projects start with the better rule.

## Existing knowns

1. **Evidence exists but is scattered.** Resolved [owner-queue items](../agents/process/orchestration/owner-queue.md) are deleted, with the resolution stated in a commit message or a report. Prior [handoffs](../agents/process/orchestration/handoff.md) are archived, and hold no history by design. No role reads across them.
2. **Repeated failure is already counted.** Each path carries its redispatch, validation, test, cost, and lint attempts against `loopBound`, and an exhausted count goes to the owner queue.
3. **Rules are already split and indexed** so an agent loads only what its task needs ([index](../agents/index.md)). A new rule therefore costs reading only where it is routed, and evals can measure that cost where it falls.
4. **Canaries show whether a rule was followed.** They don't show whether following it improved the result.
5. **The owner no longer handles every discovery.** [validate-discovery](../agents/process/roles/planning/validate-discovery.md) releases a routine correction without them. It judges each discovery alone, and neither records nor looks for repeats. Until this proposal is built, the owner sees a repeat only in session reports and commit messages.
6. **Limits count per path.** `loopBound` stops one path that keeps failing. It never adds up the same cause across packages, and stopping work is not the remedy for a repeat.
7. **CI has no way in.** No orchestrator source or route takes a CI result.

## Proposed solution

**Start with:** the retrospective, which can use evidence the repo already keeps. Build the evals before the rulebook grows much further.

1. **A retrospective role** reads discoveries, defects found in work already committed, exhausted retry limits, CI failures, rejected stories, and the owner's corrections. It groups the ones with a common cause and proposes one remedy for each, with its evidence. It runs when a cause appears a second time in an unrelated place, and doesn't wait for a scheduled review.
2. **A lasting record of findings,** one short line each with its cause, governing topic or none, location, how it was found, and its fix, so patterns can be found without searching commit messages.
3. **A diagnosis before a remedy.** Each reason a problem repeats has its own remedy:
   - no rule covers it: add one;
   - a rule covers it, and the role that needed it never reads it: correct the routing;
   - the rule was read and still missed: make it clearer, or add a check that catches the violation;
   - the code was written before the rule: sweep, and change no rule;
   - each package builds its own copy of the same thing: plan one shared package.
4. **A sweep with every accepted rule.** The proposal lists each existing instance, and once the owner accepts it, those are corrected as ordinary units. Single fixes continue in the meantime, unless the local fix is itself the defect, as it was for telemetry capture.
5. **A check that it worked.** An instance in work done after the rule reopens the finding.
6. **Evals:** a few small sample projects with known good outcomes, run before and after a rule change. They compare defects, rework, owner interruptions, time, and cost.
7. **Rules can be removed.** A rule that shows no benefit is proposed for removal or merging, on the same evidence.
8. **The owner decides.** No agent changes the rules it works under. It proposes, and the owner accepts, revises, or refuses.

## Research items to resolve

1. How many eval runs does it take to tell a real improvement from the normal variation between runs?
2. Which sample projects represent both languages, and both skilled and unskilled owners?
3. How can findings from someone else's use of the harness reach this repo without exposing their project, and how does an accepted rule reach the projects already using the harness?
4. How does an agent judge that different symptoms share one cause, and how often is it wrong in each direction?
5. How does a CI result enter a session, and who may start that?
6. Is a second unrelated instance the right point to act, or does it raise too many false alarms?

## Related proposals

- [Product discovery and learning](product-discovery-and-learning.proposal.md) is the same loop for the product being built.
- The evals here can judge the rules that every other proposal adds.
