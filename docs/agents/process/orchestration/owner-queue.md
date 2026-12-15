# The owner queue ledger

Part of [Orchestration](../orchestration.md).

The owner queue is a ledger on disk: one file per item at `docs/owner-queue/<id>.md`, where `<id>` is a kebab-case name for the item. It holds everything that waits on the owner, in both views, and it is how such an item crosses a session end and the [line between planning and building](planning-building-line.md). A route "to the owner queue" anywhere in these topics writes an item here.

## An item

Each item states:

- **Kind:** a question, a decision, a discovery report, a proposed correction, a live adapter drift, a pending dependency-map loop pass, or a stale chain document recorded in the build view.
- **Source:** the run and its role and selection, with its report quoted verbatim.
- **Blocks:** each unit, document, research area, or path the item holds.
- **Status:** `open`; `released` (a proposed correction the owner has released); `answered`; or `awaiting research <area>`.
- **Resolution:** what resolved it, once resolved.

## Writing it

- The orchestrator ([orchestrate](../roles/orchestrators/orchestrate.md) or [orchestrate-planning](../roles/orchestrators/orchestrate-planning.md)) creates an item for each route to the owner queue, and amends an item as its status changes or a later commit bears on what it blocks. This, with the [handoff](handoff.md), is the one exception to the orchestrator authoring no content ([Orchestrator mode](../modes/orchestrator.md)).
- The owner may edit any item, and releases a proposed correction by setting its status to `released`.
- An item is deleted only when it is resolved, in the commit that resolves it, with its resolution stated in that commit's message. An item is never deleted to clear the queue.

## Reading it

- The walk still derives readiness from the committed graph and the planning documents. The ledger adds one rule: a path an open item names under **Blocks** is held while that item is open. A `released` correction is ready for [correction](../roles/planning/correction.md), which applies the item's proposed update.
- When a path would be ready but for an open item that is a question or decision, the orchestrator asks the owner, with an in-turn question while every other run continues, whether they want to answer it now. An answer is taken as an [interview](../roles/document/interview.md) turn.
- When the owner cannot answer it, the interview turn opens a research question for it, as [interview](../roles/document/interview.md) states, and the item's status becomes `awaiting research <area>`. The item resolves when that area concludes, in whichever session that happens.
