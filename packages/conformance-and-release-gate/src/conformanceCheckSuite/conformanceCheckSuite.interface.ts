import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { StagedReleasePackagePort } from "@paynless/dist-package-stager/staged-release-package-port";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { CreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateNodeTarballArchiveAdapterFn } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ConformanceCheckFailure,
  ConformanceConfigurationRefusal,
  ConformanceProofReceipt,
  ConformanceTelemetryObserver,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";

/**
 * Canonical port identifier recorded on conformance telemetry spans and
 * structured outcome events (`REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 */
export const CONFORMANCE_PROOF_RECEIPT_PORT_NAME =
  "ConformanceProofReceiptPort" as const;

/**
 * Closed literal type for {@link CONFORMANCE_PROOF_RECEIPT_PORT_NAME}.
 */
export type ConformanceProofReceiptPortName =
  typeof CONFORMANCE_PROOF_RECEIPT_PORT_NAME;

/**
 * Canonical telemetry target identifier recorded on conformance spans and
 * structured outcome events (`REQ-M5-CRG-07`).
 */
export const CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET =
  "conformance-check-suite" as const;

/**
 * Closed literal type for {@link CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET}.
 */
export type ConformanceCheckSuiteTelemetryTarget =
  typeof CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET;

/**
 * Result returned by the Rust consumer crate non-transitivity audit boundary
 * (`CHECK-03`, `REQ-M5-CRG-03`).
 */
export interface RustCrateAuditResult {
  readonly ok: boolean;
  readonly crateEntries: readonly string[];
  readonly detail?: string;
}

/**
 * Injectable boundary for `CHECK-03` executing `cargo package --list` (or a
 * deterministic test substitute) over a disposable Rust consumer crate fixture
 * (`REQ-M5-CRG-03`).
 */
export type AuditRustConsumerCrateFn = (
  crateRoot: string,
) => Promise<RustCrateAuditResult>;

/**
 * Input payload accepted by {@link ConformanceProofReceiptPort.runConformanceChecks}
 * (`REQ-M5-CRG-01` through `REQ-M5-CRG-04`).
 */
export interface ConformanceRunInput {
  /** Optional pre-staged release handle; when omitted, `stagedReleasePackagePort.stageRelease` is invoked. */
  readonly stagedReleaseHandle?: StagedReleasePackageHandle;
  /** Optional disposable working root for `CHECK-02`/`04`/`05` and `CHECK-03` fixtures. */
  readonly workRoot?: string;
  /** Optional planted Class D or `*site*` path injected to prove must-fail `CHECK-01` blocking. */
  readonly plantedLeakRelativePath?: string;
  /** Optional fixture root containing planted leak files for must-fail `CHECK-01` tests. */
  readonly plantedLeakFixtureRoot?: string;
  /** Recorded `node --test` unit test suite pass flag (defaults to `true`). */
  readonly recordedUnitTestsPassed?: boolean;
  /** Optional recorded `paynless verify --self` pass flag; when omitted, verified via `paynlessCliBinaryPort`. */
  readonly recordedSelfVerifyPassed?: boolean;
}

/**
 * Composition-root dependency bindings supplied to
 * {@link CreateConformanceProofReceiptPortFn} (`REQ-M5-CRG-01` through
 * `REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 */
export interface ConformanceCheckSuiteDeps {
  readonly stagedReleasePackagePort: StagedReleasePackagePort;
  readonly pathTaxonomyPort: PathTaxonomyPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly createNodeFilesystemAdapter: CreateNodeFilesystemAdapterFn;
  readonly createNodeTarballArchiveAdapter: CreateNodeTarballArchiveAdapterFn;
  readonly paynlessCliBinaryPort: PaynlessCliBinaryPort;
  readonly stagingFilesystemPort?: FilesystemPort;
  readonly tarballArchivePort?: TarballArchivePort;
  readonly auditRustConsumerCrate?: AuditRustConsumerCrateFn;
  readonly telemetryObserver?: ConformanceTelemetryObserver;
}

/**
 * Success arm returned by {@link ConformanceProofReceiptPort.runConformanceChecks}
 * (`REQ-M5-CRG-04`).
 */
export interface RunConformanceChecksSuccess {
  readonly ok: true;
  readonly receipt: ConformanceProofReceipt;
}

/**
 * Two-arm direct outcome union returned by
 * {@link ConformanceProofReceiptPort.runConformanceChecks}.
 */
export type RunConformanceChecksOutcome =
  RunConformanceChecksSuccess | ConformanceCheckFailure;

/**
 * Non-interactive conformance check runner executing `CHECK-01` through
 * `CHECK-05` alongside recorded `node --test` and `paynless verify --self`
 * evidence (`REQ-M5-CRG-01` through `REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 */
export type RunConformanceChecksFn = (
  input?: unknown,
) => Promise<RunConformanceChecksOutcome>;

/**
 * Exported composition-root port for `@paynless/conformance-and-release-gate`
 * returning an immutable {@link ConformanceProofReceipt} (`0` failures on
 * pass, or fail-closed offending-check diagnostics on any failure;
 * `REQ-M5-CRG-01` through `REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 */
export interface ConformanceProofReceiptPort {
  readonly portName: ConformanceProofReceiptPortName;
  readonly runConformanceChecks: RunConformanceChecksFn;
}

/**
 * Success arm returned by {@link CreateConformanceProofReceiptPortFn}.
 */
export interface CreateConformanceProofReceiptPortSuccess {
  readonly ok: true;
  readonly port: ConformanceProofReceiptPort;
}

/**
 * Two-arm direct outcome union returned by
 * {@link CreateConformanceProofReceiptPortFn} (`REQ-M5-CRG-04`).
 */
export type CreateConformanceProofReceiptPortOutcome =
  CreateConformanceProofReceiptPortSuccess | ConformanceConfigurationRefusal;

/**
 * Factory signature admitting dependencies once at construction time,
 * returning either an immutable {@link ConformanceProofReceiptPort} or a typed
 * pre-run {@link ConformanceConfigurationRefusal} (`REQ-M5-CRG-04`,
 * `REQ-M5-CRG-07`).
 */
export type CreateConformanceProofReceiptPortFn = (
  deps: unknown,
) => CreateConformanceProofReceiptPortOutcome;
