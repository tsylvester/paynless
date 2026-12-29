/**
 * @module telemetryCapture
 * Bounded, armed in-memory telemetry capture (`InMemoryTelemetryCapture`), observer interface
 * (`AdapterTelemetryObserver`), disposable arming guard (`TelemetryCaptureGuard`), and timestamped
 * adapter telemetry span and structured event record types (`TelemetrySpanRecord`,
 * `TelemetryEventRecord`, `TelemetryCaptureSnapshot`, `TelemetryCaptureArmOptions`,
 * `TelemetryCaptureError`) for `node --test` instrumentation verification.
 *
 * Exposed strictly behind `@paynless/telemetry-capture/telemetry-capture/test-support` with zero
 * package-root barrel and zero workspace dependencies; consumed exclusively via `devDependencies`
 * or `/test-support` and never by production code.
 *
 * The capture knows no consumer: it records and returns consumer-agnostic span and event data
 * (span name, level, target, fields, optional parent span identifier, start and exit timestamps,
 * and enter/exit counts; event name, level, target, fields, optional parent span identifier, and
 * timestamp). Duration is derived by the caller from recorded timestamps rather than computed by
 * the collector. An optional injected millisecond clock (defaulting to the host epoch millisecond
 * clock) keeps timestamp assertions deterministic in `node --test`.
 *
 * Folder dependencies: none (zero workspace dependencies).
 *
 * Requirements:
 * - `REQ-M1-TEL-01`
 *
 * Branches (`arm`):
 * - `BRANCH-ARM-INVALID-BOUND`: Condition: `options.maxRecords` is not a positive safe integer,
 *   or `options.targets` is provided as an empty array or contains an empty or blank target string.
 *   Decision: input guard refuses invalid bounds or target filters before mutating capture state.
 *   Dependency: none.
 *   Outcome: throws `TelemetryCaptureError` (`invalidArmOptions`) and leaves the capture unarmed
 *   with an empty store.
 * - `BRANCH-ARM-ALREADY-ARMED`: Condition: the capture instance is already armed by an active,
 *   undisposed guard (disallowed so overlapping test scopes cannot interleave or corrupt records).
 *   Decision: armed-state check refuses concurrent arming on the same capture instance.
 *   Dependency: none.
 *   Outcome: throws `TelemetryCaptureError` (`alreadyArmed`) without mutating the active store.
 * - `BRANCH-ARM-SUCCESS`: Condition: the capture instance is unarmed and `options` passes bound
 *   and target-filter validation.
 *   Decision: transitions the capture to armed with a fresh empty store, records `maxRecords` and
 *   any target filter set, and binds a unique session token to a disposable `TelemetryCaptureGuard`
 *   implementing both `dispose()` and `[Symbol.dispose]()` for `finally` and `using` cleanup.
 *   Dependency: none.
 *   Outcome: returns the bound `TelemetryCaptureGuard`.
 *
 * Branches (`dispose`):
 * - `BRANCH-DISPOSE-ACTIVE`: Condition: the guard's session token matches the capture's currently
 *   active armed session.
 *   Decision: disarms the capture and empties all recorded spans, recorded events, and active span
 *   tracking so failing or throwing tests leave zero residual state.
 *   Dependency: none.
 *   Outcome: returns `void` with the capture unarmed and empty.
 * - `BRANCH-DISPOSE-IDEMPOTENT`: Condition: the guard is already disposed or its session token no
 *   longer matches the active session.
 *   Decision: session-token check detects an inactive guard and skips state mutation.
 *   Dependency: none.
 *   Outcome: returns `void` without affecting any subsequent independent armed session.
 *
 * Branches (`startSpan`):
 * - `BRANCH-SPAN-START-UNARMED`: Condition: the capture is currently unarmed.
 *   Decision: armed-state check drops the span without allocating or storing a record, ensuring
 *   unarmed execution retains nothing and does not suppress recording in subsequent armed sessions.
 *   Dependency: none.
 *   Outcome: returns an inert `TelemetrySpanHandle` (`recorded: false`) and stores nothing.
 * - `BRANCH-SPAN-START-TARGET-FILTERED`: Condition: the capture is armed with a target filter set
 *   that excludes `input.target`.
 *   Decision: target-filter check skips the span without consuming record capacity.
 *   Dependency: none.
 *   Outcome: returns an inert `TelemetrySpanHandle` (`recorded: false`) and stores nothing.
 * - `BRANCH-SPAN-START-BOUND-EXCEEDED`: Condition: the capture is armed, `input.target` is
 *   admitted by the active filter, and total recorded spans plus events equals `maxRecords`.
 *   Decision: capacity-bound check refuses unbounded retention and fails the test deterministically.
 *   Dependency: none.
 *   Outcome: throws `TelemetryCaptureError` (`capacityExceeded`) carrying `maxRecords`.
 * - `BRANCH-SPAN-START-RECORDED`: Condition: the capture is armed, `input.target` is admitted by
 *   the active filter, and total recorded spans plus events is strictly below `maxRecords`.
 *   Decision: reads `startedAtMs` from the configured clock, assigns a unique `spanId`, clones
 *   `input.fields` into a frozen `TelemetrySpanRecord` with `enterCount: 1` and `exitCount: 0`,
 *   and appends it to the active store.
 *   Dependency: injected millisecond clock (optional; defaults to host epoch millisecond clock).
 *   Outcome: returns an active `TelemetrySpanHandle` (`recorded: true`, `spanId`).
 *
 * Branches (`endSpan`):
 * - `BRANCH-SPAN-END-UNRECORDED-OR-UNARMED`: Condition: the capture is unarmed, `handle.recorded`
 *   is `false`, or `handle.spanId` does not match a span recorded in the current armed session.
 *   Decision: armed-state and span-lookup check ignores inert or stale handles without error.
 *   Dependency: none.
 *   Outcome: returns `void` with no store mutation.
 * - `BRANCH-SPAN-END-RECORDED`: Condition: the capture is armed and `handle.spanId` matches a
 *   recorded span in the current armed session.
 *   Decision: reads `endedAtMs` from the configured clock, increments `exitCount`, and records
 *   `endedAtMs` on the stored span record.
 *   Dependency: injected millisecond clock (optional; defaults to host epoch millisecond clock).
 *   Outcome: returns `void` with the stored `TelemetrySpanRecord` updated.
 *
 * Branches (`recordEvent`):
 * - `BRANCH-EVENT-UNARMED`: Condition: the capture is currently unarmed.
 *   Decision: armed-state check drops the event without allocating or storing a record.
 *   Dependency: none.
 *   Outcome: returns `void` and stores nothing.
 * - `BRANCH-EVENT-TARGET-FILTERED`: Condition: the capture is armed with a target filter set that
 *   excludes `input.target`.
 *   Decision: target-filter check skips the event without consuming record capacity.
 *   Dependency: none.
 *   Outcome: returns `void` and stores nothing.
 * - `BRANCH-EVENT-BOUND-EXCEEDED`: Condition: the capture is armed, `input.target` is admitted by
 *   the active filter, and total recorded spans plus events equals `maxRecords`.
 *   Decision: capacity-bound check refuses unbounded retention and fails the test deterministically.
 *   Dependency: none.
 *   Outcome: throws `TelemetryCaptureError` (`capacityExceeded`) carrying `maxRecords`.
 * - `BRANCH-EVENT-RECORDED`: Condition: the capture is armed, `input.target` is admitted by the
 *   active filter, and total recorded spans plus events is strictly below `maxRecords`.
 *   Decision: reads `timestampMs` from the configured clock, clones `input.fields` into a frozen
 *   `TelemetryEventRecord` preserving caller-supplied fields (such as disposition, refusal detail,
 *   or governing setting name) and optional `parentSpanId`, and appends it to the active store.
 *   Dependency: injected millisecond clock (optional; defaults to host epoch millisecond clock).
 *   Outcome: returns `void` with the event appended to the active store.
 *
 * Branches (`snapshot`):
 * - `BRANCH-SNAPSHOT-UNARMED`: Condition: the capture is currently unarmed.
 *   Decision: armed-state check returns an empty snapshot matching the cleared unarmed store.
 *   Dependency: none.
 *   Outcome: returns `{ armed: false, spans: [], events: [] }`.
 * - `BRANCH-SNAPSHOT-ARMED`: Condition: the capture is currently armed.
 *   Decision: clones the recorded spans and events arrays in capture order so caller assertions
 *   cannot mutate internal store state.
 *   Dependency: none.
 *   Outcome: returns `{ armed: true, spans, events }` holding the recorded `TelemetrySpanRecord`
 *   and `TelemetryEventRecord` entries.
 */
