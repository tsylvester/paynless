# Proposal: delivery and operations

Drafted by an agent on 2026-12-23. The owner asked for it to be added as a proposed feature. The details below are the agent's and are not yet the owner's statements, except where the owner is named.

## Problem

The flow ends when the owner accepts a story. Getting the product to its users, keeping it running, and recovering when it breaks are left to the owner, with no rules to follow. An unskilled owner can finish with a working application and no safe way to run it.

Goal: every core story reaches a real environment by a repeatable route, with a tested way back and a signal that shows whether it is healthy.

## Existing knowns

1. **Reaching users is already a story.** [Owner records](../agents/standards/planning/planning-documents/owner-records.md) make putting the product in its users' hands a story of its own, and part of the core.
2. **Publishing stays with the owner.** The [end-to-end test](../agents/standards/testing/scopes/e2e.md) topic names publishing a release as a step no test can take.
3. **Deployment is planned but has no standard.** The technical approach has a Deployment section, product requirements have a Release Plan, and technical requirements have DevOps Tooling. No standards topic says what a good one holds.
4. **Built code already reports what it does.** [Required instrumentation](../agents/standards/code/instrumentation/required-instrumentation.md) covers boundary calls, effects, outcomes, and reached limits. Nothing says who reads it or what they do next.
5. **Checks run inside an agent session.** The repo has no GitHub workflows, so nothing runs them on a push or a pull request.
6. **Feature flags and partial rollouts are missing,** as the owner has noted. No topic or template mentions them, for limiting risk or for A/B testing.

## Proposed solution

**Start with:** a delivery standard with three demands for every core story: a repeatable route to a real environment, a rollback that has been tried, and a visible health signal.

1. **A delivery topic** covering environments, configuration and secrets per environment, build once and promote the same artifact, staged release, and rollback.
2. **Checks on every push,** running the same commands the allowlist already binds, so a change made outside an agent session meets the same bar.
3. **An operations topic** covering health signals, alerts that name an action, a short runbook for each likely failure, and a blameless review after an incident.
4. **Weight that fits the product.** A command-line tool needs a versioned release and a way to go back. A hosted service with users needs all of it.
5. **The owner releases.** Agents prepare and prove a release, and the owner decides when it goes out.
6. **Feature flags and gradual rollout,** framed below.

## Feature flags and gradual rollout

A flag lets finished code be deployed while its feature is still off. The feature can then reach a few people first, and be turned off without another release.

- **Kinds.** A *release* flag brings a feature in gradually. An *off switch* disables a risky part in an emergency. An *experiment* flag compares versions. Who is allowed to do something is an access rule and never a flag.
- **Rollout in steps:** the owner, then a small share of users, then wider, then everyone. Each step states the health signals that must hold, how long to wait, and what turns the feature off.
- **Every flag is declared** with its kind, purpose, owner, safe setting, and removal date. If the flag service can't be reached, the safe setting applies.
- **One decision, one place.** A flag is read through an injected port and passed inward as a typed value. The same person gets the same answer each time.
- **Acceptance comes before rollout.** The owner has decided that a story is accepted when it works behind its flag. The rollout is tracked separately, so a slow one doesn't hold up the stories that depend on it.
- **Progress is tracked outside the repo.** The owner or maintainer watches a rollout on their telemetry dashboard, and widens it or turns it off in the flag service or an admin screen. The repo holds only the plan: the steps, the signals that must hold, and the removal date.
- **Both sides are tested** for as long as both can run, and stored data works with either.
- **Flags are removed.** Once a rollout or experiment ends, the flag and the losing path are reported for removal, as other unneeded code is.
- **Weight that fits.** A product with one user needs none of this.

## Research items to resolve

1. Which delivery targets should the first version support, and which can be described without naming a vendor?
2. How does a delivery run fit the terminal policy, which denies agents installs and changes outside the repo?
3. How is a rollback proven when the release also changed stored data?
4. Should flags use an existing service or library, or the product's own configuration, and at what size does that change?
5. How do flags fit the rule that a value is supplied or refused, never defaulted, when a safe setting is needed during an outage?

## Related proposals

- [Databases and data stewardship](databases-and-data-stewardship.proposal.md) owns migrations, backups, and restores, which a rollback depends on.
- [Product discovery and learning](product-discovery-and-learning.proposal.md) reads the signals this one makes visible, and designs the experiments that flags here deliver.
- [Identity and access management](identity-and-access-management.proposal.md) owns permissions, which flags never stand in for.
- [Security and privacy](security-and-privacy.proposal.md) covers telling users when an incident exposes their data.
