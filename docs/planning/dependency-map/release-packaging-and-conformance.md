# Subgroup: `release-packaging-and-conformance`

**Source — `docs/planning/concept.md` (`UC-04`, `STORY-03`, `STORY-01`, “Outcomes Sought,” `ITEM-01`–`ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `NONGOAL-01`–`NONGOAL-03`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-04(A)`–`OPTION-06(A)`), `docs/planning/system-architecture.md` (“Components,” “Data Flows,” “Compliance Controls”), `docs/planning/technical-requirements.md` (“Proposed File Tree,” “DevOps Tooling,” “Primary KPIs”), `docs/planning/master-plan.md` (“Features,” “Test Framework,” “Components”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/structure/boundaries/placement.md`:**

`release-packaging-and-conformance` is the Rank-5 top-level dependency group of `Paynless` delivering `F-03` (`STORY-03`) and the end-to-end conformance proofs of `F-01` (`CHECK-02`, `CHECK-04`, `CHECK-05`) and `ITEM-07` (`CHECK-03`). It stages the allowlist-filtered `@paynless/harness@0.1.0` release in isolated `dist/package` and runs the driving conformance suite (`CHECK-01` through `CHECK-05`, `placement.md`) non-interactively before tagging `v0.1.0` or publishing to npm and GitHub Releases.

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `dist-package-stager` | Stages allowlisted `@paynless/harness@0.1.0` files in isolated `dist/package`, writes declarative `paynless-manifest.json` (`"schema_version": 1`), builds `paynless-harness-v0.1.0.tgz` and `SHA256SUMS`, and excludes all Class D and `*site*` paths (`ITEM-01`, `ITEM-02`, `LIMIT-01`, `LIMIT-04`, `AC-02A`, `AC-02B`, `AC-10`). | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `TarballArchivePort`; `NodeFilesystemAdapterPort`, `NodeTarballArchiveAdapterPort`; `GuardConfigAssetsPort`; `SpecLinterCommandPort`; `PaynlessCliBinaryPort` | `StagedReleasePackagePort` | `conformance-and-release-gate` |
| `conformance-and-release-gate` | Driving conformance harness and release publication gate (`placement.md`) executing `CHECK-01`–`CHECK-05` non-interactively before `v0.1.0` Git tagging, npm `@paynless/harness@0.1.0` publication, and mirrored GitHub Release asset attachment (`ITEM-02`, `ITEM-03`, `ITEM-07`, `AC-02C`, `AC-09`, `AC-11`, `SM-01`–`SM-03`, `SM-06`). | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`; `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort`; `PaynlessCliBinaryPort`; `StagedReleasePackagePort` | None (terminal release sink; external outputs documented in `Integration Points`) | External consumers (`https://registry.npmjs.org`, GitHub Releases, downstream CI) |

### Cluster Contract Details

- **`dist-package-stager` (`F-03`, `STORY-03`, `ITEM-01`, `ITEM-02`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`, `NONGOAL-03`, `OPTION-02(A)`, `OPTION-05`, `AC-01A`–`AC-02B`, `AC-09`, `AC-10`, `SM-02`):**
  - Populates isolated `dist/package` with `bin/paynless.mjs`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`, and `package.json` (`"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]`, omitting internal root `README.md` and carrying zero runtime dependencies).
  - Emits `paynless-manifest.json` (`"schema_version": 1`, decoupled from Release SemVer `0.1.0`) recording LF-normalized lowercase 64-hex SHA-256 digests, `class_a`, `class_b`, `class_c_protected_globs`, and `class_d_forbidden_globs`, while physically excluding all Class D internal paths and any `apps/paynless-site/**` or `*site*` workspace (`LIMIT-04`, `NONGOAL-03`).
  - Produces `paynless-harness-v0.1.0.tgz` and `SHA256SUMS` as strictly declarative JSON plus static payload archives with zero executable JS config files or Node module-resolution coupling (`LIMIT-01`).
- **`conformance-and-release-gate` (`F-03`, `F-01`, `STORY-03`, `STORY-01`, `UC-04`, `ITEM-02`, `ITEM-03`, `ITEM-07`, `OPTION-01(A)`, `OPTION-02(A)`, `AC-02B`, `AC-02C`, `AC-09`, `AC-11`, `SM-01`–`SM-03`, `SM-06`):**
  - Runs non-interactive binary conformance checks `CHECK-01` through `CHECK-05` after `node --test` and `paynless verify --self`:
    - `CHECK-01`: proves zero Class D and zero `*site*` / `apps/paynless-site/**` entries across `dist/package`, `paynless-manifest.json`, npm package tarball, and GitHub Release tarball (`ITEM-02`, `LIMIT-04`, `SM-02`).
    - `CHECK-02`, `CHECK-04`, `CHECK-05`: prove `paynless install`, `paynless update`, and `paynless verify` (including offline `--tarball <tgz>` on `install` and `update`) enforce LF-normalized SHA-256 `.paynless.lock.json`, preserve custom `.gitignore` lines outside managed markers, keep `seed-once` files untouched on `update`, never delete Class C paths, touch only `.paynless.json` among Class C paths (creating if absent on `install`, updating only `"version"` on `update` preserving `"toolchains"` and local keys, leaving all other Class C paths untouched), and refuse drift with exit `4` and zero mutations on `update` unless `--force-reset` (`ITEM-03`, `SM-03`).
    - `CHECK-03`: proves non-transitive Rust consumer packaging — Cargo `[package] include` allowlists exclude harness paths and `.paynless*.json` so zero harness files or transitive dependencies leak into downstream `.crate` archives (`ITEM-07`, `NONGOAL-02`, `SM-06`).
  - Gates tagging `v0.1.0`, publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org`, and attaching mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) on `0` failures across all checks.

## Cluster Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort)"]
  in_gol["Upstream: guard-and-overlay-loaders (GuardConfigAssetsPort)"]
  in_sgl["Upstream: spec-guard-linter (SpecLinterCommandPort)"]
  in_cli["Upstream: harness-lifecycle-cli (PaynlessCliBinaryPort)"]

  dps["dist-package-stager (Exports: StagedReleasePackagePort)"]
  crg["conformance-and-release-gate (Terminal sink: CHECK-01..CHECK-05 + v0.1.0 release)"]

  in_fc -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, TarballArchivePort"| dps
  in_os -->|"NodeFilesystemAdapterPort, NodeTarballArchiveAdapterPort"| dps
  in_gol -->|"GuardConfigAssetsPort"| dps
  in_sgl -->|"SpecLinterCommandPort"| dps
  in_cli -->|"PaynlessCliBinaryPort"| dps

  dps -->|"StagedReleasePackagePort"| crg
  in_fc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort"| crg
  in_os -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort"| crg
  in_cli -->|"PaynlessCliBinaryPort"| crg
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), and `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns):**

- **`dist-package-stager`:** Splits into `release-manifest-and-payload-stager` (staging `payload/class-a/**`, `payload/class-b/**`, `bin/paynless.mjs`, `LICENSE`, `package.json`, and `paynless-manifest.json` in `dist/package`) and `release-tarball-and-checksum-builder` (producing `paynless-harness-v0.1.0.tgz` and `SHA256SUMS` from `dist/package`) when refined into single-function flat node folders (`single-responsibility.md`) or whenever any file exceeds 600 lines (`file-length.md`).
- **`conformance-and-release-gate`:** Splits into `conformance-check-suite` (executing `CHECK-01` through `CHECK-05` and exporting `ConformanceProofReceiptPort`) and `release-publication-driver` (consuming `ConformanceProofReceiptPort` and `StagedReleasePackagePort` to gate `v0.1.0` tagging, npm publication, and GitHub Release asset attachment) when refined into flat single-function node folders (`single-responsibility.md`) or if any check-runner file exceeds 600 lines (`file-length.md`).
