/**
 * Canonical ordered tuple of closed CLI flag value kinds supported by
 * {@link CliFlagDeclaration} (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export const CLI_FLAG_VALUE_KINDS = ["boolean", "string"] as const;

/**
 * Closed set of CLI flag value kinds (`boolean` switch or value-bearing `string`).
 */
export type CliFlagValueKind = (typeof CLI_FLAG_VALUE_KINDS)[number];

/**
 * Canonical ordered tuple of failure dispositions for pure CLI argument intake
 * refusals (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`). Pure argument intake performs no
 * side effects, so only `configurationRefusal` can occur.
 */
export const PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS = [
  "configurationRefusal",
] as const;

/**
 * Closed failure disposition set for `paynlessCliArgIntake`.
 */
export type PaynlessCliArgIntakeDisposition =
  (typeof PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed configuration-refusal error codes emitted
 * by `intakePaynlessCliArgs` (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export const PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES = [
  "malformedArgv",
  "missingSubcommand",
  "unwiredSubcommand",
  "unsupportedFlag",
  "misscopedFlag",
  "duplicateFlag",
  "missingFlagValue",
  "missingRequiredFlag",
  "unexpectedPositionalArg",
  "invalidTargetRoot",
] as const;

/**
 * Closed set of typed configuration-refusal error codes carried by
 * {@link PaynlessCliArgIntakeError}.
 */
export type PaynlessCliArgIntakeErrorCode =
  (typeof PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES)[number];

/**
 * Canonical target-root CLI flag token subject to syntactic path-intake
 * confinement validation when declared by a wired capability (`REQ-M2-CLI-02`).
 */
export const TARGET_ROOT_FLAG_NAME = "--target" as const;

/**
 * Closed literal type for the canonical target-root CLI flag token (`--target`).
 */
export type TargetRootFlagName = typeof TARGET_ROOT_FLAG_NAME;

/**
 * Declarative schema for a single CLI flag accepted by a wired subcommand
 * capability (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export interface CliFlagDeclaration {
  /** Flag token including leading `--` (for example, `--self` or `--target`). */
  readonly name: string;
  /** Whether the flag is a boolean switch or requires a following string value. */
  readonly valueKind: CliFlagValueKind;
  /** Whether the flag must be supplied for the subcommand to be admitted. */
  readonly required: boolean;
}

/**
 * Declarative schema describing one wired subcommand capability registered into
 * the shared-equipment CLI argument intake (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export interface WiredCliCapabilityDeclaration {
  /** Opaque identifier of the wired capability dispatched by the composition root. */
  readonly capabilityId: string;
  /** Leading CLI subcommand token matched by this wired capability. */
  readonly subcommand: string;
  /** Per-subcommand flags accepted by this wired capability. */
  readonly flags: readonly CliFlagDeclaration[];
  /** Maximum number of positional arguments admitted after the subcommand token. */
  readonly maxPositionalArgs: number;
}

/**
 * Collaborator dependencies for {@link IntakePaynlessCliArgsFn} (pure intake;
 * zero runtime collaborators).
 */
export type IntakePaynlessCliArgsDeps = Readonly<Record<never, never>>;

/**
 * Trusted configuration parameters passed by the composition root to
 * {@link IntakePaynlessCliArgsFn}.
 */
export interface IntakePaynlessCliArgsParams {
  /** Wired subcommand capability declarations active in this composition root. */
  readonly wiredCapabilities: readonly WiredCliCapabilityDeclaration[];
  /** Caller-supplied default target root used when `--target` is omitted. */
  readonly defaultTargetRoot: string;
}

/**
 * Narrowed untrusted payload shape accepted by {@link IntakePaynlessCliArgsFn}
 * after guard-on-entry validation.
 */
export interface IntakePaynlessCliArgsPayload {
  /** Raw CLI argument vector (excluding node executable and script path). */
  readonly argv: readonly string[];
}

/**
 * Immutable typed invocation admitted by {@link IntakePaynlessCliArgsFn} for
 * deterministic dispatch by the CLI composition root (`REQ-M2-CLI-01`,
 * `REQ-M2-CLI-02`).
 */
export interface AdmittedCliInvocation {
  /** Matched wired capability identifier from the matched declaration. */
  readonly capabilityId: string;
  /** Matched leading CLI subcommand token. */
  readonly subcommand: string;
  /** Validated target root directory (explicit `--target` or `defaultTargetRoot`). */
  readonly targetRoot: string;
  /** Canonical sorted list of admitted boolean flag tokens present in `argv`. */
  readonly booleanFlags: readonly string[];
  /** Validated string-valued flags keyed by declared flag token. */
  readonly stringFlags: Readonly<Record<string, string>>;
  /** Validated positional arguments admitted by the matched capability. */
  readonly positionalArgs: readonly string[];
}

/**
 * Closed, data-only configuration-refusal record returned when CLI argument
 * intake fails closed (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export interface PaynlessCliArgIntakeError {
  /** Failure disposition (`configurationRefusal` only). */
  readonly disposition: PaynlessCliArgIntakeDisposition;
  /** Closed refusal code classifying the intake failure. */
  readonly code: PaynlessCliArgIntakeErrorCode;
  /** Human-readable diagnostic refusal summary. */
  readonly message: string;
  /** Matched or rejected subcommand token, when available. */
  readonly subcommand?: string;
  /** Offending or missing flag token, when applicable. */
  readonly flag?: string;
  /** Offending argument token or invalid target-root value, when applicable. */
  readonly offendingValue?: string;
}

/**
 * Success arm of {@link IntakePaynlessCliArgsReturn}.
 */
export type IntakePaynlessCliArgsSuccessReturn = AdmittedCliInvocation;

/**
 * Error arm of {@link IntakePaynlessCliArgsReturn}.
 */
export type IntakePaynlessCliArgsErrorReturn = PaynlessCliArgIntakeError;

/**
 * Direct two-arm return union for {@link IntakePaynlessCliArgsFn}.
 */
export type IntakePaynlessCliArgsReturn =
  IntakePaynlessCliArgsSuccessReturn | IntakePaynlessCliArgsErrorReturn;

/**
 * Validating four-slot standalone signature for `intakePaynlessCliArgs`
 * (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export type IntakePaynlessCliArgsFn = (
  deps: IntakePaynlessCliArgsDeps,
  params: IntakePaynlessCliArgsParams,
  payload: unknown,
) => IntakePaynlessCliArgsReturn;
