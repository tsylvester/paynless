import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  CreateNodeFilesystemAdapterFn,
  NodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type {
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { CreateSelfVerifyCapabilityPortFn } from "@paynless/self-verify-capability/self-verify-capability-port/interface";
import type { SelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { WiredCliCapabilityDeclaration } from "../paynlessCliArgIntake/paynlessCliArgIntake.interface.ts";

/**
 * Canonical ordered tuple of deterministic CLI exit codes emitted by
 * {@link PaynlessCliBinaryPort} (`REQ-M2-CLI-02`):
 * - `0`: conformant execution
 * - `1`: capability verification violation or pre-effect runtime failure
 * - `2`: pre-run configuration, intake, unwired-capability, or value refusal
 */
export const PAYNLESS_CLI_EXIT_CODES = [0, 1, 2] as const;

/**
 * Closed set of deterministic process exit codes returned by
 * {@link PaynlessCliInvocationOutcome}.
 */
export type PaynlessCliExitCode = (typeof PAYNLESS_CLI_EXIT_CODES)[number];

/**
 * Canonical ordered tuple of structured CLI outcome dispositions emitted in
 * {@link PaynlessCliInvocationOutcome} and telemetry outcome events
 * (`REQ-M2-CLI-02`, `REQ-M2-CLI-04`).
 */
export const PAYNLESS_CLI_OUTCOME_DISPOSITIONS = [
  "conformant",
  "verificationViolation",
  "valueRefusal",
  "preEffectFailure",
] as const;

/**
 * Closed set of structured CLI outcome dispositions.
 */
export type PaynlessCliOutcomeDisposition =
  (typeof PAYNLESS_CLI_OUTCOME_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of wired capability discriminator kinds active in
 * this composition root (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`).
 */
export const PAYNLESS_CLI_WIRED_CAPABILITY_KINDS = ["self-verify"] as const;

/**
 * Closed set of wired capability discriminator kinds dispatched exhaustively by
 * `runPaynlessCli`.
 */
export type PaynlessCliWiredCapabilityKind =
  (typeof PAYNLESS_CLI_WIRED_CAPABILITY_KINDS)[number];

/**
 * Canonical port identifier recorded on invocation telemetry spans and outcome
 * events (`REQ-M2-CLI-04`).
 */
export const PAYNLESS_CLI_PORT_NAME = "PaynlessCliBinaryPort" as const;

/**
 * Closed literal type for {@link PAYNLESS_CLI_PORT_NAME}.
 */
export type PaynlessCliPortName = typeof PAYNLESS_CLI_PORT_NAME;

/**
 * Canonical telemetry target identifier recorded on invocation spans and
 * structured outcome events (`REQ-M2-CLI-04`).
 */
export const PAYNLESS_CLI_TELEMETRY_TARGET =
  "paynless-cli-main-wiring" as const;

/**
 * Closed literal type for {@link PAYNLESS_CLI_TELEMETRY_TARGET}.
 */
export type PaynlessCliTelemetryTarget = typeof PAYNLESS_CLI_TELEMETRY_TARGET;

/**
 * Additive `wiring` registration binding `SelfVerifyCapabilityPort` together
 * with `StandardsCorpusPort`, `DigestAndFragmentPort`, and either a
 * per-invocation `CreateGuardConfigAssetsPortFn` factory (preferred so
 * `--target <dir>` binds to the target-root `FilesystemPort`) or a
 * pre-constructed `GuardConfigAssetsPort` for
 * `verify --self [--target <dir>]` (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`).
 */
export interface PaynlessCliSelfVerifyWiring {
  /** Closed capability discriminator kind. */
  readonly kind: "self-verify";
  /** CLI intake declaration matched by `paynlessCliArgIntake`. */
  readonly declaration: WiredCliCapabilityDeclaration;
  /** Injected `StandardsCorpusPort` collaborator for `SelfVerifyCapabilityPort`. */
  readonly standardsCorpusPort: StandardsCorpusPort;
  /** Injected `DigestAndFragmentPort` collaborator for `SelfVerifyCapabilityPort`. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Optional pre-constructed `GuardConfigAssetsPort` collaborator for `SelfVerifyCapabilityPort` (used when `createGuardConfigAssetsPort` is omitted). */
  readonly guardConfigAssetsPort?: GuardConfigAssetsPort;
  /** Optional factory binding per-invocation `{ filesystemPort, harnessSchemaGuardPort }` into `GuardConfigAssetsPort` (takes precedence over `guardConfigAssetsPort`). */
  readonly createGuardConfigAssetsPort?: CreateGuardConfigAssetsPortFn;
  /** Factory binding per-invocation `SelfVerifyCapabilityPortDeps` into `SelfVerifyCapabilityPort`. */
  readonly createSelfVerifyCapabilityPort: CreateSelfVerifyCapabilityPortFn;
}

/**
 * Discriminated union of additive per-subcommand capability `wiring`
 * registrations admitted by {@link PaynlessCliBinaryPortDeps} (`REQ-M2-CLI-02`,
 * `REQ-M2-CLI-03`).
 */
export type PaynlessCliCapabilityWiring = PaynlessCliSelfVerifyWiring;

/**
 * Composition-root dependency bindings supplied to
 * {@link CreatePaynlessCliBinaryPortFn} and {@link RunPaynlessCliFn}
 * (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`, `REQ-M2-CLI-04`).
 */
export interface PaynlessCliBinaryPortDeps {
  /** Mandatory need edge: pure repository path taxonomy port. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Mandatory need edge: fail-closed harness JSON schema guard port. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Mandatory need edge: factory binding target-root-confined `NodeFilesystemAdapterPort`. */
  readonly createNodeFilesystemAdapter: CreateNodeFilesystemAdapterFn;
  /** Optional injected `FilesystemPort` substitute overriding target-root adapter creation in tests. */
  readonly filesystemPort?: FilesystemPort;
  /** Optional structural `NodeFilesystemTelemetryObserver` defaulting to a production no-op observer. */
  readonly telemetryObserver?: NodeFilesystemTelemetryObserver;
  /** Additive per-subcommand capability `wiring` registrations dispatched exhaustively. */
  readonly capabilityWirings: readonly PaynlessCliCapabilityWiring[];
  /** Optional intake declarations passed to `paynlessCliArgIntake`; defaults to registered wiring declarations. */
  readonly intakeDeclarations?: readonly WiredCliCapabilityDeclaration[];
}

/**
 * Trusted runtime parameters passed to {@link PaynlessCliRunFn} and
 * {@link RunPaynlessCliFn} (`REQ-M2-CLI-02`).
 */
export interface PaynlessCliRunParams {
  /** Caller-supplied default target root used when `--target` is omitted. */
  readonly defaultTargetRoot: string;
}

/**
 * Narrowed untrusted payload shape representing raw CLI arguments passed to
 * {@link PaynlessCliRunFn} (`REQ-M2-CLI-02`).
 */
export interface PaynlessCliRunPayload {
  /** Raw CLI argument vector excluding executable and script path. */
  readonly argv: readonly string[];
}

/**
 * Immutable, structured CLI invocation outcome returned by
 * {@link PaynlessCliBinaryPort.run} (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`,
 * `REQ-M2-CLI-04`).
 */
export interface PaynlessCliInvocationOutcome {
  /** Deterministic closed process exit code (`0`, `1`, or `2`). */
  readonly exitCode: PaynlessCliExitCode;
  /** Closed structured outcome disposition. */
  readonly disposition: PaynlessCliOutcomeDisposition;
  /** Invoked subcommand token, or `"<none>"` when absent/malformed. */
  readonly command: string;
  /** Target root resolved for this invocation. */
  readonly targetRoot: string;
  /** Human-readable diagnostic or summary message. */
  readonly summary: string;
  /** Structured refusal or violation detail carried on non-zero outcomes. */
  readonly refusalDetail?: string;
  /** Complete deterministic `SelfVerifyFinding` diagnostics preserved from `SelfVerifyCapabilityPort`. */
  readonly findings?: readonly SelfVerifyFinding[];
}

/**
 * Asynchronous CLI execution operation exposed by {@link PaynlessCliBinaryPort}
 * (`REQ-M2-CLI-02`, `REQ-M2-CLI-04`).
 */
export type PaynlessCliRunFn = (
  params: PaynlessCliRunParams,
  payload: unknown,
) => Promise<PaynlessCliInvocationOutcome>;

/**
 * Exported shared-equipment CLI composition-root port (`REQ-M2-CLI-02`,
 * `REQ-M2-CLI-04`).
 */
export interface PaynlessCliBinaryPort {
  /** Executes one CLI invocation over untrusted `payload` arguments with structured telemetry. */
  readonly run: PaynlessCliRunFn;
}

/**
 * Factory signature binding {@link PaynlessCliBinaryPortDeps} into an immutable
 * {@link PaynlessCliBinaryPort} (`REQ-M2-CLI-02`, `REQ-M2-CLI-04`).
 */
export type CreatePaynlessCliBinaryPortFn = (
  deps: PaynlessCliBinaryPortDeps,
) => PaynlessCliBinaryPort;

/**
 * Standalone composition-root invocation signature backing
 * {@link PaynlessCliBinaryPort.run} (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`,
 * `REQ-M2-CLI-04`).
 */
export type RunPaynlessCliFn = (
  deps: PaynlessCliBinaryPortDeps,
  params: PaynlessCliRunParams,
  payload: unknown,
) => Promise<PaynlessCliInvocationOutcome>;
