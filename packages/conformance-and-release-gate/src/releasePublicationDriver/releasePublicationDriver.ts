/**
 * @module releasePublicationDriver
 * Exported terminal release-sink node folder for
 * `@paynless/conformance-and-release-gate`
 * (`@paynless/conformance-and-release-gate/release-publication-driver`)
 * consuming `ConformanceProofReceiptPort`, `DigestAndFragmentPort`,
 * `GitMetadataPort`, and `NodeGitMetadataAdapterPort`
 * to gate annotated Git tag `v0.1.0`, npm `@paynless/harness@0.1.0`
 * publication to `https://registry.npmjs.org`, and mirrored GitHub Release
 * asset attachment (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`,
 * `SHA256SUMS` with verified matching SHA-256 digests) behind an injected
 * release publisher boundary port (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`,
 * `REQ-M5-CRG-07`).
 *
 * Folder dependencies:
 * - `@paynless/conformance-and-release-gate/conformance-gate-types`
 * - `@paynless/conformance-and-release-gate/conformance-check-suite`
 * - `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`
 * - `@paynless/git-metadata-boundary-port/git-metadata-port`
 * - `@paynless/node-git-metadata-adapter/node-git-metadata-adapter`
 *
 * Requirements:
 * - `REQ-M5-CRG-05`
 * - `REQ-M5-CRG-06`
 * - `REQ-M5-CRG-07`
 */

import { Buffer } from "node:buffer";
import path from "node:path";
import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_PACKAGE_NAME,
} from "@paynless/dist-package-stager/release-staging-types";
import type {
  ReleaseAssetAttachment,
  ReleasePublicationStepName,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import {
  NOOP_CONFORMANCE_TELEMETRY_OBSERVER,
  admitReleasePublicationTarget,
} from "../conformanceGateTypes/conformanceGateTypes.ts";
import {
  isCreateReleasePublicationDriverOutcome,
  isCreateReleasePublicationDriverSuccess,
  isReleasePublicationDriverDeps,
  isReleasePublicationDriverPort,
  isReleasePublicationOutcome,
  isReleasePublicationRequest,
  isReleasePublicationSuccess,
} from "./releasePublicationDriver.guard.ts";
import {
  RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
} from "./releasePublicationDriver.interface.ts";
import type {
  CreateReleasePublicationDriverFn,
  CreateReleasePublicationDriverOutcome,
  CreateReleasePublicationDriverSuccess,
  DriveReleasePublicationFn,
  ReleasePublicationDriverDeps,
  ReleasePublicationDriverPort,
  ReleasePublicationDriverPortName,
  ReleasePublicationDriverTelemetryTarget,
  ReleasePublicationOutcome,
  ReleasePublicationRequest,
  ReleasePublicationSuccess,
} from "./releasePublicationDriver.interface.ts";
import {
  makePublicationFailure,
  parseChecksumsFile,
  recordPublicationOutcomeEvent,
  resolveChecksumsText,
  verifyCleanGitMetadata,
} from "./releasePublicationGates.ts";

export {
  RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
  isCreateReleasePublicationDriverOutcome,
  isCreateReleasePublicationDriverSuccess,
  isReleasePublicationDriverDeps,
  isReleasePublicationDriverPort,
  isReleasePublicationOutcome,
  isReleasePublicationRequest,
  isReleasePublicationSuccess,
};

export type {
  CreateReleasePublicationDriverFn,
  CreateReleasePublicationDriverOutcome,
  CreateReleasePublicationDriverSuccess,
  DriveReleasePublicationFn,
  ReleasePublicationDriverDeps,
  ReleasePublicationDriverPort,
  ReleasePublicationDriverPortName,
  ReleasePublicationDriverTelemetryTarget,
  ReleasePublicationOutcome,
  ReleasePublicationRequest,
  ReleasePublicationSuccess,
};

/**
 * Factory admitting composition-root dependencies once at construction time,
 * returning either an immutable {@link ReleasePublicationDriverPort} or a
 * typed pre-run `ConformanceConfigurationRefusal` (`REQ-M5-CRG-05`,
 * `REQ-M5-CRG-06`, `REQ-M5-CRG-07`).
 */
export const createReleasePublicationDriver: CreateReleasePublicationDriverFn =
  (deps: unknown): CreateReleasePublicationDriverOutcome => {
    if (!isReleasePublicationDriverDeps(deps)) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        reason: "invalid-dependency",
        message:
          "Invalid ReleasePublicationDriverDeps supplied at construction.",
        field: "deps",
      });
    }

    const observer =
      deps.telemetryObserver ?? NOOP_CONFORMANCE_TELEMETRY_OBSERVER;

    const driveReleasePublication: DriveReleasePublicationFn = async (
      rawRequest: unknown,
    ): Promise<ReleasePublicationOutcome> => {
      if (!isReleasePublicationRequest(rawRequest)) {
        const refusal = makePublicationFailure(
          "configurationRefusal",
          "Invalid ReleasePublicationRequest payload.",
          { detail: "invalid-payload" },
        );
        const spanHandle = observer.startSpan({
          name: "releasePublicationDriver.driveReleasePublication",
          level: "warn",
          target: RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
          fields: {
            operation: "driveReleasePublication",
            port: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
            dryRun: true,
          },
        });
        try {
          recordPublicationOutcomeEvent(observer, spanHandle, refusal, true);
          return refusal;
        } finally {
          observer.endSpan(spanHandle);
        }
      }

      const admitted = admitReleasePublicationTarget({
        repositoryRoot: rawRequest.repositoryRoot,
        ...(rawRequest.releaseVersion !== undefined
          ? { releaseVersion: rawRequest.releaseVersion }
          : {}),
        ...(rawRequest.tagName !== undefined
          ? { tagName: rawRequest.tagName }
          : {}),
        ...(rawRequest.dryRun !== undefined
          ? { dryRun: rawRequest.dryRun }
          : {}),
      });
      if (!admitted.ok) {
        const refusal = makePublicationFailure(
          "configurationRefusal",
          admitted.message,
          { detail: admitted.reason },
        );
        const spanHandle = observer.startSpan({
          name: "releasePublicationDriver.driveReleasePublication",
          level: "warn",
          target: RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
          fields: {
            operation: "driveReleasePublication",
            port: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
            repositoryRoot: rawRequest.repositoryRoot,
            dryRun: rawRequest.dryRun ?? true,
          },
        });
        try {
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            refusal,
            rawRequest.dryRun ?? true,
          );
          return refusal;
        } finally {
          observer.endSpan(spanHandle);
        }
      }

      const target = admitted.target;
      const spanHandle = observer.startSpan({
        name: "releasePublicationDriver.driveReleasePublication",
        level: "info",
        target: RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
        fields: {
          operation: "driveReleasePublication",
          port: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
          repositoryRoot: target.repositoryRoot,
          releaseVersion: target.releaseVersion,
          tagName: target.tagName,
          dryRun: target.dryRun,
        },
      });

      try {
        // Gate 1: Conformance proof receipt (0 failures across CHECK-01..05)
        let receipt = rawRequest.conformanceReceipt;
        if (receipt === undefined) {
          const checkOutcome =
            await deps.conformanceProofReceiptPort.runConformanceChecks({
              ...(rawRequest.stagedReleaseHandle !== undefined
                ? { stagedReleaseHandle: rawRequest.stagedReleaseHandle }
                : {}),
              ...(rawRequest.plantedLeakRelativePath !== undefined
                ? {
                    plantedLeakRelativePath: rawRequest.plantedLeakRelativePath,
                  }
                : {}),
            });
          if (!checkOutcome.ok) {
            const fail = makePublicationFailure(
              "conformanceGateFailed",
              `Release publication halted fail-closed: ${checkOutcome.message}`,
              {
                ...(checkOutcome.offendingPath !== undefined
                  ? { offendingPath: checkOutcome.offendingPath }
                  : {}),
                ...(checkOutcome.receipt !== undefined
                  ? { receipt: checkOutcome.receipt }
                  : {}),
                detail: checkOutcome.disposition,
              },
            );
            recordPublicationOutcomeEvent(
              observer,
              spanHandle,
              fail,
              target.dryRun,
            );
            return fail;
          }
          receipt = checkOutcome.receipt;
        }

        if (
          !receipt.passed ||
          receipt.failureCount !== 0 ||
          receipt.checks.some((c) => c.status !== "passed")
        ) {
          const firstFailed = receipt.checks.find((c) => c.status === "failed");
          const fail = makePublicationFailure(
            "conformanceGateFailed",
            "Release publication halted fail-closed because ConformanceProofReceipt did not pass with 0 failures.",
            {
              ...(firstFailed?.offendingPath !== undefined
                ? { offendingPath: firstFailed.offendingPath }
                : {}),
              receipt,
              detail: firstFailed?.checkId ?? "receipt-failed",
            },
          );
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            fail,
            target.dryRun,
          );
          return fail;
        }

        const stagedHandle =
          rawRequest.stagedReleaseHandle ?? receipt.stagedReleaseHandle;

        // Gate 2: SHA256SUMS digest verification via DigestAndFragmentPort
        const checksumsTextRes = await resolveChecksumsText(
          deps,
          rawRequest,
          stagedHandle,
        );
        if (!checksumsTextRes.ok) {
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            checksumsTextRes,
            target.dryRun,
          );
          return checksumsTextRes;
        }

        const parsedChecksums = parseChecksumsFile(checksumsTextRes.content);
        const expectedTarballName = stagedHandle.tarballHandle.relativePath;
        const expectedTarballSha = stagedHandle.tarballHandle.sha256;
        const expectedManifestSha =
          stagedHandle.manifestSummary.manifestHandle.sha256;

        if (
          parsedChecksums === null ||
          parsedChecksums.get(expectedTarballName) !== expectedTarballSha ||
          parsedChecksums.get(RELEASE_MANIFEST_FILENAME) !== expectedManifestSha
        ) {
          const fail = makePublicationFailure(
            "checksumMismatch",
            "Release publication halted fail-closed: SHA256SUMS digests do not match staged release assets.",
            {
              offendingPath: RELEASE_CHECKSUMS_FILENAME,
              receipt,
              detail: "sha256sums-digest-mismatch",
            },
          );
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            fail,
            target.dryRun,
          );
          return fail;
        }

        const checksumsDigest = deps.digestAndFragmentPort.computeLfSha256(
          {},
          { content: checksumsTextRes.content },
        );

        // Gate 3: Clean and available Git metadata via GitMetadataPort
        const gitMetaRes = await verifyCleanGitMetadata(
          deps,
          target.repositoryRoot,
        );
        if (!gitMetaRes.ok) {
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            gitMetaRes,
            target.dryRun,
          );
          return gitMetaRes;
        }

        const verifiedAssets: readonly ReleaseAssetAttachment[] = Object.freeze(
          [
            Object.freeze({
              name: expectedTarballName,
              relativePath: stagedHandle.tarballHandle.relativePath,
              sha256: expectedTarballSha,
              byteLength: stagedHandle.tarballHandle.byteLength,
            }),
            Object.freeze({
              name: RELEASE_MANIFEST_FILENAME,
              relativePath:
                stagedHandle.manifestSummary.manifestHandle.relativePath,
              sha256: expectedManifestSha,
              byteLength:
                stagedHandle.manifestSummary.manifestHandle.byteLength,
            }),
            Object.freeze({
              name: RELEASE_CHECKSUMS_FILENAME,
              relativePath: stagedHandle.checksumsHandle.relativePath,
              sha256: checksumsDigest.sha256Hex,
              byteLength: Buffer.byteLength(
                checksumsDigest.normalizedContent,
                "utf8",
              ),
            }),
          ],
        );

        if (target.dryRun) {
          const drySuccess: ReleasePublicationSuccess = Object.freeze({
            ok: true,
            dryRun: true,
            releaseVersion: target.releaseVersion,
            tagName: target.tagName,
            commitSha: gitMetaRes.commitSha,
            registryUrl: target.registryUrl,
            receipt,
            stagedReleaseHandle: stagedHandle,
            verifiedAssets,
            publisherCallsExecuted: Object.freeze([]),
          });
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            drySuccess,
            target.dryRun,
          );
          return drySuccess;
        }

        // Live gated execution behind injected ReleasePublisherPort
        const executedSteps: ReleasePublicationStepName[] = [];

        const tagRes = await deps.releasePublisherPort.createTag({
          repositoryRoot: target.repositoryRoot,
          tagName: target.tagName,
          commitSha: gitMetaRes.commitSha,
          annotationMessage: `Release ${RELEASE_PACKAGE_NAME}@${target.releaseVersion}`,
        });
        if (!tagRes.ok) {
          const fail = makePublicationFailure(
            "publisherFailure",
            `Release tag creation failed: ${tagRes.message}`,
            {
              failedStep: "createTag",
              receipt,
              ...(tagRes.detail !== undefined ? { detail: tagRes.detail } : {}),
            },
          );
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            fail,
            target.dryRun,
          );
          return fail;
        }
        executedSteps.push("createTag");

        const npmRes = await deps.releasePublisherPort.publishNpmPackage({
          packageDirPath: path.join(
            stagedHandle.stagingRoot,
            stagedHandle.packageDirRelativePath,
          ),
          tarballPath: path.join(
            stagedHandle.stagingRoot,
            stagedHandle.tarballHandle.relativePath,
          ),
          packageName: RELEASE_PACKAGE_NAME,
          version: target.releaseVersion,
          registryUrl: target.registryUrl,
        });
        if (!npmRes.ok) {
          const fail = makePublicationFailure(
            "publisherFailure",
            `npm publication failed: ${npmRes.message}`,
            {
              failedStep: "publishNpmPackage",
              receipt,
              ...(npmRes.detail !== undefined ? { detail: npmRes.detail } : {}),
            },
          );
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            fail,
            target.dryRun,
          );
          return fail;
        }
        executedSteps.push("publishNpmPackage");

        const ghRes = await deps.releasePublisherPort.createGitHubRelease({
          tagName: target.tagName,
          releaseName: `${RELEASE_PACKAGE_NAME} ${target.tagName}`,
          assets: verifiedAssets,
          checksumsSha256: checksumsDigest.sha256Hex,
        });
        if (!ghRes.ok) {
          const fail = makePublicationFailure(
            "publisherFailure",
            `GitHub Release creation failed: ${ghRes.message}`,
            {
              failedStep: "createGitHubRelease",
              receipt,
              ...(ghRes.detail !== undefined ? { detail: ghRes.detail } : {}),
            },
          );
          recordPublicationOutcomeEvent(
            observer,
            spanHandle,
            fail,
            target.dryRun,
          );
          return fail;
        }
        executedSteps.push("createGitHubRelease");

        const liveSuccess: ReleasePublicationSuccess = Object.freeze({
          ok: true,
          dryRun: false,
          releaseVersion: target.releaseVersion,
          tagName: target.tagName,
          commitSha: gitMetaRes.commitSha,
          registryUrl: target.registryUrl,
          receipt,
          stagedReleaseHandle: stagedHandle,
          verifiedAssets,
          publisherCallsExecuted: Object.freeze(executedSteps),
        });
        recordPublicationOutcomeEvent(
          observer,
          spanHandle,
          liveSuccess,
          target.dryRun,
        );
        return liveSuccess;
      } finally {
        observer.endSpan(spanHandle);
      }
    };

    const driver: ReleasePublicationDriverPort = Object.freeze({
      portName: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
      driveReleasePublication,
    });

    return Object.freeze({
      ok: true,
      driver,
    });
  };
