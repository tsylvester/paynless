# Subgroup: `foundation-contracts`

**Source — `docs/planning/concept.md` (`STORY-02`, `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`), `docs/planning/system-architecture.md` (“Architecture,” “Components,” “Data Flows,” “Interfaces”), `docs/planning/technical-requirements.md` (“Subsystems,” “Database Schemas,” “Components”), `docs/planning/master-plan.md` (“Components,” “Component Mapping”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `correctness`, `failure/fail-closed`, `resources-and-lifecycle/deterministic-core`, `evolution/versioned-formats`):**

`foundation-contracts` is the Rank-1 foundational dependency group of `Paynless`. It holds the scoped Class A standards corpus amendments (`ITEM-04`, `LIMIT-03`), the pure deterministic four-class path taxonomy, LF-normalized SHA-256 digest / `.gitignore` block splicer, and `"schema_version": 1` declarative JSON validation contracts (`ITEM-01`–`ITEM-03`, `ITEM-05`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`), and the repo-owned process-boundary port interfaces with deterministic `node --test` port substitutes (`LIMIT-02`, `ports-and-adapters`). It depends on no upstream subgroup; `EXISTING-01` (`existing` fact) is preserved baseline context only.

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `standards-corpus-amendments` | Scoped `ITEM-04` amendments to `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md` on top of `EXISTING-01` (`existing` fact), preserving all `LIMIT-03` invariants (`F-02`, `STORY-02`, `AC-06A`–`AC-06D`). | None (`EXISTING-01` `existing` baseline context only) | `StandardsCorpusPort` | `harness-lifecycle-cli` / `self-verify-capability`; `release-packaging-and-conformance` / `dist-package-stager` |
| `taxonomy-and-schema-contracts` | Pure deterministic four-class path classifier (`ITEM-01`), LF SHA-256 digest & `.gitignore` block splicer (`ITEM-02`, `ITEM-03`), and fail-closed `"schema_version": 1` validators for enumerated harness JSON schemas (`ITEM-05`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`). | None | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort` | `process-boundary-ports`; `os-boundary-adapters`; `guard-and-overlay-loaders`; `spec-guard-linter`; `harness-lifecycle-cli`; `release-packaging-and-conformance` |
| `process-boundary-ports` | Repo-owned pure port interfaces and stateful `node --test` port substitutes (`FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`) respecting `"chmodReadonly": false` default and declarative archive bounds (`LIMIT-01`, `LIMIT-02`). | `PathTaxonomyPort` (from `taxonomy-and-schema-contracts`) | `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | `os-boundary-adapters`; `guard-and-overlay-loaders`; `spec-guard-linter`; `harness-lifecycle-cli`; `release-packaging-and-conformance` |

### Cluster Contract Details

- **`standards-corpus-amendments` (`F-02`, `STORY-02`, `ITEM-04`, `LIMIT-03`, `AC-06A`–`AC-06D`):**
  - Amends `docs/agents/standards/families/further-family.md` (compile-time `FamilyCatalog` frameworks with need edges only vs. per-application closed catalogs/composition roots with non-`#[non_exhaustive]` enums, optional `CombinedCatalog<A, B>`, and wiring edges).
  - Amends `docs/agents/standards/code/composition/type-parameters.md` (`dyn`-compatible zero-generic/zero-associated-type family port traits vs. static `FamilyCatalog` + `ClosedSetId` capability traits).
  - Amends `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) and `docs/agents/standards/structure/boundaries.md` (`## Precedence`: `Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service`, `rank(dep) <= rank(pkg)`, sibling cores sharing only via `Foundation`, cross-core bridges at `Host Platform`+, and no upward production or cycle-inducing `[dev-dependencies]`), while preserving every `LIMIT-03` invariant on top of `EXISTING-01` (`existing` fact).
- **`taxonomy-and-schema-contracts` (`F-01`–`F-03`, `ITEM-01`–`ITEM-03`, `ITEM-05`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`, `AC-01A`–`AC-02B`, `AC-07`, `AC-09`, `AC-10`):**
  - Classifies every repository path into mutually exclusive `Class A` (`Managed Shared`), `Class B` (`managed-block` `.gitignore`, `layered-baseline` `.claude/settings.json`, and `seed-once` files), `Class C` (`Repo-Local Only`, never deleted; only `.paynless.json` is created if absent on `install` or `"version"`-updated on `update` preserving `"toolchains"` and local keys, leaving all other Class C paths untouched), and `Class D` (`Paynless-Internal Excluded`, including `apps/paynless-site/**` and `*site*`).
  - Computes LF-normalized lowercase 64-hex SHA-256 digests and splices `.gitignore` delimited blocks (`# >>> paynless managed` ... `# <<< paynless managed`) preserving all lines outside markers.
  - Validates integer `"schema_version": 1` fail-closed strictly on the eight enumerated harness-owned JSON schemas (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` + `allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json` + `settings.local.json`) — excluding vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`) — while decoupling Release SemVer (`0.1.0`) from `schema_version` (`1`) and keeping schemas declarative JSON (`LIMIT-01`).
- **`process-boundary-ports` (`F-01`–`F-04`, `D-01`, `LIMIT-01`, `LIMIT-02`, `ports-and-adapters`, `dependency-injection/process-boundary-sources.md`):**
  - Declares `FilesystemPort` (carrying `"chmodReadonly": false` default per `LIMIT-02`, `OPTION-04(A)`), `GitMetadataPort` (worktree dirty checks and `spec/<spec-id>/vMAJOR.MINOR.PATCH` / release tag lookups), and `TarballArchivePort` (declarative `.tgz` unpack/pack per `LIMIT-01`), along with deterministic in-memory port substitutes for `node --test`.

## Cluster Dependency Graph

```mermaid
flowchart TD
  sca["standards-corpus-amendments (Exports: StandardsCorpusPort)"]
  tsc["taxonomy-and-schema-contracts (Exports: PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort)"]
  pbp["process-boundary-ports (Exports: FilesystemPort, GitMetadataPort, TarballArchivePort)"]
  out_os["Downstream: os-boundary-adapters"]
  out_gol["Downstream: guard-and-overlay-loaders"]
  out_sgl["Downstream: spec-guard-linter"]
  out_cli["Downstream: harness-lifecycle-cli"]
  out_rel["Downstream: release-packaging-and-conformance"]

  tsc -->|"PathTaxonomyPort"| pbp
  sca -->|"StandardsCorpusPort"| out_cli
  sca -->|"StandardsCorpusPort"| out_rel
  tsc -->|"PathTaxonomyPort"| out_os
  tsc -->|"HarnessSchemaGuardPort"| out_gol
  tsc -->|"DigestAndFragmentPort"| out_sgl
  tsc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort"| out_cli
  tsc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort"| out_rel
  pbp -->|"FilesystemPort, GitMetadataPort, TarballArchivePort"| out_os
  pbp -->|"FilesystemPort"| out_gol
  pbp -->|"FilesystemPort, GitMetadataPort"| out_sgl
  pbp -->|"FilesystemPort, GitMetadataPort, TarballArchivePort"| out_cli
  pbp -->|"FilesystemPort, GitMetadataPort, TarballArchivePort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, one class per file, split on mixed concerns), and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

- **`standards-corpus-amendments`:** Splits into `standards-family-and-type-parameter-amendments` (`docs/agents/standards/families/further-family.md` and `docs/agents/standards/code/composition/type-parameters.md`, `AC-06A`–`AC-06B`) and `standards-layer-boundary-amendments` (`docs/agents/standards/structure/boundaries/placement.md` and `docs/agents/standards/structure/boundaries.md`, `AC-06C`) if any amended standards topic exceeds the 600-line single-file symptom limit (`file-length.md`) or requires independent review/link-verification passes, with both sub-clusters co-exporting into `StandardsCorpusPort` (or `FamilyStandardsCorpusPort` and `BoundaryStandardsCorpusPort`).
- **`taxonomy-and-schema-contracts`:** Splits into `path-taxonomy-and-fragment-core` (`PathTaxonomyPort` + `DigestAndFragmentPort`) and `harness-json-schema-guards` (`HarnessSchemaGuardPort`, depending on `PathTaxonomyPort` for typed path validation inside `paynless-manifest.json` and `.paynless.lock.json`) when any module file exceeds 600 lines after deduplication (`file-length.md`) or when JSON schema guards and path-glob/block-splice transforms are refined into separate flat packages/folders (`single-responsibility.md`).
- **`process-boundary-ports`:** Splits along the three process-boundary port interfaces into `filesystem-boundary-port` (`FilesystemPort` + substitute), `git-metadata-boundary-port` (`GitMetadataPort` + substitute), and `tarball-archive-boundary-port` (`TarballArchivePort` + substitute) during `refine` or if any stateful port-substitute file exceeds 600 lines (`file-length.md`) or mixes filesystem, Git, and tarball simulation (`single-responsibility.md`).
