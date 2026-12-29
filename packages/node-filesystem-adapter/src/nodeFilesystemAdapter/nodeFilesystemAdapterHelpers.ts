import fs from "node:fs/promises";
import type { FilesystemPortOperationName } from "@paynless/filesystem-boundary-port/filesystem-port";
import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types";
import type {
  ConfineTargetPathError,
  RealPathResolution,
} from "../confineTargetPath/confineTargetPath.interface.ts";
import type { NodeFsSettings } from "../nodeFsSettings/nodeFsSettings.interface.ts";
import type {
  NodeFilesystemMemberErrorParams,
  NodeFilesystemTelemetryObserver,
  NodeFsGoverningSetting,
  NodeFsTelemetrySpanHandle,
} from "./nodeFilesystemAdapter.interface.ts";

/** Telemetry target identifier emitted by `@paynless/node-filesystem-adapter`. */
export const NODE_FS_TELEMETRY_TARGET = "node-filesystem-adapter";

/** Port identifier emitted on every adapter telemetry span and event. */
export const NODE_FS_PORT_IDENTIFIER = "NodeFilesystemAdapterPort";

const INERT_SPAN_HANDLE: NodeFsTelemetrySpanHandle = Object.freeze({
  recorded: false,
});

/** Default no-op telemetry observer used when no observer is supplied. */
export const NOOP_TELEMETRY_OBSERVER: NodeFilesystemTelemetryObserver =
  Object.freeze({
    startSpan: (): NodeFsTelemetrySpanHandle => INERT_SPAN_HANDLE,
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  });

/**
 * Opaque adapter member error attached as `source` on every `FilesystemPort`
 * failure returned by `NodeFilesystemAdapterPort`, preserving concrete
 * Node/OS error details for callers naming this adapter without leaking host
 * error types across the port boundary.
 */
export class NodeFilesystemMemberError extends Error {
  readonly operation: FilesystemPortOperationName;
  readonly disposition: FilesystemFailureDisposition;
  readonly relativePath: string;
  readonly errnoCode?: string;
  readonly governingSetting?: NodeFsGoverningSetting;

  constructor(params: NodeFilesystemMemberErrorParams) {
    super(
      params.message,
      params.cause !== undefined ? { cause: params.cause } : undefined,
    );
    this.name = "NodeFilesystemMemberError";
    this.operation = params.operation;
    this.disposition = params.disposition;
    this.relativePath = params.relativePath;
    if (params.errnoCode !== undefined) {
      this.errnoCode = params.errnoCode;
    }
    if (params.governingSetting !== undefined) {
      this.governingSetting = params.governingSetting;
    }
  }
}

export function getErrnoCode(err: unknown): string | undefined {
  if (typeof err !== "object" || err === null) {
    return undefined;
  }
  const code = Reflect.get(err, "code");
  return typeof code === "string" && code.length > 0 ? code : undefined;
}

export function normalizeLf(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

export function compareCodeUnits(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function isReadonlyMode(mode: number): boolean {
  return (mode & 0o222) === 0;
}

export async function resolveRealPathNode(
  hostPath: string,
): Promise<RealPathResolution> {
  try {
    const realPath = await fs.realpath(hostPath);
    return { ok: true, realPath };
  } catch (err: unknown) {
    const code = getErrnoCode(err);
    if (code === "ENOENT" || code === "ENOTDIR") {
      return { ok: false, kind: "notFound", cause: err };
    }
    if (code === "ELOOP") {
      return { ok: false, kind: "symlinkLoop", cause: err };
    }
    if (code === "EACCES" || code === "EPERM") {
      return { ok: false, kind: "permissionDenied", cause: err };
    }
    return { ok: false, kind: "ioError", cause: err };
  }
}

export function emitOkEvent(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  operation: FilesystemPortOperationName,
): void {
  observer.recordEvent({
    name: `nodeFilesystemAdapter.${operation}.ok`,
    level: "info",
    target: NODE_FS_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_FS_PORT_IDENTIFIER,
      outcome: "ok",
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitBoundReachedEvent(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  operation: FilesystemPortOperationName,
  maxFileBytes: number,
  actualBytes: number,
): void {
  observer.recordEvent({
    name: `nodeFilesystemAdapter.${operation}.boundReached`,
    level: "warn",
    target: NODE_FS_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_FS_PORT_IDENTIFIER,
      governingSetting: "maxFileBytes",
      maxFileBytes,
      actualBytes,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitErrorEvent(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  operation: FilesystemPortOperationName,
  disposition: FilesystemFailureDisposition,
  refusalDetail: string,
): void {
  observer.recordEvent({
    name: `nodeFilesystemAdapter.${operation}.error`,
    level: "error",
    target: NODE_FS_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_FS_PORT_IDENTIFIER,
      outcome: "error",
      disposition,
      refusalDetail,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export async function withOperationSpan<T>(
  observer: NodeFilesystemTelemetryObserver,
  settings: NodeFsSettings,
  operation: FilesystemPortOperationName,
  body: (span: NodeFsTelemetrySpanHandle) => Promise<T>,
): Promise<T> {
  const span = observer.startSpan({
    name: `nodeFilesystemAdapter.${operation}`,
    level: "info",
    target: NODE_FS_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_FS_PORT_IDENTIFIER,
      targetRoot: settings.targetRoot,
    },
  });
  try {
    return await body(span);
  } finally {
    observer.endSpan(span);
  }
}

export function failOperation(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  params: NodeFilesystemMemberErrorParams,
  refusalDetail: string,
): FilesystemFailure {
  emitErrorEvent(
    observer,
    span,
    params.operation,
    params.disposition,
    refusalDetail,
  );
  const source = new NodeFilesystemMemberError(params);
  return {
    ok: false,
    disposition: params.disposition,
    relativePath: params.relativePath,
    message: params.message,
    source,
  };
}

function escapeReasonDetail(
  reason: Extract<
    ConfineTargetPathError,
    { readonly kind: "pathEscape" }
  >["reason"],
): string {
  switch (reason) {
    case "absolutePath":
      return "absolute-path";
    case "traversal":
      return "traversal";
    case "symlinkEscape":
      return "symlink-escape";
  }
  const exhaustive: never = reason;
  return exhaustive;
}

export function mapConfineError(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  operation: FilesystemPortOperationName,
  rawPath: string,
  err: ConfineTargetPathError,
): FilesystemFailure {
  switch (err.kind) {
    case "invalidPath":
      return failOperation(
        observer,
        span,
        {
          operation,
          disposition: "invalid-path",
          relativePath: rawPath,
          message: err.message,
          cause: err,
        },
        "invalid-path",
      );
    case "pathEscape": {
      const detail = escapeReasonDetail(err.reason);
      return failOperation(
        observer,
        span,
        {
          operation,
          disposition: "path-escape",
          relativePath: rawPath,
          message: err.message,
          cause: err,
        },
        detail,
      );
    }
    case "resolutionError": {
      const code = getErrnoCode(err.cause);
      let disposition: FilesystemFailureDisposition = "io-error";
      let detail = "resolution-error";
      if (code === "ENOENT") {
        disposition = "not-found";
        detail = "enoent";
      } else if (code === "EACCES" || code === "EPERM") {
        disposition = "permission-denied";
        detail = code.toLowerCase();
      } else if (code !== undefined) {
        detail = code.toLowerCase();
      }
      return failOperation(
        observer,
        span,
        {
          operation,
          disposition,
          relativePath: rawPath,
          message: err.message,
          cause: err.cause,
          ...(code !== undefined ? { errnoCode: code } : {}),
        },
        detail,
      );
    }
  }
  const exhaustiveKind: never = err;
  return exhaustiveKind;
}

export function mapOsError(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  operation: FilesystemPortOperationName,
  relativePath: string,
  err: unknown,
): FilesystemFailure {
  const code = getErrnoCode(err);
  let disposition: FilesystemFailureDisposition = "io-error";
  let detail = "io-error";
  if (code === "ENOENT") {
    disposition = "not-found";
    detail = "enoent";
  } else if (code === "EACCES" || code === "EPERM") {
    disposition = "permission-denied";
    detail = code.toLowerCase();
  } else if (code !== undefined) {
    detail = code.toLowerCase();
  }
  const message =
    err instanceof Error && err.message.length > 0
      ? err.message
      : `Filesystem operation '${operation}' failed`;
  return failOperation(
    observer,
    span,
    {
      operation,
      disposition,
      relativePath,
      message,
      cause: err,
      ...(code !== undefined ? { errnoCode: code } : {}),
    },
    detail,
  );
}
