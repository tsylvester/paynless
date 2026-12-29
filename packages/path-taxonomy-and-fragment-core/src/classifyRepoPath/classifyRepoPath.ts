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
 * `docs/planning/**` across `paynless-staging` vs. `consumer` evaluation
 * contexts).
 *
 * Rationale (unenumerated path fallback): in `paynless-staging` context,
 * unenumerated repo-relative paths classify as `Class D` so release staging
 * remains strictly allowlist-only and never leaks internal files; in
 * `consumer` context, unenumerated repo-relative paths classify as `Class C`
 * (never-deleted, untouched) so consumer-owned files outside the harness
 * surface are never modified or removed.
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
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path
 *   and `class: "class-d"` (physically excluded from releases).
 * - `BRANCH-CLASS-B-MANAGED-BLOCK`: Condition: normalized repo-relative path
 *   is `.gitignore`.
 *   Decision: exact `Class B` `managed-block` match (`# >>> paynless managed`
 *   ... `# <<< paynless managed`). Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-b"`, and `strategy: "managed-block"`.
 * - `BRANCH-CLASS-B-LAYERED-BASELINE`: Condition: normalized repo-relative
 *   path is `.claude/settings.json`.
 *   Decision: exact `Class B` `layered-baseline` match (paired with Class C
 *   `.claude/settings.local.json`). Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-b"`, and `strategy: "layered-baseline"`.
 * - `BRANCH-CLASS-B-SEED-ONCE`: Condition: normalized repo-relative path is
 *   one of `.agent/orchestrate/settings.json`, `.vscode/settings.json`,
 *   `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`,
 *   or `.codex/README.md`.
 *   Decision: exact `Class B` `seed-once` match evaluated before the broader
 *   `.agent/orchestrate/**` `Class A` prefix (`CF-01`). Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-b"`, and `strategy: "seed-once"`.
 * - `BRANCH-CLASS-C-PAYNLESS-CONFIG`: Condition: normalized repo-relative
 *   path is `.paynless.json`.
 *   Decision: exact `Class C` match flagged as the sole `.paynless.json`
 *   exception path (`neverDelete: true`, `paynlessConfigException: true`).
 *   Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-c"`, `neverDelete: true`, and
 *   `paynlessConfigException: true`.
 * - `BRANCH-CLASS-C-LOCAL-OVERLAY-OR-PROTECTED`: Condition: normalized
 *   repo-relative path matches `*.local.json` or `*.local.toml` (taking
 *   precedence over `.agent/orchestrate/**` and `.agent/terminal-guard/**`
 *   per `CF-01`), or matches an enumerated `Class C` path (`specs/**`,
 *   `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`,
 *   `package.json`, `tsconfig.json`, `packages/**`, `crates/**`, `src/**`,
 *   `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`,
 *   `benches/**`), or evaluation context is `consumer` and path matches
 *   `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`,
 *   `docs/background/**`, `.agent/worktrees/**`, or `.agent/handoffs/**`.
 *   Decision: `Class C` local-overlay and protected-path rules evaluate before
 *   broader `Class A` prefixes (`CF-01`) with `neverDelete: true` and
 *   `paynlessConfigException: false`. Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-c"`, `neverDelete: true`, and
 *   `paynlessConfigException: false`.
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
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-a"`, and `inDedicatedClassADir` boolean.
 * - `BRANCH-UNENUMERATED-STAGING-FALLBACK`: Condition: valid normalized
 *   repo-relative path matches none of the explicit `Class D`, `Class B`,
 *   `Class C`, or `Class A` rules and evaluation context is
 *   `paynless-staging`.
 *   Decision: fail-closed allowlist fallback classifies unenumerated staging
 *   paths as `Class D`. Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path
 *   and `class: "class-d"`.
 * - `BRANCH-UNENUMERATED-CONSUMER-FALLBACK`: Condition: valid normalized
 *   repo-relative path matches none of the explicit `Class D`, `Class B`,
 *   `Class C`, or `Class A` rules and evaluation context is `consumer`.
 *   Decision: non-destructive consumer fallback classifies unenumerated
 *   consumer paths as untouched `Class C`. Dependency: none.
 *   Outcome: returns `PathClassificationResult` with normalized POSIX path,
 *   `class: "class-c"`, `neverDelete: true`, and
 *   `paynlessConfigException: false`.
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
 */
