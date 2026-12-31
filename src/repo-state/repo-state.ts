/**
 * @module repo-state
 * Consumer git working-tree preconditions, versioned `.agent/paynless.lock.json` codec and I/O,
 * and idempotent `--local` repo-local git exclude block management
 * (`lifecycle-and-state` / `repo-state`, standalone module, exports `repo-state`) inside root
 * package `paynless`.
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 *
 * Requirements:
 * - `TR-STATE-1`
 * - `TR-STATE-3`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Repo-State Policy & Schema Contract (`TR-STATE-1`, `TR-STATE-3`):
 * - Git preconditions (`TR-STATE-1`): validates that the target repository root is a valid git
 *   working tree (`git rev-parse --is-inside-work-tree` returning `"true"` and
 *   `git rev-parse --show-toplevel` returning a non-empty root) before any disk mutation. When
 *   `--local` is active, also resolves the repo-local exclude path via
 *   `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and
 *   submodules; never hardcoding `.git/info/exclude`).
 * - Versioned lock receipt (`LOCK_FILE_RELATIVE_PATH = ".agent/paynless.lock.json"`,
 *   `LOCK_SCHEMA_VERSION = 1`, `TR-STATE-1`):
 *   `{ schemaVersion: 1, packageVersion: string, local: boolean, files: Record<string, string>,
 *   conflictedPaths: readonly string[], createdDirs: readonly string[],
 *   gitkeepPaths: readonly string[], conflictFiles: Record<string, string> }`.
 *   Every path key or array element is a confined canonical repository-relative `path.posix` path
 *   validated through {@link ../manifest-contract/manifest-contract.ts}; every digest value in
 *   `files` and `conflictFiles` is a lowercase 64-character raw-byte `SHA-256` hex digest (`0`
 *   CRLF conversion) so `verify` and `uninstall` can hash-check managed files and Paynless
 *   conflict items (`REQ-3`, `REQ-9`). Untrusted JSON is narrowed from `unknown` on entry with
 *   `0` hidden defaults and fails closed on unknown schema versions, malformed fields, path
 *   escapes, or invalid digests.
 * - Delimited `--local` exclude block (`EXCLUDE_BLOCK_START =
 *   "# >>> paynless managed block (do not edit) >>>"`,
 *   `EXCLUDE_BLOCK_END = "# <<< paynless managed block <<<"`, `TR-STATE-3`):
 *   idempotently inserts, refreshes, and removes only the marker-delimited UTF-8 block inside the
 *   file resolved via `git rev-parse --git-path info/exclude`, listing deduplicated, sorted
 *   canonical `path.posix` relative paths for every Paynless-owned path, exact
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created empty
 *   folders (`0` `git status` or `git diff` entries), preserving all pre-existing exclude lines
 *   verbatim and never modifying tracked `.gitignore`.
 * - Module & error discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under `src/repo-state` with
 *   `0` barrel re-exports, standalone `(deps, params, payload)` signatures holding only narrow
 *   called OS/subprocess handles in `deps`, typed input objects across every call (never bare
 *   primitive payloads), typed two-arm returns (`SuccessReturn | RepoStateErrorReturn`) without
 *   throwing across module boundaries, callee errors from
 *   {@link ../manifest-contract/manifest-contract.ts} surfaced unchanged in a `manifestContract`
 *   variant, and deterministic `node --test` coverage via injected `deps`.
 *
 * Rationale: Keeping git working-tree preconditions, `.agent/paynless.lock.json` I/O (including
 * `.gitkeep` and conflict-file digest records), and `git rev-parse --git-path info/exclude`
 * block management in one flat folder preserves the single-cluster boundary and keeps all
 * repo-local state guards and path-confinement checks cohesive until an independent consumer of
 * one sub-part arises.
 *
 * Branches (`checkGitPreconditions` — trusted form, `params: { requireLocalExclude: boolean }`, `payload: { repoRoot: string }`):
 * - `BRANCH-GIT-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or whitespace-only.
 *   Decision: input guard refuses missing repository root before invoking git.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidInput`).
 * - `BRANCH-GIT-EXEC-FAILURE`: Condition: `deps.runGit` fails to execute or returns non-zero for
 *   `git rev-parse --is-inside-work-tree` or `git rev-parse --show-toplevel`,
 *   `--is-inside-work-tree` output is not `"true"`, or `--show-toplevel` output is empty or
 *   whitespace-only.
 *   Decision: working-tree precondition guard fails closed before any disk mutation.
 *   Dependency: `deps.runGit`.
 *   Outcome: returns `RepoStateErrorReturn` (`notAGitRepo` or `gitCommandFailure`).
 * - `BRANCH-GIT-EXCLUDE-RESOLVE-FAILURE`: Condition: `params.requireLocalExclude` is `true` and
 *   `deps.runGit` fails or returns an empty path for `git rev-parse --git-path info/exclude`.
 *   Decision: `--local` exclude-path precondition guard fails closed before any disk mutation.
 *   Dependency: `deps.runGit`.
 *   Outcome: returns `RepoStateErrorReturn` (`excludePathResolutionFailure`).
 * - `BRANCH-GIT-PRECONDITIONS-OK`: Condition: target directory is a valid git working tree and,
 *   when `params.requireLocalExclude` is `true`, `git rev-parse --git-path info/exclude` resolves
 *   a non-empty exclude path (supporting standard clones, worktrees, and submodules).
 *   Decision: preconditions pass and return the resolved repository top-level and exclude path
 *   (`null` when `params.requireLocalExclude` is `false`).
 *   Dependency: `deps.runGit`.
 *   Outcome: returns `CheckGitPreconditionsSuccessReturn` with
 *   `{ ok: true, gitTopLevel, excludePath }`.
 *
 * Branches (`parsePaynlessLock` — validating form, `params: Record<string, never>`, `payload: unknown` narrowed to `{ json: string }`):
 * - `BRANCH-LOCK-PARSE-INVALID-JSON`: Condition: `payload` is not an object matching
 *   `{ json: string }` or `JSON.parse(payload.json)` fails.
 *   Decision: entry guard requires `{ json: string }` and catches JSON syntax errors into an
 *   error arm.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidLockJson`).
 * - `BRANCH-LOCK-PARSE-UNSUPPORTED-VERSION`: Condition: parsed JSON object has a missing or
 *   unsupported `schemaVersion` (anything other than `LOCK_SCHEMA_VERSION` = `1`).
 *   Decision: schema-version guard fails closed with zero hidden defaults.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`unsupportedLockSchemaVersion`).
 * - `BRANCH-LOCK-PARSE-MALFORMED-SHAPE`: Condition: parsed JSON is not a plain object,
 *   `packageVersion` is missing or empty/whitespace, `local` is not a boolean, `files` or
 *   `conflictFiles` is not a plain string-valued record, or any of `conflictedPaths`,
 *   `createdDirs`, or `gitkeepPaths` is not a string array.
 *   Decision: owned `PaynlessLock` structural guard rejects malformed fields fail-closed.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`malformedLock`).
 * - `BRANCH-LOCK-PARSE-INVALID-PATH-OR-DIGEST`: Condition: any path in `files`,
 *   `conflictedPaths`, `createdDirs`, `gitkeepPaths`, or `conflictFiles` fails repository-relative
 *   `path.posix` confinement via {@link ../manifest-contract/manifest-contract.ts}, is
 *   non-canonical, or is duplicated within an array; or any digest value in `files` or
 *   `conflictFiles` is not a 64-character lowercase hexadecimal `SHA-256` digest.
 *   Decision: delegates path confinement to `deps.normalizeRepoRelativePath` and enforces
 *   canonical path, uniqueness, and digest-format invariants fail-closed, surfacing any callee
 *   error arm unchanged.
 *   Dependency: `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `RepoStateErrorReturn` (`manifestContract` carrying the callee's error
 *   unchanged, or `invalidLockEntry`).
 * - `BRANCH-LOCK-PARSE-SUCCESS`: Condition: JSON parses cleanly and satisfies schema-version,
 *   structural, path-confinement, and digest-format invariants.
 *   Decision: narrows untrusted `unknown` payload to a validated `PaynlessLock`.
 *   Dependency: `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `ParsePaynlessLockSuccessReturn` with `{ ok: true, lock }`.
 *
 * Branches (`serializePaynlessLock` — trusted form, `params: Record<string, never>`, `payload: { lock: PaynlessLock }`):
 * - `BRANCH-LOCK-SERIALIZE-INVALID`: Condition: `payload.lock` fails schema-version, structural,
 *   path-confinement, uniqueness, or digest-format invariants.
 *   Decision: invariant guard refuses serialization before emitting JSON, surfacing any callee
 *   error arm unchanged.
 *   Dependency: `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `RepoStateErrorReturn` (`unsupportedLockSchemaVersion`, `malformedLock`,
 *   `invalidLockEntry`, or `manifestContract`).
 * - `BRANCH-LOCK-SERIALIZE-SUCCESS`: Condition: `payload.lock` satisfies every `PaynlessLock`
 *   invariant.
 *   Decision: emits deterministic UTF-8 JSON with lexicographically sorted keys (`files`,
 *   `conflictFiles`) and sorted arrays (`conflictedPaths`, `createdDirs`, `gitkeepPaths`),
 *   2-space indentation, and trailing newline.
 *   Dependency: `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `SerializePaynlessLockSuccessReturn` with `{ ok: true, json }`.
 *
 * Branches (`readPaynlessLock` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string }`):
 * - `BRANCH-LOCK-READ-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or whitespace-only.
 *   Decision: input guard refuses missing repository root before disk reads.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidInput`).
 * - `BRANCH-LOCK-READ-MISSING`: Condition: `.agent/paynless.lock.json` does not exist under
 *   `payload.repoRoot` (`ENOENT`).
 *   Decision: distinguishes absent lock receipt from general filesystem errors.
 *   Dependency: `deps.readTextFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`lockNotFound`).
 * - `BRANCH-LOCK-READ-IO-FAILURE`: Condition: `deps.readTextFile` fails with an error other than
 *   `ENOENT`.
 *   Decision: converts filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.readTextFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`ioFailure`).
 * - `BRANCH-LOCK-READ-INVALID-CONTENT`: Condition: file contents fail `parsePaynlessLock`
 *   validation.
 *   Decision: propagates the exact parse error arm unchanged.
 *   Dependency: `deps.readTextFile`, `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidLockJson`, `unsupportedLockSchemaVersion`,
 *   `malformedLock`, `invalidLockEntry`, or `manifestContract`).
 * - `BRANCH-LOCK-READ-SUCCESS`: Condition: `.agent/paynless.lock.json` exists, reads cleanly,
 *   and passes `parsePaynlessLock`.
 *   Decision: returns the validated `PaynlessLock`.
 *   Dependency: `deps.readTextFile`, `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `ReadPaynlessLockSuccessReturn` with `{ ok: true, lock }`.
 *
 * Branches (`writePaynlessLock` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string; lock: PaynlessLock }`):
 * - `BRANCH-LOCK-WRITE-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or whitespace-only.
 *   Decision: input guard refuses missing repository root before validation or disk writes.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidInput`).
 * - `BRANCH-LOCK-WRITE-INVALID-LOCK`: Condition: `payload.lock` fails `serializePaynlessLock`
 *   invariants.
 *   Decision: refuses disk mutation and propagates the serialization error arm unchanged.
 *   Dependency: `deps.normalizeRepoRelativePath`.
 *   Outcome: returns `RepoStateErrorReturn` (`unsupportedLockSchemaVersion`, `malformedLock`,
 *   `invalidLockEntry`, or `manifestContract`).
 * - `BRANCH-LOCK-WRITE-IO-FAILURE`: Condition: `deps.ensureDir` (for `.agent/`) or
 *   `deps.writeTextFile` fails.
 *   Decision: converts filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.normalizeRepoRelativePath`, `deps.ensureDir`, `deps.writeTextFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`ioFailure`).
 * - `BRANCH-LOCK-WRITE-SUCCESS`: Condition: `payload.lock` serializes deterministically,
 *   `.agent/` exists, and `.agent/paynless.lock.json` is written as UTF-8.
 *   Decision: persists the versioned lock receipt.
 *   Dependency: `deps.normalizeRepoRelativePath`, `deps.ensureDir`, `deps.writeTextFile`.
 *   Outcome: returns `WritePaynlessLockSuccessReturn` with `{ ok: true, lockPath }`.
 *
 * Branches (`removePaynlessLock` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string }`):
 * - `BRANCH-LOCK-REMOVE-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or
 *   whitespace-only.
 *   Decision: input guard refuses missing repository root before disk mutation.
 *   Dependency: none.
 *   Outcome: returns `RepoStateErrorReturn` (`invalidInput`).
 * - `BRANCH-LOCK-REMOVE-ALREADY-ABSENT`: Condition: `.agent/paynless.lock.json` does not exist
 *   (`ENOENT`).
 *   Decision: treats an already-absent lock file as idempotent removal success.
 *   Dependency: `deps.removeFile`.
 *   Outcome: returns `RemovePaynlessLockSuccessReturn` with `{ ok: true, removed: false }`.
 * - `BRANCH-LOCK-REMOVE-IO-FAILURE`: Condition: `deps.removeFile` fails with an error other than
 *   `ENOENT`.
 *   Decision: converts filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.removeFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`ioFailure`).
 * - `BRANCH-LOCK-REMOVE-SUCCESS`: Condition: `.agent/paynless.lock.json` existed and is deleted.
 *   Decision: removes the lock receipt cleanly.
 *   Dependency: `deps.removeFile`.
 *   Outcome: returns `RemovePaynlessLockSuccessReturn` with `{ ok: true, removed: true }`.
 *
 * Branches (`syncLocalExcludeBlock` — trusted form, `params: { mode: "upsert" | "remove" }`, `payload: { repoRoot: string; paths: readonly string[] }`):
 * - `BRANCH-EXCLUDE-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or whitespace-only,
 *   or `params.mode` is `"upsert"` and any path in `payload.paths` fails
 *   {@link ../manifest-contract/manifest-contract.ts} (`normalizeRepoRelativePath`) confinement.
 *   Decision: validates repository root and normalizes/confines every managed exclude entry
 *   before touching disk, surfacing any callee error arm unchanged.
 *   Dependency: `deps.normalizeRepoRelativePath` (when `params.mode === "upsert"`).
 *   Outcome: returns `RepoStateErrorReturn` (`invalidInput` or `manifestContract`).
 * - `BRANCH-EXCLUDE-RESOLVE-FAILURE`: Condition: `deps.runGit` fails or returns an empty path
 *   for `git rev-parse --git-path info/exclude`.
 *   Decision: refuses to guess `.git/info/exclude` and fails closed when git cannot resolve the
 *   repo-local exclude file (supporting clones, worktrees, and submodules).
 *   Dependency: `deps.runGit`.
 *   Outcome: returns `RepoStateErrorReturn` (`excludePathResolutionFailure`).
 * - `BRANCH-EXCLUDE-CORRUPT-MARKERS`: Condition: existing exclude file contains an unmatched
 *   `EXCLUDE_BLOCK_START` or `EXCLUDE_BLOCK_END` marker, reversed markers, or duplicate managed
 *   blocks.
 *   Decision: fails closed without writing so pre-existing user exclude lines are never damaged.
 *   Dependency: `deps.runGit`, `deps.readTextFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`corruptExcludeMarkers`).
 * - `BRANCH-EXCLUDE-IO-FAILURE`: Condition: `deps.readTextFile` (other than `ENOENT`),
 *   `deps.ensureDir`, or `deps.writeTextFile` fails.
 *   Decision: converts filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.runGit`, `deps.readTextFile`, `deps.ensureDir`, `deps.writeTextFile`.
 *   Outcome: returns `RepoStateErrorReturn` (`ioFailure`).
 * - `BRANCH-EXCLUDE-UPSERT-INSERT`: Condition: `params.mode === "upsert"` and the resolved
 *   exclude file is absent (`ENOENT`) or contains no managed Paynless block.
 *   Decision: preserves all existing lines verbatim, appends the start/end marker-delimited UTF-8
 *   block containing deduplicated, lexicographically sorted canonical `path.posix` entries
 *   (Paynless-owned paths, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and
 *   Paynless-created empty folders), and writes the resolved exclude file without touching
 *   `.gitignore`.
 *   Dependency: `deps.normalizeRepoRelativePath`, `deps.runGit`, `deps.readTextFile`,
 *   `deps.ensureDir`, `deps.writeTextFile`.
 *   Outcome: returns `SyncLocalExcludeSuccessReturn` with
 *   `{ ok: true, excludePath, action: "inserted", entryCount }`.
 * - `BRANCH-EXCLUDE-UPSERT-REFRESH`: Condition: `params.mode === "upsert"` and the resolved
 *   exclude file already contains a valid start/end marker-delimited Paynless block.
 *   Decision: computes the updated file replacing only the delimited block with deduplicated,
 *   sorted canonical `path.posix` entries while preserving all surrounding lines verbatim; skips
 *   `deps.writeTextFile` when the resulting content is identical (`action: "unchanged"`), or
 *   writes the updated exclude file (`action: "updated"`) without touching `.gitignore`.
 *   Dependency: `deps.normalizeRepoRelativePath`, `deps.runGit`, `deps.readTextFile`,
 *   `deps.writeTextFile` (only when content changes).
 *   Outcome: returns `SyncLocalExcludeSuccessReturn` with
 *   `{ ok: true, excludePath, action: "updated" | "unchanged", entryCount }`.
 * - `BRANCH-EXCLUDE-REMOVE-ABSENT`: Condition: `params.mode === "remove"` and the resolved
 *   exclude file does not exist (`ENOENT`) or contains no managed Paynless block.
 *   Decision: performs no disk write and returns idempotent no-op success.
 *   Dependency: `deps.runGit`, `deps.readTextFile`.
 *   Outcome: returns `SyncLocalExcludeSuccessReturn` with
 *   `{ ok: true, excludePath, action: "unchanged", entryCount: 0 }`.
 * - `BRANCH-EXCLUDE-REMOVE-SUCCESS`: Condition: `params.mode === "remove"` and the resolved
 *   exclude file contains a valid start/end marker-delimited Paynless block.
 *   Decision: removes only the delimited Paynless block while preserving all pre-existing user
 *   exclude lines verbatim and writes the resolved exclude file without touching `.gitignore`.
 *   Dependency: `deps.runGit`, `deps.readTextFile`, `deps.writeTextFile`.
 *   Outcome: returns `SyncLocalExcludeSuccessReturn` with
 *   `{ ok: true, excludePath, action: "removed", entryCount: 0 }`.
 */
