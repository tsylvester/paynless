import {
  isPinnedReferenceContentMap,
  isSpecHygieneFailure,
  isSpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.guard.ts";
import {
  SPEC_HYGIENE_ENGINE_PORT_OPERATIONS,
  type CreateSpecHygieneEnginePortOutcome,
  type CreateSpecHygieneEnginePortOutput,
  type EvaluateSpecsInput,
  type SpecHygieneEngineDeps,
  type SpecHygieneEnginePort,
  type SpecHygieneEnginePortOperationName,
} from "./specHygieneEnginePort.interface.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Runtime type guard for {@link SpecHygieneEnginePortOperationName}.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export function isSpecHygieneEnginePortOperationName(
  value: unknown,
): value is SpecHygieneEnginePortOperationName {
  return (
    typeof value === "string" &&
    (SPEC_HYGIENE_ENGINE_PORT_OPERATIONS as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecHygieneEngineDeps}.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export function isSpecHygieneEngineDeps(
  value: unknown,
): value is SpecHygieneEngineDeps {
  if (!isRecord(value)) {
    return false;
  }
  const fs = value["filesystemPort"];
  const git = value["gitMetadataPort"];
  const digest = value["digestAndFragmentPort"];
  if (!isRecord(fs) || !isRecord(git) || !isRecord(digest)) {
    return false;
  }
  return (
    typeof fs["targetRoot"] === "string" &&
    typeof fs["listDirectoryRecursive"] === "function" &&
    typeof fs["readText"] === "function" &&
    typeof git["targetRoot"] === "string" &&
    typeof git["getHeadCommitAndTags"] === "function" &&
    typeof git["checkWorktreeCleanliness"] === "function" &&
    typeof git["listSpecTags"] === "function" &&
    typeof digest["computeLfSha256"] === "function"
  );
}

/**
 * Runtime type guard for {@link EvaluateSpecsInput}.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export function isEvaluateSpecsInput(
  value: unknown,
): value is EvaluateSpecsInput {
  if (!isRecord(value)) {
    return false;
  }
  if (!isSpecOwnershipPolicy(value["policy"])) {
    return false;
  }
  if (
    "pinnedReferenceContents" in value &&
    value["pinnedReferenceContents"] !== undefined &&
    !isPinnedReferenceContentMap(value["pinnedReferenceContents"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link SpecHygieneEnginePort}.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export function isSpecHygieneEnginePort(
  value: unknown,
): value is SpecHygieneEnginePort {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["evaluateSpecs"] === "function";
}

/**
 * Runtime type guard for {@link CreateSpecHygieneEnginePortOutput}.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export function isCreateSpecHygieneEnginePortOutput(
  value: unknown,
): value is CreateSpecHygieneEnginePortOutput {
  if (!isRecord(value) || value["ok"] !== true) {
    return false;
  }
  return isSpecHygieneEnginePort(value["port"]);
}

/**
 * Runtime type guard for {@link CreateSpecHygieneEnginePortOutcome}.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export function isCreateSpecHygieneEnginePortOutcome(
  value: unknown,
): value is CreateSpecHygieneEnginePortOutcome {
  return (
    isCreateSpecHygieneEnginePortOutput(value) || isSpecHygieneFailure(value)
  );
}
