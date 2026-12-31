/**
 * @module prepack-postpack
 * Maintainer `prepack` gate and `postpack` cleanup hooks on `main` for local `npm pack` and live
 * `npm publish` (`release-packaging` / `prepack-postpack`, composition root, internal to root
 * package `paynless`).
 *
 * Dependencies:
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 *
 * Requirements:
 * - `TR-PKG-4`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Lifecycle & Packaging Gate Contract (`TR-PKG-4`, `TR-MOD-1`, `TR-VER-1`):
 * - Fixed lifecycle constants: `SYNC_TEST_PATH = ".agent/skills-sync/sync.test.mts"` and
 *   `MANIFEST_FILE_NAME = "paynless-manifest.json"`.
 * - `prepack` gate (`runPrepack`): executes `node --test .agent/skills-sync/sync.test.mts` plus
 *   the declared repository guard and CLI `node --test` suites, invokes `src/manifest-contract`
 *   (`buildReleaseManifest` and `serializeReleaseManifest`) to generate and write temporary
 *   `paynless-manifest.json` at the repository root, inspects the candidate packlist via
 *   `src/manifest-contract` (`normalizeRepoRelativePath`), returns `PrepackPostpackErrorReturn` on
 *   any failing test or any file from the six internal working folders (`docs/background/`,
 *   `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`,
 *   `.agent/worktrees/`), `.agent/incoming/`, `.agent/paynless.lock.json`, `.agent/drop-in/`,
 *   `target/` build directories (including `.agent/nextest-measure/target/`), or
 *   `*.local.(json|toml)` files entering the packlist, and confirms `.agent/orchestrate/` remains
 *   present in the packlist.
 * - `postpack` cleanup (`runPostpack`): deletes only temporary `paynless-manifest.json` at the
 *   repository root after packing without altering any live maintainer file on `main`; treats an
 *   already-absent `paynless-manifest.json` as a clean idempotent no-op.
 * - Lifecycle CLI entrypoint (`runLifecycleCli` and direct-execution guard for `package.json`
 *   `prepack` / `postpack` scripts): narrows untrusted `{ argv, repoRoot }` from `unknown` to
 *   dispatch `"prepack"` (reading `packageVersion` from root `package.json` via
 *   `deps.readFileUtf8` and calling `runPrepack`) or `"postpack"` (calling `runPostpack`), fails
 *   closed on missing, extra, or unknown hook arguments, emits plain-text diagnostics via
 *   `deps.writeStdout` / `deps.writeStderr`, and returns
 *   `RunLifecycleCliSuccessReturn | PrepackPostpackErrorReturn`; when executed directly by
 *   `node src/prepack-postpack/prepack-postpack.ts prepack` or `postpack` (guarded so importing
 *   the module in `node --test` performs `0` side effects), the composition root wires concrete
 *   Node built-in `deps`, invokes `runLifecycleCli`, and sets `process.exitCode` to `0` on success
 *   or `1` (non-zero abort) on any error arm.
 * - Composition & error discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under
 *   `src/prepack-postpack` with `0` barrel re-exports, standalone `(deps, params, payload)`
 *   signatures holding only narrow called OS/subprocess handles in `deps`, `unknown` entry guards
 *   with `0` hidden defaults, typed two-arm returns
 *   (`RunPrepackSuccessReturn | PrepackPostpackErrorReturn`,
 *   `RunPostpackSuccessReturn | PrepackPostpackErrorReturn`, and
 *   `RunLifecycleCliSuccessReturn | PrepackPostpackErrorReturn`) without throwing across module
 *   boundaries, only typed objects crossing module boundaries (no adapter, concrete, or callback
 *   ever returned to a caller), every callee error (`ManifestContractErrorReturn` or injected
 *   handle error) surfaced unchanged without swallowing or lossy coercion, and deterministic
 *   `node --test` coverage via injected `deps`.
 *
 * Rationale: Keeping `prepack` verification/manifest generation and `postpack` temporary-manifest
 * cleanup in one flat composition-root folder preserves symmetric ownership over the transient
 * `paynless-manifest.json` lifecycle artifact on `main` until an independent consumer of `prepack`
 * alone arises. Fixing `MANIFEST_FILE_NAME` inside `runPostpack` (with a fieldless `params` slot)
 * enforces least authority so `postpack` can never delete any live maintainer file on `main`.
 *
 * Branches (`runPrepack` — trusted form, `params: { packageVersion, guardTestPaths, cliTestPaths }`, `payload: { repoRoot: string }`):
 * - `BRANCH-PREPACK-INVALID-INPUT`: Condition: `payload.repoRoot` or `params.packageVersion` is
 *   empty/whitespace, or `params.guardTestPaths` or `params.cliTestPaths` is empty or contains an
 *   empty/whitespace path.
 *   Decision: parameter validator fails closed with `0` hidden defaults before invoking any
 *   subprocess or filesystem handle.
 *   Dependency: none.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`invalidInput`).
 * - `BRANCH-PREPACK-TEST-FAILURE`: Condition: `deps.runNodeTest` returns a non-zero exit status or
 *   subprocess execution failure for `SYNC_TEST_PATH` (`.agent/skills-sync/sync.test.mts`) or any
 *   target in `params.guardTestPaths` or `params.cliTestPaths`.
 *   Decision: test gate aborts `prepack` before manifest generation or disk writes.
 *   Dependency: `deps.runNodeTest`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`testSuiteFailure`, carrying the failing suite
 *   target and typed subprocess failure unchanged).
 * - `BRANCH-PREPACK-MANIFEST-BUILD-FAILURE`: Condition: `buildReleaseManifest` in
 *   `src/manifest-contract` returns `ManifestContractErrorReturn`.
 *   Decision: surfaces the callee's typed error arm unchanged without writing
 *   `paynless-manifest.json`.
 *   Dependency: `buildReleaseManifest` (`src/manifest-contract`) using `deps.statPath`,
 *   `deps.readDir`, `deps.readFileBytes`, `deps.sha256`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`manifestContract`, carrying the
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-PREPACK-MANIFEST-SERIALIZE-FAILURE`: Condition: `serializeReleaseManifest` in
 *   `src/manifest-contract` returns `ManifestContractErrorReturn`.
 *   Decision: surfaces the callee's typed error arm unchanged without writing
 *   `paynless-manifest.json`.
 *   Dependency: `serializeReleaseManifest` (`src/manifest-contract`).
 *   Outcome: returns `PrepackPostpackErrorReturn` (`manifestContract`, carrying the
 *   `ManifestContractErrorReturn` unchanged).
 * - `BRANCH-PREPACK-MANIFEST-WRITE-FAILURE`: Condition: `deps.writeFileUtf8` fails while writing
 *   `paynless-manifest.json` under `payload.repoRoot`.
 *   Decision: write-error handler surfaces the typed I/O error without throwing across module
 *   boundaries.
 *   Dependency: `deps.writeFileUtf8`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`manifestWriteFailure`, carrying the typed write
 *   error unchanged).
 * - `BRANCH-PREPACK-PACKLIST-READ-FAILURE`: Condition: `deps.listPackFiles` fails while resolving
 *   the candidate npm packlist for `payload.repoRoot`.
 *   Decision: packlist-inspection error handler aborts `prepack` with a typed error arm.
 *   Dependency: `deps.listPackFiles`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`packlistReadFailure`, carrying the typed
 *   packlist error unchanged).
 * - `BRANCH-PREPACK-LEAK-GATE-FAILURE`: Condition: any candidate packlist entry fails
 *   `normalizeRepoRelativePath` in `src/manifest-contract` or is classified as `excluded: true`
 *   (matching any of the six internal working folders `docs/background/`, `docs/planning/`,
 *   `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`,
 *   `.agent/incoming/`, `.agent/paynless.lock.json`, `.agent/drop-in/`, any `target/` directory
 *   segment including `.agent/nextest-measure/target/`, or any `*.local.json` / `*.local.toml`
 *   file).
 *   Decision: leak gate validates every packlist entry via `normalizeRepoRelativePath` and aborts
 *   `prepack` on any normalization error or excluded path.
 *   Dependency: `normalizeRepoRelativePath` (`src/manifest-contract`).
 *   Outcome: returns `PrepackPostpackErrorReturn` (`manifestContract` carrying
 *   `ManifestContractErrorReturn` unchanged on normalization failure, or `packlistLeakDetected`
 *   with the sorted list of leaked `path.posix` paths).
 * - `BRANCH-PREPACK-ORCHESTRATE-MISSING`: Condition: the candidate packlist contains zero entries
 *   under `.agent/orchestrate/`.
 *   Decision: orchestrate-retention guard fails closed so `.agent/orchestrate/` is never dropped
 *   from the shipped tarball.
 *   Dependency: none.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`missingOrchestratePayload`).
 * - `BRANCH-PREPACK-SUCCESS`: Condition: `SYNC_TEST_PATH`, `params.guardTestPaths`, and
 *   `params.cliTestPaths` all pass under `deps.runNodeTest`, `paynless-manifest.json` is built,
 *   serialized, and written cleanly, every packlist entry normalizes with `excluded: false`, and
 *   at least one `.agent/orchestrate/` entry is present in the packlist.
 *   Decision: constructs typed success object summarizing executed test suites, manifest path,
 *   manifest file count, and verified packlist count.
 *   Dependency: `deps.runNodeTest`, `buildReleaseManifest`, `serializeReleaseManifest`,
 *   `deps.writeFileUtf8`, `deps.listPackFiles`, `normalizeRepoRelativePath`.
 *   Outcome: returns `RunPrepackSuccessReturn` with `{ ok: true, manifestPath, executedTestSuites,
 *   manifestFileCount, verifiedPackFileCount }`.
 *
 * Branches (`runPostpack` — trusted form, `params: Record<string, never>`, `payload: { repoRoot: string }`):
 * - `BRANCH-POSTPACK-INVALID-INPUT`: Condition: `payload.repoRoot` is empty or whitespace-only.
 *   Decision: parameter validator fails closed with `0` hidden defaults before any filesystem call.
 *   Dependency: none.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`invalidInput`).
 * - `BRANCH-POSTPACK-ABSENT-MANIFEST`: Condition: `deps.statPath` reports that
 *   `paynless-manifest.json` under `payload.repoRoot` does not exist.
 *   Decision: existence check returns a clean idempotent no-op without modifying any live
 *   maintainer file on `main`.
 *   Dependency: `deps.statPath`.
 *   Outcome: returns `RunPostpackSuccessReturn` with `{ ok: true, manifestPath, removed: false }`.
 * - `BRANCH-POSTPACK-IO-FAILURE`: Condition: `deps.statPath` returns a non-not-found error or
 *   `deps.removeFile` fails while deleting `paynless-manifest.json` under `payload.repoRoot`.
 *   Decision: I/O error handler surfaces the typed error arm without throwing across module
 *   boundaries.
 *   Dependency: `deps.statPath`, `deps.removeFile`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`manifestCleanupFailure`, carrying the typed
 *   I/O error unchanged).
 * - `BRANCH-POSTPACK-SUCCESS`: Condition: `deps.statPath` confirms `paynless-manifest.json` exists
 *   under `payload.repoRoot` and `deps.removeFile` removes it cleanly without altering any other
 *   file on `main`.
 *   Decision: constructs typed success object confirming temporary manifest deletion.
 *   Dependency: `deps.statPath`, `deps.removeFile`.
 *   Outcome: returns `RunPostpackSuccessReturn` with `{ ok: true, manifestPath, removed: true }`.
 *
 * Branches (`runLifecycleCli` — validating form, `params: { guardTestPaths, cliTestPaths }`, `payload: unknown` narrowed to `{ argv: readonly string[]; repoRoot: string }`):
 * - `BRANCH-CLI-INVALID-INPUT`: Condition: `payload` is not an object matching
 *   `{ argv: readonly string[]; repoRoot: string }` with a non-empty, non-whitespace `repoRoot`,
 *   or `payload.argv.length !== 1`, or `payload.argv[0]` is neither `"prepack"` nor `"postpack"`.
 *   Decision: entry type guard and closed hook-name matcher fail closed with `0` hidden defaults
 *   before any filesystem or subprocess work and emit plain-text error output via
 *   `deps.writeStderr`.
 *   Dependency: `deps.writeStderr`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`invalidInput`).
 * - `BRANCH-CLI-PACKAGE-MANIFEST-FAILURE`: Condition: `payload.argv[0]` is `"prepack"` and
 *   `deps.readFileUtf8` fails while reading `package.json` under `payload.repoRoot`, or the file
 *   is malformed JSON or lacks a non-empty, non-whitespace string `version`.
 *   Decision: package-manifest reader and `unknown` JSON guard fail closed before running tests
 *   or writing `paynless-manifest.json` and emit plain-text error output via `deps.writeStderr`.
 *   Dependency: `deps.readFileUtf8`, `deps.writeStderr`.
 *   Outcome: returns `PrepackPostpackErrorReturn` (`packageManifestFailure`, carrying the typed
 *   read or parse failure unchanged).
 * - `BRANCH-CLI-PREPACK-FAILURE`: Condition: `payload.argv[0]` is `"prepack"`, `package.json`
 *   yields a valid `packageVersion`, and `runPrepack` returns `PrepackPostpackErrorReturn`.
 *   Decision: writes plain-text failure details via `deps.writeStderr` and surfaces the
 *   `PrepackPostpackErrorReturn` arm unchanged so the direct-execution entrypoint aborts non-zero.
 *   Dependency: `deps.readFileUtf8`, `runPrepack`, `deps.writeStderr`.
 *   Outcome: returns `PrepackPostpackErrorReturn` unchanged.
 * - `BRANCH-CLI-PREPACK-SUCCESS`: Condition: `payload.argv[0]` is `"prepack"`, `package.json`
 *   yields a valid `packageVersion`, and `runPrepack` returns `RunPrepackSuccessReturn`.
 *   Decision: writes plain-text pack-gate summary via `deps.writeStdout` and returns typed
 *   success for exit code `0`.
 *   Dependency: `deps.readFileUtf8`, `runPrepack`, `deps.writeStdout`.
 *   Outcome: returns `RunLifecycleCliSuccessReturn` with `{ ok: true, hook: "prepack",
 *   exitCode: 0, prepack }`.
 * - `BRANCH-CLI-POSTPACK-FAILURE`: Condition: `payload.argv[0]` is `"postpack"` and
 *   `runPostpack` returns `PrepackPostpackErrorReturn`.
 *   Decision: writes plain-text failure details via `deps.writeStderr` and surfaces the
 *   `PrepackPostpackErrorReturn` arm unchanged so the direct-execution entrypoint aborts non-zero.
 *   Dependency: `runPostpack`, `deps.writeStderr`.
 *   Outcome: returns `PrepackPostpackErrorReturn` unchanged.
 * - `BRANCH-CLI-POSTPACK-SUCCESS`: Condition: `payload.argv[0]` is `"postpack"` and
 *   `runPostpack` returns `RunPostpackSuccessReturn`.
 *   Decision: writes plain-text cleanup summary via `deps.writeStdout` and returns typed success
 *   for exit code `0`.
 *   Dependency: `runPostpack`, `deps.writeStdout`.
 *   Outcome: returns `RunLifecycleCliSuccessReturn` with `{ ok: true, hook: "postpack",
 *   exitCode: 0, postpack }`.
 */

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isPlainRecord } from "../manifest-contract/manifest-contract.guard.ts";
import {
  buildReleaseManifest,
  normalizeRepoRelativePath,
  serializeReleaseManifest,
} from "../manifest-contract/manifest-contract.ts";
import type { PathEntryKind } from "../manifest-contract/manifest-contract.interface.ts";
import {
  isLifecycleHook, isRunLifecycleCliPayload, isRunPrepackParams, isRunPrepackPayload,
} from "./prepack-postpack.guard.ts";
import type {
  IoOperationFailure, IoOperationResult, LifecycleHook, ListPackFilesResult, NodeTestRunResult,
  PackageManifestFailureCause, PrepackPostpackErrorReturn, ReadFileUtf8Result, RunLifecycleCliDeps,
  RunLifecycleCliParams, RunLifecycleCliReturn, RunPostpackDeps, RunPostpackParams,
  RunPostpackPayload, RunPostpackReturn, RunPrepackDeps, RunPrepackParams, RunPrepackPayload,
  RunPrepackReturn, SubprocessExitCode,
} from "./prepack-postpack.interface.ts";

export {
  LIFECYCLE_HOOKS, PACKAGE_MANIFEST_PARSE_REASONS, PREPACK_POSTPACK_ERROR_CODES,
} from "./prepack-postpack.interface.ts";

export type {
  InvalidInputErrorReturn, IoOperationFailure, IoOperationResult, IoOperationSuccess,
  LifecycleHook, ListPackFilesFailure, ListPackFilesFn, ListPackFilesResult, ListPackFilesSuccess,
  ManifestCleanupFailureErrorReturn, ManifestContractWrappedErrorReturn,
  ManifestWriteFailureErrorReturn, MissingOrchestratePayloadErrorReturn, NodeTestRunFailure,
  NodeTestRunResult, NodeTestRunSuccess, PackageManifestFailureCause,
  PackageManifestFailureErrorReturn, PackageManifestParseFailure, PackageManifestParseReason,
  PacklistLeakDetectedErrorReturn, PacklistReadFailureErrorReturn, PrepackPostpackErrorCode,
  PrepackPostpackErrorReturn, ReadFileUtf8Fn, ReadFileUtf8Result, ReadFileUtf8Success,
  RemoveFileFn, RunLifecycleCliDeps, RunLifecycleCliFn, RunLifecycleCliParams,
  RunLifecycleCliPayload, RunLifecycleCliPostpackSuccessReturn,
  RunLifecycleCliPrepackSuccessReturn, RunLifecycleCliReturn, RunLifecycleCliSuccessReturn,
  RunNodeTestFn, RunPostpackDeps, RunPostpackFn, RunPostpackParams, RunPostpackPayload,
  RunPostpackReturn, RunPostpackSuccessReturn, RunPrepackDeps, RunPrepackFn, RunPrepackParams,
  RunPrepackPayload, RunPrepackReturn, RunPrepackSuccessReturn, SubprocessExitCode,
  TestSuiteFailureErrorReturn, WriteFileUtf8Fn, WriteStreamFn,
} from "./prepack-postpack.interface.ts";

interface SpawnCaptureResult {
  readonly exitCode: SubprocessExitCode;
  readonly stdout: string;
  readonly stderr: string;
  readonly error?: string;
}

export const SYNC_TEST_PATH = ".agent/skills-sync/sync.test.mts";
export const MANIFEST_FILE_NAME = "paynless-manifest.json";
const DEFAULT_GUARD_TEST_PATHS: readonly string[] = Object.freeze([".agent/scope-guard/engine.test.mts", ".agent/terminal-guard/engine.test.mts", ".claude/hooks/scope-guard.test.mts", ".claude/terminal-guard/guard.test.mts", ".cursor/scope-guard/guard.test.mts", ".cursor/terminal-guard/guard.test.mts"]);
const DEFAULT_CLI_TEST_PATHS: readonly string[] = Object.freeze(["src/manifest-contract/manifest-contract.interface.test.ts", "src/manifest-contract/manifest-contract.guard.test.ts", "src/manifest-contract/manifest-contract.test.ts", "src/prepack-postpack/prepack-postpack.interface.test.ts", "src/prepack-postpack/prepack-postpack.guard.test.ts", "src/prepack-postpack/prepack-postpack.error-guard.test.ts", "src/prepack-postpack/prepack-postpack.test.ts", "src/prepack-postpack/prepack-postpack.cli.test.ts"]);

function compareLex(a: string, b: string): number { return a < b ? -1 : a > b ? 1 : 0; }
function joinRepoPath(repoRoot: string, relPosixPath: string): string { return `${repoRoot.replace(/[\\/]+$/, "")}/${relPosixPath.replace(/^\/+/, "")}`; }
function errorMessage(caught: unknown, fallback: string): string { return caught instanceof Error && caught.message.length > 0 ? caught.message : fallback; }
function isEnoentError(caught: unknown): boolean { return typeof caught === "object" && caught !== null && "code" in caught && caught.code === "ENOENT"; }
function toIoFailure(caught: unknown, fallback: string): IoOperationFailure {
  const message = errorMessage(caught, fallback);
  return typeof caught === "object" && caught !== null && "code" in caught && typeof caught.code === "string" ? { ok: false, message, code: caught.code } : { ok: false, message };
}

function formatErrorDiagnostic(error: PrepackPostpackErrorReturn): string {
  switch (error.code) {
    case "invalidInput":
    case "missingOrchestratePayload":
      return `error [${error.code}]: ${error.message}\n`;
    case "testSuiteFailure":
      return `error [${error.code}]: ${error.message} (exitCode=${String(error.cause.exitCode)})\n`;
    case "manifestContract":
      return `error [${error.code}/${error.cause.code}]: ${error.message}\n`;
    case "manifestWriteFailure":
    case "manifestCleanupFailure":
    case "packlistReadFailure":
    case "packageManifestFailure":
      return `error [${error.code}]: ${error.message} (${error.cause.message})\n`;
    case "packlistLeakDetected":
      return `error [${error.code}]: ${error.message} [${error.leakedPaths.join(", ")}]\n`;
  }
  const exhaustive: never = error;
  return exhaustive;
}

/**
 * Covers: TR-PKG-4, TR-MOD-1, TR-VER-1, BRANCH-PREPACK-SUCCESS
 * Executes the sync, guard, and CLI test suites, builds and writes temporary
 * `paynless-manifest.json`, verifies the candidate npm packlist against all exclusion rules, and
 * confirms `.agent/orchestrate/` remains present.
 *
 * @example
 * ```ts
 * import { runPrepack } from "./prepack-postpack.ts";
 * import { buildRunPrepackDeps, buildRunPrepackParams, buildRunPrepackPayload } from "./prepack-postpack.mock.ts";
 * const result = await runPrepack(buildRunPrepackDeps(), buildRunPrepackParams(), buildRunPrepackPayload());
 * ```
 */
export async function runPrepack(deps: RunPrepackDeps, params: RunPrepackParams, payload: RunPrepackPayload): Promise<RunPrepackReturn> {
  if (!isRunPrepackParams(params) || !isRunPrepackPayload(payload)) {
    return { ok: false, code: "invalidInput", message: "repoRoot, packageVersion, guardTestPaths, and cliTestPaths must be non-empty." };
  }

  const testTargets: readonly string[] = [SYNC_TEST_PATH, ...params.guardTestPaths, ...params.cliTestPaths];
  for (const target of testTargets) {
    let runResult: NodeTestRunResult;
    try {
      runResult = await deps.runNodeTest(target, payload.repoRoot);
    } catch (caught: unknown) {
      runResult = { ok: false, exitCode: null, message: errorMessage(caught, `Failed to execute test target: ${target}`) };
    }
    if (!runResult.ok) {
      return { ok: false, code: "testSuiteFailure", message: `Test suite failed: ${target}`, target, cause: runResult };
    }
  }

  const built = await buildReleaseManifest(
    { statPath: deps.statPath, readDir: deps.readDir, readFileBytes: deps.readFileBytes, sha256: deps.sha256 },
    { packageVersion: params.packageVersion },
    { repoRoot: payload.repoRoot },
  );
  if (!built.ok) return { ok: false, code: "manifestContract", message: built.message, cause: built };

  const serialized = serializeReleaseManifest({}, {}, built.manifest);
  if (!serialized.ok) return { ok: false, code: "manifestContract", message: serialized.message, cause: serialized };

  const manifestPath = joinRepoPath(payload.repoRoot, MANIFEST_FILE_NAME);
  let writeResult: IoOperationResult;
  try {
    writeResult = await deps.writeFileUtf8(manifestPath, serialized.json);
  } catch (caught: unknown) {
    writeResult = toIoFailure(caught, `Failed to write ${manifestPath}`);
  }
  if (!writeResult.ok) {
    return { ok: false, code: "manifestWriteFailure", message: `Failed to write temporary manifest: ${manifestPath}`, manifestPath, cause: writeResult };
  }

  let packlistResult: ListPackFilesResult;
  try {
    packlistResult = await deps.listPackFiles(payload.repoRoot);
  } catch (caught: unknown) {
    packlistResult = { ok: false, exitCode: null, message: errorMessage(caught, "Failed to inspect candidate npm packlist.") };
  }
  if (!packlistResult.ok) {
    return { ok: false, code: "packlistReadFailure", message: "Failed to inspect candidate npm packlist.", cause: packlistResult };
  }

  const leakedSet = new Set<string>();
  let hasOrchestratePayload = false;
  for (const entry of packlistResult.files) {
    const normalized = normalizeRepoRelativePath({}, {}, { path: entry });
    if (!normalized.ok) return { ok: false, code: "manifestContract", message: normalized.message, cause: normalized };
    if (normalized.excluded) {
      leakedSet.add(normalized.normalizedPath);
      continue;
    }
    if (normalized.normalizedPath === ".agent/orchestrate" || normalized.normalizedPath.startsWith(".agent/orchestrate/")) {
      hasOrchestratePayload = true;
    }
  }
  if (leakedSet.size > 0) {
    const leakedPaths = [...leakedSet].sort(compareLex);
    return { ok: false, code: "packlistLeakDetected", message: `Candidate packlist contains ${leakedPaths.length} excluded path(s).`, leakedPaths };
  }
  if (!hasOrchestratePayload) {
    return { ok: false, code: "missingOrchestratePayload", message: "Candidate packlist contains zero entries under .agent/orchestrate/." };
  }
  return {
    ok: true,
    manifestPath,
    executedTestSuites: testTargets,
    manifestFileCount: Object.keys(built.manifest.files).length,
    verifiedPackFileCount: packlistResult.files.length,
  };
}

/**
 * Covers: TR-PKG-4, TR-MOD-1, TR-VER-1, BRANCH-POSTPACK-SUCCESS
 * Deletes only temporary `paynless-manifest.json` under `payload.repoRoot`, treating an
 * already-absent manifest as a clean idempotent no-op without modifying any live maintainer file.
 *
 * @example
 * ```ts
 * import { runPostpack } from "./prepack-postpack.ts";
 * import { buildRunPostpackDeps, buildRunPostpackParams, buildRunPostpackPayload } from "./prepack-postpack.mock.ts";
 * const result = await runPostpack(buildRunPostpackDeps(), buildRunPostpackParams(), buildRunPostpackPayload());
 * ```
 */
export async function runPostpack(deps: RunPostpackDeps, _params: RunPostpackParams, payload: RunPostpackPayload): Promise<RunPostpackReturn> {
  if (typeof payload.repoRoot !== "string" || payload.repoRoot.trim().length === 0) {
    return { ok: false, code: "invalidInput", message: "repoRoot must be a non-empty string." };
  }

  const manifestPath = joinRepoPath(payload.repoRoot, MANIFEST_FILE_NAME);
  let entryKind: PathEntryKind;
  try {
    entryKind = await deps.statPath(manifestPath);
  } catch (caught: unknown) {
    return { ok: false, code: "manifestCleanupFailure", message: `Failed to inspect temporary manifest: ${manifestPath}`, manifestPath, cause: toIoFailure(caught, `Failed to stat ${manifestPath}`) };
  }

  switch (entryKind) {
    case "missing":
      return { ok: true, manifestPath, removed: false };
    case "file": {
      let removeResult: IoOperationResult;
      try {
        removeResult = await deps.removeFile(manifestPath);
      } catch (caught: unknown) {
        removeResult = toIoFailure(caught, `Failed to remove ${manifestPath}`);
      }
      if (!removeResult.ok) {
        return { ok: false, code: "manifestCleanupFailure", message: `Failed to remove temporary manifest: ${manifestPath}`, manifestPath, cause: removeResult };
      }
      return { ok: true, manifestPath, removed: true };
    }
    case "directory":
    case "other":
      return {
        ok: false,
        code: "manifestCleanupFailure",
        message: `Refusing to remove non-file manifest path: ${manifestPath}`,
        manifestPath,
        cause: { ok: false, message: `Expected regular file at ${manifestPath}, found ${entryKind}.` },
      };
  }
  const exhaustive: never = entryKind;
  return exhaustive;
}

function failCli(deps: RunLifecycleCliDeps, err: PrepackPostpackErrorReturn): PrepackPostpackErrorReturn {
  deps.writeStderr(formatErrorDiagnostic(err));
  return err;
}

function pkgManifestError(packageJsonPath: string, message: string, cause: PackageManifestFailureCause): PrepackPostpackErrorReturn {
  return { ok: false, code: "packageManifestFailure", message, packageJsonPath, cause };
}

/**
 * Covers: TR-PKG-4, TR-MOD-1, TR-VER-1, BRANCH-CLI-PREPACK-SUCCESS, BRANCH-CLI-POSTPACK-SUCCESS
 * Narrows untrusted `{ argv, repoRoot }` from `unknown` to dispatch `"prepack"` or `"postpack"`,
 * emits plain-text diagnostics via `deps.writeStdout` / `deps.writeStderr`, and returns a typed
 * two-arm result without throwing across module boundaries.
 *
 * @example
 * ```ts
 * import { runLifecycleCli } from "./prepack-postpack.ts";
 * import { buildRunLifecycleCliDeps, buildRunLifecycleCliParams, buildRunLifecycleCliPayload } from "./prepack-postpack.mock.ts";
 * const result = await runLifecycleCli(buildRunLifecycleCliDeps(), buildRunLifecycleCliParams(), buildRunLifecycleCliPayload());
 * ```
 */
export async function runLifecycleCli(deps: RunLifecycleCliDeps, params: RunLifecycleCliParams, payload: unknown): Promise<RunLifecycleCliReturn> {
  if (!isRunLifecycleCliPayload(payload) || payload.argv.length !== 1 || !isLifecycleHook(payload.argv[0])) {
    return failCli(deps, { ok: false, code: "invalidInput", message: "Expected payload { argv: [\"prepack\" | \"postpack\"], repoRoot: string }." });
  }

  const hook: LifecycleHook = payload.argv[0];
  switch (hook) {
    case "prepack": {
      const packageJsonPath = joinRepoPath(payload.repoRoot, "package.json");
      let readResult: ReadFileUtf8Result;
      try {
        readResult = await deps.readFileUtf8(packageJsonPath);
      } catch (caught: unknown) {
        readResult = toIoFailure(caught, `Failed to read ${packageJsonPath}`);
      }
      if (!readResult.ok) return failCli(deps, pkgManifestError(packageJsonPath, `Failed to read package.json: ${packageJsonPath}`, readResult));

      let parsed: unknown;
      try {
        parsed = JSON.parse(readResult.content);
      } catch (caught: unknown) {
        return failCli(deps, pkgManifestError(packageJsonPath, `Failed to parse package.json: ${packageJsonPath}`, { ok: false, reason: "invalidJson", message: errorMessage(caught, "package.json contains invalid JSON.") }));
      }
      if (!isPlainRecord(parsed)) {
        return failCli(deps, pkgManifestError(packageJsonPath, `package.json root must be a plain JSON object: ${packageJsonPath}`, { ok: false, reason: "invalidRoot", message: "package.json root must be a plain JSON object." }));
      }
      if (typeof parsed.version !== "string" || parsed.version.trim().length === 0) {
        return failCli(deps, pkgManifestError(packageJsonPath, `package.json must declare a non-empty string version: ${packageJsonPath}`, { ok: false, reason: "missingVersion", message: "package.json version must be a non-empty string." }));
      }

      const prepack = await runPrepack(
        { runNodeTest: deps.runNodeTest, statPath: deps.statPath, readDir: deps.readDir, readFileBytes: deps.readFileBytes, sha256: deps.sha256, writeFileUtf8: deps.writeFileUtf8, listPackFiles: deps.listPackFiles },
        { packageVersion: parsed.version, guardTestPaths: params.guardTestPaths, cliTestPaths: params.cliTestPaths },
        { repoRoot: payload.repoRoot },
      );
      if (!prepack.ok) return failCli(deps, prepack);
      deps.writeStdout(`prepack ok: ${prepack.manifestPath} (${prepack.manifestFileCount} manifest files, ${prepack.verifiedPackFileCount} pack files)\n`);
      return { ok: true, hook: "prepack", exitCode: 0, prepack };
    }
    case "postpack": {
      const postpack = await runPostpack({ statPath: deps.statPath, removeFile: deps.removeFile }, {}, { repoRoot: payload.repoRoot });
      if (!postpack.ok) return failCli(deps, postpack);
      deps.writeStdout(`postpack ok: ${postpack.manifestPath} (removed=${String(postpack.removed)})\n`);
      return { ok: true, hook: "postpack", exitCode: 0, postpack };
    }
  }
  const exhaustive: never = hook;
  return exhaustive;
}

function spawnCapture(command: string, args: readonly string[], cwd: string, useShell: boolean): Promise<SpawnCaptureResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, shell: useShell, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => { stdout += chunk.toString("utf8"); });
    child.stderr.on("data", (chunk: Buffer) => { stderr += chunk.toString("utf8"); });
    child.on("error", (err: Error) => { resolve({ exitCode: null, stdout, stderr, error: err.message }); });
    child.on("close", (code: SubprocessExitCode) => { resolve({ exitCode: code, stdout, stderr }); });
  });
}

async function runIo(op: () => Promise<void>, fallback: string): Promise<IoOperationResult> {
  try {
    await op();
    return { ok: true };
  } catch (caught: unknown) {
    return toIoFailure(caught, fallback);
  }
}

async function concreteListPackFiles(repoRoot: string): Promise<ListPackFilesResult> {
  const res = await spawnCapture("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], repoRoot, process.platform === "win32");
  if (res.error !== undefined) return { ok: false, exitCode: null, message: res.error, stderr: res.stderr };
  if (res.exitCode !== 0) return { ok: false, exitCode: res.exitCode, message: `npm pack --dry-run --json exited ${String(res.exitCode)}`, stderr: res.stderr };
  let parsed: unknown;
  try {
    parsed = JSON.parse(res.stdout);
  } catch (caught: unknown) {
    return { ok: false, exitCode: 0, message: errorMessage(caught, "Invalid npm pack JSON output.") };
  }
  if (!Array.isArray(parsed) || parsed.length === 0 || !isPlainRecord(parsed[0]) || !Array.isArray(parsed[0].files)) {
    return { ok: false, exitCode: 0, message: "Unexpected npm pack --dry-run --json output shape." };
  }
  const files: string[] = [];
  for (const entry of parsed[0].files) {
    if (!isPlainRecord(entry) || typeof entry.path !== "string") {
      return { ok: false, exitCode: 0, message: "Malformed file entry in npm pack --dry-run --json output." };
    }
    files.push(entry.path);
  }
  return { ok: true, files };
}

function createConcreteLifecycleCliDeps(): RunLifecycleCliDeps {
  return {
    readFileUtf8: async (p) => {
      try { return { ok: true, content: await readFile(p, "utf8") }; } catch (c: unknown) { return toIoFailure(c, `Failed to read ${p}`); }
    },
    writeStdout: (text) => { process.stdout.write(text); },
    writeStderr: (text) => { process.stderr.write(text); },
    runNodeTest: async (testPath, repoRoot) => {
      const res = await spawnCapture(process.execPath, ["--test", testPath], repoRoot, false);
      if (res.error !== undefined) return { ok: false, exitCode: null, message: res.error, stderr: res.stderr };
      if (res.exitCode === 0) return { ok: true, exitCode: 0 };
      return { ok: false, exitCode: res.exitCode, message: `node --test ${testPath} exited ${String(res.exitCode)}`, stderr: res.stderr };
    },
    statPath: async (p) => {
      try {
        const info = await lstat(p);
        return info.isFile() ? "file" : info.isDirectory() ? "directory" : "other";
      } catch (c: unknown) {
        if (isEnoentError(c)) return "missing";
        throw c;
      }
    },
    readDir: async (p) => readdir(p),
    readFileBytes: async (p) => { const buf = await readFile(p); return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength); },
    sha256: (bytes) => createHash("sha256").update(bytes).digest("hex"),
    writeFileUtf8: (p, content) => runIo(() => writeFile(p, content, "utf8"), `Failed to write ${p}`),
    listPackFiles: concreteListPackFiles,
    removeFile: (p) => runIo(() => unlink(p), `Failed to unlink ${p}`),
  };
}

function isDirectExecution(): boolean {
  const entryArg = process.argv[1];
  if (typeof entryArg !== "string" || entryArg.length === 0) return false;
  const resolvedEntry = path.resolve(entryArg);
  const resolvedSelf = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === "win32" ? resolvedEntry.toLowerCase() === resolvedSelf.toLowerCase() : resolvedEntry === resolvedSelf;
}

if (isDirectExecution()) {
  const result = await runLifecycleCli(
    createConcreteLifecycleCliDeps(),
    { guardTestPaths: DEFAULT_GUARD_TEST_PATHS, cliTestPaths: DEFAULT_CLI_TEST_PATHS },
    { argv: process.argv.slice(2), repoRoot: process.cwd() },
  );
  process.exitCode = result.ok ? 0 : 1;
}
