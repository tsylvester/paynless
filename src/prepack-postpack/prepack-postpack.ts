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
