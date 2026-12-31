/**
 * @module uninstall-command
 * Hash-verified non-destructive `uninstall` routine with conflict, `.gitkeep`, empty-folder,
 * and `--local` exclude cleanup (`lifecycle-and-state` / `uninstall-command`, standalone
 * module, exports `uninstall-command`) inside root package `paynless`.
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`)
 * - {@link ../conflict-staging/conflict-staging.ts} (`src/conflict-staging`)
 *
 * Requirements:
 * - `TR-CMD-4`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Uninstall Policy & Contract (`TR-CMD-4`, `TR-MOD-1`, `TR-VER-1`):
 * - Pre-mutation receipt validation: reads and validates `.agent/paynless.lock.json` through
 *   {@link ../repo-state/repo-state.ts} (`readPaynlessLock`) and reads
 *   `<packageRoot>/paynless-manifest.json` as UTF-8 text and validates it through
 *   {@link ../manifest-contract/manifest-contract.ts} (`parseReleaseManifest`) before deleting
 *   any file. Fails closed with a typed error arm and zero deletions when
 *   `.agent/paynless.lock.json` is missing or corrupt or when `paynless-manifest.json` is
 *   unreadable or invalid.
 * - Hash-verified managed file removal (`REQ-9`): iterates every entry in `lock.files` in
 *   deterministic lexicographical `path.posix` order, reads the consumer file's raw bytes on
 *   disk (`0` CRLF conversion), and computes its raw-byte `SHA-256` hex digest through
 *   {@link ../manifest-contract/manifest-contract.ts} (`hashRawBytes`):
 *   - deletes the file only when its on-disk raw-byte `SHA-256` matches the recorded baseline
 *     digest in `lock.files`, recording it in `removedFiles`;
 *   - leaves any file whose on-disk raw-byte `SHA-256` differs completely untouched (`0`
 *     locally modified or user-owned files deleted) and records it in `preservedModifiedFiles`;
 *   - treats already-absent managed files (`ENOENT`) cleanly as non-fatal and records them in
 *     `missingManagedFiles`.
 * - Conflict staging and ledger cleanup (`REQ-9`): maps `lock.conflictFiles` entries in
 *   lexicographical order to `RecordedConflictItem[]` and invokes
 *   {@link ../conflict-staging/conflict-staging.ts} (`cleanupConflicts`) to remove
 *   `.agent/incoming/` if present and delete only unmodified Paynless-generated
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` files whose raw-byte `SHA-256`
 *   matches the recorded digest, preserving user-edited conflict items untouched and
 *   reporting `incomingRemoved`, `removedConflictItems`, `preservedConflictItems`, and
 *   `missingConflictItems`.
 * - Paynless `.gitkeep` cleanup (`REQ-3`, `REQ-9`): before pruning empty directories, inspects
 *   every Paynless-created `.gitkeep` path recorded in `lock.gitkeepPaths` in deterministic
 *   lexicographical order, deletes each empty (`0`-byte) `.gitkeep` (recording it in
 *   `removedGitkeepPaths`), preserves any user-edited `.gitkeep` with non-zero bytes
 *   (recording it in `preservedGitkeepPaths`), and treats already-absent `.gitkeep` files
 *   (`ENOENT`) cleanly as non-fatal.
 * - Lock removal: deletes `.agent/paynless.lock.json` through
 *   {@link ../repo-state/repo-state.ts} (`removePaynlessLock`).
 * - Empty-only directory pruning (`TF-3`, `REQ-9`): collects Paynless-created scaffold folders
 *   (`lock.createdDirs`) and emptied Paynless ancestor parent folders strictly inside
 *   `payload.repoRoot` (never `payload.repoRoot` itself), orders candidates strictly
 *   deepest-first (descending segment depth, lexicographical tie-break), deletes a directory
 *   strictly only when it is empty (`0` entries, recording it in `removedDirs`), and preserves
 *   any folder containing user files, locally modified managed files, user-edited conflict
 *   items, user-edited `.gitkeep` files, or user `docs/` content (recording preserved
 *   `lock.createdDirs` folders in `preservedDirs`).
 * - `--local` exclude block removal (`REQ-6`, `REQ-9`): when `lock.local === true`, invokes
 *   {@link ../repo-state/repo-state.ts} (`syncLocalExcludeBlock` in `"remove"` mode) to strip
 *   only the marker-delimited Paynless block from the file resolved via
 *   `git rev-parse --git-path info/exclude` while preserving all prior exclude lines verbatim
 *   and leaving `.gitignore` untouched and `git status` / `git diff` completely clean. When
 *   `lock.local === false`, skips `syncLocalExcludeBlock` and returns `excludeResult: null`.
 * - Structured reporting and module/error discipline (`TR-MOD-1`, `TR-VER-1`): returns
 *   deterministic sorted removed and preserved path lists (including `lock.conflictedPaths`,
 *   `preservedModifiedFiles`, `preservedConflictItems`, `preservedGitkeepPaths`, and
 *   `preservedDirs`) for plain-text rendering by callers (`NG-2`). Flat folder under
 *   `src/uninstall-command` with `0` barrel re-exports, standalone `(deps, params, payload)`
 *   signature holding only narrow called handles in `deps`, typed input and output objects
 *   across every call (no bare primitive payloads or returned callbacks), typed two-arm return
 *   (`UninstallCommandSuccessReturn | UninstallCommandErrorReturn`) without throwing across
 *   module boundaries, callee errors surfaced unchanged in distinguishing module-noun variants
 *   (`manifestContract`, `repoState`, `conflictStaging`), and deterministic `node --test`
 *   verification via injected `deps`.
 *
 * Rationale: Keeping pre-mutation receipt validation, hash-verified managed-file deletion,
 * conflict cleanup delegation, empty-only `.gitkeep` removal, lock removal, deepest-first
 * empty-only directory pruning, and `--local` exclude removal in one flat command folder
 * preserves the one-folder-per-CLI-verb boundary while delegating manifest validation/hashing,
 * conflict cleanup, and repository state I/O exclusively to their owning modules. Removing
 * `.gitkeep` files and `.agent/paynless.lock.json` prior to deepest-first directory pruning
 * ensures `.agent/` and Paynless-created `docs/` scaffolds become eligible for pruning when no
 * user-owned or edited files remain inside them.
 *
 * Branches (`runUninstall` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string; packageRoot: string }`):
 * - `BRANCH-UNINSTALL-INVALID-INPUT`: Condition: `payload.repoRoot` or `payload.packageRoot`
 *   is empty or whitespace-only.
 *   Decision: input guard refuses missing repository root or package root before any disk read
 *   or deletion.
 *   Dependency: none.
 *   Outcome: returns `UninstallCommandErrorReturn` (`invalidInput`) with zero deletions.
 * - `BRANCH-UNINSTALL-LOCK-READ-FAILURE`: Condition: `deps.readPaynlessLock` returns a
 *   `RepoStateErrorReturn` (such as `lockNotFound`, `invalidLockJson`,
 *   `unsupportedLockSchemaVersion`, `malformedLock`, `invalidLockEntry`, `manifestContract`,
 *   or `ioFailure`) while reading `.agent/paynless.lock.json`.
 *   Decision: fails closed before any disk deletion and carries the callee error unchanged.
 *   Dependency: `deps.readPaynlessLock`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`repoState`, carrying
 *   `RepoStateErrorReturn` unchanged) with zero deletions.
 * - `BRANCH-UNINSTALL-MANIFEST-READ-FAILURE`: Condition: `deps.readTextFile` fails while
 *   reading `<packageRoot>/paynless-manifest.json`.
 *   Decision: converts the filesystem read failure into a typed error arm without throwing or
 *   deleting any consumer file.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`ioFailure`) with zero deletions.
 * - `BRANCH-UNINSTALL-MANIFEST-INVALID`: Condition: `deps.parseReleaseManifest` returns a
 *   `ManifestContractErrorReturn` for the loaded `paynless-manifest.json` text.
 *   Decision: fails closed before any consumer disk deletion and carries the callee error
 *   unchanged.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.parseReleaseManifest`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`manifestContract`, carrying
 *   `ManifestContractErrorReturn` unchanged) with zero deletions.
 * - `BRANCH-UNINSTALL-MANAGED-FILE-MISSING`: Condition: for a tracked entry in `lock.files`,
 *   reading `<repoRoot>/<relativePath>` via `deps.readFileBytes` fails with `ENOENT` (or
 *   `deps.removeFile` reports `ENOENT`).
 *   Decision: treats already-absent managed files cleanly as non-fatal and records
 *   `<relativePath>` in `missingManagedFiles`.
 *   Dependency: `deps.readFileBytes`, `deps.removeFile`.
 *   Outcome: records the absent managed path in `missingManagedFiles` and continues.
 * - `BRANCH-UNINSTALL-MANAGED-FILE-IO-OR-HASH-FAILURE`: Condition: for a tracked entry in
 *   `lock.files`, `deps.readFileBytes` fails with an error other than `ENOENT`,
 *   `deps.hashRawBytes` returns a `ManifestContractErrorReturn`, or `deps.removeFile` fails
 *   with an error other than `ENOENT`.
 *   Decision: converts filesystem failure into `ioFailure` or carries the `hashRawBytes` error
 *   unchanged without throwing.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.removeFile`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`ioFailure` or `manifestContract`).
 * - `BRANCH-UNINSTALL-MANAGED-FILE-REMOVE-UNMODIFIED`: Condition: `<repoRoot>/<relativePath>`
 *   exists and its raw-byte `SHA-256` from `deps.hashRawBytes` (`0` CRLF conversion) equals
 *   `lock.files[relativePath]`.
 *   Decision: deletes the unmodified managed file via `deps.removeFile` and records
 *   `<relativePath>` in `removedFiles`.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.removeFile`.
 *   Outcome: removes the unmodified managed file and continues to the next lock entry.
 * - `BRANCH-UNINSTALL-MANAGED-FILE-PRESERVE-MODIFIED`: Condition: `<repoRoot>/<relativePath>`
 *   exists and its raw-byte `SHA-256` from `deps.hashRawBytes` differs from
 *   `lock.files[relativePath]`.
 *   Decision: skips deletion so locally modified managed files are never removed and records
 *   `<relativePath>` in `preservedModifiedFiles`.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`.
 *   Outcome: leaves `<repoRoot>/<relativePath>` untouched on disk and continues.
 * - `BRANCH-UNINSTALL-CONFLICT-CLEANUP-FAILURE`: Condition: `deps.cleanupConflicts` returns a
 *   `CleanupConflictsError` (`invalidInput`, `pathEscape`, `incomingRemoveFailed`, or
 *   `conflictItemIoFailed`) while cleaning `.agent/incoming/` and recorded
 *   `lock.conflictFiles`.
 *   Decision: fails closed and carries the callee error unchanged.
 *   Dependency: `deps.cleanupConflicts`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`conflictStaging`, carrying
 *   `CleanupConflictsError` unchanged).
 * - `BRANCH-UNINSTALL-CONFLICT-CLEANUP-OK`: Condition: `deps.cleanupConflicts` succeeds over
 *   `lock.conflictFiles` mapped to `RecordedConflictItem[]`.
 *   Decision: removes `.agent/incoming/` (if present), deletes unmodified Paynless-generated
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` files matching their recorded
 *   raw-byte `SHA-256`, and preserves user-edited conflict items untouched.
 *   Dependency: `deps.cleanupConflicts`.
 *   Outcome: records `incomingRemoved`, `removedConflictItems`, `preservedConflictItems`, and
 *   `missingConflictItems` and continues.
 * - `BRANCH-UNINSTALL-GITKEEP-REMOVE-EMPTY`: Condition: for a path recorded in
 *   `lock.gitkeepPaths`, `<repoRoot>/<gitkeepPath>` exists and `deps.readFileBytes` returns
 *   `0` bytes.
 *   Decision: deletes the empty Paynless-created `.gitkeep` file via `deps.removeFile` before
 *   directory pruning and records `<gitkeepPath>` in `removedGitkeepPaths`.
 *   Dependency: `deps.readFileBytes`, `deps.removeFile`.
 *   Outcome: removes the empty `.gitkeep` file and continues.
 * - `BRANCH-UNINSTALL-GITKEEP-PRESERVE-MODIFIED`: Condition: for a path recorded in
 *   `lock.gitkeepPaths`, `<repoRoot>/<gitkeepPath>` exists and `deps.readFileBytes` returns
 *   non-zero bytes.
 *   Decision: skips deletion so user-edited `.gitkeep` files are never removed and records
 *   `<gitkeepPath>` in `preservedGitkeepPaths`.
 *   Dependency: `deps.readFileBytes`.
 *   Outcome: leaves `<repoRoot>/<gitkeepPath>` untouched on disk and continues.
 * - `BRANCH-UNINSTALL-GITKEEP-MISSING`: Condition: for a path recorded in `lock.gitkeepPaths`,
 *   `deps.readFileBytes` or `deps.removeFile` fails with `ENOENT`.
 *   Decision: treats already-absent `.gitkeep` files cleanly as non-fatal.
 *   Dependency: `deps.readFileBytes`, `deps.removeFile`.
 *   Outcome: skips the absent `.gitkeep` path without error and continues.
 * - `BRANCH-UNINSTALL-GITKEEP-IO-FAILURE`: Condition: for a path recorded in
 *   `lock.gitkeepPaths`, `deps.readFileBytes` or `deps.removeFile` fails with an error other
 *   than `ENOENT`.
 *   Decision: converts the filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.readFileBytes`, `deps.removeFile`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-UNINSTALL-LOCK-REMOVE-FAILURE`: Condition: `deps.removePaynlessLock` returns a
 *   `RepoStateErrorReturn` while deleting `.agent/paynless.lock.json`.
 *   Decision: fails closed and carries the callee error unchanged.
 *   Dependency: `deps.removePaynlessLock`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`repoState`, carrying
 *   `RepoStateErrorReturn` unchanged).
 * - `BRANCH-UNINSTALL-DIR-PRUNE-EMPTY`: Condition: during deepest-first directory pruning over
 *   `lock.createdDirs` and emptied Paynless parent folders strictly inside `payload.repoRoot`,
 *   `deps.readDir` returns an empty entry list (`[]`).
 *   Decision: deletes the empty directory via `deps.removeEmptyDir` and records its canonical
 *   `path.posix` directory path in `removedDirs`.
 *   Dependency: `deps.readDir`, `deps.removeEmptyDir`.
 *   Outcome: removes the empty directory and continues pruning remaining candidates.
 * - `BRANCH-UNINSTALL-DIR-PRESERVE-NON-EMPTY`: Condition: during deepest-first directory
 *   pruning, `deps.readDir` returns one or more remaining entries (such as user notes, locally
 *   modified managed files, user-edited conflict items, or user-edited `.gitkeep` files).
 *   Decision: leaves the directory and its contents untouched and, when the directory belongs
 *   to `lock.createdDirs`, records it in `preservedDirs`.
 *   Dependency: `deps.readDir`.
 *   Outcome: preserves the non-empty directory untouched and continues.
 * - `BRANCH-UNINSTALL-DIR-PRUNE-MISSING`: Condition: during deepest-first directory pruning,
 *   `deps.readDir` or `deps.removeEmptyDir` fails with `ENOENT`.
 *   Decision: treats already-absent directories cleanly as non-fatal.
 *   Dependency: `deps.readDir`, `deps.removeEmptyDir`.
 *   Outcome: skips the absent directory without error and continues.
 * - `BRANCH-UNINSTALL-DIR-PRUNE-IO-FAILURE`: Condition: during deepest-first directory
 *   pruning, `deps.readDir` or `deps.removeEmptyDir` fails with an error other than `ENOENT`.
 *   Decision: converts the directory pruning failure into a typed error arm without throwing.
 *   Dependency: `deps.readDir`, `deps.removeEmptyDir`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-UNINSTALL-LOCAL-EXCLUDE-FAILURE`: Condition: `lock.local` is `true` and
 *   `deps.syncLocalExcludeBlock` (invoked with `params: { mode: "remove" }`,
 *   `payload: { repoRoot: payload.repoRoot, paths: [] }`) returns a `RepoStateErrorReturn`.
 *   Decision: fails closed without touching `.gitignore` and carries the callee error
 *   unchanged.
 *   Dependency: `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `UninstallCommandErrorReturn` (`repoState`, carrying
 *   `RepoStateErrorReturn` unchanged).
 * - `BRANCH-UNINSTALL-SUCCESS-STANDARD`: Condition: `lock.local` is `false`; lock and manifest
 *   validated, managed files hash-checked (unmodified removed, modified preserved, missing
 *   recorded), `.agent/incoming/` and unmodified conflict items cleaned via
 *   `deps.cleanupConflicts` (user-edited conflict items preserved), empty recorded `.gitkeep`
 *   files removed (non-empty preserved), `.agent/paynless.lock.json` deleted via
 *   `deps.removePaynlessLock`, and empty-only scaffold/parent directories pruned
 *   deepest-first.
 *   Decision: skips `deps.syncLocalExcludeBlock` and assembles the standard uninstall result
 *   object with deterministic sorted lists.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.parseReleaseManifest`,
 *   `deps.readFileBytes`, `deps.hashRawBytes`, `deps.removeFile`, `deps.cleanupConflicts`,
 *   `deps.removePaynlessLock`, `deps.readDir`, `deps.removeEmptyDir`.
 *   Outcome: returns `UninstallCommandSuccessReturn` with `{ ok: true, local: false,
 *   packageVersion: lock.packageVersion, removedFiles, preservedModifiedFiles,
 *   missingManagedFiles, conflictedPaths, incomingRemoved, removedConflictItems,
 *   preservedConflictItems, missingConflictItems, removedGitkeepPaths, preservedGitkeepPaths,
 *   removedDirs, preservedDirs, lockRemoved, excludeResult: null }`.
 * - `BRANCH-UNINSTALL-SUCCESS-LOCAL`: Condition: `lock.local` is `true`; lock and manifest
 *   validated, managed files hash-checked (unmodified removed, modified preserved, missing
 *   recorded), `.agent/incoming/` and unmodified conflict items cleaned via
 *   `deps.cleanupConflicts` (user-edited conflict items preserved), any recorded `.gitkeep`
 *   files processed, `.agent/paynless.lock.json` deleted via `deps.removePaynlessLock`,
 *   empty-only scaffold/parent directories pruned deepest-first, and
 *   `deps.syncLocalExcludeBlock` succeeds in `"remove"` mode stripping only the
 *   marker-delimited Paynless block from `git rev-parse --git-path info/exclude` while leaving
 *   prior exclude lines and `.gitignore` untouched.
 *   Decision: assembles the `--local` uninstall result object including the exclude removal
 *   summary with deterministic sorted lists.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.parseReleaseManifest`,
 *   `deps.readFileBytes`, `deps.hashRawBytes`, `deps.removeFile`, `deps.cleanupConflicts`,
 *   `deps.removePaynlessLock`, `deps.readDir`, `deps.removeEmptyDir`,
 *   `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `UninstallCommandSuccessReturn` with `{ ok: true, local: true,
 *   packageVersion: lock.packageVersion, removedFiles, preservedModifiedFiles,
 *   missingManagedFiles, conflictedPaths, incomingRemoved, removedConflictItems,
 *   preservedConflictItems, missingConflictItems, removedGitkeepPaths, preservedGitkeepPaths,
 *   removedDirs, preservedDirs, lockRemoved, excludeResult }`.
 */

import path from "node:path";

import type { RecordedConflictItem } from "../conflict-staging/conflict-staging.interface.ts";
import {
  cleanupGitkeepFiles,
  cleanupManagedFiles,
  collectPruneCandidates,
  compareLex,
  errorMessage,
  failOwn,
  pruneEmptyDirectories,
} from "./uninstall-command.internal.ts";
import type {
  UninstallCommandDeps,
  UninstallCommandExcludeResult,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandReturn,
} from "./uninstall-command.interface.ts";

export {
  UNINSTALL_COMMAND_ERROR_CODES,
  UNINSTALL_COMMAND_OWN_ERROR_CODES,
} from "./uninstall-command.interface.ts";
export type {
  CleanupConflictsHandleFn,
  HashRawBytesHandleFn,
  ParseReleaseManifestHandleFn,
  ReadPaynlessLockHandleFn,
  RemoveEmptyDirFn,
  RemovePaynlessLockHandleFn,
  RunUninstallFn,
  SyncLocalExcludeBlockHandleFn,
  UninstallCommandConflictStagingErrorReturn,
  UninstallCommandDeps,
  UninstallCommandErrorCode,
  UninstallCommandErrorReturn,
  UninstallCommandExcludeResult,
  UninstallCommandManifestContractErrorReturn,
  UninstallCommandOwnErrorCode,
  UninstallCommandOwnErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandRepoStateErrorReturn,
  UninstallCommandReturn,
  UninstallCommandSuccessReturn,
} from "./uninstall-command.interface.ts";
export {
  isUninstallCommandConflictStagingErrorReturn,
  isUninstallCommandDeps,
  isUninstallCommandErrorCode,
  isUninstallCommandErrorReturn,
  isUninstallCommandExcludeResult,
  isUninstallCommandManifestContractErrorReturn,
  isUninstallCommandOwnErrorCode,
  isUninstallCommandOwnErrorReturn,
  isUninstallCommandParams,
  isUninstallCommandPayload,
  isUninstallCommandRepoStateErrorReturn,
  isUninstallCommandReturn,
  isUninstallCommandSuccessReturn,
} from "./uninstall-command.guard.ts";

export const MANIFEST_FILENAME = "paynless-manifest.json";

/**
 * Covers: TR-CMD-4, TR-MOD-1, TR-VER-1, BRANCH-UNINSTALL-SUCCESS-STANDARD, BRANCH-UNINSTALL-SUCCESS-LOCAL
 * Executes the hash-verified non-destructive `uninstall` routine: validates the lock and release
 * manifest before any deletion, removes unmodified managed files while preserving locally
 * modified ones, cleans `.agent/incoming/` and unmodified conflict items, removes empty recorded
 * `.gitkeep` files, deletes `.agent/paynless.lock.json`, prunes empty directories deepest-first,
 * and strips the managed exclude block when `lock.local === true`.
 *
 * @example
 * ```ts
 * import { runUninstall } from "./uninstall-command.ts";
 * const standard = await runUninstall(deps, {}, { repoRoot: "/repo", packageRoot: "/pkg" });
 * const local = await runUninstall(localDeps, {}, { repoRoot: "/repo", packageRoot: "/pkg" });
 * ```
 */
export async function runUninstall(
  deps: UninstallCommandDeps,
  _params: UninstallCommandParams,
  payload: UninstallCommandPayload,
): Promise<UninstallCommandReturn> {
  if (payload.repoRoot.trim().length === 0) {
    return failOwn("invalidInput", "Repository root must be a non-empty string.");
  }
  if (payload.packageRoot.trim().length === 0) {
    return failOwn("invalidInput", "Package root must be a non-empty string.");
  }

  const lockRes = await deps.readPaynlessLock({ repoRoot: payload.repoRoot });
  if (!lockRes.ok) {
    return {
      ok: false,
      code: "repoState",
      message: lockRes.message,
      cause: lockRes,
    };
  }
  const lock = lockRes.lock;

  const manifestPath = path.resolve(payload.packageRoot, MANIFEST_FILENAME);
  let manifestJson: string;
  try {
    manifestJson = await deps.readTextFile(manifestPath);
  } catch (caught: unknown) {
    return failOwn(
      "ioFailure",
      errorMessage(caught, `Failed to read ${MANIFEST_FILENAME}.`),
      manifestPath,
    );
  }

  const manifestRes = deps.parseReleaseManifest({ json: manifestJson });
  if (!manifestRes.ok) {
    return {
      ok: false,
      code: "manifestContract",
      message: manifestRes.message,
      cause: manifestRes,
    };
  }

  const managedOutcome = await cleanupManagedFiles(deps, payload.repoRoot, lock.files);
  if (!managedOutcome.ok) return managedOutcome;

  const conflictItems: RecordedConflictItem[] = Object.keys(lock.conflictFiles)
    .sort(compareLex)
    .map((itemPath) => ({ path: itemPath, sha256: lock.conflictFiles[itemPath] }));
  const conflictRes = await deps.cleanupConflicts(
    { repoRoot: payload.repoRoot },
    { conflictItems },
  );
  if (!conflictRes.ok) {
    return {
      ok: false,
      code: "conflictStaging",
      message: conflictRes.message,
      cause: conflictRes,
    };
  }

  const gitkeepOutcome = await cleanupGitkeepFiles(deps, payload.repoRoot, lock.gitkeepPaths);
  if (!gitkeepOutcome.ok) return gitkeepOutcome;

  const removeLockRes = await deps.removePaynlessLock({ repoRoot: payload.repoRoot });
  if (!removeLockRes.ok) {
    return {
      ok: false,
      code: "repoState",
      message: removeLockRes.message,
      cause: removeLockRes,
    };
  }

  const candidates = collectPruneCandidates(
    lock,
    managedOutcome.removedFiles,
    conflictRes.removedConflictItems,
    gitkeepOutcome.removedGitkeepPaths,
  );
  const pruneOutcome = await pruneEmptyDirectories(
    deps,
    payload.repoRoot,
    candidates,
    lock.createdDirs,
  );
  if (!pruneOutcome.ok) return pruneOutcome;

  let excludeResult: UninstallCommandExcludeResult = null;
  if (lock.local) {
    const excludeRes = await deps.syncLocalExcludeBlock(
      { mode: "remove" },
      { repoRoot: payload.repoRoot, paths: [] },
    );
    if (!excludeRes.ok) {
      return {
        ok: false,
        code: "repoState",
        message: excludeRes.message,
        cause: excludeRes,
      };
    }
    excludeResult = excludeRes;
  }

  return {
    ok: true,
    local: lock.local,
    packageVersion: lock.packageVersion,
    removedFiles: managedOutcome.removedFiles,
    preservedModifiedFiles: managedOutcome.preservedModifiedFiles,
    missingManagedFiles: managedOutcome.missingManagedFiles,
    conflictedPaths: [...lock.conflictedPaths].sort(compareLex),
    incomingRemoved: conflictRes.incomingRemoved,
    removedConflictItems: [...conflictRes.removedConflictItems].sort(compareLex),
    preservedConflictItems: [...conflictRes.preservedConflictItems].sort(compareLex),
    missingConflictItems: [...conflictRes.missingConflictItems].sort(compareLex),
    removedGitkeepPaths: gitkeepOutcome.removedGitkeepPaths,
    preservedGitkeepPaths: gitkeepOutcome.preservedGitkeepPaths,
    removedDirs: pruneOutcome.removedDirs,
    preservedDirs: pruneOutcome.preservedDirs,
    lockRemoved: removeLockRes.removed,
    excludeResult,
  };
}
