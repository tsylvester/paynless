/**
 * @module terminalAndScopeGuardEntrypoints
 * Exported composition-root entrypoint subpath wiring
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`, and `.agent/scope-guard/engine.mts`
 * (alongside the Class A/B JSON baselines) over
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Class A/B baseline JSON contract (`REQ-M2-GOE-01`): Class A
 * `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 * `"toolchains"` (omitting root dev `toolchains.typescript` from
 * `typescript-toolchain-bindings`) and integer `"schema_version": 1`; Class A
 * `.agent/scope-guard/policy.json` and Class B `seed-once`
 * `.agent/orchestrate/settings.json` carry integer `"schema_version": 1`;
 * native vendor IDE JSON files (`.claude/settings*.json`,
 * `.vscode/settings.json`, `.cursor/hooks.json`) remain untouched and outside
 * `"schema_version": 1` scope.
 *
 * Guard entrypoint wiring (`REQ-M2-GOE-02`): binds `GuardOverlayConfigPort`
 * with `HarnessSchemaGuardPort`, `FilesystemPort`, and
 * `NodeFilesystemAdapterPort` (confined to the declared target root) across
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`, and `.agent/scope-guard/engine.mts`.
 * Terminal-guard entrypoints merge Class C `.paynless.json` `"toolchains"` and
 * optional Class C `.agent/terminal-guard/allowlist.local.json` over the pure
 * Class A `.agent/terminal-guard/allowlist.json` baseline in memory only; the
 * scope-guard entrypoint validates `.agent/scope-guard/policy.json`
 * fail-closed in memory only. Every missing baseline, unreadable or escaping
 * path, corrupt or non-declarative JSON payload (`LIMIT-01`), or missing,
 * non-integer, or unknown `schema_version` fails closed with a typed refusal
 * from `overlayMergeTypes` without mutating any file on disk and without
 * specifying CLI exit `3`.
 *
 * Instrumentation and test verification (`REQ-M2-GOE-05`): every terminal-guard
 * and scope-guard loader invocation runs inside a timestamped span carrying
 * hook/entrypoint, target-root, and port identifiers and emits a timestamped
 * structured outcome event inside that span carrying the typed failure
 * disposition and refusal detail on error. Production code accepts an optional
 * structural telemetry observer defaulting to a no-op observer and never
 * depends on `@paynless/telemetry-capture`; instrumentation is proven in
 * `node --test` via `InMemoryTelemetryCapture` from
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Folder dependencies:
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Requirements:
 * - `REQ-M2-GOE-01`
 * - `REQ-M2-GOE-02`
 * - `REQ-M2-GOE-05`
 *
 * Branches (`loadTerminalGuardConfig`):
 * - `BRANCH-TERMINAL-GUARD-INVALID-INPUT`: Condition: caller supplies an
 *   unrecognized or missing terminal-guard hook/entrypoint identifier (outside
 *   `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 *   `.cursor/terminal-guard/guard.mts`) or malformed invocation parameters.
 *   Decision: opens the timestamped telemetry span carrying the received
 *   entrypoint identifier, target root, and port identifiers, refuses the
 *   invocation fail-closed before adapter binding or config loading, emits a
 *   timestamped structured error outcome event carrying `valueRefusal` and
 *   refusal detail, and closes the span.
 *   Dependency: telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`valueRefusal`) without
 *   mutating disk and without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-FS-ADAPTER-SETTINGS-REFUSAL`: Condition: caller
 *   supplies a valid terminal-guard entrypoint identifier, no injected
 *   `FilesystemPort` is provided, and constructing `NodeFilesystemAdapterPort`
 *   for the target root returns a pre-run `NodeFsSettingsConfigurationError`
 *   refusal.
 *   Decision: opens the timestamped telemetry span carrying the
 *   hook/entrypoint, target-root, and port identifiers, invokes
 *   `createNodeFilesystemAdapter`, fails closed on settings refusal without
 *   calling `GuardOverlayConfigPort` or mutating disk, emits a timestamped
 *   structured error outcome event carrying `preEffectFailure` and refusal
 *   detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`preEffectFailure`)
 *   preserving the opaque `NodeFsSettingsConfigurationError` member source,
 *   without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-PORT-REFUSAL`: Condition: `NodeFilesystemAdapterPort`
 *   (or injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist` returns a typed
 *   fail-closed refusal (missing or unreadable Class A
 *   `.agent/terminal-guard/allowlist.json`, non-`not-found` filesystem error
 *   on optional Class C `.paynless.json` or
 *   `.agent/terminal-guard/allowlist.local.json`, corrupt or non-declarative
 *   JSON, or missing, non-integer, or unknown `schema_version`).
 *   Decision: runs `GuardOverlayConfigPort.loadMergedTerminalAllowlist` inside
 *   the timestamped telemetry span without mutating disk or reading vendor IDE
 *   JSON (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`), emits a timestamped structured error outcome event
 *   carrying the typed failure disposition (`valueRefusal` or
 *   `preEffectFailure`) and refusal detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist`, telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   (preserving any opaque `HarnessSchemaGuardError` or filesystem error
 *   source) without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-LOADED`: Condition: `NodeFilesystemAdapterPort` (or
 *   injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, Class A
 *   `.agent/terminal-guard/allowlist.json` (carrying `"schema_version": 1` and
 *   empty repo-specific `"toolchains"`) passes validation, and each present
 *   optional Class C overlay (`.paynless.json`,
 *   `.agent/terminal-guard/allowlist.local.json`) passes `"schema_version": 1`
 *   validation.
 *   Decision: runs `GuardOverlayConfigPort.loadMergedTerminalAllowlist` inside
 *   the timestamped telemetry span to merge repo-local `"toolchains"` in
 *   memory only while leaving disk and vendor IDE JSON untouched, emits a
 *   timestamped structured success outcome event carrying hook/entrypoint,
 *   target-root, and overlay provenance identifiers, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist`, telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable merged terminal allowlist product
 *   record from `overlayMergeTypes`.
 *
 * Branches (`loadScopeGuardConfig`):
 * - `BRANCH-SCOPE-GUARD-INVALID-INPUT`: Condition: caller supplies an
 *   unrecognized or missing scope-guard hook/entrypoint identifier (outside
 *   `.agent/scope-guard/engine.mts`) or malformed invocation parameters.
 *   Decision: opens the timestamped telemetry span carrying the received
 *   entrypoint identifier, target root, and port identifiers, refuses the
 *   invocation fail-closed before adapter binding or config loading, emits a
 *   timestamped structured error outcome event carrying `valueRefusal` and
 *   refusal detail, and closes the span.
 *   Dependency: telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`valueRefusal`) without
 *   mutating disk and without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-FS-ADAPTER-SETTINGS-REFUSAL`: Condition: caller
 *   supplies a valid scope-guard entrypoint identifier, no injected
 *   `FilesystemPort` is provided, and constructing `NodeFilesystemAdapterPort`
 *   for the target root returns a pre-run `NodeFsSettingsConfigurationError`
 *   refusal.
 *   Decision: opens the timestamped telemetry span carrying the
 *   hook/entrypoint, target-root, and port identifiers, invokes
 *   `createNodeFilesystemAdapter`, fails closed on settings refusal without
 *   calling `GuardOverlayConfigPort` or mutating disk, emits a timestamped
 *   structured error outcome event carrying `preEffectFailure` and refusal
 *   detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`preEffectFailure`)
 *   preserving the opaque `NodeFsSettingsConfigurationError` member source,
 *   without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-PORT-REFUSAL`: Condition: `NodeFilesystemAdapterPort`
 *   (or injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and
 *   `GuardOverlayConfigPort.loadScopePolicy` returns a typed fail-closed
 *   refusal (missing or unreadable `.agent/scope-guard/policy.json`, corrupt
 *   or non-declarative JSON, or missing, non-integer, or unknown
 *   `schema_version`).
 *   Decision: runs `GuardOverlayConfigPort.loadScopePolicy` inside the
 *   timestamped telemetry span without mutating disk or reading vendor IDE
 *   JSON (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`), emits a timestamped structured error outcome event
 *   carrying the typed failure disposition (`valueRefusal` or
 *   `preEffectFailure`) and refusal detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadScopePolicy`, telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   (preserving any opaque `HarnessSchemaGuardError` or filesystem error
 *   source) without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-LOADED`: Condition: `NodeFilesystemAdapterPort` (or
 *   injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and Class A
 *   `.agent/scope-guard/policy.json` passes fail-closed `"schema_version": 1`
 *   and declarative JSON validation.
 *   Decision: runs `GuardOverlayConfigPort.loadScopePolicy` inside the
 *   timestamped telemetry span in memory only while leaving disk and vendor
 *   IDE JSON untouched, emits a timestamped structured success outcome event
 *   carrying hook/entrypoint and target-root identifiers, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadScopePolicy`, telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable validated scope-policy product record
 *   from `overlayMergeTypes`.
 *
 * Rationale: Grouping the terminal-guard and scope-guard loader entrypoints in
 * this exported composition-root subpath keeps `.agent/`, `.claude/`, and
 * `.cursor/` guard scripts thin, binds `NodeFilesystemAdapterPort` confinement
 * and `GuardOverlayConfigPort` fail-closed loading in one place without
 * coupling guard loaders to CLI exit codes, and isolates test telemetry
 * capture to `devDependencies`-only `@paynless/telemetry-capture`.
 */
