/**
 * @module parseGuardConfigs
 * Package-internal fail-closed decoders for `.agent/terminal-guard/allowlist.json`,
 * `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`,
 * `.agent/orchestrate/settings.json`, and `.agent/orchestrate/settings.local.json`
 * over {@link schemaVersionTypes}.
 *
 * Requirements:
 * - `REQ-M1-SCH-01`
 * - `REQ-M1-SCH-05`
 * - `REQ-M1-SCH-06`
 *
 * Branches (`parseGuardConfig`):
 * - `BRANCH-GUARD-CONFIG-MALFORMED-JSON`: Condition: untrusted input is not
 *   valid declarative JSON text (including executable JS config or Node
 *   module-resolution syntax per `LIMIT-01` and `SEAM-01`) or does not parse
 *   to a plain JSON object root.
 *   Decision: declarative JSON parse and plain-object root guard fail closed
 *   before reading any field.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and malformed or non-declarative JSON refusal detail.
 * - `BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION`: Condition: parsed root JSON
 *   object omits `schema_version`, or `schema_version` is not a safe integer
 *   equal to `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`), decoupled from release
 *   SemVer.
 *   Decision: integer schema-version guard against
 *   `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`) fails closed.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and missing, non-integer, or unsupported `schema_version`
 *   refusal detail.
 * - `BRANCH-GUARD-CONFIG-INVALID-SHAPE`: Condition: parsed root JSON object
 *   carries integer `"schema_version": 1` but violates the declarative JSON
 *   structure required for the selected guard or orchestrator config kind
 *   (including invalid `"toolchains"` structure in `allowlist.json` or
 *   `allowlist.local.json`, invalid role path-scope policy structure in
 *   `policy.json`, or invalid declarative setting structure in `settings.json`
 *   or `settings.local.json`).
 *   Decision: per-kind declarative schema-shape guard fails closed.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and schema-shape violation refusal detail.
 * - `BRANCH-GUARD-CONFIG-ALLOWLIST-SUCCESS`: Condition: selected kind is
 *   `.agent/terminal-guard/allowlist.json` (Class A baseline) or
 *   `.agent/terminal-guard/allowlist.local.json` (Class C overlay), parsed as
 *   a declarative JSON object with `"schema_version": 1` and valid declarative
 *   structure.
 *   Decision: allowlist decoder narrows the untrusted payload once at entry
 *   while preserving all `EXISTING-01` fields unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative allowlist config record carrying
 *   `"schema_version": 1`, kind discriminator, and preserved `EXISTING-01`
 *   fields.
 * - `BRANCH-GUARD-CONFIG-POLICY-SUCCESS`: Condition: selected kind is
 *   `.agent/scope-guard/policy.json` (Class A), parsed as a declarative JSON
 *   object with `"schema_version": 1` and valid declarative structure.
 *   Decision: scope-policy decoder narrows the untrusted payload once at entry
 *   while preserving all `EXISTING-01` role path-scope fields unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative scope-policy config record carrying
 *   `"schema_version": 1` and preserved `EXISTING-01` fields.
 * - `BRANCH-GUARD-CONFIG-SETTINGS-SUCCESS`: Condition: selected kind is
 *   `.agent/orchestrate/settings.json` (Class B `seed-once`) or
 *   `.agent/orchestrate/settings.local.json` (Class C overlay), parsed as a
 *   declarative JSON object with `"schema_version": 1` and valid declarative
 *   structure.
 *   Decision: orchestrate-settings decoder narrows the untrusted payload once
 *   at entry while preserving all `EXISTING-01` orchestrator setting fields
 *   unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative orchestrate-settings config record
 *   carrying `"schema_version": 1`, kind discriminator, and preserved
 *   `EXISTING-01` fields.
 *
 * Rationale: Pure JSON narrowing performs no OS calls and no irreversible side
 * effects, so all failure outcomes carry only `valueRefusal` with no
 * post-effect, in-flight, or single-use recovery state. One entry function
 * `parseGuardConfig` dispatches exhaustively over the closed five-kind guard
 * and orchestrator config subset so callers cannot bypass `"schema_version": 1`
 * or declarative-JSON checks. Existing `EXISTING-01` fields are preserved
 * rather than re-enumerated here so baseline guard and orchestrator configs
 * remain compatible while downstream overlay loaders remain behind
 * `HarnessSchemaGuardPort`.
 */

