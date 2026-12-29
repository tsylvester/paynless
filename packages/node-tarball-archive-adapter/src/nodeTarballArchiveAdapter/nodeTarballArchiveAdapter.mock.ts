import { gzipSync } from "node:zlib";
import type {
  CreateNodeTarballArchiveAdapterOptions,
  NodeTarballArchiveMemberErrorParams,
  NodeTarballTelemetryEventInput,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetrySpanStartInput,
} from "./nodeTarballArchiveAdapter.interface.ts";
import { NOOP_TARBALL_TELEMETRY_OBSERVER } from "./nodeTarballArchiveAdapterHelpers.ts";
import { buildUstarHeaderBlock } from "./nodeTarballCodecHelpers.ts";

/** Builds a valid `NodeTarballTelemetrySpanStartInput` fixture. */
export function buildNodeTarballTelemetrySpanStartInput(
  overrides?: Partial<NodeTarballTelemetrySpanStartInput>,
): NodeTarballTelemetrySpanStartInput {
  const base: NodeTarballTelemetrySpanStartInput = {
    name: "nodeTarballArchiveAdapter.listTarballEntries",
    level: "info",
    target: "node-tarball-archive-adapter",
    fields: {
      operation: "listTarballEntries",
      port: "NodeTarballArchiveAdapterPort",
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `NodeTarballTelemetryEventInput` fixture. */
export function buildNodeTarballTelemetryEventInput(
  overrides?: Partial<NodeTarballTelemetryEventInput>,
): NodeTarballTelemetryEventInput {
  return buildNodeTarballTelemetrySpanStartInput(overrides);
}

/** Builds a valid `NodeTarballArchiveMemberErrorParams` fixture. */
export function buildNodeTarballArchiveMemberErrorParams(
  overrides?: Partial<NodeTarballArchiveMemberErrorParams>,
): NodeTarballArchiveMemberErrorParams {
  const base: NodeTarballArchiveMemberErrorParams = {
    operation: "listTarballEntries",
    disposition: "archive-size-exceeded",
    message: "Archive exceeds maxArchiveBytes.",
    governingSetting: "maxArchiveBytes",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `CreateNodeTarballArchiveAdapterOptions` fixture. */
export function buildCreateNodeTarballArchiveAdapterOptions(
  overrides?: Partial<CreateNodeTarballArchiveAdapterOptions>,
): CreateNodeTarballArchiveAdapterOptions {
  const base: CreateNodeTarballArchiveAdapterOptions = {
    telemetryObserver: NOOP_TARBALL_TELEMETRY_OBSERVER,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a structural spy `NodeTarballTelemetryObserver`. */
export function buildSpyTarballTelemetryObserver(): {
  readonly observer: NodeTarballTelemetryObserver;
  readonly startedSpans: NodeTarballTelemetrySpanStartInput[];
  readonly events: NodeTarballTelemetryEventInput[];
  endedCount: number;
} {
  const startedSpans: NodeTarballTelemetrySpanStartInput[] = [];
  const events: NodeTarballTelemetryEventInput[] = [];
  let spanSeq = 0;
  const state = {
    startedSpans,
    events,
    endedCount: 0,
    observer: {
      startSpan: (input: NodeTarballTelemetrySpanStartInput) => {
        startedSpans.push(input);
        spanSeq += 1;
        return { recorded: true as const, spanId: `span-${spanSeq}` };
      },
      endSpan: () => {
        state.endedCount += 1;
      },
      recordEvent: (input: NodeTarballTelemetryEventInput) => {
        events.push(input);
      },
    },
  };
  return state;
}

/**
 * Crafts a real gzipped tar buffer from raw header descriptors so tests can
 * exercise traversal, symlink, hardlink, special entry, and PAX edge cases on
 * disk without external `tar` binaries.
 */
export function buildRawTarballFixtureBytes(
  rawEntries: ReadonlyArray<{
    readonly name: string;
    readonly typeflag?: string;
    readonly content?: Uint8Array;
    readonly linkname?: string;
    readonly prefix?: string;
  }>,
): Uint8Array {
  const chunks: Uint8Array[] = [];
  for (const entry of rawEntries) {
    const payload = entry.content ?? new Uint8Array(0);
    chunks.push(
      buildUstarHeaderBlock({
        name: entry.name,
        ...(entry.prefix !== undefined ? { prefix: entry.prefix } : {}),
        size: payload.byteLength,
        typeflag: entry.typeflag ?? "0",
        ...(entry.linkname !== undefined ? { linkname: entry.linkname } : {}),
      }),
    );
    if (payload.byteLength > 0) {
      const rem = payload.byteLength % 512;
      const padded =
        rem === 0
          ? payload
          : (() => {
              const buf = new Uint8Array(payload.byteLength + (512 - rem));
              buf.set(payload, 0);
              return buf;
            })();
      chunks.push(padded);
    }
  }
  chunks.push(new Uint8Array(1024));
  const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const tar = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    tar.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new Uint8Array(gzipSync(tar));
}
