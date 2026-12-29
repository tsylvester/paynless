import { isCreateConsumerInstallUpdateCapabilityPortFn } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port/guard";
import { isCreateConsumerVerifyCapabilityPortFn } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/guard";
import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isCreateNodeFilesystemAdapterFn,
  isNodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import { isCreateNodeGitMetadataAdapterFn } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/guard";
import { isCreateNodeTarballArchiveAdapterFn } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter/guard";
import {
  isCreateGuardConfigAssetsPortFn,
  isGuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isCreateSelfVerifyCapabilityPortFn } from "@paynless/self-verify-capability/self-verify-capability-port/guard";
import { isSelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/guard";
import { isCreateSpecLinterCommandPortFn } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/guard";
import { isSpecOwnershipPolicy } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import { isTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/guard";
import { isWiredCliCapabilityDeclaration } from "../paynlessCliArgIntake/paynlessCliArgIntake.guard.ts";
import {
  PAYNLESS_CLI_EXIT_CODES,
  PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
  PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
} from "./paynlessCliMainWiring.interface.ts";
import type {
  CreatePaynlessCliBinaryPortFn,
  PaynlessCliBinaryPort,
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
  PaynlessCliCheckSpecsWiring,
  PaynlessCliConsumerInstallWiring,
  PaynlessCliConsumerUpdateWiring,
  PaynlessCliConsumerVerifyWiring,
  PaynlessCliExitCode,
  PaynlessCliInvocationOutcome,
  PaynlessCliOutcomeDisposition,
  PaynlessCliPortName,
  PaynlessCliRunFn,
  PaynlessCliRunParams,
  PaynlessCliRunPayload,
  PaynlessCliSelfVerifyWiring,
  PaynlessCliTelemetryTarget,
  PaynlessCliWiredCapabilityKind,
  RunPaynlessCliFn,
} from "./paynlessCliMainWiring.interface.ts";

const EXIT_CODE_SET: ReadonlySet<number> = new Set<number>(
  PAYNLESS_CLI_EXIT_CODES,
);
const OUTCOME_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
);
const WIRED_CAPABILITY_KIND_SET: ReadonlySet<string> = new Set<string>(
  PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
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

/** Runtime type guard for {@link PaynlessCliExitCode}. */
export function isPaynlessCliExitCode(
  value: unknown,
): value is PaynlessCliExitCode {
  return typeof value === "number" && EXIT_CODE_SET.has(value);
}

/** Runtime type guard for {@link PaynlessCliOutcomeDisposition}. */
export function isPaynlessCliOutcomeDisposition(
  value: unknown,
): value is PaynlessCliOutcomeDisposition {
  return typeof value === "string" && OUTCOME_DISPOSITION_SET.has(value);
}

/** Runtime type guard for {@link PaynlessCliWiredCapabilityKind}. */
export function isPaynlessCliWiredCapabilityKind(
  value: unknown,
): value is PaynlessCliWiredCapabilityKind {
  return typeof value === "string" && WIRED_CAPABILITY_KIND_SET.has(value);
}

/** Runtime type guard for {@link PaynlessCliPortName}. */
export function isPaynlessCliPortName(
  value: unknown,
): value is PaynlessCliPortName {
  return value === PAYNLESS_CLI_PORT_NAME;
}

/** Runtime type guard for {@link PaynlessCliTelemetryTarget}. */
export function isPaynlessCliTelemetryTarget(
  value: unknown,
): value is PaynlessCliTelemetryTarget {
  return value === PAYNLESS_CLI_TELEMETRY_TARGET;
}

/** Runtime type guard for {@link PaynlessCliSelfVerifyWiring}. */
export function isPaynlessCliSelfVerifyWiring(
  value: unknown,
): value is PaynlessCliSelfVerifyWiring {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value["kind"] !== "self-verify" ||
    !isWiredCliCapabilityDeclaration(value["declaration"]) ||
    !isStandardsCorpusPort(value["standardsCorpusPort"]) ||
    !isDigestAndFragmentPort(value["digestAndFragmentPort"]) ||
    !isCreateSelfVerifyCapabilityPortFn(value["createSelfVerifyCapabilityPort"])
  ) {
    return false;
  }
  const guardConfigAssetsPort = value["guardConfigAssetsPort"];
  const createGuardConfigAssetsPort = value["createGuardConfigAssetsPort"];
  if (
    guardConfigAssetsPort === undefined &&
    createGuardConfigAssetsPort === undefined
  ) {
    return false;
  }
  if (
    guardConfigAssetsPort !== undefined &&
    !isGuardConfigAssetsPort(guardConfigAssetsPort)
  ) {
    return false;
  }
  if (
    createGuardConfigAssetsPort !== undefined &&
    !isCreateGuardConfigAssetsPortFn(createGuardConfigAssetsPort)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link PaynlessCliCheckSpecsWiring}. */
export function isPaynlessCliCheckSpecsWiring(
  value: unknown,
): value is PaynlessCliCheckSpecsWiring {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value["kind"] !== "check-specs" ||
    !isWiredCliCapabilityDeclaration(value["declaration"]) ||
    !isDigestAndFragmentPort(value["digestAndFragmentPort"]) ||
    typeof value["createSpecHygieneEnginePort"] !== "function" ||
    !isCreateNodeGitMetadataAdapterFn(value["createNodeGitMetadataAdapter"]) ||
    !isCreateSpecLinterCommandPortFn(value["createSpecLinterCommandPort"])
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
    value["ownershipPolicy"] !== undefined &&
    !isSpecOwnershipPolicy(value["ownershipPolicy"])
  ) {
    return false;
  }
  if (
    value["specsDirectory"] !== undefined &&
    (typeof value["specsDirectory"] !== "string" ||
      value["specsDirectory"].trim().length === 0)
  ) {
    return false;
  }
  if (
    value["gitExecutable"] !== undefined &&
    (typeof value["gitExecutable"] !== "string" ||
      value["gitExecutable"].trim().length === 0)
  ) {
    return false;
  }
  if (
    value["timeoutMs"] !== undefined &&
    (typeof value["timeoutMs"] !== "number" ||
      !Number.isFinite(value["timeoutMs"]))
  ) {
    return false;
  }
  if (
    value["maxOutputBytes"] !== undefined &&
    (typeof value["maxOutputBytes"] !== "number" ||
      !Number.isFinite(value["maxOutputBytes"]))
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link PaynlessCliConsumerVerifyWiring}. */
export function isPaynlessCliConsumerVerifyWiring(
  value: unknown,
): value is PaynlessCliConsumerVerifyWiring {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["kind"] === "consumer-verify" &&
    isWiredCliCapabilityDeclaration(value["declaration"]) &&
    isDigestAndFragmentPort(value["digestAndFragmentPort"]) &&
    isCreateConsumerVerifyCapabilityPortFn(
      value["createConsumerVerifyCapabilityPort"],
    )
  );
}

function isNonBlankOptionalString(value: unknown): boolean {
  return (
    value === undefined ||
    (typeof value === "string" && value.trim().length > 0)
  );
}

function hasConsumerLifecycleWiringBase(
  value: Record<string, unknown>,
): boolean {
  if (
    !isWiredCliCapabilityDeclaration(value["declaration"]) ||
    !isDigestAndFragmentPort(value["digestAndFragmentPort"]) ||
    !isCreateConsumerVerifyCapabilityPortFn(
      value["createConsumerVerifyCapabilityPort"],
    ) ||
    !isCreateConsumerInstallUpdateCapabilityPortFn(
      value["createConsumerInstallUpdateCapabilityPort"],
    ) ||
    !isCreateNodeGitMetadataAdapterFn(value["createNodeGitMetadataAdapter"]) ||
    !isCreateNodeTarballArchiveAdapterFn(
      value["createNodeTarballArchiveAdapter"],
    )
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
    value["tarballArchivePort"] !== undefined &&
    !isTarballArchivePort(value["tarballArchivePort"])
  ) {
    return false;
  }
  if (
    value["payloadFilesystemPort"] !== undefined &&
    !isFilesystemPort(value["payloadFilesystemPort"])
  ) {
    return false;
  }
  return (
    isNonBlankOptionalString(value["defaultPayloadDirectory"]) &&
    isNonBlankOptionalString(value["payloadTarballPath"]) &&
    isNonBlankOptionalString(value["tarballStagingDirPath"])
  );
}

/** Runtime type guard for {@link PaynlessCliConsumerInstallWiring}. */
export function isPaynlessCliConsumerInstallWiring(
  value: unknown,
): value is PaynlessCliConsumerInstallWiring {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["kind"] === "consumer-install" &&
    hasConsumerLifecycleWiringBase(value)
  );
}

/** Runtime type guard for {@link PaynlessCliConsumerUpdateWiring}. */
export function isPaynlessCliConsumerUpdateWiring(
  value: unknown,
): value is PaynlessCliConsumerUpdateWiring {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["kind"] === "consumer-update" && hasConsumerLifecycleWiringBase(value)
  );
}

/** Runtime type guard for {@link PaynlessCliCapabilityWiring}. */
export function isPaynlessCliCapabilityWiring(
  value: unknown,
): value is PaynlessCliCapabilityWiring {
  return (
    isPaynlessCliSelfVerifyWiring(value) ||
    isPaynlessCliCheckSpecsWiring(value) ||
    isPaynlessCliConsumerVerifyWiring(value) ||
    isPaynlessCliConsumerInstallWiring(value) ||
    isPaynlessCliConsumerUpdateWiring(value)
  );
}

/** Runtime type guard for {@link PaynlessCliBinaryPortDeps}. */
export function isPaynlessCliBinaryPortDeps(
  value: unknown,
): value is PaynlessCliBinaryPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isPathTaxonomyPort(value["pathTaxonomyPort"]) ||
    !isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"]) ||
    !isCreateNodeFilesystemAdapterFn(value["createNodeFilesystemAdapter"])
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
    value["telemetryObserver"] !== undefined &&
    !isNodeFilesystemTelemetryObserver(value["telemetryObserver"])
  ) {
    return false;
  }
  const capabilityWirings = value["capabilityWirings"];
  if (!Array.isArray(capabilityWirings)) {
    return false;
  }
  for (const wiring of capabilityWirings) {
    if (!isPaynlessCliCapabilityWiring(wiring)) {
      return false;
    }
  }
  if (value["intakeDeclarations"] !== undefined) {
    const declarations = value["intakeDeclarations"];
    if (!Array.isArray(declarations)) {
      return false;
    }
    for (const declaration of declarations) {
      if (!isWiredCliCapabilityDeclaration(declaration)) {
        return false;
      }
    }
  }
  return true;
}

/** Runtime type guard for {@link PaynlessCliRunParams}. */
export function isPaynlessCliRunParams(
  value: unknown,
): value is PaynlessCliRunParams {
  if (!isPlainObject(value)) {
    return false;
  }
  return typeof value["defaultTargetRoot"] === "string";
}

/** Runtime type guard for {@link PaynlessCliRunPayload}. */
export function isPaynlessCliRunPayload(
  value: unknown,
): value is PaynlessCliRunPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  return isStringArray(value["argv"]);
}

/** Runtime type guard for {@link PaynlessCliInvocationOutcome}. */
export function isPaynlessCliInvocationOutcome(
  value: unknown,
): value is PaynlessCliInvocationOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isPaynlessCliExitCode(value["exitCode"]) ||
    !isPaynlessCliOutcomeDisposition(value["disposition"]) ||
    !isNonEmptyString(value["command"]) ||
    typeof value["targetRoot"] !== "string" ||
    !isNonEmptyString(value["summary"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "refusalDetail") &&
    !isNonEmptyString(value["refusalDetail"])
  ) {
    return false;
  }
  if (Object.hasOwn(value, "findings")) {
    const findings = value["findings"];
    if (!Array.isArray(findings)) {
      return false;
    }
    for (const finding of findings) {
      if (!isSelfVerifyFinding(finding)) {
        return false;
      }
    }
  }
  return true;
}

/** Runtime type guard for {@link PaynlessCliRunFn}. */
export function isPaynlessCliRunFn(value: unknown): value is PaynlessCliRunFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link PaynlessCliBinaryPort}. */
export function isPaynlessCliBinaryPort(
  value: unknown,
): value is PaynlessCliBinaryPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return isPaynlessCliRunFn(value["run"]);
}

/** Runtime type guard for {@link CreatePaynlessCliBinaryPortFn}. */
export function isCreatePaynlessCliBinaryPortFn(
  value: unknown,
): value is CreatePaynlessCliBinaryPortFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link RunPaynlessCliFn}. */
export function isRunPaynlessCliFn(value: unknown): value is RunPaynlessCliFn {
  return typeof value === "function";
}
