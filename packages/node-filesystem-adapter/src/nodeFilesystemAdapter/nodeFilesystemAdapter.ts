/**
 * @module nodeFilesystemAdapter
 * Exported `NodeFilesystemAdapterPort` entry implementing `FilesystemPort` over
 * {@link nodeFsSettings}, {@link confineTargetPath},
 * {@link @paynless/filesystem-boundary-port/filesystem-types}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Surface:
 * - Adapter factory (`createNodeFilesystemAdapter`) admitting settings through
 *   `admitNodeFsSettings` (`targetRoot`, `chmodReadonly` defaulting to `false`,
 *   `maxFileBytes`) and returning either a pre-run
 *   `NodeFsSettingsConfigurationError` refusal or a `NodeFilesystemAdapterPort`
 *   instance implementing `FilesystemPort` on Node.js `>= 22.18.0` ESM
 *   (`node:fs/promises`, `node:path`) with zero runtime third-party npm
 *   dependencies and all Node/OS primitives kept private behind the adapter.
 * - Opaque adapter member error (`NodeFilesystemMemberError`) attached as the
 *   opaque member error source on every `FilesystemPort` failure outcome so
 *   concrete Node/OS error details remain recoverable by callers naming this
 *   adapter without leaking vendor or OS error types across the port boundary.
 * - Optional structural telemetry observer interface
 *   (`NodeFilesystemTelemetryObserver`) defaulting to a no-op observer in
 *   production code, keeping `@paynless/telemetry-capture` strictly
 *   `devDependencies`-only while allowing `node --test` contract suites to
 *   prove port conformance and adapter instrumentation via
 *   `runFilesystemPortContractSuite` and `InMemoryTelemetryCapture`.
 *
 * Instrumentation:
 * - Every `FilesystemPort` operation executes inside a timestamped span
 *   carrying the operation identifier, port identifier
 *   (`NodeFilesystemAdapterPort`), and admitted `targetRoot` identifier.
 * - Every outcome emits a timestamped structured event inside that span:
 *   success events carry the operation identifier and `ok` outcome; error
 *   events carry the typed `FilesystemPort` disposition (`not-found`,
 *   `path-escape`, `permission-denied`, `io-error`, `invalid-path`) and
 *   refusal detail rendered as identifiers; reached file-size bounds emit a
 *   structured event naming `maxFileBytes` as the governing setting.
 *
 * Requirements:
 * - `REQ-M1-NFA-01`
 * - `REQ-M1-NFA-02`
 * - `REQ-M1-NFA-03`
 * - `REQ-M1-NFA-04`
 * - `REQ-M1-NFA-05`
 *
 * Branches (`createNodeFilesystemAdapter`):
 * - `BRANCH-ADAPTER-SETTINGS-REFUSED`: Condition: `rawSettings` fails
 *   pre-fold settings admission in `admitNodeFsSettings` (malformed document,
 *   invalid `targetRoot`, or out-of-bounds `maxFileBytes`). Decision: refuses
 *   adapter construction before touching any OS or filesystem primitive.
 *   Dependency: `nodeFsSettings.admitNodeFsSettings`. Outcome: returns
 *   `{ ok: false, error }` carrying `NodeFsSettingsConfigurationError`.
 * - `BRANCH-ADAPTER-CREATED`: Condition: `rawSettings` passes
 *   `admitNodeFsSettings` with valid `targetRoot`, `chmodReadonly` (defaulting
 *   to `false`), and bounded `maxFileBytes`, and optional telemetry observer is
 *   omitted or structurally valid. Decision: binds admitted `NodeFsSettings`,
 *   private `node:fs/promises` / `node:path` primitives, and the telemetry
 *   observer (no-op when omitted) into an immutable `NodeFilesystemAdapterPort`
 *   implementing `FilesystemPort`. Dependency:
 *   `nodeFsSettings.admitNodeFsSettings`. Outcome: returns `{ ok: true, value }`
 *   carrying `NodeFilesystemAdapterPort`.
 *
 * Branches (`readText`):
 * - `BRANCH-READ-TEXT-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: false`) rejects `rawPath` for malformed input,
 *   absolute/traversal/symlink escape, or canonical resolution error. Decision:
 *   maps `invalidPath` to `invalid-path`, `pathEscape` to `path-escape`, and
 *   `resolutionError` to `not-found` (`ENOENT`), `permission-denied`
 *   (`EACCES`/`EPERM`), or `io-error`, wrapping the cause in
 *   `NodeFilesystemMemberError` and emitting the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-TEXT-SIZE-BOUND-EXCEEDED`: Condition: path confinement
 *   succeeds and pre-read host `stat` reports a file byte size strictly
 *   greater than `settings.maxFileBytes`. Decision: refuses the read before
 *   buffering file bytes into memory and emits both the bound-reached
 *   structured event naming `maxFileBytes` and the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.stat`. Outcome: returns typed `FilesystemPort`
 *   failure with `io-error` disposition, refusal detail naming `maxFileBytes`,
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-TEXT-OS-ERROR`: Condition: path confinement succeeds and
 *   host `stat` or `readFile` fails with a Node/OS error (`ENOENT`,
 *   `EACCES`/`EPERM`, `EISDIR`, or other I/O failure). Decision: maps `ENOENT`
 *   to `not-found`, `EACCES`/`EPERM` to `permission-denied`, and other OS
 *   errors to `io-error`, wrapping the host error in
 *   `NodeFilesystemMemberError` and emitting the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.stat`, private `node:fs/promises.readFile`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-TEXT-SUCCESS`: Condition: path confinement succeeds, host
 *   `stat` reports a regular file with byte size `<= settings.maxFileBytes`,
 *   and UTF-8 `readFile` succeeds. Decision: normalizes line endings (`\r\n`
 *   and `\r` to `\n`) and emits the success outcome event in the operation
 *   span. Dependency: `confineTargetPath.confineTargetPath`, private
 *   `node:fs/promises.stat`, private `node:fs/promises.readFile`. Outcome:
 *   returns LF-normalized UTF-8 text payload paired with the normalized POSIX
 *   repo-relative path.
 *
 * Branches (`readBinary`):
 * - `BRANCH-READ-BINARY-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: false`) rejects `rawPath`. Decision: maps
 *   confinement errors to `invalid-path`, `path-escape`, `not-found`,
 *   `permission-denied`, or `io-error`, wraps the cause in
 *   `NodeFilesystemMemberError`, and emits the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-BINARY-SIZE-BOUND-EXCEEDED`: Condition: path confinement
 *   succeeds and pre-read host `stat` reports a file byte size strictly
 *   greater than `settings.maxFileBytes`. Decision: refuses the read before
 *   buffering file bytes into memory and emits both the bound-reached
 *   structured event naming `maxFileBytes` and the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.stat`. Outcome: returns typed `FilesystemPort`
 *   failure with `io-error` disposition, refusal detail naming `maxFileBytes`,
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-BINARY-OS-ERROR`: Condition: path confinement succeeds and
 *   host `stat` or `readFile` fails with a Node/OS error. Decision: maps
 *   `ENOENT` to `not-found`, `EACCES`/`EPERM` to `permission-denied`, and
 *   other OS errors to `io-error`, wrapping the host error in
 *   `NodeFilesystemMemberError` and emitting the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.stat`, private `node:fs/promises.readFile`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-READ-BINARY-SUCCESS`: Condition: path confinement succeeds, host
 *   `stat` reports a regular file with byte size `<= settings.maxFileBytes`,
 *   and binary `readFile` succeeds. Decision: returns raw bytes unchanged and
 *   emits the success outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.stat`,
 *   private `node:fs/promises.readFile`. Outcome: returns `Uint8Array`
 *   payload paired with the normalized POSIX repo-relative path.
 *
 * Branches (`writeTextAtomic`):
 * - `BRANCH-WRITE-TEXT-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: false`) rejects `rawPath`. Decision: maps
 *   confinement errors to `invalid-path`, `path-escape`, `not-found`,
 *   `permission-denied`, or `io-error`, wraps the cause in
 *   `NodeFilesystemMemberError`, and emits the error outcome event in the
 *   operation span without creating parent directories or temporary files.
 *   Dependency: `confineTargetPath.confineTargetPath`. Outcome: returns typed
 *   `FilesystemPort` failure with mapped disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-WRITE-TEXT-SIZE-BOUND-EXCEEDED`: Condition: path confinement
 *   succeeds and LF-normalized UTF-8 payload byte length strictly exceeds
 *   `settings.maxFileBytes`. Decision: refuses the write before creating any
 *   directory or temporary file and emits both the bound-reached structured
 *   event naming `maxFileBytes` and the error outcome event in the operation
 *   span. Dependency: `confineTargetPath.confineTargetPath`. Outcome: returns
 *   typed `FilesystemPort` failure with `io-error` disposition, refusal detail
 *   naming `maxFileBytes`, and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-WRITE-TEXT-ATOMIC-IO-ERROR`: Condition: path confinement and
 *   size-bound check succeed, and creating confined parent directories,
 *   writing the sibling temporary file, atomically renaming the temporary file
 *   onto the target path, or applying opted-in `chmod` fails with a Node/OS
 *   error. Decision: best-effort unlinks any leftover sibling temporary file,
 *   maps `EACCES`/`EPERM` to `permission-denied` and other OS errors to
 *   `io-error`, wraps the host error in `NodeFilesystemMemberError`, and emits
 *   the error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.mkdir`,
 *   private `node:fs/promises.writeFile`, private `node:fs/promises.rename`,
 *   private `node:fs/promises.unlink`, private `node:fs/promises.chmod`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-WRITE-TEXT-SUCCESS-DEFAULT-WRITABLE`: Condition: path
 *   confinement and size-bound check succeed, atomic sibling-temp-file write
 *   and rename succeed, and effective `chmodReadonly`
 *   (`writeOptions?.chmodReadonly ?? settings.chmodReadonly`) is `false`.
 *   Decision: leaves OS `readonly` attributes unset so Windows NTFS worktrees
 *   remain clean and operable (`LIMIT-02`), and emits the success outcome
 *   event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.mkdir`,
 *   private `node:fs/promises.writeFile`, private `node:fs/promises.rename`.
 *   Outcome: returns write confirmation carrying the normalized POSIX
 *   repo-relative path and written LF byte length.
 * - `BRANCH-WRITE-TEXT-SUCCESS-CHMOD-READONLY`: Condition: path confinement
 *   and size-bound check succeed, atomic sibling-temp-file write and rename
 *   succeed, and effective `chmodReadonly`
 *   (`writeOptions?.chmodReadonly ?? settings.chmodReadonly`) is `true`.
 *   Decision: applies OS `readonly` mode (`0o444`) to the renamed target file
 *   and emits the success outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.mkdir`,
 *   private `node:fs/promises.writeFile`, private `node:fs/promises.rename`,
 *   private `node:fs/promises.chmod`. Outcome: returns write confirmation
 *   carrying the normalized POSIX repo-relative path and written LF byte
 *   length.
 *
 * Branches (`exists`):
 * - `BRANCH-EXISTS-CONFINEMENT-REFUSED`: Condition: `confineTargetPath` (with
 *   `allowTargetRoot: true`) rejects `rawPath`. Decision: maps confinement
 *   errors to `invalid-path`, `path-escape`, `not-found`, `permission-denied`,
 *   or `io-error`, wraps the cause in `NodeFilesystemMemberError`, and emits
 *   the error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`. Outcome: returns typed
 *   `FilesystemPort` failure with mapped disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-EXISTS-ABSENT`: Condition: path confinement succeeds and host
 *   `stat` reports `ENOENT`. Decision: records absent existence state without
 *   raising an error and emits the success outcome event in the operation
 *   span. Dependency: `confineTargetPath.confineTargetPath`, private
 *   `node:fs/promises.stat`. Outcome: returns absence output (`exists: false`)
 *   paired with the normalized POSIX repo-relative path.
 * - `BRANCH-EXISTS-OS-ERROR`: Condition: path confinement succeeds and host
 *   `stat` fails with a non-`ENOENT` Node/OS error. Decision: maps
 *   `EACCES`/`EPERM` to `permission-denied` and other OS errors to `io-error`,
 *   wraps the host error in `NodeFilesystemMemberError`, and emits the error
 *   outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.stat`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-EXISTS-PRESENT`: Condition: path confinement succeeds and host
 *   `stat` confirms an existing file or directory beneath `targetRoot` (or
 *   `targetRoot` itself). Decision: records present existence state and emits
 *   the success outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.stat`.
 *   Outcome: returns existence output (`exists: true`) paired with the
 *   normalized POSIX repo-relative path.
 *
 * Branches (`stat`):
 * - `BRANCH-STAT-CONFINEMENT-REFUSED`: Condition: `confineTargetPath` (with
 *   `allowTargetRoot: true`) rejects `rawPath`. Decision: maps confinement
 *   errors to `invalid-path`, `path-escape`, `not-found`, `permission-denied`,
 *   or `io-error`, wraps the cause in `NodeFilesystemMemberError`, and emits
 *   the error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`. Outcome: returns typed
 *   `FilesystemPort` failure with mapped disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-STAT-NOT-FOUND`: Condition: path confinement succeeds and host
 *   `stat` reports `ENOENT`. Decision: fails closed on missing entry, maps
 *   `ENOENT` to `not-found`, wraps the host error in
 *   `NodeFilesystemMemberError`, and emits the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.stat`. Outcome: returns typed `FilesystemPort`
 *   failure with `not-found` disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-STAT-OS-ERROR`: Condition: path confinement succeeds and host
 *   `stat` fails with a non-`ENOENT` Node/OS error. Decision: maps
 *   `EACCES`/`EPERM` to `permission-denied` and other OS errors to `io-error`,
 *   wraps the host error in `NodeFilesystemMemberError`, and emits the error
 *   outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.stat`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-STAT-PRESENT`: Condition: path confinement succeeds and host
 *   `stat` returns metadata for an existing file or directory beneath
 *   `targetRoot` (or `targetRoot` itself). Decision: projects host metadata
 *   into application stat fields (entry kind, `sizeBytes`, and `readonly`
 *   state) and emits the success outcome event in the operation span.
 *   Dependency: `confineTargetPath.confineTargetPath`, private
 *   `node:fs/promises.stat`. Outcome: returns populated stat metadata paired
 *   with the normalized POSIX repo-relative path.
 *
 * Branches (`listDirectoryRecursive`):
 * - `BRANCH-LIST-DIR-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: true`) rejects the starting `rawPath`. Decision:
 *   maps confinement errors to `invalid-path`, `path-escape`, `not-found`,
 *   `permission-denied`, or `io-error`, wraps the cause in
 *   `NodeFilesystemMemberError`, and emits the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-LIST-DIR-SYMLINK-ESCAPE`: Condition: starting directory
 *   confinement succeeds, and recursive traversal encounters a symbolic link
 *   whose canonical target escapes `settings.targetRoot` or forms a symlink
 *   loop when checked via `confineTargetPath`. Decision: refuses traversal
 *   outside `targetRoot` immediately, wraps the confinement failure in
 *   `NodeFilesystemMemberError`, and emits the error outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.readdir`. Outcome: returns typed
 *   `FilesystemPort` failure with `path-escape` disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-LIST-DIR-OS-ERROR`: Condition: starting directory confinement
 *   succeeds and `readdir` fails with a Node/OS error (`ENOENT`, `ENOTDIR`,
 *   `EACCES`/`EPERM`, or other I/O error). Decision: maps `ENOENT` to
 *   `not-found`, `EACCES`/`EPERM` to `permission-denied`, and other OS errors
 *   to `io-error`, wraps the host error in `NodeFilesystemMemberError`, and
 *   emits the error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.readdir`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-LIST-DIR-SUCCESS`: Condition: starting directory confinement
 *   succeeds and recursive enumeration completes with every entry confined
 *   inside `settings.targetRoot`. Decision: normalizes every entry path to
 *   POSIX repo-relative form, sorts entries lexicographically for
 *   deterministic cross-platform ordering, and emits the success outcome event
 *   in the operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.readdir`. Outcome: returns deterministic sorted
 *   list of normalized POSIX repo-relative entry paths.
 *
 * Branches (`deleteFile`):
 * - `BRANCH-DELETE-FILE-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: false`) rejects `rawPath` (including any attempt
 *   to delete `targetRoot` itself). Decision: maps confinement errors to
 *   `invalid-path`, `path-escape`, `not-found`, `permission-denied`, or
 *   `io-error`, wraps the cause in `NodeFilesystemMemberError`, and emits the
 *   error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`. Outcome: returns typed
 *   `FilesystemPort` failure with mapped disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-DELETE-FILE-OS-ERROR`: Condition: path confinement succeeds and
 *   host `unlink` fails with a Node/OS error (`ENOENT`, `EACCES`/`EPERM`,
 *   `EISDIR`, or other I/O error). Decision: maps `ENOENT` to `not-found`,
 *   `EACCES`/`EPERM` to `permission-denied`, and other OS errors to `io-error`,
 *   wraps the host error in `NodeFilesystemMemberError`, and emits the error
 *   outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.unlink`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-DELETE-FILE-SUCCESS`: Condition: path confinement succeeds and
 *   host `unlink` removes the confined retired file strictly beneath
 *   `settings.targetRoot`. Decision: emits the success outcome event in the
 *   operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.unlink`. Outcome: returns deletion confirmation
 *   carrying the normalized POSIX repo-relative path.
 *
 * Branches (`pruneEmptyDirectories`):
 * - `BRANCH-PRUNE-DIRS-CONFINEMENT-REFUSED`: Condition: `confineTargetPath`
 *   (with `allowTargetRoot: false`) rejects `rawPath` (including any attempt
 *   to prune `targetRoot` itself). Decision: maps confinement errors to
 *   `invalid-path`, `path-escape`, `not-found`, `permission-denied`, or
 *   `io-error`, wraps the cause in `NodeFilesystemMemberError`, and emits the
 *   error outcome event in the operation span. Dependency:
 *   `confineTargetPath.confineTargetPath`. Outcome: returns typed
 *   `FilesystemPort` failure with mapped disposition and opaque
 *   `NodeFilesystemMemberError` source.
 * - `BRANCH-PRUNE-DIRS-OS-ERROR`: Condition: path confinement succeeds and
 *   inspecting or removing an empty confined directory beneath `targetRoot`
 *   fails with a non-`ENOENT`, non-`ENOTEMPTY` Node/OS error (`EACCES`/`EPERM`,
 *   `ENOTDIR`, or other I/O error). Decision: maps `EACCES`/`EPERM` to
 *   `permission-denied` and other OS errors to `io-error`, wraps the host
 *   error in `NodeFilesystemMemberError`, and emits the error outcome event in
 *   the operation span. Dependency: `confineTargetPath.confineTargetPath`,
 *   private `node:fs/promises.readdir`, private `node:fs/promises.rmdir`.
 *   Outcome: returns typed `FilesystemPort` failure with mapped disposition
 *   and opaque `NodeFilesystemMemberError` source.
 * - `BRANCH-PRUNE-DIRS-SUCCESS`: Condition: path confinement succeeds for a
 *   directory strictly beneath `settings.targetRoot`. Decision: walks upward
 *   from the confined directory toward `settings.targetRoot`, removing each
 *   empty directory via `rmdir` and stopping immediately if a directory is
 *   already absent (`ENOENT`), is non-empty (`ENOTEMPTY` or non-empty
 *   `readdir`), or reaches `settings.targetRoot` itself so `targetRoot` is
 *   never removed; emits the success outcome event in the operation span.
 *   Rationale: treating an already-absent starting directory or non-empty
 *   ancestor as a clean stop makes retired-file directory cleanup idempotent
 *   without weakening confinement. Dependency:
 *   `confineTargetPath.confineTargetPath`, private `node:fs/promises.readdir`,
 *   private `node:fs/promises.rmdir`. Outcome: returns the ordered list of
 *   pruned normalized POSIX repo-relative directory paths.
 */

export {
  NODE_FS_GOVERNING_SETTINGS,
  NODE_FS_TELEMETRY_LEVELS,
} from "./nodeFilesystemAdapter.interface.ts";

export type {
  CreateNodeFilesystemAdapterFailure,
  CreateNodeFilesystemAdapterFn,
  CreateNodeFilesystemAdapterOptions,
  CreateNodeFilesystemAdapterResult,
  CreateNodeFilesystemAdapterSuccess,
  NodeFilesystemAdapterPort,
  NodeFilesystemMemberErrorParams,
  NodeFilesystemTelemetryObserver,
  NodeFsGoverningSetting,
  NodeFsTelemetryActiveSpanHandle,
  NodeFsTelemetryEndSpanFn,
  NodeFsTelemetryEventInput,
  NodeFsTelemetryFieldValue,
  NodeFsTelemetryFields,
  NodeFsTelemetryInertSpanHandle,
  NodeFsTelemetryLevel,
  NodeFsTelemetryRecordEventFn,
  NodeFsTelemetrySpanHandle,
  NodeFsTelemetrySpanStartInput,
  NodeFsTelemetryStartSpanFn,
} from "./nodeFilesystemAdapter.interface.ts";

export {
  isCreateNodeFilesystemAdapterFailure,
  isCreateNodeFilesystemAdapterFn,
  isCreateNodeFilesystemAdapterOptions,
  isCreateNodeFilesystemAdapterResult,
  isCreateNodeFilesystemAdapterSuccess,
  isNodeFilesystemAdapterPort,
  isNodeFilesystemMemberErrorParams,
  isNodeFilesystemTelemetryObserver,
  isNodeFsGoverningSetting,
  isNodeFsTelemetryActiveSpanHandle,
  isNodeFsTelemetryEndSpanFn,
  isNodeFsTelemetryEventInput,
  isNodeFsTelemetryFieldValue,
  isNodeFsTelemetryFields,
  isNodeFsTelemetryInertSpanHandle,
  isNodeFsTelemetryLevel,
  isNodeFsTelemetryRecordEventFn,
  isNodeFsTelemetrySpanHandle,
  isNodeFsTelemetrySpanStartInput,
  isNodeFsTelemetryStartSpanFn,
} from "./nodeFilesystemAdapter.guard.ts";

export {
  NODE_FS_PORT_IDENTIFIER,
  NODE_FS_TELEMETRY_TARGET,
  NOOP_TELEMETRY_OBSERVER,
  NodeFilesystemMemberError,
} from "./nodeFilesystemAdapterHelpers.ts";

import { admitNodeFsSettings } from "../nodeFsSettings/nodeFsSettings.ts";
import { isCreateNodeFilesystemAdapterOptions } from "./nodeFilesystemAdapter.guard.ts";
import type {
  CreateNodeFilesystemAdapterOptions,
  CreateNodeFilesystemAdapterResult,
  NodeFilesystemAdapterPort,
} from "./nodeFilesystemAdapter.interface.ts";
import { NOOP_TELEMETRY_OBSERVER } from "./nodeFilesystemAdapterHelpers.ts";
import { buildNodeFilesystemReadOperations } from "./nodeFilesystemAdapterReadOps.ts";
import { buildNodeFilesystemWriteOperations } from "./nodeFilesystemAdapterWriteOps.ts";

/**
 * Admits raw settings via `admitNodeFsSettings` and constructs an immutable
 * {@link NodeFilesystemAdapterPort} implementing `FilesystemPort` over
 * private `node:fs/promises` and `node:path` primitives with optional
 * structural telemetry observation (defaulting to a no-op observer).
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-ADAPTER-CREATED
 * const created = createNodeFilesystemAdapter({
 *   targetRoot: "/workspace/target",
 * });
 * if (created.ok) {
 *   // created.value.settings.chmodReadonly === false
 *   // created.value.maxFileBytes === 4_194_304
 * }
 * ```
 */
export function createNodeFilesystemAdapter(
  rawSettings: unknown,
  options?: CreateNodeFilesystemAdapterOptions,
): CreateNodeFilesystemAdapterResult {
  const admitted = admitNodeFsSettings(rawSettings);
  if (!admitted.ok) {
    return {
      ok: false,
      error: admitted.error,
    };
  }

  if (options !== undefined && !isCreateNodeFilesystemAdapterOptions(options)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidSettingsDocument",
        field: "settings",
        message:
          "options must be a plain object with optional structural telemetryObserver and optional PathEvaluationContext evaluationContext.",
      }),
    };
  }

  const settings = admitted.value;
  const observer = options?.telemetryObserver ?? NOOP_TELEMETRY_OBSERVER;
  const readOperations = buildNodeFilesystemReadOperations(settings, observer);
  const writeOperations = buildNodeFilesystemWriteOperations(
    settings,
    observer,
  );

  const port: NodeFilesystemAdapterPort = Object.freeze({
    settings,
    targetRoot: settings.targetRoot,
    maxFileBytes: settings.maxFileBytes,
    ...(options?.evaluationContext !== undefined
      ? { evaluationContext: options.evaluationContext }
      : {}),
    ...readOperations,
    ...writeOperations,
  });

  return {
    ok: true,
    value: port,
  };
}
