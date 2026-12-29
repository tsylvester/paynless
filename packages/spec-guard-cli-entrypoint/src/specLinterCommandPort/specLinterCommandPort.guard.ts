import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/guard";
import { isCreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import { isCreateNodeGitMetadataAdapterFn } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import {
  isPinnedReferenceContentMap,
  isSpecHygieneDiagnostic,
  isSpecOwnershipPolicy,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/guard";
import {
  SPEC_LINTER_COMMAND_NAME,
  SPEC_LINTER_EXIT_CODES,
  SPEC_LINTER_OUTCOME_DISPOSITIONS,
  SPEC_LINTER_PORT_NAME,
  SPEC_LINTER_TELEMETRY_LEVELS,
  SPEC_LINTER_TELEMETRY_TARGET,
} from "./specLinterCommandPort.interface.ts";
import type {
  CreateSpecLinterCommandPortFailure,
  CreateSpecLinterCommandPortFn,
  CreateSpecLinterCommandPortOutcome,
  CreateSpecLinterCommandPortSuccess,
  RunSpecLinterCommandFn,
  SpecLinterCommandName,
  SpecLinterCommandOutcome,
  SpecLinterCommandPort,
  SpecLinterCommandPortDeps,
  SpecLinterCommandRunFn,
  SpecLinterCommandRunParams,
  SpecLinterCommandRunPayload,
  SpecLinterExitCode,
  SpecLinterOutcomeDisposition,
  SpecLinterPortName,
  SpecLinterTelemetryLevel,
  SpecLinterTelemetryObserver,
  SpecLinterTelemetryTarget,
} from "./specLinterCommandPort.interface.ts";

const EXIT_CODE_SET: ReadonlySet<number> = new Set<number>(
  SPEC_LINTER_EXIT_CODES,
);
const OUTCOME_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  SPEC_LINTER_OUTCOME_DISPOSITIONS,
);
const TELEMETRY_LEVEL_SET: ReadonlySet<string> = new Set<string>(
  SPEC_LINTER_TELEMETRY_LEVELS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) {
    return false;
  }
  for (const item of value) {
    if (typeof item !== "string") {
      return false;
    }
  }
  return true;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Runtime type guard for {@link SpecLinterExitCode}. */
export function isSpecLinterExitCode(
  value: unknown,
): value is SpecLinterExitCode {
  return typeof value === "number" && EXIT_CODE_SET.has(value);
}

/** Runtime type guard for {@link SpecLinterOutcomeDisposition}. */
export function isSpecLinterOutcomeDisposition(
  value: unknown,
): value is SpecLinterOutcomeDisposition {
  return typeof value === "string" && OUTCOME_DISPOSITION_SET.has(value);
}

/** Runtime type guard for {@link SpecLinterPortName}. */
export function isSpecLinterPortName(
  value: unknown,
): value is SpecLinterPortName {
  return value === SPEC_LINTER_PORT_NAME;
}

/** Runtime type guard for {@link SpecLinterTelemetryTarget}. */
export function isSpecLinterTelemetryTarget(
  value: unknown,
): value is SpecLinterTelemetryTarget {
  return value === SPEC_LINTER_TELEMETRY_TARGET;
}

/** Runtime type guard for {@link SpecLinterCommandName}. */
export function isSpecLinterCommandName(
  value: unknown,
): value is SpecLinterCommandName {
  return value === SPEC_LINTER_COMMAND_NAME;
}

/** Runtime type guard for {@link SpecLinterTelemetryLevel}. */
export function isSpecLinterTelemetryLevel(
  value: unknown,
): value is SpecLinterTelemetryLevel {
  return typeof value === "string" && TELEMETRY_LEVEL_SET.has(value);
}

/**
 * Structural runtime type guard for {@link SpecLinterTelemetryObserver},
 * admitting both plain observer objects and class instances such as
 * `InMemoryTelemetryCapture`.
 */
export function isSpecLinterTelemetryObserver(
  value: unknown,
): value is SpecLinterTelemetryObserver {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value["startSpan"] === "function" &&
    typeof value["endSpan"] === "function" &&
    typeof value["recordEvent"] === "function"
  );
}

/** Runtime type guard for {@link SpecLinterCommandPortDeps}. */
export function isSpecLinterCommandPortDeps(
  value: unknown,
): value is SpecLinterCommandPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isDigestAndFragmentPort(value["digestAndFragmentPort"]) ||
    typeof value["createSpecHygieneEnginePort"] !== "function" ||
    !isCreateNodeFilesystemAdapterFn(value["createNodeFilesystemAdapter"]) ||
    !isCreateNodeGitMetadataAdapterFn(value["createNodeGitMetadataAdapter"])
  ) {
    return false;
  }
  if (
    value["filesystemPort"] !== undefined &&
    !isFilesystemPort(value["filesystemPort"])
  ) {
    return false;
  }
  if (
    value["gitMetadataPort"] !== undefined &&
    !isGitMetadataPort(value["gitMetadataPort"])
  ) {
    return false;
  }
  if (
    value["telemetryObserver"] !== undefined &&
    !isSpecLinterTelemetryObserver(value["telemetryObserver"])
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link SpecLinterCommandRunParams}. */
export function isSpecLinterCommandRunParams(
  value: unknown,
): value is SpecLinterCommandRunParams {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isNonBlankString(value["defaultTargetRoot"])) {
    return false;
  }
  if (
    value["ownershipPolicy"] !== undefined &&
    !isSpecOwnershipPolicy(value["ownershipPolicy"])
  ) {
    return false;
  }
  if (
    value["specsDirectory"] !== undefined &&
    !isNonBlankString(value["specsDirectory"])
  ) {
    return false;
  }
  if (
    value["pinnedReferenceContents"] !== undefined &&
    !isPinnedReferenceContentMap(value["pinnedReferenceContents"])
  ) {
    return false;
  }
  if (
    value["gitExecutable"] !== undefined &&
    !isNonBlankString(value["gitExecutable"])
  ) {
    return false;
  }
  if (value["timeoutMs"] !== undefined && !isFiniteNumber(value["timeoutMs"])) {
    return false;
  }
  if (
    value["maxOutputBytes"] !== undefined &&
    !isFiniteNumber(value["maxOutputBytes"])
  ) {
    return false;
  }
  if (
    value["maxFileBytes"] !== undefined &&
    !isFiniteNumber(value["maxFileBytes"])
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link SpecLinterCommandRunPayload}. */
export function isSpecLinterCommandRunPayload(
  value: unknown,
): value is SpecLinterCommandRunPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  return isStringArray(value["argv"]);
}

/** Runtime type guard for {@link SpecLinterCommandOutcome}. */
export function isSpecLinterCommandOutcome(
  value: unknown,
): value is SpecLinterCommandOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isSpecLinterExitCode(value["exitCode"]) ||
    !isSpecLinterOutcomeDisposition(value["disposition"]) ||
    !isSpecLinterCommandName(value["command"]) ||
    typeof value["targetRoot"] !== "string" ||
    !isNonEmptyString(value["summary"]) ||
    !isStringArray(value["outputLines"]) ||
    !isStringArray(value["filesEvaluated"])
  ) {
    return false;
  }
  const diagnostics = value["diagnostics"];
  if (!Array.isArray(diagnostics)) {
    return false;
  }
  for (const item of diagnostics) {
    if (!isSpecHygieneDiagnostic(item)) {
      return false;
    }
  }
  if (
    Object.hasOwn(value, "refusalDetail") &&
    value["refusalDetail"] !== undefined &&
    !isNonEmptyString(value["refusalDetail"])
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link SpecLinterCommandRunFn}. */
export function isSpecLinterCommandRunFn(
  value: unknown,
): value is SpecLinterCommandRunFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link SpecLinterCommandPort}. */
export function isSpecLinterCommandPort(
  value: unknown,
): value is SpecLinterCommandPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return isSpecLinterCommandRunFn(value["run"]);
}

/** Runtime type guard for {@link CreateSpecLinterCommandPortSuccess}. */
export function isCreateSpecLinterCommandPortSuccess(
  value: unknown,
): value is CreateSpecLinterCommandPortSuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  return value["ok"] === true && isSpecLinterCommandPort(value["port"]);
}

/** Runtime type guard for {@link CreateSpecLinterCommandPortFailure}. */
export function isCreateSpecLinterCommandPortFailure(
  value: unknown,
): value is CreateSpecLinterCommandPortFailure {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["ok"] === false &&
    value["disposition"] === "configurationRefusal" &&
    isNonEmptyString(value["message"])
  );
}

/** Runtime type guard for {@link CreateSpecLinterCommandPortOutcome}. */
export function isCreateSpecLinterCommandPortOutcome(
  value: unknown,
): value is CreateSpecLinterCommandPortOutcome {
  return (
    isCreateSpecLinterCommandPortSuccess(value) ||
    isCreateSpecLinterCommandPortFailure(value)
  );
}

/** Runtime type guard for {@link CreateSpecLinterCommandPortFn}. */
export function isCreateSpecLinterCommandPortFn(
  value: unknown,
): value is CreateSpecLinterCommandPortFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link RunSpecLinterCommandFn}. */
export function isRunSpecLinterCommandFn(
  value: unknown,
): value is RunSpecLinterCommandFn {
  return typeof value === "function";
}
