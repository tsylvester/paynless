/**
 * @module orchestratorLoaderEntrypoint
 * Exported composition-root entrypoint subpath wiring
 * `.agent/orchestrate/probe.mts` and the Class B `seed-once`
 * `.agent/orchestrate/settings.json` baseline over
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Composes `GuardOverlayConfigPort` with `HarnessSchemaGuardPort`,
 * `FilesystemPort`, and `NodeFilesystemAdapterPort` so
 * `.agent/orchestrate/probe.mts` overlays optional Class C
 * `.agent/orchestrate/settings.local.json` over required Class B `seed-once`
 * `.agent/orchestrate/settings.json` strictly in memory, preserving all base
 * settings not overridden locally and never mutating any file on disk.
 *
 * Enforces mandatory integer `"schema_version": 1` fail-closed validation on
 * `.agent/orchestrate/settings.json` and optional
 * `.agent/orchestrate/settings.local.json` with strictly declarative JSON
 * configs (`LIMIT-01`), zero runtime third-party npm dependencies, and
 * target-root confinement through `FilesystemPort` /
 * `NodeFilesystemAdapterPort`. Native vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`)
 * are excluded and never read, validated, or mutated. Every failure arm
 * returns a typed fail-closed refusal without specifying CLI exit `3`.
 *
 * Instruments every orchestrator loader invocation with a timestamped span
 * (carrying hook/entrypoint, target-root, and port identifiers) and a
 * timestamped structured outcome event (carrying typed failure disposition and
 * refusal detail on error, or overlay provenance on success) through an
 * optional structural telemetry observer defaulting to a no-op observer in
 * production code. Instrumentation is proven in `node --test` via
 * `InMemoryTelemetryCapture`
 * (`@paynless/telemetry-capture/telemetry-capture/test-support`,
 * `devDependencies`-only; production code never depends on
 * `@paynless/telemetry-capture`).
 *
 * Folder dependencies:
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Requirements:
 * - `REQ-M2-GOE-03`
 * - `REQ-M2-GOE-05`
 *
 * Branches (`createOrchestratorLoaderEntrypoint`):
 * - `BRANCH-ORCH-ENTRYPOINT-SETTINGS-REFUSAL`: Condition: caller supplies raw
 *   adapter settings (`targetRoot`, `maxFileBytes`) for
 *   `NodeFilesystemAdapterPort` that fail settings admission in
 *   `createNodeFilesystemAdapter` (such as a non-absolute `targetRoot` or
 *   invalid `maxFileBytes`).
 *   Decision: composition root opens a timestamped telemetry span carrying
 *   hook/entrypoint, target-root, and port identifiers, refuses invalid
 *   adapter settings fail-closed before constructing `GuardOverlayConfigPort`
 *   or touching disk, emits a timestamped structured error outcome event
 *   carrying pre-run failure disposition and refusal detail, and closes the
 *   span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed pre-run fail-closed refusal carrying the
 *   `NodeFsSettingsConfigurationError` cause and refusal detail, without
 *   specifying CLI exit `3`.
 * - `BRANCH-ORCH-ENTRYPOINT-BOUND`: Condition: caller supplies either admitted
 *   raw adapter settings for `NodeFilesystemAdapterPort` or an injected
 *   target-root-confined `FilesystemPort`, together with
 *   `HarnessSchemaGuardPort` and an optional structural telemetry observer.
 *   Decision: binds `GuardOverlayConfigPort` over `HarnessSchemaGuardPort` and
 *   the confined `FilesystemPort` / `NodeFilesystemAdapterPort` with the
 *   supplied telemetry observer (defaulting to a no-op observer in production
 *   code with zero runtime dependency on `@paynless/telemetry-capture`).
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`,
 *   when raw adapter settings are supplied), `GuardOverlayConfigPort`
 *   (`createGuardOverlayConfigPort`).
 *   Outcome: returns an immutable orchestrator loader entrypoint handle
 *   exposing `loadOrchestratorSettings` for `.agent/orchestrate/probe.mts`.
 *
 * Branches (`loadOrchestratorSettings`):
 * - `BRANCH-ORCH-LOAD-BASELINE-FS-FAILURE`: Condition: reading required Class
 *   B `seed-once` `.agent/orchestrate/settings.json` through
 *   `GuardOverlayConfigPort.loadMergedOrchestratorSettings` fails with a
 *   `FilesystemFailure` (`not-found`, `path-escape`, `permission-denied`,
 *   `io-error`, or `invalid-path`).
 *   Decision: entrypoint executes inside a timestamped telemetry span carrying
 *   hook/entrypoint, target-root, and port identifiers, fails closed on the
 *   missing or unreadable baseline without mutating disk, records a
 *   timestamped structured error outcome event carrying the typed failure
 *   disposition and refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `FilesystemPort.readText` (via `NodeFilesystemAdapterPort`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   identifying `.agent/orchestrate/settings.json` and preserving the opaque
 *   filesystem error source, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-BASELINE-SCHEMA-REFUSAL`: Condition: Class B
 *   `.agent/orchestrate/settings.json` is readable but fails fail-closed
 *   `"schema_version": 1` or declarative JSON validation (`LIMIT-01`: missing,
 *   non-integer, or unknown `schema_version`, malformed or non-declarative
 *   JSON, or schema-shape violation).
 *   Decision: entrypoint fails closed inside its timestamped telemetry span,
 *   records a timestamped structured error outcome event carrying the typed
 *   failure disposition and schema refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText`,
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   naming `.agent/orchestrate/settings.json` and preserving the
 *   `HarnessSchemaGuardError` cause, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-OVERLAY-FS-FAILURE`: Condition: reading optional Class C
 *   `.agent/orchestrate/settings.local.json` returns a `FilesystemFailure`
 *   other than `not-found` (`path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: entrypoint treats only `not-found` as an absent optional local
 *   overlay, fails closed inside its timestamped telemetry span on every
 *   non-`not-found` filesystem error, records a timestamped structured error
 *   outcome event carrying the typed failure disposition and refusal detail,
 *   and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `FilesystemPort.readText` (via `NodeFilesystemAdapterPort`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   identifying `.agent/orchestrate/settings.local.json` and preserving the
 *   opaque filesystem error source, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-OVERLAY-SCHEMA-REFUSAL`: Condition: optional Class C
 *   `.agent/orchestrate/settings.local.json` is present on `FilesystemPort`
 *   but fails fail-closed `"schema_version": 1` or declarative JSON validation
 *   (`LIMIT-01`: missing, non-integer, or unknown `schema_version`, corrupt or
 *   non-declarative JSON, or schema-shape violation).
 *   Decision: entrypoint fails closed inside its timestamped telemetry span,
 *   records a timestamped structured error outcome event carrying the typed
 *   failure disposition and schema refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText`,
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   naming `.agent/orchestrate/settings.local.json` and preserving the
 *   `HarnessSchemaGuardError` cause, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-MERGED`: Condition: required Class B `seed-once`
 *   `.agent/orchestrate/settings.json` passes `"schema_version": 1`
 *   validation, and optional Class C `.agent/orchestrate/settings.local.json`
 *   either is absent (`not-found`) or passes `"schema_version": 1` validation.
 *   Decision: entrypoint invokes
 *   `GuardOverlayConfigPort.loadMergedOrchestratorSettings` inside its
 *   timestamped telemetry span to overlay local settings over the Class B
 *   baseline strictly in memory (preserving all non-overridden base settings,
 *   leaving all files on disk untouched, and excluding vendor IDE JSON files),
 *   records a timestamped structured success outcome event carrying overlay
 *   provenance, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText` (via
 *   `NodeFilesystemAdapterPort`), structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable merged orchestrator-settings product
 *   record from `overlayMergeTypes`.
 *
 * Rationale: Keeping `.agent/orchestrate/probe.mts` wired through this
 * dedicated leaf composition-root entrypoint isolates orchestrator settings
 * loading from terminal/scope guard entrypoints, enforces target-root
 * confinement and fail-closed `"schema_version": 1` admission without claiming
 * CLI exit `3`, and attaches timestamped span and outcome telemetry through an
 * injected structural observer so production code stays at zero runtime
 * dependencies while tests verify observability via `devDependencies`-only
 * `@paynless/telemetry-capture`.
 */
