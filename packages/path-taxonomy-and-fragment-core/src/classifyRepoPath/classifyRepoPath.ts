/**
 * @module classifyRepoPath
 * Pure deterministic four-class repository path classifier and exported
 * `PathTaxonomyPort` over {@link pathClassTypes}. Makes zero OS calls,
 * normalizes POSIX (`/`) and Windows (`\`) path separators identically, and
 * partitions every valid normalized repo-relative path into exactly one
 * mutually exclusive class (`Class A` Managed Shared, `Class B` Layered /
 * Managed-Fragment with exact sub-strategy `managed-block`,
 * `layered-baseline`, or `seed-once`, `Class C` Repo-Local Only marked
 * never-deleted with the `.paynless.json`-only exception predicate, or
 * `Class D` Paynless-Internal Excluded) with deterministic precedence over
 * mixed-class directory prefixes (`CF-01`: `.agent/orchestrate/**`,
 * `.agent/terminal-guard/**`, `.agent/nextest-measure/**`, and
 * `docs/planning/**` across `paynless-staging` vs. `consumer-repo` evaluation
 * contexts).
 *
 * Rationale (unenumerated path fallback): in `paynless-staging` context,
 * unenumerated repo-relative paths classify as `Class D` so release staging
 * remains strictly allowlist-only and never leaks internal files; in
 * `consumer-repo` context, unenumerated repo-relative paths classify as `Class C`
 * (never-deleted, untouched) so consumer-owned files outside the harness
 * surface are never modified or removed.
 *
 * Error contract (`PathTaxonomyError`): untrusted payload validation and path
 * normalization refusals return `PathTaxonomyError` carrying
 * `disposition: "valueRefusal"`, `kind: "invalid-path"`, closed-set
 * `reason: PathTaxonomyRefusalReason` (`"invalid-payload" | "empty-path" |
 * "nul-byte" | "absolute-path" | "parent-traversal"`), and `detail: string`
 * so each refusal cause is explicitly typed and distinguishable.
 *
 * Folder dependencies: {@link pathClassTypes}.
 *
 * Requirements:
 * - `REQ-M1-TAX-01`
 * - `REQ-M1-TAX-02`
 * - `REQ-M1-TAX-03`
 * - `REQ-M1-TAX-04`
 * - `REQ-M1-TAX-05`
 *
 * Branches (`classifyRepoPath`):
 * - `BRANCH-INVALID-PATH`: Condition: raw path input is empty, contains a NUL
 *   byte, is absolute (leading `/` or `\` or Windows drive prefix), or
 *   contains a parent-directory traversal (`..`) segment after separator
 *   normalization.
 *   Decision: pure normalizer rejects the malformed or escaping path before
 *   taxonomy matching. Dependency: none.
 *   Outcome: returns typed `PathTaxonomyError` (`valueRefusal`,
 *   `invalid-path`) carrying the rejected input detail.
 * - `BRANCH-CLASS-D-FORBIDDEN-OR-STAGING-INTERNAL`: Condition: normalized
 *   repo-relative path matches an unconditionally excluded path
 *   (`.agent/nextest-measure/target/**`, `.agent/drop-in/report.json`,
 *   `.agent/drop-in/incoming/**`, `target/**`, `node_modules/**`, `test.log`,
 *   or `*.log`), or evaluation context is `paynless-staging` and path matches
 *   a `Paynless`-internal excluded path (`docs/planning/**`,
 *   `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, root
 *   `README.md`, `.agent/handoffs/**`, `.agent/worktrees/**`,
 *   `apps/paynless-site/**`, or `*site*`).
 *   Decision: `Class D` exclusion rules evaluate before broader mixed-class
 *   directory prefixes (`CF-01`) and before consumer `apps/**` / `docs/**`
 *   rules. Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassDClassification`) with normalized POSIX path,
 *   `pathClass: "class-d"`, `evaluationContext`, and `isForbiddenSitePath` (physically excluded from releases).
 * - `BRANCH-CLASS-B-MANAGED-BLOCK`: Condition: normalized repo-relative path
 *   is `.gitignore`.
 *   Decision: exact `Class B` `managed-block` match (`# >>> paynless managed`
 *   ... `# <<< paynless managed`). Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassBClassification`) with normalized POSIX path,
 *   `pathClass: "class-b"`, `evaluationContext`, and `strategy: "managed-block"`.
 * - `BRANCH-CLASS-B-LAYERED-BASELINE`: Condition: normalized repo-relative
 *   path is `.claude/settings.json`.
 *   Decision: exact `Class B` `layered-baseline` match (paired with Class C
 *   `.claude/settings.local.json`). Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassBClassification`) with normalized POSIX path,
 *   `pathClass: "class-b"`, `evaluationContext`, and `strategy: "layered-baseline"`.
 * - `BRANCH-CLASS-B-SEED-ONCE`: Condition: normalized repo-relative path is
 *   one of `.agent/orchestrate/settings.json`, `.vscode/settings.json`,
 *   `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`,
 *   or `.codex/README.md`.
 *   Decision: exact `Class B` `seed-once` match evaluated before the broader
 *   `.agent/orchestrate/**` `Class A` prefix (`CF-01`). Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassBClassification`) with normalized POSIX path,
 *   `pathClass: "class-b"`, `evaluationContext`, and `strategy: "seed-once"`.
 * - `BRANCH-CLASS-C-PAYNLESS-CONFIG`: Condition: normalized repo-relative
 *   path is `.paynless.json`.
 *   Decision: exact `Class C` match flagged as the sole `.paynless.json`
 *   exception path (`isPaynlessConfigException: true`, never-deleted).
 *   Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassCClassification`) with normalized POSIX path,
 *   `pathClass: "class-c"`, `evaluationContext`, and
 *   `isPaynlessConfigException: true`.
 * - `BRANCH-CLASS-C-LOCAL-OVERLAY-OR-PROTECTED`: Condition: normalized
 *   repo-relative path matches `*.local.json` or `*.local.toml` (taking
 *   precedence over `.agent/orchestrate/**` and `.agent/terminal-guard/**`
 *   per `CF-01`), or matches an enumerated `Class C` path (`specs/**`,
 *   `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`,
 *   `package.json`, `tsconfig.json`, `packages/**`, `crates/**`, `src/**`,
 *   `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`,
 *   `benches/**`), or evaluation context is `consumer-repo` and path matches
 *   `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`,
 *   `docs/background/**`, `.agent/worktrees/**`, or `.agent/handoffs/**`.
 *   Decision: `Class C` local-overlay and protected-path rules evaluate before
 *   broader `Class A` prefixes (`CF-01`) with `isPaynlessConfigException: false`
 *   (never-deleted). Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassCClassification`) with normalized POSIX path,
 *   `pathClass: "class-c"`, `evaluationContext`, and
 *   `isPaynlessConfigException: false`.
 * - `BRANCH-CLASS-A-MANAGED-SHARED`: Condition: normalized repo-relative path
 *   matches an enumerated `Class A` path (`docs/agents/**`,
 *   `docs/templates/**`, `docs/development-flow.md`,
 *   `docs/development-flow-README.md`, `AGENTS.md`, `CLAUDE.md`,
 *   `.github/copilot-instructions.md`, `.github/skills/**`,
 *   `.cursor/commands/**`, `.cursor/rules/**`, `.cursor/scope-guard/**`,
 *   `.cursor/terminal-guard/**`, `.cursor/hooks.json`, `.claude/agents/**`,
 *   `.claude/hooks/**`, `.claude/terminal-guard/**`, `.agent/orchestrate/**`,
 *   `.agent/scope-guard/**`, `.agent/terminal-guard/**`,
 *   `.agent/skills-sync/**`, `.agent/nextest-measure/**`,
 *   `.agent/spec-guard/**`, `.devin/hooks/**`, `.windsurf/rules/**`,
 *   `.windsurf/terminal-guard.README.md`, or
 *   `.vscode/terminal-guard.README.md`) after `Class D`, `Class B`, and
 *   `Class C` exceptions have been excluded.
 *   Decision: `Class A` allowlist match with dedicated-directory flag set when
 *   under `docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`,
 *   `.cursor/rules/**`, or `.github/skills/**`. Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassAClassification`) with normalized POSIX path,
 *   `pathClass: "class-a"`, `evaluationContext`, and `inManagedDirectory` boolean.
 * - `BRANCH-UNENUMERATED-STAGING-FALLBACK`: Condition: valid normalized
 *   repo-relative path matches none of the explicit `Class D`, `Class B`,
 *   `Class C`, or `Class A` rules and evaluation context is
 *   `paynless-staging`.
 *   Decision: fail-closed allowlist fallback classifies unenumerated staging
 *   paths as `Class D`. Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassDClassification`) with normalized POSIX path,
 *   `pathClass: "class-d"`, `evaluationContext: "paynless-staging"`, and `isForbiddenSitePath: false`.
 * - `BRANCH-UNENUMERATED-CONSUMER-FALLBACK`: Condition: valid normalized
 *   repo-relative path matches none of the explicit `Class D`, `Class B`,
 *   `Class C`, or `Class A` rules and evaluation context is `consumer-repo`.
 *   Decision: non-destructive consumer fallback classifies unenumerated
 *   consumer paths as untouched `Class C`. Dependency: none.
 *   Outcome: returns `PathClassification` (`ClassCClassification`) with normalized POSIX path,
 *   `pathClass: "class-c"`, `evaluationContext`, and
 *   `isPaynlessConfigException: false`.
 *
 * Branches (`isDedicatedClassADir`):
 * - `BRANCH-DEDICATED-CLASS-A-INVALID-PATH`: Condition: raw path input fails
 *   repo-relative normalization (empty, NUL byte, absolute, or `..`
 *   traversal).
 *   Decision: pure normalizer refuses the malformed path. Dependency: none.
 *   Outcome: returns typed `PathTaxonomyError` (`valueRefusal`,
 *   `invalid-path`).
 * - `BRANCH-DEDICATED-CLASS-A-MATCH`: Condition: normalized repo-relative
 *   path lies beneath `docs/agents/**`, `docs/templates/**`,
 *   `.cursor/commands/**`, `.cursor/rules/**`, or `.github/skills/**`.
 *   Decision: dedicated `Class A` directory prefix matches. Dependency: none.
 *   Outcome: returns typed `DedicatedClassADirResult` with normalized POSIX
 *   path and `inDedicatedClassADir: true`.
 * - `BRANCH-DEDICATED-CLASS-A-NON-MATCH`: Condition: valid normalized
 *   repo-relative path lies outside all five dedicated `Class A` directories.
 *   Decision: dedicated `Class A` directory prefixes do not match.
 *   Dependency: none.
 *   Outcome: returns typed `DedicatedClassADirResult` with normalized POSIX
 *   path and `inDedicatedClassADir: false`.
 *
 * Branches (`isPaynlessConfigClassCException`):
 * - `BRANCH-CLASS-C-EXCEPTION-INVALID-PATH`: Condition: raw path input fails
 *   repo-relative normalization (empty, NUL byte, absolute, or `..`
 *   traversal).
 *   Decision: pure normalizer refuses the malformed path. Dependency: none.
 *   Outcome: returns typed `PathTaxonomyError` (`valueRefusal`,
 *   `invalid-path`).
 * - `BRANCH-CLASS-C-EXCEPTION-MATCH`: Condition: normalized repo-relative
 *   path equals `.paynless.json`.
 *   Decision: matches the sole `Class C` file `paynless` may create if absent
 *   on `install` or update `"version"` on `update`. Dependency: none.
 *   Outcome: returns typed `PaynlessConfigExceptionResult` with normalized
 *   POSIX path and `isPaynlessConfigException: true`.
 * - `BRANCH-CLASS-C-EXCEPTION-NON-MATCH`: Condition: valid normalized
 *   repo-relative path is any path other than `.paynless.json`.
 *   Decision: does not match the `.paynless.json`-only exception predicate.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessConfigExceptionResult` with normalized
 *   POSIX path and `isPaynlessConfigException: false`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, REQ-M1-TAX-03, REQ-M1-TAX-04, REQ-M1-TAX-05
 * import {
 *   classifyRepoPath,
 *   isDedicatedClassADir,
 *   isPaynlessConfigClassCException,
 *   pathTaxonomyPort,
 * } from "./classifyRepoPath.ts";
 *
 * const classA = classifyRepoPath(
 *   {},
 *   { evaluationContext: "consumer-repo" },
 *   { rawPath: "docs\\agents\\index.md" },
 * );
 * const classB = pathTaxonomyPort.classifyRepoPath(
 *   { evaluationContext: "consumer-repo" },
 *   { rawPath: ".gitignore" },
 * );
 * const dedicated = isDedicatedClassADir({}, {}, { rawPath: "docs/agents/index.md" });
 * const configException = isPaynlessConfigClassCException({}, {}, { rawPath: ".paynless.json" });
 * const stagingExcluded = classifyRepoPath(
 *   {},
 *   { evaluationContext: "paynless-staging" },
 *   { rawPath: "apps/paynless-site/index.html" },
 * );
 * ```
 */

import {
  isClassifyRepoPathParams,
  isRepoPathPayload,
} from "./classifyRepoPath.guard.ts";
import type {
  ClassifyRepoPathFn,
  ClassifyRepoPathParams,
  IsDedicatedClassADirFn,
  IsPaynlessConfigClassCExceptionFn,
  PathTaxonomyError,
  PathTaxonomyPort,
  PathTaxonomyRefusalReason,
} from "./classifyRepoPath.interface.ts";

export {
  isClassifyRepoPathParams,
  isClassifyRepoPathReturn,
  isDedicatedClassADirResult,
  isIsDedicatedClassADirReturn,
  isIsPaynlessConfigClassCExceptionReturn,
  isPathTaxonomyError,
  isPathTaxonomyErrorDisposition,
  isPathTaxonomyErrorKind,
  isPathTaxonomyRefusalReason,
  isPaynlessConfigExceptionResult,
  isRepoPathPayload,
} from "./classifyRepoPath.guard.ts";

export {
  PATH_TAXONOMY_ERROR_DISPOSITIONS,
  PATH_TAXONOMY_ERROR_KINDS,
  PATH_TAXONOMY_REFUSAL_REASONS,
} from "./classifyRepoPath.interface.ts";

export type {
  ClassifyRepoPathDeps,
  ClassifyRepoPathFn,
  ClassifyRepoPathParams,
  ClassifyRepoPathReturn,
  DedicatedClassADirResult,
  IsDedicatedClassADirDeps,
  IsDedicatedClassADirFn,
  IsDedicatedClassADirParams,
  IsDedicatedClassADirReturn,
  IsPaynlessConfigClassCExceptionDeps,
  IsPaynlessConfigClassCExceptionFn,
  IsPaynlessConfigClassCExceptionParams,
  IsPaynlessConfigClassCExceptionReturn,
  PathTaxonomyError,
  PathTaxonomyErrorDisposition,
  PathTaxonomyErrorKind,
  PathTaxonomyPort,
  PathTaxonomyPortClassifyRepoPathFn,
  PathTaxonomyPortIsDedicatedClassADirFn,
  PathTaxonomyPortIsPaynlessConfigClassCExceptionFn,
  PathTaxonomyRefusalReason,
  PaynlessConfigExceptionResult,
  RepoPathPayload,
} from "./classifyRepoPath.interface.ts";

const WINDOWS_DRIVE_PREFIX = /^[a-zA-Z]:/;

const UNCONDITIONAL_CLASS_D_EXACT: ReadonlySet<string> = new Set([
  ".agent/drop-in/report.json",
  "test.log",
]);

const UNCONDITIONAL_CLASS_D_PREFIXES: readonly string[] = [
  ".agent/nextest-measure/target",
  ".agent/drop-in/incoming",
  "target",
  "node_modules",
];

const STAGING_CLASS_D_EXACT: ReadonlySet<string> = new Set(["README.md"]);

const STAGING_CLASS_D_PREFIXES: readonly string[] = [
  "docs/planning",
  "docs/research",
  "docs/owner-queue",
  "docs/background",
  ".agent/handoffs",
  ".agent/worktrees",
  "apps/paynless-site",
];

const CLASS_B_SEED_ONCE_EXACT: ReadonlySet<string> = new Set([
  ".agent/orchestrate/settings.json",
  ".vscode/settings.json",
  ".config/nextest.toml",
  ".cargo/audit.toml",
  ".codex/config.sample.toml",
  ".codex/README.md",
]);

const CLASS_C_ENUMERATED_EXACT: ReadonlySet<string> = new Set([
  "Cargo.toml",
  "Cargo.lock",
  "deny.toml",
  "rust-toolchain.toml",
  "package.json",
  "tsconfig.json",
]);

const CLASS_C_ENUMERATED_PREFIXES: readonly string[] = [
  "specs",
  "packages",
  "crates",
  "src",
  "tests",
  "apps",
  "shells",
  "services",
  "fuzz",
  "benches",
];

const CONSUMER_CLASS_C_PREFIXES: readonly string[] = [
  "docs/owner-queue",
  "docs/planning",
  "docs/research",
  "docs/background",
  ".agent/worktrees",
  ".agent/handoffs",
];

const CLASS_A_EXACT: ReadonlySet<string> = new Set([
  "docs/development-flow.md",
  "docs/development-flow-README.md",
  "AGENTS.md",
  "CLAUDE.md",
  ".github/copilot-instructions.md",
  ".cursor/hooks.json",
  ".windsurf/terminal-guard.README.md",
  ".vscode/terminal-guard.README.md",
]);

const CLASS_A_PREFIXES: readonly string[] = [
  "docs/agents",
  "docs/templates",
  ".github/skills",
  ".cursor/commands",
  ".cursor/rules",
  ".cursor/scope-guard",
  ".cursor/terminal-guard",
  ".claude/agents",
  ".claude/hooks",
  ".claude/terminal-guard",
  ".agent/orchestrate",
  ".agent/scope-guard",
  ".agent/terminal-guard",
  ".agent/skills-sync",
  ".agent/nextest-measure",
  ".agent/spec-guard",
  ".devin/hooks",
  ".windsurf/rules",
];

const DEDICATED_CLASS_A_PREFIXES: readonly string[] = [
  "docs/agents",
  "docs/templates",
  ".cursor/commands",
  ".cursor/rules",
  ".github/skills",
];

function createTaxonomyError(
  reason: PathTaxonomyRefusalReason,
  detail: string,
): PathTaxonomyError {
  return {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason,
    detail,
  };
}

function matchesDirPrefix(normalizedPath: string, prefix: string): boolean {
  return normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`);
}

function matchesAnyPrefix(
  normalizedPath: string,
  prefixes: readonly string[],
): boolean {
  return prefixes.some((prefix) => matchesDirPrefix(normalizedPath, prefix));
}

function isForbiddenSitePath(normalizedPath: string): boolean {
  return (
    matchesDirPrefix(normalizedPath, "apps/paynless-site") ||
    normalizedPath.toLowerCase().includes("site")
  );
}

function normalizeRepoRelativePath(
  payload: unknown,
): { readonly normalizedPath: string } | PathTaxonomyError {
  if (!isRepoPathPayload(payload)) {
    return createTaxonomyError("invalid-payload", "invalid-payload");
  }
  const { rawPath } = payload;
  if (rawPath.length === 0) {
    return createTaxonomyError("empty-path", rawPath);
  }
  if (rawPath.includes("\0")) {
    return createTaxonomyError("nul-byte", rawPath);
  }
  if (
    rawPath.startsWith("/") ||
    rawPath.startsWith("\\") ||
    WINDOWS_DRIVE_PREFIX.test(rawPath)
  ) {
    return createTaxonomyError("absolute-path", rawPath);
  }

  const cleanSegments: string[] = [];
  for (const segment of rawPath.replaceAll("\\", "/").split("/")) {
    if (segment === "..") {
      return createTaxonomyError("parent-traversal", rawPath);
    }
    if (segment.length > 0 && segment !== ".") {
      cleanSegments.push(segment);
    }
  }
  return cleanSegments.length === 0
    ? createTaxonomyError("empty-path", rawPath)
    : { normalizedPath: cleanSegments.join("/") };
}

function isUnconditionalClassD(normalizedPath: string): boolean {
  return (
    UNCONDITIONAL_CLASS_D_EXACT.has(normalizedPath) ||
    normalizedPath.endsWith(".log") ||
    matchesAnyPrefix(normalizedPath, UNCONDITIONAL_CLASS_D_PREFIXES)
  );
}

function isStagingInternalClassD(normalizedPath: string): boolean {
  return (
    STAGING_CLASS_D_EXACT.has(normalizedPath) ||
    matchesAnyPrefix(normalizedPath, STAGING_CLASS_D_PREFIXES) ||
    isForbiddenSitePath(normalizedPath)
  );
}

function isClassCLocalOrProtected(
  normalizedPath: string,
  evaluationContext: ClassifyRepoPathParams["evaluationContext"],
): boolean {
  return (
    normalizedPath.endsWith(".local.json") ||
    normalizedPath.endsWith(".local.toml") ||
    CLASS_C_ENUMERATED_EXACT.has(normalizedPath) ||
    matchesAnyPrefix(normalizedPath, CLASS_C_ENUMERATED_PREFIXES) ||
    (evaluationContext === "consumer-repo" &&
      matchesAnyPrefix(normalizedPath, CONSUMER_CLASS_C_PREFIXES))
  );
}

function isClassAManagedShared(normalizedPath: string): boolean {
  return (
    CLASS_A_EXACT.has(normalizedPath) ||
    matchesAnyPrefix(normalizedPath, CLASS_A_PREFIXES)
  );
}

/**
 * Pure deterministic four-class repository path classifier.
 */
export const classifyRepoPath: ClassifyRepoPathFn = (
  _deps,
  params,
  payload,
) => {
  if (!isClassifyRepoPathParams(params)) {
    return createTaxonomyError("invalid-payload", "invalid-evaluation-context");
  }
  const normalized = normalizeRepoRelativePath(payload);
  if ("disposition" in normalized) {
    return normalized;
  }

  const { normalizedPath } = normalized;
  const { evaluationContext } = params;

  if (
    isUnconditionalClassD(normalizedPath) ||
    (evaluationContext === "paynless-staging" &&
      isStagingInternalClassD(normalizedPath))
  ) {
    return {
      pathClass: "class-d",
      normalizedPath,
      evaluationContext,
      isForbiddenSitePath: isForbiddenSitePath(normalizedPath),
    };
  }
  if (normalizedPath === ".gitignore") {
    return {
      pathClass: "class-b",
      normalizedPath,
      evaluationContext,
      strategy: "managed-block",
    };
  }
  if (normalizedPath === ".claude/settings.json") {
    return {
      pathClass: "class-b",
      normalizedPath,
      evaluationContext,
      strategy: "layered-baseline",
    };
  }
  if (CLASS_B_SEED_ONCE_EXACT.has(normalizedPath)) {
    return {
      pathClass: "class-b",
      normalizedPath,
      evaluationContext,
      strategy: "seed-once",
    };
  }
  if (normalizedPath === ".paynless.json") {
    return {
      pathClass: "class-c",
      normalizedPath,
      evaluationContext,
      isPaynlessConfigException: true,
    };
  }
  if (isClassCLocalOrProtected(normalizedPath, evaluationContext)) {
    return {
      pathClass: "class-c",
      normalizedPath,
      evaluationContext,
      isPaynlessConfigException: false,
    };
  }
  if (isClassAManagedShared(normalizedPath)) {
    return {
      pathClass: "class-a",
      normalizedPath,
      evaluationContext,
      inManagedDirectory: matchesAnyPrefix(
        normalizedPath,
        DEDICATED_CLASS_A_PREFIXES,
      ),
    };
  }

  switch (evaluationContext) {
    case "paynless-staging":
      return {
        pathClass: "class-d",
        normalizedPath,
        evaluationContext,
        isForbiddenSitePath: false,
      };
    case "consumer-repo":
      return {
        pathClass: "class-c",
        normalizedPath,
        evaluationContext,
        isPaynlessConfigException: false,
      };
  }
};

/**
 * Pure deterministic predicate checking whether a repo-relative path lies beneath one of the five dedicated Class A directories.
 */
export const isDedicatedClassADir: IsDedicatedClassADirFn = (
  _deps,
  _params,
  payload,
) => {
  const normalized = normalizeRepoRelativePath(payload);
  if ("disposition" in normalized) {
    return normalized;
  }
  return {
    normalizedPath: normalized.normalizedPath,
    inDedicatedClassADir: matchesAnyPrefix(
      normalized.normalizedPath,
      DEDICATED_CLASS_A_PREFIXES,
    ),
  };
};

/**
 * Pure deterministic predicate checking whether a repo-relative path equals the sole Class C `.paynless.json` exception.
 */
export const isPaynlessConfigClassCException: IsPaynlessConfigClassCExceptionFn =
  (_deps, _params, payload) => {
    const normalized = normalizeRepoRelativePath(payload);
    if ("disposition" in normalized) {
      return normalized;
    }
    return {
      normalizedPath: normalized.normalizedPath,
      isPaynlessConfigException: normalized.normalizedPath === ".paynless.json",
    };
  };

/**
 * Exported stateless `PathTaxonomyPort` binding delegating synchronously to `classifyRepoPath`,
 * `isDedicatedClassADir`, and `isPaynlessConfigClassCException`.
 */
export const pathTaxonomyPort: PathTaxonomyPort = {
  classifyRepoPath: (params, payload) => classifyRepoPath({}, params, payload),
  isDedicatedClassADir: (params, payload) =>
    isDedicatedClassADir({}, params, payload),
  isPaynlessConfigClassCException: (params, payload) =>
    isPaynlessConfigClassCException({}, params, payload),
};
