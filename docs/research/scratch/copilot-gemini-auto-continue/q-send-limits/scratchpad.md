# Q-SEND-LIMITS Scratchpad

- **Area:** `copilot-gemini-auto-continue`
- **Backward-chain step:** Step 1 — automatic continuation
- **Question as now bounded:** derive failure identity and deduplication that collapse a multi-event error burst, authorize at most one `Continue` for that failure, and do not authorize a send for recovery or a running turn.
- **Record status:** the state/transition construction is derived; its mapping from a local error episode to a semantic harness failure remains conditional for the precise reasons below.

## Changed premise and reopening

The owner's post-framing premise is authoritative: R-SEND-LIMITS now requires one send per failure with no consecutive-send cap and no cap-reset lifecycle. The continued agent owns its own halt conditions; this capability only steps it past the harness bug. This changed premise reopens the stale cap/reset language in notebook Step 1 and Q-SEND-LIMITS. No such mechanism is proposed or evaluated here.

The notebook has no settled, candidate, excluded, or evidence entries. Its backward chain and queue are therefore framing, not settled research results. The critical path's Step 1 wording is stale for the same changed premise. This run does not edit either document.

## Scope boundary

This scratchpad answers only failure identity, deduplication state, and send authorization. It does not choose a submission command, map a hook session to a chat, establish VS Code event emission, or derive the quiet period. Those remain with Q-CHAT-SUBMISSION, Q-SESSION-SAFETY, Q-VSCODE-HOOK-EVENTS, Q-SESSION-END, and Q-FAILURE-VS-RECOVERY. In particular, the traces below are required state-machine behavior, not claims that VS Code has already been observed to supply the inputs.

## Evidence examined

### E-Q-SEND-LIMITS-HOOK-PAYLOADS

- **Exact source:** `github/docs`, `content/copilot/reference/hooks-reference.md`, GitHub versioned tree `c9bd77a9`. The fetched result exposed this short identifier, not the full SHA.
- **Source URL:** https://github.com/github/docs/blob/c9bd77a9/content/copilot/reference/hooks-reference.md
- **Captured text:** [q-send-limits-github-docs-hooks-reference-c9bd77a9.txt](../../../papers/q-send-limits-github-docs-hooks-reference-c9bd77a9.txt).
- **Level:** **reviewed**, scoped to the captured event-table and payload passages. Direct full-page retrieval was unavailable in the background permission environment; this is not a whole-document review.
- **Passages examined:** scope and payload formats; the `errorOccurred` event meaning and camelCase/VS Code-compatible payload; the `userPromptSubmitted`, `preToolUse`, and `postToolUse` event meanings and payloads; the `sessionEnd` meaning and payload; and the `agentStop` payload.

### What the source itself claims

1. `errorOccurred` fires when "[a]n error occurs during execution." The examined text does not say that one event equals one turn or one semantic failure.
2. The captured `errorOccurred` schema contains `sessionId`, `timestamp`, `cwd`, structured error details, `errorContext`, and `recoverable`. None of the shown fields is a failure identifier, turn identifier, event identifier, or causal parent identifier.
3. The captured activity schemas also carry session and timestamp data. `userPromptSubmitted` means that the user submitted a prompt; `preToolUse` and `postToolUse` bracket tool execution. Their shown payloads likewise do not supply a semantic failure identifier.
4. `agentStop` is documented as the main agent finishing a turn, whereas `sessionEnd` is documented as session termination. These are distinct documented meanings.
5. The source describes CLI and cloud hooks and a VS Code-compatible payload format. It does not, from the captured passages alone, establish which events VS Code emits for this Gemini failure or whether an extension-issued `Continue` produces `userPromptSubmitted`.

### Established area inputs, which are narrower than the hook payloads

R-ERROR-SIGNAL retains only `{ sessionId, timestamp }` for each qualifying error. R-ACTIVITY-SIGNAL retains each session's last activity time from the admitted activity hooks. Even though the source error payload contains message details, the established recording rule does not retain them as an identity. The construction below therefore may not silently rely on error text, stack, `recoverable`, `agentStop`, `sessionEnd`, a transcript, or a prompt-correlation field.

## Deductions, separate from the source claims

### Three identities must not be conflated

1. **Signal-record identity** distinguishes two appended records so that a file follower does not consume one append repeatedly. A durable append cursor can supply this local identity even when two records have the same `{ sessionId, timestamp }` payload.
2. **Operational episode identity** groups all qualifying error records that the local state machine currently considers one unresolved burst. A fresh opaque identifier can supply this identity; a timestamp cannot.
3. **Semantic failure identity** states that two error observations belong to the same actual failed agent turn, or that two observations are genuinely successive failures. Neither established signal carries this causal identity.

The proposed state machine can prove deduplication for the second kind. It cannot thereby claim proof for the third.

### Indistinguishability after a send

Consider one recorded sequence: failure episode `f1` becomes quiet, the extension sends `Continue`, and a later qualifying error append `e2` for the same session is then observed. The established records can be identical under both of these interpretations:

- **Late duplicate:** `e2` is another error observation from the original harness failure, delivered after the quiet classifier and send. A second send would violate once-per-failure.
- **Successive failure:** the submitted `Continue` began a new attempt and `e2` is that attempt's genuine failure. Suppressing `e2` would prevent the required continuation for that new failure.

A timestamp orders the observations; it does not choose between these causal interpretations. An activity timestamp, including one associated with the submitted prompt, still supplies no causal parent for `e2`. Therefore any deterministic rule using only these records must either admit a possible duplicate in the first interpretation or suppress a genuine new failure in the second. This is the precise semantic-deduplication gap.

### What a durable claim proves

Within one operational episode, an atomic durable transition from `Open(f)` to `Claimed(f)` can be the sole authorization to invoke submission. If every other transition is forbidden from invoking submission, and a restarted process never invokes submission for an inherited `Claimed(f)`, then there is at most one invocation for `f`, including across an extension-host restart. This is a deduction about the proposed composition, not a claim that the current signals or an existing extension already provide that store.

The crash cost is asymmetric: persisting the claim before the external invocation can produce zero sends when the process crashes between claim and invocation, but post-send recording can produce two sends after a crash. Because the question asks for at most one send per failure, the construction chooses the conservative first outcome.

## Candidate C-Q-SEND-LIMITS-DURABLE-EPISODE

### Source and mechanism

This is a proposed composition derived from R-ERROR-SIGNAL, R-ACTIVITY-SIGNAL, R-FAILED-TURN, the changed R-SEND-LIMITS, and E-Q-SEND-LIMITS-HOOK-PAYLOADS. It is not an upstream algorithm claim.

Assign a fresh opaque `failureId` when a qualifying error arrives while no episode is open. Keep that identifier through repeated errors and quiet-period reevaluation. Serialize each session's transitions and persist a durable claim immediately before the sole submission invocation. Close a recovered episode without sending. After a sent or otherwise closed episode, a later qualifying error opens a new opaque episode. No error timestamp, error count, or message similarity is used as identity.

### Assumptions

- **A1 — Ordered consumption:** appended signal records are consumed in append order, and the append cursor is persisted atomically with the state transition that consumes the record. Hook payload timestamps need not be unique.
- **A2 — Conservative classification:** Q-FAILURE-VS-RECOVERY supplies the burst-end predicate, a quiet period longer than the established retry and hook-free running intervals, and the running-versus-failed decision. A timer firing alone is not enough unless that predicate is satisfied.
- **A3 — Atomic local authority:** one per-session state writer can compare the current episode and activity/error watermarks and persist `Claimed(f)` atomically. The claim survives extension-host restart.
- **A4 — Submission boundary:** Q-CHAT-SUBMISSION and Q-SESSION-SAFETY supply a confirmed destination and an invocation that submits to the existing chat. The deduplication rule controls how often it invokes that mechanism, not whether the mechanism itself works.
- **A5 — Episode/failure correspondence:** semantic once-per-failure additionally requires that no error from an old failure can arrive after that episode closes, and that each genuine successive failure appears after the preceding episode closes. A5 is not established by the current signals.

### Participants and lifecycle custody

| Participant | What it holds or does at each lifecycle event |
| --- | --- |
| Error hook | Appends the R-ERROR-SIGNAL record. It does not assign failure identity or authorize a send. |
| Activity hook | Updates the session activity record. It does not close a turn or authorize a send by itself. |
| Signal follower | Holds the durable append cursor; consumes each append once; serializes error/activity records into per-session transitions. |
| Episode state | Holds `Idle`, `Open(f)`, `Claimed(f)`, or `Closed(f, outcome)` plus the error/activity watermarks needed for classification. `f` contains the opaque `failureId`, not a send allowance. |
| Failure classifier | Reads an unchanged `Open(f)` snapshot and the quiet-period inputs; returns eligible only when the ended-burst, no-later-activity, and not-running conditions all hold. |
| Durable state store | Atomically persists cursor updates and state transitions; alone changes `Open(f)` to `Claimed(f)`; restores state after restart. |
| Sender | Is invoked only for a newly persisted `Claimed(f)`; performs the single submission attempt; records the sent outcome when the invocation returns. It never retries an uncertain inherited claim. |
| Continued agent | Owns all subsequent task-specific halt conditions. No participant in this bridge replaces them. |

## Exact state and transition rule

### State

For each `sessionId`, persist one of:

- `Idle`: no qualifying error episode has been opened;
- `Open(f)`: an unsent episode holds its opaque ID, first/last error watermarks, latest activity watermark, and classifier deadline;
- `Claimed(f)`: the durable sole-send authorization exists, but the submission outcome is not yet recorded;
- `Closed(f, outcome)`: `outcome` is `recovered`, `sent`, `submission-failed`, or `uncertain`; the episode can never authorize another invocation.

The follower also persists its signal-file append cursor. All per-session error, activity, timer, and send-completion transitions pass through one serialized writer. Different sessions have independent state.

### Transitions

1. **Qualifying error `e(s, t)` in `Idle` or `Closed(f0, outcome0)`:** create a unique opaque `f1`; enter `Open(f1)` with first and last error watermarks at `t`; initialize its deadline from the classifier; advance the cursor in the same durable transaction. Do not send.
2. **Qualifying error `e(s, t)` in `Open(f1)`:** retain `f1`, move the last-error watermark, recompute the deadline, and clear any prior eligibility. This is the burst-collapse rule. Do not send.
3. **Activity `a(s, t)`:** update the session activity watermark. If state is `Open(f1)` and this activity is later than `f1`'s last error on the classifier's common time basis, enter `Closed(f1, recovered)` and cancel its timer. Otherwise remain in the current state. No activity transition sends.
4. **Timer or state reevaluation in `Open(f1)`:** authorize only if the snapshot still satisfies `BurstEnded(f1) AND QuietDeadlineReached(f1, now) AND NoActivityLaterThanLastError(f1) AND NotRunning(s)`. The quiet deadline and both predicates use Q-FAILURE-VS-RECOVERY's common time basis and established windows. If any conjunct is false, do nothing.
5. **Claim:** atomically compare that the state is still `Open(f1)` with the same error/activity watermarks and change it to `Claimed(f1)`. A failed comparison performs no invocation. Only the worker that won this exact transition may invoke the selected submission mechanism, and it may do so only once.
6. **Submission return:** record `Closed(f1, sent)` for a confirmed submission or `Closed(f1, submission-failed)` for a known non-submission. Neither outcome reopens `f1`. A known non-submission is not blindly retried because this bridge has no idempotent submission key.
7. **Signal arriving while a sender owns `Claimed(f1)`:** queue it in the serialized follower until the send outcome is recorded; then consume it under the applicable `Closed` transition. This gives a deterministic local order, but does not prove the external causal order; see the residual race below.
8. **Restart:** restore the cursor and every state. Resume `Open(f1)` classification. Never invoke for a restored `Claimed(f1)`; change it to `Closed(f1, uncertain)` because the crash could have occurred on either side of the external invocation. Preserve every `Closed` outcome. Resume following at the persisted cursor.
9. **Later error after closure:** apply transition 1 and create a fresh episode. This is what permits successive genuine failures to each produce one send without reusing an old authorization.

### Why the local invariant holds

The only edge reaching submission is the atomic `Open(f) -> Claimed(f)` edge. That edge occurs once for a given opaque `f`; no edge returns that `f` to `Open`, and restart consumes rather than reexecutes an uncertain claim. Repeated error events only mutate `Open(f)`, while cursor replay is consumed no more than once. Therefore the composition yields at most one submission invocation per **local episode**, assuming A1–A4.

## Required traces

`E` is a qualifying error append, `A` an admitted activity append, `T` a timer evaluation, and `S` one submission invocation. Sends are counted only as illustrations of that trace, not as stored allowances.

### 1. Repeated error events in one burst

| Observation | Resulting transition | Invocations |
| --- | --- | --- |
| `E1(s, t1)` in `Idle` | `Open(f1)` | 0 |
| `E2(s, t2)` | `Open(f1)`, last error/deadline updated | 0 |
| `E3(s, t3)` with the same timestamp as `E2` | Still `Open(f1)`; the cursor, not the timestamp, distinguishes consumption of the append | 0 |
| `T` before the revised quiet deadline | No transition | 0 |
| `T` after burst end and quiet, with no later activity and no running turn | Atomic `Open(f1) -> Claimed(f1)`, then `S`, then `Closed(f1, sent)` | 1 |
| File follower restart and cursor replay check | Already consumed appends are not reprocessed; `f1` stays closed | 1 |

### 2. One failed turn

`Idle --E--> Open(f1) --T: all eligibility conjuncts true--> Claimed(f1) --S--> Closed(f1, sent)`.

There is exactly one invocation. A duplicate local timer after closure has no transition and cannot invoke again. If the submission mechanism reports that it did not submit, the outcome is `submission-failed`, with no blind retry for `f1`.

### 3. Recovered retry

`Idle --E1--> Open(f1) --A1 later than E1--> Closed(f1, recovered) --T--> Closed(f1, recovered)`.

The invocation count is zero. Subsequent `preToolUse` or `postToolUse` activity does not reopen `f1`. If a genuinely new qualifying error is subsequently observed, it opens `f2`; its own later activity and quiet classification decide that separate episode.

### 4. Turn still running

**Observed activity case:** `Open(f1)` receives `A1` after its last error before the quiet deadline and closes as `recovered`; no timer can authorize a send. If no error has occurred, activity in `Idle` never creates an episode.

**Hook-free interval case:** `T` may reach the provisional time deadline, but `NotRunning(s)` is false under the conservative classifier, so the state remains `Open(f1)` and there is no invocation. Later activity closes the episode or a later error moves its deadline. This trace states the required behavior; until Q-FAILURE-VS-RECOVERY establishes that classifier, the established timestamps alone do not prove it for every running model call.

### 5. Successive genuine failures

1. `E1` opens `f1`; repeated `E1a` retains `f1`; successful eligibility and claim lead to one `S1` and `Closed(f1, sent)`.
2. Activity associated with the continued attempt does not reopen `f1`.
3. A later `E2` in that closed state creates `Open(f2)`; repeated `E2a` retains `f2`.
4. After independent burst-end, quiet, and not-running classification, the claim for `f2` leads to one `S2` and `Closed(f2, sent)`.

Each operational episode has one invocation, and `f1` is never reused for `f2`. The conclusion depends on the interpretation that `E2` is genuinely successive rather than a late observation from `f1`.

### 6. Crash windows

- Crash after `Claimed(f1)` is persisted but before invocation: restart records `uncertain` and does not invoke; the trace has zero sends.
- Crash after invocation but before the outcome is recorded: restart likewise records `uncertain` and does not invoke again; the trace has at most one send, but the actor cannot prove whether the user-visible message was submitted.
- Crash while consuming an error/activity append: the atomic cursor-plus-state transaction either consumes both or neither, so replay cannot apply half a transition.

### 7. Ambiguous late-error countertrace

After `Closed(f1, sent)`, a late error belonging semantically to `f1` is indistinguishable in the established records from the first error of a genuine `f2`. Transition 9 must create a fresh local episode and can therefore produce a second invocation in the late-duplicate interpretation. This countertrace is why the local invariant must not be restated as proven semantic once-per-failure.

## Candidate costs and examined cases

The candidate requires durable writes for signal consumption and episode transitions, a unique-ID source, serialized per-session processing, timer persistence or reconstruction, and coordination with the extension host lifecycle. Quiet classification delays submission by design. Conservative crash recovery can leave a genuine failure with no automatic send. An append-only log that is truncated, rewritten, or concurrently corrupted is outside A1 and needs a separate ingestion contract. The store and cursor add local complexity but avoid using error-content similarity or timestamps as causal identity.

Cases examined are: several errors with distinct and equal timestamps; one error; timer reevaluation; recovery activity; observed and hook-free running intervals; two genuine episodes; cursor replay; submission failure; and crashes before and after the external invocation. The late-error countertrace fails the semantic interpretation and remains an explicit limit rather than being hidden by the passing local traces.

## Excluded instances

### X-Q-SEND-LIMITS-RAW-TIMESTAMP-IDENTITY

- **Failed instance:** two qualifying error appends in one burst have different timestamps. Treating each timestamp as a failure ID opens two send authorities for one burst. Reusing one selected timestamp still collides when distinct episodes begin within one clock tick, and it supplies no causal proof.
- **Requirement failed:** multi-event deduplication and at most one send for the failure.
- **Reopen only if:** an upstream contract proves that a timestamp is a unique, stable failure identifier shared by every event of that failure; the present schema does not make that claim.

### X-Q-SEND-LIMITS-ERROR-FINGERPRINT

- **Failed instance:** two genuinely successive failures reject the same unsigned call and therefore have the same error message. A message/stack fingerprint merges them; adding the event timestamp recreates X-Q-SEND-LIMITS-RAW-TIMESTAMP-IDENTITY. R-ERROR-SIGNAL also does not retain the fingerprint in its established signal record.
- **Requirement failed:** successive failures must remain distinct, and the rule must use established signals.
- **Reopen only if:** a versioned source proves a failure-stable, turn-distinct fingerprint and the recording contract retains it.

### X-Q-SEND-LIMITS-POST-SEND-RECORD

- **Failed instance:** the actor invokes `Continue`, crashes before writing its sent marker, and replays the failure after restart. The second invocation is not excluded by a marker written only after submission.
- **Requirement failed:** at-most-once behavior across the actor lifecycle.
- **Reopen only if:** the submission mechanism itself accepts a stable idempotency key and durably deduplicates repeated invocation.

### X-Q-SEND-LIMITS-VOLATILE-CLAIM

- **Failed instance:** an in-memory `Open/Claimed` map is lost on extension-host reload while the append-only error log remains. Replaying the log creates a fresh claim for the same operational episode.
- **Requirement failed:** durable once-per-episode deduplication.
- **Reopen only if:** durable consumption and send authority are supplied elsewhere and their restart semantics are examined.

## Precisely what remains unproven

### 1. Semantic failure identity is not carried by the established signals

The local opaque ID identifies a state-machine episode, not an upstream failure. No examined or retained field ties an error to a particular agent turn, model-call retry chain, prompt submission, or prior error. The late-duplicate/successive-failure pair is therefore unresolved. Closing it needs either:

- a versioned upstream contract and recorded stable causal identifiers that distinguish turn/failure identity and correlate later errors; or
- versioned VS Code evidence establishing the complete event ordering and lifecycle: when an old burst can no longer emit, which observation proves a new attempt, and how every error in the continued attempt is attributed to that attempt.

Until one exists, A5 is an assumption and semantic once-per-failure is not proven. More timestamp tuning alone cannot close this identity gap.

### 2. Failure-versus-recovery and running-turn classification remain open

The official payload passages do not measure VS Code's actual `errorOccurred` sequence, retry timing, `agentStop` behavior, or first observable successful recovery. If a running model call has no hook for longer than the quiet period, `last activity` can look identical to a stopped turn. Q-FAILURE-VS-RECOVERY must establish the conservative classifier and its maximum hook-free interval; Q-VSCODE-HOOK-EVENTS and Q-SESSION-END retain their own event questions. The state machine's no-send traces are conditional on that result.

### 3. Automatic prompt/activity correlation is not established

Even if `userPromptSubmitted` is recorded for manually typed prompts, the captured source does not prove that the selected extension command emits it for automatic `Continue`, nor that its session and timestamp causally label the next error. Thus an activity event cannot yet serve as the missing semantic turn boundary without evidence from the submission and VS Code event investigations.

### 4. Durable atomic consumption and claim are required, not supplied by the signals

A1 and A3 require an actual durable store, serialized writer, append format, cursor transaction, unique-ID generation, and restart behavior. None is established by R-ERROR-SIGNAL or R-ACTIVITY-SIGNAL. The logical invariant holds only if that implementation exists and preserves these semantics. Signal-file truncation, malformed concurrent appends, and non-atomic cursor/state updates would each require separate treatment.

### 5. The external send has an unavoidable uncertain crash window without a submission receipt

The pre-send claim proves at-most-once invocation under A3, but it cannot prove whether a crash immediately around invocation delivered the user-visible message. The conservative restart rule avoids duplication by sacrificing automatic recovery for that episode. A submission mechanism with a durable idempotency key or a trustworthy receipt would be needed to improve that outcome; none is established here.

### 6. The external observation/send race is not closed by local serialization

The follower can define whether an activity record is processed before or after a claim. It cannot make the external agent and the VS Code submission atomic with that local transition. If recovery begins externally but its activity is not yet observable, a claim and invocation can race it. The quiet classifier must bound this possibility empirically; the established signals do not prove its absence. This is separate from crash deduplication and separate from target-chat safety.

These are research and implementation obligations, not a request for the owner to choose a new policy. They do not invalidate the local state-machine deduction, but they prevent presenting it as an unconditional end-to-end guarantee.

## Proposed candidate entry

### C-Q-SEND-LIMITS-DURABLE-EPISODE

A proposed composition from R-ERROR-SIGNAL, R-ACTIVITY-SIGNAL, R-FAILED-TURN, changed R-SEND-LIMITS, and E-Q-SEND-LIMITS-HOOK-PAYLOADS: namespace state by `sessionId`; assign a fresh opaque ID on the first error of a local episode; retain it through repeated errors and quiet reevaluation; close on observed recovery; and allow only an atomic durable `Open(f) -> Claimed(f)` winner to invoke submission once. A restored claim is uncertain and is not invoked again. An error after closure creates a new episode.

Assumptions A1–A5, participant custody, exact transitions, costs, and all traces are recorded above. In short: hooks only record signals; the follower owns ordered consumption; the durable store owns state/cursor/claim; the classifier owns failed-versus-running eligibility; the sender acts only on a new claim; the continued agent retains its halt conditions. Costs are durable coordination, conservative zero-send crash outcomes, and dependence on a conservative timing classifier. The candidate closes local-episode deduplication under A1–A4 but does not close semantic failure identity without A5.

## Proposed settled entries

### S-Q-SEND-LIMITS-LOCAL-EPISODE-DEDUP

**Conclusion:** a serialized per-session episode machine with fresh opaque IDs and an atomic durable pre-send claim yields at most one submission invocation per local episode across repeated error events and actor restart. Only the claim winner may invoke; recovery and failed eligibility checks do not send; a restored uncertain claim is never invoked again.

**Limit and reopening condition:** this is a deduction about the proposed composition under ordered atomic consumption, durable compare-and-claim, a conservative Q-FAILURE-VS-RECOVERY classifier, and a working confirmed-target submission bridge. It is not semantic failure-identity proof. Reopen if those mechanisms or their lifecycle semantics are contradicted.

### S-Q-SEND-LIMITS-SEMANTIC-IDENTITY-GAP

**Conclusion:** `{ sessionId, timestamp }` error records and a session's last activity timestamp cannot by themselves prove semantic once-per-failure. After a send, the same records can represent either a late error from the old failure or the first error of a genuine successive failure; timestamp ordering cannot distinguish their causal identity.

**Limit and reopening condition:** this does not rule out an upstream identity or a stronger lifecycle contract. Reopen with a versioned stable causal failure/turn identifier and correlation rule, or with versioned VS Code evidence proving old-burst finality and new-attempt attribution, including late and out-of-order observations.

## Proposed exclusion entries

- **X-Q-SEND-LIMITS-RAW-TIMESTAMP-IDENTITY:** using each error timestamp as failure identity fails a two-event burst with different timestamps; a selected episode timestamp can collide for distinct episodes within one clock tick. Reopen only if an upstream contract makes the timestamp a stable unique failure ID shared by all events of that failure.
- **X-Q-SEND-LIMITS-ERROR-FINGERPRINT:** using error content fails two successive unsigned-call failures with the same content, and adding timestamps fails the repeated-event case; the established signal does not retain content anyway. Reopen only with a versioned failure-stable, turn-distinct fingerprint and a recording rule that retains it.
- **X-Q-SEND-LIMITS-POST-SEND-RECORD:** writing sent state only after submission fails when the actor crashes after invocation but before the write and then replays the episode. Reopen only with a submission mechanism that durably deduplicates a stable idempotency key.
- **X-Q-SEND-LIMITS-VOLATILE-CLAIM:** keeping claims only in memory fails extension-host reload while the error log survives. Reopen only if durable consumption and send authority are supplied elsewhere and their restart behavior is examined.

## Proposed evidence entry

### E-Q-SEND-LIMITS-HOOK-PAYLOADS

- **Primary source:** GitHub `github/docs` repository, `content/copilot/reference/hooks-reference.md`, versioned tree `c9bd77a9`, https://github.com/github/docs/blob/c9bd77a9/content/copilot/reference/hooks-reference.md; captured in `docs/research/papers/q-send-limits-github-docs-hooks-reference-c9bd77a9.txt`.
- **Level:** reviewed, limited to the captured event-table and schema passages; not a whole-document or VS Code runtime review.
- **Evidence and use:** `errorOccurred` means an error during execution and its captured schema supplies session/timestamp/error/context/recoverability data, not a causal failure ID. The activity schemas supply session/timestamp data around prompts and tools. `agentStop` and `sessionEnd` have distinct documented meanings. These passages support the signal-shape analysis and exclude reliance on unrecorded fields; they do not establish VS Code emission counts, ordering, recovery timing, automatic-prompt hook behavior, or semantic failure identity.

## Answer

Use a per-session durable episode machine, not timestamps or error similarity, as the deduplication mechanism. The first qualifying error in `Idle` or after a closed episode creates an opaque `failureId`; every further error while that episode is open retains the ID and moves the quiet deadline. Recovery activity closes it without sending. A timer may act only while the burst-end, quiet, no-later-activity, and not-running conditions all hold, and the sole send authority is an atomic durable `Open(f) -> Claimed(f)` transition. Only that winner invokes submission once. Restart never reinvokes an inherited uncertain claim. A qualifying error after closure creates a fresh episode, which is the successive-failure path.

The required traces yield one invocation for repeated events and for one failure, zero for observed recovery and for a correctly classified running turn, and one for each of two genuine successive episodes. Cursor persistence prevents local log replay from reexecuting transitions, while the pre-send claim prevents a crash from creating a second invocation for the same local episode.

The established signals nevertheless prove only this **local-episode** rule. They do not prove that a local episode equals one semantic harness failure. After a send, a late error from the old failure and the first error of a genuine new failure can produce identical session/timestamp/activity records, while no established field supplies causal turn or failure identity. The no-running-send guarantee also remains conditional on Q-FAILURE-VS-RECOVERY's ability to expose hook-free running intervals, and the crash outcome remains uncertain without a submission receipt. Accordingly, C-Q-SEND-LIMITS-DURABLE-EPISODE is the strongest supported construction under A1–A4; A5 and the listed runtime obligations remain unproven, so this scratchpad does not claim an unconditional end-to-end once-per-failure guarantee.
