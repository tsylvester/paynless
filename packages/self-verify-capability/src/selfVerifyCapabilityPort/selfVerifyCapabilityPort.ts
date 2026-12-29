/**
 * @module selfVerifyCapabilityPort
 * Exported `SelfVerifyCapabilityPort` exposing the pure read-only deterministic
 * `Paynless` repository self-verifier over {@link selfVerifyTypes},
 * {@link selfSourceAndSchemaVerifier},
 * {@link docsAgentsLinkIntegrityVerifier},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Folder dependencies:
 * {@link selfVerifyTypes},
 * {@link selfSourceAndSchemaVerifier},
 * {@link docsAgentsLinkIntegrityVerifier},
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
 * - `REQ-M2-SVC-04`
 * - `REQ-M2-SVC-05`
 *
 * Contracts:
 * - Baseline source-path and taxonomy verification (`REQ-M2-SVC-01`): verifies
 *   via `FilesystemPort` that every required `Paynless` repository root
 *   Class A and Class B baseline source path declared by
 *   `StandardsCorpusPort`, `PathTaxonomyPort`, and `GuardConfigAssetsPort`
 *   exists and classifies cleanly, failing closed with exact offending-path
 *   diagnostics on any missing, unreadable, or misclassified baseline path.
 * - Harness-owned JSON schema and Class A purity verification
 *   (`REQ-M2-SVC-02`): validates integer `"schema_version": 1` fail-closed via
 *   `HarnessSchemaGuardPort` strictly on the enumerated `ITEM-05`
 *   harness-owned JSON files present in the `Paynless` repository root while
 *   excluding native vendor IDE JSON files (`.claude/settings*.json`,
 *   `.vscode/settings.json`, `.cursor/hooks.json`), and verifies Class A
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`.
 * - Managed `.gitignore` block, LF digest, and Class D manifest exclusion
 *   verification (`REQ-M2-SVC-03`): validates `.gitignore`
 *   `# >>> paynless managed` ... `# <<< paynless managed` block integrity and
 *   LF-normalized SHA-256 digests via `DigestAndFragmentPort`, and verifies
 *   zero Class D, `*site*`, or `apps/paynless-site/**` entries in any
 *   generated or staged `paynless-manifest.json` present under the declared
 *   target root.
 * - Standards corpus link integrity verification (`REQ-M2-SVC-04`): walks
 *   `docs/agents/**` markdown files via `FilesystemPort` and
 *   `StandardsCorpusPort`, verifies every intra-repository relative markdown
 *   link resolves to an existing target within the declared target root, and
 *   fails closed naming every offending file path and broken link target.
 * - Pure read-only exported port boundary (`REQ-M2-SVC-05`): exports
 *   `SelfVerifyCapabilityPort` as a pure, deterministic, read-only verifier
 *   strictly over injected ports (`StandardsCorpusPort`, `PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, and
 *   `GuardConfigAssetsPort`), with zero direct OS calls, zero adapter
 *   dependencies, zero runtime third-party npm dependencies, zero disk
 *   mutations, and typed structured pass or fail-closed violation diagnostics
 *   from `selfVerifyTypes` without CLI exit codes, verified via `node --test`
 *   against
 *   `@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`.
 *
 * Branches (`createSelfVerifyCapabilityPort`):
 * - `BRANCH-SVC-PORT-BIND`: Condition: caller supplies injected
 *   `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`,
 *   `DigestAndFragmentPort`, `FilesystemPort`, and `GuardConfigAssetsPort`
 *   collaborators.
 *   Decision: binds the six injected ports into an immutable read-only
 *   `SelfVerifyCapabilityPort` handle with zero OS calls, zero adapter
 *   dependencies, and zero disk mutations.
 *   Dependency: none (stores references to the injected ports for delegation
 *   to `selfSourceAndSchemaVerifier` and `docsAgentsLinkIntegrityVerifier`).
 *   Outcome: returns an immutable `SelfVerifyCapabilityPort` exposing
 *   `verifySelf`.
 *
 * Branches (`verifySelf`):
 * - `BRANCH-SVC-INVALID-INPUT`: Condition: caller passes malformed or invalid
 *   verification parameters or payload (such as a non-object payload or
 *   malformed optional manifest path input).
 *   Decision: fail-closed intake guard rejects invalid invocation arguments
 *   before dispatching inner verifiers or reading from `FilesystemPort`.
 *   Dependency: none.
 *   Outcome: returns a typed fail-closed `selfVerifyTypes` refusal
 *   (`valueRefusal`, naming the invalid input field and closed refusal detail,
 *   omitting CLI exit codes).
 * - `BRANCH-SVC-BASELINE-PATH-VIOLATION`: Condition: any required `Paynless`
 *   repository root Class A or Class B baseline source path declared by
 *   `StandardsCorpusPort`, `PathTaxonomyPort`, or `GuardConfigAssetsPort` is
 *   absent or misclassified under the declared target root.
 *   Decision: delegates baseline path existence and taxonomy classification
 *   checks to `selfSourceAndSchemaVerifier` and records every missing or
 *   misclassified path fail-closed.
 *   Dependency: `selfSourceAndSchemaVerifier` (invoking
 *   `StandardsCorpusPort.getInventory`,
 *   `GuardConfigAssetsPort.getBaselineInventory`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`,
 *   `PathTaxonomyPort.classifyRepoPath`, and `FilesystemPort.exists`).
 *   Outcome: returns a structured fail-closed `selfVerifyTypes` verification
 *   report naming every missing or misclassified baseline path (omitting CLI
 *   exit codes).
 * - `BRANCH-SVC-SCHEMA-OR-TOOLCHAINS-VIOLATION`: Condition: any present
 *   enumerated `ITEM-05` harness-owned JSON file under the target root omits
 *   `"schema_version"`, supplies a non-integer or unknown `schema_version`,
 *   contains malformed or non-declarative JSON, fails its schema guard, or
 *   Class A `.agent/terminal-guard/allowlist.json` carries non-empty
 *   repo-specific `"toolchains"` (while native vendor IDE JSON files
 *   `.claude/settings*.json`, `.vscode/settings.json`, and `.cursor/hooks.json`
 *   remain excluded from `"schema_version": 1` scope).
 *   Decision: delegates fail-closed `"schema_version": 1` and Class A empty
 *   `"toolchains"` verification to `selfSourceAndSchemaVerifier`, skipping
 *   excluded vendor IDE JSON files.
 *   Dependency: `selfSourceAndSchemaVerifier` (invoking
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`, and
 *   `FilesystemPort.readText`).
 *   Outcome: returns a structured fail-closed `selfVerifyTypes` verification
 *   report naming every offending harness-owned JSON path, schema refusal
 *   detail, or non-empty Class A `"toolchains"` violation (omitting CLI exit
 *   codes).
 * - `BRANCH-SVC-GITIGNORE-OR-MANIFEST-CLASS-D-VIOLATION`: Condition:
 *   `.gitignore` `# >>> paynless managed` ... `# <<< paynless managed` markers
 *   are malformed, unbalanced, duplicated, or fail LF-normalized digest
 *   integrity verification, or any generated or staged `paynless-manifest.json`
 *   present under the target root includes a Class D, `*site*`, or
 *   `apps/paynless-site/**` entry.
 *   Decision: delegates `.gitignore` managed-block validation, LF-normalized
 *   SHA-256 digest checks, and manifest Class D / `*site*` /
 *   `apps/paynless-site/**` exclusion checks to `selfSourceAndSchemaVerifier`.
 *   Dependency: `selfSourceAndSchemaVerifier` (invoking
 *   `FilesystemPort.readText`, `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`, and
 *   `PathTaxonomyPort.classifyRepoPath`).
 *   Outcome: returns a structured fail-closed `selfVerifyTypes` verification
 *   report naming every `.gitignore` integrity defect or disallowed Class D /
 *   `*site*` / `apps/paynless-site/**` manifest entry (omitting CLI exit
 *   codes).
 * - `BRANCH-SVC-DOCS-AGENTS-BROKEN-LINK`: Condition: walking `docs/agents/**`
 *   markdown files finds any intra-repository relative markdown link whose
 *   resolved target does not exist under the declared target root or escapes
 *   the target root.
 *   Decision: delegates `docs/agents/**` traversal and intra-repository
 *   relative markdown link verification to `docsAgentsLinkIntegrityVerifier`,
 *   recording every broken link fail-closed.
 *   Dependency: `docsAgentsLinkIntegrityVerifier` (invoking
 *   `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`, `FilesystemPort.readText`, and
 *   `FilesystemPort.exists`).
 *   Outcome: returns a structured fail-closed `selfVerifyTypes` verification
 *   report naming every offending `docs/agents/**` markdown file and broken
 *   link target (omitting CLI exit codes).
 * - `BRANCH-SVC-PORT-READ-OR-CONFINEMENT-FAILURE`: Condition: any read-only
 *   `FilesystemPort` or `GuardConfigAssetsPort` call fails due to target-root
 *   confinement refusal (`path-escape`), declared `maxFileBytes` overflow, or
 *   unreadable filesystem state (`io-error`, `permission-denied`,
 *   `invalid-path`, or `not-found`).
 *   Decision: stops or records the read failure fail-closed without mutating
 *   any file on disk, preserving the offending repo-relative path and opaque
 *   member cause.
 *   Dependency: `selfSourceAndSchemaVerifier`,
 *   `docsAgentsLinkIntegrityVerifier`, `FilesystemPort`,
 *   `GuardConfigAssetsPort`.
 *   Outcome: returns a typed fail-closed `selfVerifyTypes` outcome carrying
 *   `preEffectFailure` or `valueRefusal` disposition, exact offending path,
 *   and preserved cause (omitting CLI exit codes).
 * - `BRANCH-SVC-VERIFIED-PASS`: Condition: all required Class A and Class B
 *   baseline paths exist and classify cleanly; all present enumerated
 *   `ITEM-05` harness-owned JSON files pass integer `"schema_version": 1`
 *   validation (with vendor IDE JSON excluded) and Class A
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`; `.gitignore` managed-block and LF-normalized digest checks
 *   pass and any present generated or staged `paynless-manifest.json` carries
 *   zero Class D, `*site*`, or `apps/paynless-site/**` entries; and every
 *   intra-repository relative markdown link across `docs/agents/**` resolves
 *   to an existing target.
 *   Decision: aggregates deterministic read-only results from
 *   `selfSourceAndSchemaVerifier` and `docsAgentsLinkIntegrityVerifier` with
 *   zero findings and zero disk mutations.
 *   Dependency: `selfSourceAndSchemaVerifier`,
 *   `docsAgentsLinkIntegrityVerifier` (over injected `StandardsCorpusPort`,
 *   `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`,
 *   `FilesystemPort`, and `GuardConfigAssetsPort`).
 *   Outcome: returns an immutable passing `selfVerifyTypes` verification
 *   report with zero violations (omitting CLI exit codes).
 *
 * Rationale: Exposing `SelfVerifyCapabilityPort` as a pure read-only facade
 * over `selfSourceAndSchemaVerifier`, `docsAgentsLinkIntegrityVerifier`, and
 * the six injected ports keeps repository self-verification deterministic,
 * side-effect free, and unit-testable over the in-memory `FilesystemPort`
 * substitute without OS adapter dependencies. Structured outcomes omit CLI
 * exit codes so process exit-code mapping stays exclusively at CLI
 * composition roots.
 */
