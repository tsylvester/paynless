import { buildStagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types/test-support";
import { buildStagedReleasePackagePort } from "@paynless/dist-package-stager/staged-release-package-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { mockCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildNodeTarballSettings } from "@paynless/node-tarball-archive-adapter/node-tarball-settings/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import { buildTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/test-support";
import { buildConformanceProofReceipt } from "../conformanceGateTypes/conformanceGateTypes.mock.ts";
import { CONFORMANCE_PROOF_RECEIPT_PORT_NAME } from "./conformanceCheckSuite.interface.ts";
import type {
  AuditRustConsumerCrateFn,
  ConformanceCheckSuiteDeps,
  ConformanceProofReceiptPort,
  ConformanceRunInput,
  CreateConformanceProofReceiptPortFn,
  CreateConformanceProofReceiptPortSuccess,
  RunConformanceChecksFn,
  RunConformanceChecksSuccess,
  RustCrateAuditResult,
} from "./conformanceCheckSuite.interface.ts";

/** Builds a valid {@link RustCrateAuditResult} fixture with zero harness entries. */
export function buildRustCrateAuditResult(
  overrides?: Partial<RustCrateAuditResult>,
): RustCrateAuditResult {
  const base: RustCrateAuditResult = {
    ok: true,
    crateEntries: ["Cargo.toml", "src/lib.rs"],
    detail: "cargo package --list returned only allowlisted crate entries.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link RustCrateAuditResult} value typed `unknown`. */
export function invalidateRustCrateAuditResult(corruptions: {
  [K in keyof RustCrateAuditResult]?: unknown;
}): unknown {
  return { ...buildRustCrateAuditResult(), ...corruptions };
}

/** Mock implementation of {@link AuditRustConsumerCrateFn}. */
export const mockAuditRustConsumerCrate: AuditRustConsumerCrateFn = async () =>
  buildRustCrateAuditResult();

/** Builds a valid {@link ConformanceRunInput} fixture. */
export function buildConformanceRunInput(
  overrides?: Partial<ConformanceRunInput>,
): ConformanceRunInput {
  const base: ConformanceRunInput = {
    stagedReleaseHandle: buildStagedReleasePackageHandle(),
    workRoot: "/workspace/tmp-conformance",
    recordedUnitTestsPassed: true,
    recordedSelfVerifyPassed: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceRunInput} value typed `unknown`. */
export function invalidateConformanceRunInput(corruptions: {
  [K in keyof ConformanceRunInput]?: unknown;
}): unknown {
  return { ...buildConformanceRunInput(), ...corruptions };
}

function buildMockPaynlessCliBinaryPort(): PaynlessCliBinaryPort {
  return {
    run: async (params) => ({
      exitCode: 0,
      disposition: "conformant",
      command: "verify",
      targetRoot: params.defaultTargetRoot,
      summary: "Conformant CLI execution.",
    }),
  };
}

/** Builds a valid {@link ConformanceCheckSuiteDeps} fixture. */
export function buildConformanceCheckSuiteDeps(
  overrides?: Partial<ConformanceCheckSuiteDeps>,
): ConformanceCheckSuiteDeps {
  const base: ConformanceCheckSuiteDeps = {
    stagedReleasePackagePort: buildStagedReleasePackagePort(),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    createNodeTarballArchiveAdapter: () => ({
      ok: true,
      value: {
        ...buildTarballArchivePort(),
        settings: buildNodeTarballSettings(),
      },
    }),
    paynlessCliBinaryPort: buildMockPaynlessCliBinaryPort(),
    auditRustConsumerCrate: mockAuditRustConsumerCrate,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceCheckSuiteDeps} value typed `unknown`. */
export function invalidateConformanceCheckSuiteDeps(corruptions: {
  [K in keyof ConformanceCheckSuiteDeps]?: unknown;
}): unknown {
  return { ...buildConformanceCheckSuiteDeps(), ...corruptions };
}

/** Builds a valid {@link RunConformanceChecksSuccess} fixture. */
export function buildRunConformanceChecksSuccess(
  overrides?: Partial<RunConformanceChecksSuccess>,
): RunConformanceChecksSuccess {
  const base: RunConformanceChecksSuccess = {
    ok: true,
    receipt: buildConformanceProofReceipt(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Mock implementation of {@link RunConformanceChecksFn}. */
export const mockRunConformanceChecks: RunConformanceChecksFn = async () =>
  buildRunConformanceChecksSuccess();

/** Builds a valid {@link ConformanceProofReceiptPort} fixture. */
export function buildConformanceProofReceiptPort(
  overrides?: Partial<ConformanceProofReceiptPort>,
): ConformanceProofReceiptPort {
  const base: ConformanceProofReceiptPort = {
    portName: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
    runConformanceChecks: mockRunConformanceChecks,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceProofReceiptPort} value typed `unknown`. */
export function invalidateConformanceProofReceiptPort(corruptions: {
  [K in keyof ConformanceProofReceiptPort]?: unknown;
}): unknown {
  return { ...buildConformanceProofReceiptPort(), ...corruptions };
}

/** Builds a valid {@link CreateConformanceProofReceiptPortSuccess} fixture. */
export function buildCreateConformanceProofReceiptPortSuccess(
  overrides?: Partial<ConformanceProofReceiptPort>,
): CreateConformanceProofReceiptPortSuccess {
  return {
    ok: true,
    port: buildConformanceProofReceiptPort(overrides),
  };
}

/** Mock implementation of {@link CreateConformanceProofReceiptPortFn}. */
export const mockCreateConformanceProofReceiptPort: CreateConformanceProofReceiptPortFn =
  () => buildCreateConformanceProofReceiptPortSuccess();
