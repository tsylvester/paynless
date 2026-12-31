/**
 * @module verify-command
 * Read-only local `SHA-256` integrity verification routine with `OQ-FS-1` drift signaling
 * (`lifecycle-and-state` / `verify-command`, standalone module, exports `verify-command`)
 * inside root package `paynless`.
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`)
 *
 * Requirements:
 * - `TR-CMD-3`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Verify Policy & Contract (`TR-CMD-3`, `TR-MOD-1`, `TR-VER-1`):
 * - Strictly read-only execution (`0` disk writes, directory creations, or file deletions):
 *   `VerifyCommandDeps` accepts only narrow read-only handles (`readPaynlessLock`,
 *   `normalizeRepoRelativePath`, `readTextFile`, `parseReleaseManifest`, `readFileBytes`,
 *   `hashRawBytes`, `sha256`) so disk mutation is impossible by construction.
 * - Receipt loading and fail-closed validation: loads and validates the consumer repository's
 *   `.agent/paynless.lock.json` through {@link ../repo-state/repo-state.ts}
 *   (`readPaynlessLock`) and reads `<packageRoot>/paynless-manifest.json` as UTF-8 text and
 *   validates it through {@link ../manifest-contract/manifest-contract.ts}
 *   (`parseReleaseManifest`). Missing, unreadable, or corrupt receipts fail closed with a
 *   typed error arm before inspecting consumer files.
 * - Raw-byte `SHA-256` classification (`0` CRLF conversion): iterates over every managed path
 *   in `lock.files` in deterministic lexicographical order, reads raw bytes from
 *   `<repoRoot>/<relativePath>`, computes raw-byte `SHA-256` via
 *   {@link ../manifest-contract/manifest-contract.ts} (`hashRawBytes`), and classifies every
 *   tracked path into four deterministic lexicographically sorted `readonly string[]` lists:
 *   - `clean`: managed file in `lock.files` present on disk whose raw-byte `SHA-256` equals
 *     its recorded baseline digest in `lock.files[relativePath]`;
 *   - `modified`: managed file in `lock.files` present on disk whose raw-byte `SHA-256`
 *     differs from its recorded baseline digest in `lock.files[relativePath]`;
 *   - `missing`: managed file in `lock.files` absent on disk (`ENOENT`);
 *   - `conflicted`: pre-existing shared file recorded in `lock.conflictedPaths`.
 * - Drift exit signal (`OQ-FS-1`): sets `hasDrift: true` strictly when
 *   `modified.length > 0 || missing.length > 0` (CLI exit code `1`), and sets
 *   `hasDrift: false` (CLI exit code `0`) whenever zero managed files are `modified` or
 *   `missing`, including when unresolved `conflicted` shared files remain.
 * - Module & error discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under
 *   `src/verify-command` with `0` barrel re-exports, standalone `(deps, params, payload)`
 *   signature (`runVerify`) holding only narrow called read-only handles in `deps`, typed
 *   input and output objects across every call (no bare primitive payloads or returned
 *   callbacks), entry guards with `0` hidden defaults, typed two-arm return
 *   (`VerifyCommandSuccessReturn | VerifyCommandErrorReturn`) without throwing across module
 *   boundaries, own error codes (`invalidInput`, `ioFailure`), callee errors surfaced
 *   unchanged in distinguishing module-noun variants (`repoState`, `manifestContract`), and
 *   deterministic `node --test` verification via injected `deps`.
 *
 * Rationale: Keeping receipt loading, raw-byte `SHA-256` comparison, four-bucket path
 * classification, and `OQ-FS-1` drift signaling in one flat command folder preserves the
 * one-folder-per-CLI-verb boundary while delegating lock and manifest validation exclusively
 * to their owning modules. Omitting all staging, write, delete, and git handles from `deps`
 * enforces read-only least authority by construction because `verify` reports
 * `lock.conflictedPaths` directly without staging, modifying, or removing any file.
 *
 * Branches (`runVerify` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string; packageRoot: string }`):
 * - `BRANCH-VERIFY-INVALID-INPUT`: Condition: `payload.repoRoot` or `payload.packageRoot` is
 *   empty or whitespace-only.
 *   Decision: entry input guard refuses missing repository root or package root before any
 *   disk read.
 *   Dependency: none.
 *   Outcome: returns `VerifyCommandErrorReturn` (`invalidInput`).
 * - `BRANCH-VERIFY-LOCK-READ-FAILURE`: Condition: `deps.readPaynlessLock` returns a
 *   `RepoStateErrorReturn` (such as `lockNotFound` when `.agent/paynless.lock.json` is
 *   absent, `ioFailure`, `invalidLockJson`, `unsupportedLockSchemaVersion`, `malformedLock`,
 *   `invalidLockEntry`, or `manifestContract`).
 *   Decision: fails closed before inspecting consumer files and carries the callee error
 *   unchanged.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `VerifyCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-VERIFY-MANIFEST-READ-FAILURE`: Condition: `deps.readTextFile` fails while reading
 *   `<packageRoot>/paynless-manifest.json`.
 *   Decision: converts the filesystem read failure into a typed error arm without throwing.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `VerifyCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-VERIFY-MANIFEST-INVALID`: Condition: `deps.parseReleaseManifest` returns a
 *   `ManifestContractErrorReturn` for the loaded `paynless-manifest.json` text.
 *   Decision: fails closed before classifying consumer files and carries the callee error
 *   unchanged.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.normalizeRepoRelativePath`,
 *   `deps.parseReleaseManifest`.
 *   Outcome: returns `VerifyCommandErrorReturn` (`manifestContract`, carrying
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-VERIFY-FILE-IO-FAILURE`: Condition: for a managed file path in `lock.files`,
 *   `deps.readFileBytes` fails with an error other than `ENOENT`.
 *   Decision: converts the non-`ENOENT` filesystem read failure into a typed error arm
 *   without throwing.
 *   Dependency: `deps.readFileBytes`.
 *   Outcome: returns `VerifyCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-VERIFY-FILE-HASH-FAILURE`: Condition: for a present managed file in `lock.files`,
 *   `deps.hashRawBytes` returns a `ManifestContractErrorReturn`.
 *   Decision: fails closed and carries the callee error unchanged without throwing.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.sha256`.
 *   Outcome: returns `VerifyCommandErrorReturn` (`manifestContract`, carrying
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-VERIFY-CLASSIFY-CLEAN`: Condition: for a managed file in `lock.files`,
 *   `<repoRoot>/<relativePath>` exists on disk and its raw-byte `SHA-256` from
 *   `deps.hashRawBytes` equals `lock.files[relativePath]`.
 *   Decision: records `relativePath` in `clean` (lexicographically sorted) and continues to
 *   the next managed entry with zero disk writes.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.sha256`.
 *   Outcome: classifies `relativePath` under `clean`.
 * - `BRANCH-VERIFY-CLASSIFY-MODIFIED`: Condition: for a managed file in `lock.files`,
 *   `<repoRoot>/<relativePath>` exists on disk and its raw-byte `SHA-256` from
 *   `deps.hashRawBytes` differs from `lock.files[relativePath]`.
 *   Decision: records `relativePath` in `modified` (lexicographically sorted) and continues
 *   to the next managed entry with zero disk writes.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.sha256`.
 *   Outcome: classifies `relativePath` under `modified`.
 * - `BRANCH-VERIFY-CLASSIFY-MISSING`: Condition: for a managed file in `lock.files`, reading
 *   `<repoRoot>/<relativePath>` via `deps.readFileBytes` fails with `ENOENT`.
 *   Decision: records `relativePath` in `missing` (lexicographically sorted) and continues to
 *   the next managed entry with zero disk writes.
 *   Dependency: `deps.readFileBytes`.
 *   Outcome: classifies `relativePath` under `missing`.
 * - `BRANCH-VERIFY-CLASSIFY-CONFLICTED`: Condition: `lock.conflictedPaths` contains one or
 *   more pre-existing shared file paths.
 *   Decision: copies and sorts `lock.conflictedPaths` lexicographically into `conflicted`
 *   without reading or mutating those consumer-owned files and without tripping `hasDrift`
 *   (`OQ-FS-1`).
 *   Dependency: none.
 *   Outcome: classifies all `lock.conflictedPaths` under `conflicted`.
 * - `BRANCH-VERIFY-SUCCESS-CLEAN`: Condition: lock and release manifest are valid, every
 *   managed file in `lock.files` is classified with `modified.length === 0 &&
 *   missing.length === 0` (including when `conflicted.length > 0` per `OQ-FS-1`), and zero
 *   disk writes occur.
 *   Decision: sets `hasDrift: false` and assembles the deterministic read-only verification
 *   result object.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.normalizeRepoRelativePath`,
 *   `deps.parseReleaseManifest`, `deps.readFileBytes` (for each path in `lock.files`),
 *   `deps.hashRawBytes` and `deps.sha256` (for each present path in `lock.files`).
 *   Outcome: returns `VerifyCommandSuccessReturn` with `{ ok: true, local: lock.local,
 *   packageVersion: lock.packageVersion, manifestVersion: manifest.packageVersion, clean,
 *   modified: [], missing: [], conflicted, hasDrift: false }`.
 * - `BRANCH-VERIFY-SUCCESS-DRIFT`: Condition: lock and release manifest are valid, every
 *   managed file in `lock.files` is classified with
 *   `modified.length > 0 || missing.length > 0`, and zero disk writes occur.
 *   Decision: sets `hasDrift: true` (`OQ-FS-1`) and assembles the deterministic read-only
 *   verification result object.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.normalizeRepoRelativePath`,
 *   `deps.parseReleaseManifest`, `deps.readFileBytes` (for each path in `lock.files`),
 *   `deps.hashRawBytes` and `deps.sha256` (for each present path in `lock.files`).
 *   Outcome: returns `VerifyCommandSuccessReturn` with `{ ok: true, local: lock.local,
 *   packageVersion: lock.packageVersion, manifestVersion: manifest.packageVersion, clean,
 *   modified, missing, conflicted, hasDrift: true }`.
 */

import type { ManifestContractErrorReturn } from "../manifest-contract/manifest-contract.interface.ts";
import type { RepoStateErrorReturn } from "../repo-state/repo-state.interface.ts";
import type {
  VerifyCommandDeps,
  VerifyCommandManifestContractErrorReturn,
  VerifyCommandOwnErrorCode,
  VerifyCommandOwnErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandRepoStateErrorReturn,
  VerifyCommandReturn,
} from "./verify-command.interface.ts";

export {
  VERIFY_COMMAND_ERROR_CODES,
  VERIFY_COMMAND_OWN_ERROR_CODES,
} from "./verify-command.interface.ts";

export type {
  RunVerifyFn,
  VerifyCommandDeps,
  VerifyCommandErrorCode,
  VerifyCommandErrorReturn,
  VerifyCommandManifestContractErrorReturn,
  VerifyCommandOwnErrorCode,
  VerifyCommandOwnErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandRepoStateErrorReturn,
  VerifyCommandReturn,
  VerifyCommandSuccessReturn,
} from "./verify-command.interface.ts";

export const MANIFEST_FILE_RELATIVE_PATH = "paynless-manifest.json";

function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function joinPath(root: string, relPosixPath: string): string {
  return `${root.replace(/[\\/]+$/, "")}/${relPosixPath.replace(/^\/+/, "")}`;
}

function isEnoentError(caught: unknown): boolean {
  return (
    typeof caught === "object" &&
    caught !== null &&
    "code" in caught &&
    caught.code === "ENOENT"
  );
}

function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message.length > 0 ? caught.message : fallback;
}

function fail(
  code: VerifyCommandOwnErrorCode,
  message: string,
  errPath?: string,
): VerifyCommandOwnErrorReturn {
  return errPath !== undefined
    ? { ok: false, code, message, path: errPath }
    : { ok: false, code, message };
}

function failRepoState(
  cause: RepoStateErrorReturn,
): VerifyCommandRepoStateErrorReturn {
  return { ok: false, code: "repoState", message: cause.message, cause };
}

function failManifestContract(
  cause: ManifestContractErrorReturn,
): VerifyCommandManifestContractErrorReturn {
  return { ok: false, code: "manifestContract", message: cause.message, cause };
}

/**
 * Covers: TR-CMD-3, TR-MOD-1, TR-VER-1, BRANCH-VERIFY-SUCCESS-CLEAN, BRANCH-VERIFY-SUCCESS-DRIFT
 * Runs read-only raw-byte `SHA-256` integrity verification against `.agent/paynless.lock.json`
 * and `<packageRoot>/paynless-manifest.json`, classifying tracked paths into sorted `clean`,
 * `modified`, `missing`, and `conflicted` lists and signaling `OQ-FS-1` drift via `hasDrift`.
 *
 * @example
 * ```ts
 * import { runVerify } from "./verify-command.ts";
 * const result = await runVerify(deps, {}, { repoRoot: "/repo", packageRoot: "/pkg" });
 * if (result.ok && result.hasDrift) {
 *   // CLI exits with code 1 when modified.length > 0 || missing.length > 0
 * }
 * ```
 */
export async function runVerify(
  deps: VerifyCommandDeps,
  _params: VerifyCommandParams,
  payload: VerifyCommandPayload,
): Promise<VerifyCommandReturn> {
  if (payload.repoRoot.trim().length === 0) {
    return fail("invalidInput", "Repository root must be a non-empty string.");
  }
  if (payload.packageRoot.trim().length === 0) {
    return fail("invalidInput", "Package root must be a non-empty string.");
  }

  const lockResult = await deps.readPaynlessLock(
    {
      readTextFile: deps.readTextFile,
      normalizeRepoRelativePath: deps.normalizeRepoRelativePath,
    },
    {},
    { repoRoot: payload.repoRoot },
  );
  if (!lockResult.ok) {
    return failRepoState(lockResult);
  }

  const manifestPath = joinPath(payload.packageRoot, MANIFEST_FILE_RELATIVE_PATH);
  let manifestJson: string;
  try {
    manifestJson = await deps.readTextFile(manifestPath);
  } catch (caught: unknown) {
    return fail(
      "ioFailure",
      errorMessage(caught, `Failed to read release manifest: ${manifestPath}`),
      manifestPath,
    );
  }

  const manifestResult = deps.parseReleaseManifest({}, {}, { json: manifestJson });
  if (!manifestResult.ok) {
    return failManifestContract(manifestResult);
  }

  const { lock } = lockResult;
  const { manifest } = manifestResult;
  const clean: string[] = [];
  const modified: string[] = [];
  const missing: string[] = [];

  for (const relativePath of Object.keys(lock.files).sort(compareLex)) {
    const absolutePath = joinPath(payload.repoRoot, relativePath);
    let bytes: Uint8Array;
    try {
      bytes = await deps.readFileBytes(absolutePath);
    } catch (caught: unknown) {
      if (isEnoentError(caught)) {
        missing.push(relativePath);
        continue;
      }
      return fail(
        "ioFailure",
        errorMessage(caught, `Failed to read managed file: ${absolutePath}`),
        absolutePath,
      );
    }

    const hashResult = deps.hashRawBytes({ sha256: deps.sha256 }, {}, { bytes });
    if (!hashResult.ok) {
      return failManifestContract(hashResult);
    }

    if (hashResult.sha256 === lock.files[relativePath]) {
      clean.push(relativePath);
    } else {
      modified.push(relativePath);
    }
  }

  const conflicted = [...lock.conflictedPaths].sort(compareLex);
  const hasDrift = modified.length > 0 || missing.length > 0;

  return {
    ok: true,
    local: lock.local,
    packageVersion: lock.packageVersion,
    manifestVersion: manifest.packageVersion,
    clean,
    modified,
    missing,
    conflicted,
    hasDrift,
  };
}
