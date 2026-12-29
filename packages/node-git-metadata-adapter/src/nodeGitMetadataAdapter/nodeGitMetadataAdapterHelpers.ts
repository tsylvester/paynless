import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import type { GitMetadataPortOperationName } from "@paynless/git-metadata-boundary-port/git-metadata-port";
import { isGitCommitSha } from "@paynless/git-metadata-boundary-port/git-metadata-types";
import type {
  GitMetadataFailure,
  GitMetadataFailureDisposition,
  GitSpecReleaseTag,
} from "@paynless/git-metadata-boundary-port/git-metadata-types";
import type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  GitTargetFsErrorKind,
} from "../confineGitTarget/confineGitTarget.interface.ts";
import type { NodeGitSettings } from "../nodeGitSettings/nodeGitSettings.interface.ts";
import type {
  NodeGitGoverningSetting,
  NodeGitMetadataMemberErrorParams,
  NodeGitMetadataTelemetryObserver,
  NodeGitTelemetrySpanHandle,
} from "./nodeGitMetadataAdapter.interface.ts";

/** Telemetry target identifier emitted by `@paynless/node-git-metadata-adapter`. */
export const NODE_GIT_TELEMETRY_TARGET = "node-git-metadata-adapter";

/** Port identifier emitted on every adapter telemetry span and event. */
export const NODE_GIT_PORT_IDENTIFIER = "NodeGitMetadataAdapterPort";

const INERT_SPAN_HANDLE: NodeGitTelemetrySpanHandle = Object.freeze({
  recorded: false,
});

const SPEC_TAG_PATTERN =
  /^spec\/([^\s/]+)\/v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/;
const NOT_A_GIT_REPO_PATTERN = /not a git repository/i;

/** Default no-op telemetry observer used when no observer is supplied. */
export const NOOP_GIT_TELEMETRY_OBSERVER: NodeGitMetadataTelemetryObserver =
  Object.freeze({
    startSpan: (): NodeGitTelemetrySpanHandle => INERT_SPAN_HANDLE,
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  });

/**
 * Opaque adapter member error attached as `source` on every `GitMetadataPort`
 * failure returned by `NodeGitMetadataAdapterPort`, preserving concrete
 * Node/OS and `git` subprocess details without leaking host error types across
 * the port boundary.
 */
export class NodeGitMetadataMemberError extends Error {
  readonly operation: GitMetadataPortOperationName;
  readonly disposition: GitMetadataFailureDisposition;
  readonly errnoCode?: string;
  readonly exitCode?: number;
  readonly governingSetting?: NodeGitGoverningSetting;

  constructor(params: NodeGitMetadataMemberErrorParams) {
    super(
      params.message,
      params.cause !== undefined ? { cause: params.cause } : undefined,
    );
    this.name = "NodeGitMetadataMemberError";
    this.operation = params.operation;
    this.disposition = params.disposition;
    if (params.errnoCode !== undefined) {
      this.errnoCode = params.errnoCode;
    }
    if (params.exitCode !== undefined) {
      this.exitCode = params.exitCode;
    }
    if (params.governingSetting !== undefined) {
      this.governingSetting = params.governingSetting;
    }
  }
}

export function compareCodeUnits(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function getErrnoCode(err: unknown): string | undefined {
  if (typeof err !== "object" || err === null) {
    return undefined;
  }
  const code = Reflect.get(err, "code");
  return typeof code === "string" && code.length > 0 ? code : undefined;
}

function getNumericCode(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) {
    return undefined;
  }
  const code = Reflect.get(err, "code");
  if (typeof code === "number" && Number.isInteger(code)) {
    return code;
  }
  const status = Reflect.get(err, "status");
  if (typeof status === "number" && Number.isInteger(status)) {
    return status;
  }
  return undefined;
}

function classifyFsErrorKind(err: unknown): GitTargetFsErrorKind {
  const code = getErrnoCode(err);
  if (code === "ENOENT" || code === "ENOTDIR") return "notFound";
  if (code === "ELOOP") return "symlinkLoop";
  if (code === "EACCES" || code === "EPERM") return "permissionDenied";
  return "ioError";
}

export const NODE_CONFINE_GIT_TARGET_DEPS: ConfineGitTargetDeps = Object.freeze(
  {
    statPath: async (hostPath: string) => {
      try {
        const stats = await fs.stat(hostPath);
        return {
          ok: true as const,
          isDirectory: stats.isDirectory(),
          isFile: stats.isFile(),
        };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
    resolveRealPath: async (hostPath: string) => {
      try {
        const realPath = await fs.realpath(hostPath);
        return { ok: true as const, realPath };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
    readTextFile: async (hostPath: string) => {
      try {
        const text = await fs.readFile(hostPath, "utf8");
        return { ok: true as const, text };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
  },
);

export function emitOkEvent(
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  operation: GitMetadataPortOperationName,
): void {
  observer.recordEvent({
    name: `nodeGitMetadataAdapter.${operation}.ok`,
    level: "info",
    target: NODE_GIT_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_GIT_PORT_IDENTIFIER,
      outcome: "ok",
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitBoundReachedEvent(
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  operation: GitMetadataPortOperationName,
  governingSetting: NodeGitGoverningSetting,
  limitValue: number,
): void {
  observer.recordEvent({
    name: `nodeGitMetadataAdapter.${operation}.boundReached`,
    level: "warn",
    target: NODE_GIT_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_GIT_PORT_IDENTIFIER,
      governingSetting,
      [governingSetting]: limitValue,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitErrorEvent(
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  operation: GitMetadataPortOperationName,
  disposition: GitMetadataFailureDisposition,
  refusalDetail: string,
): void {
  observer.recordEvent({
    name: `nodeGitMetadataAdapter.${operation}.error`,
    level: "error",
    target: NODE_GIT_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_GIT_PORT_IDENTIFIER,
      outcome: "error",
      disposition,
      refusalDetail,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export async function withOperationSpan<T>(
  observer: NodeGitMetadataTelemetryObserver,
  settings: NodeGitSettings,
  operation: GitMetadataPortOperationName,
  body: (span: NodeGitTelemetrySpanHandle) => Promise<T>,
): Promise<T> {
  const span = observer.startSpan({
    name: `nodeGitMetadataAdapter.${operation}`,
    level: "info",
    target: NODE_GIT_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_GIT_PORT_IDENTIFIER,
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
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  params: NodeGitMetadataMemberErrorParams,
  refusalDetail: string,
): GitMetadataFailure {
  emitErrorEvent(
    observer,
    span,
    params.operation,
    params.disposition,
    refusalDetail,
  );
  const source = new NodeGitMetadataMemberError(params);
  return Object.freeze({
    ok: false as const,
    disposition: params.disposition,
    message: params.message,
    source,
  });
}

export function mapConfineError(
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  operation: GitMetadataPortOperationName,
  err: ConfineGitTargetError,
): GitMetadataFailure {
  const disposition: GitMetadataFailureDisposition =
    err.kind === "notAGitRepo" ? "not-a-git-repo" : "invalid-target-root";
  const detail =
    err.kind === "notAGitRepo" ? "not-a-git-repo" : "invalid-target-root";
  const errnoCode = getErrnoCode(err.cause);
  return failOperation(
    observer,
    span,
    {
      operation,
      disposition,
      message: err.message,
      cause: err.cause ?? err,
      ...(errnoCode !== undefined ? { errnoCode } : {}),
    },
    detail,
  );
}

export type GitSubprocessResult =
  | { readonly ok: true; readonly stdout: string }
  | {
      readonly ok: false;
      readonly error: unknown;
      readonly stderr: string;
    };

export function runGitSubprocess(
  settings: NodeGitSettings,
  confined: ConfinedGitTarget,
  args: readonly string[],
): Promise<GitSubprocessResult> {
  return new Promise((resolve) => {
    execFile(
      settings.gitExecutable,
      args,
      {
        cwd: confined.canonicalTargetRoot,
        shell: false,
        windowsHide: true,
        timeout: settings.timeoutMs,
        maxBuffer: settings.maxOutputBytes,
        encoding: "utf8",
        env: {
          ...process.env,
          GIT_DIR: confined.gitDirPath,
          GIT_WORK_TREE: confined.canonicalTargetRoot,
          GIT_TERMINAL_PROMPT: "0",
        },
      },
      (err, stdout, stderr) => {
        if (err !== null) {
          resolve({
            ok: false,
            error: err,
            stderr: typeof stderr === "string" ? stderr : "",
          });
          return;
        }
        const out = typeof stdout === "string" ? stdout : "";
        if (Buffer.byteLength(out, "utf8") > settings.maxOutputBytes) {
          const overflow = new Error(
            `git output exceeded maxOutputBytes (${settings.maxOutputBytes})`,
          );
          Reflect.set(overflow, "code", "ERR_CHILD_PROCESS_STDOUT_MAXBUFFER");
          resolve({ ok: false, error: overflow, stderr: "" });
          return;
        }
        resolve({ ok: true, stdout: out });
      },
    );
  });
}

export function mapSubprocessError(
  observer: NodeGitMetadataTelemetryObserver,
  span: NodeGitTelemetrySpanHandle,
  settings: NodeGitSettings,
  operation: GitMetadataPortOperationName,
  err: unknown,
  stderr: string,
): GitMetadataFailure {
  const errnoCode = getErrnoCode(err);
  const exitCode = getNumericCode(err);
  const killed =
    typeof err === "object" &&
    err !== null &&
    Reflect.get(err, "killed") === true;
  const signal =
    typeof err === "object" && err !== null ? Reflect.get(err, "signal") : null;

  if (
    errnoCode === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" ||
    errnoCode === "ERR_CHILD_PROCESS_STDOUT_MAXBUFFER" ||
    errnoCode === "ERR_CHILD_PROCESS_STDERR_MAXBUFFER"
  ) {
    emitBoundReachedEvent(
      observer,
      span,
      operation,
      "maxOutputBytes",
      settings.maxOutputBytes,
    );
    return failOperation(
      observer,
      span,
      {
        operation,
        disposition: "output-bound-exceeded",
        message: `git ${operation} output exceeded maxOutputBytes (${settings.maxOutputBytes}).`,
        cause: err,
        errnoCode,
        governingSetting: "maxOutputBytes",
      },
      "max-output-bytes",
    );
  }

  if (killed && signal !== null && signal !== undefined) {
    emitBoundReachedEvent(
      observer,
      span,
      operation,
      "timeoutMs",
      settings.timeoutMs,
    );
    return failOperation(
      observer,
      span,
      {
        operation,
        disposition: "timeout",
        message: `git ${operation} timed out after timeoutMs (${settings.timeoutMs}).`,
        cause: err,
        governingSetting: "timeoutMs",
      },
      "timeout-ms",
    );
  }

  if (
    (errnoCode === "ENOENT" ||
      errnoCode === "EACCES" ||
      errnoCode === "EPERM" ||
      errnoCode === "ENOEXEC") &&
    exitCode === undefined
  ) {
    return failOperation(
      observer,
      span,
      {
        operation,
        disposition: "git-unavailable",
        message: `git executable '${settings.gitExecutable}' is unavailable (${errnoCode}).`,
        cause: err,
        errnoCode,
      },
      errnoCode.toLowerCase(),
    );
  }

  const combinedText = `${stderr} ${err instanceof Error ? err.message : ""}`;
  if (NOT_A_GIT_REPO_PATTERN.test(combinedText)) {
    return failOperation(
      observer,
      span,
      {
        operation,
        disposition: "not-a-git-repo",
        message: `Target root '${settings.targetRoot}' is not a valid Git repository.`,
        cause: err,
        ...(exitCode !== undefined ? { exitCode } : {}),
      },
      "not-a-git-repo",
    );
  }

  const detail =
    errnoCode !== undefined
      ? errnoCode.toLowerCase()
      : exitCode !== undefined
        ? `exit-${exitCode}`
        : "io-failure";
  const message =
    stderr.trim().length > 0
      ? stderr.trim()
      : err instanceof Error && err.message.length > 0
        ? err.message
        : `git ${operation} failed`;

  return failOperation(
    observer,
    span,
    {
      operation,
      disposition: "io-failure",
      message,
      cause: err,
      ...(errnoCode !== undefined ? { errnoCode } : {}),
      ...(exitCode !== undefined ? { exitCode } : {}),
    },
    detail,
  );
}

export function parsePorcelainV1Z(stdout: string): readonly string[] {
  const tokens = stdout.split("\0");
  const dirtySet = new Set<string>();
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === undefined || token.length < 4) {
      continue;
    }
    const x = token[0];
    const y = token[1];
    const filePath = token.slice(3).replace(/\\/g, "/");
    if (filePath.length > 0) {
      dirtySet.add(filePath);
    }
    if (x === "R" || x === "C" || y === "R" || y === "C") {
      i += 1;
    }
  }
  return Object.freeze([...dirtySet].sort(compareCodeUnits));
}

export function parseSpecTags(
  stdout: string,
  specIdFilter?: string,
): readonly GitSpecReleaseTag[] {
  const tags: GitSpecReleaseTag[] = [];
  for (const line of stdout.split(/\r?\n/)) {
    if (line.length === 0) {
      continue;
    }
    const parts = line.split("\t");
    const tagName = parts[0] ?? "";
    const peeledSha = (parts[1] ?? "").trim();
    const objectSha = (parts[2] ?? "").trim();
    const match = SPEC_TAG_PATTERN.exec(tagName);
    if (match === null) {
      continue;
    }
    const specId = match[1];
    const version = match[2];
    if (specId === undefined || version === undefined) {
      continue;
    }
    const commitSha = peeledSha.length > 0 ? peeledSha : objectSha;
    if (!isGitCommitSha(commitSha)) {
      continue;
    }
    if (specIdFilter !== undefined && specId !== specIdFilter) {
      continue;
    }
    tags.push(
      Object.freeze({
        specId,
        version,
        tagName,
        commitSha,
      }),
    );
  }
  tags.sort((a, b) => {
    const byName = compareCodeUnits(a.tagName, b.tagName);
    return byName !== 0 ? byName : compareCodeUnits(a.commitSha, b.commitSha);
  });
  return Object.freeze(tags);
}
