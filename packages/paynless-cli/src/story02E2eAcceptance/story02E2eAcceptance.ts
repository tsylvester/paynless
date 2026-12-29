/**
 * @module story02E2eAcceptance
 * End-to-end story acceptance test specification for `STORY-02` (omitted from
 * `package.json` `exports` and excluded from the package unit test run per
 * `docs/agents/standards/testing/scopes/e2e.md`) over
 * {@link paynlessCliMainWiring}. Drives the real product interface
 * (`bin/paynless.mjs verify --self`, real `docs/agents/standards/**` corpus,
 * real guard and orchestrator loaders, and real `node --test` suites) with
 * zero port substitutes standing in for live interfaces. Folder checks compile
 * this module and execute none of its tests; `run-checks` dispatches it when
 * the walk reports `STORY-02` for acceptance, gating owner acceptance and never
 * a folder commit.
 *
 * Folder dependencies: {@link paynlessCliMainWiring}.
 *
 * Rationale: Isolating the `STORY-02` acceptance contract in a dedicated e2e
 * folder inside the CLI composition-root package keeps story-level full-stack
 * verification outside package unit tests and ensures the folder holds only the
 * story acceptance identifier with zero application requirements.
 *
 * Requirements:
 * - `REQ-M2-STORY-02`
 *
 * Needs:
 * - `EXISTING-01` (`existing` baseline fact: unchanged `docs/agents/` standards
 *   corpus including all `LIMIT-03` invariants, and `.mts` guard/hook files
 *   under `.agent/` on disk in the `Paynless` repository; outside the new
 *   build, `D-03`).
 * - Node.js `>= 22.18.0` ESM runtime with built-in `node --test` runner
 *   (`D-01`, `OPTION-03(A)`) and root workspace dev-only JS/TS check toolchain
 *   (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`,
 *   `typedoc`, `node --test` under `typescript-toolchain-bindings`).
 * - Owner ruling on the existing-behavior toolchain defect
 *   (`Existing Behavior` + `ITEM-05`: language toolchain prefixes edited
 *   directly in-place inside Class A `.agent/terminal-guard/allowlist.json`).
 *
 * Run:
 * - Starting state: clean `Paynless` repository checkout containing
 *   `EXISTING-01` on Node.js `>= 22.18.0`, with the scoped standards files,
 *   Class A/B JSON baselines (`"schema_version": 1`, empty Class A
 *   `"toolchains"` in `.agent/terminal-guard/allowlist.json`), overlay loader
 *   entrypoints, and `bin/paynless.mjs` wired with `self-verify-capability`.
 * - Standards inspection: inspect `docs/agents/standards/families/further-family.md`,
 *   `docs/agents/standards/code/composition/type-parameters.md`,
 *   `docs/agents/standards/structure/boundaries/placement.md`, and
 *   `docs/agents/standards/structure/boundaries.md`, and confirm every
 *   `LIMIT-03` invariant topic in `EXISTING-01` (`#![forbid(unsafe_code)]`,
 *   `strict-typing.md`, `closed-set-matches.md`, `identifiers.md`,
 *   `configuration-intake.md`, `family-port-acceptance-signatures.md`,
 *   `least-authority.md`, `composition-root-lifecycle.md`,
 *   `versioned-encodings.md`, `versioned-formats.md`,
 *   `dependency-admission.md`) is unchanged.
 * - Suite execution: run `node --test` against `foundation-contracts`,
 *   `os-boundary-adapters` (filesystem), `guard-and-overlay-loaders`, and
 *   `self-verify-capability` suites covering fail-closed `"schema_version": 1`
 *   admission strictly across the enumerated `ITEM-05` harness-owned JSON files
 *   (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`,
 *   `.agent/terminal-guard/allowlist.json`,
 *   `.agent/terminal-guard/allowlist.local.json`,
 *   `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`,
 *   `.agent/orchestrate/settings.local.json`) while excluding vendor IDE JSON
 *   (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 *   in-memory merging of Class C `.paynless.json` `"toolchains"` and optional
 *   `allowlist.local.json` over empty Class A `allowlist.json` `"toolchains"`
 *   across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and
 *   `.cursor/terminal-guard/`, and in-memory overlay of
 *   `.agent/orchestrate/settings.local.json` over Class B `seed-once`
 *   `.agent/orchestrate/settings.json`.
 * - Self-verification CLI: execute `node bin/paynless.mjs verify --self` (real
 *   CLI interface) against the `Paynless` repository root.
 * - Missing-need checks (must-fail): execute the real guard/orchestrator loader
 *   against a copy omitting `"schema_version"` or supplying an unknown integer
 *   (e.g., `2`) in an enumerated `ITEM-05` file, and execute
 *   `node bin/paynless.mjs verify --self` against a copy with a broken
 *   `docs/agents/**` link or missing baseline Class A path.
 *
 * Owner sees:
 * - Standards inspection confirms open compile-time `FamilyCatalog` frameworks
 *   vs. per-application closed non-`#[non_exhaustive]` catalogs (optional
 *   `CombinedCatalog<A, B>`), `dyn`-compatible zero-generic/zero-associated-type
 *   `IMyFamilyPort` traits vs. static `FamilyCatalog` + `ClosedSetId`
 *   capability traits, the `Layer boundary` bullet in
 *   `docs/agents/standards/structure/boundaries/placement.md`, and
 *   `## Precedence` in `docs/agents/standards/structure/boundaries.md`
 *   (`Foundation` < `Protocol Core` < `Host Platform` < `Product` /
 *   `Operated Service`, `rank(dep) <= rank(pkg)`, sibling cores sharing only
 *   via `Foundation`, cross-core bridges at `Host Platform`+, no upward
 *   production or cycle-inducing `[dev-dependencies]`), with all `LIMIT-03`
 *   topics intact.
 * - Suite execution reports all `node --test` suites passing (`SM-04`), proving
 *   empty Class A `"toolchains"` in `allowlist.json`, deterministic in-memory
 *   overlay merges across `.agent/`, `.claude/`, and `.cursor/`, fail-closed
 *   schema rejections without specifying CLI exit `3`, and zero interference
 *   with vendor IDE JSON files.
 * - Self-verification CLI exits `0` (`paynless verify --self`), confirming root
 *   Class A/B paths, `"schema_version": 1` on enumerated `ITEM-05` JSON files,
 *   zero Class D / `*site*` manifest violations, and valid `docs/agents/**`
 *   links.
 * - Missing-need checks (must-fail): the guard/orchestrator loader fails closed
 *   on missing or unknown `schema_version` without claiming CLI exit `3`, and
 *   `paynless verify --self` exits fail-closed non-zero naming the missing
 *   baseline path or broken `docs/agents/**` link.
 *
 * Branches (`runStory02E2eAcceptance`):
 * - `BRANCH-STORY02-STANDARDS-AND-LIMIT03-INVARIANTS`:
 *   Condition: clean `Paynless` repository checkout containing `EXISTING-01`
 *   and the scoped standards corpus on disk.
 *   Decision: reads the four scoped standards files for the required
 *   `FamilyCatalog`, `IMyFamilyPort`, `Layer boundary`, and `## Precedence`
 *   specifications and verifies all `LIMIT-03` invariant topics remain intact.
 *   Dependency: real repository filesystem (`docs/agents/standards/**`).
 *   Outcome: passes when all four scoped standards specifications and all
 *   `LIMIT-03` invariants match; fails the acceptance check otherwise.
 * - `BRANCH-STORY02-OVERLAY-AND-SCHEMA-SUITES`:
 *   Condition: Node.js `>= 22.18.0` runtime with built-in `node --test` over
 *   the built workspace packages.
 *   Decision: runs `node --test` across `foundation-contracts`,
 *   `os-boundary-adapters` (filesystem), `guard-and-overlay-loaders`, and
 *   `self-verify-capability` suites (`SM-04`), confirming `"schema_version": 1`
 *   admission strictly on the enumerated `ITEM-05` JSON files, vendor IDE JSON
 *   exclusion, empty Class A `"toolchains"`, deterministic in-memory overlay
 *   merges across `.agent/`, `.claude/`, and `.cursor/`, and fail-closed
 *   refusals without specifying CLI exit `3`.
 *   Dependency: real `node --test` runner.
 *   Outcome: passes when all suites exit `0`; fails the acceptance check on any
 *   test failure.
 * - `BRANCH-STORY02-CLI-VERIFY-SELF-CONFORMANT`:
 *   Condition: conformant `Paynless` repository root with `bin/paynless.mjs`
 *   wired to `self-verify-capability`.
 *   Decision: spawns real `node bin/paynless.mjs verify --self` against the
 *   repository root and inspects process exit code and diagnostics.
 *   Dependency: `bin/paynless.mjs` via {@link paynlessCliMainWiring}
 *   (`PaynlessCliBinaryPort`).
 *   Outcome: passes on exit `0` confirming Class A/B paths,
 *   `"schema_version": 1` on enumerated `ITEM-05` JSON files, zero Class D /
 *   `*site*` manifest entries, and valid `docs/agents/**` links; fails
 *   otherwise.
 * - `BRANCH-STORY02-MISSING-NEED-SCHEMA-REFUSAL`:
 *   Condition: disposable copy of the repository omitting `"schema_version"` or
 *   supplying an unknown integer (e.g., `2`) in an enumerated `ITEM-05` JSON
 *   file.
 *   Decision: invokes the real guard and orchestrator loaders against the
 *   mutated copy and verifies fail-closed refusal without claiming CLI exit `3`.
 *   Dependency: real guard and orchestrator loader entrypoints
 *   (`.agent/terminal-guard/engine.mts`, `.agent/scope-guard/engine.mts`,
 *   `.agent/orchestrate/probe.mts`).
 *   Outcome: passes when every mutated `ITEM-05` file is refused fail-closed
 *   without claiming CLI exit `3`; fails the acceptance check if accepted.
 * - `BRANCH-STORY02-MISSING-NEED-VERIFY-SELF-REFUSAL`:
 *   Condition: disposable copy of the repository containing a broken
 *   `docs/agents/**` markdown link or a missing baseline Class A path.
 *   Decision: spawns real `node bin/paynless.mjs verify --self` against the
 *   mutated copy and verifies non-zero exit code and diagnostic output naming
 *   the offending missing path or broken link.
 *   Dependency: `bin/paynless.mjs` via {@link paynlessCliMainWiring}
 *   (`PaynlessCliBinaryPort`).
 *   Outcome: passes on fail-closed non-zero exit naming the missing baseline
 *   path or broken `docs/agents/**` link; fails the acceptance check if exit
 *   `0` or if offending diagnostics are omitted.
 */
