import { createConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import { buildConsumerUpdateOptions } from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import type {
  ConsumerUpdateEngineDeps,
  ConsumerUpdateEngineParams,
  ConsumerUpdateEnginePayload,
} from "./consumerUpdateEngine.interface.ts";

/**
 * Owned-object builder for {@link ConsumerUpdateEngineDeps} using in-memory
 * port substitutes and the real pure `ConsumerVerifyCapabilityPort`.
 */
export function buildConsumerUpdateEngineDeps(
  overrides?: Partial<ConsumerUpdateEngineDeps>,
): ConsumerUpdateEngineDeps {
  const fsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: [],
  });
  if (!fsSub.ok) {
    throw new Error(`Filesystem substitute init failed: ${fsSub.message}`);
  }
  const gitSub = createInMemoryGitMetadataPortSubstitute({
    targetRoot: "/workspace/consumer-repo",
    timeoutMs: 5_000,
    maxOutputBytes: 65_536,
    evaluationContext: "consumer-repo",
    dirtyPaths: [],
  });
  if (!gitSub.ok) {
    throw new Error(`Git substitute init failed: ${gitSub.message}`);
  }
  const tarSub = createInMemoryTarballArchivePortSubstitute({
    targetRoot: "/workspace/payload-root",
    maxArchiveBytes: 1_048_576,
    maxEntryBytes: 262_144,
    maxEntryCount: 128,
    maxTotalUncompressedBytes: 1_048_576,
    evaluationContext: "paynless-staging",
  });
  if (!tarSub.ok) {
    throw new Error(`Tarball substitute init failed: ${tarSub.message}`);
  }
  const consumerFs = overrides?.filesystemPort ?? fsSub.port;
  const verifyPort =
    overrides?.consumerVerifyCapabilityPort ??
    createConsumerVerifyCapabilityPort({
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      filesystemPort: consumerFs,
    });
  return Object.freeze({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFs,
    gitMetadataPort: gitSub.port,
    tarballArchivePort: tarSub.port,
    consumerVerifyCapabilityPort: verifyPort,
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerUpdateEngineParams}.
 */
export function buildConsumerUpdateEngineParams(): ConsumerUpdateEngineParams {
  return Object.freeze({});
}

/**
 * Owned-object builder for {@link ConsumerUpdateEnginePayload}.
 */
export function buildConsumerUpdateEnginePayload(
  overrides?: Partial<ConsumerUpdateEnginePayload>,
): ConsumerUpdateEnginePayload {
  return buildConsumerUpdateOptions(overrides);
}
