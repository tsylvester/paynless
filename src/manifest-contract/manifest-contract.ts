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

import path from "node:path";

import {
  isManifestSchemaVersion, isNormalizePathPayload, isParseReleaseManifestPayload,
  isPlainRecord, isReleaseManifest, isSha256Hex,
} from "./manifest-contract.guard.ts";
import type {
  BuildReleaseManifestDeps, BuildReleaseManifestParams, BuildReleaseManifestPayload,
  BuildReleaseManifestReturn, HashRawBytesDeps, HashRawBytesParams, HashRawBytesPayload,
  HashRawBytesReturn, ManifestContractErrorCode, ManifestContractErrorReturn,
  ManifestSchemaVersion, NormalizePathDeps, NormalizePathParams, NormalizePathReturn,
  PackageContract, ParseReleaseManifestDeps, ParseReleaseManifestParams,
  ParseReleaseManifestReturn, PathEntryKind, ReleaseManifest, SerializeReleaseManifestDeps,
  SerializeReleaseManifestParams, SerializeReleaseManifestReturn,
} from "./manifest-contract.interface.ts";

export { MANIFEST_CONTRACT_ERROR_CODES, PATH_ENTRY_KINDS } from "./manifest-contract.interface.ts";

export type {
  BuildReleaseManifestDeps, BuildReleaseManifestFn, BuildReleaseManifestParams,
  BuildReleaseManifestPayload, BuildReleaseManifestReturn, BuildReleaseManifestSuccessReturn,
  HashRawBytesDeps, HashRawBytesFn, HashRawBytesParams, HashRawBytesPayload,
  HashRawBytesReturn, HashRawBytesSuccessReturn, ManifestContractErrorCode,
  ManifestContractErrorReturn, ManifestSchemaVersion, NormalizePathDeps, NormalizePathParams,
  NormalizePathPayload, NormalizePathReturn, NormalizePathSuccessReturn,
  NormalizeRepoRelativePathFn, PackageContract, PackageContractBin, PackageContractEngines,
  ParseReleaseManifestDeps, ParseReleaseManifestFn, ParseReleaseManifestParams,
  ParseReleaseManifestPayload, ParseReleaseManifestReturn, ParseReleaseManifestSuccessReturn,
  PathEntryKind, ReadDirFn, ReadFileBytesFn, ReleaseManifest, SerializeReleaseManifestDeps,
  SerializeReleaseManifestFn, SerializeReleaseManifestParams, SerializeReleaseManifestReturn,
  SerializeReleaseManifestSuccessReturn, Sha256Fn, StatPathFn,
} from "./manifest-contract.interface.ts";

export const MANIFEST_SCHEMA_VERSION: ManifestSchemaVersion = 1;

const LIFECYCLE_SCRIPTS: readonly ["prepack", "postpack"] = Object.freeze(["prepack", "postpack"]);

const REMOVED_OBSOLETE_PATHS: readonly [".agent/drop-in/", ".agent/drop-in/install.mts"] =
  Object.freeze([".agent/drop-in/", ".agent/drop-in/install.mts"]);

/**
 * Covers: TR-PKG-1
 * Root `package.json` packaging policy contract for `paynless`.
 *
 * @example
 * ```ts
 * import assert from "node:assert/strict";
 * import { PACKAGE_CONTRACT } from "./manifest-contract.ts";
 * assert.equal(PACKAGE_CONTRACT.name, "paynless");
 * assert.equal(PACKAGE_CONTRACT.type, "module");
 * assert.equal(PACKAGE_CONTRACT.engines.node, ">=22.18.0");
 * assert.equal(PACKAGE_CONTRACT.bin.paynless, "bin/paynless.mjs");
 * assert.equal(PACKAGE_CONTRACT.runtimeDependencyCount, 0);
 * assert.equal(PACKAGE_CONTRACT.buildStepCount, 0);
 * ```
 */
export const PACKAGE_CONTRACT: PackageContract = Object.freeze({
  name: "paynless",
  type: "module",
  engines: Object.freeze({ node: ">=22.18.0" }),
  bin: Object.freeze({ paynless: "bin/paynless.mjs" }),
  lifecycleScripts: LIFECYCLE_SCRIPTS,
  runtimeDependencyCount: 0,
  buildStepCount: 0,
  removedObsoletePaths: REMOVED_OBSOLETE_PATHS,
});

export const VERBATIM_ALLOWLIST_PATHS: readonly string[] = Object.freeze([
  ".agent/", ".claude/", ".codex/", ".config/nextest.toml", ".cursor/", ".devin/",
  ".github/copilot-instructions.md", ".github/skills/", ".vscode/", ".windsurf/",
  "AGENTS.md", "CLAUDE.md", "docs/agents/", "docs/development-flow-README.md",
  "docs/development-flow.md", "docs/templates/",
]);

export const EMPTY_SCAFFOLD_DIRS: readonly string[] = Object.freeze([
  "docs/background/", "docs/planning/", "docs/research/", "docs/owner-queue/",
  ".agent/handoffs/", ".agent/worktrees/",
]);

const EXCLUDED_DIR_PREFIXES: readonly string[] = Object.freeze([
  "docs/background", "docs/planning", "docs/research", "docs/owner-queue",
  ".agent/handoffs", ".agent/worktrees", ".agent/incoming", ".agent/drop-in",
]);

const EXCLUDED_EXACT_FILES: ReadonlySet<string> = new Set([".agent/paynless.lock.json"]);
const EMPTY_SCAFFOLD_SET: ReadonlySet<string> = new Set(EMPTY_SCAFFOLD_DIRS);
const WINDOWS_DRIVE_PREFIX = /^[A-Za-z]:/;

function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function fail(code: ManifestContractErrorCode, message: string, errPath?: string): ManifestContractErrorReturn {
  return errPath !== undefined ? { ok: false, code, message, path: errPath } : { ok: false, code, message };
}

function isExcludedRepoRelativePath(normalizedPosixPath: string): boolean {
  const trimmed = normalizedPosixPath.endsWith("/") ? normalizedPosixPath.slice(0, -1) : normalizedPosixPath;
  if (EXCLUDED_EXACT_FILES.has(trimmed)) return true;
  for (const dirPrefix of EXCLUDED_DIR_PREFIXES) {
    if (trimmed === dirPrefix || trimmed.startsWith(`${dirPrefix}/`)) return true;
  }
  const segments = trimmed.split("/");
  if (segments.includes("target")) return true;
  const lastSegment = segments[segments.length - 1] ?? "";
  return lastSegment.endsWith(".local.json") || lastSegment.endsWith(".local.toml");
}

function joinRepoPath(repoRoot: string, relPosixPath: string): string {
  return `${repoRoot.replace(/[\\/]+$/, "")}/${relPosixPath.replace(/^\/+/, "")}`;
}

function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message.length > 0 ? caught.message : fallback;
}

async function hashFileAt(deps: BuildReleaseManifestDeps, repoRoot: string, relPosixPath: string): Promise<HashRawBytesReturn> {
  let bytes: Uint8Array;
  try {
    bytes = await deps.readFileBytes(joinRepoPath(repoRoot, relPosixPath));
  } catch (caught: unknown) {
    return fail("ioFailure", errorMessage(caught, `Failed to read file: ${relPosixPath}`), relPosixPath);
  }
  const hashed = hashRawBytes({ sha256: deps.sha256 }, {}, { bytes });
  return hashed.ok ? hashed : fail("hashFailure", hashed.message, relPosixPath);
}

/**
 * Covers: TR-PKG-2, TR-MOD-1, BRANCH-NORM-ALLOWED
 * Normalizes a repository-relative path to `path.posix` form, enforcing repository-root
 * confinement and classifying non-destructive exclusions.
 *
 * @example
 * ```ts
 * import { normalizeRepoRelativePath } from "./manifest-contract.ts";
 * const result = normalizeRepoRelativePath({}, {}, { path: ".agent\\orchestrate\\settings.json" });
 * // result => { ok: true, normalizedPath: ".agent/orchestrate/settings.json", excluded: false }
 * ```
 */
export function normalizeRepoRelativePath(_deps: NormalizePathDeps, _params: NormalizePathParams, payload: unknown): NormalizePathReturn {
  if (!isNormalizePathPayload(payload)) {
    return fail("invalidPath", "Payload must be an object with a non-empty string path.");
  }
  const raw = payload.path;
  if (raw.includes("\0") || raw.startsWith("/") || raw.startsWith("\\") || WINDOWS_DRIVE_PREFIX.test(raw)) {
    return fail("pathEscape", "Path must be confined within the repository root.", raw);
  }
  const normalized = path.posix.normalize(raw.replaceAll("\\", "/"));
  if (normalized.length === 0 || normalized === "." || normalized === "./" || normalized === ".." || normalized.startsWith("../") || normalized.startsWith("/")) {
    return fail("pathEscape", "Normalized path escapes the repository root.", raw);
  }
  return { ok: true, normalizedPath: normalized, excluded: isExcludedRepoRelativePath(normalized) };
}

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-HASH-SUCCESS
 * Computes a raw-byte lowercase 64-character hexadecimal `SHA-256` digest via injected `deps.sha256`
 * without performing any CRLF conversion.
 *
 * @example
 * ```ts
 * import { createHash } from "node:crypto";
 * import { hashRawBytes } from "./manifest-contract.ts";
 * const result = hashRawBytes(
 *   { sha256: (bytes) => createHash("sha256").update(bytes).digest("hex") },
 *   {},
 *   { bytes: Buffer.from("paynless\r\n", "utf8") },
 * );
 * ```
 */
export function hashRawBytes(deps: HashRawBytesDeps, _params: HashRawBytesParams, payload: HashRawBytesPayload): HashRawBytesReturn {
  let digest: unknown;
  try {
    digest = deps.sha256(payload.bytes);
  } catch (caught: unknown) {
    return fail("hashFailure", errorMessage(caught, "SHA-256 hasher threw an error."));
  }
  if (!isSha256Hex(digest)) {
    return fail("hashFailure", "SHA-256 digest must be a 64-character lowercase hexadecimal string.");
  }
  return { ok: true, sha256: digest };
}

/**
 * Covers: TR-PKG-2, TR-PKG-3, TR-VER-1, BRANCH-BUILD-SUCCESS
 * Walks the 16 verbatim allowlist paths under `payload.repoRoot` using injected filesystem and
 * hashing handles, skips excluded subpaths non-destructively, hashes raw bytes without CRLF
 * conversion, and returns a deterministic version-1 `ReleaseManifest`.
 *
 * @example
 * ```ts
 * import { createHash } from "node:crypto";
 * import { buildReleaseManifest } from "./manifest-contract.ts";
 * const result = await buildReleaseManifest(
 *   {
 *     statPath: async (p) => (p.endsWith(".md") || p.endsWith(".toml") ? "file" : "directory"),
 *     readDir: async () => [],
 *     readFileBytes: async () => new Uint8Array(),
 *     sha256: (bytes) => createHash("sha256").update(bytes).digest("hex"),
 *   },
 *   { packageVersion: "0.1.0" },
 *   { repoRoot: "/repo" },
 * );
 * ```
 */
export async function buildReleaseManifest(deps: BuildReleaseManifestDeps, params: BuildReleaseManifestParams, payload: BuildReleaseManifestPayload): Promise<BuildReleaseManifestReturn> {
  if (params.packageVersion.trim().length === 0 || payload.repoRoot.trim().length === 0) {
    return fail("invalidParams", "packageVersion and repoRoot must be non-empty strings.");
  }

  const collected = new Map<string, string>();
  const pendingDirs: string[] = [];

  for (const allowEntry of VERBATIM_ALLOWLIST_PATHS) {
    const expectsDir = allowEntry.endsWith("/");
    const relTrimmed = expectsDir ? allowEntry.slice(0, -1) : allowEntry;
    let entryKind: PathEntryKind;
    try {
      entryKind = await deps.statPath(joinRepoPath(payload.repoRoot, relTrimmed));
    } catch (caught: unknown) {
      return fail("missingAllowlistPath", errorMessage(caught, `Required allowlist path could not be stated: ${allowEntry}`), allowEntry);
    }
    if (entryKind === "missing" || (expectsDir && entryKind !== "directory") || (!expectsDir && entryKind !== "file")) {
      return fail("missingAllowlistPath", `Required allowlist path is missing or has unexpected type: ${allowEntry}`, allowEntry);
    }
    if (expectsDir) {
      pendingDirs.push(relTrimmed);
    } else {
      const hashed = await hashFileAt(deps, payload.repoRoot, relTrimmed);
      if (!hashed.ok) return hashed;
      collected.set(relTrimmed, hashed.sha256);
    }

    while (pendingDirs.length > 0) {
      const relDir = pendingDirs.pop();
      if (relDir === undefined) break;
      let entries: readonly string[];
      try {
        entries = await deps.readDir(joinRepoPath(payload.repoRoot, relDir));
      } catch (caught: unknown) {
        return fail("ioFailure", errorMessage(caught, `Failed to read directory: ${relDir}`), relDir);
      }
      const childDirs: string[] = [];
      for (const entryName of [...entries].sort(compareLex)) {
        const normalized = normalizeRepoRelativePath({}, {}, { path: `${relDir}/${entryName}` });
        if (!normalized.ok) return normalized;
        if (normalized.excluded) continue;
        let childKind: PathEntryKind;
        try {
          childKind = await deps.statPath(joinRepoPath(payload.repoRoot, normalized.normalizedPath));
        } catch (caught: unknown) {
          return fail("ioFailure", errorMessage(caught, `Failed to stat path: ${normalized.normalizedPath}`), normalized.normalizedPath);
        }
        switch (childKind) {
          case "directory":
            childDirs.push(normalized.normalizedPath);
            continue;
          case "file": {
            const hashed = await hashFileAt(deps, payload.repoRoot, normalized.normalizedPath);
            if (!hashed.ok) return hashed;
            collected.set(normalized.normalizedPath, hashed.sha256);
            continue;
          }
          case "missing":
          case "other":
            continue;
        }
        const exhaustive: never = childKind;
        return exhaustive;
      }
      for (let i = childDirs.length - 1; i >= 0; i -= 1) pendingDirs.push(childDirs[i]);
    }
  }

  const sortedFiles: Record<string, string> = {};
  for (const key of [...collected.keys()].sort(compareLex)) {
    const digest = collected.get(key);
    if (digest !== undefined) sortedFiles[key] = digest;
  }

  return {
    ok: true,
    manifest: { schemaVersion: MANIFEST_SCHEMA_VERSION, packageVersion: params.packageVersion, files: sortedFiles, emptyDirs: [...EMPTY_SCAFFOLD_DIRS] },
  };
}

function validateReleaseManifestInvariants(candidate: unknown): ParseReleaseManifestReturn {
  if (!isPlainRecord(candidate)) {
    return fail("malformedManifest", "Manifest root must be a plain JSON object.");
  }
  if (!isManifestSchemaVersion(candidate.schemaVersion)) {
    return fail("unsupportedSchemaVersion", `Unsupported or missing manifest schemaVersion; expected ${MANIFEST_SCHEMA_VERSION}.`);
  }
  if (!isReleaseManifest(candidate)) {
    return fail("malformedManifest", "Manifest does not match the ReleaseManifest structural schema.");
  }

  for (const [filePath, digest] of Object.entries(candidate.files)) {
    if (filePath.includes("\\") || filePath.endsWith("/") || filePath.trim() !== filePath) {
      return fail("invalidFileEntry", `Manifest file key is not canonical path.posix: ${filePath}`, filePath);
    }
    const normalized = normalizeRepoRelativePath({}, {}, { path: filePath });
    if (!normalized.ok || normalized.excluded || normalized.normalizedPath !== filePath) {
      return fail("invalidFileEntry", `Manifest file key is escaping, non-canonical, or excluded: ${filePath}`, filePath);
    }
    if (!isSha256Hex(digest)) {
      return fail("invalidFileEntry", `Manifest file digest is not a 64-character lowercase SHA-256 hex string: ${filePath}`, filePath);
    }
  }

  if (candidate.emptyDirs.length !== EMPTY_SCAFFOLD_DIRS.length) {
    return fail("invalidScaffoldDirs", `Manifest emptyDirs must contain the exact ${EMPTY_SCAFFOLD_DIRS.length} declared scaffold directories.`);
  }
  const seenScaffolds = new Set<string>();
  for (const dirPath of candidate.emptyDirs) {
    if (!EMPTY_SCAFFOLD_SET.has(dirPath) || seenScaffolds.has(dirPath)) {
      return fail("invalidScaffoldDirs", `Invalid or duplicate scaffold directory entry: ${dirPath}`, dirPath);
    }
    seenScaffolds.add(dirPath);
  }

  return { ok: true, manifest: candidate };
}

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-PARSE-SUCCESS
 * Parses and validates an untrusted JSON payload into a version-1 `ReleaseManifest`, failing
 * closed on syntax errors, unsupported schema versions, malformed shapes, invalid file entries,
 * or invalid scaffold directories.
 *
 * @example
 * ```ts
 * import { EMPTY_SCAFFOLD_DIRS, parseReleaseManifest } from "./manifest-contract.ts";
 * const json = JSON.stringify({
 *   schemaVersion: 1,
 *   packageVersion: "0.1.0",
 *   files: { "AGENTS.md": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
 *   emptyDirs: EMPTY_SCAFFOLD_DIRS,
 * });
 * const result = parseReleaseManifest({}, {}, { json });
 * ```
 */
export function parseReleaseManifest(_deps: ParseReleaseManifestDeps, _params: ParseReleaseManifestParams, payload: unknown): ParseReleaseManifestReturn {
  if (!isParseReleaseManifestPayload(payload)) {
    return fail("invalidJson", "Payload must be an object with a string json property.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload.json);
  } catch (caught: unknown) {
    return fail("invalidJson", errorMessage(caught, "Manifest JSON could not be parsed."));
  }
  return validateReleaseManifestInvariants(parsed);
}

/**
 * Covers: TR-PKG-3, TR-VER-1, BRANCH-SERIALIZE-SUCCESS
 * Validates a `ReleaseManifest` and serializes it to deterministic 2-space UTF-8 JSON with
 * lexicographically sorted `files` keys, canonical `EMPTY_SCAFFOLD_DIRS` order, and a trailing
 * newline.
 *
 * @example
 * ```ts
 * import { EMPTY_SCAFFOLD_DIRS, serializeReleaseManifest } from "./manifest-contract.ts";
 * const result = serializeReleaseManifest({}, {}, {
 *   schemaVersion: 1,
 *   packageVersion: "0.1.0",
 *   files: { "AGENTS.md": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
 *   emptyDirs: EMPTY_SCAFFOLD_DIRS,
 * });
 * ```
 */
export function serializeReleaseManifest(_deps: SerializeReleaseManifestDeps, _params: SerializeReleaseManifestParams, payload: ReleaseManifest): SerializeReleaseManifestReturn {
  const validated = validateReleaseManifestInvariants(payload);
  if (!validated.ok) return validated;
  const sortedFiles: Record<string, string> = {};
  for (const key of Object.keys(validated.manifest.files).sort(compareLex)) {
    sortedFiles[key] = validated.manifest.files[key];
  }
  const canonical: ReleaseManifest = {
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    packageVersion: validated.manifest.packageVersion,
    files: sortedFiles,
    emptyDirs: [...EMPTY_SCAFFOLD_DIRS],
  };
  return { ok: true, json: `${JSON.stringify(canonical, null, 2)}\n` };
}
