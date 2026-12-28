<!-- Template: background_reading.md -->
<!-- The rules of this record are in docs/agents/standards/planning/planning-documents/background.md. -->
# harness-learning.proposal.md

**Document:** `docs/background/harness-learning.proposal.md` (whole, 79 lines)
**Surveyed commit:** `f415508d`

{{#section:gist}}
## Gist
<!-- In a few sentences: what the document wants the product to be, and how settled it sounds. -->
This proposal wants the agent harness to detect recurring faults across packages, sessions, and CI runs, diagnose why each fault repeated, propose owner-approved rule changes (plus sweeps of existing instances and removal of unhelpful rules), and evaluate rule changes with measured sample-project evals. It sounds exploratory and unsettled: it was drafted by an agent on 2026-12-23 as proposed features not yet adopted by the owner, except for the owner's quoted observation that repeated discoveries have driven preemptive rule updates and that the harness needs a method to spot repeats.
{{/section:gist}}

{{#section:statements}}
## Statements
<!-- One row per claim. Kind is `want`, `limit`, `design`, `claim`, or `question`. -->
| ID | Kind | What it says | Where |
| --- | --- | --- | --- |
| `BG-HARNESS-LEARNING-01` | `claim` | Currently, the harness improves only when the owner notices a recurring fault and writes a rule for it, and when a rule changes, nothing shows whether agents did better, did worse, or only read more. | Problem |
| `BG-HARNESS-LEARNING-02` | `want` | Repeated faults in the harness's own runs become proposed rule changes, and each rule change can be judged by measured results. | Problem |
| `BG-HARNESS-LEARNING-03` | `want` | Attributed to the owner: the harness needs a method that identifies when the same issue surfaces repeatedly, so that rules are refined preemptively to prevent it from repeating. | Use case: a repeated discovery becomes a rule |
| `BG-HARNESS-LEARNING-04` | `claim` | In one project using the harness, three cases (telemetry capture, closed-set ordering, and infallible constructors) showed that: the same cause has different symptoms so counting one kind of report misses it; a rule prevents new instances while only a sweep ends old ones; and the owner has been the only memory spanning packages and sessions. | Use case: a repeated discovery becomes a rule |
| `BG-HARNESS-LEARNING-05` | `want` | Tell the owner when separate problems share one cause, so the owner does not have to remember every past problem to notice a pattern. | User stories (#1) |
| `BG-HARNESS-LEARNING-06` | `want` | Show the owner why a problem repeated, with its evidence, so the owner can tell a missing rule from one that was never read, was misread, or came later than the code. | User stories (#2) |
| `BG-HARNESS-LEARNING-07` | `limit` | No agent changes the rules it works under; agents only propose, and the owner accepts, revises, or refuses one proposed rule change for each cause. | User stories (#3); Proposed solution (#8) |
| `BG-HARNESS-LEARNING-08` | `want` | Once the owner accepts a rule, have every existing instance corrected so the same problem does not keep returning one package at a time. | User stories (#4) |
| `BG-HARNESS-LEARNING-09` | `want` | Inform the owner when a problem returns in work done after its rule, so an ineffective rule is corrected. | User stories (#5) |
| `BG-HARNESS-LEARNING-10` | `want` | Count failures found outside a session, such as in CI, alongside in-session failures, so defects appearing only on another operating system or test runner are still recognized. | User stories (#6) |
| `BG-HARNESS-LEARNING-11` | `want` | A project owner using the harness can send what their project learned back to the harness so later projects start with the better rule. | User stories (#7) |
| `BG-HARNESS-LEARNING-12` | `limit` | Sending project learnings back to the harness must not expose the project. | User stories (#7) |
| `BG-HARNESS-LEARNING-13` | `claim` | Evidence exists but is scattered: resolved owner-queue items are deleted (with resolutions stated in commit messages or reports), prior handoffs are archived with no history by design, and no role reads across them. | Existing knowns (#1) |
| `BG-HARNESS-LEARNING-14` | `claim` | Repeated failure is already counted per path (redispatch, validation, test, cost, and lint attempts against `loopBound`), and an exhausted count goes to the owner queue; `loopBound` never aggregates the same cause across packages, and stopping work is not the remedy for a repeat. | Existing knowns (#2, #6) |
| `BG-HARNESS-LEARNING-15` | `claim` | Rules are already split and indexed so an agent loads only what its task needs; a new rule therefore costs reading only where it is routed, and evals can measure that cost where it falls. | Existing knowns (#3) |
| `BG-HARNESS-LEARNING-16` | `claim` | Canaries show whether a rule was followed, not whether following it improved the result. | Existing knowns (#4) |
| `BG-HARNESS-LEARNING-17` | `claim` | The owner no longer handles every discovery because `validate-discovery` releases routine corrections without the owner, judging each discovery alone and neither recording nor looking for repeats; until this proposal is built, the owner sees repeats only in session reports and commit messages. | Existing knowns (#5) |
| `BG-HARNESS-LEARNING-18` | `claim` | CI has no way in: no orchestrator source or route takes a CI result. | Existing knowns (#7) |
| `BG-HARNESS-LEARNING-19` | `design` | Start with the retrospective (which can use evidence the repo already keeps), and build the evals before the rulebook grows much further (vague on what threshold counts as "grows much further"). | Proposed solution (Start with) |
| `BG-HARNESS-LEARNING-20` | `design` | Add a retrospective role that reads discoveries, defects found in committed work, exhausted retry limits, CI failures, rejected stories, and owner corrections; groups those with a common cause; proposes one remedy per cause with evidence; and runs when a cause appears a second time in an unrelated place rather than waiting for a scheduled review. | Proposed solution (#1) |
| `BG-HARNESS-LEARNING-21` | `design` | Keep a lasting record of findings, one short line each with its cause, governing topic or none, location, how it was found, and its fix, so patterns can be found without searching commit messages. | Proposed solution (#2) |
| `BG-HARNESS-LEARNING-22` | `design` | Diagnose why a problem repeated before choosing a remedy: missing rule → add one; unread covering rule → fix routing; read-and-missed rule → clarify or add a check; pre-rule code → sweep without changing rules; duplicated package implementations → plan one shared package. | Proposed solution (#3) |
| `BG-HARNESS-LEARNING-23` | `design` | Include a sweep with every accepted rule: the proposal lists each existing instance, and once accepted those are corrected as ordinary units; single fixes continue in the meantime unless the local fix is itself the defect (as in telemetry capture). | Proposed solution (#4) |
| `BG-HARNESS-LEARNING-24` | `design` | Check that a rule worked by reopening the finding if an instance occurs in work done after the rule. | Proposed solution (#5) |
| `BG-HARNESS-LEARNING-25` | `design` | Run evals using a few small sample projects with known good outcomes before and after a rule change, comparing defects, rework, owner interruptions, time, and cost (vague on exact project count, size, and pass/fail criteria). | Proposed solution (#6) |
| `BG-HARNESS-LEARNING-26` | `want` | Rules can be removed: a rule that shows no benefit is proposed for removal or merging, on the same evidence. | Proposed solution (#7) |
| `BG-HARNESS-LEARNING-27` | `question` | How many eval runs does it take to tell a real improvement from the normal variation between runs? | Research items to resolve (#1) |
| `BG-HARNESS-LEARNING-28` | `question` | Which sample projects represent both languages, and both skilled and unskilled owners? (Vague: the document does not name which two languages are meant.) | Research items to resolve (#2) |
| `BG-HARNESS-LEARNING-29` | `question` | How can findings from someone else's use of the harness reach this repo without exposing their project, and how does an accepted rule reach the projects already using the harness? | Research items to resolve (#3) |
| `BG-HARNESS-LEARNING-30` | `question` | How does an agent judge that different symptoms share one cause, and how often is it wrong in each direction? | Research items to resolve (#4) |
| `BG-HARNESS-LEARNING-31` | `question` | How does a CI result enter a session, and who may start that? | Research items to resolve (#5) |
| `BG-HARNESS-LEARNING-32` | `question` | Is a second unrelated instance the right point to act, or does it raise too many false alarms? | Research items to resolve (#6) |
| `BG-HARNESS-LEARNING-33` | `claim` | The evals proposed here can judge the rules that every other proposal adds. | Related proposals |
{{/section:statements}}

{{#section:internal_conflicts}}
## Contradicts Itself
<!-- Statements above that cannot both hold, by identifier. -->
None. (`BG-HARNESS-LEARNING-20` proposes triggering on a second unrelated instance, while `BG-HARNESS-LEARNING-32` explicitly leaves that trigger open as a research question rather than contradicting it.)
{{/section:internal_conflicts}}

{{#section:set_aside}}
## Not Read For
<!-- What the document holds that bears on no product decision, by heading, so that nothing is left out silently. -->
- Header / intro paragraph: drafting provenance (drafted by an agent on 2026-12-23 at the owner's request, scope note that retrospective and evals fit none of the other proposals, attribution disclaimer, and note that the use case and user stories were added the same day).
- `Use case: a repeated discovery becomes a rule`: specific narrative details of the three historical project incidents (telemetry capture, closed-set ordering, infallible constructors) beyond the lessons captured in `BG-HARNESS-LEARNING-04`.
- `User stories`: intro disclaimer ("Drafted by the agent for the owner to accept, revise, or refuse.").
- `Related proposals`: cross-reference noting that `product-discovery-and-learning.proposal.md` is the same loop for the product being built.
{{/section:set_aside}}
