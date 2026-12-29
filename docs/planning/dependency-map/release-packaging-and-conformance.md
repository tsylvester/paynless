# Subgroup: `release-packaging-and-conformance`

**Source — `docs/planning/concept.md` (`UC-04`, `STORY-03`, `STORY-01`, “Outcomes Sought,” `ITEM-01`–`ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `NONGOAL-01`–`NONGOAL-03`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-04(A)`–`OPTION-06(A)`), `docs/planning/system-architecture.md` (“Components,” “Data Flows,” “Compliance Controls”), `docs/planning/technical-requirements.md` (“Proposed File Tree,” “DevOps Tooling,” “Primary KPIs”), `docs/planning/technical-requirements/M5.md` (`REQ-M5-DPS-01`–`REQ-M5-DPS-06`, `REQ-M5-CRG-01`–`REQ-M5-CRG-07`, `REQ-M5-STORY-03`), `docs/planning/master-plan.md` (“Features,” “Test Framework,” “Components”), `docs/planning/milestones/M5.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

`release-packaging-and-conformance` is the Rank-5 top-level dependency group of `Paynless` delivering `F-03` (`STORY-03`) and the end-to-end conformance proofs of `F-01` (`CHECK-02`, `CHECK-04`, `CHECK-05`) and `ITEM-07` (`CHECK-03`). It stages the allowlist-filtered `@paynless/harness@0.1.0` release in isolated `dist/package` and runs the driving conformance suite (`CHECK-01` through `CHECK-05`, `placement.md`) non-interactively before gating `v0.1.0` tagging and npm + GitHub Release publication.

## Source-Unit Rows (Refined — `M5`)

| Cluster | Package (`Ownership`) | Flat Node Folder Module Path | Compile-Time Folder Dependencies | `Import:` Ports | `Export:` Ports | Requirements Proved |
| --- | --- | --- | --- | --- | --- | --- |
| `dist-package-stager` | `@paynless/dist-package-stager` (`composition root`) | `@paynless/dist-package-stager/release-staging-types` (`packages/dist-package-stager/src/releaseStagingTypes`) | None | None | None (leaf staging config, manifest summary, artifact handles, & refusal types) | `REQ-M5-DPS-01`, `REQ-M5-DPS-05` |
| `dist-package-stager` | `@paynless/dist-package-stager` (`composition root`) | `@paynless/dist-package-stager/release-manifest-and-payload-stager` (`src/releaseManifestAndPayloadStager`; package-internal, omitted from `exports`) | `.../release-staging-types`, `standards-corpus/standards-corpus-port`, `path-taxonomy-and-fragment-core/{classify-repo-path,digest-and-fragment-port}`, `harness-json-schema-guards/harness-schema-guard-port`, `filesystem-boundary-port/filesystem-port`, `overlay-merge-core/guard-config-assets-port`, `spec-guard-cli-entrypoint/spec-linter-command-port`, `paynless-cli/paynless-cli-main-wiring` | `StandardsCorpusPort`, `PathTaxonomyPort`, `DigestAndFragmentPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `GuardConfigAssetsPort`, `SpecLinterCommandPort`, `PaynlessCliBinaryPort` | None (allowlist stager, `stripTypeScriptTypes` ESM emitter, & `paynless-manifest.json` writer) | `REQ-M5-DPS-01`–`03`, `REQ-M5-DPS-05` |
| `dist-package-stager` | `@paynless/dist-package-stager` (`composition root`) | `@paynless/dist-package-stager/release-tarball-and-checksum-builder` (`packages/dist-package-stager/src/releaseTarballAndChecksumBuilder`; package-internal, omitted from `exports`) | `.../release-staging-types`, `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/tarball-archive-boundary-port/tarball-archive-port` | `DigestAndFragmentPort`, `FilesystemPort`, `TarballArchivePort` | None (`paynless-harness-v0.1.0.tgz` & `SHA256SUMS` builder) | `REQ-M5-DPS-04`, `REQ-M5-DPS-05` |
| `dist-package-stager` | `@paynless/dist-package-stager` (`composition root`) | `@paynless/dist-package-stager/staged-release-package-port` (`packages/dist-package-stager/src/stagedReleasePackagePort`) | `.../release-staging-types`, `.../release-manifest-and-payload-stager`, `.../release-tarball-and-checksum-builder`, `@paynless/node-filesystem-adapter/node-filesystem-adapter`, `@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter` | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `TarballArchivePort`, `NodeFilesystemAdapterPort`, `NodeTarballArchiveAdapterPort`, `GuardConfigAssetsPort`, `SpecLinterCommandPort`, `PaynlessCliBinaryPort` | `StagedReleasePackagePort` (consumed by `@paynless/conformance-and-release-gate`) | `REQ-M5-DPS-01`–`06` |
| `conformance-and-release-gate` | `@paynless/conformance-and-release-gate` (`composition root`) | `@paynless/conformance-and-release-gate/conformance-gate-types` (`packages/conformance-and-release-gate/src/conformanceGateTypes`) | `@paynless/dist-package-stager/release-staging-types` | None | None (leaf `CHECK-01`–`CHECK-05` receipt, publisher boundary port, & refusal types) | `REQ-M5-CRG-01`, `REQ-M5-CRG-05` |
| `conformance-and-release-gate` | `@paynless/conformance-and-release-gate` (`composition root`) | `@paynless/conformance-and-release-gate/conformance-check-suite` (`src/conformanceCheckSuite`) | `.../conformance-gate-types`, `dist-package-stager/staged-release-package-port`, `path-taxonomy-and-fragment-core/{classify-repo-path,digest-and-fragment-port}`, `harness-json-schema-guards/harness-schema-guard-port`, `{filesystem,git-metadata,tarball-archive}-boundary-port`, `node-{filesystem,git-metadata,tarball-archive}-adapter`, `paynless-cli/paynless-cli-main-wiring` | `StagedReleasePackagePort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`, `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort`, `PaynlessCliBinaryPort` | `ConformanceProofReceiptPort` | `REQ-M5-CRG-01`–`04`, `REQ-M5-CRG-07` |
| `conformance-and-release-gate` | `@paynless/conformance-and-release-gate` (`composition root`) | `@paynless/conformance-and-release-gate/release-publication-driver` (`packages/conformance-and-release-gate/src/releasePublicationDriver`) | `.../conformance-gate-types`, `.../conformance-check-suite`, `@paynless/dist-package-stager/staged-release-package-port`, `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`, `@paynless/git-metadata-boundary-port/git-metadata-port`, `@paynless/node-git-metadata-adapter/node-git-metadata-adapter` | `ConformanceProofReceiptPort`, `StagedReleasePackagePort`, `DigestAndFragmentPort`, `GitMetadataPort`, `NodeGitMetadataAdapterPort` | None (terminal release sink; external npm & GitHub Release outputs documented in `Integration Points`) | `REQ-M5-CRG-05`–`07` |
| `conformance-and-release-gate` | `@paynless/conformance-and-release-gate` (`composition root`) | `@paynless/conformance-and-release-gate/story-03-e2e-acceptance` (`packages/conformance-and-release-gate/src/story03E2eAcceptance`; omitted from `exports` & package unit test run per `e2e.md`) | `.../conformance-check-suite`, `.../release-publication-driver`, `@paynless/dist-package-stager/staged-release-package-port` | `StagedReleasePackagePort`, `ConformanceProofReceiptPort` | None (`STORY-03` end-to-end acceptance test) | `REQ-M5-STORY-03` |

### Cluster Contract Details

- **`dist-package-stager` (`@paynless/dist-package-stager`, refined in `M5` — `REQ-M5-DPS-01`–`REQ-M5-DPS-06`):**
  - Stages isolated `dist/package` with `payload/class-a/**`, `payload/class-b/**`, `bin/paynless.mjs`, `LICENSE`, and `package.json` (`"name": "@paynless/harness"`, `"version": "0.1.0"`, `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]`, zero runtime third-party npm dependencies, omitting internal root `README.md`), physically excluding all Class D / `*site*` / `apps/paynless-site/**` paths (`LIMIT-04`, `NONGOAL-03`).
  - Emits self-contained zero-external-dep ESM for staged `dist/package/bin/paynless.mjs` and staged Class A `.mts` entrypoints via Node.js `>= 22.18.0` built-in `node:module` `stripTypeScriptTypes` so extracted tarballs and consumer Rust repositories run with zero `node_modules`.
  - Emits declarative `paynless-manifest.json` (`"schema_version": 1`, LF lowercase 64-hex SHA-256, `class_a`, `class_b`, `class_c_protected_globs`, `class_d_forbidden_globs`), packs `paynless-harness-v0.1.0.tgz` via `TarballArchivePort`, writes `SHA256SUMS` via `DigestAndFragmentPort` (`LIMIT-01`), and instruments `StagedReleasePackagePort` via a structural telemetry observer tested with `devDependencies`-only `@paynless/telemetry-capture`.
- **`conformance-and-release-gate` (`@paynless/conformance-and-release-gate`, refined in `M5` — `REQ-M5-CRG-01`–`REQ-M5-CRG-07`, `REQ-M5-STORY-03`):**
  - Executes non-interactive `CHECK-01` through `CHECK-05` (`conformanceCheckSuite`, exporting `ConformanceProofReceiptPort`) after `node --test` and `paynless verify --self`: `CHECK-01` proves zero Class D / `*site*` / `apps/paynless-site/**` across `dist/package`, `paynless-manifest.json`, and `paynless-harness-v0.1.0.tgz` plus must-fail leak blocking; `CHECK-02`/`04`/`05` prove staged `bin/paynless.mjs` `install`/`update`/`verify` + offline `--tarball <tgz>`, Class C `.paynless.json`-only rule, `.gitignore` splicing, `seed-once` preservation, `"chmodReadonly": false`, and exit-`4` zero-mutation drift refusal; `CHECK-03` proves Rust `[package] include` non-transitivity.
  - `releasePublicationDriver` consumes `ConformanceProofReceiptPort` and `StagedReleasePackagePort` to gate `v0.1.0` tagging, npm `@paynless/harness@0.1.0` publication, and mirrored GitHub Release asset attachment behind an injected release publisher boundary port (non-destructive dry-run and fail-closed gating unit-tested; live publish executes only when explicitly triggered by the owner with credentials), with `story03E2eAcceptance` proving `STORY-03` end-to-end (`REQ-M5-STORY-03`).

## Cluster & Source-Unit Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort)"]
  in_gol["Upstream: guard-and-overlay-loaders (GuardConfigAssetsPort)"]
  in_sgl["Upstream: spec-guard-linter (SpecLinterCommandPort)"]
  in_cli["Upstream: harness-lifecycle-cli (PaynlessCliBinaryPort)"]

  dps["@paynless/dist-package-stager (4 folders; Exports: StagedReleasePackagePort)"]
  crg_chk["@paynless/conformance-and-release-gate/conformance-check-suite (Exports: ConformanceProofReceiptPort)"]
  crg_pub["@paynless/conformance-and-release-gate/release-publication-driver (Terminal sink: v0.1.0 gate)"]
  crg_e2e["@paynless/conformance-and-release-gate/story-03-e2e-acceptance (REQ-M5-STORY-03)"]

  in_fc -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, TarballArchivePort"| dps
  in_os -->|"NodeFilesystemAdapterPort, NodeTarballArchiveAdapterPort"| dps
  in_gol -->|"GuardConfigAssetsPort"| dps
  in_sgl -->|"SpecLinterCommandPort"| dps
  in_cli -->|"PaynlessCliBinaryPort"| dps

  dps -->|"StagedReleasePackagePort"| crg_chk
  dps -->|"StagedReleasePackagePort"| crg_pub
  dps -->|"StagedReleasePackagePort"| crg_e2e
  in_fc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort"| crg_chk
  in_os -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort"| crg_chk
  in_cli -->|"PaynlessCliBinaryPort"| crg_chk
  crg_chk -->|"ConformanceProofReceiptPort"| crg_pub
  crg_chk -->|"ConformanceProofReceiptPort"| crg_e2e
  in_fc -->|"DigestAndFragmentPort, GitMetadataPort"| crg_pub
  in_os -->|"NodeGitMetadataAdapterPort"| crg_pub
  crg_pub -.->|"dry-run & fail-closed gate"| crg_e2e
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns), and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

- **`dist-package-stager` (split applied for `M5`):** Refined under `@paynless/dist-package-stager` into 4 flat single-function node folders: `releaseStagingTypes`, `releaseManifestAndPayloadStager` (package-internal), `releaseTarballAndChecksumBuilder` (package-internal), and `stagedReleasePackagePort`.
- **`conformance-and-release-gate` (split applied for `M5`):** Refined under `@paynless/conformance-and-release-gate` into 4 flat single-function node folders: `conformanceGateTypes`, `conformanceCheckSuite` (`ConformanceProofReceiptPort`), `releasePublicationDriver`, and `story03E2eAcceptance` (`REQ-M5-STORY-03`, omitted from `exports` and excluded from package unit test run).
