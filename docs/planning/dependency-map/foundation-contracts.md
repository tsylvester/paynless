# Subgroup: `foundation-contracts`

**Source (planning) — `docs/planning/concept.md` (`STORY-02`, `STORY-04`, `STORY-03`, `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`), `docs/planning/system-architecture.md` (“Architecture,” “Components,” “Data Flows,” “Interfaces”), `docs/planning/technical-requirements.md` (“Subsystems,” “Database Schemas,” “Components”), `docs/planning/technical-requirements/M1.md` (`REQ-M1-STD-*`, `REQ-M1-TAX-*`, `REQ-M1-DIG-*`, `REQ-M1-SCH-*`, `REQ-M1-TEL-*`, `REQ-M1-FS-*`), `docs/planning/technical-requirements/M3.md` (`REQ-M3-GM-*`), `docs/planning/technical-requirements/M4.md` (`REQ-M4-TA-*`), `docs/planning/master-plan.md`, and `docs/planning/milestones.md`.**
**Source (standards) — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/standards/structure/boundaries/placement.md`, `docs/agents/standards/testing/tests/telemetry-capture.md`, and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `correctness`, `failure/fail-closed`, `resources-and-lifecycle/deterministic-core`, `evolution/versioned-formats`).**

`foundation-contracts` is the Rank-1 foundational dependency group of `Paynless`. It holds the scoped Class A standards corpus amendments (`ITEM-04`, `LIMIT-03`), the pure deterministic four-class path taxonomy, LF-normalized SHA-256 digest / `.gitignore` block splicer, and `"schema_version": 1` declarative JSON validation contracts (`ITEM-01`–`ITEM-03`, `ITEM-05`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`), and the repo-owned process-boundary port interfaces with deterministic `node --test` port substitutes (`LIMIT-02`, `ports-and-adapters`). It depends on no upstream subgroup; `EXISTING-01` (`existing` fact) is preserved baseline context only.

## Source-Unit Rows (Refined)

| Cluster | Package (`Ownership`) | Flat Node Folder Module Path | Compile-Time Folder Dependencies | `Import:` Ports | `Export:` Ports | Requirements Proved |
| --- | --- | --- | --- | --- | --- | --- |
| `standards-corpus-amendments` | `@paynless/standards-corpus` (`shared-product`) | `@paynless/standards-corpus/corpus-manifest` (`packages/standards-corpus/src/corpusManifest`) | None | None (`EXISTING-01` `existing` baseline context only) | None (package-internal leaf types & `ITEM-04` / `LIMIT-03` declaration) | `REQ-M1-STD-01`, `REQ-M1-STD-02`, `REQ-M1-STD-03`, `REQ-M1-STD-04` |
| `standards-corpus-amendments` | `@paynless/standards-corpus` (`shared-product`) | `@paynless/standards-corpus/standards-corpus-port` (`packages/standards-corpus/src/standardsCorpusPort`) | `@paynless/standards-corpus/corpus-manifest` | None (`EXISTING-01` `existing` baseline context only) | `StandardsCorpusPort` (consumed by `harness-lifecycle-cli` / `self-verify-capability`; `release-packaging-and-conformance` / `dist-package-stager`) | `REQ-M1-STD-01`, `REQ-M1-STD-02`, `REQ-M1-STD-03`, `REQ-M1-STD-04`, `REQ-M1-STD-05` |
| `taxonomy-and-schema-contracts` | `@paynless/path-taxonomy-and-fragment-core` (`shared-product`) | `@paynless/path-taxonomy-and-fragment-core/path-class-types` (`packages/path-taxonomy-and-fragment-core/src/pathClassTypes`) | None | None | None (leaf closed-set types & guards) | `REQ-M1-TAX-01` |
| `taxonomy-and-schema-contracts` | `@paynless/path-taxonomy-and-fragment-core` (`shared-product`) | `@paynless/path-taxonomy-and-fragment-core/classify-repo-path` (`packages/path-taxonomy-and-fragment-core/src/classifyRepoPath`) | `@paynless/path-taxonomy-and-fragment-core/path-class-types` | None | `PathTaxonomyPort` (consumed by `@paynless/harness-json-schema-guards`, `@paynless/filesystem-boundary-port`, `process-boundary-ports`, `os-boundary-adapters`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M1-TAX-01`, `REQ-M1-TAX-02`, `REQ-M1-TAX-03`, `REQ-M1-TAX-04`, `REQ-M1-TAX-05` |
| `taxonomy-and-schema-contracts` | `@paynless/path-taxonomy-and-fragment-core` (`shared-product`) | `@paynless/path-taxonomy-and-fragment-core/lf-sha256-digest` (`packages/path-taxonomy-and-fragment-core/src/lfSha256Digest`) | None | None | None (pure LF normalizer & SHA-256 helper) | `REQ-M1-DIG-01` |
| `taxonomy-and-schema-contracts` | `@paynless/path-taxonomy-and-fragment-core` (`shared-product`) | `@paynless/path-taxonomy-and-fragment-core/gitignore-block-splice` (`packages/path-taxonomy-and-fragment-core/src/gitignoreBlockSplice`) | None | None | None (pure `.gitignore` managed-block splicer & validator) | `REQ-M1-DIG-02` |
| `taxonomy-and-schema-contracts` | `@paynless/path-taxonomy-and-fragment-core` (`shared-product`) | `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port` (`packages/path-taxonomy-and-fragment-core/src/digestAndFragmentPort`) | `@paynless/path-taxonomy-and-fragment-core/lf-sha256-digest`, `@paynless/path-taxonomy-and-fragment-core/gitignore-block-splice` | None | `DigestAndFragmentPort` (consumed by `spec-guard-linter`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M1-DIG-01`, `REQ-M1-DIG-02` |
| `taxonomy-and-schema-contracts` | `@paynless/harness-json-schema-guards` (`shared-product`) | `@paynless/harness-json-schema-guards/schema-version-types` (`packages/harness-json-schema-guards/src/schemaVersionTypes`) | None | None | None (leaf closed-set 8-file `ITEM-05` kinds, vendor-IDE exclusion predicate, & typed refusal dispositions) | `REQ-M1-SCH-01`, `REQ-M1-SCH-02`, `REQ-M1-SCH-06` |
| `taxonomy-and-schema-contracts` | `@paynless/harness-json-schema-guards` (`shared-product`) | `@paynless/harness-json-schema-guards/parse-manifest-and-lock` (`packages/harness-json-schema-guards/src/parseManifestAndLock`) | `@paynless/harness-json-schema-guards/schema-version-types`, `@paynless/path-taxonomy-and-fragment-core/classify-repo-path` | `PathTaxonomyPort` | None (manifest, `.paynless.json`, & `.paynless.lock.json` decoders) | `REQ-M1-SCH-01`, `REQ-M1-SCH-03`, `REQ-M1-SCH-04`, `REQ-M1-SCH-06` |
| `taxonomy-and-schema-contracts` | `@paynless/harness-json-schema-guards` (`shared-product`) | `@paynless/harness-json-schema-guards/parse-guard-configs` (`packages/harness-json-schema-guards/src/parseGuardConfigs`) | `@paynless/harness-json-schema-guards/schema-version-types` | None | None (`allowlist*.json`, `policy.json`, & `settings*.json` decoders) | `REQ-M1-SCH-01`, `REQ-M1-SCH-05`, `REQ-M1-SCH-06` |
| `taxonomy-and-schema-contracts` | `@paynless/harness-json-schema-guards` (`shared-product`) | `@paynless/harness-json-schema-guards/harness-schema-guard-port` (`packages/harness-json-schema-guards/src/harnessSchemaGuardPort`) | `@paynless/harness-json-schema-guards/schema-version-types`, `@paynless/harness-json-schema-guards/parse-manifest-and-lock`, `@paynless/harness-json-schema-guards/parse-guard-configs`, `@paynless/path-taxonomy-and-fragment-core/classify-repo-path` | `PathTaxonomyPort` | `HarnessSchemaGuardPort` (consumed by `guard-and-overlay-loaders`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M1-SCH-01`, `REQ-M1-SCH-02`, `REQ-M1-SCH-03`, `REQ-M1-SCH-04`, `REQ-M1-SCH-05`, `REQ-M1-SCH-06` |
| `process-boundary-ports` (`telemetry-capture`) | `@paynless/telemetry-capture` (`test-support`) | `@paynless/telemetry-capture/telemetry-capture` (`packages/telemetry-capture/src/telemetryCapture`; `/test-support`-only export) | None (zero workspace dependencies) | None | None (`/test-support`: `InMemoryTelemetryCapture`, `AdapterTelemetryObserver`, & timestamped span/event types; `devDependencies`-only consumer test support) | `REQ-M1-TEL-01` |
| `process-boundary-ports` (`filesystem-boundary-port`) | `@paynless/filesystem-boundary-port` (`family`) | `@paynless/filesystem-boundary-port/filesystem-types` (`packages/filesystem-boundary-port/src/filesystemTypes`) | None | None | None (boundary types, `"chmodReadonly": false` default, & typed failure dispositions) | `REQ-M1-FS-01`, `REQ-M1-FS-02` |
| `process-boundary-ports` (`filesystem-boundary-port`) | `@paynless/filesystem-boundary-port` (`family`) | `@paynless/filesystem-boundary-port/filesystem-port` (`packages/filesystem-boundary-port/src/filesystemPort`) | `@paynless/filesystem-boundary-port/filesystem-types`, `@paynless/path-taxonomy-and-fragment-core/path-class-types` | `PathTaxonomyPort` | `FilesystemPort` (consumed by `@paynless/node-filesystem-adapter`, `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M1-FS-01`, `REQ-M1-FS-02`, `REQ-M1-FS-03` |
| `process-boundary-ports` (`filesystem-boundary-port`) | `@paynless/filesystem-boundary-port` (`family`) | `@paynless/filesystem-boundary-port/filesystem-port-substitute` (`packages/filesystem-boundary-port/src/filesystemPortSubstitute`) | `@paynless/filesystem-boundary-port/filesystem-types`, `@paynless/filesystem-boundary-port/filesystem-port` | None | None (`/test-support`: stateful in-memory `FilesystemPort` substitute & reusable `node --test` `runFilesystemPortContractSuite` contract runner) | `REQ-M1-FS-04` |
| `process-boundary-ports` (`git-metadata-boundary-port`, `M3`) | `@paynless/git-metadata-boundary-port` (`family`) | `@paynless/git-metadata-boundary-port/git-metadata-types` (`packages/git-metadata-boundary-port/src/gitMetadataTypes`) | None | None | None (leaf worktree/commit/tag types, bounded query settings, & typed failure dispositions) | `REQ-M3-GM-01`, `REQ-M3-GM-02` |
| `process-boundary-ports` (`git-metadata-boundary-port`, `M3`) | `@paynless/git-metadata-boundary-port` (`family`) | `@paynless/git-metadata-boundary-port/git-metadata-port` (`packages/git-metadata-boundary-port/src/gitMetadataPort`) | `@paynless/git-metadata-boundary-port/git-metadata-types`, `@paynless/path-taxonomy-and-fragment-core/path-class-types` | `PathTaxonomyPort` | `GitMetadataPort` (consumed by `@paynless/node-git-metadata-adapter`, `spec-guard-linter`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M3-GM-01`, `REQ-M3-GM-02`, `REQ-M3-GM-03` |
| `process-boundary-ports` (`git-metadata-boundary-port`, `M3`) | `@paynless/git-metadata-boundary-port` (`family`) | `@paynless/git-metadata-boundary-port/git-metadata-port-substitute` (`packages/git-metadata-boundary-port/src/gitMetadataPortSubstitute`) | `@paynless/git-metadata-boundary-port/git-metadata-types`, `@paynless/git-metadata-boundary-port/git-metadata-port` | None | None (`/test-support`: stateful in-memory `GitMetadataPort` substitute & reusable `node --test` `runGitMetadataPortContractSuite` contract runner) | `REQ-M3-GM-04` |
| `process-boundary-ports` (`tarball-archive-boundary-port`, `M4`) | `@paynless/tarball-archive-boundary-port` (`family`) | `@paynless/tarball-archive-boundary-port/tarball-archive-types` (`packages/tarball-archive-boundary-port/src/tarballArchiveTypes`) | None | None | None (leaf declarative `.tgz` archive types, positive archive bounds, & typed failure dispositions) | `REQ-M4-TA-01`, `REQ-M4-TA-02` |
| `process-boundary-ports` (`tarball-archive-boundary-port`, `M4`) | `@paynless/tarball-archive-boundary-port` (`family`) | `@paynless/tarball-archive-boundary-port/tarball-archive-port` (`packages/tarball-archive-boundary-port/src/tarballArchivePort`) | `@paynless/tarball-archive-boundary-port/tarball-archive-types`, `@paynless/path-taxonomy-and-fragment-core/path-class-types` | `PathTaxonomyPort` | `TarballArchivePort` (consumed by `@paynless/node-tarball-archive-adapter`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) | `REQ-M4-TA-01`, `REQ-M4-TA-02`, `REQ-M4-TA-03` |
| `process-boundary-ports` (`tarball-archive-boundary-port`, `M4`) | `@paynless/tarball-archive-boundary-port` (`family`) | `@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute` (`packages/tarball-archive-boundary-port/src/tarballArchivePortSubstitute`) | `@paynless/tarball-archive-boundary-port/tarball-archive-types`, `@paynless/tarball-archive-boundary-port/tarball-archive-port` | None | None (`/test-support`: stateful in-memory `TarballArchivePort` substitute & reusable `node --test` `runTarballArchivePortContractSuite` contract runner) | `REQ-M4-TA-04` |

### Cluster Contract Details

- **`standards-corpus-amendments` (`@paynless/standards-corpus`, refined — `REQ-M1-STD-01`–`REQ-M1-STD-05`):**
  - Amends `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`), and `docs/agents/standards/structure/boundaries.md` (`## Precedence`), while preserving every `LIMIT-03` invariant on top of `EXISTING-01` (`existing` fact), and exports `StandardsCorpusPort`.
- **`taxonomy-and-schema-contracts` (`@paynless/path-taxonomy-and-fragment-core` + `@paynless/harness-json-schema-guards`, refined — `REQ-M1-TAX-01`–`REQ-M1-TAX-05`, `REQ-M1-DIG-01`–`REQ-M1-DIG-02`, `REQ-M1-SCH-01`–`REQ-M1-SCH-06`):**
  - Exports `PathTaxonomyPort` (mutually exclusive four-class classifier with Class C `.paynless.json`-only exception predicate and Class D `*site*` / `apps/paynless-site/**` exclusion), `DigestAndFragmentPort` (LF SHA-256 and `.gitignore` managed-block splicer), and `HarnessSchemaGuardPort` (`"schema_version": 1` fail-closed narrowing strictly on the 8 enumerated `ITEM-05` files, excluding vendor IDE JSON).
- **`process-boundary-ports` (`@paynless/telemetry-capture` refined — `REQ-M1-TEL-01`; `@paynless/filesystem-boundary-port` refined — `REQ-M1-FS-01`–`REQ-M1-FS-04`; `@paynless/git-metadata-boundary-port` refined in `M3` — `REQ-M3-GM-01`–`REQ-M3-GM-04`; `@paynless/tarball-archive-boundary-port` refined in `M4` — `REQ-M4-TA-01`–`REQ-M4-TA-04`):**
  - `@paynless/telemetry-capture` (`test-support`, zero workspace dependencies) owns `InMemoryTelemetryCapture`, `AdapterTelemetryObserver`, and timestamped adapter telemetry span/event types strictly behind `/telemetry-capture/test-support`, consumed only via `devDependencies` or `/test-support` (never by production code).
  - `FilesystemPort` carries `"chmodReadonly": false` default (`LIMIT-02`, `OPTION-04(A)`), target-root confinement, bounded I/O, stateful in-memory `node --test` substitute, and `runFilesystemPortContractSuite` behind `/filesystem-port-substitute/test-support`, with zero shared telemetry ownership.
  - `GitMetadataPort` (`@paynless/git-metadata-boundary-port`, `M3`) defines target-root-confined, bounded, read-only Git worktree-cleanliness and `HEAD`/`spec/<spec-id>/vMAJOR.MINOR.PATCH` release-tag queries with fail-closed typed dispositions (`git-unavailable`, `not-a-git-repo`, `timeout`, `output-bound-exceeded`), paired with a stateful in-memory `node --test` substitute and `runGitMetadataPortContractSuite` behind `/git-metadata-port-substitute/test-support`.
  - `TarballArchivePort` (`@paynless/tarball-archive-boundary-port`, `M4`) defines declarative `.tgz` pack/unpack/list operations with positive archive bounds (`maxEntryCount`, `maxEntryBytes`, `maxTotalUncompressedBytes`) and fail-closed rejection of path traversal, symlinks/special entries, malformed archives, and oversized entries (`LIMIT-01`), paired with a stateful in-memory `node --test` substitute and `runTarballArchivePortContractSuite` behind `/tarball-archive-port-substitute/test-support`.

## Cluster & Source-Unit Dependency Graph

```mermaid
flowchart TD
  sc["@paynless/standards-corpus (Exports: StandardsCorpusPort)"]
  ptfc["@paynless/path-taxonomy-and-fragment-core (Exports: PathTaxonomyPort, DigestAndFragmentPort)"]
  hjsg["@paynless/harness-json-schema-guards (Exports: HarnessSchemaGuardPort)"]
  tc["@paynless/telemetry-capture (test-support; zero workspace deps, /test-support only)"]
  fbp["@paynless/filesystem-boundary-port (Exports: FilesystemPort)"]
  gmbp["@paynless/git-metadata-boundary-port (Exports: GitMetadataPort)"]
  tabp["@paynless/tarball-archive-boundary-port (Exports: TarballArchivePort)"]
  out_os["Downstream: os-boundary-adapters"]
  out_gol["Downstream: guard-and-overlay-loaders"]
  out_sgl["Downstream: spec-guard-linter"]
  out_cli["Downstream: harness-lifecycle-cli"]
  out_rel["Downstream: release-packaging-and-conformance"]

  ptfc -->|"PathTaxonomyPort"| hjsg
  ptfc -->|"PathTaxonomyPort"| fbp
  ptfc -->|"PathTaxonomyPort"| gmbp
  ptfc -->|"PathTaxonomyPort"| tabp
  tc -.->|"devDependencies / test-support"| out_os
  tc -.->|"devDependencies / test-support"| out_sgl

  sc -->|"StandardsCorpusPort"| out_cli
  sc -->|"StandardsCorpusPort"| out_rel
  ptfc -->|"PathTaxonomyPort"| out_os
  ptfc -->|"DigestAndFragmentPort"| out_sgl
  ptfc -->|"PathTaxonomyPort, DigestAndFragmentPort"| out_cli
  ptfc -->|"PathTaxonomyPort, DigestAndFragmentPort"| out_rel
  hjsg -->|"HarnessSchemaGuardPort"| out_gol
  hjsg -->|"HarnessSchemaGuardPort"| out_cli
  hjsg -->|"HarnessSchemaGuardPort"| out_rel
  fbp -->|"FilesystemPort"| out_os
  fbp -->|"FilesystemPort"| out_gol
  fbp -->|"FilesystemPort"| out_sgl
  fbp -->|"FilesystemPort"| out_cli
  fbp -->|"FilesystemPort"| out_rel
  gmbp -->|"GitMetadataPort"| out_os
  gmbp -->|"GitMetadataPort"| out_sgl
  gmbp -->|"GitMetadataPort"| out_cli
  gmbp -->|"GitMetadataPort"| out_rel
  tabp -->|"TarballArchivePort"| out_os
  tabp -->|"TarballArchivePort"| out_cli
  tabp -->|"TarballArchivePort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, one class per file, split on mixed concerns), and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

- **`standards-corpus-amendments` (refined):** Refined into flat node folders `corpusManifest` and `standardsCorpusPort` under `@paynless/standards-corpus`. Splits further into separate family/type-parameter vs. layer-boundary declaration folders only if `corpusManifest` exceeds 600 lines (`file-length.md`).
- **`taxonomy-and-schema-contracts` (split applied):** Split into `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`, `DigestAndFragmentPort`) and `@paynless/harness-json-schema-guards` (`HarnessSchemaGuardPort`, depending on `PathTaxonomyPort`), each decomposed into flat single-function node folders.
- **`process-boundary-ports` (split complete):** Shared telemetry capture is extracted into zero-workspace-dependency `test-support` package `@paynless/telemetry-capture` (`/telemetry-capture/test-support` only); `filesystem-boundary-port` is refined into `@paynless/filesystem-boundary-port` (`FilesystemPort` + substitute + `runFilesystemPortContractSuite`); `git-metadata-boundary-port` is refined in `M3` into `@paynless/git-metadata-boundary-port` (`GitMetadataPort` + substitute + `runGitMetadataPortContractSuite`); and `tarball-archive-boundary-port` is refined in `M4` into `@paynless/tarball-archive-boundary-port` (`TarballArchivePort` + substitute + `runTarballArchivePortContractSuite`).
