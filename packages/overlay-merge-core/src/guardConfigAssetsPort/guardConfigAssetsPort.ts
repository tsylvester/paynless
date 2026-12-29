/**
 * @module guardConfigAssetsPort
 * Exported `GuardConfigAssetsPort` exposing the pure declarative validated
 * baseline guard and orchestrator asset inventory over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Folder dependencies:
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-GOE-04`
 *
 * Contracts:
 * - Declarative baseline guard and orchestrator asset inventory
 *   (`REQ-M2-GOE-04`): declares the closed set of required Class A and Class B
 *   baseline guard and orchestrator JSON assets — Class A
 *   `.agent/terminal-guard/allowlist.json` (carrying empty repo-specific
 *   `"toolchains"` and integer `"schema_version": 1`), Class A
 *   `.agent/scope-guard/policy.json` (carrying integer `"schema_version": 1`),
 *   and Class B `seed-once` `.agent/orchestrate/settings.json` (carrying
 *   integer `"schema_version": 1`) — together with the empty Class A
 *   `"toolchains"` declaration and the native vendor IDE JSON exclusion
 *   patterns (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`) that remain outside `"schema_version": 1` scope.
 * - Pure read-only inventory validation (`REQ-M2-GOE-04`): validates the
 *   declared baseline assets deterministically and strictly in memory over
 *   injected `FilesystemPort` and `HarnessSchemaGuardPort` for downstream
 *   consumers (`self-verify-capability` and `dist-package-stager`), with zero
 *   uninjected OS calls, zero adapter dependencies, zero runtime third-party
 *   npm dependencies, zero disk mutations, zero wired guard or orchestrator
 *   loader invocations, and typed fail-closed refusal dispositions
 *   (`valueRefusal`, `preEffectFailure`) from `overlayMergeTypes` without
 *   claiming CLI exit `3`.
 *
 * Branches (`createGuardConfigAssetsPort`):
 * - `BRANCH-ASSETS-PORT-BIND`: Condition: caller supplies injected
 *   `FilesystemPort` and `HarnessSchemaGuardPort` collaborators.
 *   Decision: binds both injected ports into an immutable
 *   `GuardConfigAssetsPort` handle with zero OS calls, zero adapter
 *   dependencies, and zero wired loader invocations.
 *   Dependency: none (stores references to injected `FilesystemPort` and
 *   `HarnessSchemaGuardPort`).
 *   Outcome: returns an immutable `GuardConfigAssetsPort` exposing
 *   `getBaselineInventory` and `validateBaselineAssets`.
 *
 * Branches (`getBaselineInventory`):
 * - `BRANCH-ASSETS-INVENTORY-DESCRIBE`: Condition: caller requests the
 *   declarative baseline guard and orchestrator asset inventory.
 *   Decision: returns the closed-set declarative inventory of required
 *   Class A and Class B baseline paths, the empty Class A `"toolchains"`
 *   declaration for `.agent/terminal-guard/allowlist.json`, and the native
 *   vendor IDE JSON exclusion patterns without performing filesystem I/O.
 *   Dependency: none.
 *   Outcome: returns an immutable declarative baseline guard and orchestrator
 *   asset inventory record.
 *
 * Branches (`validateBaselineAssets`):
 * - `BRANCH-ASSETS-MISSING-OR-UNREADABLE`: Condition: any required Class A or
 *   Class B baseline file (`.agent/terminal-guard/allowlist.json`,
 *   `.agent/scope-guard/policy.json`, or `.agent/orchestrate/settings.json`)
 *   is absent, escapes the declared `targetRoot`, exceeds `maxFileBytes`, or
 *   cannot be read.
 *   Decision: fail-closed baseline read guard refuses the missing or
 *   unreadable baseline file with its exact repo-relative path and failure
 *   detail.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns a typed fail-closed overlay refusal (`preEffectFailure`
 *   or `valueRefusal` per `overlayMergeTypes`, naming the offending baseline
 *   path and closed refusal detail, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-SCHEMA-REFUSAL`: Condition: a required baseline file
 *   contains malformed or non-declarative JSON (`LIMIT-01`), omits
 *   `"schema_version"`, supplies a non-integer or unknown `schema_version`, or
 *   violates its expected guard or orchestrator schema shape.
 *   Decision: schema guard validates the baseline payload fail-closed against
 *   integer `"schema_version": 1` (`SUPPORTED_HARNESS_SCHEMA_VERSION`) and
 *   its corresponding `HarnessGuardConfigKind`.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed overlay refusal (`valueRefusal`,
 *   naming the offending baseline path, closed refusal detail, and preserved
 *   `HarnessSchemaGuardError` cause, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-NON-EMPTY-CLASS-A-TOOLCHAINS`: Condition:
 *   `.agent/terminal-guard/allowlist.json` satisfies `"schema_version": 1`
 *   schema parsing but declares one or more repo-specific entries in
 *   `"toolchains"`.
 *   Decision: Class A baseline purity check enforces that distributed
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`.
 *   Dependency: none (pure inspection of the parsed `AllowlistGuardConfig`
 *   returned by `HarnessSchemaGuardPort.parseGuardConfig`).
 *   Outcome: returns a typed fail-closed overlay refusal (`valueRefusal`,
 *   naming `.agent/terminal-guard/allowlist.json` and the non-empty Class A
 *   `"toolchains"` violation, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-VALIDATED-SUCCESS`: Condition: every required Class A and
 *   Class B baseline file exists under the declared `targetRoot`, passes
 *   fail-closed `"schema_version": 1` parsing via
 *   `HarnessSchemaGuardPort.parseGuardConfig`, and Class A
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`, while native vendor IDE JSON files remain excluded from
 *   `"schema_version": 1` scope.
 *   Decision: assembles the immutable validated baseline inventory record
 *   purely in memory without mutating any file on disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns the immutable validated baseline guard and orchestrator
 *   asset inventory record containing the required baseline descriptors,
 *   empty Class A `"toolchains"` attestation, vendor IDE JSON exclusions, and
 *   validated `AllowlistGuardConfig`, `ScopePolicyGuardConfig`, and
 *   `OrchestrateSettingsGuardConfig` payloads.
 *
 * Rationale: Exposing `GuardConfigAssetsPort` as a dedicated pure port lets
 * verification and packaging consumers (`self-verify-capability` and
 * `dist-package-stager`) consume the authoritative baseline asset inventory
 * and read-only validation over injected ports without depending on overlay
 * mergers, entrypoint wiring, or OS adapters. Because inventory inspection
 * performs zero disk mutations, refusals stay restricted to `valueRefusal`
 * and `preEffectFailure` and omit CLI exit codes so exit-code mapping stays
 * exclusively at CLI composition roots.
 */
