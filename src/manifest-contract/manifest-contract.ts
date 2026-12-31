/**
 * @module manifest-contract
 * Release-manifest policy and versioned raw-byte `SHA-256` `paynless-manifest.json` codec
 * (`release-packaging` / `manifest-contract`, standalone module, exports `release-manifest`)
 * inside root package `paynless`.
 *
 * Dependencies: none.
 *
 * Requirements:
 * - `TR-PKG-1`
 * - `TR-PKG-2`
 * - `TR-PKG-3`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Package & Path Policy Contract (`TR-PKG-1`, `TR-PKG-2`):
 * - Root `package.json` policy (`PACKAGE_CONTRACT`): `"name": "paynless"`, `"type": "module"`,
 *   `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "bin/paynless.mjs" }`, `prepack`
 *   and `postpack` lifecycle scripts, explicit `"files"` allowlist, `0` third-party runtime
 *   `"dependencies"`, `0` CLI build or bundler steps, and removal of obsolete `.agent/drop-in/`
 *   (`.agent/drop-in/install.mts`) while leaving all other pre-existing `.agent/` scripts
 *   (including `.agent/orchestrate/`) and markdown structures untouched.
 * - Verbatim allowlist (`VERBATIM_ALLOWLIST_PATHS`, 16 repository-relative `path.posix` paths):
 *   `.agent/`, `.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`,
 *   `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`,
 *   `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`,
 *   `docs/templates/`, explicitly including `.agent/orchestrate/`.
 * - Non-destructive exclusions: `docs/background/`, `docs/planning/`, `docs/research/`,
 *   `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`,
 *   `.agent/paynless.lock.json`, `.agent/drop-in/`, any `target/` directory segment at any depth
 *   (including `.agent/nextest-measure/target/`), and any `*.local.json` or `*.local.toml` file
 *   at any depth.
 * - Empty scaffold directories (`EMPTY_SCAFFOLD_DIRS`, 6 repository-relative `path.posix` paths):
 *   `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`,
 *   `.agent/handoffs/`, `.agent/worktrees/`.
 * - Manifest schema (`MANIFEST_SCHEMA_VERSION = 1`): `{ schemaVersion: 1, packageVersion: string,
 *   files: Record<string, string>, emptyDirs: readonly string[] }`, where every `files` key is a
 *   confined non-excluded `path.posix` path mapped to a lowercase 64-character raw-byte `SHA-256`
 *   hex digest (`0` CRLF conversion).
 * - Module discipline (`TR-MOD-1`, `TR-VER-1`): flat folder under `src/manifest-contract` with `0`
 *   barrel re-exports, standalone `(deps, params, payload)` signatures holding only narrow called
 *   handles in `deps`, `unknown` entry guards with `0` hidden defaults, typed two-arm returns
 *   (`SuccessReturn | ManifestContractErrorReturn`) without throwing across module boundaries, and
 *   deterministic `node --test` coverage via injected `deps`.
 *
 * Rationale: Keeping the 16-path allowlist, exclusion rules, six empty scaffold paths, raw-byte
 * `SHA-256` helper, and `paynless-manifest.json` codec in one flat folder prevents path-policy
 * drift between `prepack` manifest generation and consumer manifest verification while matching
 * the single-cluster boundary until an independent consumer of static path policy alone arises.
 *
 * Branches (`normalizeRepoRelativePath` — validating form, `payload: unknown` narrowed to `{ path: string }`):
 * - `BRANCH-NORM-INVALID-TYPE`: Condition: `payload` is not an object matching `{ path: string }`
 *   with a non-empty, non-whitespace `path`.
 *   Decision: entry type guard rejects non-object, missing-field, non-string, or empty/whitespace
 *   input before normalization.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`invalidPath`).
 * - `BRANCH-NORM-PATH-ESCAPE`: Condition: `payload.path` contains a NUL byte, starts with `/` or
 *   `\`, carries a Windows drive prefix, or traverses outside the repository root via `..` after
 *   converting `\` separators to `/`.
 *   Decision: repository-root path-confinement guard fails closed on any escaping or rooted path.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`pathEscape`).
 * - `BRANCH-NORM-EXCLUDED`: Condition: normalized repository-relative `path.posix` path matches
 *   `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`,
 *   `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/drop-in/`,
 *   `.agent/paynless.lock.json`, any `target/` directory segment (including
 *   `.agent/nextest-measure/target/`), or any `*.local.json` / `*.local.toml` file.
 *   Decision: exclusion classifier flags the normalized path as excluded.
 *   Dependency: none.
 *   Outcome: returns `NormalizePathSuccessReturn` with `{ ok: true, normalizedPath, excluded: true }`.
 * - `BRANCH-NORM-ALLOWED`: Condition: normalized repository-relative `path.posix` path is confined
 *   inside the repository root and matches no exclusion rule (explicitly allowing
 *   `.agent/orchestrate/`).
 *   Decision: exclusion classifier confirms the normalized path is permitted.
 *   Dependency: none.
 *   Outcome: returns `NormalizePathSuccessReturn` with `{ ok: true, normalizedPath, excluded: false }`.
 *
 * Branches (`hashRawBytes` — trusted form, `payload: { bytes: Uint8Array }`):
 * - `BRANCH-HASH-INVALID-DIGEST`: Condition: `deps.sha256` throws or returns a string that is not
 *   a 64-character lowercase hexadecimal digest.
 *   Decision: digest-format guard rejects non-canonical hex output or caught hasher failure without
 *   throwing across module boundaries.
 *   Dependency: `deps.sha256`.
 *   Outcome: returns `ManifestContractErrorReturn` (`hashFailure`).
 * - `BRANCH-HASH-SUCCESS`: Condition: `deps.sha256` returns a valid 64-character lowercase
 *   hexadecimal `SHA-256` digest over the raw `Uint8Array` bytes (`0` CRLF conversion).
 *   Decision: digest-format guard accepts the canonical lowercase hex digest.
 *   Dependency: `deps.sha256`.
 *   Outcome: returns `HashRawBytesSuccessReturn` with `{ ok: true, sha256 }`.
 *
 * Branches (`buildReleaseManifest` — trusted form, `params: { packageVersion }`, `payload: { repoRoot }`):
 * - `BRANCH-BUILD-INVALID-PARAMS`: Condition: `params.packageVersion` or `payload.repoRoot` is
 *   empty or whitespace-only.
 *   Decision: parameter guard refuses missing package version or repository root before disk reads.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`invalidParams`).
 * - `BRANCH-BUILD-MISSING-ALLOWLIST-ENTRY`: Condition: any path in `VERBATIM_ALLOWLIST_PATHS` is
 *   absent under `payload.repoRoot` or `deps.statPath` fails for it.
 *   Decision: allowlist presence check fails closed when a required starter-harness path is missing.
 *   Dependency: `deps.statPath`.
 *   Outcome: returns `ManifestContractErrorReturn` (`missingAllowlistPath`).
 * - `BRANCH-BUILD-FILTER-EXCLUDED`: Condition: recursive traversal under an allowlisted directory
 *   encounters an entry whose normalized `path.posix` path is classified as excluded.
 *   Decision: traversal skips the excluded file or directory subtree non-destructively without
 *   reading its contents or adding it to `files`.
 *   Dependency: `deps.readDir`, `deps.statPath`.
 *   Outcome: excludes the path from `ReleaseManifest.files` and continues traversal.
 * - `BRANCH-BUILD-READ-OR-HASH-FAILURE`: Condition: `deps.readDir`, `deps.readFileBytes`, or
 *   `deps.sha256` fails for an included path or yields an invalid digest.
 *   Decision: error-handling path converts the I/O or digest failure into a typed error arm.
 *   Dependency: `deps.readDir`, `deps.readFileBytes`, `deps.sha256`.
 *   Outcome: returns `ManifestContractErrorReturn` (`ioFailure` or `hashFailure`).
 * - `BRANCH-BUILD-SUCCESS`: Condition: all 16 allowlist paths exist, excluded subpaths are
 *   filtered out, `.agent/orchestrate/` is retained, and every included file hashes cleanly as raw
 *   bytes (`0` CRLF conversion).
 *   Decision: constructs `ReleaseManifest` with `schemaVersion: 1`, `packageVersion`,
 *   lexicographically sorted `path.posix` `files` digests, and `emptyDirs` equal to
 *   `EMPTY_SCAFFOLD_DIRS`.
 *   Dependency: `deps.statPath`, `deps.readDir`, `deps.readFileBytes`, `deps.sha256`.
 *   Outcome: returns `BuildReleaseManifestSuccessReturn` with `{ ok: true, manifest }`.
 *
 * Branches (`parseReleaseManifest` — validating form, `payload: unknown` narrowed to `{ json: string }`):
 * - `BRANCH-PARSE-INVALID-JSON`: Condition: `payload` is not an object matching `{ json: string }`
 *   or `JSON.parse(payload.json)` fails.
 *   Decision: entry guard requires `{ json: string }` and catches JSON syntax errors into an error arm.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`invalidJson`).
 * - `BRANCH-PARSE-UNSUPPORTED-VERSION`: Condition: parsed JSON object has a missing or unsupported
 *   `schemaVersion` (anything other than `MANIFEST_SCHEMA_VERSION` = `1`).
 *   Decision: schema-version guard fails closed with zero hidden defaults.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`unsupportedSchemaVersion`).
 * - `BRANCH-PARSE-MALFORMED-SHAPE`: Condition: parsed JSON is not a plain object, `packageVersion`
 *   is missing or empty, `files` is not a plain string-valued record, or `emptyDirs` is not a
 *   string array.
 *   Decision: owned `ReleaseManifest` structural guard rejects malformed fields fail-closed.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`malformedManifest`).
 * - `BRANCH-PARSE-INVALID-FILE-ENTRY`: Condition: any `files` key fails repository-relative
 *   `path.posix` confinement, is non-canonical, matches an exclusion rule, or maps to a value that
 *   is not a 64-character lowercase hexadecimal `SHA-256` digest.
 *   Decision: per-entry path-confinement, exclusion, and digest-format guards fail closed.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`invalidFileEntry`).
 * - `BRANCH-PARSE-INVALID-SCAFFOLDS`: Condition: `emptyDirs` contains a path escape, duplicate
 *   entry, or does not match the exact six `EMPTY_SCAFFOLD_DIRS` paths.
 *   Decision: scaffold-directory guard enforces exact membership of the six declared scaffolds.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`invalidScaffoldDirs`).
 * - `BRANCH-PARSE-SUCCESS`: Condition: JSON parses cleanly and passes schema-version, structural,
 *   file-entry, and scaffold-directory guards.
 *   Decision: narrows untrusted `unknown` payload to a validated `ReleaseManifest`.
 *   Dependency: none.
 *   Outcome: returns `ParseReleaseManifestSuccessReturn` with `{ ok: true, manifest }`.
 *
 * Branches (`serializeReleaseManifest` — trusted form, `payload: ReleaseManifest`):
 * - `BRANCH-SERIALIZE-INVALID-MANIFEST`: Condition: `payload` fails schema-version, structural,
 *   file-entry, or scaffold-directory invariants.
 *   Decision: invariant guard refuses serialization before emitting JSON.
 *   Dependency: none.
 *   Outcome: returns `ManifestContractErrorReturn` (`unsupportedSchemaVersion`,
 *   `malformedManifest`, `invalidFileEntry`, or `invalidScaffoldDirs`).
 * - `BRANCH-SERIALIZE-SUCCESS`: Condition: `payload` satisfies every `ReleaseManifest` invariant.
 *   Decision: emits deterministic UTF-8 JSON with lexicographically sorted `files` keys, canonical
 *   `EMPTY_SCAFFOLD_DIRS` order, 2-space indentation, and trailing newline.
 *   Dependency: none.
 *   Outcome: returns `SerializeReleaseManifestSuccessReturn` with `{ ok: true, json }`.
 */
