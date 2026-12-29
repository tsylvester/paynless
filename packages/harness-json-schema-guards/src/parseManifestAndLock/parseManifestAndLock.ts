/**
 * @module parseManifestAndLock
 * Package-internal fail-closed decoders for `paynless-manifest.json`,
 * `.paynless.json`, and `.paynless.lock.json` over
 * {@link schemaVersionTypes} and
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path}.
 *
 * Narrow untrusted declarative JSON once at entry with zero OS calls and zero
 * executable JS config or Node module-resolution coupling (`LIMIT-01`,
 * `SEAM-01`), enforcing integer `"schema_version": 1`
 * (`SUPPORTED_HARNESS_SCHEMA_VERSION`) fail-closed, decoupling release SemVer
 * from `schema_version` (`ITEM-07`), defaulting `.paynless.json`
 * `"chmodReadonly"` to `false` (`LIMIT-02`) while preserving arbitrary local
 * consumer keys, and verifying managed Class A/B entry paths through injected
 * `PathTaxonomyPort`.
 *
 * Folder dependencies: {@link schemaVersionTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path}.
 *
 * Requirements:
 * - `REQ-M1-SCH-01`
 * - `REQ-M1-SCH-03`
 * - `REQ-M1-SCH-04`
 * - `REQ-M1-SCH-06`
 *
 * Branches (`parsePaynlessManifest`):
 * - `BRANCH-MANIFEST-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input
 *   is malformed JSON, executable JS config syntax, or a top-level value that
 *   is not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for
 *   `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails manifest shape validation: missing
 *   or non-SemVer `version` string (decoupled from `schema_version` per
 *   `ITEM-07`), missing or malformed `class_a` or `class_b` managed entry
 *   maps, any managed entry digest that is not a lowercase 64-character
 *   hexadecimal SHA-256 string, or missing or non-string-array
 *   `class_c_protected_globs` or `class_d_forbidden_globs`.
 *   Decision: declarative manifest shape guard refuses invalid fields or
 *   digest encodings. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   schema-shape violation refusal detail for `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-FORBIDDEN-OR-MISCLASSIFIED-PATH`: Condition: manifest
 *   shape is valid, and for any entry path in `class_a` or `class_b`,
 *   `PathTaxonomyPort.classifyRepoPath` in `paynless-staging` context returns
 *   `PathTaxonomyError` (`valueRefusal`, `invalid-path`), classifies the path
 *   as `class-d` (including `*site*` and `apps/paynless-site/**`), or
 *   classifies the path outside its declared managed class (`class-a` for
 *   `class_a` entries, `class-b` for `class_b` entries).
 *   Decision: managed-path taxonomy guard refuses invalid, forbidden Class D
 *   or `*site*`, or misclassified manifest entries fail-closed.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   forbidden Class D or `*site*` path refusal detail for
 *   `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-VALID`: Condition: declarative JSON object carries
 *   integer `"schema_version": 1`, valid SemVer `version`, valid lowercase
 *   64-hex LF SHA-256 digests across `class_a` and `class_b`, valid
 *   string-array `class_c_protected_globs` and `class_d_forbidden_globs`, and
 *   `PathTaxonomyPort.classifyRepoPath` in `paynless-staging` context
 *   classifies every `class_a` entry as `class-a` and every `class_b` entry as
 *   `class-b` with zero Class D or `*site*` paths.
 *   Decision: narrows untrusted input once into the validated immutable
 *   `PaynlessManifest` record with normalized POSIX paths.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `PaynlessManifest` product record.
 *
 * Branches (`parsePaynlessConfig`):
 * - `BRANCH-CONFIG-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input is
 *   malformed JSON, executable JS config syntax, or a top-level value that is
 *   not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for `.paynless.json`).
 * - `BRANCH-CONFIG-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `.paynless.json`).
 * - `BRANCH-CONFIG-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails `.paynless.json` field validation:
 *   missing or non-SemVer pinned `version` string, present `toolchains` field
 *   that is not a declarative language-to-category string-array map, or
 *   present `chmodReadonly` field that is not a boolean.
 *   Decision: declarative config shape guard refuses invalid known fields
 *   while leaving arbitrary declarative local consumer keys permitted.
 *   Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   schema-shape violation refusal detail for `.paynless.json`).
 * - `BRANCH-CONFIG-VALID-DEFAULT-CHMOD`: Condition: declarative JSON object
 *   carries integer `"schema_version": 1`, valid SemVer pinned `version`,
 *   valid optional `toolchains` (defaulting to empty when omitted), omitted
 *   `chmodReadonly`, and any arbitrary declarative local consumer keys.
 *   Decision: narrows untrusted input once, applies `"chmodReadonly": false`
 *   default (`LIMIT-02`), and preserves all arbitrary local consumer keys
 *   verbatim. Dependency: none.
 *   Outcome: returns typed `PaynlessConfig` product record with
 *   `chmodReadonly: false` and preserved `localKeys`.
 * - `BRANCH-CONFIG-VALID-EXPLICIT-CHMOD`: Condition: declarative JSON object
 *   carries integer `"schema_version": 1`, valid SemVer pinned `version`,
 *   valid optional `toolchains`, explicit boolean `chmodReadonly`, and any
 *   arbitrary declarative local consumer keys.
 *   Decision: narrows untrusted input once, retains the explicit opt-in
 *   boolean `chmodReadonly` setting (`LIMIT-02`), and preserves all arbitrary
 *   local consumer keys verbatim. Dependency: none.
 *   Outcome: returns typed `PaynlessConfig` product record with the explicit
 *   `chmodReadonly` boolean and preserved `localKeys`.
 *
 * Branches (`parsePaynlessLock`):
 * - `BRANCH-LOCK-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input is
 *   malformed JSON, executable JS config syntax, or a top-level value that is
 *   not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for
 *   `.paynless.lock.json`).
 * - `BRANCH-LOCK-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `.paynless.lock.json`).
 * - `BRANCH-LOCK-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails lockfile shape validation: missing
 *   or malformed managed entry maps, or any managed Class A/B entry digest
 *   that is not a lowercase 64-character hexadecimal SHA-256 string.
 *   Decision: declarative lockfile shape guard refuses malformed structure or
 *   invalid digest encodings. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   schema-shape violation refusal detail for `.paynless.lock.json`).
 * - `BRANCH-LOCK-FORBIDDEN-OR-NON-MANAGED-PATH`: Condition: lockfile shape is
 *   valid, and for any entry path in the lockfile,
 *   `PathTaxonomyPort.classifyRepoPath` in `consumer` context returns
 *   `PathTaxonomyError` (`valueRefusal`, `invalid-path`) or classifies the
 *   path outside managed `class-a` or `class-b` (rejecting `class-c` and
 *   `class-d`, including `*site*` and `apps/paynless-site/**`).
 *   Decision: lockfile path-taxonomy guard refuses invalid, Class C, or
 *   forbidden Class D / `*site*` entry paths fail-closed.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   forbidden Class D or `*site*` / non-managed path refusal detail for
 *   `.paynless.lock.json`).
 * - `BRANCH-LOCK-VALID`: Condition: declarative JSON object carries integer
 *   `"schema_version": 1`, valid lowercase 64-hex LF SHA-256 digests for all
 *   managed entries, and `PathTaxonomyPort.classifyRepoPath` in `consumer`
 *   context classifies every entry path as managed `class-a` or `class-b`.
 *   Decision: narrows untrusted input once into the validated immutable
 *   `PaynlessLock` record with normalized POSIX paths.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `PaynlessLock` product record.
 *
 * Rationale: Pure declarative JSON narrowing performs no OS calls and no
 * irreversible side effects, so every refusal returns `valueRefusal` rather
 * than post-effect or in-flight dispositions that cannot occur. Manifest
 * decoding evaluates managed paths in `paynless-staging` context so
 * `Paynless`-internal Class D and `*site*` paths fail closed before release,
 * whereas lockfile decoding evaluates managed paths in `consumer` context so
 * only managed Class A/B entries are admitted. The folder stays
 * package-internal so downstream packages depend only on
 * `HarnessSchemaGuardPort`.
 */
