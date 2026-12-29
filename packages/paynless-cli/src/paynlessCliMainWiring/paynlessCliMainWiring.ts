/**
 * @module paynlessCliMainWiring
 * Exported `PaynlessCliBinaryPort` (`./paynless-cli-main-wiring`, invoked by
 * `bin/paynless.mjs`) operating as a Node.js `>= 22.18.0` ESM
 * (`"type": "module"`) shared-equipment composition root with zero runtime
 * third-party npm dependencies over {@link paynlessCliArgIntake},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter},
 * {@link @paynless/self-verify-capability/self-verify-capability-port},
 * {@link @paynless/standards-corpus/standards-corpus-port}, and
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Folder dependencies:
 * {@link paynlessCliArgIntake},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter},
 * {@link @paynless/self-verify-capability/self-verify-capability-port},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Requirements:
 * - `REQ-M2-CLI-02`
 * - `REQ-M2-CLI-03`
 * - `REQ-M2-CLI-04`
 *
 * Contracts:
 * - Shared-equipment composition root (`REQ-M2-CLI-02`, stated by family):
 *   operates under Node.js `>= 22.18.0` ESM (`"type": "module"`) with zero
 *   runtime third-party npm dependencies. Whichever wired subcommand runs,
 *   binds mandatory need edges — `PathTaxonomyPort`, `HarnessSchemaGuardPort`,
 *   `FilesystemPort`, and `NodeFilesystemAdapterPort` — confined to the
 *   declared `--target` root (or an injected `FilesystemPort` substitute in
 *   tests). Accepts additive `wiring` edges per subcommand capability and
 *   optional adapter so adding or removing a capability touches only its
 *   dependency, intake declaration, dispatch arm, and capability-specific
 *   wiring without altering any sibling capability's arm, path, or outcome.
 *   Dispatches exhaustively over wired capabilities only, refuses unwired
 *   subcommands and unsupported flags fail-closed, and maps typed capability
 *   outcomes and distinct pre-run configuration refusals deterministically to
 *   process exit codes.
 * - `SelfVerifyCapabilityPort` `wiring` edge (`REQ-M2-CLI-03`): wires
 *   `SelfVerifyCapabilityPort` together with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort` (alongside the
 *   mandatory need edges) for `paynless verify --self [--target <dir>]`,
 *   exiting `0` on a conformant `Paynless` repository and fail-closed non-zero
 *   naming every offending path, schema violation, or broken `docs/agents/**`
 *   link.
 * - Port export and required telemetry instrumentation (`REQ-M2-CLI-04`):
 *   exports `PaynlessCliBinaryPort` and instruments every CLI invocation with
 *   a timestamped span (carrying command, target-root, and port identifiers)
 *   and a timestamped structured outcome event inside that span (carrying exit
 *   code, typed failure or success disposition, and refusal detail on error)
 *   through an optional structural telemetry observer defaulting to a no-op
 *   observer in production. Production code never depends on
 *   `@paynless/telemetry-capture`; instrumentation is verified in `node --test`
 *   via `InMemoryTelemetryCapture` from
 *   `@paynless/telemetry-capture/telemetry-capture/test-support`
 *   (`devDependencies`-only).
 *
 * Branches (`createPaynlessCliBinaryPort`):
 * - `BRANCH-CLI-PORT-BIND`: Condition: caller supplies composition-root
 *   bindings for mandatory need edges (`PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `NodeFilesystemAdapterPort` factory or injected
 *   `FilesystemPort`), optional structural telemetry observer, and additive
 *   per-subcommand capability `wiring` registrations.
 *   Decision: binds mandatory need edges, defaults any omitted telemetry
 *   observer to a production no-op observer without importing
 *   `@paynless/telemetry-capture`, and registers each wired capability edge
 *   independently without altering sibling capabilities.
 *   Dependency: none (stores references to need-edge collaborators, telemetry
 *   observer, and additive `wiring` registrations).
 *   Outcome: returns an immutable `PaynlessCliBinaryPort` exposing `run`.
 *
 * Branches (`runPaynlessCli`):
 * - `BRANCH-CLI-INTAKE-REFUSAL`: Condition: raw CLI arguments fail intake
 *   validation (unwired subcommand, unsupported or misplaced flag, missing
 *   flag value, or malformed argument vector).
 *   Decision: opens a timestamped invocation span carrying command,
 *   target-root, and `PaynlessCliBinaryPort` identifiers; delegates argument
 *   validation to `paynlessCliArgIntake`; refuses fail-closed before binding
 *   any target-root filesystem adapter or dispatching any capability; emits a
 *   timestamped structured outcome event carrying non-zero exit code,
 *   `valueRefusal` disposition, and intake refusal detail; closes the span.
 *   Dependency: `paynlessCliArgIntake`, structural telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `valueRefusal` disposition, and the distinct pre-run configuration
 *   refusal diagnostic without mutating disk.
 * - `BRANCH-CLI-TARGET-ADAPTER-REFUSAL`: Condition: argument intake succeeds
 *   for a wired subcommand, and binding the target-root-confined
 *   `FilesystemPort` via `NodeFilesystemAdapterPort`
 *   (`createNodeFilesystemAdapter`) fails pre-run settings admission.
 *   Decision: opens the timestamped invocation span; admits CLI arguments;
 *   attempts to construct `NodeFilesystemAdapterPort` confined to the declared
 *   `--target` root; refuses fail-closed on `NodeFsSettingsConfigurationError`
 *   before dispatching any capability; emits a timestamped structured outcome
 *   event carrying non-zero exit code, `preEffectFailure` disposition, and
 *   adapter settings refusal detail; closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`@paynless/node-filesystem-adapter/node-filesystem-adapter`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `preEffectFailure` disposition, and the preserved settings-admission
 *   refusal diagnostic.
 * - `BRANCH-CLI-UNWIRED-CAPABILITY-REFUSAL`: Condition: argument intake
 *   produces a parsed invocation whose subcommand capability `wiring` edge is
 *   absent from the composition root's active capability registry.
 *   Decision: refuses dispatch fail-closed before executing any capability
 *   operation, emits a timestamped structured outcome event carrying non-zero
 *   exit code, `valueRefusal` disposition, and unselected-capability refusal
 *   detail inside the invocation span, and closes the span.
 *   Dependency: `paynlessCliArgIntake`, structural telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `valueRefusal` disposition, and diagnostic naming the unwired
 *   subcommand.
 * - `BRANCH-CLI-WIRING-SELF-VERIFY-PASS`: Condition: argument intake admits
 *   `verify --self [--target <dir>]`, mandatory need edges
 *   (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, and target-root-confined
 *   `FilesystemPort` via `NodeFilesystemAdapterPort`) bind cleanly, and
 *   `SelfVerifyCapabilityPort` (wired with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort`) reports a conformant
 *   `Paynless` repository with zero violations.
 *   Decision: dispatches exclusively to the wired `SelfVerifyCapabilityPort`
 *   arm over the bound need edges and `verify --self` collaborators, maps the
 *   conformant outcome deterministically to exit code `0`, emits a timestamped
 *   structured outcome event carrying exit code `0` and conformant disposition
 *   inside the invocation span, and closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`NodeFilesystemAdapterPort`), `PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `FilesystemPort`, `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, `GuardConfigAssetsPort`,
 *   `SelfVerifyCapabilityPort`, structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns a conformant CLI invocation outcome with exit code `0`
 *   and structured verification summary.
 * - `BRANCH-CLI-WIRING-SELF-VERIFY-FAIL`: Condition: argument intake admits
 *   `verify --self [--target <dir>]`, mandatory need edges bind cleanly, and
 *   `SelfVerifyCapabilityPort` (wired with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort`) reports one or more
 *   baseline path, `"schema_version": 1`, empty Class A `"toolchains"`,
 *   `.gitignore` managed-block, Class D / `*site*` manifest, or
 *   `docs/agents/**` markdown link violations, or returns a typed fail-closed
 *   refusal (`valueRefusal` or `preEffectFailure`).
 *   Decision: dispatches exclusively to the wired `SelfVerifyCapabilityPort`
 *   arm, preserves every offending path, schema violation, and broken
 *   `docs/agents/**` link in the structured diagnostics, maps the violation or
 *   refusal deterministically to a fail-closed non-zero exit code, emits a
 *   timestamped structured outcome event carrying the non-zero exit code,
 *   typed failure disposition, and refusal detail inside the invocation span,
 *   and closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`NodeFilesystemAdapterPort`), `PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `FilesystemPort`, `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, `GuardConfigAssetsPort`,
 *   `SelfVerifyCapabilityPort`, structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, typed failure disposition, and complete offending-path,
 *   schema-violation, and broken-link diagnostics.
 *
 * Rationale: Separating mandatory need edges from additive per-subcommand
 * `wiring` edges and stating shared-equipment branches independently of any
 * closed subcommand list keeps `PaynlessCliBinaryPort` extensible for future
 * capabilities without altering or versioning sibling capability branches.
 * Accepting an optional structural telemetry observer that defaults to a no-op
 * observer guarantees production code stays free of `@paynless/telemetry-capture`
 * while letting `node --test` prove every span and outcome event via
 * `InMemoryTelemetryCapture`.
 */
