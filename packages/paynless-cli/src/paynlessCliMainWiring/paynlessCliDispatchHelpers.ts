import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { NodeFilesystemTelemetryObserver } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import { isSelfVerifyOutcome } from "@paynless/self-verify-capability/self-verify-types/guard";
import type { SelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/interface";
import type { SpecLinterCommandRunParams } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import type { AdmittedCliInvocation } from "../paynlessCliArgIntake/paynlessCliArgIntake.interface.ts";
import {
  dispatchConsumerInstall,
  dispatchConsumerUpdate,
  dispatchConsumerVerify,
} from "./paynlessCliConsumerDispatchHelpers.ts";
import type {
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
  PaynlessCliCheckSpecsWiring,
  PaynlessCliInvocationOutcome,
  PaynlessCliSelfVerifyWiring,
} from "./paynlessCliMainWiring.interface.ts";

function formatSelfVerifyFindingsSummary(
  findings: readonly SelfVerifyFinding[],
): string {
  const details = findings.map((finding) => {
    const linkSuffix =
      finding.linkTarget !== undefined ? ` -> ${finding.linkTarget}` : "";
    return `[${finding.kind}] ${finding.path}${linkSuffix}: ${finding.message}`;
  });
  return `Paynless self-verification failed (${findings.length} violation(s)): ${details.join("; ")}`;
}

async function dispatchSelfVerify(
  wiring: PaynlessCliSelfVerifyWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  command: string,
  targetRoot: string,
): Promise<PaynlessCliInvocationOutcome> {
  const guardConfigAssetsPort =
    wiring.createGuardConfigAssetsPort !== undefined
      ? wiring.createGuardConfigAssetsPort({
          filesystemPort: boundFilesystemPort,
          harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
        })
      : wiring.guardConfigAssetsPort;
  if (guardConfigAssetsPort === undefined) {
    return {
      exitCode: 2,
      disposition: "valueRefusal",
      command,
      targetRoot,
      summary:
        "Self-verify capability wiring requires either createGuardConfigAssetsPort or guardConfigAssetsPort.",
      refusalDetail: "missing-guard-config-assets-port",
    };
  }
  const capabilityPort = wiring.createSelfVerifyCapabilityPort({
    standardsCorpusPort: wiring.standardsCorpusPort,
    pathTaxonomyPort: deps.pathTaxonomyPort,
    digestAndFragmentPort: wiring.digestAndFragmentPort,
    harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
    filesystemPort: boundFilesystemPort,
    guardConfigAssetsPort,
  });
  const verifyResult = await capabilityPort.verifySelf({}, {});
  if (isSelfVerifyOutcome(verifyResult)) {
    switch (verifyResult.status) {
      case "pass":
        return {
          exitCode: 0,
          disposition: "conformant",
          command,
          targetRoot: verifyResult.report.targetRoot,
          summary: "Paynless self-verification passed with zero findings.",
          findings: verifyResult.report.findings,
        };
      case "fail":
        return {
          exitCode: 1,
          disposition: "verificationViolation",
          command,
          targetRoot: verifyResult.report.targetRoot,
          summary: formatSelfVerifyFindingsSummary(
            verifyResult.report.findings,
          ),
          refusalDetail: `self-verify-violations:${verifyResult.report.findings.length}`,
          findings: verifyResult.report.findings,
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

async function dispatchCheckSpecs(
  wiring: PaynlessCliCheckSpecsWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  observer: NodeFilesystemTelemetryObserver,
  command: string,
  targetRoot: string,
): Promise<PaynlessCliInvocationOutcome> {
  const created = wiring.createSpecLinterCommandPort({
    digestAndFragmentPort: wiring.digestAndFragmentPort,
    createSpecHygieneEnginePort: wiring.createSpecHygieneEnginePort,
    createNodeFilesystemAdapter: deps.createNodeFilesystemAdapter,
    createNodeGitMetadataAdapter: wiring.createNodeGitMetadataAdapter,
    filesystemPort: boundFilesystemPort,
    ...(wiring.gitMetadataPort !== undefined
      ? { gitMetadataPort: wiring.gitMetadataPort }
      : {}),
    telemetryObserver: observer,
  });
  if (!created.ok) {
    return {
      exitCode: 2,
      disposition: "valueRefusal",
      command,
      targetRoot,
      summary: created.message,
      refusalDetail: created.disposition,
    };
  }

  const runParams: SpecLinterCommandRunParams = {
    defaultTargetRoot: targetRoot,
    ...(wiring.ownershipPolicy !== undefined
      ? { ownershipPolicy: wiring.ownershipPolicy }
      : {}),
    ...(wiring.specsDirectory !== undefined
      ? { specsDirectory: wiring.specsDirectory }
      : {}),
    ...(wiring.gitExecutable !== undefined
      ? { gitExecutable: wiring.gitExecutable }
      : {}),
    ...(wiring.timeoutMs !== undefined ? { timeoutMs: wiring.timeoutMs } : {}),
    ...(wiring.maxOutputBytes !== undefined
      ? { maxOutputBytes: wiring.maxOutputBytes }
      : {}),
  };

  const specOutcome = await created.port.run(runParams, { argv: [] });
  const summary =
    specOutcome.outputLines.length > 0
      ? specOutcome.outputLines.join("\n")
      : specOutcome.summary;
  const refusalDetail =
    specOutcome.refusalDetail !== undefined &&
    specOutcome.refusalDetail.length > 0
      ? specOutcome.refusalDetail
      : specOutcome.disposition;

  switch (specOutcome.exitCode) {
    case 0:
      return {
        exitCode: 0,
        disposition: "conformant",
        command,
        targetRoot: specOutcome.targetRoot,
        summary,
      };
    case 1: {
      const disposition =
        specOutcome.disposition === "gitMetadataUnavailable" ||
        specOutcome.disposition === "runtimeFailure"
          ? "preEffectFailure"
          : "verificationViolation";
      return {
        exitCode: 1,
        disposition,
        command,
        targetRoot: specOutcome.targetRoot,
        summary,
        refusalDetail,
      };
    }
    case 2:
      return {
        exitCode: 2,
        disposition: "valueRefusal",
        command,
        targetRoot: specOutcome.targetRoot,
        summary,
        refusalDetail,
      };
  }
  const exhaustiveExitCode: never = specOutcome.exitCode;
  return exhaustiveExitCode;
}

/**
 * Exhaustively dispatches a matched wired capability registration to its
 * capability-specific handler without altering sibling capability arms
 * (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`, `REQ-M3-CLI-01`, `REQ-M3-CLI-02`,
 * `REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export async function dispatchWiredCapability(
  wiring: PaynlessCliCapabilityWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  observer: NodeFilesystemTelemetryObserver,
  invocation: AdmittedCliInvocation,
): Promise<PaynlessCliInvocationOutcome> {
  switch (wiring.kind) {
    case "self-verify":
      return dispatchSelfVerify(
        wiring,
        deps,
        boundFilesystemPort,
        invocation.subcommand,
        invocation.targetRoot,
      );
    case "check-specs":
      return dispatchCheckSpecs(
        wiring,
        deps,
        boundFilesystemPort,
        observer,
        invocation.subcommand,
        invocation.targetRoot,
      );
    case "consumer-verify":
      return dispatchConsumerVerify(
        wiring,
        deps,
        boundFilesystemPort,
        invocation,
      );
    case "consumer-install":
      return dispatchConsumerInstall(
        wiring,
        deps,
        boundFilesystemPort,
        observer,
        invocation,
      );
    case "consumer-update":
      return dispatchConsumerUpdate(
        wiring,
        deps,
        boundFilesystemPort,
        observer,
        invocation,
      );
  }
  const exhaustiveWiring: never = wiring;
  return exhaustiveWiring;
}
