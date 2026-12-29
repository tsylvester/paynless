import { basename, dirname, isAbsolute, resolve } from "node:path";
import type { ConsumerInstallUpdateCapabilityPort } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port/interface";
import {
  isConsumerInstallOutcome,
  isConsumerUpdateOutcome,
} from "@paynless/consumer-install-and-update-capability/consumer-lifecycle-types/guard";
import type {
  ConsumerInstallOptions,
  ConsumerLifecycleOutcome,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerPayloadSource,
  ConsumerUpdateOptions,
} from "@paynless/consumer-install-and-update-capability/consumer-lifecycle-types/interface";
import { isConsumerVerifyOutcome } from "@paynless/consumer-verify-capability/consumer-verify-types/guard";
import type { ConsumerVerifyFinding } from "@paynless/consumer-verify-capability/consumer-verify-types/interface";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { NodeFilesystemTelemetryObserver } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type { AdmittedCliInvocation } from "../paynlessCliArgIntake/paynlessCliArgIntake.interface.ts";
import type {
  PaynlessCliBinaryPortDeps,
  PaynlessCliConsumerInstallWiring,
  PaynlessCliConsumerLifecycleWiringBase,
  PaynlessCliConsumerUpdateWiring,
  PaynlessCliConsumerVerifyWiring,
  PaynlessCliInvocationOutcome,
} from "./paynlessCliMainWiring.interface.ts";

const DEFAULT_TARBALL_STAGING_DIR = ".paynless-staging";

function formatConsumerVerifyFindings(
  label: string,
  findings: readonly ConsumerVerifyFinding[],
): string {
  const details = findings.map(
    (finding) => `[${finding.kind}] ${finding.path}: ${finding.message}`,
  );
  return `Paynless consumer verification ${label} (${findings.length} finding(s)): ${details.join("; ")}`;
}

function formatLifecycleReportSummary(
  status: string,
  report: ConsumerLifecycleReport,
): string {
  const parts: string[] = [];
  if (report.messages.length > 0) {
    parts.push(...report.messages);
  }
  if (report.offendingPaths.length > 0) {
    parts.push(`Offending paths: ${report.offendingPaths.join(", ")}`);
  }
  if (report.seedAdvisories.length > 0) {
    parts.push(...report.seedAdvisories);
  }
  if (parts.length > 0) {
    return parts.join("; ");
  }
  const versionLabel =
    report.version !== undefined ? ` (${report.version})` : "";
  return `Paynless consumer ${report.operation} ${status}${versionLabel} in ${report.targetRoot}.`;
}

function mapLifecycleOutcome(
  command: string,
  outcome: ConsumerLifecycleOutcome,
): PaynlessCliInvocationOutcome {
  const summary = formatLifecycleReportSummary(outcome.status, outcome.report);
  switch (outcome.status) {
    case "installed":
    case "updated":
      return {
        exitCode: 0,
        disposition: "conformant",
        command,
        targetRoot: outcome.report.targetRoot,
        summary,
      };
    case "precondition-failed":
      return {
        exitCode: 1,
        disposition: "preconditionFailed",
        command,
        targetRoot: outcome.report.targetRoot,
        summary,
        refusalDetail: "precondition-failed",
      };
    case "already-installed":
      return {
        exitCode: 2,
        disposition: "alreadyInstalled",
        command,
        targetRoot: outcome.report.targetRoot,
        summary,
        refusalDetail: "already-installed",
      };
    case "schema-refusal":
      return {
        exitCode: 3,
        disposition: "schemaRefusal",
        command,
        targetRoot: outcome.report.targetRoot,
        summary,
        refusalDetail: "schema-refusal",
      };
    case "drift":
      return {
        exitCode: 4,
        disposition: "drift",
        command,
        targetRoot: outcome.report.targetRoot,
        summary,
        refusalDetail: "drift",
      };
  }
  const exhaustiveStatus: never = outcome;
  return exhaustiveStatus;
}

function mapLifecycleRefusal(
  command: string,
  targetRoot: string,
  refusal: ConsumerLifecycleRefusalError,
): PaynlessCliInvocationOutcome {
  const summary = `${refusal.path}: ${refusal.message}`;
  switch (refusal.disposition) {
    case "valueRefusal":
      return {
        exitCode: 2,
        disposition: "valueRefusal",
        command,
        targetRoot,
        summary,
        refusalDetail: refusal.detail,
      };
    case "preEffectFailure":
      return {
        exitCode: 1,
        disposition: "preEffectFailure",
        command,
        targetRoot,
        summary,
        refusalDetail: refusal.detail,
      };
    case "postEffectFailure":
      return {
        exitCode: 1,
        disposition: "postEffectFailure",
        command,
        targetRoot,
        summary,
        refusalDetail: refusal.detail,
      };
  }
  const exhaustiveDisposition: never = refusal.disposition;
  return exhaustiveDisposition;
}

interface ResolvedLifecycleBundle {
  readonly ok: true;
  readonly port: ConsumerInstallUpdateCapabilityPort;
  readonly payloadSource: ConsumerPayloadSource;
}

interface FailedLifecycleBundle {
  readonly ok: false;
  readonly outcome: PaynlessCliInvocationOutcome;
}

type LifecycleBundleResolution =
  ResolvedLifecycleBundle | FailedLifecycleBundle;

function resolveLifecycleBundle(
  wiring: PaynlessCliConsumerLifecycleWiringBase,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  observer: NodeFilesystemTelemetryObserver,
  invocation: AdmittedCliInvocation,
): LifecycleBundleResolution {
  const command = invocation.subcommand;
  const targetRoot = invocation.targetRoot;

  let gitMetadataPort: GitMetadataPort;
  if (wiring.gitMetadataPort !== undefined) {
    gitMetadataPort = wiring.gitMetadataPort;
  } else {
    const gitRes = wiring.createNodeGitMetadataAdapter(
      { targetRoot },
      { telemetryObserver: observer },
    );
    if (!gitRes.ok) {
      return {
        ok: false,
        outcome: {
          exitCode: 1,
          disposition: "preEffectFailure",
          command,
          targetRoot,
          summary: gitRes.error.message,
          refusalDetail: `${gitRes.error.kind}:${gitRes.error.field}`,
        },
      };
    }
    gitMetadataPort = gitRes.value;
  }

  const cliTarball = invocation.stringFlags["--tarball"];
  const effectiveTarball = cliTarball ?? wiring.payloadTarballPath;
  const stagingDirPath =
    wiring.tarballStagingDirPath ?? DEFAULT_TARBALL_STAGING_DIR;

  let tarballArchivePort: TarballArchivePort;
  let payloadFilesystemPort: FilesystemPort;
  let payloadSource: ConsumerPayloadSource;

  if (effectiveTarball !== undefined) {
    if (wiring.tarballArchivePort !== undefined) {
      tarballArchivePort = wiring.tarballArchivePort;
      payloadFilesystemPort =
        wiring.payloadFilesystemPort ?? boundFilesystemPort;
      payloadSource = {
        kind: "tarball",
        archivePath: effectiveTarball,
        stagingDirPath,
      };
    } else {
      const resolvedTarball = resolve(targetRoot, effectiveTarball);
      const archiveDir = dirname(resolvedTarball);
      const archiveFile = basename(resolvedTarball);
      const tarRes = wiring.createNodeTarballArchiveAdapter(
        { allowedRoot: archiveDir },
        { telemetryObserver: observer },
      );
      if (!tarRes.ok) {
        return {
          ok: false,
          outcome: {
            exitCode: 1,
            disposition: "preEffectFailure",
            command,
            targetRoot,
            summary: tarRes.error.message,
            refusalDetail: `${tarRes.error.kind}:${tarRes.error.field}`,
          },
        };
      }
      tarballArchivePort = tarRes.value;
      if (wiring.payloadFilesystemPort !== undefined) {
        payloadFilesystemPort = wiring.payloadFilesystemPort;
      } else {
        const fsRes = deps.createNodeFilesystemAdapter(
          { targetRoot: archiveDir },
          { telemetryObserver: observer },
        );
        if (!fsRes.ok) {
          return {
            ok: false,
            outcome: {
              exitCode: 1,
              disposition: "preEffectFailure",
              command,
              targetRoot,
              summary: fsRes.error.message,
              refusalDetail: `${fsRes.error.kind}:${fsRes.error.field}`,
            },
          };
        }
        payloadFilesystemPort = fsRes.value;
      }
      payloadSource = {
        kind: "tarball",
        archivePath: archiveFile,
        stagingDirPath,
      };
    }
  } else if (wiring.payloadFilesystemPort !== undefined) {
    payloadFilesystemPort = wiring.payloadFilesystemPort;
    if (wiring.tarballArchivePort !== undefined) {
      tarballArchivePort = wiring.tarballArchivePort;
    } else {
      const tarRes = wiring.createNodeTarballArchiveAdapter(
        { allowedRoot: targetRoot },
        { telemetryObserver: observer },
      );
      if (!tarRes.ok) {
        return {
          ok: false,
          outcome: {
            exitCode: 1,
            disposition: "preEffectFailure",
            command,
            targetRoot,
            summary: tarRes.error.message,
            refusalDetail: `${tarRes.error.kind}:${tarRes.error.field}`,
          },
        };
      }
      tarballArchivePort = tarRes.value;
    }
    const relativeDirPath =
      wiring.defaultPayloadDirectory !== undefined &&
      !isAbsolute(wiring.defaultPayloadDirectory)
        ? wiring.defaultPayloadDirectory
        : ".";
    payloadSource = { kind: "directory", relativeDirPath };
  } else if (wiring.defaultPayloadDirectory !== undefined) {
    const absPayloadDir = resolve(targetRoot, wiring.defaultPayloadDirectory);
    const fsRes = deps.createNodeFilesystemAdapter(
      { targetRoot: absPayloadDir },
      { telemetryObserver: observer },
    );
    if (!fsRes.ok) {
      return {
        ok: false,
        outcome: {
          exitCode: 1,
          disposition: "preEffectFailure",
          command,
          targetRoot,
          summary: fsRes.error.message,
          refusalDetail: `${fsRes.error.kind}:${fsRes.error.field}`,
        },
      };
    }
    payloadFilesystemPort = fsRes.value;
    if (wiring.tarballArchivePort !== undefined) {
      tarballArchivePort = wiring.tarballArchivePort;
    } else {
      const tarRes = wiring.createNodeTarballArchiveAdapter(
        { allowedRoot: absPayloadDir },
        { telemetryObserver: observer },
      );
      if (!tarRes.ok) {
        return {
          ok: false,
          outcome: {
            exitCode: 1,
            disposition: "preEffectFailure",
            command,
            targetRoot,
            summary: tarRes.error.message,
            refusalDetail: `${tarRes.error.kind}:${tarRes.error.field}`,
          },
        };
      }
      tarballArchivePort = tarRes.value;
    }
    payloadSource = { kind: "directory", relativeDirPath: "." };
  } else {
    return {
      ok: false,
      outcome: {
        exitCode: 2,
        disposition: "valueRefusal",
        command,
        targetRoot,
        summary:
          "No Paynless release payload source configured; pass --tarball <tgz> or configure defaultPayloadDirectory.",
        refusalDetail: "missing-payload-source",
      },
    };
  }

  const consumerVerifyCapabilityPort =
    wiring.createConsumerVerifyCapabilityPort({
      pathTaxonomyPort: deps.pathTaxonomyPort,
      digestAndFragmentPort: wiring.digestAndFragmentPort,
      harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
      filesystemPort: boundFilesystemPort,
    });
  const port = wiring.createConsumerInstallUpdateCapabilityPort({
    pathTaxonomyPort: deps.pathTaxonomyPort,
    digestAndFragmentPort: wiring.digestAndFragmentPort,
    harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
    filesystemPort: boundFilesystemPort,
    payloadFilesystemPort,
    gitMetadataPort,
    tarballArchivePort,
    consumerVerifyCapabilityPort,
  });

  return { ok: true, port, payloadSource };
}

/**
 * Dispatches consumer `verify [--target <dir>]` via
 * `ConsumerVerifyCapabilityPort` (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export async function dispatchConsumerVerify(
  wiring: PaynlessCliConsumerVerifyWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  invocation: AdmittedCliInvocation,
): Promise<PaynlessCliInvocationOutcome> {
  const command = invocation.subcommand;
  const targetRoot = invocation.targetRoot;
  const verifyPort = wiring.createConsumerVerifyCapabilityPort({
    pathTaxonomyPort: deps.pathTaxonomyPort,
    digestAndFragmentPort: wiring.digestAndFragmentPort,
    harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
    filesystemPort: boundFilesystemPort,
  });
  const verifyResult = await verifyPort.verifyConsumer({}, {});
  if (isConsumerVerifyOutcome(verifyResult)) {
    switch (verifyResult.status) {
      case "conformant":
        return {
          exitCode: 0,
          disposition: "conformant",
          command,
          targetRoot: verifyResult.report.targetRoot,
          summary: "Paynless consumer verification passed with zero findings.",
        };
      case "schema-refusal":
        return {
          exitCode: 3,
          disposition: "schemaRefusal",
          command,
          targetRoot: verifyResult.report.targetRoot,
          summary: formatConsumerVerifyFindings(
            "schema refusal",
            verifyResult.report.findings,
          ),
          refusalDetail: `consumer-verify-schema-refusal:${verifyResult.report.findings.length}`,
        };
      case "drift":
        return {
          exitCode: 4,
          disposition: "drift",
          command,
          targetRoot: verifyResult.report.targetRoot,
          summary: formatConsumerVerifyFindings(
            "drift detected",
            verifyResult.report.findings,
          ),
          refusalDetail: `consumer-verify-drift:${verifyResult.report.findings.length}`,
        };
    }
    const exhaustiveStatus: never = verifyResult;
    return exhaustiveStatus;
  }
  switch (verifyResult.disposition) {
    case "valueRefusal":
      return {
        exitCode: 2,
        disposition: "valueRefusal",
        command,
        targetRoot,
        summary: `${verifyResult.path}: ${verifyResult.message}`,
        refusalDetail: verifyResult.detail,
      };
    case "preEffectFailure":
      return {
        exitCode: 1,
        disposition: "preEffectFailure",
        command,
        targetRoot,
        summary: `${verifyResult.path}: ${verifyResult.message}`,
        refusalDetail: verifyResult.detail,
      };
  }
  const exhaustiveDisposition: never = verifyResult.disposition;
  return exhaustiveDisposition;
}

/**
 * Dispatches consumer `install` via `ConsumerInstallUpdateCapabilityPort`
 * (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export async function dispatchConsumerInstall(
  wiring: PaynlessCliConsumerInstallWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  observer: NodeFilesystemTelemetryObserver,
  invocation: AdmittedCliInvocation,
): Promise<PaynlessCliInvocationOutcome> {
  const bundle = resolveLifecycleBundle(
    wiring,
    deps,
    boundFilesystemPort,
    observer,
    invocation,
  );
  if (!bundle.ok) {
    return bundle.outcome;
  }
  const options: ConsumerInstallOptions = {
    payloadSource: bundle.payloadSource,
    allowDirty: invocation.booleanFlags.includes("--allow-dirty"),
  };
  const result = await bundle.port.installConsumer({}, options);
  if (isConsumerInstallOutcome(result)) {
    return mapLifecycleOutcome(invocation.subcommand, result);
  }
  return mapLifecycleRefusal(
    invocation.subcommand,
    invocation.targetRoot,
    result,
  );
}

/**
 * Dispatches consumer `update` via `ConsumerInstallUpdateCapabilityPort`
 * (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export async function dispatchConsumerUpdate(
  wiring: PaynlessCliConsumerUpdateWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  observer: NodeFilesystemTelemetryObserver,
  invocation: AdmittedCliInvocation,
): Promise<PaynlessCliInvocationOutcome> {
  const bundle = resolveLifecycleBundle(
    wiring,
    deps,
    boundFilesystemPort,
    observer,
    invocation,
  );
  if (!bundle.ok) {
    return bundle.outcome;
  }
  const options: ConsumerUpdateOptions = {
    payloadSource: bundle.payloadSource,
    allowDirty: invocation.booleanFlags.includes("--allow-dirty"),
    forceReset: invocation.booleanFlags.includes("--force-reset"),
    emitSeedDiffs: invocation.booleanFlags.includes("--emit-seed-diffs"),
  };
  const result = await bundle.port.updateConsumer({}, options);
  if (isConsumerUpdateOutcome(result)) {
    return mapLifecycleOutcome(invocation.subcommand, result);
  }
  return mapLifecycleRefusal(
    invocation.subcommand,
    invocation.targetRoot,
    result,
  );
}
