/**
 * @module update-command
 * Safe hash-gated `update` routine with single-hop `paynless@latest` delegation
 * (`lifecycle-and-state` / `update-command`, standalone module, exports `update-command`)
 * inside root package `paynless`.
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`)
 * - {@link ../conflict-staging/conflict-staging.ts} (`src/conflict-staging`)
 *
 * Requirements:
 * - `TR-CMD-2`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Update Policy & Contract (`TR-CMD-2`, `TR-MOD-1`, `TR-VER-1`):
 * - Lock receipt precondition: loads and validates the consumer repository's existing
 *   `.agent/paynless.lock.json` via {@link ../repo-state/repo-state.ts} (`readPaynlessLock`)
 *   before any delegation or disk mutation; fails closed with zero file modifications when
 *   `.agent/paynless.lock.json` is absent or corrupt.
 * - Single-hop `paynless@latest` delegation (`OQ-TA-4`, `TF-5`, `CF-3`, `NG-3`): when
 *   `params.allowDelegation` is `true` and `params.delegationGuardActive` is `false`
 *   (signaled across the single-hop child boundary via `UPDATE_DELEGATION_GUARD_ENV =
 *   "PAYNLESS_UPDATE_DELEGATED"`), resolves `paynless@latest` through `npm` / `npx` via
 *   injected subprocess handles (`deps.resolveLatestVersion`, `deps.delegateToLatest`; `0`
 *   other network calls per `NG-3`). If the resolved `paynless@latest` version differs from
 *   `payload.currentPackageVersion` (an older cached CLI running behind published latest per
 *   `OQ-TA-4`), delegates once with the single-hop guard active so recursive re-entry is
 *   impossible, surfacing delegation or subprocess failures as a typed error arm without
 *   mutating disk. When `params.delegationGuardActive` is `true` or `params.allowDelegation`
 *   is `false` (such as running directly against a locally packed `npm pack` release),
 *   executes the local update directly with zero registry subprocess calls; when
 *   `deps.resolveLatestVersion` confirms `payload.currentPackageVersion` already matches
 *   `paynless@latest`, skips `deps.delegateToLatest` and executes the local update directly.
 * - Manifest loading & asset integrity: reads `<packageRoot>/paynless-manifest.json` as UTF-8
 *   text, validates it through {@link ../manifest-contract/manifest-contract.ts}
 *   (`parseReleaseManifest`), reads raw bytes of every allowlisted path in `manifest.files`,
 *   and verifies each raw-byte `SHA-256` digest via
 *   {@link ../manifest-contract/manifest-contract.ts} (`hashRawBytes`, `0` CRLF conversion)
 *   before any consumer disk mutation.
 * - Pure update diff planning (`planUpdateDiff`): deterministically classifies every
 *   allowlisted path in `manifest.files` in lexicographical `path.posix` order from
 *   `manifestFiles`, `lockFiles`, `conflictedPaths`, and observed consumer on-disk raw-byte
 *   `SHA-256` digests (`null` when `ENOENT`) without performing I/O:
 *   - absent (`ENOENT`), already matching the incoming `SHA-256`, or matching the previously
 *     installed baseline digest in `lock.files` (unmodified managed file) -> `"write"`
 *     (update verbatim as raw bytes with `100%` raw-byte `SHA-256` match and record the
 *     updated digest in `lock.files`);
 *   - locally modified managed file (disk digest differs from `lock.files` baseline and from
 *     incoming digest) or pre-existing differing shared file (including paths in
 *     `lock.conflictedPaths` or differing on disk) -> `"conflict"` (leave the consumer file
 *     completely untouched with `0` overwrites or three-way auto-merges per `NG-1`, stage
 *     incoming raw bytes via {@link ../conflict-staging/conflict-staging.ts} (`stageConflict`)
 *     into `.agent/incoming/<relativePath>` paired with
 *     `docs/owner-queue/paynless-conflict-<kebab-path>.md`, record the path in
 *     `lock.conflictedPaths` and the conflict item path and raw-byte `SHA-256` in
 *     `lock.conflictFiles`, and retain any prior `lock.files` baseline for locally modified
 *     managed files).
 * - Empty scaffolds & mode-aware `.gitkeep` handling (`REQ-3`): ensures every directory in
 *   `manifest.emptyDirs` exists under `payload.repoRoot`, merging newly created directories
 *   into `lock.createdDirs`. When `lock.local === false`, writes an empty 0-byte `.gitkeep`
 *   only inside newly created git-tracked `docs/` scaffolds (`docs/background/`,
 *   `docs/planning/`, `docs/research/`, `docs/owner-queue/`) that remain empty after file
 *   updates and conflict staging and records each canonical `path.posix` `.gitkeep` path in
 *   `lock.gitkeepPaths`; when `lock.local === true`, writes zero `.gitkeep` files.
 * - Lock persistence & `--local` exclude refresh (`REQ-6`, `REQ-7`): persists the updated
 *   `.agent/paynless.lock.json` (`schemaVersion: 1`, `packageVersion: manifest.packageVersion`,
 *   preserving `lock.local`) via {@link ../repo-state/repo-state.ts} (`writePaynlessLock`).
 *   When `lock.local === true`, invokes {@link ../repo-state/repo-state.ts}
 *   (`syncLocalExcludeBlock` in `"upsert"` mode) to refresh the marker-delimited
 *   `git rev-parse --git-path info/exclude` block covering every Paynless-owned path
 *   (managed files, `.agent/paynless.lock.json`, `.agent/incoming/` when conflicts exist,
 *   exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths, and `createdDirs`)
 *   without touching tracked `.gitignore` (`0` `git status` or `git diff` entries).
 * - Module & error discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under
 *   `src/update-command` with `0` barrel re-exports, standalone `(deps, params, payload)`
 *   signatures holding only narrow called OS/subprocess handles in `deps`, typed input and
 *   output objects across every call (no bare primitive payloads or returned callbacks),
 *   typed two-arm returns (`SuccessReturn | UpdateCommandErrorReturn`) without throwing
 *   across module boundaries, callee errors surfaced unchanged in distinguishing module-noun
 *   variants (`manifestContract`, `repoState`, `conflictStaging`), and deterministic
 *   `node --test` verification via injected `deps`.
 *
 * Rationale: Keeping pure update diff planning (`planUpdateDiff`) and side-effecting update
 * execution (`runUpdate`) in one flat command folder preserves the one-folder-per-CLI-verb
 * boundary while isolating deterministic file-action classification from subprocess delegation,
 * filesystem I/O, conflict staging, and repo-local state persistence.
 *
 * Branches (`planUpdateDiff` — pure trusted form, `params: Record<string, never>`, `payload: { manifestFiles: Readonly<Record<string, string>>; lockFiles: Readonly<Record<string, string>>; conflictedPaths: readonly string[]; diskDigests: Readonly<Record<string, string | null>> }`):
 * - `BRANCH-PLAN-INVALID-INPUT`: Condition: `payload` omits a `diskDigests` entry for any
 *   key in `manifestFiles`, or carries a non-64-character lowercase hexadecimal `SHA-256`
 *   digest in `manifestFiles`, `lockFiles`, or non-null `diskDigests`.
 *   Decision: input invariant check refuses incomplete or malformed diff-planning inputs
 *   before classifying any path.
 *   Dependency: none.
 *   Outcome: returns `UpdateCommandErrorReturn` (`invalidInput`).
 * - `BRANCH-PLAN-WRITE-UNMODIFIED`: Condition: for a path in `manifestFiles`,
 *   `diskDigests[relativePath]` is `null` (absent / `ENOENT`), equals
 *   `manifestFiles[relativePath]` (already up to date), or equals `lockFiles[relativePath]`
 *   (unmodified managed file).
 *   Decision: classifies the path as safe to write verbatim raw bytes (`action: "write"`).
 *   Dependency: none.
 *   Outcome: records `{ relativePath, action: "write", targetSha256 }` in `actions` and adds
 *   `relativePath` to `writePaths`.
 * - `BRANCH-PLAN-CONFLICT-LOCAL-EDIT`: Condition: for a path in `manifestFiles`,
 *   `lockFiles[relativePath]` is present and `diskDigests[relativePath]` is non-null and
 *   differs from both `lockFiles[relativePath]` and `manifestFiles[relativePath]`.
 *   Decision: classifies the path as a locally modified managed file (`action: "conflict"`,
 *   `reason: "locallyModified"`) so the consumer file is never overwritten or auto-merged.
 *   Dependency: none.
 *   Outcome: records `{ relativePath, action: "conflict", reason: "locallyModified",
 *   targetSha256 }` in `actions` and adds `relativePath` to `conflictPaths`.
 * - `BRANCH-PLAN-CONFLICT-SHARED`: Condition: for a path in `manifestFiles`,
 *   `lockFiles[relativePath]` is absent (including paths previously recorded in
 *   `conflictedPaths`) and `diskDigests[relativePath]` is non-null and differs from
 *   `manifestFiles[relativePath]`.
 *   Decision: classifies the path as a colliding pre-existing shared file (`action:
 *   "conflict"`, `reason: "sharedFileCollision"`) so the consumer file is never overwritten
 *   or auto-merged.
 *   Dependency: none.
 *   Outcome: records `{ relativePath, action: "conflict", reason: "sharedFileCollision",
 *   targetSha256 }` in `actions` and adds `relativePath` to `conflictPaths`.
 * - `BRANCH-PLAN-SUCCESS`: Condition: every path in `manifestFiles` is deterministically
 *   classified in lexicographical `path.posix` order.
 *   Decision: assembles the pure diff plan without mutating disk.
 *   Dependency: none.
 *   Outcome: returns `PlanUpdateDiffSuccessReturn` with `{ ok: true, actions, writePaths,
 *   conflictPaths }`.
 *
 * Branches (`runUpdate` — trusted form, `params: { allowDelegation: boolean; delegationGuardActive: boolean }`, `payload: { repoRoot: string; packageRoot: string; currentPackageVersion: string }`):
 * - `BRANCH-UPDATE-INVALID-INPUT`: Condition: any of `payload.repoRoot`,
 *   `payload.packageRoot`, or `payload.currentPackageVersion` is empty or whitespace-only.
 *   Decision: input check refuses missing roots or package version before any disk read,
 *   subprocess call, or mutation.
 *   Dependency: none.
 *   Outcome: returns `UpdateCommandErrorReturn` (`invalidInput`).
 * - `BRANCH-UPDATE-LOCK-READ-FAILURE`: Condition: `deps.readPaynlessLock` returns a
 *   `RepoStateErrorReturn` (such as `lockNotFound`, `invalidLockJson`, `malformedLock`, or
 *   `ioFailure`) when loading `.agent/paynless.lock.json`.
 *   Decision: fails closed with zero disk mutations and zero delegation calls, carrying the
 *   callee error unchanged.
 *   Dependency: `deps.readPaynlessLock`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE`: Condition: `params.allowDelegation` is `true`,
 *   `params.delegationGuardActive` is `false`, and `deps.resolveLatestVersion` throws,
 *   returns a non-zero exit code, or yields an empty/whitespace version string.
 *   Decision: fails closed without mutating disk when `npm` / `npx` cannot resolve
 *   `paynless@latest`.
 *   Dependency: `deps.readPaynlessLock`, `deps.resolveLatestVersion`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`delegationFailure`).
 * - `BRANCH-UPDATE-DELEGATION-EXEC-FAILURE`: Condition: `params.allowDelegation` is `true`,
 *   `params.delegationGuardActive` is `false`, `deps.resolveLatestVersion` returns a version
 *   different from `payload.currentPackageVersion`, and `deps.delegateToLatest` throws or
 *   returns a non-zero exit code.
 *   Decision: surfaces single-hop `paynless@latest` delegation failure as a typed error arm
 *   without mutating disk.
 *   Dependency: `deps.readPaynlessLock`, `deps.resolveLatestVersion`, `deps.delegateToLatest`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`delegationFailure`).
 * - `BRANCH-UPDATE-DELEGATED-SUCCESS`: Condition: `params.allowDelegation` is `true`,
 *   `params.delegationGuardActive` is `false`, `deps.resolveLatestVersion` returns a version
 *   different from `payload.currentPackageVersion`, and `deps.delegateToLatest` exits `0`
 *   with `UPDATE_DELEGATION_GUARD_ENV` active in the delegated child.
 *   Decision: completes the single-hop delegation and returns without re-running local update
 *   mutations in the older process.
 *   Dependency: `deps.readPaynlessLock`, `deps.resolveLatestVersion`, `deps.delegateToLatest`.
 *   Outcome: returns `UpdateCommandDelegatedSuccessReturn` with `{ ok: true, delegated: true,
 *   previousVersion: payload.currentPackageVersion, delegatedVersion, stdout, stderr }`.
 * - `BRANCH-UPDATE-MANIFEST-READ-FAILURE`: Condition: local update runs (delegation disabled,
 *   guard active, or `latestVersion === payload.currentPackageVersion`) and
 *   `deps.readTextFile` fails while reading `<packageRoot>/paynless-manifest.json`.
 *   Decision: converts the manifest read failure into a typed error arm before any consumer
 *   disk mutation.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile` (and `deps.resolveLatestVersion`
 *   when delegation checked and already at latest).
 *   Outcome: returns `UpdateCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-UPDATE-MANIFEST-INVALID`: Condition: `deps.parseReleaseManifest` returns a
 *   `ManifestContractErrorReturn` for the loaded `paynless-manifest.json` text.
 *   Decision: fails closed before any consumer disk mutation and carries the callee error
 *   unchanged.
 *   Dependency: `deps.readPaynlessLock`, `deps.readTextFile`, `deps.parseReleaseManifest`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`manifestContract`, carrying
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE`: Condition: reading raw bytes of an
 *   allowlisted asset under `<packageRoot>/<relativePath>` via `deps.readFileBytes` fails,
 *   `deps.hashRawBytes` returns a `ManifestContractErrorReturn`, or the computed raw-byte
 *   `SHA-256` digest does not equal `manifest.files[relativePath]`.
 *   Decision: refuses unreadable or corrupted incoming package assets fail-closed before any
 *   consumer disk mutation, carrying any `hashRawBytes` error unchanged.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`ioFailure`, `manifestContract`, or
 *   `packageSourceMismatch`).
 * - `BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE`: Condition: inspecting an existing consumer file
 *   (`deps.readFileBytes` failing with an error other than `ENOENT`), hashing it
 *   (`deps.hashRawBytes`), creating its parent directory (`deps.ensureDir`), or writing its
 *   raw bytes (`deps.writeFileBytes`) fails.
 *   Decision: converts filesystem failure into `ioFailure` or carries the `hashRawBytes` error
 *   unchanged without throwing.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.ensureDir`,
 *   `deps.writeFileBytes`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`ioFailure` or `manifestContract`).
 * - `BRANCH-UPDATE-SCAFFOLD-IO-FAILURE`: Condition: checking existence (`deps.pathExists`) or
 *   creating (`deps.ensureDir`) any missing directory among `manifest.emptyDirs` fails.
 *   Decision: converts the scaffold filesystem failure into a typed error arm without
 *   throwing.
 *   Dependency: `deps.pathExists`, `deps.ensureDir`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-UPDATE-WRITE-UNMODIFIED`: Condition: `planUpdateDiff` classifies `relativePath`
 *   as `"write"` (absent on disk, already matching incoming `SHA-256`, or matching the
 *   previously installed baseline in `lock.files`).
 *   Decision: ensures the parent directory via `deps.ensureDir`, writes incoming raw bytes
 *   verbatim (`0` CRLF conversion, `100%` raw-byte `SHA-256` match) via `deps.writeFileBytes`,
 *   records `relativePath -> manifest.files[relativePath]` in the updated lock `files` map,
 *   and removes `relativePath` from `conflictedPaths` if previously present.
 *   Dependency: `deps.ensureDir`, `deps.writeFileBytes`.
 *   Outcome: updates the unmodified file verbatim and continues to the next planned action.
 * - `BRANCH-UPDATE-STAGE-CONFLICT`: Condition: `planUpdateDiff` classifies `relativePath` as
 *   `"conflict"` (locally modified managed file or colliding pre-existing shared file) and
 *   `deps.stageConflict` succeeds.
 *   Decision: leaves `<repoRoot>/<relativePath>` completely untouched (`0` overwrites or
 *   three-way auto-merges, `NG-1`), delegates staging to `deps.stageConflict` with
 *   `sourceCommand: "update"` and `packageVersion: manifest.packageVersion`, records
 *   `relativePath` in `conflictedPaths` and `conflictItemPath -> conflictItemSha256` in
 *   `conflictFiles`, and retains any prior `lock.files[relativePath]` baseline.
 *   Dependency: `deps.stageConflict`.
 *   Outcome: stages incoming raw bytes under `.agent/incoming/<relativePath>` paired with
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` and continues.
 * - `BRANCH-UPDATE-CONFLICT-STAGE-FAILURE`: Condition: `planUpdateDiff` classifies
 *   `relativePath` as `"conflict"` and `deps.stageConflict` returns a `StageConflictError`.
 *   Decision: fails closed without modifying the consumer target file and carries the callee
 *   error unchanged.
 *   Dependency: `deps.stageConflict`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`conflictStaging`, carrying
 *   `StageConflictError` unchanged).
 * - `BRANCH-UPDATE-GITKEEP-STANDARD`: Condition: `existingLock.local` is `false` and one or
 *   more newly created git-tracked `docs/` scaffolds (`docs/background/`, `docs/planning/`,
 *   `docs/research/`, `docs/owner-queue/`) remain empty after file updates and conflict
 *   staging.
 *   Decision: writes an empty 0-byte `.gitkeep` file inside each such newly created empty
 *   `docs/` scaffold via `deps.writeFileBytes` and records each canonical `path.posix`
 *   `.gitkeep` path in `lock.gitkeepPaths`.
 *   Dependency: `deps.writeFileBytes`.
 *   Outcome: preserves mode-aware `.gitkeep` files for git tracking of newly created empty
 *   `docs/` scaffolds.
 * - `BRANCH-UPDATE-GITKEEP-IO-FAILURE`: Condition: `existingLock.local` is `false` and
 *   `deps.writeFileBytes` fails while writing `.gitkeep` inside a newly created empty `docs/`
 *   scaffold.
 *   Decision: converts the filesystem write failure into a typed error arm without throwing.
 *   Dependency: `deps.writeFileBytes`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-UPDATE-GITKEEP-LOCAL-SKIP`: Condition: `existingLock.local` is `true`.
 *   Decision: writes zero `.gitkeep` files in any newly created scaffold directory.
 *   Dependency: none.
 *   Outcome: keeps all newly created scaffold directories free of `.gitkeep` files in
 *   `--local` mode.
 * - `BRANCH-UPDATE-LOCK-WRITE-FAILURE`: Condition: `deps.writePaynlessLock` returns a
 *   `RepoStateErrorReturn` while persisting the updated `.agent/paynless.lock.json`.
 *   Decision: fails closed and carries the callee error unchanged.
 *   Dependency: `deps.writePaynlessLock`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-UPDATE-LOCAL-EXCLUDE-FAILURE`: Condition: `existingLock.local` is `true` and
 *   `deps.syncLocalExcludeBlock` (invoked with `params: { mode: "upsert" }`) returns a
 *   `RepoStateErrorReturn`.
 *   Decision: fails closed without touching `.gitignore` and carries the callee error
 *   unchanged.
 *   Dependency: `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `UpdateCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-UPDATE-SUCCESS-STANDARD`: Condition: `existingLock.local` is `false`; local
 *   update runs, manifest and package assets validate, `planUpdateDiff` classifies all
 *   manifest paths, scaffolds are ensured, unmodified files are updated verbatim, divergences
 *   are staged as conflicts, mode-aware `.gitkeep` files are written for newly created empty
 *   `docs/` scaffolds, and `.agent/paynless.lock.json` is persisted via
 *   `deps.writePaynlessLock`.
 *   Decision: skips `deps.syncLocalExcludeBlock` and assembles the standard local update
 *   result object.
 *   Dependency: `deps.readPaynlessLock`, `deps.resolveLatestVersion` (when delegation enabled
 *   and unguarded), `deps.readTextFile`, `deps.parseReleaseManifest`, `deps.readFileBytes`,
 *   `deps.hashRawBytes`, `deps.pathExists`, `deps.ensureDir`, `deps.writeFileBytes`,
 *   `deps.stageConflict` (when conflicts occur), `deps.writePaynlessLock`.
 *   Outcome: returns `UpdateCommandLocalSuccessReturn` with `{ ok: true, delegated: false,
 *   local: false, previousVersion, packageVersion, updatedFiles, conflictedPaths,
 *   stagedConflicts, conflictFiles, createdDirs, gitkeepPaths, lockPath,
 *   excludeResult: null }`.
 * - `BRANCH-UPDATE-SUCCESS-LOCAL`: Condition: `existingLock.local` is `true`; local update
 *   runs, manifest and package assets validate, `planUpdateDiff` classifies all manifest
 *   paths, scaffolds are ensured with zero `.gitkeep` files, unmodified files are updated
 *   verbatim, divergences are staged as conflicts, `.agent/paynless.lock.json` is persisted
 *   with `local: true`, and `deps.syncLocalExcludeBlock` succeeds in `"upsert"` mode over
 *   every Paynless-owned path (managed files, `.agent/paynless.lock.json`, `.agent/incoming/`
 *   when conflicts exist, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths,
 *   and `createdDirs`) without touching `.gitignore`.
 *   Decision: assembles the `--local` update result object including the refreshed exclude
 *   synchronization summary.
 *   Dependency: `deps.readPaynlessLock`, `deps.resolveLatestVersion` (when delegation enabled
 *   and unguarded), `deps.readTextFile`, `deps.parseReleaseManifest`, `deps.readFileBytes`,
 *   `deps.hashRawBytes`, `deps.pathExists`, `deps.ensureDir`, `deps.writeFileBytes`,
 *   `deps.stageConflict` (when conflicts occur), `deps.writePaynlessLock`,
 *   `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `UpdateCommandLocalSuccessReturn` with `{ ok: true, delegated: false,
 *   local: true, previousVersion, packageVersion, updatedFiles, conflictedPaths,
 *   stagedConflicts, conflictFiles, createdDirs, gitkeepPaths, lockPath, excludeResult }`.
 */

import path from "node:path";

import type { PaynlessLock } from "../repo-state/repo-state.interface.ts";
import type {
  PlanUpdateDiffDeps,
  PlanUpdateDiffParams,
  PlanUpdateDiffPayload,
  PlanUpdateDiffReturn,
  UpdateCommandDeps,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateCommandReturn,
} from "./update-command.interface.ts";
import {
  isUpdateCommandParams,
  isUpdateCommandPayload,
} from "./update-command.guard.ts";
import {
  applyDiffActions,
  collectLocalExcludePaths,
  compareLex,
  computeUpdateDiffPlan,
  ensureScaffoldDirs,
  errorMessage,
  failOwn,
  GIT_TRACKED_DOCS_SCAFFOLDS,
  INCOMING_DIR_RELATIVE_PATH,
  inspectDiskDigests,
  loadVerifiedSourceBytes,
  MANIFEST_FILENAME,
  maybeDelegateToLatest,
  UPDATE_DELEGATION_GUARD_ENV,
  writeStandardGitkeeps,
} from "./update-command.helpers.ts";

export {
  UPDATE_COMMAND_ERROR_CODES,
  UPDATE_COMMAND_OWN_ERROR_CODES,
  UPDATE_CONFLICT_REASONS,
  UPDATE_DIFF_ACTION_KINDS,
} from "./update-command.interface.ts";
export type {
  DelegateToLatestFn,
  DelegateToLatestRequest,
  DelegateToLatestResult,
  DiskDigestValue,
  HashRawBytesHandleFn,
  ParseReleaseManifestHandleFn,
  PathExistsFn,
  PlanUpdateDiffDeps,
  PlanUpdateDiffFn,
  PlanUpdateDiffParams,
  PlanUpdateDiffPayload,
  PlanUpdateDiffReturn,
  PlanUpdateDiffSuccessReturn,
  ReadPaynlessLockHandleFn,
  ResolveLatestVersionFn,
  ResolveLatestVersionRequest,
  ResolveLatestVersionResult,
  RunUpdateFn,
  StageConflictHandleFn,
  SyncLocalExcludeBlockHandleFn,
  UpdateCommandConflictStagingErrorReturn,
  UpdateCommandDelegatedSuccessReturn,
  UpdateCommandDeps,
  UpdateCommandErrorCode,
  UpdateCommandErrorReturn,
  UpdateCommandExcludeResult,
  UpdateCommandLocalSuccessReturn,
  UpdateCommandManifestContractErrorReturn,
  UpdateCommandOwnErrorCode,
  UpdateCommandOwnErrorReturn,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateCommandRepoStateErrorReturn,
  UpdateCommandReturn,
  UpdateCommandSuccessReturn,
  UpdateConflictReason,
  UpdateDiffAction,
  UpdateDiffActionKind,
  UpdateDiffConflictAction,
  UpdateDiffWriteAction,
  WriteFileBytesFn,
  WritePaynlessLockHandleFn,
} from "./update-command.interface.ts";
export {
  isDelegateToLatestRequest,
  isDelegateToLatestResult,
  isDiskDigestValue,
  isPlanUpdateDiffDeps,
  isPlanUpdateDiffParams,
  isPlanUpdateDiffPayload,
  isPlanUpdateDiffReturn,
  isPlanUpdateDiffSuccessReturn,
  isResolveLatestVersionRequest,
  isResolveLatestVersionResult,
  isUpdateCommandConflictStagingErrorReturn,
  isUpdateCommandDelegatedSuccessReturn,
  isUpdateCommandDeps,
  isUpdateCommandErrorCode,
  isUpdateCommandErrorReturn,
  isUpdateCommandExcludeResult,
  isUpdateCommandLocalSuccessReturn,
  isUpdateCommandManifestContractErrorReturn,
  isUpdateCommandOwnErrorCode,
  isUpdateCommandOwnErrorReturn,
  isUpdateCommandParams,
  isUpdateCommandPayload,
  isUpdateCommandRepoStateErrorReturn,
  isUpdateCommandReturn,
  isUpdateCommandSuccessReturn,
  isUpdateConflictReason,
  isUpdateDiffAction,
  isUpdateDiffActionKind,
  isUpdateDiffConflictAction,
  isUpdateDiffWriteAction,
} from "./update-command.guard.ts";

export {
  GIT_TRACKED_DOCS_SCAFFOLDS,
  INCOMING_DIR_RELATIVE_PATH,
  MANIFEST_FILENAME,
  UPDATE_DELEGATION_GUARD_ENV,
};

/**
 * Covers: TR-CMD-2, TR-MOD-1, TR-VER-1, BRANCH-PLAN-SUCCESS
 * Deterministically classifies every allowlisted path in `payload.manifestFiles` in
 * lexicographical `path.posix` order without performing any I/O.
 *
 * @example
 * ```ts
 * import assert from "node:assert/strict";
 * import { planUpdateDiff } from "./update-command.ts";
 * const sha = "a".repeat(64);
 * const plan = planUpdateDiff({}, {}, { manifestFiles: { "AGENTS.md": sha }, lockFiles: {}, conflictedPaths: [], diskDigests: { "AGENTS.md": null } });
 * assert.equal(plan.ok, true);
 * ```
 */
export function planUpdateDiff(
  _deps: PlanUpdateDiffDeps,
  _params: PlanUpdateDiffParams,
  payload: PlanUpdateDiffPayload,
): PlanUpdateDiffReturn {
  return computeUpdateDiffPlan(payload);
}

/**
 * Covers: TR-CMD-2, TR-MOD-1, TR-VER-1, BRANCH-UPDATE-DELEGATED-SUCCESS, BRANCH-UPDATE-SUCCESS-STANDARD, BRANCH-UPDATE-SUCCESS-LOCAL
 * Executes the safe hash-gated `update` routine with optional single-hop `paynless@latest`
 * delegation, conflict staging, mode-aware `.gitkeep` creation, lock persistence, and
 * `--local` exclude block refresh.
 *
 * @example
 * ```ts
 * import { runUpdate } from "./update-command.ts";
 * const res = await runUpdate(deps, { allowDelegation: true, delegationGuardActive: false }, { repoRoot: "/repo", packageRoot: "/pkg", currentPackageVersion: "0.1.0" });
 * ```
 */
export async function runUpdate(
  deps: UpdateCommandDeps,
  params: UpdateCommandParams,
  payload: UpdateCommandPayload,
): Promise<UpdateCommandReturn> {
  if (!isUpdateCommandParams(params) || !isUpdateCommandPayload(payload)) {
    return failOwn(
      "invalidInput",
      "Repository root, package root, and current package version must be non-empty strings.",
    );
  }

  const lockRead = await deps.readPaynlessLock({ repoRoot: payload.repoRoot });
  if (!lockRead.ok) {
    return { ok: false, code: "repoState", message: lockRead.message, cause: lockRead };
  }
  const existingLock = lockRead.lock;

  const delegation = await maybeDelegateToLatest(deps, params, payload);
  if (!delegation.ok) return delegation;
  if (delegation.delegated) return delegation;

  let manifestJson: string;
  try {
    manifestJson = await deps.readTextFile(path.resolve(payload.packageRoot, MANIFEST_FILENAME));
  } catch (caught: unknown) {
    return failOwn("ioFailure", errorMessage(caught, `Failed to read ${MANIFEST_FILENAME}.`), MANIFEST_FILENAME);
  }
  const parsedManifest = deps.parseReleaseManifest({ json: manifestJson });
  if (!parsedManifest.ok) {
    return { ok: false, code: "manifestContract", message: parsedManifest.message, cause: parsedManifest };
  }
  const { manifest } = parsedManifest;
  const sortedPaths = Object.keys(manifest.files).sort(compareLex);

  const verifiedSources = await loadVerifiedSourceBytes(deps, payload.packageRoot, sortedPaths, manifest.files);
  if (!verifiedSources.ok) return verifiedSources;

  const inspectedDisk = await inspectDiskDigests(deps, payload.repoRoot, sortedPaths);
  if (!inspectedDisk.ok) return inspectedDisk;

  const diffPlan = planUpdateDiff({}, {}, {
    manifestFiles: manifest.files,
    lockFiles: existingLock.files,
    conflictedPaths: existingLock.conflictedPaths,
    diskDigests: inspectedDisk.diskDigests,
  });
  if (!diffPlan.ok) return diffPlan;

  const scaffolds = await ensureScaffoldDirs(deps, payload.repoRoot, manifest.emptyDirs);
  if (!scaffolds.ok) return scaffolds;

  const applied = await applyDiffActions(
    deps,
    payload.repoRoot,
    manifest.packageVersion,
    existingLock,
    diffPlan.actions,
    verifiedSources.sourceBytesByPath,
  );
  if (!applied.ok) return applied;

  const gitkeeps = await writeStandardGitkeeps(
    deps,
    payload.repoRoot,
    existingLock,
    scaffolds.newlyCreatedDirs,
    applied.nextLockFiles,
    applied.nextConflictFiles,
  );
  if (!gitkeeps.ok) return gitkeeps;

  const createdDirs = [...new Set([...existingLock.createdDirs, ...scaffolds.newlyCreatedDirs])].sort(compareLex);
  const lock: PaynlessLock = {
    schemaVersion: 1,
    packageVersion: manifest.packageVersion,
    local: existingLock.local,
    files: applied.nextLockFiles,
    conflictedPaths: applied.conflictedPaths,
    createdDirs,
    gitkeepPaths: gitkeeps.gitkeepPaths,
    conflictFiles: applied.nextConflictFiles,
  };
  const lockResult = await deps.writePaynlessLock({ repoRoot: payload.repoRoot, lock });
  if (!lockResult.ok) {
    return { ok: false, code: "repoState", message: lockResult.message, cause: lockResult };
  }
  if (!existingLock.local) {
    return {
      ok: true,
      delegated: false,
      local: false,
      previousVersion: existingLock.packageVersion,
      packageVersion: manifest.packageVersion,
      updatedFiles: applied.updatedFiles,
      conflictedPaths: applied.conflictedPaths,
      stagedConflicts: applied.stagedConflicts,
      conflictFiles: applied.nextConflictFiles,
      createdDirs,
      gitkeepPaths: gitkeeps.gitkeepPaths,
      lockPath: lockResult.lockPath,
      excludeResult: null,
    };
  }
  const excludePaths = collectLocalExcludePaths(
    applied.nextLockFiles,
    applied.conflictedPaths,
    applied.nextConflictFiles,
    createdDirs,
  );
  const excludeResult = await deps.syncLocalExcludeBlock(
    { mode: "upsert" },
    { repoRoot: payload.repoRoot, paths: excludePaths },
  );
  if (!excludeResult.ok) {
    return { ok: false, code: "repoState", message: excludeResult.message, cause: excludeResult };
  }
  return {
    ok: true,
    delegated: false,
    local: true,
    previousVersion: existingLock.packageVersion,
    packageVersion: manifest.packageVersion,
    updatedFiles: applied.updatedFiles,
    conflictedPaths: applied.conflictedPaths,
    stagedConflicts: applied.stagedConflicts,
    conflictFiles: applied.nextConflictFiles,
    createdDirs,
    gitkeepPaths: gitkeeps.gitkeepPaths,
    lockPath: lockResult.lockPath,
    excludeResult,
  };
}
