import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_FILENAME,
} from "@paynless/dist-package-stager/release-staging-types";
import { buildStagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types/test-support";
import { mockCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildCreateNodeGitMetadataAdapterSuccess } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildConformanceProofReceiptPort } from "../conformanceCheckSuite/conformanceCheckSuite.mock.ts";
import {
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import {
  buildConformanceProofReceipt,
  buildReleaseAssetAttachment,
  buildReleasePublisherPort,
} from "../conformanceGateTypes/conformanceGateTypes.mock.ts";
import { RELEASE_PUBLICATION_DRIVER_PORT_NAME } from "./releasePublicationDriver.interface.ts";
import type {
  CreateReleasePublicationDriverFn,
  CreateReleasePublicationDriverSuccess,
  DriveReleasePublicationFn,
  ReleasePublicationDriverDeps,
  ReleasePublicationDriverPort,
  ReleasePublicationRequest,
  ReleasePublicationSuccess,
} from "./releasePublicationDriver.interface.ts";

const SAMPLE_COMMIT_SHA = "b".repeat(40);

/** Builds a valid {@link ReleasePublicationRequest} fixture defaulting safely to `dryRun: true`. */
export function buildReleasePublicationRequest(
  overrides?: Partial<ReleasePublicationRequest>,
): ReleasePublicationRequest {
  const staged = buildStagedReleasePackageHandle();
  const base: ReleasePublicationRequest = {
    repositoryRoot: "/workspace/paynless",
    releaseVersion: RELEASE_DEFAULT_VERSION,
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    dryRun: true,
    expectedChecksumsContent:
      `${staged.tarballHandle.sha256}  ${staged.tarballHandle.relativePath}\n` +
      `${staged.manifestSummary.manifestHandle.sha256}  ${RELEASE_MANIFEST_FILENAME}\n`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationRequest} value typed `unknown`. */
export function invalidateReleasePublicationRequest(corruptions: {
  [K in keyof ReleasePublicationRequest]?: unknown;
}): unknown {
  return { ...buildReleasePublicationRequest(), ...corruptions };
}

/** Builds a valid {@link ReleasePublicationDriverDeps} fixture. */
export function buildReleasePublicationDriverDeps(
  overrides?: Partial<ReleasePublicationDriverDeps>,
): ReleasePublicationDriverDeps {
  const base: ReleasePublicationDriverDeps = {
    conformanceProofReceiptPort: buildConformanceProofReceiptPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createNodeGitMetadataAdapter: () =>
      buildCreateNodeGitMetadataAdapterSuccess(),
    releasePublisherPort: buildReleasePublisherPort(),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationDriverDeps} value typed `unknown`. */
export function invalidateReleasePublicationDriverDeps(corruptions: {
  [K in keyof ReleasePublicationDriverDeps]?: unknown;
}): unknown {
  return { ...buildReleasePublicationDriverDeps(), ...corruptions };
}

/** Builds a valid {@link ReleasePublicationSuccess} fixture. */
export function buildReleasePublicationSuccess(
  overrides?: Partial<ReleasePublicationSuccess>,
): ReleasePublicationSuccess {
  const base: ReleasePublicationSuccess = {
    ok: true,
    dryRun: true,
    releaseVersion: RELEASE_DEFAULT_VERSION,
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    commitSha: SAMPLE_COMMIT_SHA,
    registryUrl: RELEASE_PUBLICATION_NPM_REGISTRY_URL,
    receipt: buildConformanceProofReceipt(),
    stagedReleaseHandle: buildStagedReleasePackageHandle(),
    verifiedAssets: [
      buildReleaseAssetAttachment(),
      buildReleaseAssetAttachment({
        name: RELEASE_MANIFEST_FILENAME,
        relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
        byteLength: 256,
      }),
      buildReleaseAssetAttachment({
        name: RELEASE_CHECKSUMS_FILENAME,
        relativePath: RELEASE_CHECKSUMS_FILENAME,
        byteLength: 192,
      }),
    ],
    publisherCallsExecuted: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Mock implementation of {@link DriveReleasePublicationFn}. */
export const mockDriveReleasePublication: DriveReleasePublicationFn =
  async () => buildReleasePublicationSuccess();

/** Builds a valid {@link ReleasePublicationDriverPort} fixture. */
export function buildReleasePublicationDriverPort(
  overrides?: Partial<ReleasePublicationDriverPort>,
): ReleasePublicationDriverPort {
  const base: ReleasePublicationDriverPort = {
    portName: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
    driveReleasePublication: mockDriveReleasePublication,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationDriverPort} value typed `unknown`. */
export function invalidateReleasePublicationDriverPort(corruptions: {
  [K in keyof ReleasePublicationDriverPort]?: unknown;
}): unknown {
  return { ...buildReleasePublicationDriverPort(), ...corruptions };
}

/** Builds a valid {@link CreateReleasePublicationDriverSuccess} fixture. */
export function buildCreateReleasePublicationDriverSuccess(
  overrides?: Partial<ReleasePublicationDriverPort>,
): CreateReleasePublicationDriverSuccess {
  return {
    ok: true,
    driver: buildReleasePublicationDriverPort(overrides),
  };
}

/** Mock implementation of {@link CreateReleasePublicationDriverFn}. */
export const mockCreateReleasePublicationDriver: CreateReleasePublicationDriverFn =
  () => buildCreateReleasePublicationDriverSuccess();
