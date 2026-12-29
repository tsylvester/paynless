# Subgroup: `os-boundary-adapters`

**Source — `docs/planning/concept.md` (“Users and Problem,” `ITEM-01`–`ITEM-03`, `ITEM-05`–`ITEM-07`, `LIMIT-01`, `LIMIT-02`, `OPTION-03(A)`, `OPTION-04(A)`), `docs/planning/system-architecture.md` (“Architecture,” “Components,” “Interfaces,” “Observability Strategy”), `docs/planning/technical-requirements.md` (“Subsystems,” “Components,” “Backend Stack”), `docs/planning/technical-requirements/M1.md` (`REQ-M1-NFA-01`–`REQ-M1-NFA-05`), `docs/planning/technical-requirements/M3.md` (`REQ-M3-NGA-01`–`REQ-M3-NGA-05`), `docs/planning/master-plan.md` (“Components,” “Component Mapping”), `docs/planning/milestones.md` (“Components,” “Component Details”), `docs/agents/standards/planning/planning-documents/dependency-map.md`, and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `hiding-and-authority/least-authority`, `dependency-injection/process-boundary-sources.md`, `boundaries/placement.md`):**

`os-boundary-adapters` is the Rank-2 driven-adapter dependency group of `Paynless`. Running on Node.js `>= 22.18.0` (`D-01`), its packages implement the repo-owned process-boundary port interfaces declared in [`foundation-contracts.md`](foundation-contracts.md), keeping OS, subprocess, and archive-stream primitives private behind adapter boundaries and scoped to declared target directories (`least-authority`). Only composition roots and executable entrypoints import this subgroup; no pure domain or rule cluster depends on it (`ports-and-adapters/dependencies-point-inward.md`).

## Source-Unit Rows (Refined)

| Cluster | Package (`Ownership`) | Flat Node Folder Module Path | Compile-Time Folder Dependencies | `Import:` Ports | `Export:` Ports | Requirements Proved |
| --- | --- | --- | --- | --- | --- | --- |
| `node-filesystem-adapter` | `@paynless/node-filesystem-adapter` (`adapter`) | `@paynless/node-filesystem-adapter/node-fs-settings` (`packages/node-filesystem-adapter/src/nodeFsSettings`) | None | None | None (adapter declaration, `targetRoot` / `"chmodReadonly": false` / `maxFileBytes` settings admission) | `REQ-M1-NFA-01`, `REQ-M1-NFA-02` |
| `node-filesystem-adapter` | `@paynless/node-filesystem-adapter` (`adapter`) | `@paynless/node-filesystem-adapter/confine-target-path` (`packages/node-filesystem-adapter/src/confineTargetPath`; package-internal, omitted from `exports`) | `@paynless/node-filesystem-adapter/node-fs-settings`, `@paynless/path-taxonomy-and-fragment-core/path-class-types` | `PathTaxonomyPort` (from `foundation-contracts`) | None (package-internal target-root confinement helper) | `REQ-M1-NFA-02` |
| `node-filesystem-adapter` | `@paynless/node-filesystem-adapter` (`adapter`) | `@paynless/node-filesystem-adapter/node-filesystem-adapter` (`packages/node-filesystem-adapter/src/nodeFilesystemAdapter`) | `@paynless/node-filesystem-adapter/node-fs-settings`, `@paynless/node-filesystem-adapter/confine-target-path`, `@paynless/filesystem-boundary-port/filesystem-types`, `@paynless/filesystem-boundary-port/filesystem-port` | `PathTaxonomyPort`, `FilesystemPort` (from `foundation-contracts`) | `NodeFilesystemAdapterPort` (consumed by `guard-and-overlay-loaders`; `spec-guard-linter`; `harness-lifecycle-cli`; `release-packaging-and-conformance`) | `REQ-M1-NFA-01`, `REQ-M1-NFA-02`, `REQ-M1-NFA-03`, `REQ-M1-NFA-04`, `REQ-M1-NFA-05` |
| `node-git-and-tarball-adapters` (`node-git-metadata-adapter`, `M3`) | `@paynless/node-git-metadata-adapter` (`adapter`) | `@paynless/node-git-metadata-adapter/node-git-settings` (`packages/node-git-metadata-adapter/src/nodeGitSettings`) | None | None | None (adapter declaration, `targetRoot` / `timeoutMs` / `maxOutputBytes` / `gitExecutable` settings admission) | `REQ-M3-NGA-01`, `REQ-M3-NGA-02` |
| `node-git-and-tarball-adapters` (`node-git-metadata-adapter`, `M3`) | `@paynless/node-git-metadata-adapter` (`adapter`) | `@paynless/node-git-metadata-adapter/confine-git-target` (`packages/node-git-metadata-adapter/src/confineGitTarget`; package-internal, omitted from `exports`) | `@paynless/node-git-metadata-adapter/node-git-settings`, `@paynless/path-taxonomy-and-fragment-core/path-class-types` | `PathTaxonomyPort` (from `foundation-contracts`) | None (package-internal target-root confinement & Git repository root validation helper) | `REQ-M3-NGA-02` |
| `node-git-and-tarball-adapters` (`node-git-metadata-adapter`, `M3`) | `@paynless/node-git-metadata-adapter` (`adapter`) | `@paynless/node-git-metadata-adapter/node-git-metadata-adapter` (`packages/node-git-metadata-adapter/src/nodeGitMetadataAdapter`) | `@paynless/node-git-metadata-adapter/node-git-settings`, `@paynless/node-git-metadata-adapter/confine-git-target`, `@paynless/git-metadata-boundary-port/git-metadata-types`, `@paynless/git-metadata-boundary-port/git-metadata-port` | `PathTaxonomyPort`, `GitMetadataPort` (from `foundation-contracts`) | `NodeGitMetadataAdapterPort` (consumed by `spec-guard-linter`; `harness-lifecycle-cli` `wiring`; `release-packaging-and-conformance`) | `REQ-M3-NGA-01`, `REQ-M3-NGA-02`, `REQ-M3-NGA-03`, `REQ-M3-NGA-04`, `REQ-M3-NGA-05` |

## Clusters (Unrefined Remainder)

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `node-git-and-tarball-adapters` (remaining package: `node-tarball-archive-adapter`) | Node.js `>= 22.18.0` driven adapter implementing `TarballArchivePort` (declarative `.tgz` pack/unpack, `--tarball <tgz>` on `install`/`update`) (`D-01`, `LIMIT-01`, `AC-02A`–`AC-04A`, `AC-10`). (`node-git-metadata-adapter` refined above.) | `PathTaxonomyPort`, `TarballArchivePort` (from `foundation-contracts`) | `NodeTarballArchiveAdapterPort` | `harness-lifecycle-cli` (`wiring`); `release-packaging-and-conformance` |

### Cluster Contract Details

- **`node-filesystem-adapter` (`@paynless/node-filesystem-adapter`, refined — `REQ-M1-NFA-01`–`REQ-M1-NFA-05`):**
  - Scoped strictly to a bounded target repository or staging directory (`least-authority`), performing LF-normalized reads and atomic writes, retired Class A deletions, and empty managed-directory pruning.
  - Leaves OS `readonly` attributes unset by default (`"chmodReadonly": false` in `.paynless.json`, opt-in per consumer) so Windows NTFS worktrees remain clean and operable (`LIMIT-02`).
  - Emits timestamped spans and structured outcome events proven in `node --test` via `runFilesystemPortContractSuite` (from `@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`) and `InMemoryTelemetryCapture` (from `@paynless/telemetry-capture/telemetry-capture/test-support`, `devDependencies`-only; production code never depends on `@paynless/telemetry-capture`).
- **`node-git-metadata-adapter` (`@paynless/node-git-metadata-adapter`, refined in `M3` — `REQ-M3-NGA-01`–`REQ-M3-NGA-05`):**
  - Scoped strictly to an admitted `targetRoot` directory (`least-authority`), executing bounded read-only `git` queries via `execFile` (zero shell interpolation, strict `timeoutMs` and `maxOutputBytes`) to check Git worktree cleanliness (`M4` `install`/`update`) and resolve `HEAD` commit + `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags (`M3` `check-specs`), failing closed when `git` is unavailable or `targetRoot` is not a valid Git repository.
  - Emits timestamped spans and structured outcome events (naming `timeoutMs` or `maxOutputBytes` whenever a bound is reached), proven in `node --test` via `runGitMetadataPortContractSuite` (from `@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support`) and `InMemoryTelemetryCapture` (from `@paynless/telemetry-capture/telemetry-capture/test-support`, `devDependencies`-only; production code never depends on `@paynless/telemetry-capture`).
- **`node-git-and-tarball-adapters` (unrefined remainder: `node-tarball-archive-adapter`, `F-01`, `F-03`, `D-01`, `ITEM-02`, `ITEM-03`, `LIMIT-01`, `AC-02A`–`AC-04A`, `AC-10`; unrefined for `M4`):**
  - `NodeTarballArchiveAdapterPort`: packs and unpacks declarative `.tgz` archives (`paynless-harness-v0.1.0.tgz`) for `dist/package` release staging, `CHECK-01`–`CHECK-03` archive verification, and offline `--tarball <tgz>` installs and updates (with `--tarball <tgz>` scoped strictly to `paynless install` and `paynless update`), maintaining zero Node module-resolution coupling (`LIMIT-01`).

## Cluster & Source-Unit Dependency Graph

```mermaid
flowchart TD
  in_fc_pt["Upstream: foundation-contracts / @paynless/path-taxonomy-and-fragment-core (PathTaxonomyPort)"]
  in_fc_fs["Upstream: foundation-contracts / @paynless/filesystem-boundary-port (FilesystemPort)"]
  in_fc_gm["Upstream: foundation-contracts / @paynless/git-metadata-boundary-port (GitMetadataPort)"]
  in_fc_tb["Upstream: foundation-contracts / process-boundary-ports [unrefined] (TarballArchivePort)"]
  nfa["@paynless/node-filesystem-adapter (Exports: NodeFilesystemAdapterPort)"]
  nga["@paynless/node-git-metadata-adapter (Exports: NodeGitMetadataAdapterPort)"]
  ntaa["node-tarball-archive-adapter [unrefined: M4] (Exports: NodeTarballArchiveAdapterPort)"]
  out_gol["Downstream: guard-and-overlay-loaders"]
  out_sgl["Downstream: spec-guard-linter"]
  out_cli["Downstream: harness-lifecycle-cli"]
  out_rel["Downstream: release-packaging-and-conformance"]

  in_fc_pt -->|"PathTaxonomyPort"| nfa
  in_fc_fs -->|"FilesystemPort"| nfa
  in_fc_pt -->|"PathTaxonomyPort"| nga
  in_fc_gm -->|"GitMetadataPort"| nga
  in_fc_pt -->|"PathTaxonomyPort"| ntaa
  in_fc_tb -->|"TarballArchivePort"| ntaa
  nfa -->|"NodeFilesystemAdapterPort"| out_gol
  nfa -->|"NodeFilesystemAdapterPort"| out_sgl
  nfa -->|"NodeFilesystemAdapterPort"| out_cli
  nfa -->|"NodeFilesystemAdapterPort"| out_rel
  nga -->|"NodeGitMetadataAdapterPort"| out_sgl
  nga -->|"NodeGitMetadataAdapterPort (wiring)"| out_cli
  nga -->|"NodeGitMetadataAdapterPort"| out_rel
  ntaa -->|"NodeTarballArchiveAdapterPort (wiring)"| out_cli
  ntaa -->|"NodeTarballArchiveAdapterPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md`, and `docs/agents/standards/structure/boundaries/placement.md` (one thin package per adapter):**

- **`node-filesystem-adapter` (refined):** Refined into flat node folders `nodeFsSettings`, `confineTargetPath` (package-internal), and `nodeFilesystemAdapter` under `@paynless/node-filesystem-adapter`. Splits `nodeFilesystemAdapter` into separate read/write and directory-prune internal helper folders only if `nodeFilesystemAdapter.ts` exceeds 600 lines after deduplication (`file-length.md`).
- **`node-git-and-tarball-adapters` (partial split applied for `M3`):** Split along the exact two-adapter boundary (`placement.md`: one thin adapter package per process boundary): `node-git-metadata-adapter` is refined in `M3` into `@paynless/node-git-metadata-adapter` (`nodeGitSettings`, `confineGitTarget`, `nodeGitMetadataAdapter`), while `node-tarball-archive-adapter` (`NodeTarballArchiveAdapterPort`) remains unrefined for `M4`.
