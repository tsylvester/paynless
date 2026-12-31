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
