/**
 * @module terminalGuardOverlayMerger
 * Package-internal pure in-memory `.agent/terminal-guard/allowlist.json` +
 * `.paynless.json` + `.agent/terminal-guard/allowlist.local.json` overlay
 * merger and `.agent/scope-guard/policy.json` loader over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Performs strictly pure, deterministic, read-only in-memory loading and
 * merging over injected `FilesystemPort` and `HarnessSchemaGuardPort` with
 * zero uninjected OS calls, zero disk mutations, zero runtime third-party npm
 * dependencies, and strictly declarative JSON inputs (`LIMIT-01`). Enforces
 * integer `"schema_version": 1` fail-closed strictly on the fixed harness
 * guard paths (`.agent/terminal-guard/allowlist.json`, `.paynless.json`,
 * `.agent/terminal-guard/allowlist.local.json`, and
 * `.agent/scope-guard/policy.json`), excluding native vendor IDE JSON
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 * and returns typed refusal outcomes from {@link overlayMergeTypes} without
 * specifying CLI exit `3`.
 *
 * Folder dependencies: {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-02`
 * - `REQ-M2-OMC-04`
 *
 * Branches (`mergeTerminalGuardAllowlist`):
 * - `BRANCH-ALLOWLIST-BASE-FS-FAILURE`: Condition: `FilesystemPort.readText`
 *   for `.agent/terminal-guard/allowlist.json` returns `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: Class A baseline allowlist is mandatory; fail closed before
 *   schema narrowing or overlay reads.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/terminal-guard/allowlist.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-ALLOWLIST-BASE-SCHEMA-REFUSAL`: Condition:
 *   `.agent/terminal-guard/allowlist.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/terminal-guard/allowlist.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class A baseline allowlist without
 *   reading overlays or mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/terminal-guard/allowlist.json` (without claiming
 *   CLI exit `3`).
 * - `BRANCH-PAYNLESS-CONFIG-FS-FAILURE`: Condition: Class A baseline allowlist
 *   is valid and `FilesystemPort.readText` for `.paynless.json` returns a
 *   non-`not-found` `FilesystemFailure` (`path-escape`, `permission-denied`,
 *   `io-error`, or `invalid-path`).
 *   Decision: an unreadable or escaping `.paynless.json` fails closed rather
 *   than silently omitting repo-local `"toolchains"`.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path `.paynless.json`, and
 *   the opaque `FilesystemFailure.source` `Error` unchanged (without claiming
 *   CLI exit `3`).
 * - `BRANCH-PAYNLESS-CONFIG-SCHEMA-REFUSAL`: Condition: `.paynless.json` is
 *   present on disk and `HarnessSchemaGuardPort.parsePaynlessConfig` returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class C `.paynless.json` before merging.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.paynless.json` (without claiming CLI exit `3`).
 * - `BRANCH-ALLOWLIST-LOCAL-FS-FAILURE`: Condition: Class A baseline allowlist
 *   is valid, `.paynless.json` is valid or absent (`not-found`), and
 *   `FilesystemPort.readText` for optional
 *   `.agent/terminal-guard/allowlist.local.json` returns a non-`not-found`
 *   `FilesystemFailure` (`path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: an unreadable or escaping local allowlist overlay fails closed
 *   rather than silently skipping local rules.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/terminal-guard/allowlist.local.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-ALLOWLIST-LOCAL-SCHEMA-REFUSAL`: Condition: optional
 *   `.agent/terminal-guard/allowlist.local.json` is present on disk and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/terminal-guard/allowlist.local.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class C local allowlist overlay without
 *   returning a partial merge or mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/terminal-guard/allowlist.local.json` (without
 *   claiming CLI exit `3`).
 * - `BRANCH-ALLOWLIST-MERGE-SUCCESS`: Condition: Class A
 *   `.agent/terminal-guard/allowlist.json` is valid with `"schema_version": 1`,
 *   and each of Class C `.paynless.json` and optional Class C
 *   `.agent/terminal-guard/allowlist.local.json` is either absent
 *   (`not-found`) or valid with `"schema_version": 1`.
 *   Decision: deterministically merge repo-local `"toolchains"` from
 *   `.paynless.json` and optional `.agent/terminal-guard/allowlist.local.json`
 *   (together with any declarative local allowlist overlay keys in
 *   `allowlist.local.json`) over the Class A `allowlist.json` baseline in
 *   memory only, applying precedence `allowlist.local.json` over
 *   `.paynless.json` over Class A `allowlist.json` while preserving all
 *   untouched `EXISTING-01` fields and performing zero filesystem writes.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns immutable merged terminal-guard allowlist product record
 *   from {@link overlayMergeTypes} carrying `"schema_version": 1`, merged
 *   `"toolchains"`, and preserved baseline and overlay fields.
 *
 * Branches (`loadScopeGuardPolicy`):
 * - `BRANCH-SCOPE-POLICY-FS-FAILURE`: Condition: `FilesystemPort.readText`
 *   for `.agent/scope-guard/policy.json` returns `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: Class A scope-guard policy is mandatory; fail closed before
 *   schema narrowing.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/scope-guard/policy.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-SCOPE-POLICY-SCHEMA-REFUSAL`: Condition:
 *   `.agent/scope-guard/policy.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/scope-guard/policy.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid scope-guard policy without mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/scope-guard/policy.json` (without claiming CLI
 *   exit `3`).
 * - `BRANCH-SCOPE-POLICY-LOAD-SUCCESS`: Condition:
 *   `.agent/scope-guard/policy.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/scope-guard/policy.json"`) returns a valid
 *   `ScopePolicyGuardConfig` carrying `"schema_version": 1`.
 *   Decision: accept validated declarative scope-guard policy in memory only
 *   with zero filesystem writes.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns immutable validated scope-guard policy product record
 *   from {@link overlayMergeTypes} carrying `"schema_version": 1` and
 *   preserved `EXISTING-01` fields.
 *
 * Rationale: Pure read-only in-memory overlay merging performs zero disk
 * writes and zero irreversible effects, so refusals carry only pre-effect or
 * value-refusal dispositions (with no post-effect, in-flight, or single-use
 * recovery state) and never claim CLI exit `3`. Reading strictly the fixed
 * `ITEM-05` guard paths keeps excluded vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`)
 * outside harness schema validation. Treating `not-found` on Class C
 * `.paynless.json` and `.agent/terminal-guard/allowlist.local.json` as an
 * absent overlay while failing closed on any other `FilesystemFailure` or
 * schema refusal lets pure Class A baselines with empty `"toolchains"` load
 * cleanly without silently masking corrupt or unreadable local overlays.
 */
