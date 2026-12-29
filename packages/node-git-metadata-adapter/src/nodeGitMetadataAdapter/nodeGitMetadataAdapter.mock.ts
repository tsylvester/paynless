import {
  buildNodeGitSettings,
  buildNodeGitSettingsConfigurationError,
} from "../nodeGitSettings/nodeGitSettings.mock.ts";
import type {
  CreateNodeGitMetadataAdapterFailure,
  CreateNodeGitMetadataAdapterOptions,
  CreateNodeGitMetadataAdapterSuccess,
  NodeGitMetadataAdapterPort,
  NodeGitMetadataMemberErrorParams,
  NodeGitMetadataTelemetryObserver,
  NodeGitTelemetryEventInput,
  NodeGitTelemetrySpanHandle,
  NodeGitTelemetrySpanStartInput,
} from "./nodeGitMetadataAdapter.interface.ts";

/** Builds a valid `NodeGitTelemetrySpanStartInput` fixture. */
export function buildNodeGitTelemetrySpanStartInput(
  overrides?: Partial<NodeGitTelemetrySpanStartInput>,
): NodeGitTelemetrySpanStartInput {
  const base: NodeGitTelemetrySpanStartInput = {
    name: "nodeGitMetadataAdapter.checkWorktreeCleanliness",
    level: "info",
    target: "node-git-metadata-adapter",
    fields: {
      operation: "checkWorktreeCleanliness",
      port: "NodeGitMetadataAdapterPort",
      targetRoot: "/workspace/target",
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `NodeGitTelemetryEventInput` fixture. */
export function buildNodeGitTelemetryEventInput(
  overrides?: Partial<NodeGitTelemetryEventInput>,
): NodeGitTelemetryEventInput {
  const base: NodeGitTelemetryEventInput = {
    name: "nodeGitMetadataAdapter.checkWorktreeCleanliness.ok",
    level: "info",
    target: "node-git-metadata-adapter",
    fields: {
      operation: "checkWorktreeCleanliness",
      port: "NodeGitMetadataAdapterPort",
      outcome: "ok",
    },
    parentSpanId: "span-1",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid structural `NodeGitMetadataTelemetryObserver` fixture. */
export function buildNodeGitMetadataTelemetryObserver(
  overrides?: Partial<NodeGitMetadataTelemetryObserver>,
): NodeGitMetadataTelemetryObserver {
  const base: NodeGitMetadataTelemetryObserver = {
    startSpan: (): NodeGitTelemetrySpanHandle => ({
      recorded: true,
      spanId: "span-1",
    }),
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `NodeGitMetadataMemberErrorParams` fixture. */
export function buildNodeGitMetadataMemberErrorParams(
  overrides?: Partial<NodeGitMetadataMemberErrorParams>,
): NodeGitMetadataMemberErrorParams {
  const base: NodeGitMetadataMemberErrorParams = {
    operation: "checkWorktreeCleanliness",
    disposition: "git-unavailable",
    message: "git executable is unavailable.",
    errnoCode: "ENOENT",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `CreateNodeGitMetadataAdapterOptions` fixture. */
export function buildCreateNodeGitMetadataAdapterOptions(
  overrides?: Partial<CreateNodeGitMetadataAdapterOptions>,
): CreateNodeGitMetadataAdapterOptions {
  const base: CreateNodeGitMetadataAdapterOptions = {
    telemetryObserver: buildNodeGitMetadataTelemetryObserver(),
    evaluationContext: "consumer-repo",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid stub `NodeGitMetadataAdapterPort` fixture. */
export function buildNodeGitMetadataAdapterPort(
  overrides?: Partial<NodeGitMetadataAdapterPort>,
): NodeGitMetadataAdapterPort {
  const settings = buildNodeGitSettings();
  const base: NodeGitMetadataAdapterPort = {
    settings,
    targetRoot: settings.targetRoot,
    timeoutMs: settings.timeoutMs,
    maxOutputBytes: settings.maxOutputBytes,
    checkWorktreeCleanliness: async () => ({
      ok: true,
      clean: true,
      dirtyPaths: [],
    }),
    getHeadCommitAndTags: async () => ({
      ok: true,
      commitSha: "0123456789abcdef0123456789abcdef01234567",
      exactTags: [],
    }),
    listSpecTags: async () => ({
      ok: true,
      tags: [],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `CreateNodeGitMetadataAdapterSuccess` fixture. */
export function buildCreateNodeGitMetadataAdapterSuccess(
  overrides?: Partial<CreateNodeGitMetadataAdapterSuccess>,
): CreateNodeGitMetadataAdapterSuccess {
  const base: CreateNodeGitMetadataAdapterSuccess = {
    ok: true,
    value: buildNodeGitMetadataAdapterPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `CreateNodeGitMetadataAdapterFailure` fixture. */
export function buildCreateNodeGitMetadataAdapterFailure(
  overrides?: Partial<CreateNodeGitMetadataAdapterFailure>,
): CreateNodeGitMetadataAdapterFailure {
  const base: CreateNodeGitMetadataAdapterFailure = {
    ok: false,
    error: buildNodeGitSettingsConfigurationError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
