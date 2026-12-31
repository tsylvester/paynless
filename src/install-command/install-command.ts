/**
 * @module install-command
 * Standard `install` and `--local` installation routine (`lifecycle-and-state` /
 * `install-command`, standalone module, exports `install-command`) inside root package
 * `paynless`.
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`)
 * - {@link ../conflict-staging/conflict-staging.ts} (`src/conflict-staging`)
 *
 * Requirements:
 * - `TR-CMD-1`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Install Policy & Contract (`TR-CMD-1`, `TR-MOD-1`, `TR-VER-1`):
 * - Manifest loading: reads `<packageRoot>/paynless-manifest.json` as UTF-8 text and validates
 *   it through {@link ../manifest-contract/manifest-contract.ts} before any consumer disk
 *   mutation.
 * - Six empty scaffolds: ensures every directory in `manifest.emptyDirs` (`docs/background/`,
 *   `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`,
 *   `.agent/worktrees/`) exists under `payload.repoRoot`, recording every newly created
 *   directory in `createdDirs`.
 * - Raw-byte copying and conflict staging: for each allowlisted path in `manifest.files`,
 *   reads raw bytes from `<packageRoot>/<relativePath>`, verifies its raw-byte `SHA-256`
 *   digest via {@link ../manifest-contract/manifest-contract.ts} against the manifest digest,
 *   and compares against `<repoRoot>/<relativePath>`:
 *   - absent (`ENOENT`) or `SHA-256`-identical target files are written verbatim as raw bytes
 *     (`0` CRLF conversion, `100%` raw-byte `SHA-256` match) and recorded in `lock.files`;
 *   - pre-existing target files with a differing raw-byte `SHA-256` are left untouched (`0`
 *     overwrites or three-way auto-merges) and staged through
 *     {@link ../conflict-staging/conflict-staging.ts} into `.agent/incoming/<relativePath>`
 *     with an open conflict item at `docs/owner-queue/paynless-conflict-<kebab-path>.md`,
 *     recording the target path in `lock.conflictedPaths` and the conflict item path and its
 *     raw-byte `SHA-256` in `lock.conflictFiles`.
 * - Mode-aware `.gitkeep` creation (`REQ-3`):
 *   - in standard mode (`params.local === false`), writes an empty 0-byte `.gitkeep` file
 *     inside each newly created git-tracked `docs/` scaffold (`docs/background/`,
 *     `docs/planning/`, `docs/research/`, `docs/owner-queue/`) that remains empty after
 *     conflict staging (so `docs/owner-queue/` receives `.gitkeep` only when zero conflict
 *     items were written into it) and records each canonical `path.posix` `.gitkeep` path in
 *     `lock.gitkeepPaths`;
 *   - in `--local` mode (`params.local === true`), writes zero `.gitkeep` files
 *     (`lock.gitkeepPaths` is `[]`).
 * - Lock persistence and `--local` exclude synchronization (`REQ-6`): persists
 *   `.agent/paynless.lock.json` (`schemaVersion: 1`) through
 *   {@link ../repo-state/repo-state.ts}. When `params.local === true`, also invokes
 *   {@link ../repo-state/repo-state.ts} in `"upsert"` mode to write the delimited
 *   `git rev-parse --git-path info/exclude` block listing every Paynless-owned path (installed
 *   files, `.agent/paynless.lock.json`, `.agent/incoming/` when conflicts are staged, exact
 *   `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths, and Paynless-created empty
 *   folders) without touching `.gitignore`.
 * - Module & error discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under
 *   `src/install-command` with `0` barrel re-exports, standalone `(deps, params, payload)`
 *   signature holding only narrow called handles in `deps`, typed input and output objects
 *   across every call (no bare primitive payloads or returned callbacks), typed two-arm return
 *   (`InstallCommandSuccessReturn | InstallCommandErrorReturn`) without throwing across module
 *   boundaries, callee errors surfaced unchanged in distinguishing module-noun variants
 *   (`manifestContract`, `conflictStaging`, `repoState`), and deterministic `node --test`
 *   verification via injected `deps`.
 *
 * Rationale: Keeping manifest loading, scaffold creation, mode-aware `.gitkeep` handling,
 * verbatim raw-byte copying, conflict staging delegation, lock persistence, and `--local`
 * exclude synchronization in one flat command folder preserves the one-folder-per-CLI-verb
 * boundary while delegating manifest validation, conflict staging, and repository state I/O
 * exclusively to their owning modules.
 *
 * Branches (`runInstall` — trusted form, `params: { local: boolean }`, `payload: { repoRoot: string; packageRoot: string }`):
 * - `BRANCH-INSTALL-INVALID-INPUT`: Condition: `payload.repoRoot` or `payload.packageRoot` is
 *   empty or whitespace-only.
 *   Decision: input guard refuses missing repository root or package root before any disk read
 *   or mutation.
 *   Dependency: none.
 *   Outcome: returns `InstallCommandErrorReturn` (`invalidInput`).
 * - `BRANCH-INSTALL-MANIFEST-READ-FAILURE`: Condition: `deps.readTextFile` fails while reading
 *   `<packageRoot>/paynless-manifest.json`.
 *   Decision: converts the filesystem read failure into a typed error arm without throwing or
 *   mutating the consumer repository.
 *   Dependency: `deps.readTextFile`.
 *   Outcome: returns `InstallCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-INSTALL-MANIFEST-INVALID`: Condition: `deps.parseReleaseManifest` returns a
 *   `ManifestContractErrorReturn` for the loaded `paynless-manifest.json` text.
 *   Decision: fails closed before any consumer disk mutation and carries the callee error
 *   unchanged.
 *   Dependency: `deps.readTextFile`, `deps.parseReleaseManifest`.
 *   Outcome: returns `InstallCommandErrorReturn` (`manifestContract`, carrying
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-INSTALL-SCAFFOLD-IO-FAILURE`: Condition: checking existence (`deps.pathExists`) or
 *   creating (`deps.ensureDir`) any missing directory among the six empty scaffolds in
 *   `manifest.emptyDirs` fails.
 *   Decision: converts the scaffold filesystem failure into a typed error arm without throwing.
 *   Dependency: `deps.pathExists`, `deps.ensureDir`.
 *   Outcome: returns `InstallCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-INSTALL-SOURCE-READ-OR-HASH-FAILURE`: Condition: reading raw bytes of an
 *   allowlisted asset under `<packageRoot>/<relativePath>` via `deps.readFileBytes` fails,
 *   `deps.hashRawBytes` returns a `ManifestContractErrorReturn`, or the computed raw-byte
 *   `SHA-256` digest does not equal `manifest.files[relativePath]`.
 *   Decision: refuses unreadable or corrupted package assets fail-closed, surfacing any
 *   `hashRawBytes` error unchanged.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`.
 *   Outcome: returns `InstallCommandErrorReturn` (`ioFailure`, `manifestContract`, or
 *   `packageSourceMismatch`).
 * - `BRANCH-INSTALL-COPY-ABSENT-OR-IDENTICAL`: Condition: for an allowlisted path in
 *   `manifest.files`, `<repoRoot>/<relativePath>` is absent (`ENOENT`) or exists with a
 *   raw-byte `SHA-256` from `deps.hashRawBytes` equal to `manifest.files[relativePath]`.
 *   Decision: ensures the parent directory via `deps.ensureDir`, writes raw bytes verbatim
 *   (`0` CRLF conversion) via `deps.writeFileBytes`, and records `<relativePath> -> digest` in
 *   the lock `files` map and `installedFiles`.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.ensureDir`,
 *   `deps.writeFileBytes`.
 *   Outcome: installs the file verbatim (`100%` raw-byte `SHA-256` match) and continues to the
 *   next manifest entry.
 * - `BRANCH-INSTALL-TARGET-IO-OR-HASH-FAILURE`: Condition: reading an existing consumer file
 *   (`deps.readFileBytes` failing with an error other than `ENOENT`), hashing it
 *   (`deps.hashRawBytes`), creating its parent directory (`deps.ensureDir`), or writing its
 *   raw bytes (`deps.writeFileBytes`) fails.
 *   Decision: converts filesystem failure into `ioFailure` or carries the `hashRawBytes` error
 *   unchanged without throwing.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.ensureDir`,
 *   `deps.writeFileBytes`.
 *   Outcome: returns `InstallCommandErrorReturn` (`ioFailure` or `manifestContract`).
 * - `BRANCH-INSTALL-STAGE-CONFLICT`: Condition: `<repoRoot>/<relativePath>` already exists
 *   and its raw-byte `SHA-256` from `deps.hashRawBytes` differs from
 *   `manifest.files[relativePath]`, and `deps.stageConflict` succeeds.
 *   Decision: leaves `<repoRoot>/<relativePath>` untouched (`0` overwrites or auto-merges),
 *   delegates staging to `deps.stageConflict` with `sourceCommand: "install"` and
 *   `packageVersion: manifest.packageVersion`, and records `relativePath` in
 *   `conflictedPaths` plus `conflictItemPath -> conflictItemSha256` in `conflictFiles`.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.stageConflict`.
 *   Outcome: stages incoming raw bytes under `.agent/incoming/<relativePath>` with an open
 *   conflict item at `docs/owner-queue/paynless-conflict-<kebab-path>.md` and continues.
 * - `BRANCH-INSTALL-CONFLICT-STAGE-FAILURE`: Condition: `<repoRoot>/<relativePath>` differs
 *   from `manifest.files[relativePath]` and `deps.stageConflict` returns a
 *   `StageConflictError`.
 *   Decision: fails closed without modifying the consumer target file and carries the callee
 *   error unchanged.
 *   Dependency: `deps.readFileBytes`, `deps.hashRawBytes`, `deps.stageConflict`.
 *   Outcome: returns `InstallCommandErrorReturn` (`conflictStaging`, carrying
 *   `StageConflictError` unchanged).
 * - `BRANCH-INSTALL-GITKEEP-STANDARD`: Condition: `params.local` is `false` and one or more
 *   newly created git-tracked `docs/` scaffolds (`docs/background/`, `docs/planning/`,
 *   `docs/research/`, `docs/owner-queue/`) remain empty after file installation and conflict
 *   staging.
 *   Decision: writes an empty 0-byte `.gitkeep` file inside each such newly created empty
 *   `docs/` scaffold via `deps.writeFileBytes` and records each canonical `path.posix`
 *   `.gitkeep` path in `lock.gitkeepPaths`.
 *   Dependency: `deps.writeFileBytes`.
 *   Outcome: creates mode-aware `.gitkeep` files for git tracking of newly created empty
 *   `docs/` scaffolds and records them in `gitkeepPaths`.
 * - `BRANCH-INSTALL-GITKEEP-IO-FAILURE`: Condition: `params.local` is `false` and
 *   `deps.writeFileBytes` fails while writing `.gitkeep` inside a newly created empty `docs/`
 *   scaffold.
 *   Decision: converts the filesystem write failure into a typed error arm without throwing.
 *   Dependency: `deps.writeFileBytes`.
 *   Outcome: returns `InstallCommandErrorReturn` (`ioFailure`).
 * - `BRANCH-INSTALL-GITKEEP-LOCAL-SKIP`: Condition: `params.local` is `true`.
 *   Decision: writes zero `.gitkeep` files in any scaffold directory and keeps
 *   `lock.gitkeepPaths` empty (`[]`).
 *   Dependency: none.
 *   Outcome: leaves all newly created scaffold directories free of `.gitkeep` files in
 *   `--local` mode.
 * - `BRANCH-INSTALL-LOCK-WRITE-FAILURE`: Condition: `deps.writePaynlessLock` returns a
 *   `RepoStateErrorReturn` while persisting `.agent/paynless.lock.json`.
 *   Decision: fails closed and carries the callee error unchanged.
 *   Dependency: `deps.writePaynlessLock`.
 *   Outcome: returns `InstallCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-INSTALL-LOCAL-EXCLUDE-FAILURE`: Condition: `params.local` is `true` and
 *   `deps.syncLocalExcludeBlock` (invoked with `params: { mode: "upsert" }`) returns a
 *   `RepoStateErrorReturn`.
 *   Decision: fails closed without touching `.gitignore` and carries the callee error
 *   unchanged.
 *   Dependency: `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `InstallCommandErrorReturn` (`repoState`, carrying `RepoStateErrorReturn`
 *   unchanged).
 * - `BRANCH-INSTALL-SUCCESS-STANDARD`: Condition: `params.local` is `false`; manifest loaded
 *   and validated, six empty scaffolds ensured, all allowlisted files copied verbatim or
 *   staged as conflicts, mode-aware `.gitkeep` files written for newly created empty `docs/`
 *   scaffolds, and `.agent/paynless.lock.json` persisted via `deps.writePaynlessLock`.
 *   Decision: skips `deps.syncLocalExcludeBlock` and assembles the standard install result
 *   object.
 *   Dependency: `deps.readTextFile`, `deps.parseReleaseManifest`, `deps.pathExists`,
 *   `deps.ensureDir`, `deps.readFileBytes`, `deps.hashRawBytes`, `deps.writeFileBytes`,
 *   `deps.stageConflict` (when conflicts occur), `deps.writePaynlessLock`.
 *   Outcome: returns `InstallCommandSuccessReturn` with `{ ok: true, local: false,
 *   packageVersion, installedFiles, conflictedPaths, conflictFiles, createdDirs, gitkeepPaths,
 *   lockPath, excludeResult: null }`.
 * - `BRANCH-INSTALL-SUCCESS-LOCAL`: Condition: `params.local` is `true`; manifest loaded and
 *   validated, six empty scaffolds ensured with zero `.gitkeep` files, all allowlisted files
 *   copied verbatim or staged as conflicts, `.agent/paynless.lock.json` persisted with
 *   `local: true`, and `deps.syncLocalExcludeBlock` succeeds in `"upsert"` mode over every
 *   Paynless-owned path (installed files, `.agent/paynless.lock.json`, `.agent/incoming/` when
 *   conflicts exist, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths, and
 *   Paynless-created empty folders) without touching `.gitignore`.
 *   Decision: assembles the `--local` install result object including the exclude
 *   synchronization summary.
 *   Dependency: `deps.readTextFile`, `deps.parseReleaseManifest`, `deps.pathExists`,
 *   `deps.ensureDir`, `deps.readFileBytes`, `deps.hashRawBytes`, `deps.writeFileBytes`,
 *   `deps.stageConflict` (when conflicts occur), `deps.writePaynlessLock`,
 *   `deps.syncLocalExcludeBlock`.
 *   Outcome: returns `InstallCommandSuccessReturn` with `{ ok: true, local: true,
 *   packageVersion, installedFiles, conflictedPaths, conflictFiles, createdDirs,
 *   gitkeepPaths: [], lockPath, excludeResult }`.
 */
