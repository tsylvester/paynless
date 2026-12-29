/**
 * @module orchestratorSettingsOverlayMerger
 * Package-internal pure in-memory `.agent/orchestrate/settings.json` +
 * optional `.agent/orchestrate/settings.local.json` overlay merger over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Loads the mandatory Class B `seed-once` base file
 * `.agent/orchestrate/settings.json` and the optional Class C local overlay
 * `.agent/orchestrate/settings.local.json` exclusively through injected
 * `FilesystemPort`, validates integer `"schema_version": 1` fail-closed on
 * each loaded file through injected `HarnessSchemaGuardPort`, and merges
 * local overrides over the base settings deterministically in memory only
 * without mutating any file on disk. Operates strictly on declarative JSON
 * configs (`LIMIT-01`) with zero uninjected OS calls and zero runtime
 * third-party npm dependencies, excludes native vendor IDE JSON
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 * and reports failures via typed dispositions from {@link overlayMergeTypes}
 * without specifying CLI exit `3`.
 *
 * Folder dependencies: {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-03`
 * - `REQ-M2-OMC-04`
 *
 * Branches (`mergeOrchestratorSettingsOverlay`):
 * - `BRANCH-BASE-SETTINGS-MISSING`: Condition: injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.json` returns a
 *   `not-found` failure outcome.
 *   Decision: fail closed because the base Class B `seed-once` orchestrator
 *   settings file is mandatory, performing no disk mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   missing-file refusal detail naming `.agent/orchestrate/settings.json`,
 *   preserving any opaque member error source, without claiming CLI exit `3`).
 * - `BRANCH-BASE-SETTINGS-READ-FAILURE`: Condition: injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.json` returns a
 *   non-`not-found` filesystem failure outcome (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: fail closed before schema validation and perform no disk
 *   mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`preEffectFailure`,
 *   filesystem-read refusal detail naming `.agent/orchestrate/settings.json`,
 *   carrying the opaque member error source, without claiming CLI exit `3`).
 * - `BRANCH-BASE-SETTINGS-SCHEMA-REFUSAL`: Condition: raw text read from
 *   `.agent/orchestrate/settings.json` is malformed or non-declarative JSON
 *   (`LIMIT-01`), omits `"schema_version"`, carries a non-integer or
 *   unsupported `"schema_version"` (anything other than `1`), or violates
 *   orchestrator settings structure.
 *   Decision: `HarnessSchemaGuardPort.parseGuardConfig` with kind
 *   `".agent/orchestrate/settings.json"` rejects the base payload fail-closed.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   schema-validation refusal detail naming
 *   `.agent/orchestrate/settings.json` and carrying the
 *   `HarnessSchemaGuardError` refusal cause, without claiming CLI exit `3`).
 * - `BRANCH-LOCAL-SETTINGS-ABSENT`: Condition:
 *   `.agent/orchestrate/settings.json` is valid and injected
 *   `FilesystemPort.readText` for optional Class C
 *   `.agent/orchestrate/settings.local.json` returns a `not-found` failure
 *   outcome.
 *   Decision: treat `.agent/orchestrate/settings.local.json` as absent and
 *   produce an immutable in-memory view of the validated base settings without
 *   mutating any file on disk.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed merged orchestrator settings record carrying
 *   `"schema_version": 1`, all validated base settings preserved verbatim, and
 *   provenance recording that no local overlay was applied.
 * - `BRANCH-LOCAL-SETTINGS-READ-FAILURE`: Condition:
 *   `.agent/orchestrate/settings.json` is valid and injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.local.json`
 *   returns a non-`not-found` filesystem failure outcome (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: fail closed rather than silently ignoring an unreadable or
 *   escaping local overlay file, performing no disk mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`preEffectFailure`,
 *   filesystem-read refusal detail naming
 *   `.agent/orchestrate/settings.local.json`, carrying the opaque member error
 *   source, without claiming CLI exit `3`).
 * - `BRANCH-LOCAL-SETTINGS-SCHEMA-REFUSAL`: Condition:
 *   `.agent/orchestrate/settings.json` is valid,
 *   `.agent/orchestrate/settings.local.json` is present, and its raw text is
 *   malformed or non-declarative JSON (`LIMIT-01`), omits `"schema_version"`,
 *   carries a non-integer or unsupported `"schema_version"` (anything other
 *   than `1`), or violates orchestrator settings structure.
 *   Decision: `HarnessSchemaGuardPort.parseGuardConfig` with kind
 *   `".agent/orchestrate/settings.local.json"` rejects the local overlay
 *   fail-closed so invalid local settings are never dropped or partially
 *   applied.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   schema-validation refusal detail naming
 *   `.agent/orchestrate/settings.local.json` and carrying the
 *   `HarnessSchemaGuardError` refusal cause, without claiming CLI exit `3`).
 * - `BRANCH-OVERLAY-MERGE-SUCCESS`: Condition: both
 *   `.agent/orchestrate/settings.json` and
 *   `.agent/orchestrate/settings.local.json` are valid declarative JSON
 *   objects carrying integer `"schema_version": 1`.
 *   Decision: deterministically overlay the validated local settings over the
 *   validated base settings in memory only, recursively merging plain
 *   declarative JSON objects in deterministic key order to preserve every
 *   non-overridden base setting, replacing primitive and array values with the
 *   local override where specified, retaining `"schema_version": 1`, and
 *   mutating neither input records nor disk files.
 *   Dependency: none.
 *   Outcome: returns typed immutable merged orchestrator settings record
 *   carrying `"schema_version": 1`, all non-overridden base settings preserved
 *   and all local overrides applied, with provenance recording both base and
 *   local overlay sources.
 *
 * Rationale: Recursive key-ordered merging of plain declarative JSON objects
 * with atomic replacement of primitives and arrays preserves all base
 * orchestrator settings not overridden locally while keeping the merge
 * deterministic and purely declarative (`LIMIT-01`). Treating only `not-found`
 * on `.agent/orchestrate/settings.local.json` as absent while failing closed
 * on all other read errors and all schema violations prevents silent fallback
 * when a local overlay is corrupt, unreadable, or attempts path escape.
 * Because the merger performs only confined reads and pure in-memory merging
 * with no irreversible side effects, failures carry only `valueRefusal` or
 * `preEffectFailure` with no post-effect, in-flight, or single-use recovery
 * state, and CLI exit-code mapping remains outside this module.
 */
