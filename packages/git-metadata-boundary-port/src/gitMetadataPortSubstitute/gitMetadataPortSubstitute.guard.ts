import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isGitMetadataPort,
  isGitMetadataPortOperationName,
} from "../gitMetadataPort/gitMetadataPort.guard.ts";
import {
  isGitCommitSha,
  isGitMetadataFailure,
  isGitSpecReleaseTag,
} from "../gitMetadataTypes/gitMetadataTypes.guard.ts";
import { GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS } from "./gitMetadataPortSubstitute.interface.ts";
import type {
  GitMetadataOuterEdgeRefusalDisposition,
  GitMetadataPortContractFixture,
  GitMetadataPortContractSuiteInput,
  InMemoryGitMetadataOuterEdgeRefusal,
  InMemoryGitMetadataPortSubstituteConfig,
  InMemoryGitMetadataPortSubstituteOutcome,
  InMemoryGitMetadataPortSubstituteOutput,
} from "./gitMetadataPortSubstitute.interface.ts";

const OUTER_EDGE_REFUSAL_DISPOSITION_SET: ReadonlySet<string> = new Set(
  GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Runtime type guard for {@link GitMetadataOuterEdgeRefusalDisposition}.
 */
export function isGitMetadataOuterEdgeRefusalDisposition(
  value: unknown,
): value is GitMetadataOuterEdgeRefusalDisposition {
  return (
    typeof value === "string" && OUTER_EDGE_REFUSAL_DISPOSITION_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link InMemoryGitMetadataOuterEdgeRefusal}.
 */
export function isInMemoryGitMetadataOuterEdgeRefusal(
  value: unknown,
): value is InMemoryGitMetadataOuterEdgeRefusal {
  if (!isRecord(value)) {
    return false;
  }
  if (!isGitMetadataOuterEdgeRefusalDisposition(value["disposition"])) {
    return false;
  }
  if (
    "operation" in value &&
    !isGitMetadataPortOperationName(value["operation"])
  ) {
    return false;
  }
  if ("message" in value && typeof value["message"] !== "string") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryGitMetadataPortSubstituteConfig}.
 */
export function isInMemoryGitMetadataPortSubstituteConfig(
  value: unknown,
): value is InMemoryGitMetadataPortSubstituteConfig {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    typeof value["timeoutMs"] !== "number" ||
    typeof value["maxOutputBytes"] !== "number"
  ) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  if ("dirtyPaths" in value && !isStringArray(value["dirtyPaths"])) {
    return false;
  }
  if ("headCommitSha" in value && typeof value["headCommitSha"] !== "string") {
    return false;
  }
  if ("headExactTags" in value && !isStringArray(value["headExactTags"])) {
    return false;
  }
  if (
    "specTags" in value &&
    (!Array.isArray(value["specTags"]) ||
      !value["specTags"].every((tag) => isGitSpecReleaseTag(tag)))
  ) {
    return false;
  }
  if (
    "outerEdgeRefusals" in value &&
    (!Array.isArray(value["outerEdgeRefusals"]) ||
      !value["outerEdgeRefusals"].every((refusal) =>
        isInMemoryGitMetadataOuterEdgeRefusal(refusal),
      ))
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryGitMetadataPortSubstituteOutput}.
 */
export function isInMemoryGitMetadataPortSubstituteOutput(
  value: unknown,
): value is InMemoryGitMetadataPortSubstituteOutput {
  if (!isRecord(value)) {
    return false;
  }
  return value["ok"] === true && isGitMetadataPort(value["port"]);
}

/**
 * Runtime type guard for {@link InMemoryGitMetadataPortSubstituteOutcome}.
 */
export function isInMemoryGitMetadataPortSubstituteOutcome(
  value: unknown,
): value is InMemoryGitMetadataPortSubstituteOutcome {
  return (
    isInMemoryGitMetadataPortSubstituteOutput(value) ||
    isGitMetadataFailure(value)
  );
}

/**
 * Runtime type guard for {@link GitMetadataPortContractFixture}.
 */
export function isGitMetadataPortContractFixture(
  value: unknown,
): value is GitMetadataPortContractFixture {
  if (!isRecord(value)) {
    return false;
  }
  if (!isGitMetadataPort(value["port"])) {
    return false;
  }
  if (
    "expectedHeadCommitSha" in value &&
    !isGitCommitSha(value["expectedHeadCommitSha"])
  ) {
    return false;
  }
  if (
    "expectedDirtyPaths" in value &&
    !isStringArray(value["expectedDirtyPaths"])
  ) {
    return false;
  }
  if (
    "expectedHeadExactTags" in value &&
    !isStringArray(value["expectedHeadExactTags"])
  ) {
    return false;
  }
  if (
    "expectedSpecTags" in value &&
    (!Array.isArray(value["expectedSpecTags"]) ||
      !value["expectedSpecTags"].every((tag) => isGitSpecReleaseTag(tag)))
  ) {
    return false;
  }
  if ("cleanup" in value && typeof value["cleanup"] !== "function") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link GitMetadataPortContractSuiteInput}.
 */
export function isGitMetadataPortContractSuiteInput(
  value: unknown,
): value is GitMetadataPortContractSuiteInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["suiteName"] !== "string" ||
    value["suiteName"].length === 0 ||
    typeof value["createCleanUntaggedRepoPort"] !== "function" ||
    typeof value["createDirtyRepoPort"] !== "function" ||
    typeof value["createSpecTaggedRepoPort"] !== "function" ||
    typeof value["createNotAGitRepoPort"] !== "function" ||
    typeof value["createGitUnavailablePort"] !== "function"
  ) {
    return false;
  }
  if (
    "createTimeoutPort" in value &&
    typeof value["createTimeoutPort"] !== "function"
  ) {
    return false;
  }
  if (
    "createOutputBoundExceededPort" in value &&
    typeof value["createOutputBoundExceededPort"] !== "function"
  ) {
    return false;
  }
  if (
    "createIoFailurePort" in value &&
    typeof value["createIoFailurePort"] !== "function"
  ) {
    return false;
  }
  return true;
}
