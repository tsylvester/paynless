# Subgroup: `os-boundary-adapters`

**Source — `docs/planning/concept.md` (“Users and Problem,” `ITEM-01`–`ITEM-03`, `ITEM-05`–`ITEM-07`, `LIMIT-01`, `LIMIT-02`, `OPTION-03(A)`, `OPTION-04(A)`), `docs/planning/system-architecture.md` (“Architecture,” “Components,” “Interfaces,” “Observability Strategy”), `docs/planning/technical-requirements.md` (“Subsystems,” “Components,” “Backend Stack”), `docs/planning/master-plan.md` (“Components,” “Component Mapping”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `hiding-and-authority/least-authority`, `dependency-injection/process-boundary-sources.md`, `boundaries/placement.md`):**

`os-boundary-adapters` is the Rank-2 driven-adapter dependency group of `Paynless`. Running on Node.js `>= 22.18.0` (`D-01`), its clusters implement the repo-owned process-boundary port interfaces declared in [`foundation-contracts.md`](foundation-contracts.md), keeping OS, subprocess, and archive-stream primitives private behind adapter boundaries and scoped to declared target directories (`least-authority`). Only composition roots and executable entrypoints import this subgroup; no pure domain or rule cluster depends on it (`ports-and-adapters/dependencies-point-inward.md`).

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `node-filesystem-adapter` | Node.js `>= 22.18.0` driven adapter implementing `FilesystemPort` with LF-normalized I/O, directory pruning, and `"chmodReadonly": false` default (`D-01`, `LIMIT-02`, `OPTION-04(A)`, `AC-03B`, `AC-04B`). | `PathTaxonomyPort`, `FilesystemPort` (from `foundation-contracts`) | `NodeFilesystemAdapterPort` | `guard-and-overlay-loaders`; `spec-guard-linter`; `harness-lifecycle-cli`; `release-packaging-and-conformance` |
| `node-git-and-tarball-adapters` | Node.js `>= 22.18.0` driven adapters implementing `GitMetadataPort` (worktree dirtiness & release/spec tags) and `TarballArchivePort` (declarative `.tgz` pack/unpack, `--tarball <tgz>` on `install`/`update`) (`D-01`, `LIMIT-01`, `AC-02A`–`AC-04A`, `AC-08`, `AC-10`). | `PathTaxonomyPort`, `GitMetadataPort`, `TarballArchivePort` (from `foundation-contracts`) | `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` | `spec-guard-linter` (`NodeGitMetadataAdapterPort`); `harness-lifecycle-cli` (both `wiring`); `release-packaging-and-conformance` (both) |

### Cluster Contract Details

- **`node-filesystem-adapter` (`F-01`–`F-04`, `D-01`, `LIMIT-02`, `OPTION-04(A)`, `AC-03B`, `AC-04B`, `least-authority`):**
  - Scoped strictly to a bounded target repository or staging directory (`least-authority`), performing LF-normalized reads and atomic writes, retired Class A deletions, and empty managed-directory pruning.
  - Leaves OS `readonly` attributes unset by default (`"chmodReadonly": false` in `.paynless.json`, opt-in per consumer) so Windows NTFS worktrees remain clean and operable (`LIMIT-02`).
- **`node-git-and-tarball-adapters` (`F-01`, `F-03`, `F-04`, `D-01`, `ITEM-02`, `ITEM-03`, `ITEM-06`, `LIMIT-01`, `AC-02A`–`AC-04A`, `AC-08`, `AC-10`):**
  - `NodeGitMetadataAdapterPort`: checks Git working-tree cleanliness for `paynless install` and `paynless update` (unless `--allow-dirty`) and resolves `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags vs. untagged commits for `.agent/spec-guard/check.mts`.
  - `NodeTarballArchiveAdapterPort`: packs and unpacks declarative `.tgz` archives (`paynless-harness-v0.1.0.tgz`) for `dist/package` release staging, `CHECK-01`–`CHECK-03` archive verification, and offline `--tarball <tgz>` installs and updates (with `--tarball <tgz>` scoped strictly to `paynless install` and `paynless update`), maintaining zero Node module-resolution coupling (`LIMIT-01`).

## Cluster Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (PathTaxonomyPort, FilesystemPort, GitMetadataPort, TarballArchivePort)"]
  nfa["node-filesystem-adapter (Exports: NodeFilesystemAdapterPort)"]
  ngta["node-git-and-tarball-adapters (Exports: NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort)"]
  out_gol["Downstream: guard-and-overlay-loaders"]
  out_sgl["Downstream: spec-guard-linter"]
  out_cli["Downstream: harness-lifecycle-cli"]
  out_rel["Downstream: release-packaging-and-conformance"]

  in_fc -->|"PathTaxonomyPort, FilesystemPort"| nfa
  in_fc -->|"PathTaxonomyPort, GitMetadataPort, TarballArchivePort"| ngta
  nfa -->|"NodeFilesystemAdapterPort"| out_gol
  nfa -->|"NodeFilesystemAdapterPort"| out_sgl
  nfa -->|"NodeFilesystemAdapterPort"| out_cli
  nfa -->|"NodeFilesystemAdapterPort"| out_rel
  ngta -->|"NodeGitMetadataAdapterPort"| out_sgl
  ngta -->|"NodeGitMetadataAdapterPort (wiring), NodeTarballArchiveAdapterPort (wiring)"| out_cli
  ngta -->|"NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md`, and `docs/agents/standards/structure/boundaries/placement.md` (one thin package per adapter):**

- **`node-filesystem-adapter`:** Splits into `node-fs-read-write-adapter` and `node-fs-tree-prune-adapter` only if any adapter file exceeds the 600-line single-file symptom threshold after deduplication (`file-length.md`) or separates single-file atomic I/O from directory-tree traversal (`single-responsibility.md`).
- **`node-git-and-tarball-adapters`:** Splits along the exact two-adapter boundary (`placement.md`: one thin adapter package per process boundary) into `node-git-metadata-adapter` (importing `PathTaxonomyPort`, `GitMetadataPort` and exporting `NodeGitMetadataAdapterPort`) and `node-tarball-archive-adapter` (importing `PathTaxonomyPort`, `TarballArchivePort` and exporting `NodeTarballArchiveAdapterPort`) during `refine` or whenever either adapter's implementation/contract-test files approach 600 lines (`file-length.md`).
