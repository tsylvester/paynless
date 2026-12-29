/**
 * @module selfSourceAndSchemaVerifier
 * Package-internal pure read-only verifier for `Paynless` repository root
 * Class A and Class B baseline source paths, fail-closed integer
 * `"schema_version": 1` validation on enumerated `ITEM-05` harness-owned JSON
 * files, empty Class A `"toolchains"` in
 * `.agent/terminal-guard/allowlist.json`, `.gitignore` managed-block and
 * LF-normalized digest integrity, and zero Class D / `*site*` /
 * `apps/paynless-site/**` entries in any generated or staged
 * `paynless-manifest.json`, over
 * {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Folder dependencies:
 * {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/overlay-merge-core/guard-config-assets-port}.
 *
 * Requirements:
 * - `REQ-M2-SVC-01`
 * - `REQ-M2-SVC-02`
 * - `REQ-M2-SVC-03`
 *
 * Contracts:
 * - Baseline source path existence and taxonomy verification (`REQ-M2-SVC-01`):
 *   verifies that every required `Paynless` repository root Class A and Class B
 *   baseline source path declared by `StandardsCorpusPort` and
 *   `GuardConfigAssetsPort` exists under the declared target root via
 *   `FilesystemPort` and classifies within its expected Class A or Class B
 *   ownership class via `PathTaxonomyPort`, failing closed with exact
 *   offending-path diagnostics on any missing, unreadable, or misclassified
 *   baseline path.
 * - Harness-owned JSON schema and Class A allowlist purity verification
 *   (`REQ-M2-SVC-02`): validates integer `"schema_version": 1` fail-closed via
 *   `HarnessSchemaGuardPort` and `GuardConfigAssetsPort` strictly on the
 *   enumerated `ITEM-05` harness-owned JSON files present in the `Paynless`
 *   repository root (`.paynless.json`, `.paynless.lock.json`,
 *   `paynless-manifest.json`, `.agent/terminal-guard/allowlist.json`,
 *   `.agent/terminal-guard/allowlist.local.json`,
 *   `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`,
 *   `.agent/orchestrate/settings.local.json`), leaves native vendor IDE JSON
 *   files (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`) excluded from `"schema_version": 1` scope, and
 *   verifies that Class A `.agent/terminal-guard/allowlist.json` carries empty
 *   repo-specific `"toolchains"`.
 * - Managed `.gitignore` block, LF digest, and zero Class D manifest
 *   verification (`REQ-M2-SVC-03`): validates `.gitignore`
 *   `# >>> paynless managed` ... `# <<< paynless managed` block integrity and
 *   LF-normalized lowercase 64-hex SHA-256 digests via
 *   `DigestAndFragmentPort`, and verifies zero Class D, `*site*`, or
 *   `apps/paynless-site/**` entries in any generated or staged
 *   `paynless-manifest.json` present under the target root.
 * - Pure read-only boundary (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`, `REQ-M2-SVC-03`):
 *   operates deterministically and strictly in read-only mode over injected
 *   ports with zero uninjected OS calls, zero adapter dependencies, zero
 *   runtime third-party npm dependencies, zero disk mutations (never invoking
 *   `writeTextAtomic`, `deleteFile`, or `pruneEmptyDirectories`), and zero CLI
 *   exit code claims, returning structured `selfVerifyTypes` pass or
 *   fail-closed violation outcomes so exit-code mapping stays exclusively at
 *   CLI composition roots.
 *
 * Branches (`verifySelfSourceAndSchema`):
 * - `BRANCH-SVC-BASELINE-PATH-MISSING`: Condition: any required `Paynless`
 *   repository root Class A or Class B baseline source path declared by
 *   `StandardsCorpusPort.getInventory` or
 *   `GuardConfigAssetsPort.getBaselineInventory` is absent, fails target-root
 *   confinement, or cannot be inspected under `FilesystemPort`.
 *   Decision: fail-closed baseline presence guard records a missing or
 *   unreadable baseline path finding naming the exact repo-relative path and
 *   filesystem refusal detail.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `GuardConfigAssetsPort.getBaselineInventory`, `FilesystemPort.exists`,
 *   `FilesystemPort.stat`.
 *   Outcome: records a structured missing-baseline-path violation in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome naming every offending path without
 *   claiming any CLI exit code.
 * - `BRANCH-SVC-BASELINE-PATH-MISCLASSIFIED`: Condition: any declared Class A
 *   or Class B baseline source path fails `PathTaxonomyPort.classifyRepoPath`
 *   validation (returning `PathTaxonomyError`) or classifies outside its
 *   expected Class A or Class B baseline ownership class.
 *   Decision: fail-closed taxonomy guard rejects the invalid or misclassified
 *   baseline path and records the exact offending path alongside the expected
 *   class and actual classification or `PathTaxonomyError` detail.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: records a structured misclassified-baseline-path violation in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome naming every offending path without
 *   claiming any CLI exit code.
 * - `BRANCH-SVC-VENDOR-IDE-JSON-EXCLUDED`: Condition: a candidate JSON path
 *   under the target root classifies as `"excluded-vendor-ide-json"`
 *   (`.claude/settings*.json`, `.vscode/settings.json`, or
 *   `.cursor/hooks.json`) or `"other"` via
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`.
 *   Decision: schema scope guard exempts native vendor IDE JSON and
 *   non-harness JSON files from `"schema_version": 1` parsing without mutating
 *   them or emitting schema violations.
 *   Dependency: `HarnessSchemaGuardPort.classifyJsonSchemaTarget`.
 *   Outcome: emits zero schema findings for excluded vendor IDE JSON files and
 *   continues verification of enumerated `ITEM-05` harness-owned JSON files.
 * - `BRANCH-SVC-HARNESS-JSON-SCHEMA-REFUSAL`: Condition: an enumerated
 *   `ITEM-05` harness-owned JSON file present under the target root cannot be
 *   read via `FilesystemPort.readText` or fails fail-closed integer
 *   `"schema_version": 1` validation (missing `"schema_version"`, non-integer
 *   or unknown version, malformed or non-declarative JSON under `LIMIT-01`, or
 *   invalid schema shape) via `GuardConfigAssetsPort.validateBaselineAssets`
 *   or `HarnessSchemaGuardPort`.
 *   Decision: fail-closed schema guard rejects the unreadable or
 *   non-conformant harness-owned JSON file and preserves the exact offending
 *   repo-relative path and closed refusal detail.
 *   Dependency: `FilesystemPort.readText`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`,
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`.
 *   Outcome: records a structured schema violation finding in
 *   `selfVerifyTypes` naming the offending path and refusal cause and causes
 *   `verifySelfSourceAndSchema` to return a fail-closed failure outcome
 *   without claiming any CLI exit code.
 * - `BRANCH-SVC-NON-EMPTY-CLASS-A-TOOLCHAINS`: Condition: Class A
 *   `.agent/terminal-guard/allowlist.json` passes `"schema_version": 1`
 *   parsing but declares one or more repo-specific entries in `"toolchains"`.
 *   Decision: Class A baseline purity guard enforces that distributed
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`.
 *   Dependency: `GuardConfigAssetsPort.validateBaselineAssets`.
 *   Outcome: records a structured non-empty Class A `"toolchains"` violation
 *   naming `.agent/terminal-guard/allowlist.json` in `selfVerifyTypes`
 *   findings and causes `verifySelfSourceAndSchema` to return a fail-closed
 *   failure outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-GITIGNORE-BLOCK-OR-DIGEST-REFUSAL`: Condition: `.gitignore` is
 *   absent, unreadable via `FilesystemPort.readText`, fails single well-formed
 *   `# >>> paynless managed` ... `# <<< paynless managed` block validation via
 *   `DigestAndFragmentPort.validateGitignoreBlock`, or its LF-normalized
 *   SHA-256 digest from `DigestAndFragmentPort.computeLfSha256` disagrees with
 *   the expected digest recorded in any present generated or staged
 *   `paynless-manifest.json` or `.paynless.lock.json`.
 *   Decision: fail-closed managed-block and LF-digest integrity guard rejects
 *   missing, duplicated, reversed, or malformed markers and rejects digest
 *   mismatches.
 *   Dependency: `FilesystemPort.readText`,
 *   `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: records a structured `.gitignore` block or LF-digest violation
 *   naming `.gitignore` and exact refusal detail in `selfVerifyTypes` findings
 *   and causes `verifySelfSourceAndSchema` to return a fail-closed failure
 *   outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-MANIFEST-CLASS-D-OR-SITE-ENTRY`: Condition: any generated or
 *   staged `paynless-manifest.json` present under the target root contains an
 *   entry path rejected by `PathTaxonomyPort.classifyRepoPath`, classified as
 *   Class D, or matching `*site*` or `apps/paynless-site/**`.
 *   Decision: fail-closed manifest leak guard inspects every entry path of
 *   every present `paynless-manifest.json` and rejects any invalid, Class D,
 *   `*site*`, or `apps/paynless-site/**` entry.
 *   Dependency: `FilesystemPort.exists`,
 *   `FilesystemPort.listDirectoryRecursive`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: records a structured Class D or site-leak manifest violation
 *   naming both the manifest path and every offending entry path in
 *   `selfVerifyTypes` findings and causes `verifySelfSourceAndSchema` to
 *   return a fail-closed failure outcome without claiming any CLI exit code.
 * - `BRANCH-SVC-VERIFICATION-PASS`: Condition: all required Class A and
 *   Class B baseline source paths declared by `StandardsCorpusPort` and
 *   `GuardConfigAssetsPort` exist under the declared target root and classify
 *   within their expected Class A or Class B class via `PathTaxonomyPort`; all
 *   present enumerated `ITEM-05` harness-owned JSON files pass fail-closed
 *   integer `"schema_version": 1` validation via `HarnessSchemaGuardPort` and
 *   `GuardConfigAssetsPort` while native vendor IDE JSON files remain
 *   excluded; Class A `.agent/terminal-guard/allowlist.json` carries empty
 *   repo-specific `"toolchains"`; `.gitignore` satisfies
 *   `# >>> paynless managed` ... `# <<< paynless managed` integrity and
 *   LF-normalized SHA-256 digest verification via `DigestAndFragmentPort`; and
 *   every generated or staged `paynless-manifest.json` present under the
 *   target root contains zero Class D, `*site*`, or `apps/paynless-site/**`
 *   entries.
 *   Decision: assembles the immutable structured verification summary purely
 *   in memory with zero disk mutations and zero uninjected OS calls.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `GuardConfigAssetsPort.getBaselineInventory`,
 *   `GuardConfigAssetsPort.validateBaselineAssets`,
 *   `PathTaxonomyPort.classifyRepoPath`,
 *   `HarnessSchemaGuardPort.classifyJsonSchemaTarget`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`, `FilesystemPort.exists`,
 *   `FilesystemPort.stat`, `FilesystemPort.readText`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns an immutable `selfVerifyTypes` pass outcome with zero
 *   violations and verified baseline source, schema, `.gitignore` LF-digest,
 *   and manifest inspection summaries without claiming any CLI exit code.
 *
 * Rationale: Keeping baseline source path, harness JSON schema, Class A
 * allowlist purity, `.gitignore` managed-block and LF-digest, and zero Class D
 * manifest verification in a dedicated package-internal read-only module
 * isolates `REQ-M2-SVC-01` through `REQ-M2-SVC-03` from `docs/agents/**`
 * markdown link integrity verification and keeps the verifier purely over
 * injected ports with zero disk mutations and zero CLI exit code claims.
 */

import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import { isDeclarativeJsonObject } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { HARNESS_OWNED_JSON_KINDS } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  HarnessOwnedJsonKind,
  HarnessSchemaGuardError,
  PaynlessLock,
  PaynlessManifest,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { BaselineAssetOwnershipClass } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { OverlayMergeError } from "@paynless/overlay-merge-core/overlay-merge-types/interface";
import type {
  SelfVerifyFinding,
  SelfVerifyFindingKind,
} from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import type {
  VerifySelfSourceAndSchemaDeps,
  VerifySelfSourceAndSchemaFn,
} from "./selfSourceAndSchemaVerifier.interface.ts";

export type {
  VerifySelfSourceAndSchemaDeps,
  VerifySelfSourceAndSchemaFn,
  VerifySelfSourceAndSchemaParams,
  VerifySelfSourceAndSchemaPayload,
  VerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.interface.ts";

export {
  isVerifySelfSourceAndSchemaDeps,
  isVerifySelfSourceAndSchemaFn,
  isVerifySelfSourceAndSchemaParams,
  isVerifySelfSourceAndSchemaPayload,
  isVerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.guard.ts";

type Deps = VerifySelfSourceAndSchemaDeps;
type EmitFn = (kind: SelfVerifyFindingKind, path: string, msg: string) => void;
type MRec = { readonly path: string; readonly m: PaynlessManifest };

const ALLOWLIST = ".agent/terminal-guard/allowlist.json" as const;
const GITIGNORE = ".gitignore" as const;
const DIST_DIR = "dist" as const;
const ROOT_MANIFEST = "paynless-manifest.json" as const;
const VENDOR_JSON = [
  ".claude/settings.json",
  ".claude/settings.local.json",
  ".vscode/settings.json",
  ".cursor/hooks.json",
] as const;
const STAGING_CTX = { evaluationContext: "paynless-staging" } as const;
const SITE_RE = /site/i;
const SHA256_RE = /^[0-9a-f]{64}$/;
const K_MISS = "missing-required-baseline-path" as const;
const K_CLASS = "misclassified-baseline-path" as const;
const K_SCHEMA = "invalid-harness-json-schema" as const;
const K_TC = "non-empty-class-a-toolchains" as const;
const K_GIT = "gitignore-managed-block-or-digest-violation" as const;
const K_MAN = "forbidden-manifest-entry" as const;

const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function fmtFs(f: FilesystemFailure): string {
  const d: FilesystemFailureDisposition = f.disposition;
  const s = f.source.message;
  const body = s && s !== f.message ? `${f.message} (source: ${s})` : f.message;
  switch (d) {
    case "not-found":
    case "path-escape":
    case "permission-denied":
    case "io-error":
    case "invalid-path":
      return `${d}: ${body}`;
  }
  const exhaustive: never = d;
  return `${String(exhaustive)}: ${body}`;
}

function mapOwnership(o: BaselineAssetOwnershipClass): "class-a" | "class-b" {
  switch (o) {
    case "class-a":
      return "class-a";
    case "class-b-seed-once":
      return "class-b";
  }
  const exhaustive: never = o;
  return exhaustive;
}

function mapOverlayErr(err: OverlayMergeError): SelfVerifyFindingKind {
  if (
    err.path === ALLOWLIST &&
    err.message.toLowerCase().includes("toolchains")
  )
    return K_TC;
  switch (err.detail) {
    case "missing-required-baseline":
      return K_MISS;
    case "unreadable-config-input":
    case "malformed-or-non-declarative-json":
    case "missing-schema-version":
    case "non-integer-schema-version":
    case "unsupported-schema-version":
    case "schema-shape-violation":
    case "invalid-or-escaping-config-path":
      return K_SCHEMA;
  }
  const exhaustive: never = err.detail;
  return exhaustive;
}

function recordManifestErr(
  emit: EmitFn,
  p: string,
  err: HarnessSchemaGuardError,
): void {
  switch (err.detail) {
    case "forbidden-class-d-or-site-path":
    case "invalid-path": {
      const ep = err.path ?? "<unknown>";
      emit(K_MAN, p, `${p} entry ${ep} (${err.detail}): ${err.message}`);
      return;
    }
    case "missing-schema-version":
    case "non-integer-schema-version":
    case "unsupported-schema-version":
    case "malformed-or-non-declarative-json":
    case "schema-shape-violation":
      emit(K_SCHEMA, p, `${p} (${err.detail}): ${err.message}`);
      return;
  }
  const exhaustive: never = err.detail;
  void exhaustive;
}

async function verifyBaselines(deps: Deps, emit: EmitFn): Promise<void> {
  const { filesystemPort: fs, pathTaxonomyPort: pt } = deps;
  const byPath = new Map<string, "class-a" | "class-b">([
    [GITIGNORE, "class-b"],
  ]);
  const std = deps.standardsCorpusPort.getInventory({}, {});
  for (const x of std.item04Amendments) byPath.set(x.path, "class-a");
  for (const x of std.limit03Invariants) byPath.set(x.topicPath, "class-a");
  for (const a of deps.guardConfigAssetsPort.getBaselineInventory().assets) {
    byPath.set(a.path, mapOwnership(a.ownershipClass));
  }
  for (const [p, exp] of [...byPath.entries()].sort(([a], [b]) => cmp(a, b))) {
    const cls = pt.classifyRepoPath(STAGING_CTX, { rawPath: p });
    if ("disposition" in cls)
      emit(K_CLASS, p, `${p} (${cls.reason}): ${cls.detail}`);
    else if (cls.pathClass !== exp)
      emit(K_CLASS, p, `${p} is ${cls.pathClass}, expected ${exp}.`);
    const ex = await fs.exists({ relativePath: p });
    if (!ex.ok) {
      emit(K_MISS, p, `${p} exists failed: ${fmtFs(ex)}`);
      continue;
    }
    if (!ex.exists) {
      emit(K_MISS, p, `Required ${exp} baseline ${p} is missing.`);
      continue;
    }
    const st = await fs.stat({ relativePath: p });
    if (!st.ok) emit(K_MISS, p, `${p} stat failed: ${fmtFs(st)}`);
    else if (st.kind !== "file")
      emit(K_MISS, p, `Baseline ${p} is not a regular file.`);
  }
}

async function inspectHarnessJson(
  deps: Deps,
  kind: HarnessOwnedJsonKind,
  emit: EmitFn,
  manifests: MRec[],
): Promise<PaynlessLock | null> {
  const rd = await deps.filesystemPort.readText({ relativePath: kind });
  if (!rd.ok) {
    emit(K_SCHEMA, kind, `Read failed ${kind}: ${fmtFs(rd)}`);
    return null;
  }
  const g = deps.harnessSchemaGuardPort;
  const raw = { rawJson: rd.content };
  switch (kind) {
    case "paynless-manifest.json": {
      const r = g.parsePaynlessManifest({}, raw);
      if ("disposition" in r) recordManifestErr(emit, kind, r);
      else manifests.push({ path: kind, m: r });
      return null;
    }
    case ".paynless.json": {
      const r = g.parsePaynlessConfig({}, raw);
      if ("disposition" in r)
        emit(K_SCHEMA, kind, `${kind} (${r.detail}): ${r.message}`);
      return null;
    }
    case ".paynless.lock.json": {
      const r = g.parsePaynlessLock({}, raw);
      if (!("disposition" in r)) return r;
      emit(K_SCHEMA, kind, `${kind} (${r.detail}): ${r.message}`);
      return null;
    }
    case ".agent/terminal-guard/allowlist.json":
    case ".agent/terminal-guard/allowlist.local.json":
    case ".agent/scope-guard/policy.json":
    case ".agent/orchestrate/settings.json":
    case ".agent/orchestrate/settings.local.json": {
      const r = g.parseGuardConfig({ kind }, raw);
      if ("disposition" in r)
        emit(K_SCHEMA, kind, `${kind} (${r.detail}): ${r.message}`);
      else if (kind === ALLOWLIST) {
        const tc = r.fields["toolchains"];
        if (!isDeclarativeJsonObject(tc) || Object.keys(tc).length > 0)
          emit(K_TC, ALLOWLIST, `${ALLOWLIST} must carry empty "toolchains".`);
      }
      return null;
    }
  }
  const exhaustive: never = kind;
  void exhaustive;
  return null;
}

function inspectManifest(deps: Deps, rec: MRec, emit: EmitFn): void {
  const pt = deps.pathTaxonomyPort;
  const paths = [
    ...Object.keys(rec.m.class_a),
    ...Object.keys(rec.m.class_b),
  ].sort(cmp);
  for (const ep of paths) {
    const cls = pt.classifyRepoPath(STAGING_CTX, { rawPath: ep });
    if ("disposition" in cls) {
      const m = `${rec.path} invalid ${ep} (${cls.reason}): ${cls.detail}`;
      emit(K_MAN, rec.path, m);
    } else if (
      cls.pathClass === "class-d" ||
      SITE_RE.test(ep) ||
      SITE_RE.test(cls.normalizedPath)
    ) {
      const m = `${rec.path} disallowed Class D or site entry ${ep}.`;
      emit(K_MAN, rec.path, m);
    }
  }
}

async function verifyGitignore(
  deps: Deps,
  manifests: readonly MRec[],
  lock: PaynlessLock | null,
  emit: EmitFn,
): Promise<void> {
  const rd = await deps.filesystemPort.readText({ relativePath: GITIGNORE });
  if (!rd.ok) {
    emit(K_GIT, GITIGNORE, `Read ${GITIGNORE} failed: ${fmtFs(rd)}`);
    return;
  }
  const df = deps.digestAndFragmentPort;
  const blk = df.validateGitignoreBlock({}, { content: rd.content });
  if (!blk.ok) {
    const m = `${GITIGNORE} block (${blk.error.reason}): ${blk.error.message}`;
    emit(K_GIT, GITIGNORE, m);
  }
  const dig = df.computeLfSha256({}, { content: rd.content }).sha256Hex;
  if (!SHA256_RE.test(dig)) {
    emit(K_GIT, GITIGNORE, `Invalid LF SHA-256 digest for ${GITIGNORE}.`);
    return;
  }
  const refs: [string, string | undefined][] = manifests.map((r) => [
    r.path,
    r.m.class_b[GITIGNORE] ?? r.m.class_a[GITIGNORE],
  ]);
  if (lock)
    refs.push([
      ".paynless.lock.json",
      lock.class_b[GITIGNORE] ?? lock.class_a[GITIGNORE],
    ]);
  for (const [src, exp] of refs) {
    if (exp !== undefined && exp !== dig)
      emit(K_GIT, GITIGNORE, `${GITIGNORE} digest mismatch vs ${src}.`);
  }
}

/**
 * Pure read-only deterministic verifier of `Paynless` repository root Class A
 * and Class B baseline source paths, `ITEM-05` harness-owned JSON schemas,
 * empty Class A `"toolchains"`, `.gitignore` managed-block and LF digest
 * integrity, and zero Class D / `*site*` / `apps/paynless-site/**` manifest
 * entries (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`, `REQ-M2-SVC-03`).
 */
export const verifySelfSourceAndSchema: VerifySelfSourceAndSchemaFn = async (
  deps,
  _params,
  payload,
) => {
  const { filesystemPort: fs, harnessSchemaGuardPort: g } = deps;
  const out: SelfVerifyFinding[] = [];
  const emit: EmitFn = (kind, path, message) => {
    if (
      !out.some(
        (x) => x.kind === kind && x.path === path && x.message === message,
      )
    ) {
      out.push({ kind, path, message });
    }
  };
  const manifests: MRec[] = [];
  let lock: PaynlessLock | null = null;

  await verifyBaselines(deps, emit);

  const jsonPaths = new Set<string>([
    ...HARNESS_OWNED_JSON_KINDS,
    ...VENDOR_JSON,
  ]);
  const staged = new Set<string>(payload.manifestPaths ?? []);
  const distEx = await fs.exists({ relativePath: DIST_DIR });
  if (distEx.ok && distEx.exists) {
    const listed = await fs.listDirectoryRecursive({ relativePath: DIST_DIR });
    if (listed.ok) {
      for (const e of listed.entries) {
        const p = e.startsWith(`${DIST_DIR}/`) ? e : `${DIST_DIR}/${e}`;
        if (p.endsWith(`/${ROOT_MANIFEST}`)) staged.add(p);
      }
    }
  }

  for (const jp of [...jsonPaths].sort(cmp)) {
    const ex = await fs.exists({ relativePath: jp });
    if (!ex.ok || !ex.exists) continue;
    const tgt = g.classifyJsonSchemaTarget({}, { rawPath: jp });
    if ("disposition" in tgt) continue;
    switch (tgt.classification) {
      case "excluded-vendor-ide-json":
      case "other":
        continue;
      case "harness-owned-json":
        lock =
          (await inspectHarnessJson(deps, tgt.kind, emit, manifests)) ?? lock;
        continue;
    }
    const exhaustive: never = tgt;
    void exhaustive;
  }

  const baseVal = await deps.guardConfigAssetsPort.validateBaselineAssets();
  if ("disposition" in baseVal) {
    const mk = mapOverlayErr(baseVal);
    if (!out.some((f) => f.kind === mk && f.path === baseVal.path))
      emit(mk, baseVal.path, baseVal.message);
  }

  for (const mp of [...staged].sort(cmp)) {
    if (mp === ROOT_MANIFEST) continue;
    const ex = await fs.exists({ relativePath: mp });
    if (!ex.ok || !ex.exists) continue;
    const rd = await fs.readText({ relativePath: mp });
    if (!rd.ok) {
      emit(K_SCHEMA, mp, `Read failed ${mp}: ${fmtFs(rd)}`);
      continue;
    }
    const r = g.parsePaynlessManifest({}, { rawJson: rd.content });
    if ("disposition" in r) recordManifestErr(emit, mp, r);
    else manifests.push({ path: mp, m: r });
  }

  for (const rec of manifests) inspectManifest(deps, rec, emit);
  await verifyGitignore(deps, manifests, lock, emit);

  out.sort(
    (a, b) =>
      cmp(a.path, b.path) || cmp(a.kind, b.kind) || cmp(a.message, b.message),
  );
  return out.length > 0
    ? { status: "fail", report: { targetRoot: fs.targetRoot, findings: out } }
    : { status: "pass", report: { targetRoot: fs.targetRoot, findings: [] } };
};
