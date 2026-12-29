import { mockCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildCreateNodeGitMetadataAdapterSuccess } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { createMockSpecHygieneEnginePort } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port/test-support";
import type {
  CreateSpecLinterCommandPortFailure,
  CreateSpecLinterCommandPortFn,
  CreateSpecLinterCommandPortSuccess,
  RunSpecLinterCommandFn,
  SpecLinterCommandOutcome,
  SpecLinterCommandPort,
  SpecLinterCommandPortDeps,
  SpecLinterCommandRunFn,
  SpecLinterCommandRunParams,
  SpecLinterCommandRunPayload,
  SpecLinterTelemetryObserver,
  SpecLinterTelemetrySpanHandle,
} from "./specLinterCommandPort.interface.ts";

/** Builds a valid structural {@link SpecLinterTelemetryObserver} fixture. */
export function buildSpecLinterTelemetryObserver(
  overrides?: Partial<SpecLinterTelemetryObserver>,
): SpecLinterTelemetryObserver {
  const base: SpecLinterTelemetryObserver = {
    startSpan: (): SpecLinterTelemetrySpanHandle => ({
      recorded: true,
      spanId: "span-1",
    }),
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Override type for {@link buildSpecLinterCommandPortDeps}. */
export type SpecLinterCommandPortDepsOverrides =
  Partial<SpecLinterCommandPortDeps>;

/** Corruption type for {@link invalidateSpecLinterCommandPortDeps}. */
export type SpecLinterCommandPortDepsCorruptions = {
  [K in keyof SpecLinterCommandPortDeps]?: unknown;
};

/** Builds a valid {@link SpecLinterCommandPortDeps} fixture. */
export function buildSpecLinterCommandPortDeps(
  overrides?: SpecLinterCommandPortDepsOverrides,
): SpecLinterCommandPortDeps {
  const base: SpecLinterCommandPortDeps = {
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createSpecHygieneEnginePort: () => ({
      ok: true,
      port: createMockSpecHygieneEnginePort(),
    }),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    createNodeGitMetadataAdapter: () =>
      buildCreateNodeGitMetadataAdapterSuccess(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link SpecLinterCommandPortDeps} value typed `unknown`. */
export function invalidateSpecLinterCommandPortDeps(
  corruptions: SpecLinterCommandPortDepsCorruptions,
): unknown {
  return { ...buildSpecLinterCommandPortDeps(), ...corruptions };
}

/** Override type for {@link buildSpecLinterCommandRunParams}. */
export type SpecLinterCommandRunParamsOverrides =
  Partial<SpecLinterCommandRunParams>;

/** Corruption type for {@link invalidateSpecLinterCommandRunParams}. */
export type SpecLinterCommandRunParamsCorruptions = {
  [K in keyof SpecLinterCommandRunParams]?: unknown;
};

/** Builds a valid {@link SpecLinterCommandRunParams} fixture. */
export function buildSpecLinterCommandRunParams(
  overrides?: SpecLinterCommandRunParamsOverrides,
): SpecLinterCommandRunParams {
  const base: SpecLinterCommandRunParams = {
    defaultTargetRoot: "/workspace/target",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link SpecLinterCommandRunParams} value typed `unknown`. */
export function invalidateSpecLinterCommandRunParams(
  corruptions: SpecLinterCommandRunParamsCorruptions,
): unknown {
  return { ...buildSpecLinterCommandRunParams(), ...corruptions };
}

/** Override type for {@link buildSpecLinterCommandRunPayload}. */
export type SpecLinterCommandRunPayloadOverrides =
  Partial<SpecLinterCommandRunPayload>;

/** Corruption type for {@link invalidateSpecLinterCommandRunPayload}. */
export type SpecLinterCommandRunPayloadCorruptions = {
  [K in keyof SpecLinterCommandRunPayload]?: unknown;
};

/** Builds a valid {@link SpecLinterCommandRunPayload} fixture. */
export function buildSpecLinterCommandRunPayload(
  overrides?: SpecLinterCommandRunPayloadOverrides,
): SpecLinterCommandRunPayload {
  const base: SpecLinterCommandRunPayload = {
    argv: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link SpecLinterCommandRunPayload} value typed `unknown`. */
export function invalidateSpecLinterCommandRunPayload(
  corruptions: SpecLinterCommandRunPayloadCorruptions,
): unknown {
  return { ...buildSpecLinterCommandRunPayload(), ...corruptions };
}

/** Override type for {@link buildSpecLinterCommandOutcome}. */
export type SpecLinterCommandOutcomeOverrides =
  Partial<SpecLinterCommandOutcome>;

/** Corruption type for {@link invalidateSpecLinterCommandOutcome}. */
export type SpecLinterCommandOutcomeCorruptions = {
  [K in keyof SpecLinterCommandOutcome]?: unknown;
};

/** Builds a valid {@link SpecLinterCommandOutcome} fixture. */
export function buildSpecLinterCommandOutcome(
  overrides?: SpecLinterCommandOutcomeOverrides,
): SpecLinterCommandOutcome {
  const summary =
    "spec-guard: conformant (1 specs/*.md file(s) evaluated in /workspace/target)";
  const base: SpecLinterCommandOutcome = {
    exitCode: 0,
    disposition: "conformant",
    command: "spec-guard",
    targetRoot: "/workspace/target",
    summary,
    outputLines: [summary],
    filesEvaluated: ["specs/example-spec.md"],
    diagnostics: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link SpecLinterCommandOutcome} value typed `unknown`. */
export function invalidateSpecLinterCommandOutcome(
  corruptions: SpecLinterCommandOutcomeCorruptions,
): unknown {
  return { ...buildSpecLinterCommandOutcome(), ...corruptions };
}

/** Deterministic mock for {@link SpecLinterCommandRunFn}. */
export const mockSpecLinterCommandRun: SpecLinterCommandRunFn = async () =>
  buildSpecLinterCommandOutcome();

/** Override type for {@link buildSpecLinterCommandPort}. */
export type SpecLinterCommandPortOverrides = Partial<SpecLinterCommandPort>;

/** Corruption type for {@link invalidateSpecLinterCommandPort}. */
export type SpecLinterCommandPortCorruptions = {
  [K in keyof SpecLinterCommandPort]?: unknown;
};

/** Builds a valid {@link SpecLinterCommandPort} fixture. */
export function buildSpecLinterCommandPort(
  overrides?: SpecLinterCommandPortOverrides,
): SpecLinterCommandPort {
  const base: SpecLinterCommandPort = {
    run: mockSpecLinterCommandRun,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link SpecLinterCommandPort} value typed `unknown`. */
export function invalidateSpecLinterCommandPort(
  corruptions: SpecLinterCommandPortCorruptions,
): unknown {
  return { ...buildSpecLinterCommandPort(), ...corruptions };
}

/** Builds a valid {@link CreateSpecLinterCommandPortSuccess} fixture. */
export function buildCreateSpecLinterCommandPortSuccess(
  overrides?: Partial<CreateSpecLinterCommandPortSuccess>,
): CreateSpecLinterCommandPortSuccess {
  const base: CreateSpecLinterCommandPortSuccess = {
    ok: true,
    port: buildSpecLinterCommandPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid {@link CreateSpecLinterCommandPortFailure} fixture. */
export function buildCreateSpecLinterCommandPortFailure(
  overrides?: Partial<CreateSpecLinterCommandPortFailure>,
): CreateSpecLinterCommandPortFailure {
  const base: CreateSpecLinterCommandPortFailure = {
    ok: false,
    disposition: "configurationRefusal",
    message: "Invalid SpecLinterCommandPortDeps supplied.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Deterministic mock for {@link CreateSpecLinterCommandPortFn}. */
export const mockCreateSpecLinterCommandPort: CreateSpecLinterCommandPortFn = (
  deps,
) => {
  void deps;
  return buildCreateSpecLinterCommandPortSuccess();
};

/** Deterministic mock for {@link RunSpecLinterCommandFn}. */
export const mockRunSpecLinterCommand: RunSpecLinterCommandFn = async (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildSpecLinterCommandOutcome();
};
