# Version Upgrade vs. Conflict Staging Collision

- **Kind:** decision
- **Source:** Interactive owner-directed analysis of `src/install-command/install-command.ts`, `src/update-command/update-command.ts`, `src/update-command/update-command.helpers.ts`, `src/conflict-staging/conflict-staging.ts`, `src/repo-state/repo-state.ts`, `src/manifest-contract/manifest-contract.ts`, `src/verify-command/verify-command.ts`, `src/uninstall-command/uninstall-command.ts`, `src/prepack-postpack/prepack-postpack.ts`, and `bin/paynless.mjs`.
- **Blocks:** `src/install-command`, `src/update-command`, `src/manifest-contract`, `src/repo-state`, `src/conflict-staging`, `src/verify-command`, `src/prepack-postpack`, `bin/paynless.mjs`
- **Status:** open
- **Resolution:** Pending owner decision on the proposed resolution below.

## Problem Statement

Two core Paynless features collide whenever Paynless publishes a new version (`v_old` -> `v_new`):

1. **Non-destructive conflict staging (`src/install-command/install-command.ts`, `src/conflict-staging/conflict-staging.ts`):** When `runInstall` encounters an existing file on disk whose raw-byte `SHA-256` differs from `manifest.files[relativePath]`, it leaves the file untouched, writes the incoming bytes to `.agent/incoming/<relativePath>`, creates `docs/owner-queue/paynless-conflict-<kebab-path>.md`, records the path in `lock.conflictedPaths`, and omits it from `lock.files`. `runInstall` does not read any pre-existing `.agent/paynless.lock.json` and unconditionally overwrites it.
2. **Hash-gated `update` (`src/update-command/update-command.ts`, `src/update-command/update-command.helpers.ts`, `bin/paynless.mjs`):** `runUpdate` requires an existing `.agent/paynless.lock.json`, delegates once to `paynless@latest` if the running CLI version differs (`PAYNLESS_UPDATE_DELEGATED=1`), and classifies every path in `manifest.files` via `computeUpdateDiffPlan`:
   - `write` only when `diskDigest === null` (absent), `diskDigest === targetSha256` (already current), or `hasBaseline && diskDigest === lock.files[relativePath]` (unmodified relative to the single stored baseline);
   - `conflict` (`locallyModified` when `hasBaseline` is true; `sharedFileCollision` when `hasBaseline` is false) otherwise, staging the incoming copy into `.agent/incoming/<relativePath>` and writing a new conflict item in `docs/owner-queue/`.

## Analysis: What Happens When the Repo Versions

When Paynless releases `v_new`, six concrete failure modes occur:

1. **Pre-lockfile repos or running `npx paynless install` to upgrade:**
   - If a repo has an older Paynless installation without `.agent/paynless.lock.json`, `npx paynless update` fails closed with `lockNotFound`.
   - Running `npx paynless install` ignores any existing lockfile and compares disk directly against `v_new`'s manifest. Every Paynless file that changed between `v_old` and `v_new` is treated as a colliding user file: left at `v_old` on disk, staged into `.agent/incoming/`, paired with `docs/owner-queue/paynless-conflict-*.md`, and dropped from `lock.files` (breaking future `update`s).
2. **Unchanged upstream files still conflict if the user customized them:**
   - In `computeUpdateDiffPlan` (`src/update-command/update-command.helpers.ts`), suppose a user edited a managed file (such as a rule in `docs/agents/`, `.agent/terminal-guard/allowlist.json`, or `.agent/orchestrate/settings.json`) so `diskDigest = C` while `lock.files[path] = A`.
   - When `v_new` does **not** change that file (`targetSha256 = A`), `diskDigest` matches neither `baseline` nor `targetSha256`, so `update` classifies it as `conflict (locallyModified)` and re-stages `.agent/incoming/<path>` plus a fresh conflict note on every release despite zero upstream change.
3. **Previously conflicted shared files (`AGENTS.md`, `CLAUDE.md`, etc.) conflict on every future update:**
   - Files that conflicted during initial `install` are recorded in `lock.conflictedPaths` and omitted from `lock.files` (`hasBaseline === false`).
   - Even after the user merges them (e.g., via `dropIn`) and deletes `.agent/incoming/` and the conflict notes, every future `npx paynless update` sees `hasBaseline === false && diskDigest !== targetSha256` -> `conflict (sharedFileCollision)` and re-stages them again, even when the upstream file did not change.
4. **Resolved conflicts never advance their baseline:**
   - When a genuine 3-way conflict happens (`baseline = A`, `disk = C`, `incoming = B`), `runUpdate` stages `B` and retains `lock.files[path] = A`.
   - After the user manually merges `B` into `C` (producing `D`), there is no mechanism to advance the recorded upstream baseline from `A` to `B`. As a result, `npx paynless verify` reports `modified` drift permanently and the next release (`v_next`) conflicts again even if `v_next` did not change the file.
5. **Line-ending (`CRLF` vs `LF`) false conflicts:**
   - `hashRawBytes` hashes raw bytes with zero newline normalization. If git checks out text files with `core.autocrlf=true` (common on Windows), `diskDigest !== lock.files[path]` for unmodified text files, causing `update` to classify the entire harness as `locallyModified` and dump it into `.agent/incoming/`.
6. **Removed or renamed files are orphaned across versions:**
   - `runUpdate` only iterates `Object.keys(manifest.files)` and initializes `nextLockFiles` from `{ ...existingLock.files }`. Files deleted or renamed in `v_new` remain on disk and stay permanently in `lock.files` (and deleting them manually causes `verify` to report `missing` drift).

## Current User Update Flow

- **With `.agent/paynless.lock.json`:**
  1. User runs `npx paynless update`. If the cached CLI version differs from `paynless@latest`, `maybeDelegateToLatest` delegates once via `npx --yes paynless@latest update` with `PAYNLESS_UPDATE_DELEGATED=1`.
  2. Managed files whose raw-byte `SHA-256` on disk still matches `lock.files[path]` are overwritten verbatim with `v_new`, and `.agent/paynless.lock.json` (plus `.git/info/exclude` in `--local` mode) is updated.
  3. Any locally customized file, previously conflicted shared file, or line-ending-shifted file is left untouched and staged under `.agent/incoming/<path>` with a new `docs/owner-queue/paynless-conflict-<kebab-path>.md` item—even if `v_new` made zero changes to that file.
  4. The user must manually diff/merge `.agent/incoming/` into their repo and delete `.agent/incoming/` and the conflict notes, with no way to clear the stale lockfile baseline afterward.
- **Without `.agent/paynless.lock.json` (pre-lockfile repo) or via `npx paynless install`:**
  - `npx paynless update` fails closed (`lockNotFound`).
  - `npx paynless install` leaves every changed `v_old` file in place and stages every changed `v_new` file into `.agent/incoming/`.

## Proposed Resolution

**Target requirements:**
- Update any older Paynless version to a newer version without collision or extra work for the user.
- Preserve any manual changes a user made to files in their own repo that do not come from any prior Paynless version (e.g., user-modified rules or repo-specific configs).

### 1. Ship an Append-Only Historical Digest Index
- Include a compact, offline, append-only map of `relativePath -> readonly string[]` (every raw-byte `SHA-256`—and LF-normalized `SHA-256` for UTF-8 text files—ever shipped for that path across all prior Paynless releases, including pre-lockfile commits and retired paths) in `paynless-manifest.json` (`knownHashes`) or a companion `paynless-history.json`.
- **Shared classification rule (for both `update` and `install`):**
  - `diskDigest === targetSha256` -> already current (record in `lock.files`, no write needed).
  - `diskDigest === null` -> write new file verbatim.
  - `diskDigest` matches `lock.files[path]` **or** any digest in `knownHashes[path]` (raw-byte or LF-normalized for text files) -> unmodified file from a prior Paynless version -> **overwrite directly with `v_new`**, record `lock.files[path] = targetSha256`, zero conflict and zero `.agent/incoming/` staging.
  - Otherwise (`diskDigest` matches neither `v_new` nor any prior Paynless version) -> contains manual user changes -> **never overwrite**.

### 2. Suppress False Conflicts on Unchanged Upstream Files
- Extend `PaynlessLock` (`schemaVersion: 2`, retaining backward-compatible parsing of `schemaVersion: 1`) to track the last upstream digest seen/reconciled for customized or shared files (e.g., `upstreamDigests: Record<string, string>`).
- When a file on disk is user-modified (not equal to `targetSha256` and not in `knownHashes[path]`):
  - If `targetSha256 === lastRecordedUpstreamSha256` (upstream did **not** change this file between versions) -> **preserve the user's file silently** without staging `.agent/incoming/<path>` or writing a conflict item, and report it as preserved (`local changes, unchanged upstream`).
  - Only when `targetSha256 !== lastRecordedUpstreamSha256` (genuine 3-way conflict: user modified the file and `v_new` also changed it) -> leave disk untouched and stage `.agent/incoming/<path>` plus `docs/owner-queue/paynless-conflict-<kebab-path>.md`.

### 3. Unify `install` and `update` on Existing Repos
- **`runInstall`:** If `.agent/paynless.lock.json` already exists, either delegate to the update flow (preserving `local` mode, `createdDirs`, and baselines) or refuse and direct the user to `npx paynless update`. When no lockfile exists (pre-lockfile Paynless repo), consult `knownHashes` so unmodified files from any prior Paynless version upgrade cleanly in place while user-owned/user-edited files are preserved and staged to `.agent/incoming/`.
- **`runUpdate`:** If `.agent/paynless.lock.json` is absent but the repo contains files matching `knownHashes`, bootstrap `.agent/paynless.lock.json` from `knownHashes` rather than failing closed with `lockNotFound`.

### 4. Clean Up Removed or Renamed Files Across Versions
- For any path present in `existingLock.files` (or listed as a retired path in `knownHashes`) that is absent from `v_new`'s `manifest.files`:
  - If the on-disk file matches `existingLock.files[path]` or any digest in `knownHashes[path]`, delete it automatically and remove it from `lock.files`.
  - If the on-disk file was manually modified by the user, preserve it on disk, remove it from `lock.files`, and report it as preserved.

### 5. Line-Ending Resilience & Conflict Reconciliation
- **LF-normalized fallback for text files:** Compare LF-normalized (`\r\n` -> `\n`) `SHA-256` alongside raw-byte `SHA-256` when checking `lock.files[path]` and `knownHashes[path]`, preventing `core.autocrlf=true` checkouts from triggering false conflicts.
- **Advancing upstream baseline after manual merge:** Provide a clean way to advance a resolved file's recorded `upstreamSha256` to `v_new`'s `targetSha256` (either via a dedicated `npx paynless resolve <path>` / `accept` command or automatically on the next `update` once `.agent/incoming/<path>` and its conflict note have been removed), so resolved files stop failing `verify` and only re-conflict if a future release changes them again.

## Open Decisions for Owner

1. **History index storage:** Store `knownHashes` inside `paynless-manifest.json` (bumping `ManifestSchemaVersion` to `2`) or in a separate tracked file (e.g., `paynless-history.json`) updated on each release?
2. **`install` on an already-installed repo:** When `.agent/paynless.lock.json` already exists, should `npx paynless install` delegate to `update` automatically or fail closed and direct the user to `npx paynless update`?
3. **Conflict reconciliation mechanism:** Should advancing a resolved conflict's `upstreamSha256` happen via an explicit CLI verb (`npx paynless resolve`), automatically during `update` once `.agent/incoming/<path>` is deleted, or both?
4. **History backfill scope:** Should the initial `knownHashes` backfill cover only published npm tags (`v0.1.0`..`v0.1.2`) or also pre-CLI git commits on `main` that users may have copied/cloned?
