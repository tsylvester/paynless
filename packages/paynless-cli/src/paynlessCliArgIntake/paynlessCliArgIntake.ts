/**
 * @module paynlessCliArgIntake
 * Package-internal shared-equipment CLI argument intake and per-subcommand flag
 * scoping for whatever subcommand capability is wired into the Paynless CLI
 * composition root (omitted from `exports`). Pure Node.js `>= 22.18.0` ESM
 * module with zero runtime third-party npm dependencies and zero uninjected OS
 * or filesystem calls.
 *
 * Folder dependencies: None.
 *
 * Rationale: Isolating CLI argument intake as a pure, configuration-refusal
 * boundary over the wired subcommand capability declarations lets additive
 * capability wiring register its own subcommand and flag schema without
 * altering sibling capabilities or coupling argument parsing to OS adapters.
 *
 * Requirements:
 * - `REQ-M2-CLI-01`
 * - `REQ-M2-CLI-02`
 *
 * Branches (`intakePaynlessCliArgs`):
 * - `BRANCH-EMPTY-OR-MALFORMED-ARGV`:
 *   Condition: raw CLI `argv` is not a string array, is empty, or its leading
 *   token is blank or starts with `-` instead of a subcommand name.
 *   Decision: intake guard rejects malformed or missing subcommand input before
 *   wired-capability lookup.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`malformedArgv` or `missingSubcommand`) with diagnostic detail.
 * - `BRANCH-UNWIRED-SUBCOMMAND-REFUSAL`:
 *   Condition: the leading subcommand token does not match any wired subcommand
 *   capability declaration.
 *   Decision: exhaustive closed-set lookup over wired subcommand capability
 *   declarations finds no matching wired member and refuses fail-closed.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`unwiredSubcommand`, naming the rejected subcommand token).
 * - `BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL`:
 *   Condition: any supplied flag is not declared by the matched wired
 *   subcommand capability (including `--tarball <tgz>` or `--allow-dirty` when
 *   not declared by that capability), is repeated illegally, or is a
 *   value-bearing flag whose value is missing or blank.
 *   Decision: per-subcommand flag validator checks every flag token strictly
 *   against the matched wired capability's declared flag schema and refuses
 *   fail-closed on any undeclared, mis-scoped, duplicate, or valueless flag.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`unsupportedFlag`, `misscopedFlag`, `duplicateFlag`, or
 *   `missingFlagValue`, naming the offending flag and subcommand).
 * - `BRANCH-MISSING-REQUIRED-FLAG-OR-EXTRA-POSITIONAL-REFUSAL`:
 *   Condition: a required flag or mode selector declared by the matched wired
 *   subcommand capability is absent from `argv`, or `argv` contains positional
 *   arguments not declared by that capability.
 *   Decision: completeness guard verifies all required flags and selectors of
 *   the matched wired capability are present and no undeclared positional
 *   tokens remain.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`missingRequiredFlag` or `unexpectedPositionalArg`, naming the missing
 *   flag or offending token).
 * - `BRANCH-TARGET-ROOT-CONFINEMENT-REFUSAL`:
 *   Condition: `--target <dir>` is supplied with a blank string or a path
 *   containing NUL bytes or failing syntactic path-intake validation.
 *   Decision: target-root intake guard rejects invalid `--target` values before
 *   mandatory composition-root need edges are bound to the target root.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`invalidTargetRoot`, naming the offending value).
 * - `BRANCH-WIRED-CAPABILITY-ACCEPT`:
 *   Condition: the leading subcommand token matches a wired subcommand
 *   capability declaration, all required flags and selectors are present, every
 *   supplied flag (including `--tarball <tgz>` or `--allow-dirty` solely when
 *   declared by that capability) conforms to that capability's declared flag
 *   schema, no undeclared positional tokens remain, and the resolved `--target`
 *   root (explicit or caller-supplied default working directory) passes
 *   target-root intake validation.
 *   Decision: constructs an immutable typed `AdmittedCliInvocation` carrying
 *   the matched wired capability identifier, validated per-subcommand options,
 *   and resolved target root.
 *   Dependency: none.
 *   Outcome: returns `Ok(AdmittedCliInvocation)` for deterministic dispatch by
 *   the CLI composition root.
 * - `BRANCH-VERIFY-SELF-INTAKE`:
 *   Condition: `verify` is invoked with `--self` and optional `--target <dir>`
 *   while the self-verify capability is wired, with no undeclared flags or
 *   positional arguments.
 *   Decision: matches the wired self-verify capability declaration, enforces
 *   `--self`, admits optional `--target <dir>`, and refuses `--tarball`,
 *   `--allow-dirty`, and any other undeclared flag fail-closed.
 *   Dependency: none.
 *   Outcome: returns `Ok(AdmittedCliInvocation)` bound to the wired self-verify
 *   capability identifier and resolved target root.
 */
