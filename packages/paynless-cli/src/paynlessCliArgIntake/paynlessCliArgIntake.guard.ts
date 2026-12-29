import {
  CLI_FLAG_VALUE_KINDS,
  PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS,
  PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES,
  TARGET_ROOT_FLAG_NAME,
} from "./paynlessCliArgIntake.interface.ts";
import type {
  AdmittedCliInvocation,
  CliFlagDeclaration,
  CliFlagValueKind,
  IntakePaynlessCliArgsDeps,
  IntakePaynlessCliArgsParams,
  IntakePaynlessCliArgsPayload,
  IntakePaynlessCliArgsReturn,
  PaynlessCliArgIntakeDisposition,
  PaynlessCliArgIntakeError,
  PaynlessCliArgIntakeErrorCode,
  TargetRootFlagName,
  WiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.interface.ts";

const CLI_FLAG_VALUE_KIND_SET: ReadonlySet<string> = new Set<string>(
  CLI_FLAG_VALUE_KINDS,
);
const PAYNLESS_CLI_ARG_INTAKE_DISPOSITION_SET: ReadonlySet<string> =
  new Set<string>(PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS);
const PAYNLESS_CLI_ARG_INTAKE_ERROR_CODE_SET: ReadonlySet<string> =
  new Set<string>(PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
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

function isStringRecord(
  value: unknown,
): value is Readonly<Record<string, string>> {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (typeof value[key] !== "string") {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link CliFlagValueKind}.
 */
export function isCliFlagValueKind(value: unknown): value is CliFlagValueKind {
  return typeof value === "string" && CLI_FLAG_VALUE_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link PaynlessCliArgIntakeDisposition}.
 */
export function isPaynlessCliArgIntakeDisposition(
  value: unknown,
): value is PaynlessCliArgIntakeDisposition {
  return (
    typeof value === "string" &&
    PAYNLESS_CLI_ARG_INTAKE_DISPOSITION_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link PaynlessCliArgIntakeErrorCode}.
 */
export function isPaynlessCliArgIntakeErrorCode(
  value: unknown,
): value is PaynlessCliArgIntakeErrorCode {
  return (
    typeof value === "string" &&
    PAYNLESS_CLI_ARG_INTAKE_ERROR_CODE_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link TargetRootFlagName}.
 */
export function isTargetRootFlagName(
  value: unknown,
): value is TargetRootFlagName {
  return value === TARGET_ROOT_FLAG_NAME;
}

/**
 * Runtime type guard for {@link CliFlagDeclaration}.
 */
export function isCliFlagDeclaration(
  value: unknown,
): value is CliFlagDeclaration {
  if (!isPlainObject(value)) {
    return false;
  }
  const name = value["name"];
  if (typeof name !== "string" || !name.startsWith("--") || name.length <= 2) {
    return false;
  }
  if (!isCliFlagValueKind(value["valueKind"])) {
    return false;
  }
  return typeof value["required"] === "boolean";
}

/**
 * Runtime type guard for {@link WiredCliCapabilityDeclaration}.
 */
export function isWiredCliCapabilityDeclaration(
  value: unknown,
): value is WiredCliCapabilityDeclaration {
  if (!isPlainObject(value)) {
    return false;
  }
  const capabilityId = value["capabilityId"];
  if (typeof capabilityId !== "string" || capabilityId.trim().length === 0) {
    return false;
  }
  const subcommand = value["subcommand"];
  if (
    typeof subcommand !== "string" ||
    subcommand.trim().length === 0 ||
    subcommand.startsWith("-")
  ) {
    return false;
  }
  const flags = value["flags"];
  if (!Array.isArray(flags)) {
    return false;
  }
  for (const flag of flags) {
    if (!isCliFlagDeclaration(flag)) {
      return false;
    }
  }
  const maxPositionalArgs = value["maxPositionalArgs"];
  return (
    typeof maxPositionalArgs === "number" &&
    Number.isSafeInteger(maxPositionalArgs) &&
    maxPositionalArgs >= 0
  );
}

/**
 * Runtime type guard for {@link IntakePaynlessCliArgsDeps}.
 */
export function isIntakePaynlessCliArgsDeps(
  value: unknown,
): value is IntakePaynlessCliArgsDeps {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link IntakePaynlessCliArgsParams}.
 */
export function isIntakePaynlessCliArgsParams(
  value: unknown,
): value is IntakePaynlessCliArgsParams {
  if (!isPlainObject(value)) {
    return false;
  }
  const wiredCapabilities = value["wiredCapabilities"];
  if (!Array.isArray(wiredCapabilities)) {
    return false;
  }
  for (const capability of wiredCapabilities) {
    if (!isWiredCliCapabilityDeclaration(capability)) {
      return false;
    }
  }
  return typeof value["defaultTargetRoot"] === "string";
}

/**
 * Runtime type guard for {@link IntakePaynlessCliArgsPayload}.
 */
export function isIntakePaynlessCliArgsPayload(
  value: unknown,
): value is IntakePaynlessCliArgsPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  return isStringArray(value["argv"]);
}

/**
 * Runtime type guard for {@link AdmittedCliInvocation}.
 */
export function isAdmittedCliInvocation(
  value: unknown,
): value is AdmittedCliInvocation {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    typeof value["capabilityId"] !== "string" ||
    value["capabilityId"].length === 0
  ) {
    return false;
  }
  if (
    typeof value["subcommand"] !== "string" ||
    value["subcommand"].length === 0
  ) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].length === 0
  ) {
    return false;
  }
  if (!isStringArray(value["booleanFlags"])) {
    return false;
  }
  if (!isStringRecord(value["stringFlags"])) {
    return false;
  }
  return isStringArray(value["positionalArgs"]);
}

/**
 * Runtime type guard for {@link PaynlessCliArgIntakeError}.
 */
export function isPaynlessCliArgIntakeError(
  value: unknown,
): value is PaynlessCliArgIntakeError {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isPaynlessCliArgIntakeDisposition(value["disposition"])) {
    return false;
  }
  if (!isPaynlessCliArgIntakeErrorCode(value["code"])) {
    return false;
  }
  if (typeof value["message"] !== "string" || value["message"].length === 0) {
    return false;
  }
  if (
    Object.hasOwn(value, "subcommand") &&
    typeof value["subcommand"] !== "string"
  ) {
    return false;
  }
  if (Object.hasOwn(value, "flag") && typeof value["flag"] !== "string") {
    return false;
  }
  if (
    Object.hasOwn(value, "offendingValue") &&
    typeof value["offendingValue"] !== "string"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link IntakePaynlessCliArgsReturn}.
 */
export function isIntakePaynlessCliArgsReturn(
  value: unknown,
): value is IntakePaynlessCliArgsReturn {
  return isAdmittedCliInvocation(value) || isPaynlessCliArgIntakeError(value);
}
