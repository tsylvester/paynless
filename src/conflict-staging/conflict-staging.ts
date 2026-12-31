/**
 * @module conflict-staging
 * Standalone module (`lifecycle-and-state` / `conflict-staging`, exports `conflict-ledger`)
 * inside package `paynless`. Stages divergent incoming release files as raw bytes under
 * `.agent/incoming/<relative-path>` without overwriting or auto-merging consumer files,
 * writes one open UTF-8 Markdown conflict item per divergence at
 * `docs/owner-queue/paynless-conflict-<kebab-path>.md` conforming to `owner-queue.md`
 * (`Kind`, `Source`, `Blocks`, `Status: open`, `Resolution`, naming both the consumer path
 * and `.agent/incoming/<relative-path>`), and removes `.agent/incoming/` plus unmodified
 * Paynless-generated conflict items during uninstall while preserving user-edited items.
 *
 * Dependencies: none.
 *
 * Rationale: `.agent/incoming/` raw-byte staging/pruning and `docs/owner-queue/` conflict
 * ledger writing/cleanup share one flat node folder because both operate over the same
 * conflict-item slug convention and hash-gated cleanup contract with no independent consumer
 * of `.agent/incoming/` alone. Both operations use standalone `(deps, params, payload)`
 * signatures with narrow injected filesystem handles, `unknown` payload entry guards with
 * zero hidden defaults, repository-relative POSIX path confinement, and typed two-arm
 * (`Success | Error`) returns verified deterministically under `node --test`. `stageConflict`
 * returns `conflictItemSha256` (lowercase raw-byte hex) so callers record the unmodified
 * baseline digest in `.agent/paynless.lock.json` for `cleanupConflicts` hash-gating.
 *
 * Requirements:
 * - `TR-STATE-2`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Branches (`stageConflict`):
 * - `BRANCH-STAGE-INVALID-INPUT`: Condition: `params.repoRoot` is empty or `payload` fails
 *   entry narrowing from `unknown` (missing or wrong-typed `relativePath`, `incomingBytes`,
 *   `sourceCommand`, or `packageVersion`, or empty `sourceCommand` / `packageVersion`).
 *   Decision: entry type guard refuses malformed input with zero hidden defaults before any
 *   filesystem call. Dependency: none.
 *   Outcome: returns `StageConflictError` (`invalidInput`) without touching disk.
 * - `BRANCH-STAGE-PATH-ESCAPE`: Condition: `relativePath` is not a normalized
 *   repository-relative POSIX file path (empty, absolute, trailing `/`, `.` or `..` or empty
 *   segments, NUL bytes, or backslashes), escapes `<repoRoot>/.agent/incoming/`, or yields
 *   an empty `<kebab-path>` slug (lowercased ASCII alphanumeric runs joined by `-`).
 *   Decision: repository-relative POSIX path confinement check refuses the path before any
 *   filesystem call. Dependency: none.
 *   Outcome: returns `StageConflictError` (`pathEscape`) without touching disk.
 * - `BRANCH-STAGE-INCOMING-WRITE-FAILURE`: Condition: valid payload and confined path, and
 *   creating `.agent/incoming/<parent-dir>` or writing raw `incomingBytes` to
 *   `.agent/incoming/<relative-path>` fails.
 *   Decision: injected filesystem write reports an I/O failure.
 *   Dependency: `deps.mkdir`, `deps.writeFile`.
 *   Outcome: returns `StageConflictError` (`stageWriteFailed`) carrying the underlying error
 *   unchanged without modifying the consumer target path or writing the conflict ledger item.
 * - `BRANCH-STAGE-LEDGER-WRITE-FAILURE`: Condition: raw `incomingBytes` are written to
 *   `.agent/incoming/<relative-path>`, and creating `docs/owner-queue/` or writing
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` fails.
 *   Decision: injected filesystem write for the owner-queue conflict item reports an I/O
 *   failure. Dependency: `deps.mkdir`, `deps.writeFile`.
 *   Outcome: returns `StageConflictError` (`ledgerWriteFailed`) carrying the underlying error
 *   unchanged without modifying the consumer target path.
 * - `BRANCH-STAGE-SUCCESS`: Condition: valid payload and confined path; raw `incomingBytes`
 *   are written verbatim (zero CRLF conversion, zero overwrite or auto-merge of consumer
 *   files) to `.agent/incoming/<relative-path>`, and UTF-8 Markdown matching `owner-queue.md`
 *   (`Kind`, `Source`, `Blocks`, `Status: open`, `Resolution`, naming both `<relative-path>`
 *   and `.agent/incoming/<relative-path>`) is written to
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md`.
 *   Decision: computes the deterministic lowercase raw-byte `SHA-256` hex digest of the
 *   written conflict item bytes. Dependency: `deps.mkdir`, `deps.writeFile`.
 *   Outcome: returns `StageConflictSuccess` with `targetPath`, `incomingPath`,
 *   `conflictItemPath`, and `conflictItemSha256`.
 *
 * Branches (`cleanupConflicts`):
 * - `BRANCH-CLEANUP-INVALID-INPUT`: Condition: `params.repoRoot` is empty or `payload` fails
 *   entry narrowing from `unknown` (missing `conflictItems` array or any entry lacking a
 *   string `path` or 64-character lowercase hex `sha256`).
 *   Decision: entry type guard refuses malformed input with zero hidden defaults before any
 *   filesystem call. Dependency: none.
 *   Outcome: returns `CleanupConflictsError` (`invalidInput`) without touching disk.
 * - `BRANCH-CLEANUP-PATH-ESCAPE`: Condition: any recorded conflict item `path` is not a
 *   normalized repository-relative POSIX path matching
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` confined inside `params.repoRoot`.
 *   Decision: path confinement guard refuses all non-conforming paths before any deletion.
 *   Dependency: none.
 *   Outcome: returns `CleanupConflictsError` (`pathEscape`) without touching disk.
 * - `BRANCH-CLEANUP-INCOMING-REMOVE-FAILURE`: Condition: valid payload and confined paths,
 *   and removing `.agent/incoming/` recursively fails with a non-missing filesystem error.
 *   Decision: injected directory removal reports an I/O error other than not-found.
 *   Dependency: `deps.removeDir`.
 *   Outcome: returns `CleanupConflictsError` (`incomingRemoveFailed`) carrying the underlying
 *   error unchanged.
 * - `BRANCH-CLEANUP-ITEM-IO-FAILURE`: Condition: `.agent/incoming/` is removed or absent,
 *   and reading a recorded conflict item or deleting an unmodified conflict item fails with a
 *   non-missing filesystem error.
 *   Decision: injected file read or file removal reports an I/O error other than not-found.
 *   Dependency: `deps.removeDir`, `deps.readFile`, `deps.removeFile`.
 *   Outcome: returns `CleanupConflictsError` (`conflictItemIoFailed`) carrying the underlying
 *   error unchanged.
 * - `BRANCH-CLEANUP-SUCCESS`: Condition: valid payload and confined paths; `.agent/incoming/`
 *   is removed if present (no-op if absent); each recorded conflict item is read — absent
 *   items are listed in `missingConflictItems`, items whose raw-byte lowercase hex `SHA-256`
 *   matches the recorded `sha256` are deleted and listed in `removedConflictItems`, and items
 *   whose raw-byte `SHA-256` differs are left untouched and listed in
 *   `preservedConflictItems`.
 *   Decision: per-item raw-byte `SHA-256` comparison gates deletion so user-edited conflict
 *   items are never deleted. Dependency: `deps.removeDir`, `deps.readFile`, `deps.removeFile`.
 *   Outcome: returns `CleanupConflictsSuccess` with `incomingRemoved`, `removedConflictItems`,
 *   `preservedConflictItems`, and `missingConflictItems`.
 */

import { createHash } from "node:crypto";
import path from "node:path";
import type {
  CleanupConflictsDeps,
  CleanupConflictsError,
  CleanupConflictsErrorCode,
  CleanupConflictsParams,
  CleanupConflictsReturn,
  RecordedConflictItem,
  StageConflictDeps,
  StageConflictError,
  StageConflictErrorCode,
  StageConflictParams,
  StageConflictReturn,
} from "./conflict-staging.interface.ts";
import {
  isCleanupConflictsParams,
  isCleanupConflictsPayload,
  isStageConflictParams,
  isStageConflictPayload,
} from "./conflict-staging.guard.ts";

export type {
  CleanupConflictsDeps,
  CleanupConflictsError,
  CleanupConflictsErrorCode,
  CleanupConflictsFn,
  CleanupConflictsParams,
  CleanupConflictsPayload,
  CleanupConflictsReturn,
  CleanupConflictsSuccess,
  RecordedConflictItem,
  StageConflictDeps,
  StageConflictError,
  StageConflictErrorCode,
  StageConflictFn,
  StageConflictParams,
  StageConflictPayload,
  StageConflictReturn,
  StageConflictSuccess,
} from "./conflict-staging.interface.ts";

export {
  isCleanupConflictsDeps,
  isCleanupConflictsError,
  isCleanupConflictsErrorCode,
  isCleanupConflictsParams,
  isCleanupConflictsPayload,
  isCleanupConflictsReturn,
  isCleanupConflictsSuccess,
  isRecordedConflictItem,
  isStageConflictDeps,
  isStageConflictError,
  isStageConflictErrorCode,
  isStageConflictParams,
  isStageConflictPayload,
  isStageConflictReturn,
  isStageConflictSuccess,
} from "./conflict-staging.guard.ts";

const CONFLICT_ITEM_PATH_RE =
  /^docs\/owner-queue\/paynless-conflict-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

function isNormalizedRepoRelativePosixPath(relativePath: string): boolean {
  if (relativePath.length === 0) return false;
  if (relativePath.includes("\0") || relativePath.includes("\\")) return false;
  if (relativePath.startsWith("/") || relativePath.endsWith("/")) return false;
  const segments = relativePath.split("/");
  for (const segment of segments) {
    if (segment.length === 0 || segment === "." || segment === "..") {
      return false;
    }
  }
  return true;
}

function isConfinedInside(baseDir: string, candidatePath: string): boolean {
  const rel = path.relative(baseDir, candidatePath);
  return (
    rel.length > 0 &&
    rel !== ".." &&
    !rel.startsWith(`..${path.sep}`) &&
    !rel.startsWith("../") &&
    !path.isAbsolute(rel)
  );
}

function toKebabSlug(relativePath: string): string {
  const runs = relativePath.toLowerCase().match(/[a-z0-9]+/g);
  if (runs === null) {
    return "";
  }
  return runs.join("-");
}

function makeStageConflictError(
  code: StageConflictErrorCode,
  message: string,
  error: unknown,
): StageConflictError {
  if (error instanceof Error) {
    return { ok: false, code, message, cause: error };
  }
  return { ok: false, code, message };
}

function makeCleanupConflictsError(
  code: CleanupConflictsErrorCode,
  message: string,
  error: unknown,
): CleanupConflictsError {
  if (error instanceof Error) {
    return { ok: false, code, message, cause: error };
  }
  return { ok: false, code, message };
}

function isNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function renderConflictMarkdown(
  relativePath: string,
  incomingPath: string,
  sourceCommand: string,
  packageVersion: string,
): string {
  return [
    `# Paynless Conflict: ${relativePath}`,
    "",
    "- Kind: decision",
    `- Source: paynless ${sourceCommand} (${packageVersion}) detected local modifications at \`${relativePath}\` and staged incoming release bytes at \`${incomingPath}\`.`,
    `- Blocks: \`${relativePath}\`, \`${incomingPath}\``,
    "- Status: open",
    `- Resolution: Pending owner review. Compare \`${relativePath}\` against \`${incomingPath}\`, reconcile manually, and remove the staged file and this conflict item when resolved.`,
    "",
  ].join("\n");
}

/**
 * Stages divergent incoming release bytes under `.agent/incoming/<relative-path>` without
 * overwriting or auto-merging the consumer file, and writes an open UTF-8 Markdown conflict
 * item under `docs/owner-queue/paynless-conflict-<kebab-path>.md`.
 *
 * @example
 * // Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-SUCCESS
 * const result = await stageConflict(
 *   { mkdir: async () => {}, writeFile: async () => {} },
 *   { repoRoot: "/repo" },
 *   {
 *     relativePath: "AGENTS.md",
 *     incomingBytes: Buffer.from("# Incoming\n", "utf8"),
 *     sourceCommand: "update",
 *     packageVersion: "0.1.0",
 *   },
 * );
 * if (result.ok) {
 *   // result.incomingPath === ".agent/incoming/AGENTS.md"
 *   // result.conflictItemPath === "docs/owner-queue/paynless-conflict-agents-md.md"
 * }
 */
export async function stageConflict(
  deps: StageConflictDeps,
  params: StageConflictParams,
  payload: unknown,
): Promise<StageConflictReturn> {
  if (!isStageConflictParams(params) || !isStageConflictPayload(payload)) {
    return {
      ok: false,
      code: "invalidInput",
      message: "Invalid conflict staging params or payload.",
    };
  }

  const { relativePath, incomingBytes, sourceCommand, packageVersion } =
    payload;
  if (!isNormalizedRepoRelativePosixPath(relativePath)) {
    return {
      ok: false,
      code: "pathEscape",
      message: `Relative path is not a normalized repository-relative POSIX file path: ${relativePath}`,
    };
  }

  const slug = toKebabSlug(relativePath);
  if (slug.length === 0) {
    return {
      ok: false,
      code: "pathEscape",
      message: `Relative path produces an empty conflict slug: ${relativePath}`,
    };
  }

  const incomingRoot = path.resolve(params.repoRoot, ".agent", "incoming");
  const incomingDiskPath = path.resolve(
    incomingRoot,
    ...relativePath.split("/"),
  );
  if (!isConfinedInside(incomingRoot, incomingDiskPath)) {
    return {
      ok: false,
      code: "pathEscape",
      message: `Relative path escapes .agent/incoming/: ${relativePath}`,
    };
  }

  const conflictItemFilename = `paynless-conflict-${slug}.md`;
  const conflictItemPath = `docs/owner-queue/${conflictItemFilename}`;
  const ownerQueueRoot = path.resolve(params.repoRoot, "docs", "owner-queue");
  const ledgerDiskPath = path.resolve(ownerQueueRoot, conflictItemFilename);
  if (!isConfinedInside(ownerQueueRoot, ledgerDiskPath)) {
    return {
      ok: false,
      code: "pathEscape",
      message: `Conflict item path escapes docs/owner-queue/: ${conflictItemPath}`,
    };
  }

  const incomingPath = `.agent/incoming/${relativePath}`;

  try {
    await deps.mkdir(path.dirname(incomingDiskPath));
    await deps.writeFile(incomingDiskPath, incomingBytes);
  } catch (error: unknown) {
    return makeStageConflictError(
      "stageWriteFailed",
      `Failed to stage incoming bytes at ${incomingPath}.`,
      error,
    );
  }

  const ledgerBytes = Buffer.from(
    renderConflictMarkdown(
      relativePath,
      incomingPath,
      sourceCommand,
      packageVersion,
    ),
    "utf8",
  );

  try {
    await deps.mkdir(ownerQueueRoot);
    await deps.writeFile(ledgerDiskPath, ledgerBytes);
  } catch (error: unknown) {
    return makeStageConflictError(
      "ledgerWriteFailed",
      `Failed to write conflict ledger item at ${conflictItemPath}.`,
      error,
    );
  }

  return {
    ok: true,
    targetPath: relativePath,
    incomingPath,
    conflictItemPath,
    conflictItemSha256: sha256Hex(ledgerBytes),
  };
}

/**
 * Removes `.agent/incoming/` if present and deletes unmodified Paynless-generated conflict
 * items whose raw-byte SHA-256 matches the recorded baseline digest, while preserving
 * user-edited items untouched.
 *
 * @example
 * // Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-SUCCESS
 * const result = await cleanupConflicts(
 *   {
 *     removeDir: async () => {},
 *     readFile: async () => Buffer.from("", "utf8"),
 *     removeFile: async () => {},
 *   },
 *   { repoRoot: "/repo" },
 *   { conflictItems: [] },
 * );
 * if (result.ok) {
 *   // result.incomingRemoved === true
 * }
 */
export async function cleanupConflicts(
  deps: CleanupConflictsDeps,
  params: CleanupConflictsParams,
  payload: unknown,
): Promise<CleanupConflictsReturn> {
  if (
    !isCleanupConflictsParams(params) ||
    !isCleanupConflictsPayload(payload)
  ) {
    return {
      ok: false,
      code: "invalidInput",
      message: "Invalid conflict cleanup params or payload.",
    };
  }

  const ownerQueueRoot = path.resolve(params.repoRoot, "docs", "owner-queue");
  const validatedItems: RecordedConflictItem[] = [];

  for (const item of payload.conflictItems) {
    if (
      !isNormalizedRepoRelativePosixPath(item.path) ||
      !CONFLICT_ITEM_PATH_RE.test(item.path)
    ) {
      return {
        ok: false,
        code: "pathEscape",
        message: `Conflict item path does not conform to docs/owner-queue/paynless-conflict-<kebab-path>.md: ${item.path}`,
      };
    }

    const diskPath = path.resolve(params.repoRoot, ...item.path.split("/"));
    if (!isConfinedInside(ownerQueueRoot, diskPath)) {
      return {
        ok: false,
        code: "pathEscape",
        message: `Conflict item path escapes docs/owner-queue/: ${item.path}`,
      };
    }

    validatedItems.push({
      path: item.path,
      sha256: item.sha256,
    });
  }

  const incomingDir = path.resolve(params.repoRoot, ".agent", "incoming");
  let incomingRemoved = false;
  try {
    await deps.removeDir(incomingDir);
    incomingRemoved = true;
  } catch (error: unknown) {
    if (!isNotFoundError(error)) {
      return makeCleanupConflictsError(
        "incomingRemoveFailed",
        "Failed to remove .agent/incoming/ directory.",
        error,
      );
    }
  }

  const removedConflictItems: string[] = [];
  const preservedConflictItems: string[] = [];
  const missingConflictItems: string[] = [];

  for (const item of validatedItems) {
    const diskPath = path.resolve(params.repoRoot, ...item.path.split("/"));
    let bytes: Buffer;
    try {
      bytes = await deps.readFile(diskPath);
    } catch (error: unknown) {
      if (isNotFoundError(error)) {
        missingConflictItems.push(item.path);
        continue;
      }
      return makeCleanupConflictsError(
        "conflictItemIoFailed",
        `Failed to read conflict item at ${item.path}.`,
        error,
      );
    }

    if (sha256Hex(bytes) === item.sha256) {
      try {
        await deps.removeFile(diskPath);
        removedConflictItems.push(item.path);
      } catch (error: unknown) {
        if (isNotFoundError(error)) {
          missingConflictItems.push(item.path);
          continue;
        }
        return makeCleanupConflictsError(
          "conflictItemIoFailed",
          `Failed to remove conflict item at ${item.path}.`,
          error,
        );
      }
    } else {
      preservedConflictItems.push(item.path);
    }
  }

  return {
    ok: true,
    incomingRemoved,
    removedConflictItems,
    preservedConflictItems,
    missingConflictItems,
  };
}

