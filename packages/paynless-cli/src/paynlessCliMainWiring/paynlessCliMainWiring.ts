/**
 * @module paynlessCliMainWiring
 * Exported `PaynlessCliBinaryPort` (`./paynless-cli-main-wiring`, invoked by
 * `bin/paynless.mjs`) operating as a Node.js `>= 22.18.0` ESM
 * (`"type": "module"`) shared-equipment composition root with zero runtime
 * third-party npm dependencies over `paynlessCliArgIntake`,
 * `@paynless/path-taxonomy-and-fragment-core/classify-repo-path`,
 * `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`,
 * `@paynless/harness-json-schema-guards/harness-schema-guard-port`,
 * `@paynless/filesystem-boundary-port/filesystem-port`,
 * `@paynless/node-filesystem-adapter/node-filesystem-adapter`,
 * `@paynless/self-verify-capability/self-verify-capability-port`,
 * `@paynless/standards-corpus/standards-corpus-port`, and
 * `@paynless/overlay-merge-core/guard-config-assets-port`.
 *
 * Folder dependencies:
 * `paynlessCliArgIntake`,
 * `@paynless/path-taxonomy-and-fragment-core/classify-repo-path`,
 * `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`,
 * `@paynless/harness-json-schema-guards/harness-schema-guard-port`,
 * `@paynless/filesystem-boundary-port/filesystem-port`,
 * `@paynless/node-filesystem-adapter/node-filesystem-adapter`,
 * `@paynless/self-verify-capability/self-verify-capability-port`,
 * `@paynless/standards-corpus/standards-corpus-port`,
 * `@paynless/overlay-merge-core/guard-config-assets-port`.
 *
 * Requirements:
 * - `REQ-M2-CLI-02`
 * - `REQ-M2-CLI-03`
 * - `REQ-M2-CLI-04`
 *
 * Contracts:
 * - Shared-equipment composition root (`REQ-M2-CLI-02`, stated by family):
 *   operates under Node.js `>= 22.18.0` ESM (`"type": "module"`) with zero
 *   runtime third-party npm dependencies. Whichever wired subcommand runs,
 *   binds mandatory need edges — `PathTaxonomyPort`, `HarnessSchemaGuardPort`,
 *   `FilesystemPort`, and `NodeFilesystemAdapterPort` — confined to the
 *   declared `--target` root (or an injected `FilesystemPort` substitute in
 *   tests). Accepts additive `wiring` edges per subcommand capability and
 *   optional adapter so adding or removing a capability touches only its
 *   dependency, intake declaration, dispatch arm, and capability-specific
 *   wiring without altering any sibling capability's arm, path, or outcome.
 *   Dispatches exhaustively over wired capabilities only, refuses unwired
 *   subcommands and unsupported flags fail-closed, and maps typed capability
 *   outcomes and distinct pre-run configuration refusals deterministically to
 *   process exit codes.
 * - `SelfVerifyCapabilityPort` `wiring` edge (`REQ-M2-CLI-03`): wires
 *   `SelfVerifyCapabilityPort` together with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort` (alongside the
 *   mandatory need edges) for `paynless verify --self [--target <dir>]`,
 *   exiting `0` on a conformant `Paynless` repository and fail-closed non-zero
 *   naming every offending path, schema violation, or broken `docs/agents/**`
 *   link.
 * - Port export and required telemetry instrumentation (`REQ-M2-CLI-04`):
 *   exports `PaynlessCliBinaryPort` and instruments every CLI invocation with
 *   a timestamped span (carrying command, target-root, and port identifiers)
 *   and a timestamped structured outcome event inside that span (carrying exit
 *   code, typed failure or success disposition, and refusal detail on error)
 *   through an optional structural telemetry observer defaulting to a no-op
 *   observer in production. Production code never depends on
 *   `@paynless/telemetry-capture`; instrumentation is verified in `node --test`
 *   via `InMemoryTelemetryCapture` from
 *   `@paynless/telemetry-capture/telemetry-capture/test-support`
 *   (`devDependencies`-only).
 *
 * Branches (`createPaynlessCliBinaryPort`):
 * - `BRANCH-CLI-PORT-BIND`: Condition: caller supplies composition-root
 *   bindings for mandatory need edges (`PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `NodeFilesystemAdapterPort` factory or injected
 *   `FilesystemPort`), optional structural telemetry observer, and additive
 *   per-subcommand capability `wiring` registrations.
 *   Decision: binds mandatory need edges, defaults any omitted telemetry
 *   observer to a production no-op observer without importing
 *   `@paynless/telemetry-capture`, and registers each wired capability edge
 *   independently without altering sibling capabilities.
 *   Dependency: none (stores references to need-edge collaborators, telemetry
 *   observer, and additive `wiring` registrations).
 *   Outcome: returns an immutable `PaynlessCliBinaryPort` exposing `run`.
 *
 * Branches (`runPaynlessCli`):
 * - `BRANCH-CLI-INTAKE-REFUSAL`: Condition: raw CLI arguments fail intake
 *   validation (unwired subcommand, unsupported or misplaced flag, missing
 *   flag value, or malformed argument vector).
 *   Decision: opens a timestamped invocation span carrying command,
 *   target-root, and `PaynlessCliBinaryPort` identifiers; delegates argument
 *   validation to `paynlessCliArgIntake`; refuses fail-closed before binding
 *   any target-root filesystem adapter or dispatching any capability; emits a
 *   timestamped structured outcome event carrying non-zero exit code,
 *   `valueRefusal` disposition, and intake refusal detail; closes the span.
 *   Dependency: `paynlessCliArgIntake`, structural telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `valueRefusal` disposition, and the distinct pre-run configuration
 *   refusal diagnostic without mutating disk.
 * - `BRANCH-CLI-TARGET-ADAPTER-REFUSAL`: Condition: argument intake succeeds
 *   for a wired subcommand, and binding the target-root-confined
 *   `FilesystemPort` via `NodeFilesystemAdapterPort`
 *   (`createNodeFilesystemAdapter`) fails pre-run settings admission.
 *   Decision: opens the timestamped invocation span; admits CLI arguments;
 *   attempts to construct `NodeFilesystemAdapterPort` confined to the declared
 *   `--target` root; refuses fail-closed on `NodeFsSettingsConfigurationError`
 *   before dispatching any capability; emits a timestamped structured outcome
 *   event carrying non-zero exit code, `preEffectFailure` disposition, and
 *   adapter settings refusal detail; closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`@paynless/node-filesystem-adapter/node-filesystem-adapter`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `preEffectFailure` disposition, and the preserved settings-admission
 *   refusal diagnostic.
 * - `BRANCH-CLI-UNWIRED-CAPABILITY-REFUSAL`: Condition: argument intake
 *   produces a parsed invocation whose subcommand capability `wiring` edge is
 *   absent from the composition root's active capability registry.
 *   Decision: refuses dispatch fail-closed before executing any capability
 *   operation, emits a timestamped structured outcome event carrying non-zero
 *   exit code, `valueRefusal` disposition, and unselected-capability refusal
 *   detail inside the invocation span, and closes the span.
 *   Dependency: `paynlessCliArgIntake`, structural telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, `valueRefusal` disposition, and diagnostic naming the unwired
 *   subcommand.
 * - `BRANCH-CLI-WIRING-SELF-VERIFY-PASS`: Condition: argument intake admits
 *   `verify --self [--target <dir>]`, mandatory need edges
 *   (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, and target-root-confined
 *   `FilesystemPort` via `NodeFilesystemAdapterPort`) bind cleanly, and
 *   `SelfVerifyCapabilityPort` (wired with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort`) reports a conformant
 *   `Paynless` repository with zero violations.
 *   Decision: dispatches exclusively to the wired `SelfVerifyCapabilityPort`
 *   arm over the bound need edges and `verify --self` collaborators, maps the
 *   conformant outcome deterministically to exit code `0`, emits a timestamped
 *   structured outcome event carrying exit code `0` and conformant disposition
 *   inside the invocation span, and closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`NodeFilesystemAdapterPort`), `PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `FilesystemPort`, `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, `GuardConfigAssetsPort`,
 *   `SelfVerifyCapabilityPort`, structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns a conformant CLI invocation outcome with exit code `0`
 *   and structured verification summary.
 * - `BRANCH-CLI-WIRING-SELF-VERIFY-FAIL`: Condition: argument intake admits
 *   `verify --self [--target <dir>]`, mandatory need edges bind cleanly, and
 *   `SelfVerifyCapabilityPort` (wired with `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, and `GuardConfigAssetsPort`) reports one or more
 *   baseline path, `"schema_version": 1`, empty Class A `"toolchains"`,
 *   `.gitignore` managed-block, Class D / `*site*` manifest, or
 *   `docs/agents/**` markdown link violations, or returns a typed fail-closed
 *   refusal (`valueRefusal` or `preEffectFailure`).
 *   Decision: dispatches exclusively to the wired `SelfVerifyCapabilityPort`
 *   arm, preserves every offending path, schema violation, and broken
 *   `docs/agents/**` link in the structured diagnostics, maps the violation or
 *   refusal deterministically to a fail-closed non-zero exit code, emits a
 *   timestamped structured outcome event carrying the non-zero exit code,
 *   typed failure disposition, and refusal detail inside the invocation span,
 *   and closes the span.
 *   Dependency: `paynlessCliArgIntake`, `createNodeFilesystemAdapter`
 *   (`NodeFilesystemAdapterPort`), `PathTaxonomyPort`,
 *   `HarnessSchemaGuardPort`, `FilesystemPort`, `StandardsCorpusPort`,
 *   `DigestAndFragmentPort`, `GuardConfigAssetsPort`,
 *   `SelfVerifyCapabilityPort`, structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns a fail-closed CLI invocation outcome with non-zero exit
 *   code, typed failure disposition, and complete offending-path,
 *   schema-violation, and broken-link diagnostics.
 *
 * Rationale: Separating mandatory need edges from additive per-subcommand
 * `wiring` edges and stating shared-equipment branches independently of any
 * closed subcommand list keeps `PaynlessCliBinaryPort` extensible for future
 * capabilities without altering or versioning sibling capability branches.
 * Accepting an optional structural telemetry observer that defaults to a no-op
 * observer guarantees production code stays free of `@paynless/telemetry-capture`
 * while letting `node --test` prove every span and outcome event via
 * `InMemoryTelemetryCapture`.
 */

import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type {
  NodeFilesystemTelemetryObserver,
  NodeFsTelemetryInertSpanHandle,
  NodeFsTelemetrySpanHandle,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import { isSelfVerifyOutcome } from "@paynless/self-verify-capability/self-verify-types/guard";
import type { SelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/interface";
import {
  isIntakePaynlessCliArgsPayload,
  isPaynlessCliArgIntakeError,
} from "../paynlessCliArgIntake/paynlessCliArgIntake.guard.ts";
import { TARGET_ROOT_FLAG_NAME } from "../paynlessCliArgIntake/paynlessCliArgIntake.interface.ts";
import { intakePaynlessCliArgs } from "../paynlessCliArgIntake/paynlessCliArgIntake.ts";
import {
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
} from "./paynlessCliMainWiring.interface.ts";
import type {
  CreatePaynlessCliBinaryPortFn,
  PaynlessCliBinaryPort,
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
  PaynlessCliInvocationOutcome,
  PaynlessCliRunParams,
  RunPaynlessCliFn,
} from "./paynlessCliMainWiring.interface.ts";

export {
  PAYNLESS_CLI_EXIT_CODES,
  PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
  PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
} from "./paynlessCliMainWiring.interface.ts";

export type {
  CreatePaynlessCliBinaryPortFn,
  PaynlessCliBinaryPort,
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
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

export {
  isCreatePaynlessCliBinaryPortFn,
  isPaynlessCliBinaryPort,
  isPaynlessCliBinaryPortDeps,
  isPaynlessCliCapabilityWiring,
  isPaynlessCliExitCode,
  isPaynlessCliInvocationOutcome,
  isPaynlessCliOutcomeDisposition,
  isPaynlessCliPortName,
  isPaynlessCliRunFn,
  isPaynlessCliRunParams,
  isPaynlessCliRunPayload,
  isPaynlessCliSelfVerifyWiring,
  isPaynlessCliTelemetryTarget,
  isPaynlessCliWiredCapabilityKind,
  isRunPaynlessCliFn,
} from "./paynlessCliMainWiring.guard.ts";

const INERT_SPAN_HANDLE: NodeFsTelemetryInertSpanHandle = Object.freeze({
  recorded: false,
});

/**
 * Production no-op structural telemetry observer used when
 * `PaynlessCliBinaryPortDeps.telemetryObserver` is omitted (`REQ-M2-CLI-04`).
 */
export const NOOP_CLI_TELEMETRY_OBSERVER: NodeFilesystemTelemetryObserver =
  Object.freeze({
    startSpan: () => INERT_SPAN_HANDLE,
    endSpan: () => undefined,
    recordEvent: () => undefined,
  });

interface InitialSpanHints {
  readonly command: string;
  readonly targetRoot: string;
}

function extractInitialSpanHints(
  payload: unknown,
  defaultTargetRoot: string,
): InitialSpanHints {
  if (!isIntakePaynlessCliArgsPayload(payload)) {
    return { command: "<none>", targetRoot: defaultTargetRoot };
  }
  const { argv } = payload;
  const first = argv[0];
  const command =
    first !== undefined && first.trim().length > 0 ? first : "<none>";
  let targetRoot = defaultTargetRoot;
  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === undefined) {
      continue;
    }
    if (token === TARGET_ROOT_FLAG_NAME) {
      const next = argv[i + 1];
      if (next !== undefined && next.trim().length > 0) {
        targetRoot = next;
      }
      break;
    }
    if (token.startsWith(`${TARGET_ROOT_FLAG_NAME}=`)) {
      const inline = token.slice(TARGET_ROOT_FLAG_NAME.length + 1);
      if (inline.trim().length > 0) {
        targetRoot = inline;
      }
      break;
    }
  }
  return { command, targetRoot };
}

function emitOutcomeEvent(
  observer: NodeFilesystemTelemetryObserver,
  spanHandle: NodeFsTelemetrySpanHandle,
  outcome: PaynlessCliInvocationOutcome,
): void {
  observer.recordEvent({
    name: "paynlessCli.run.outcome",
    level: outcome.exitCode === 0 ? "info" : "error",
    target: PAYNLESS_CLI_TELEMETRY_TARGET,
    fields: {
      command: outcome.command,
      targetRoot: outcome.targetRoot,
      port: PAYNLESS_CLI_PORT_NAME,
      exitCode: outcome.exitCode,
      disposition: outcome.disposition,
      refusalDetail: outcome.refusalDetail ?? null,
    },
    ...(spanHandle.recorded ? { parentSpanId: spanHandle.spanId } : {}),
  });
}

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

async function dispatchWiredCapability(
  wiring: PaynlessCliCapabilityWiring,
  deps: PaynlessCliBinaryPortDeps,
  boundFilesystemPort: FilesystemPort,
  command: string,
  targetRoot: string,
): Promise<PaynlessCliInvocationOutcome> {
  switch (wiring.kind) {
    case "self-verify": {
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
  }
  const exhaustiveWiring: never = wiring.kind;
  return exhaustiveWiring;
}

/**
 * Executes one Paynless CLI invocation over untrusted `payload` arguments,
 * binding mandatory need edges, dispatching exhaustively over wired capability
 * registrations, and emitting a closed invocation span plus structured outcome
 * event (`REQ-M2-CLI-02`, `REQ-M2-CLI-03`, `REQ-M2-CLI-04`).
 *
 * @example
 * // Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-PASS
 * const outcome = await runPaynlessCli(
 *   deps,
 *   { defaultTargetRoot: "/workspace/paynless" },
 *   { argv: ["verify", "--self"] },
 * );
 */
export const runPaynlessCli: RunPaynlessCliFn = async (
  deps: PaynlessCliBinaryPortDeps,
  params: PaynlessCliRunParams,
  payload: unknown,
): Promise<PaynlessCliInvocationOutcome> => {
  const observer = deps.telemetryObserver ?? NOOP_CLI_TELEMETRY_OBSERVER;
  const hints = extractInitialSpanHints(payload, params.defaultTargetRoot);
  const spanHandle = observer.startSpan({
    name: "paynlessCli.run",
    level: "info",
    target: PAYNLESS_CLI_TELEMETRY_TARGET,
    fields: {
      command: hints.command,
      targetRoot: hints.targetRoot,
      port: PAYNLESS_CLI_PORT_NAME,
    },
  });

  try {
    const wiredDeclarations =
      deps.intakeDeclarations ??
      deps.capabilityWirings.map((wiring) => wiring.declaration);
    const intakeResult = intakePaynlessCliArgs(
      {},
      {
        wiredCapabilities: wiredDeclarations,
        defaultTargetRoot: params.defaultTargetRoot,
      },
      payload,
    );

    if (isPaynlessCliArgIntakeError(intakeResult)) {
      const outcome: PaynlessCliInvocationOutcome = {
        exitCode: 2,
        disposition: "valueRefusal",
        command: intakeResult.subcommand ?? hints.command,
        targetRoot: hints.targetRoot,
        summary: intakeResult.message,
        refusalDetail: intakeResult.code,
      };
      emitOutcomeEvent(observer, spanHandle, outcome);
      return outcome;
    }

    const matchedWiring = deps.capabilityWirings.find(
      (wiring) =>
        wiring.declaration.capabilityId === intakeResult.capabilityId &&
        wiring.declaration.subcommand === intakeResult.subcommand,
    );
    if (matchedWiring === undefined) {
      const outcome: PaynlessCliInvocationOutcome = {
        exitCode: 2,
        disposition: "valueRefusal",
        command: intakeResult.subcommand,
        targetRoot: intakeResult.targetRoot,
        summary: `Subcommand "${intakeResult.subcommand}" (${intakeResult.capabilityId}) has no active capability wiring edge.`,
        refusalDetail: `unwired-capability:${intakeResult.capabilityId}`,
      };
      emitOutcomeEvent(observer, spanHandle, outcome);
      return outcome;
    }

    let boundFilesystemPort: FilesystemPort;
    if (deps.filesystemPort !== undefined) {
      boundFilesystemPort = deps.filesystemPort;
    } else {
      const adapterResult = deps.createNodeFilesystemAdapter(
        { targetRoot: intakeResult.targetRoot },
        { telemetryObserver: observer },
      );
      if (!adapterResult.ok) {
        const outcome: PaynlessCliInvocationOutcome = {
          exitCode: 1,
          disposition: "preEffectFailure",
          command: intakeResult.subcommand,
          targetRoot: intakeResult.targetRoot,
          summary: adapterResult.error.message,
          refusalDetail: `${adapterResult.error.kind}:${adapterResult.error.field}`,
        };
        emitOutcomeEvent(observer, spanHandle, outcome);
        return outcome;
      }
      boundFilesystemPort = adapterResult.value;
    }

    const outcome = await dispatchWiredCapability(
      matchedWiring,
      deps,
      boundFilesystemPort,
      intakeResult.subcommand,
      intakeResult.targetRoot,
    );
    emitOutcomeEvent(observer, spanHandle, outcome);
    return outcome;
  } finally {
    observer.endSpan(spanHandle);
  }
};

/**
 * Binds mandatory need edges, optional structural telemetry observer, and
 * additive per-subcommand capability `wiring` registrations into an immutable
 * {@link PaynlessCliBinaryPort} (`REQ-M2-CLI-02`, `REQ-M2-CLI-04`,
 * `BRANCH-CLI-PORT-BIND`).
 *
 * @example
 * // Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-PORT-BIND
 * const port = createPaynlessCliBinaryPort(deps);
 * const outcome = await port.run(
 *   { defaultTargetRoot: "/workspace/paynless" },
 *   { argv: ["verify", "--self"] },
 * );
 */
export const createPaynlessCliBinaryPort: CreatePaynlessCliBinaryPortFn = (
  deps: PaynlessCliBinaryPortDeps,
): PaynlessCliBinaryPort => {
  const boundDeps: PaynlessCliBinaryPortDeps = {
    pathTaxonomyPort: deps.pathTaxonomyPort,
    harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
    createNodeFilesystemAdapter: deps.createNodeFilesystemAdapter,
    ...(deps.filesystemPort !== undefined
      ? { filesystemPort: deps.filesystemPort }
      : {}),
    telemetryObserver: deps.telemetryObserver ?? NOOP_CLI_TELEMETRY_OBSERVER,
    capabilityWirings: [...deps.capabilityWirings],
    ...(deps.intakeDeclarations !== undefined
      ? { intakeDeclarations: [...deps.intakeDeclarations] }
      : {}),
  };

  return Object.freeze({
    run: (params: PaynlessCliRunParams, payload: unknown) =>
      runPaynlessCli(boundDeps, params, payload),
  });
};
