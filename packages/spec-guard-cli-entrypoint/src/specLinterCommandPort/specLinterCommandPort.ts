/**
 * @module specLinterCommandPort
 * Exported composition-root `SpecLinterCommandPort` module over {@link specGuardDiagnosticFormatter},
 * {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}, and
 * {@link @paynless/node-git-metadata-adapter/node-git-metadata-adapter}.
 *
 * Folder dependencies:
 * - {@link specGuardDiagnosticFormatter}
 * - {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port}
 * - {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port}
 * - {@link @paynless/filesystem-boundary-port/filesystem-port}
 * - {@link @paynless/git-metadata-boundary-port/git-metadata-port}
 * - {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}
 * - {@link @paynless/node-git-metadata-adapter/node-git-metadata-adapter}
 *
 * Surface:
 * - Exposes `SpecLinterCommandPort` (explicit `package.json` subpath exports `./spec-linter-command-port`,
 *   `/interface`, `/guard`, `/test-support`) for `.agent/spec-guard/check.mts` and additive `wiring` into
 *   `@paynless/paynless-cli` and `dist-package-stager` on Node.js `>= 22.18.0` ESM with zero runtime
 *   third-party npm dependencies.
 * - Accepts `[--target <dir>]` (plus `defaultTargetRoot` and optional `ownershipPolicy`, `specsDirectory`,
 *   and `pinnedReferenceContents` params with sensible defaults) and refuses `--tarball <tgz>`,
 *   `--allow-dirty`, positional arguments, duplicate/missing `--target` values, and any unsupported flags
 *   fail-closed with deterministic exit code `2`.
 * - Wires `SpecHygieneEnginePort` with `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`,
 *   `NodeFilesystemAdapterPort`, and `NodeGitMetadataAdapterPort`, admitting optional injected
 *   `filesystemPort` and `gitMetadataPort` substitutes for deterministic unit testing while constructing
 *   target-root-confined Node adapters for live CLI invocations.
 * - Exits `0` (`"conformant"`) when all `specs/*.md` in the resolved target root pass, `1`
 *   (`"specViolation"` or `"gitMetadataUnavailable"` / `"runtimeFailure"`) on hygiene violations or
 *   Git/filesystem unavailability, and `2` (`"valueRefusal"` or `"configurationRefusal"`) on argument,
 *   input, or adapter-settings refusals, leaving all Class C `specs/*.md` files strictly read-only.
 * - Instrumentation: emits a timestamped telemetry span (`command`, `targetRoot`,
 *   `port: "SpecLinterCommandPort"`) and a timestamped structured outcome event (`exitCode`, typed failure
 *   `disposition`, and `refusalDetail` on error) via an optional structural `SpecLinterTelemetryObserver`
 *   defaulting to a production no-op observer; production code never imports `devDependencies`-only
 *   `@paynless/telemetry-capture`.
 *
 * Requirements:
 * - `REQ-M3-SGE-01`
 * - `REQ-M3-SGE-02`
 * - `REQ-M3-SGE-03`
 * - `REQ-M3-SGE-04`
 *
 * Branches (`createSpecLinterCommandPort`):
 * - `BRANCH-CMD-CREATE-INVALID-DEPS`: Condition: untrusted `deps` fails `isSpecLinterCommandPortDeps`.
 *   Decision: fail closed without constructing a port. Dependency: `isSpecLinterCommandPortDeps` in
 *   {@link specLinterCommandPort}. Outcome: returns `{ ok: false, disposition: "configurationRefusal", message }`.
 * - `BRANCH-CMD-CREATE-SUCCESS`: Condition: `deps` satisfies `isSpecLinterCommandPortDeps`. Decision: bind
 *   validated dependencies (including optional `telemetryObserver` defaulting to no-op,
 *   `digestAndFragmentPort`, `createSpecHygieneEnginePort`, `createNodeFilesystemAdapter`,
 *   `createNodeGitMetadataAdapter`, and optional `filesystemPort` / `gitMetadataPort` substitutes) to an
 *   immutable `SpecLinterCommandPort`. Dependency: none. Outcome: returns `{ ok: true, port }`.
 *
 * Branches (`runSpecLinterCommand`):
 * - `BRANCH-CMD-RUN-INVALID-DEPS-OR-PARAMS`: Condition: `deps` fails `isSpecLinterCommandPortDeps`,
 *   `params` fails `isSpecLinterCommandRunParams`, or `payload` fails `isSpecLinterCommandRunPayload`.
 *   Decision: record a timestamped span and structured `"valueRefusal"` outcome event with `exitCode: 2`
 *   and `refusalDetail`, then fail closed before constructing adapters or reading any files. Dependency:
 *   guards in {@link specLinterCommandPort} and `formatSpecGuardOutcome` in
 *   {@link specGuardDiagnosticFormatter}. Outcome: returns `SpecLinterCommandOutcome` with `exitCode: 2`
 *   and `disposition: "valueRefusal"`.
 * - `BRANCH-CMD-RUN-ARG-REFUSAL`: Condition: `payload.argv` includes `--tarball` (or `--tarball=...`),
 *   `--allow-dirty`, an unsupported flag, a positional argument, duplicate `--target`, or a missing/empty
 *   `--target` value. Decision: format the fail-closed refusal, emit a timestamped structured
 *   `"valueRefusal"` outcome event with `exitCode: 2` and exact `refusalDetail`, and close the span without
 *   reading files or invoking Git. Dependency: `formatSpecGuardOutcome` in
 *   {@link specGuardDiagnosticFormatter}. Outcome: returns `SpecLinterCommandOutcome` with `exitCode: 2`,
 *   `disposition: "valueRefusal"`, and exact `refusalDetail`.
 * - `BRANCH-CMD-RUN-ADAPTER-CONFIG-REFUSAL`: Condition: no substitute `filesystemPort` or
 *   `gitMetadataPort` is injected and `createNodeFilesystemAdapter` or `createNodeGitMetadataAdapter`
 *   refuses settings for the resolved `targetRoot`, or `createSpecHygieneEnginePort` returns `{ ok: false }`.
 *   Decision: format the configuration refusal, emit a timestamped structured `"configurationRefusal"`
 *   outcome event with `exitCode: 2` and `refusalDetail`, and close the span. Dependency:
 *   `createNodeFilesystemAdapter` in {@link @paynless/node-filesystem-adapter/node-filesystem-adapter},
 *   `createNodeGitMetadataAdapter` in {@link @paynless/node-git-metadata-adapter/node-git-metadata-adapter},
 *   `createSpecHygieneEnginePort` in {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port},
 *   and `formatSpecGuardOutcome` in {@link specGuardDiagnosticFormatter}. Outcome: returns
 *   `SpecLinterCommandOutcome` with `exitCode: 2`, `disposition: "configurationRefusal"`, and `refusalDetail`.
 * - `BRANCH-CMD-RUN-GIT-OR-FS-FAILURE`: Condition: `SpecHygieneEnginePort.evaluateSpecs` returns
 *   `{ ok: false }` (`"git-metadata-failure"`, `"filesystem-failure"`, or `"invalid-input"`). Decision: map
 *   `"git-metadata-failure"` to `"gitMetadataUnavailable"` and other failures to `"runtimeFailure"`, format
 *   exact diagnostics, emit a timestamped structured outcome event with `exitCode: 1` and `refusalDetail`,
 *   and close the span without mutating any `specs/*.md` files. Dependency:
 *   `SpecHygieneEnginePort.evaluateSpecs` in {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port}
 *   and `formatSpecGuardOutcome` in {@link specGuardDiagnosticFormatter}. Outcome: returns
 *   `SpecLinterCommandOutcome` with `exitCode: 1`, mapped failure disposition, deterministic `diagnostics`,
 *   formatted `outputLines`, and `refusalDetail`.
 * - `BRANCH-CMD-RUN-SPEC-VIOLATION`: Condition: `SpecHygieneEnginePort.evaluateSpecs` returns
 *   `{ ok: true, passed: false }` with one or more `SpecHygieneDiagnostic` entries. Decision: render exact
 *   offending-file and rule diagnostics via `formatSpecGuardOutcome`, emit a timestamped structured
 *   `"specViolation"` outcome event with `exitCode: 1` and `refusalDetail`, and close the span leaving all
 *   Class C `specs/*.md` files untouched. Dependency: `SpecHygieneEnginePort.evaluateSpecs` in
 *   {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port} and `formatSpecGuardOutcome` in
 *   {@link specGuardDiagnosticFormatter}. Outcome: returns `SpecLinterCommandOutcome` with `exitCode: 1`,
 *   `disposition: "specViolation"`, deterministic `diagnostics`, formatted `outputLines`, and `refusalDetail`.
 * - `BRANCH-CMD-RUN-CONFORMANT`: Condition: `SpecHygieneEnginePort.evaluateSpecs` returns
 *   `{ ok: true, passed: true }` with zero diagnostics. Decision: render the conformant summary via
 *   `formatSpecGuardOutcome`, emit a timestamped structured `"conformant"` outcome event with `exitCode: 0`,
 *   and close the span leaving all Class C `specs/*.md` files untouched. Dependency:
 *   `SpecHygieneEnginePort.evaluateSpecs` in {@link @paynless/spec-hygiene-rules-core/spec-hygiene-engine-port}
 *   and `formatSpecGuardOutcome` in {@link specGuardDiagnosticFormatter}. Outcome: returns
 *   `SpecLinterCommandOutcome` with `exitCode: 0`, `disposition: "conformant"`, empty `diagnostics`,
 *   `filesEvaluated`, and formatted `outputLines`.
 */

import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type {
  SpecHygieneDiagnostic,
  SpecOwnershipPolicy,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/interface";
import { formatSpecGuardOutcome } from "../specGuardDiagnosticFormatter/specGuardDiagnosticFormatter.ts";
import {
  isSpecLinterCommandPortDeps,
  isSpecLinterCommandRunParams,
  isSpecLinterCommandRunPayload,
  isSpecLinterTelemetryObserver,
} from "./specLinterCommandPort.guard.ts";
import {
  SPEC_LINTER_COMMAND_NAME,
  SPEC_LINTER_PORT_NAME,
  SPEC_LINTER_TELEMETRY_TARGET,
} from "./specLinterCommandPort.interface.ts";
import type {
  CreateSpecLinterCommandPortFn,
  CreateSpecLinterCommandPortOutcome,
  RunSpecLinterCommandFn,
  SpecLinterCommandOutcome,
  SpecLinterCommandPort,
  SpecLinterCommandPortDeps,
  SpecLinterCommandRunParams,
  SpecLinterOutcomeDisposition,
  SpecLinterTelemetryInertSpanHandle,
  SpecLinterTelemetryObserver,
  SpecLinterTelemetrySpanHandle,
} from "./specLinterCommandPort.interface.ts";

export {
  SPEC_LINTER_COMMAND_NAME,
  SPEC_LINTER_EXIT_CODES,
  SPEC_LINTER_OUTCOME_DISPOSITIONS,
  SPEC_LINTER_PORT_NAME,
  SPEC_LINTER_TELEMETRY_LEVELS,
  SPEC_LINTER_TELEMETRY_TARGET,
} from "./specLinterCommandPort.interface.ts";
export type {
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
  SpecLinterTelemetryActiveSpanHandle,
  SpecLinterTelemetryEndSpanFn,
  SpecLinterTelemetryEventInput,
  SpecLinterTelemetryFields,
  SpecLinterTelemetryFieldValue,
  SpecLinterTelemetryInertSpanHandle,
  SpecLinterTelemetryLevel,
  SpecLinterTelemetryObserver,
  SpecLinterTelemetryRecordEventFn,
  SpecLinterTelemetrySpanHandle,
  SpecLinterTelemetrySpanStartInput,
  SpecLinterTelemetryStartSpanFn,
  SpecLinterTelemetryTarget,
} from "./specLinterCommandPort.interface.ts";
export {
  isCreateSpecLinterCommandPortFailure,
  isCreateSpecLinterCommandPortFn,
  isCreateSpecLinterCommandPortOutcome,
  isCreateSpecLinterCommandPortSuccess,
  isRunSpecLinterCommandFn,
  isSpecLinterCommandName,
  isSpecLinterCommandOutcome,
  isSpecLinterCommandPort,
  isSpecLinterCommandPortDeps,
  isSpecLinterCommandRunFn,
  isSpecLinterCommandRunParams,
  isSpecLinterCommandRunPayload,
  isSpecLinterExitCode,
  isSpecLinterOutcomeDisposition,
  isSpecLinterPortName,
  isSpecLinterTelemetryLevel,
  isSpecLinterTelemetryObserver,
  isSpecLinterTelemetryTarget,
} from "./specLinterCommandPort.guard.ts";

const INERT_SPAN_HANDLE: SpecLinterTelemetryInertSpanHandle = Object.freeze({
  recorded: false,
});

/** Production no-op structural telemetry observer (`REQ-M3-SGE-04`). */
export const NOOP_SPEC_LINTER_TELEMETRY_OBSERVER: SpecLinterTelemetryObserver =
  Object.freeze({
    startSpan: () => INERT_SPAN_HANDLE,
    endSpan: () => undefined,
    recordEvent: () => undefined,
  });

type ParsedArgvResult =
  | { readonly ok: true; readonly targetRoot: string }
  | { readonly ok: false; readonly detail: string; readonly message: string };

function parseSpecLinterArgv(
  argv: readonly string[],
  defaultTargetRoot: string,
): ParsedArgvResult {
  let targetRoot = defaultTargetRoot;
  let sawTarget = false;
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === undefined) continue;
    if (token === "--tarball" || token.startsWith("--tarball=")) {
      return {
        ok: false,
        detail: "forbidden-flag:--tarball",
        message:
          'Flag "--tarball" is forbidden on spec-guard; use "--target <dir>".',
      };
    }
    if (token === "--allow-dirty" || token.startsWith("--allow-dirty=")) {
      return {
        ok: false,
        detail: "forbidden-flag:--allow-dirty",
        message: 'Flag "--allow-dirty" is forbidden on spec-guard.',
      };
    }
    if (token === "--target" || token.startsWith("--target=")) {
      if (sawTarget) {
        return {
          ok: false,
          detail: "duplicate-flag:--target",
          message: 'Duplicate "--target" flag is not allowed.',
        };
      }
      const val = token === "--target" ? argv[++i] : token.slice(9);
      if (
        val === undefined ||
        val.trim().length === 0 ||
        (token === "--target" && val.startsWith("-"))
      ) {
        return {
          ok: false,
          detail: "missing-target-value",
          message: 'Flag "--target" requires a non-empty directory path.',
        };
      }
      targetRoot = val;
      sawTarget = true;
      continue;
    }
    return token.startsWith("-")
      ? {
          ok: false,
          detail: `unsupported-flag:${token}`,
          message: `Unsupported flag "${token}".`,
        }
      : {
          ok: false,
          detail: `unexpected-positional-arg:${token}`,
          message: `Unexpected positional argument "${token}".`,
        };
  }
  return { ok: true, targetRoot };
}

function extractHints(deps: unknown, params: unknown, payload: unknown) {
  let observer = NOOP_SPEC_LINTER_TELEMETRY_OBSERVER;
  if (typeof deps === "object" && deps !== null && !Array.isArray(deps)) {
    const obs: unknown = Reflect.get(deps, "telemetryObserver");
    if (isSpecLinterTelemetryObserver(obs)) observer = obs;
  }
  let targetRoot = "<unknown>";
  if (typeof params === "object" && params !== null && !Array.isArray(params)) {
    const root: unknown = Reflect.get(params, "defaultTargetRoot");
    if (typeof root === "string" && root.trim().length > 0) targetRoot = root;
  }
  if (isSpecLinterCommandRunPayload(payload)) {
    const parsed = parseSpecLinterArgv(payload.argv, targetRoot);
    if (parsed.ok) targetRoot = parsed.targetRoot;
  }
  return { observer, targetRoot };
}

function emitOutcome(
  observer: SpecLinterTelemetryObserver,
  spanHandle: SpecLinterTelemetrySpanHandle,
  outcome: SpecLinterCommandOutcome,
): SpecLinterCommandOutcome {
  observer.recordEvent({
    name: "specLinterCommand.run.outcome",
    level: outcome.exitCode === 0 ? "info" : "error",
    target: SPEC_LINTER_TELEMETRY_TARGET,
    fields: {
      command: outcome.command,
      targetRoot: outcome.targetRoot,
      port: SPEC_LINTER_PORT_NAME,
      exitCode: outcome.exitCode,
      disposition: outcome.disposition,
      refusalDetail: outcome.refusalDetail ?? null,
    },
    ...(spanHandle.recorded ? { parentSpanId: spanHandle.spanId } : {}),
  });
  return outcome;
}

function makeFailureOutcome(
  exitCode: 1 | 2,
  disposition: SpecLinterOutcomeDisposition,
  targetRoot: string,
  refusalDetail: string,
  message: string,
  diagnostics?: readonly SpecHygieneDiagnostic[],
): SpecLinterCommandOutcome {
  const fmt = formatSpecGuardOutcome({
    kind: "failure",
    targetRoot,
    disposition,
    refusalDetail,
    message,
    ...(diagnostics !== undefined ? { diagnostics } : {}),
  });
  return {
    exitCode,
    disposition,
    command: SPEC_LINTER_COMMAND_NAME,
    targetRoot,
    summary: fmt.ok ? fmt.summary : message,
    outputLines: fmt.ok ? fmt.lines : [message],
    filesEvaluated: [],
    diagnostics: diagnostics ?? [],
    refusalDetail,
  };
}

function bindAdapters(
  deps: SpecLinterCommandPortDeps,
  params: SpecLinterCommandRunParams,
  targetRoot: string,
  observer: SpecLinterTelemetryObserver,
) {
  let fs: FilesystemPort | undefined = deps.filesystemPort;
  if (fs === undefined) {
    const opts = { telemetryObserver: observer };
    const cfg = { targetRoot, maxFileBytes: params.maxFileBytes };
    const res = deps.createNodeFilesystemAdapter(cfg, opts);
    if (!res.ok) {
      const detail = `node-fs-settings:${res.error.kind}:${res.error.field}`;
      return { ok: false as const, detail, message: res.error.message };
    }
    fs = res.value;
  }
  let git: GitMetadataPort | undefined = deps.gitMetadataPort;
  if (git === undefined) {
    const opts = { telemetryObserver: observer };
    const cfg = {
      targetRoot,
      gitExecutable: params.gitExecutable,
      timeoutMs: params.timeoutMs,
      maxOutputBytes: params.maxOutputBytes,
    };
    const res = deps.createNodeGitMetadataAdapter(cfg, opts);
    if (!res.ok) {
      const detail = `node-git-settings:${res.error.kind}:${res.error.field}`;
      return { ok: false as const, detail, message: res.error.message };
    }
    git = res.value;
  }
  return { ok: true as const, fs, git };
}

async function executeSpecLinter(
  deps: unknown,
  params: unknown,
  payload: unknown,
  observer: SpecLinterTelemetryObserver,
  hintRoot: string,
): Promise<SpecLinterCommandOutcome> {
  const valFail = (root: string, detail: string, msg: string) =>
    makeFailureOutcome(2, "valueRefusal", root, detail, msg);
  const cfgFail = (
    root: string,
    detail: string,
    msg: string,
    diags?: readonly SpecHygieneDiagnostic[],
  ) => makeFailureOutcome(2, "configurationRefusal", root, detail, msg, diags);

  if (!isSpecLinterCommandPortDeps(deps)) {
    return valFail(hintRoot, "invalid-deps", "Invalid deps.");
  }
  if (!isSpecLinterCommandRunParams(params)) {
    return valFail(hintRoot, "invalid-params", "Invalid params.");
  }
  if (!isSpecLinterCommandRunPayload(payload)) {
    return valFail(
      params.defaultTargetRoot,
      "invalid-payload",
      "Invalid payload.",
    );
  }
  const parsed = parseSpecLinterArgv(payload.argv, params.defaultTargetRoot);
  if (!parsed.ok) {
    return valFail(params.defaultTargetRoot, parsed.detail, parsed.message);
  }
  const { targetRoot } = parsed;
  const bound = bindAdapters(deps, params, targetRoot, observer);
  if (!bound.ok) return cfgFail(targetRoot, bound.detail, bound.message);

  const engine = deps.createSpecHygieneEnginePort({
    filesystemPort: bound.fs,
    gitMetadataPort: bound.git,
    digestAndFragmentPort: deps.digestAndFragmentPort,
  });
  if (!engine.ok) {
    return cfgFail(
      targetRoot,
      `spec-hygiene-engine:${engine.disposition}`,
      engine.message,
      engine.diagnostics,
    );
  }
  const basePolicy: SpecOwnershipPolicy = params.ownershipPolicy ?? {
    foreignOwnedSpecIds: [],
  };
  const specsDir = params.specsDirectory ?? basePolicy.specsDirectory;
  const policy: SpecOwnershipPolicy = {
    foreignOwnedSpecIds: [...basePolicy.foreignOwnedSpecIds],
    ...(specsDir !== undefined ? { specsDirectory: specsDir } : {}),
  };
  const evaluated = await engine.port.evaluateSpecs({
    policy,
    ...(params.pinnedReferenceContents !== undefined
      ? { pinnedReferenceContents: params.pinnedReferenceContents }
      : {}),
  });
  if (!evaluated.ok) {
    const disp: SpecLinterOutcomeDisposition =
      evaluated.disposition === "git-metadata-failure"
        ? "gitMetadataUnavailable"
        : "runtimeFailure";
    return makeFailureOutcome(
      1,
      disp,
      targetRoot,
      evaluated.disposition,
      evaluated.message,
      evaluated.diagnostics,
    );
  }
  const fmt = formatSpecGuardOutcome({
    kind: "report",
    targetRoot,
    report: evaluated,
  });
  const fallback = evaluated.passed
    ? `spec-guard: conformant (${evaluated.filesEvaluated.length} specs/*.md file(s) evaluated in ${targetRoot})`
    : `spec-guard: failed with ${evaluated.diagnostics.length} violation(s) in ${targetRoot}`;
  return {
    exitCode: evaluated.passed ? 0 : 1,
    disposition: evaluated.passed ? "conformant" : "specViolation",
    command: SPEC_LINTER_COMMAND_NAME,
    targetRoot,
    summary: fmt.ok ? fmt.summary : fallback,
    outputLines: fmt.ok ? fmt.lines : [fallback],
    filesEvaluated: evaluated.filesEvaluated,
    diagnostics: evaluated.passed ? [] : evaluated.diagnostics,
    ...(evaluated.passed
      ? {}
      : { refusalDetail: `spec-violations:${evaluated.diagnostics.length}` }),
  };
}

/**
 * Executes one `spec-guard` CLI invocation over untrusted `deps`, `params`,
 * and `payload` arguments, wiring `SpecHygieneEnginePort` with read-only
 * `FilesystemPort`, `GitMetadataPort`, and `DigestAndFragmentPort` and
 * emitting a closed timestamped span plus structured outcome event
 * (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`, `REQ-M3-SGE-03`, `REQ-M3-SGE-04`).
 *
 * @example
 * // Covers: REQ-M3-SGE-01, REQ-M3-SGE-02, REQ-M3-SGE-03, REQ-M3-SGE-04
 * const created = createSpecLinterCommandPort(deps);
 * if (created.ok) {
 *   const outcome = await created.port.run(
 *     { defaultTargetRoot: "/workspace/target" },
 *     { argv: ["--target", "/workspace/target"] },
 *   );
 * }
 */
export const runSpecLinterCommand: RunSpecLinterCommandFn = async (
  deps: unknown,
  params: unknown,
  payload: unknown,
): Promise<SpecLinterCommandOutcome> => {
  const { observer, targetRoot } = extractHints(deps, params, payload);
  const spanHandle = observer.startSpan({
    name: "specLinterCommand.run",
    level: "info",
    target: SPEC_LINTER_TELEMETRY_TARGET,
    fields: {
      command: SPEC_LINTER_COMMAND_NAME,
      targetRoot,
      port: SPEC_LINTER_PORT_NAME,
    },
  });
  try {
    const outcome = await executeSpecLinter(
      deps,
      params,
      payload,
      observer,
      targetRoot,
    );
    return emitOutcome(observer, spanHandle, outcome);
  } finally {
    observer.endSpan(spanHandle);
  }
};

/**
 * Validates and binds composition-root dependencies into an immutable
 * {@link SpecLinterCommandPort} (`REQ-M3-SGE-01`, `REQ-M3-SGE-04`,
 * `BRANCH-CMD-CREATE-INVALID-DEPS`, `BRANCH-CMD-CREATE-SUCCESS`).
 *
 * @example
 * // Covers: REQ-M3-SGE-01, REQ-M3-SGE-02, REQ-M3-SGE-03, REQ-M3-SGE-04
 * const created = createSpecLinterCommandPort(deps);
 * if (created.ok) {
 *   const outcome = await created.port.run(
 *     { defaultTargetRoot: "/workspace/target" },
 *     { argv: [] },
 *   );
 * }
 */
export const createSpecLinterCommandPort: CreateSpecLinterCommandPortFn = (
  deps: unknown,
): CreateSpecLinterCommandPortOutcome => {
  if (!isSpecLinterCommandPortDeps(deps)) {
    return {
      ok: false,
      disposition: "configurationRefusal",
      message:
        "createSpecLinterCommandPort requires valid SpecLinterCommandPortDeps.",
    };
  }
  const boundDeps: SpecLinterCommandPortDeps = {
    digestAndFragmentPort: deps.digestAndFragmentPort,
    createSpecHygieneEnginePort: deps.createSpecHygieneEnginePort,
    createNodeFilesystemAdapter: deps.createNodeFilesystemAdapter,
    createNodeGitMetadataAdapter: deps.createNodeGitMetadataAdapter,
    ...(deps.filesystemPort !== undefined
      ? { filesystemPort: deps.filesystemPort }
      : {}),
    ...(deps.gitMetadataPort !== undefined
      ? { gitMetadataPort: deps.gitMetadataPort }
      : {}),
    telemetryObserver:
      deps.telemetryObserver ?? NOOP_SPEC_LINTER_TELEMETRY_OBSERVER,
  };
  const port: SpecLinterCommandPort = Object.freeze({
    run: (params: SpecLinterCommandRunParams, payload: unknown) =>
      runSpecLinterCommand(boundDeps, params, payload),
  });
  return { ok: true, port };
};
