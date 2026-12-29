import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import { buildConsumerInstallOptions } from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import type {
  ConsumerInstallEngineDeps,
  ConsumerInstallEngineParams,
  ConsumerInstallEnginePayload,
} from "./consumerInstallEngine.interface.ts";

/**
 * Owned-object builder for {@link ConsumerInstallEngineDeps} using in-memory
 * port substitutes.
 */
export function buildConsumerInstallEngineDeps(
  overrides?: Partial<ConsumerInstallEngineDeps>,
): ConsumerInstallEngineDeps {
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
  return Object.freeze({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: fsSub.port,
    gitMetadataPort: gitSub.port,
    tarballArchivePort: tarSub.port,
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerInstallEngineParams}.
 */
export function buildConsumerInstallEngineParams(): ConsumerInstallEngineParams {
  return Object.freeze({});
}

/**
 * Owned-object builder for {@link ConsumerInstallEnginePayload}.
 */
export function buildConsumerInstallEnginePayload(
  overrides?: Partial<ConsumerInstallEnginePayload>,
): ConsumerInstallEnginePayload {
  return buildConsumerInstallOptions(overrides);
}
