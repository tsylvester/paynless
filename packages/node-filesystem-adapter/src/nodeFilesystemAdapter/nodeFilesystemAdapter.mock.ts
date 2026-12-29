import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildNodeFsSettings,
  buildNodeFsSettingsConfigurationError,
} from "../nodeFsSettings/nodeFsSettings.mock.ts";
import type {
  CreateNodeFilesystemAdapterFailure,
  CreateNodeFilesystemAdapterFn,
  CreateNodeFilesystemAdapterOptions,
  CreateNodeFilesystemAdapterSuccess,
  NodeFilesystemAdapterPort,
  NodeFilesystemMemberErrorParams,
  NodeFilesystemTelemetryObserver,
  NodeFsTelemetryActiveSpanHandle,
  NodeFsTelemetryEndSpanFn,
  NodeFsTelemetryEventInput,
  NodeFsTelemetryInertSpanHandle,
  NodeFsTelemetryRecordEventFn,
  NodeFsTelemetrySpanStartInput,
  NodeFsTelemetryStartSpanFn,
} from "./nodeFilesystemAdapter.interface.ts";

/** Override shape for `buildNodeFsTelemetrySpanStartInput`. */
export type NodeFsTelemetrySpanStartInputOverrides =
  Partial<NodeFsTelemetrySpanStartInput>;

/** Corruption shape for `invalidateNodeFsTelemetrySpanStartInput`. */
export type NodeFsTelemetrySpanStartInputCorruptions = {
  [K in keyof NodeFsTelemetrySpanStartInput]?: unknown;
};

/** Builds a valid `NodeFsTelemetrySpanStartInput` fixture. */
export function buildNodeFsTelemetrySpanStartInput(
  overrides?: NodeFsTelemetrySpanStartInputOverrides,
): NodeFsTelemetrySpanStartInput {
  const base: NodeFsTelemetrySpanStartInput = {
    name: "nodeFilesystemAdapter.readText",
    level: "info",
    target: "node-filesystem-adapter",
    fields: {
      operation: "readText",
      port: "NodeFilesystemAdapterPort",
      targetRoot: "/workspace/target",
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsTelemetrySpanStartInput` typed as `unknown`. */
export function invalidateNodeFsTelemetrySpanStartInput(
  corruptions: NodeFsTelemetrySpanStartInputCorruptions,
): unknown {
  return { ...buildNodeFsTelemetrySpanStartInput(), ...corruptions };
}

/** Override shape for `buildNodeFsTelemetryInertSpanHandle`. */
export type NodeFsTelemetryInertSpanHandleOverrides =
  Partial<NodeFsTelemetryInertSpanHandle>;

/** Corruption shape for `invalidateNodeFsTelemetryInertSpanHandle`. */
export type NodeFsTelemetryInertSpanHandleCorruptions = {
  [K in keyof NodeFsTelemetryInertSpanHandle]?: unknown;
};

/** Builds a valid `NodeFsTelemetryInertSpanHandle` fixture. */
export function buildNodeFsTelemetryInertSpanHandle(
  overrides?: NodeFsTelemetryInertSpanHandleOverrides,
): NodeFsTelemetryInertSpanHandle {
  const base: NodeFsTelemetryInertSpanHandle = {
    recorded: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsTelemetryInertSpanHandle` typed as `unknown`. */
export function invalidateNodeFsTelemetryInertSpanHandle(
  corruptions: NodeFsTelemetryInertSpanHandleCorruptions,
): unknown {
  return { ...buildNodeFsTelemetryInertSpanHandle(), ...corruptions };
}

/** Override shape for `buildNodeFsTelemetryActiveSpanHandle`. */
export type NodeFsTelemetryActiveSpanHandleOverrides =
  Partial<NodeFsTelemetryActiveSpanHandle>;

/** Corruption shape for `invalidateNodeFsTelemetryActiveSpanHandle`. */
export type NodeFsTelemetryActiveSpanHandleCorruptions = {
  [K in keyof NodeFsTelemetryActiveSpanHandle]?: unknown;
};

/** Builds a valid `NodeFsTelemetryActiveSpanHandle` fixture. */
export function buildNodeFsTelemetryActiveSpanHandle(
  overrides?: NodeFsTelemetryActiveSpanHandleOverrides,
): NodeFsTelemetryActiveSpanHandle {
  const base: NodeFsTelemetryActiveSpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsTelemetryActiveSpanHandle` typed as `unknown`. */
export function invalidateNodeFsTelemetryActiveSpanHandle(
  corruptions: NodeFsTelemetryActiveSpanHandleCorruptions,
): unknown {
  return { ...buildNodeFsTelemetryActiveSpanHandle(), ...corruptions };
}

/** Override shape for `buildNodeFsTelemetryEventInput`. */
export type NodeFsTelemetryEventInputOverrides =
  Partial<NodeFsTelemetryEventInput>;

/** Corruption shape for `invalidateNodeFsTelemetryEventInput`. */
export type NodeFsTelemetryEventInputCorruptions = {
  [K in keyof NodeFsTelemetryEventInput]?: unknown;
};

/** Builds a valid `NodeFsTelemetryEventInput` fixture. */
export function buildNodeFsTelemetryEventInput(
  overrides?: NodeFsTelemetryEventInputOverrides,
): NodeFsTelemetryEventInput {
  const base: NodeFsTelemetryEventInput = {
    name: "nodeFilesystemAdapter.readText.ok",
    level: "info",
    target: "node-filesystem-adapter",
    fields: {
      operation: "readText",
      port: "NodeFilesystemAdapterPort",
      outcome: "ok",
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsTelemetryEventInput` typed as `unknown`. */
export function invalidateNodeFsTelemetryEventInput(
  corruptions: NodeFsTelemetryEventInputCorruptions,
): unknown {
  return { ...buildNodeFsTelemetryEventInput(), ...corruptions };
}

/** Production-typed mock implementation of `NodeFsTelemetryStartSpanFn`. */
export const mockNodeFsTelemetryStartSpan: NodeFsTelemetryStartSpanFn = () =>
  buildNodeFsTelemetryInertSpanHandle();

/** Production-typed mock implementation of `NodeFsTelemetryEndSpanFn`. */
export const mockNodeFsTelemetryEndSpan: NodeFsTelemetryEndSpanFn = () =>
  undefined;

/** Production-typed mock implementation of `NodeFsTelemetryRecordEventFn`. */
export const mockNodeFsTelemetryRecordEvent: NodeFsTelemetryRecordEventFn =
  () => undefined;

/** Override shape for `buildNodeFilesystemTelemetryObserver`. */
export type NodeFilesystemTelemetryObserverOverrides =
  Partial<NodeFilesystemTelemetryObserver>;

/** Corruption shape for `invalidateNodeFilesystemTelemetryObserver`. */
export type NodeFilesystemTelemetryObserverCorruptions = {
  [K in keyof NodeFilesystemTelemetryObserver]?: unknown;
};

/** Builds a valid `NodeFilesystemTelemetryObserver` fixture. */
export function buildNodeFilesystemTelemetryObserver(
  overrides?: NodeFilesystemTelemetryObserverOverrides,
): NodeFilesystemTelemetryObserver {
  const base: NodeFilesystemTelemetryObserver = {
    startSpan: mockNodeFsTelemetryStartSpan,
    endSpan: mockNodeFsTelemetryEndSpan,
    recordEvent: mockNodeFsTelemetryRecordEvent,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFilesystemTelemetryObserver` typed as `unknown`. */
export function invalidateNodeFilesystemTelemetryObserver(
  corruptions: NodeFilesystemTelemetryObserverCorruptions,
): unknown {
  return { ...buildNodeFilesystemTelemetryObserver(), ...corruptions };
}

/** Override shape for `buildNodeFilesystemMemberErrorParams`. */
export type NodeFilesystemMemberErrorParamsOverrides =
  Partial<NodeFilesystemMemberErrorParams>;

/** Corruption shape for `invalidateNodeFilesystemMemberErrorParams`. */
export type NodeFilesystemMemberErrorParamsCorruptions = {
  [K in keyof NodeFilesystemMemberErrorParams]?: unknown;
};

/** Builds a valid `NodeFilesystemMemberErrorParams` fixture. */
export function buildNodeFilesystemMemberErrorParams(
  overrides?: NodeFilesystemMemberErrorParamsOverrides,
): NodeFilesystemMemberErrorParams {
  const base: NodeFilesystemMemberErrorParams = {
    operation: "readText",
    disposition: "not-found",
    relativePath: "docs/missing.md",
    message: "file not found beneath targetRoot",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFilesystemMemberErrorParams` typed as `unknown`. */
export function invalidateNodeFilesystemMemberErrorParams(
  corruptions: NodeFilesystemMemberErrorParamsCorruptions,
): unknown {
  return { ...buildNodeFilesystemMemberErrorParams(), ...corruptions };
}

/** Override shape for `buildCreateNodeFilesystemAdapterOptions`. */
export type CreateNodeFilesystemAdapterOptionsOverrides =
  Partial<CreateNodeFilesystemAdapterOptions>;

/** Corruption shape for `invalidateCreateNodeFilesystemAdapterOptions`. */
export type CreateNodeFilesystemAdapterOptionsCorruptions = {
  [K in keyof CreateNodeFilesystemAdapterOptions]?: unknown;
};

/** Builds a valid `CreateNodeFilesystemAdapterOptions` fixture. */
export function buildCreateNodeFilesystemAdapterOptions(
  overrides?: CreateNodeFilesystemAdapterOptionsOverrides,
): CreateNodeFilesystemAdapterOptions {
  const base: CreateNodeFilesystemAdapterOptions = {
    telemetryObserver: buildNodeFilesystemTelemetryObserver(),
    evaluationContext: "consumer-repo",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `CreateNodeFilesystemAdapterOptions` typed as `unknown`. */
export function invalidateCreateNodeFilesystemAdapterOptions(
  corruptions: CreateNodeFilesystemAdapterOptionsCorruptions,
): unknown {
  return { ...buildCreateNodeFilesystemAdapterOptions(), ...corruptions };
}

/** Override shape for `buildNodeFilesystemAdapterPort`. */
export type NodeFilesystemAdapterPortOverrides =
  Partial<NodeFilesystemAdapterPort>;

/** Corruption shape for `invalidateNodeFilesystemAdapterPort`. */
export type NodeFilesystemAdapterPortCorruptions = {
  [K in keyof NodeFilesystemAdapterPort]?: unknown;
};

/** Builds a valid `NodeFilesystemAdapterPort` fixture. */
export function buildNodeFilesystemAdapterPort(
  overrides?: NodeFilesystemAdapterPortOverrides,
): NodeFilesystemAdapterPort {
  const settings = buildNodeFsSettings();
  const basePort = buildFilesystemPort({
    targetRoot: settings.targetRoot,
    maxFileBytes: settings.maxFileBytes,
  });
  const base: NodeFilesystemAdapterPort = {
    ...basePort,
    settings,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFilesystemAdapterPort` typed as `unknown`. */
export function invalidateNodeFilesystemAdapterPort(
  corruptions: NodeFilesystemAdapterPortCorruptions,
): unknown {
  return { ...buildNodeFilesystemAdapterPort(), ...corruptions };
}

/** Override shape for `buildCreateNodeFilesystemAdapterSuccess`. */
export type CreateNodeFilesystemAdapterSuccessOverrides =
  Partial<CreateNodeFilesystemAdapterSuccess>;

/** Corruption shape for `invalidateCreateNodeFilesystemAdapterSuccess`. */
export type CreateNodeFilesystemAdapterSuccessCorruptions = {
  [K in keyof CreateNodeFilesystemAdapterSuccess]?: unknown;
};

/** Builds a valid `CreateNodeFilesystemAdapterSuccess` fixture. */
export function buildCreateNodeFilesystemAdapterSuccess(
  overrides?: CreateNodeFilesystemAdapterSuccessOverrides,
): CreateNodeFilesystemAdapterSuccess {
  const base: CreateNodeFilesystemAdapterSuccess = {
    ok: true,
    value: buildNodeFilesystemAdapterPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `CreateNodeFilesystemAdapterSuccess` typed as `unknown`. */
export function invalidateCreateNodeFilesystemAdapterSuccess(
  corruptions: CreateNodeFilesystemAdapterSuccessCorruptions,
): unknown {
  return { ...buildCreateNodeFilesystemAdapterSuccess(), ...corruptions };
}

/** Override shape for `buildCreateNodeFilesystemAdapterFailure`. */
export type CreateNodeFilesystemAdapterFailureOverrides =
  Partial<CreateNodeFilesystemAdapterFailure>;

/** Corruption shape for `invalidateCreateNodeFilesystemAdapterFailure`. */
export type CreateNodeFilesystemAdapterFailureCorruptions = {
  [K in keyof CreateNodeFilesystemAdapterFailure]?: unknown;
};

/** Builds a valid `CreateNodeFilesystemAdapterFailure` fixture. */
export function buildCreateNodeFilesystemAdapterFailure(
  overrides?: CreateNodeFilesystemAdapterFailureOverrides,
): CreateNodeFilesystemAdapterFailure {
  const base: CreateNodeFilesystemAdapterFailure = {
    ok: false,
    error: buildNodeFsSettingsConfigurationError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `CreateNodeFilesystemAdapterFailure` typed as `unknown`. */
export function invalidateCreateNodeFilesystemAdapterFailure(
  corruptions: CreateNodeFilesystemAdapterFailureCorruptions,
): unknown {
  return { ...buildCreateNodeFilesystemAdapterFailure(), ...corruptions };
}

/** Production-typed mock implementation of `CreateNodeFilesystemAdapterFn`. */
export const mockCreateNodeFilesystemAdapter: CreateNodeFilesystemAdapterFn =
  () => buildCreateNodeFilesystemAdapterSuccess();
