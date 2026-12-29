import { GIT_METADATA_FAILURE_DISPOSITIONS } from "./gitMetadataTypes.interface.ts";
import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitCheckWorktreeCleanlinessOutput,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitGetHeadCommitAndTagsOutput,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
  GitListSpecTagsOutput,
  GitMetadataFailure,
  GitMetadataFailureDisposition,
  GitMetadataQuerySettings,
  GitSpecReleaseTag,
} from "./gitMetadataTypes.interface.ts";

const FAILURE_DISPOSITION_SET: ReadonlySet<string> = new Set(
  GIT_METADATA_FAILURE_DISPOSITIONS,
);

const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/;
const SPEC_ID_PATTERN = /^[^\s/]+$/;
const SEMVER_CORE_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Runtime type guard for 40-character lowercase hexadecimal Git commit SHAs.
 */
export function isGitCommitSha(value: unknown): value is string {
  return typeof value === "string" && COMMIT_SHA_PATTERN.test(value);
}

/**
 * Runtime type guard for {@link GitMetadataFailureDisposition}.
 */
export function isGitMetadataFailureDisposition(
  value: unknown,
): value is GitMetadataFailureDisposition {
  return typeof value === "string" && FAILURE_DISPOSITION_SET.has(value);
}

/**
 * Runtime type guard for {@link GitMetadataFailure}.
 */
export function isGitMetadataFailure(
  value: unknown,
): value is GitMetadataFailure {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isGitMetadataFailureDisposition(value["disposition"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0 &&
    value["source"] instanceof Error
  );
}

/**
 * Runtime type guard for {@link GitMetadataQuerySettings}.
 */
export function isGitMetadataQuerySettings(
  value: unknown,
): value is GitMetadataQuerySettings {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isPositiveSafeInteger(value["timeoutMs"]) &&
    isPositiveSafeInteger(value["maxOutputBytes"])
  );
}

/**
 * Runtime type guard for {@link GitSpecReleaseTag}.
 */
export function isGitSpecReleaseTag(
  value: unknown,
): value is GitSpecReleaseTag {
  if (!isRecord(value)) {
    return false;
  }
  const specId = value["specId"];
  const version = value["version"];
  const tagName = value["tagName"];
  const commitSha = value["commitSha"];
  if (
    typeof specId !== "string" ||
    !SPEC_ID_PATTERN.test(specId) ||
    typeof version !== "string" ||
    !SEMVER_CORE_PATTERN.test(version) ||
    typeof tagName !== "string" ||
    !isGitCommitSha(commitSha)
  ) {
    return false;
  }
  return tagName === `spec/${specId}/v${version}`;
}

/**
 * Runtime type guard for {@link GitCheckWorktreeCleanlinessInput}.
 */
export function isGitCheckWorktreeCleanlinessInput(
  value: unknown,
): value is GitCheckWorktreeCleanlinessInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    "includeUntracked" in value &&
    typeof value["includeUntracked"] !== "boolean"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link GitCheckWorktreeCleanlinessOutput}.
 */
export function isGitCheckWorktreeCleanlinessOutput(
  value: unknown,
): value is GitCheckWorktreeCleanlinessOutput {
  if (!isRecord(value)) {
    return false;
  }
  const clean = value["clean"];
  const dirtyPaths = value["dirtyPaths"];
  if (
    value["ok"] !== true ||
    typeof clean !== "boolean" ||
    !isStringArray(dirtyPaths)
  ) {
    return false;
  }
  return clean ? dirtyPaths.length === 0 : dirtyPaths.length > 0;
}

/**
 * Runtime type guard for {@link GitCheckWorktreeCleanlinessOutcome}.
 */
export function isGitCheckWorktreeCleanlinessOutcome(
  value: unknown,
): value is GitCheckWorktreeCleanlinessOutcome {
  return (
    isGitCheckWorktreeCleanlinessOutput(value) || isGitMetadataFailure(value)
  );
}

/**
 * Runtime type guard for {@link GitGetHeadCommitAndTagsInput}.
 */
export function isGitGetHeadCommitAndTagsInput(
  value: unknown,
): value is GitGetHeadCommitAndTagsInput {
  if (!isRecord(value)) {
    return false;
  }
  if ("tagPrefix" in value && typeof value["tagPrefix"] !== "string") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link GitGetHeadCommitAndTagsOutput}.
 */
export function isGitGetHeadCommitAndTagsOutput(
  value: unknown,
): value is GitGetHeadCommitAndTagsOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    isGitCommitSha(value["commitSha"]) &&
    isStringArray(value["exactTags"])
  );
}

/**
 * Runtime type guard for {@link GitGetHeadCommitAndTagsOutcome}.
 */
export function isGitGetHeadCommitAndTagsOutcome(
  value: unknown,
): value is GitGetHeadCommitAndTagsOutcome {
  return isGitGetHeadCommitAndTagsOutput(value) || isGitMetadataFailure(value);
}

/**
 * Runtime type guard for {@link GitListSpecTagsInput}.
 */
export function isGitListSpecTagsInput(
  value: unknown,
): value is GitListSpecTagsInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    "specId" in value &&
    (typeof value["specId"] !== "string" || value["specId"].length === 0)
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link GitListSpecTagsOutput}.
 */
export function isGitListSpecTagsOutput(
  value: unknown,
): value is GitListSpecTagsOutput {
  if (!isRecord(value)) {
    return false;
  }
  const tags = value["tags"];
  return (
    value["ok"] === true &&
    Array.isArray(tags) &&
    tags.every((tag) => isGitSpecReleaseTag(tag))
  );
}

/**
 * Runtime type guard for {@link GitListSpecTagsOutcome}.
 */
export function isGitListSpecTagsOutcome(
  value: unknown,
): value is GitListSpecTagsOutcome {
  return isGitListSpecTagsOutput(value) || isGitMetadataFailure(value);
}
