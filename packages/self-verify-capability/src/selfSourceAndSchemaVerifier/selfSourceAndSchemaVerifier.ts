/**
 * @module selfSourceAndSchemaVerifier
 * Package-internal pure read-only verifier for `Paynless` repository root
 * Class A and Class B baseline source paths, fail-closed integer
 * `"schema_version": 1` validation on enumerated `ITEM-05` harness-owned JSON
 * files, empty Class A `"toolchains"` in
 * `.agent/terminal-guard/allowlist.json`, `.gitignore` managed-block and
 * LF-normalized digest integrity, and zero Class D / `*site*` /
 * `apps/paynless-site/**` entries in any generated or staged
 * `paynless-manifest.json`, over
 * {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Folder dependencies:
 * {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Requirements:
 * - `REQ-M2-SVC-01`
 * - `REQ-M2-SVC-02`
 * - `REQ-M2-SVC-03`
 *
 * Contracts:
 * - Baseline source path existence and taxonomy verification (`REQ-M2-SVC-01`):
 *   verifies that every required `Paynless` repository root Class A and Class B
 *   baseline source path declared by `StandardsCorpusPort` and
 *   `GuardConfigAssetsPort` exists under the declared target root via
 *   `FilesystemPort` and classifies within its expected Class A or Class B
 *   ownership class via `PathTaxonomyPort`, failing closed with exact
 *   offending-path diagnostics on any missing, unreadable, or misclassified
 *   baseline path.
 * - Harness-owned JSON schema and Class A allowlist purity verification
 *   (`REQ-M2-SVC-02`): validates integer `"schema_version": 1` fail-closed via
 *   `HarnessSchemaGuardPort` and `GuardConfigAssetsPort` strictly on the
 *   enumerated `ITEM-05` harness-owned JSON files present in the `Paynless`
 *   repository root (`.paynless.json`, `.paynless.lock.json`,
 *   `paynless-manifest.json`, `.agent/terminal-guard/allowlist.json`,
 *   `.agent/terminal-guard/allowlist.local.json`,
 *   `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`,
 *   `.agent/orchestrate/settings.local.json`), leaves native vendor IDE JSON
 *   files (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`) excluded from `"schema_version": 1` scope, and
 *   verifies that Class A `.agent/terminal-guard/allowlist.json` carries empty
 *   repo-specific `"toolchains"`.
 * - Managed `.gitignore` block, LF digest, and zero Class D manifest
 *   verification (`REQ-M2-SVC-03`): validates `.gitignore`
 *   `# >>> paynless managed` ... `# <<< paynless managed` block integrity and
 *   LF-normalized lowercase 64-hex SHA-256 digests via
 *   `DigestAndFragmentPort`, and verifies zero Class D, `*site*`, or
 *   `apps/paynless-site/**` entries in any generated or staged
 *   `paynless-manifest.json` present under the target root.
 * - Pure read-only boundary (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`, `REQ-M2-SVC-03`):
 *   operates deterministically and strictly in read-only mode over injected
 *   ports with zero uninjected OS calls, zero adapter dependencies, zero
 *   runtime third-party npm dependencies, zero disk mutations (never invoking
 *   `writeTextAtomic`, `deleteFile`, or `pruneEmptyDirectories`), and zero CLI
 *   exit code claims, returning structured `selfVerifyTypes` pass or
 *   fail-closed violation outcomes so exit-code mapping stays exclusively at
 *   CLI composition roots.
 *
 * Branches (`verifySelfSourceAndSchema`):
 * - `BRANCH-SVC-BASELINE-PATH-MISSING`: Condition: any required `Paynless`
 *   repository root Class A or Class B baseline source path declared by
 *   `StandardsCorpusPort.getInventory` or
 *   `GuardConfigAssetsPort.getBaselineInventory` is absent, fails target-root
 *   confinement, or cannot be inspected under `FilesystemPort`.
 *   Decision: fail-closed baseline presence guard records a missing or
 *   unreadable baseline path finding naming the exact repo-relative path and
 *   filesystem refusal detail.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `GuardConfigAssetsPort.getBaselineInventory`, `FilesystemPort.exists`,
 *   `FilesystemPort.stat`.
 *   Outcome: records a structured missing-baseline-path violation in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome naming every offending path without
 *   claiming any CLI exit code.
 * - `BRANCH-SVC-BASELINE-PATH-MISCLASSIFIED`: Condition: any declared Class A
 *   or Class B baseline source path fails `PathTaxonomyPort.classifyRepoPath`
 *   validation (returning `PathTaxonomyError`) or classifies outside its
 *   expected Class A or Class B baseline ownership class.
 *   Decision: fail-closed taxonomy guard rejects the invalid or misclassified
 *   baseline path and records the exact offending path alongside the expected
 *   class and actual classification or `PathTaxonomyError` detail.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: records a structured misclassified-baseline-path violation in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome naming every offending path without
 *   claiming any CLI exit code.
 * - `BRANCH-SVC-VENDOR-IDE-JSON-EXCLUDED`: Condition: a candidate JSON path
 *   under the target root classifies as `"excluded-vendor-ide-json"`
 *   (`.claude/settings*.json`, `.vscode/settings.json`, or
 *   `.cursor/hooks.json`) or `"other"` via
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`.
 *   Decision: schema scope guard exempts native vendor IDE JSON and
 *   non-harness JSON files from `"schema_version": 1` parsing without mutating
 *   them or emitting schema violations.
 *   Dependency: `HarnessSchemaGuardPort.classifyJsonSchemaTarget`.
 *   Outcome: emits zero schema findings for excluded vendor IDE JSON files and
 *   continues verification of enumerated `ITEM-05` harness-owned JSON files.
 * - `BRANCH-SVC-HARNESS-JSON-SCHEMA-REFUSAL`: Condition: an enumerated
 *   `ITEM-05` harness-owned JSON file present under the target root cannot be
 *   read via `FilesystemPort.readText` or fails fail-closed integer
 *   `"schema_version": 1` validation (missing `"schema_version"`, non-integer
 *   or unknown version, malformed or non-declarative JSON under `LIMIT-01`, or
 *   invalid schema shape) via `GuardConfigAssetsPort.validateBaselineAssets`
 *   or `HarnessSchemaGuardPort`.
 *   Decision: fail-closed schema guard rejects the unreadable or
 *   non-conformant harness-owned JSON file and preserves the exact offending
 *   repo-relative path and closed refusal detail.
 *   Dependency: `FilesystemPort.readText`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`,
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`.
 *   Outcome: records a structured schema violation finding in
 *   `selfVerifyTypes` naming the offending path and refusal cause and causes
 *   `verifySelfSourceAndSchema` to return a fail-closed failure outcome
 *   without claiming any CLI exit code.
 * - `BRANCH-SVC-NON-EMPTY-CLASS-A-TOOLCHAINS`: Condition: Class A
 *   `.agent/terminal-guard/allowlist.json` passes `"schema_version": 1`
 *   parsing but declares one or more repo-specific entries in `"toolchains"`.
 *   Decision: Class A baseline purity guard enforces that distributed
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`.
 *   Dependency: `GuardConfigAssetsPort.validateBaselineAssets`.
 *   Outcome: records a structured non-empty Class A `"toolchains"` violation
 *   naming `.agent/terminal-guard/allowlist.json` in `selfVerifyTypes`
 *   findings and causes `verifySelfSourceAndSchema` to return a fail-closed
 *   failure outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-GITIGNORE-BLOCK-OR-DIGEST-REFUSAL`: Condition: `.gitignore` is
 *   absent, unreadable via `FilesystemPort.readText`, fails single well-formed
 *   `# >>> paynless managed` ... `# <<< paynless managed` block validation via
 *   `DigestAndFragmentPort.validateGitignoreBlock`, or its LF-normalized
 *   SHA-256 digest from `DigestAndFragmentPort.computeLfSha256` disagrees with
 *   the expected digest recorded in any present generated or staged
 *   `paynless-manifest.json` or `.paynless.lock.json`.
 *   Decision: fail-closed managed-block and LF-digest integrity guard rejects
 *   missing, duplicated, reversed, or malformed markers and rejects digest
 *   mismatches.
 *   Dependency: `FilesystemPort.readText`,
 *   `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: records a structured `.gitignore` block or LF-digest violation
 *   naming `.gitignore` and exact refusal detail in `selfVerifyTypes` findings
 *   and causes `verifySelfSourceAndSchema` to return a fail-closed failure
 *   outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-MANIFEST-CLASS-D-OR-SITE-ENTRY`: Condition: any generated or
 *   staged `paynless-manifest.json` present under the target root contains an
 *   entry path rejected by `PathTaxonomyPort.classifyRepoPath`, classified as
 *   Class D, or matching `*site*` or `apps/paynless-site/**`.
 *   Decision: fail-closed manifest leak guard inspects every entry path of
 *   every present `paynless-manifest.json` and rejects any invalid, Class D,
 *   `*site*`, or `apps/paynless-site/**` entry.
 *   Dependency: `FilesystemPort.exists`,
 *   `FilesystemPort.listDirectoryRecursive`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: records a structured Class D or site-leak manifest violation
 *   naming both the manifest path and every offending entry path in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-VERIFICATION-PASS`: Condition: all required Class A and
 *   Class B baseline source paths declared by `StandardsCorpusPort` and
 *   `GuardConfigAssetsPort` exist under the declared target root and classify
 *   within their expected Class A or Class B class via `PathTaxonomyPort`; all
 *   present enumerated `ITEM-05` harness-owned JSON files pass fail-closed
 *   integer `"schema_version": 1` validation via `HarnessSchemaGuardPort` and
 *   `GuardConfigAssetsPort` while native vendor IDE JSON files remain
 *   excluded; Class A `.agent/terminal-guard/allowlist.json` carries empty
 *   repo-specific `"toolchains"`; `.gitignore` satisfies
 *   `# >>> paynless managed` ... `# <<< paynless managed` integrity and
 *   LF-normalized SHA-256 digest verification via `DigestAndFragmentPort`; and
 *   every generated or staged `paynless-manifest.json` present under the
 *   target root contains zero Class D, `*site*`, or `apps/paynless-site/**`
 *   entries.
 *   Decision: assembles the immutable structured verification summary purely
 *   in memory with zero disk mutations and zero uninjected OS calls.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `GuardConfigAssetsPort.getBaselineInventory`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`,
 *   `PathTaxonomyPort.classifyRepoPath`,
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`, `FilesystemPort.exists`,
 *   `FilesystemPort.stat`, `FilesystemPort.readText`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns an immutable `selfVerifyTypes` pass outcome with zero
 *   violations and verified baseline source, schema, `.gitignore` LF-digest,
 *   and manifest inspection summaries without claiming any CLI exit code.
 *
 * Rationale: Keeping baseline source path, harness JSON schema, Class A
 * allowlist purity, `.gitignore` managed-block and LF-digest, and zero Class D
 * manifest verification in a dedicated package-internal read-only module
 * isolates `REQ-M2-SVC-01` through `REQ-M2-SVC-03` from `docs/agents/**`
 * markdown link integrity verification and keeps the verifier purely over
 * injected ports with zero disk mutations and zero CLI exit code claims.
 */
