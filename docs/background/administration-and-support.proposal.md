# Proposal: administration and support

Drafted by an agent on 2026-12-23. The owner raised the gap and asked for this proposal. The details below are the agent's and are not yet the owner's statements, except where the owner is named.

## Problem

The owner calls administration "the other side of IAM", and names the lack of an admin suite as a common gap in apps built by novices. Without one, the novice has to "manually resolve admin-level problems that users have instead of having the prebuilt admin switches and knobs to fix common user-facing issues."

Fixing those problems by hand usually means editing live data directly. That is slow, easy to get wrong, and leaves no record.

Goal: the person running a product can find and fix its users' common problems safely, without touching the database or the code.

## Existing knowns

1. **Nothing covers it.** No rule or template mentions admin tools, dashboards, or user support.
2. **The interview doesn't lead there.** It asks what each story needs and leaves behind, and not what happens when the story goes wrong for someone.
3. **Stories can already carry it.** The person running the product is a kind of user, so admin work can be written, planned, built, and accepted as ordinary user stories.
4. **Built code already reports what it does** ([required instrumentation](../agents/standards/code/instrumentation/required-instrumentation.md)), which gives a dashboard something to show.

## Proposed solution

**Start with:** one interview question for each core story: "When this goes wrong for someone, who fixes it, and how?" Each answer that needs a tool is offered to the owner as an admin story.

1. **Common tasks drawn from the stories:**

   | The user can... | So the admin needs to... |
   | --- | --- |
   | Sign up | find, suspend, restore, or close an account |
   | Sign in | end sessions and restart account recovery, without seeing a password |
   | Pay | refund, credit, or correct a charge |
   | Post content | review, hide, or restore it |
   | Receive messages | see whether one was sent, and resend it |

2. **Self-service first.** Where users can safely fix a problem themselves, that is better than an admin tool.
3. **A dashboard** showing whether the product is healthy, what needs attention, and how each rollout is going.
4. **Settings an admin may change** without a release, each with its limits and a way back.
5. **A support view** of one user's account and recent activity, enough to answer "what happened?"
6. **Buy or build.** An existing admin tool is considered before a custom one, on the same terms as any other dependency.

## Admin actions in the core

The owner has decided that any core story that creates user accounts also brings into the core the few admin actions needed to support those accounts.

[Owner records](../agents/standards/planning/planning-documents/owner-records.md) keep a story out of the core when the main story can still happen without it. Admin tools rarely pass that test, so without this rule they would be postponed every time. Taking up this proposal means adding the rule there as a stated exception. Every other admin story meets the usual test.

## Keeping admin tools safe

Admin tools can do the most harm of anything in a product, so they are held to more than the rest of it:

- **Narrow roles.** Support staff can do support tasks, and few people can do everything.
- **The same rules as the product.** An admin action goes through the application's own checks and never writes around them.
- **Every action is recorded:** who, what, to whom, when, and why.
- **Harmful steps are hard to do by accident.** They ask for confirmation, can be undone where possible, and show how many people they affect.
- **Viewing as a user is limited.** It needs a reason, expires, is recorded, and can't be used to act as that person unless the product truly needs it.
- **Stronger sign-in** for every admin account.

## Research items to resolve

1. Which admin actions are the few that every product with accounts needs from the start?
2. When should admin tools be a separate application, and when a protected part of the product?
3. How does the owner recover when they lose access to the only admin account?

## Related proposals

- [Identity and access management](identity-and-access-management.proposal.md) decides who is an admin and what each admin role may do.
- [Delivery and operations](delivery-and-operations.proposal.md) supplies the health signals and the flags that an admin watches and changes.
- [Databases and data stewardship](databases-and-data-stewardship.proposal.md) limits direct access to live data, which these tools make rarer.
- [Expert prompting in the interview](expert-interview-prompting.proposal.md) carries the question that finds the admin stories.
