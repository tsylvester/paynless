import type {
  ActiveTelemetrySpanHandle,
  AdapterTelemetryObserver,
  InertTelemetrySpanHandle,
  InMemoryTelemetryCaptureOptions,
  TelemetryCaptureArmOptions,
  TelemetryCaptureErrorParams,
  TelemetryCaptureGuard,
  TelemetryCaptureSnapshot,
  TelemetryClock,
  TelemetryEventInput,
  TelemetryEventRecord,
  TelemetryFields,
  TelemetrySpanRecord,
  TelemetrySpanStartInput,
} from "./telemetryCapture.interface.ts";

/**
 * Builds a deterministic stepping millisecond clock for unit tests.
 */
export function buildSteppingTelemetryClock(
  startMs = 1_000,
  stepMs = 10,
): TelemetryClock {
  let current = startMs;
  return (): number => {
    const value = current;
    current += stepMs;
    return value;
  };
}

export type TelemetryFieldsOverrides = Record<
  string,
  TelemetryFields[string]
>;

export function buildTelemetryFields(
  overrides?: TelemetryFieldsOverrides,
): TelemetryFields {
  const base: TelemetryFields = {
    operation: "readFile",
    port: "FilesystemPort",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryFieldsCorruptions = Record<string, unknown>;

export function invalidateTelemetryFields(
  corruptions: TelemetryFieldsCorruptions,
): unknown {
  return { ...buildTelemetryFields(), ...corruptions };
}

export type TelemetryCaptureErrorParamsOverrides =
  Partial<TelemetryCaptureErrorParams>;

export function buildTelemetryCaptureErrorParams(
  overrides?: TelemetryCaptureErrorParamsOverrides,
): TelemetryCaptureErrorParams {
  const base: TelemetryCaptureErrorParams = {
    code: "invalidArmOptions",
    message: "maxRecords must be a positive safe integer",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryCaptureErrorParamsCorruptions = {
  [K in keyof TelemetryCaptureErrorParams]?: unknown;
};

export function invalidateTelemetryCaptureErrorParams(
  corruptions: TelemetryCaptureErrorParamsCorruptions,
): unknown {
  return { ...buildTelemetryCaptureErrorParams(), ...corruptions };
}

export type TelemetryCaptureArmOptionsOverrides =
  Partial<TelemetryCaptureArmOptions>;

export function buildTelemetryCaptureArmOptions(
  overrides?: TelemetryCaptureArmOptionsOverrides,
): TelemetryCaptureArmOptions {
  const base: TelemetryCaptureArmOptions = {
    maxRecords: 16,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryCaptureArmOptionsCorruptions = {
  [K in keyof TelemetryCaptureArmOptions]?: unknown;
};

export function invalidateTelemetryCaptureArmOptions(
  corruptions: TelemetryCaptureArmOptionsCorruptions,
): unknown {
  return { ...buildTelemetryCaptureArmOptions(), ...corruptions };
}

export type TelemetrySpanStartInputOverrides =
  Partial<TelemetrySpanStartInput>;

export function buildTelemetrySpanStartInput(
  overrides?: TelemetrySpanStartInputOverrides,
): TelemetrySpanStartInput {
  const base: TelemetrySpanStartInput = {
    name: "fs.readFile",
    level: "info",
    target: "node-filesystem-adapter",
    fields: buildTelemetryFields(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetrySpanStartInputCorruptions = {
  [K in keyof TelemetrySpanStartInput]?: unknown;
};

export function invalidateTelemetrySpanStartInput(
  corruptions: TelemetrySpanStartInputCorruptions,
): unknown {
  return { ...buildTelemetrySpanStartInput(), ...corruptions };
}

export type InertTelemetrySpanHandleOverrides =
  Partial<InertTelemetrySpanHandle>;

export function buildInertTelemetrySpanHandle(
  overrides?: InertTelemetrySpanHandleOverrides,
): InertTelemetrySpanHandle {
  const base: InertTelemetrySpanHandle = {
    recorded: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type InertTelemetrySpanHandleCorruptions = {
  [K in keyof InertTelemetrySpanHandle]?: unknown;
};

export function invalidateInertTelemetrySpanHandle(
  corruptions: InertTelemetrySpanHandleCorruptions,
): unknown {
  return { ...buildInertTelemetrySpanHandle(), ...corruptions };
}

export type ActiveTelemetrySpanHandleOverrides =
  Partial<ActiveTelemetrySpanHandle>;

export function buildActiveTelemetrySpanHandle(
  overrides?: ActiveTelemetrySpanHandleOverrides,
): ActiveTelemetrySpanHandle {
  const base: ActiveTelemetrySpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ActiveTelemetrySpanHandleCorruptions = {
  [K in keyof ActiveTelemetrySpanHandle]?: unknown;
};

export function invalidateActiveTelemetrySpanHandle(
  corruptions: ActiveTelemetrySpanHandleCorruptions,
): unknown {
  return { ...buildActiveTelemetrySpanHandle(), ...corruptions };
}

export type TelemetrySpanRecordOverrides = Partial<TelemetrySpanRecord>;

export function buildTelemetrySpanRecord(
  overrides?: TelemetrySpanRecordOverrides,
): TelemetrySpanRecord {
  const base: TelemetrySpanRecord = {
    spanId: "span-1",
    name: "fs.readFile",
    level: "info",
    target: "node-filesystem-adapter",
    fields: buildTelemetryFields(),
    startedAtMs: 1_000,
    enterCount: 1,
    exitCount: 0,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetrySpanRecordCorruptions = {
  [K in keyof TelemetrySpanRecord]?: unknown;
};

export function invalidateTelemetrySpanRecord(
  corruptions: TelemetrySpanRecordCorruptions,
): unknown {
  return { ...buildTelemetrySpanRecord(), ...corruptions };
}

export type TelemetryEventInputOverrides = Partial<TelemetryEventInput>;

export function buildTelemetryEventInput(
  overrides?: TelemetryEventInputOverrides,
): TelemetryEventInput {
  const base: TelemetryEventInput = {
    name: "fs.readFile.ok",
    level: "info",
    target: "node-filesystem-adapter",
    fields: buildTelemetryFields({ disposition: "ok" }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryEventInputCorruptions = {
  [K in keyof TelemetryEventInput]?: unknown;
};

export function invalidateTelemetryEventInput(
  corruptions: TelemetryEventInputCorruptions,
): unknown {
  return { ...buildTelemetryEventInput(), ...corruptions };
}

export type TelemetryEventRecordOverrides = Partial<TelemetryEventRecord>;

export function buildTelemetryEventRecord(
  overrides?: TelemetryEventRecordOverrides,
): TelemetryEventRecord {
  const base: TelemetryEventRecord = {
    name: "fs.readFile.ok",
    level: "info",
    target: "node-filesystem-adapter",
    fields: buildTelemetryFields({ disposition: "ok" }),
    timestampMs: 1_010,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryEventRecordCorruptions = {
  [K in keyof TelemetryEventRecord]?: unknown;
};

export function invalidateTelemetryEventRecord(
  corruptions: TelemetryEventRecordCorruptions,
): unknown {
  return { ...buildTelemetryEventRecord(), ...corruptions };
}

export type TelemetryCaptureSnapshotOverrides =
  Partial<TelemetryCaptureSnapshot>;

export function buildTelemetryCaptureSnapshot(
  overrides?: TelemetryCaptureSnapshotOverrides,
): TelemetryCaptureSnapshot {
  const base: TelemetryCaptureSnapshot = {
    armed: true,
    spans: [buildTelemetrySpanRecord()],
    events: [buildTelemetryEventRecord()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryCaptureSnapshotCorruptions = {
  [K in keyof TelemetryCaptureSnapshot]?: unknown;
};

export function invalidateTelemetryCaptureSnapshot(
  corruptions: TelemetryCaptureSnapshotCorruptions,
): unknown {
  return { ...buildTelemetryCaptureSnapshot(), ...corruptions };
}

export type AdapterTelemetryObserverOverrides =
  Partial<AdapterTelemetryObserver>;

export function buildAdapterTelemetryObserver(
  overrides?: AdapterTelemetryObserverOverrides,
): AdapterTelemetryObserver {
  const base: AdapterTelemetryObserver = {
    startSpan: () => buildInertTelemetrySpanHandle(),
    endSpan: () => {},
    recordEvent: () => {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type AdapterTelemetryObserverCorruptions = {
  [K in keyof AdapterTelemetryObserver]?: unknown;
};

export function invalidateAdapterTelemetryObserver(
  corruptions: AdapterTelemetryObserverCorruptions,
): unknown {
  return { ...buildAdapterTelemetryObserver(), ...corruptions };
}

export type TelemetryCaptureGuardOverrides = Partial<TelemetryCaptureGuard>;

export function buildTelemetryCaptureGuard(
  overrides?: TelemetryCaptureGuardOverrides,
): TelemetryCaptureGuard {
  const dispose = (): void => {};
  const base: TelemetryCaptureGuard = {
    dispose,
    [Symbol.dispose]: dispose,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type TelemetryCaptureGuardCorruptions = {
  [K in keyof TelemetryCaptureGuard]?: unknown;
};

export function invalidateTelemetryCaptureGuard(
  corruptions: TelemetryCaptureGuardCorruptions,
): unknown {
  return { ...buildTelemetryCaptureGuard(), ...corruptions };
}

export type InMemoryTelemetryCaptureOptionsOverrides =
  Partial<InMemoryTelemetryCaptureOptions>;

export function buildInMemoryTelemetryCaptureOptions(
  overrides?: InMemoryTelemetryCaptureOptionsOverrides,
): InMemoryTelemetryCaptureOptions {
  const base: InMemoryTelemetryCaptureOptions = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type InMemoryTelemetryCaptureOptionsCorruptions = {
  [K in keyof InMemoryTelemetryCaptureOptions]?: unknown;
};

export function invalidateInMemoryTelemetryCaptureOptions(
  corruptions: InMemoryTelemetryCaptureOptionsCorruptions,
): unknown {
  return { ...buildInMemoryTelemetryCaptureOptions(), ...corruptions };
}
