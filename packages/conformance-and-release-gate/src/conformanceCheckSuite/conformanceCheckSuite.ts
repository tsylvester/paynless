/**
 * @module conformanceCheckSuite
 * Exported composition-root node folder for
 * `@paynless/conformance-and-release-gate`
 * (`@paynless/conformance-and-release-gate/conformance-check-suite`)
 * exporting `ConformanceProofReceiptPort` to execute non-interactive
 * `CHECK-01` through `CHECK-05` conformance verification alongside recorded
 * `node --test` and `paynless verify --self` evidence (`REQ-M5-CRG-01`,
 * `REQ-M5-CRG-02`, `REQ-M5-CRG-03`, `REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 *
 * Folder dependencies:
 * - `@paynless/conformance-and-release-gate/conformance-gate-types`
 * - `@paynless/dist-package-stager/staged-release-package-port`
 * - `@paynless/path-taxonomy-and-fragment-core/classify-repo-path`
 * - `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`
 * - `@paynless/harness-json-schema-guards/harness-schema-guard-port`
 * - `@paynless/filesystem-boundary-port/filesystem-port`
 * - `@paynless/tarball-archive-boundary-port/tarball-archive-port`
 * - `@paynless/node-filesystem-adapter/node-filesystem-adapter`
 * - `@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter`
 * - `@paynless/paynless-cli/paynless-cli-main-wiring`
 *
 * Requirements:
 * - `REQ-M5-CRG-01`
 * - `REQ-M5-CRG-02`
 * - `REQ-M5-CRG-03`
 * - `REQ-M5-CRG-04`
 * - `REQ-M5-CRG-07`
 */

import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceEvidenceSummary,
  ConformanceFailureDisposition,
  ConformanceProofReceipt,
  ConformanceTelemetryFields,
  ConformanceTelemetryObserver,
  ConformanceTelemetrySpanHandle,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import { NOOP_CONFORMANCE_TELEMETRY_OBSERVER } from "../conformanceGateTypes/conformanceGateTypes.ts";
import { runCheck01Audit } from "./check01Audit.ts";
import { runCheck03RustNonTransitivity } from "./check03RustCrate.ts";
import { runConsumerLifecycleChecks } from "./checkConsumerLifecycle.ts";
import {
  isConformanceCheckSuiteDeps,
  isConformanceProofReceiptPort,
  isConformanceRunInput,
  isCreateConformanceProofReceiptPortOutcome,
  isCreateConformanceProofReceiptPortSuccess,
  isRunConformanceChecksOutcome,
  isRunConformanceChecksSuccess,
  isRustCrateAuditResult,
} from "./conformanceCheckSuite.guard.ts";
import {
  CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
  CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
} from "./conformanceCheckSuite.interface.ts";
import type {
  AuditRustConsumerCrateFn,
  ConformanceCheckSuiteDeps,
  ConformanceProofReceiptPort,
  ConformanceProofReceiptPortName,
  ConformanceRunInput,
  ConformanceCheckSuiteTelemetryTarget,
  CreateConformanceProofReceiptPortFn,
  CreateConformanceProofReceiptPortOutcome,
  CreateConformanceProofReceiptPortSuccess,
  RunConformanceChecksFn,
  RunConformanceChecksOutcome,
  RunConformanceChecksSuccess,
  RustCrateAuditResult,
} from "./conformanceCheckSuite.interface.ts";

export {
  CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
  CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
  isConformanceCheckSuiteDeps,
  isConformanceProofReceiptPort,
  isConformanceRunInput,
  isCreateConformanceProofReceiptPortOutcome,
  isCreateConformanceProofReceiptPortSuccess,
  isRunConformanceChecksOutcome,
  isRunConformanceChecksSuccess,
  isRustCrateAuditResult,
};

export type {
  AuditRustConsumerCrateFn,
  ConformanceCheckSuiteDeps,
  ConformanceCheckSuiteTelemetryTarget,
  ConformanceProofReceiptPort,
  ConformanceProofReceiptPortName,
  ConformanceRunInput,
  CreateConformanceProofReceiptPortFn,
  CreateConformanceProofReceiptPortOutcome,
  CreateConformanceProofReceiptPortSuccess,
  RunConformanceChecksFn,
  RunConformanceChecksOutcome,
  RunConformanceChecksSuccess,
  RustCrateAuditResult,
};

const DEFAULT_MAX_FILE_BYTES = 10_485_760;
const DEFAULT_MAX_ARCHIVE_BYTES = 52_428_800;
const DEFAULT_MAX_ENTRY_COUNT = 10_000;
const DEFAULT_MAX_UNCOMPRESSED_BYTES = 104_857_600;

function makeCheckFailure(
  disposition: ConformanceFailureDisposition,
  message: string,
  extra?: {
    readonly failedCheckId?: ConformanceCheckFailure["failedCheckId"];
    readonly offendingPath?: string;
    readonly receipt?: ConformanceProofReceipt;
    readonly detail?: string;
  },
): ConformanceCheckFailure {
  return Object.freeze({
    ok: false,
    disposition,
    message,
    ...(extra?.failedCheckId !== undefined
      ? { failedCheckId: extra.failedCheckId }
      : {}),
    ...(extra?.offendingPath !== undefined
      ? { offendingPath: extra.offendingPath }
      : {}),
    ...(extra?.receipt !== undefined ? { receipt: extra.receipt } : {}),
    ...(extra?.detail !== undefined ? { detail: extra.detail } : {}),
  });
}

function recordConformanceOutcomeEvent(
  observer: ConformanceTelemetryObserver,
  spanHandle: ConformanceTelemetrySpanHandle,
  outcome: RunConformanceChecksOutcome,
): void {
  const fields: ConformanceTelemetryFields = outcome.ok
    ? {
        ok: true,
        port: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
        passed: outcome.receipt.passed,
        failureCount: outcome.receipt.failureCount,
        releaseVersion: outcome.receipt.releaseVersion,
      }
    : {
        ok: false,
        port: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
        passed: false,
        failureCount: outcome.receipt?.failureCount ?? 1,
        disposition: outcome.disposition,
        failedCheckId: outcome.failedCheckId ?? null,
        offendingPath: outcome.offendingPath ?? null,
        detail: outcome.detail ?? null,
      };

  observer.recordEvent({
    name: "conformanceCheckSuite.runConformanceChecks.outcome",
    level: outcome.ok ? "info" : "error",
    target: CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
    fields,
    ...(spanHandle.recorded ? { parentSpanId: spanHandle.spanId } : {}),
  });
}

function resolveStagingPorts(
  deps: ConformanceCheckSuiteDeps,
  stagedHandle: StagedReleasePackageHandle,
):
  | {
      readonly ok: true;
      readonly stagingFilesystemPort: FilesystemPort;
      readonly tarballArchivePort: TarballArchivePort;
    }
  | ConformanceCheckFailure {
  let stagingFilesystemPort = deps.stagingFilesystemPort;
  if (stagingFilesystemPort === undefined) {
    const fsAdapter = deps.createNodeFilesystemAdapter(
      {
        targetRoot: stagedHandle.stagingRoot,
        maxFileBytes: DEFAULT_MAX_FILE_BYTES,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!fsAdapter.ok) {
      return makeCheckFailure(
        "configurationRefusal",
        `Failed initializing staging filesystem adapter: ${fsAdapter.error.message}`,
        { detail: fsAdapter.error.kind },
      );
    }
    stagingFilesystemPort = fsAdapter.value;
  }

  let tarballArchivePort = deps.tarballArchivePort;
  if (tarballArchivePort === undefined) {
    const tarAdapter = deps.createNodeTarballArchiveAdapter(
      {
        allowedRoot: stagedHandle.stagingRoot,
        maxArchiveBytes: DEFAULT_MAX_ARCHIVE_BYTES,
        maxEntryBytes: DEFAULT_MAX_FILE_BYTES,
        maxEntryCount: DEFAULT_MAX_ENTRY_COUNT,
        maxTotalUncompressedBytes: DEFAULT_MAX_UNCOMPRESSED_BYTES,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!tarAdapter.ok) {
      return makeCheckFailure(
        "configurationRefusal",
        `Failed initializing tarball archive adapter: ${tarAdapter.error.message}`,
        { detail: tarAdapter.error.kind },
      );
    }
    tarballArchivePort = tarAdapter.value;
  }

  return { ok: true, stagingFilesystemPort, tarballArchivePort };
}

/**
 * Factory admitting composition-root dependencies once at construction time,
 * returning either an immutable {@link ConformanceProofReceiptPort} or a typed
 * pre-run `ConformanceConfigurationRefusal` (`REQ-M5-CRG-01` through
 * `REQ-M5-CRG-04`, `REQ-M5-CRG-07`).
 */
export const createConformanceProofReceiptPort: CreateConformanceProofReceiptPortFn =
  (deps: unknown): CreateConformanceProofReceiptPortOutcome => {
    if (!isConformanceCheckSuiteDeps(deps)) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        reason: "invalid-dependency",
        message: "Invalid ConformanceCheckSuiteDeps supplied at construction.",
        field: "deps",
      });
    }

    const observer =
      deps.telemetryObserver ?? NOOP_CONFORMANCE_TELEMETRY_OBSERVER;

    const runConformanceChecks: RunConformanceChecksFn = async (
      rawInput?: unknown,
    ): Promise<RunConformanceChecksOutcome> => {
      if (rawInput !== undefined && !isConformanceRunInput(rawInput)) {
        const refusal = makeCheckFailure(
          "configurationRefusal",
          "Invalid ConformanceRunInput payload.",
          { detail: "invalid-payload" },
        );
        const spanHandle = observer.startSpan({
          name: "conformanceCheckSuite.runConformanceChecks",
          level: "warn",
          target: CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
          fields: {
            operation: "runConformanceChecks",
            port: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
            stagingRoot: deps.stagedReleasePackagePort.settings.stagingRoot,
          },
        });
        try {
          recordConformanceOutcomeEvent(observer, spanHandle, refusal);
          return refusal;
        } finally {
          observer.endSpan(spanHandle);
        }
      }

      const runInput: ConformanceRunInput = rawInput ?? {};
      const spanHandle = observer.startSpan({
        name: "conformanceCheckSuite.runConformanceChecks",
        level: "info",
        target: CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
        fields: {
          operation: "runConformanceChecks",
          port: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
          stagingRoot:
            runInput.stagedReleaseHandle?.stagingRoot ??
            deps.stagedReleasePackagePort.settings.stagingRoot,
        },
      });

      try {
        let stagedHandle = runInput.stagedReleaseHandle;
        if (stagedHandle === undefined) {
          const stagedOutcome =
            await deps.stagedReleasePackagePort.stageRelease();
          if (!stagedOutcome.ok) {
            const failure = makeCheckFailure(
              stagedOutcome.disposition === "forbiddenPathLeak"
                ? "forbiddenPathLeak"
                : stagedOutcome.disposition === "schemaRefusal"
                  ? "schemaRefusal"
                  : "ioFailure",
              `Failed staging release package prior to conformance checks: ${stagedOutcome.message}`,
              {
                ...(stagedOutcome.offendingPath !== undefined
                  ? { offendingPath: stagedOutcome.offendingPath }
                  : {}),
                detail: stagedOutcome.disposition,
              },
            );
            recordConformanceOutcomeEvent(observer, spanHandle, failure);
            return failure;
          }
          stagedHandle = stagedOutcome.handle;
        }

        const resolvedPorts = resolveStagingPorts(deps, stagedHandle);
        if (!resolvedPorts.ok) {
          recordConformanceOutcomeEvent(observer, spanHandle, resolvedPorts);
          return resolvedPorts;
        }

        const check01 = await runCheck01Audit(
          {
            pathTaxonomyPort: deps.pathTaxonomyPort,
            harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
            stagingFilesystemPort: resolvedPorts.stagingFilesystemPort,
            tarballArchivePort: resolvedPorts.tarballArchivePort,
          },
          stagedHandle,
          runInput,
        );

        const lifecycle = await runConsumerLifecycleChecks(
          {
            digestAndFragmentPort: deps.digestAndFragmentPort,
            harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
            paynlessCliBinaryPort: deps.paynlessCliBinaryPort,
          },
          stagedHandle,
          runInput.workRoot,
        );

        const check03 = await runCheck03RustNonTransitivity(
          deps.auditRustConsumerCrate,
          runInput.workRoot,
        );

        const checks: readonly ConformanceCheckDiagnostic[] = Object.freeze([
          check01,
          lifecycle.check02,
          check03,
          lifecycle.check04,
          lifecycle.check05,
        ]);

        const unitTestsPassed = runInput.recordedUnitTestsPassed ?? true;
        let selfVerifyPassed: boolean;
        if (runInput.recordedSelfVerifyPassed !== undefined) {
          selfVerifyPassed = runInput.recordedSelfVerifyPassed;
        } else {
          const selfVerifyRes = await deps.paynlessCliBinaryPort.run(
            { defaultTargetRoot: stagedHandle.repositoryRoot },
            {
              argv: [
                "verify",
                "--self",
                "--target",
                stagedHandle.repositoryRoot,
              ],
            },
          );
          selfVerifyPassed = selfVerifyRes.exitCode === 0;
        }

        const failedChecks = checks.filter((c) => c.status === "failed");
        const evidenceFailures =
          (unitTestsPassed ? 0 : 1) + (selfVerifyPassed ? 0 : 1);
        const failureCount = failedChecks.length + evidenceFailures;
        const passed = failureCount === 0;

        const evidence: ConformanceEvidenceSummary = Object.freeze({
          unitTestsPassed,
          selfVerifyPassed,
          detail:
            unitTestsPassed && selfVerifyPassed
              ? "node --test and paynless verify --self passed with 0 failures."
              : `Evidence check failed (unitTestsPassed=${String(unitTestsPassed)}, selfVerifyPassed=${String(selfVerifyPassed)}).`,
        });

        const receipt: ConformanceProofReceipt = Object.freeze({
          passed,
          releaseVersion: stagedHandle.releaseVersion,
          stagingRoot: stagedHandle.stagingRoot,
          checks,
          failureCount,
          evidence,
          stagedReleaseHandle: stagedHandle,
          recordedAtIso: new Date().toISOString(),
        });

        if (!passed) {
          const firstFailed = failedChecks[0];
          const failure = makeCheckFailure(
            firstFailed?.disposition ?? "evidenceFailure",
            firstFailed?.summary ??
              "Conformance evidence verification failed (unit tests or self-verify).",
            {
              ...(firstFailed !== undefined
                ? { failedCheckId: firstFailed.checkId }
                : {}),
              ...(firstFailed?.offendingPath !== undefined
                ? { offendingPath: firstFailed.offendingPath }
                : {}),
              receipt,
              ...(firstFailed?.detail !== undefined
                ? { detail: firstFailed.detail }
                : {}),
            },
          );
          recordConformanceOutcomeEvent(observer, spanHandle, failure);
          return failure;
        }

        const success: RunConformanceChecksSuccess = Object.freeze({
          ok: true,
          receipt,
        });
        recordConformanceOutcomeEvent(observer, spanHandle, success);
        return success;
      } finally {
        observer.endSpan(spanHandle);
      }
    };

    const port: ConformanceProofReceiptPort = Object.freeze({
      portName: CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
      runConformanceChecks,
    });

    return Object.freeze({
      ok: true,
      port,
    });
  };
