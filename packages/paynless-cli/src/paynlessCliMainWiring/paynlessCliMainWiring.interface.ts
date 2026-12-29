import type { CreateConsumerInstallUpdateCapabilityPortFn } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port/interface";
import type { CreateConsumerVerifyCapabilityPortFn } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/interface";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  CreateNodeFilesystemAdapterFn,
  NodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateNodeGitMetadataAdapterFn } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/interface";
import type { CreateNodeTarballArchiveAdapterFn } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter/interface";
import type {
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { CreateSelfVerifyCapabilityPortFn } from "@paynless/self-verify-capability/self-verify-capability-port/interface";
import type { SelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/interface";
import type { CreateSpecLinterCommandPortFn } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import type { CreateSpecHygieneEnginePortFn } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port/interface";
import type { SpecOwnershipPolicy } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type { WiredCliCapabilityDeclaration } from "../paynlessCliArgIntake/paynlessCliArgIntake.interface.ts";

/**
 * Canonical ordered tuple of deterministic CLI exit codes emitted by
 * {@link PaynlessCliBinaryPort} (`REQ-M2-CLI-02`, `REQ-M4-CLI-01`,
 * `REQ-M4-CLI-02`):
 * - `0`: conformant execution, install, or update
 * - `1`: capability verification violation, precondition failure, or runtime failure
 * - `2`: pre-run configuration, intake, unwired-capability, already-installed, or value refusal
 * - `3`: fail-closed `"schema_version": 1` or manifest Class-D refusal
 * - `4`: consumer verification or pre-update drift
 */
export const PAYNLESS_CLI_EXIT_CODES = [0, 1, 2, 3, 4] as const;

/**
 * Closed set of deterministic process exit codes returned by
 * {@link PaynlessCliInvocationOutcome}.
 */
export type PaynlessCliExitCode = (typeof PAYNLESS_CLI_EXIT_CODES)[number];

/**
 * Canonical ordered tuple of structured CLI outcome dispositions emitted in
 * {@link PaynlessCliInvocationOutcome} and telemetry outcome events
 * (`REQ-M2-CLI-02`, `REQ-M2-CLI-04`, `REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const PAYNLESS_CLI_OUTCOME_DISPOSITIONS = [
  "conformant",
  "verificationViolation",
  "valueRefusal",
  "preEffectFailure",
  "postEffectFailure",
  "preconditionFailed",
  "alreadyInstalled",
  "schemaRefusal",
  "drift",
] as const;

/**
 * Closed set of structured CLI outcome dispositions.
 */
export type PaynlessCliOutcomeDisposition =
  (typeof PAYNLESS_CLI_OUTCOME_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of wired capability discriminator kinds active in
 * this composition root (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`, `REQ-M3-CLI-01`,
 * `REQ-M3-CLI-02`, `REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const PAYNLESS_CLI_WIRED_CAPABILITY_KINDS = [
  "self-verify",
  "check-specs",
  "consumer-verify",
  "consumer-install",
  "consumer-update",
] as const;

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
 * Additive `wiring` registration binding `SpecLinterCommandPort` together with
 * `DigestAndFragmentPort`, `CreateSpecHygieneEnginePortFn`, and
 * `CreateNodeGitMetadataAdapterFn` (plus optional `GitMetadataPort` test
 * substitute and pass-through spec-guard configuration) for
 * `check-specs [--target <dir>]` (`REQ-M3-CLI-01`, `REQ-M3-CLI-02`).
 */
export interface PaynlessCliCheckSpecsWiring {
  /** Closed capability discriminator kind. */
  readonly kind: "check-specs";
  /** CLI intake declaration matched by `paynlessCliArgIntake`. */
  readonly declaration: WiredCliCapabilityDeclaration;
  /** Injected `DigestAndFragmentPort` collaborator for `SpecLinterCommandPort`. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Factory binding per-invocation `SpecHygieneEnginePortDeps` into `SpecHygieneEnginePort`. */
  readonly createSpecHygieneEnginePort: CreateSpecHygieneEnginePortFn;
  /** Factory binding target-root-confined `NodeGitMetadataAdapterPort`. */
  readonly createNodeGitMetadataAdapter: CreateNodeGitMetadataAdapterFn;
  /** Optional injected `GitMetadataPort` substitute overriding target-root Git adapter creation in tests. */
  readonly gitMetadataPort?: GitMetadataPort;
  /** Factory binding `SpecLinterCommandPortDeps` into `SpecLinterCommandPort`. */
  readonly createSpecLinterCommandPort: CreateSpecLinterCommandPortFn;
  /** Optional ownership policy passed through to `SpecLinterCommandPort.run`. */
  readonly ownershipPolicy?: SpecOwnershipPolicy;
  /** Optional specs directory override passed through to `SpecLinterCommandPort.run`. */
  readonly specsDirectory?: string;
  /** Optional git executable override passed through to `SpecLinterCommandPort.run`. */
  readonly gitExecutable?: string;
  /** Optional git command timeout override (ms) passed through to `SpecLinterCommandPort.run`. */
  readonly timeoutMs?: number;
  /** Optional git command max output bytes override passed through to `SpecLinterCommandPort.run`. */
  readonly maxOutputBytes?: number;
}

/**
 * Additive `wiring` registration binding `ConsumerVerifyCapabilityPort`
 * together with `DigestAndFragmentPort` for consumer `verify [--target <dir>]`
 * (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export interface PaynlessCliConsumerVerifyWiring {
  /** Closed capability discriminator kind. */
  readonly kind: "consumer-verify";
  /** CLI intake declaration matched by `paynlessCliArgIntake`. */
  readonly declaration: WiredCliCapabilityDeclaration;
  /** Injected `DigestAndFragmentPort` collaborator for `ConsumerVerifyCapabilityPort`. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Factory binding per-invocation `ConsumerVerifyCapabilityPortDeps` into `ConsumerVerifyCapabilityPort`. */
  readonly createConsumerVerifyCapabilityPort: CreateConsumerVerifyCapabilityPortFn;
}

/**
 * Shared collaborator fields for additive consumer `install` and `update`
 * lifecycle capability registrations (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export interface PaynlessCliConsumerLifecycleWiringBase {
  /** CLI intake declaration matched by `paynlessCliArgIntake`. */
  readonly declaration: WiredCliCapabilityDeclaration;
  /** Injected `DigestAndFragmentPort` collaborator for consumer verify and lifecycle ports. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Factory binding per-invocation `ConsumerVerifyCapabilityPortDeps` into `ConsumerVerifyCapabilityPort`. */
  readonly createConsumerVerifyCapabilityPort: CreateConsumerVerifyCapabilityPortFn;
  /** Factory binding per-invocation `ConsumerInstallUpdateCapabilityPortDeps` into `ConsumerInstallUpdateCapabilityPort`. */
  readonly createConsumerInstallUpdateCapabilityPort: CreateConsumerInstallUpdateCapabilityPortFn;
  /** Factory binding target-root-confined `NodeGitMetadataAdapterPort`. */
  readonly createNodeGitMetadataAdapter: CreateNodeGitMetadataAdapterFn;
  /** Optional injected `GitMetadataPort` substitute overriding target-root Git adapter creation in tests. */
  readonly gitMetadataPort?: GitMetadataPort;
  /** Factory binding allowed-root-confined `NodeTarballArchiveAdapterPort`. */
  readonly createNodeTarballArchiveAdapter: CreateNodeTarballArchiveAdapterFn;
  /** Optional injected `TarballArchivePort` substitute overriding archive adapter creation in tests. */
  readonly tarballArchivePort?: TarballArchivePort;
  /** Optional injected payload `FilesystemPort` substitute overriding payload directory adapter creation in tests. */
  readonly payloadFilesystemPort?: FilesystemPort;
  /** Optional default packaged payload directory path used when `--tarball` is omitted. */
  readonly defaultPayloadDirectory?: string;
  /** Optional default packaged `.tgz` payload tarball path used when `--tarball` is omitted. */
  readonly payloadTarballPath?: string;
  /** Optional relative staging directory path used when unpacking `.tgz` payloads. */
  readonly tarballStagingDirPath?: string;
}

/**
 * Additive `wiring` registration binding `ConsumerInstallUpdateCapabilityPort`
 * for `install [--target <dir>] [--tarball <tgz>] [--allow-dirty]`
 * (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export interface PaynlessCliConsumerInstallWiring extends PaynlessCliConsumerLifecycleWiringBase {
  /** Closed capability discriminator kind. */
  readonly kind: "consumer-install";
}

/**
 * Additive `wiring` registration binding `ConsumerInstallUpdateCapabilityPort`
 * for `update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]`
 * (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export interface PaynlessCliConsumerUpdateWiring extends PaynlessCliConsumerLifecycleWiringBase {
  /** Closed capability discriminator kind. */
  readonly kind: "consumer-update";
}

/**
 * Discriminated union of additive per-subcommand capability `wiring`
 * registrations admitted by {@link PaynlessCliBinaryPortDeps} (`REQ-M2-CLI-02`,
 * `REQ-M2-CLI-03`, `REQ-M3-CLI-01`, `REQ-M3-CLI-02`, `REQ-M4-CLI-01`,
 * `REQ-M4-CLI-02`).
 */
export type PaynlessCliCapabilityWiring =
  | PaynlessCliSelfVerifyWiring
  | PaynlessCliCheckSpecsWiring
  | PaynlessCliConsumerVerifyWiring
  | PaynlessCliConsumerInstallWiring
  | PaynlessCliConsumerUpdateWiring;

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
