# Subgroup: `spec-guard-linter`

**Source — `docs/planning/concept.md` (`UC-05`, `STORY-04`, `ITEM-01`, `ITEM-03`, `ITEM-06`, `OPTION-03(A)`), `docs/planning/system-architecture.md` (“Components,” “Data Flows,” “Interfaces,” `IP-06`), `docs/planning/technical-requirements.md` (“APIs,” “Components,” “Interfaces”), `docs/planning/technical-requirements/M3.md` (`REQ-M3-SHR-01`–`REQ-M3-SHR-06`, `REQ-M3-SGE-01`–`REQ-M3-SGE-04`), `docs/planning/master-plan.md` (“Features,” “Components”), `docs/planning/milestones/M3.md`, `docs/agents/standards/structure/boundaries/flat-folders.md`, and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `correctness/parse-at-the-boundary`, `failure/fail-closed`, `resources-and-lifecycle/deterministic-core`, `verification/test-first`):**

`spec-guard-linter` is a Rank-3 dependency group (parallel in topological rank with [`guard-and-overlay-loaders.md`](guard-and-overlay-loaders.md)) delivering `F-04` (`STORY-04`, `.agent/spec-guard/check.mts`). It enforces `specs/*.md` YAML front matter, RFC 2119 keywords, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` release-tag version alignment, `Normative References` / `Informative References` separation with 40-char commit-SHA + SemVer-tag + SHA-256 digest pinning, `Downref Justification`, and configurable single-owner duplicate-spec / external `docs/research/` rejection, exiting `0` when conformant and failing closed with a non-zero exit code on violations.

## Source-Unit Rows (Refined — `M3`)

| Cluster | Package (`Ownership`) | Flat Node Folder Module Path | Compile-Time Folder Dependencies | `Import:` Ports | `Export:` Ports | Requirements Proved |
| --- | --- | --- | --- | --- | --- | --- |
| `spec-hygiene-rules-core` | `@paynless/spec-hygiene-rules-core` (`shared-product`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-types` (`packages/spec-hygiene-rules-core/src/specHygieneTypes`) | None | None | None (leaf closed-set `status` enum, front-matter types, rule codes, single-owner policy options, & report types) | `REQ-M3-SHR-01`, `REQ-M3-SHR-05` |
| `spec-hygiene-rules-core` | `@paynless/spec-hygiene-rules-core` (`shared-product`) | `@paynless/spec-hygiene-rules-core/spec-frontmatter-and-tag-validator` (`packages/spec-hygiene-rules-core/src/specFrontmatterAndTagValidator`; package-internal, omitted from `exports`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-types`, `@paynless/git-metadata-boundary-port/git-metadata-port` | `GitMetadataPort` (from `foundation-contracts`) | None (YAML front matter, RFC 2119 keywords, & `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tag validator) | `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05` |
| `spec-hygiene-rules-core` | `@paynless/spec-hygiene-rules-core` (`shared-product`) | `@paynless/spec-hygiene-rules-core/spec-citation-and-ownership-validator` (`packages/spec-hygiene-rules-core/src/specCitationAndOwnershipValidator`; package-internal, omitted from `exports`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-types`, `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port` | `DigestAndFragmentPort` (from `foundation-contracts`) | None (`Normative`/`Informative` 40-char SHA + SemVer tag + SHA-256 citation pinning, `Downref Justification`, & single-owner / `docs/research/` validator) | `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05` |
| `spec-hygiene-rules-core` | `@paynless/spec-hygiene-rules-core` (`shared-product`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port` (`packages/spec-hygiene-rules-core/src/specHygieneEnginePort`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-types`, `.../spec-frontmatter-and-tag-validator`, `.../spec-citation-and-ownership-validator`, `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/git-metadata-boundary-port/git-metadata-port` | `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort` (from `foundation-contracts`) | `SpecHygieneEnginePort` (consumed by `@paynless/spec-guard-cli-entrypoint`) | `REQ-M3-SHR-01`–`06` |
| `spec-guard-cli-entrypoint` | `@paynless/spec-guard-cli-entrypoint` (`composition root`) | `@paynless/spec-guard-cli-entrypoint/spec-guard-diagnostic-formatter` (`packages/spec-guard-cli-entrypoint/src/specGuardDiagnosticFormatter`; package-internal, omitted from `exports`) | `@paynless/spec-hygiene-rules-core/spec-hygiene-types` | None | None (pure deterministic offending-file and rule diagnostic renderer) | `REQ-M3-SGE-01`, `REQ-M3-SGE-02` |
| `spec-guard-cli-entrypoint` | `@paynless/spec-guard-cli-entrypoint` (`composition root`) | `@paynless/spec-guard-cli-entrypoint/spec-linter-command-port` (`src/specLinterCommandPort`; `.agent/spec-guard/check.mts`) | `.../spec-guard-diagnostic-formatter`, `@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port`, `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/git-metadata-boundary-port/git-metadata-port`, `@paynless/node-filesystem-adapter/node-filesystem-adapter`, `@paynless/node-git-metadata-adapter/node-git-metadata-adapter` | `SpecHygieneEnginePort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort` | `SpecLinterCommandPort` (consumed by `@paynless/paynless-cli` `wiring`; `dist-package-stager`) | `REQ-M3-SGE-01`–`04` |

### Cluster Contract Details

- **`spec-hygiene-rules-core` (`@paynless/spec-hygiene-rules-core`, refined in `M3` — `REQ-M3-SHR-01`–`REQ-M3-SHR-06`):**
  - Validates YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, and `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags.
  - Enforces `Normative References` / `Informative References` separation with 40-char commit SHA + SemVer tag + SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, and escaping relative paths), adjacent `Downref Justification` whenever `Final` / `>= 1.0.0` cites `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection; strictly read-only over Class C `specs/*.md` and unit-tested with `node --test` against `FilesystemPort` and `GitMetadataPort` substitutes.
- **`spec-guard-cli-entrypoint` (`@paynless/spec-guard-cli-entrypoint`, refined in `M3` — `REQ-M3-SGE-01`–`REQ-M3-SGE-04`):**
  - Wires `SpecHygieneEnginePort` with `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `NodeFilesystemAdapterPort`, and `NodeGitMetadataAdapterPort` on Node `>= 22.18.0`, shipping Class A `.agent/spec-guard/check.mts` accepting `[--target <dir>]` (refusing `--tarball <tgz>` fail-closed) and exiting `0` on conformant `specs/*.md` or fail-closed non-zero on violations or Git-metadata unavailability, with timestamped spans and structured outcome events proven via `devDependencies`-only `@paynless/telemetry-capture`.

## Cluster & Source-Unit Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (DigestAndFragmentPort, FilesystemPort, GitMetadataPort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort)"]
  shrc["@paynless/spec-hygiene-rules-core (Exports: SpecHygieneEnginePort)"]
  sgce["@paynless/spec-guard-cli-entrypoint (Exports: SpecLinterCommandPort; .agent/spec-guard/check.mts)"]
  out_cli["Downstream: harness-lifecycle-cli (@paynless/paynless-cli, M3 wiring)"]
  out_rel["Downstream: release-packaging-and-conformance (dist-package-stager)"]

  in_fc -->|"DigestAndFragmentPort, FilesystemPort, GitMetadataPort"| shrc
  in_fc -->|"DigestAndFragmentPort, FilesystemPort, GitMetadataPort"| sgce
  shrc -->|"SpecHygieneEnginePort"| sgce
  in_os -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort"| sgce
  sgce -->|"SpecLinterCommandPort (M3 wiring)"| out_cli
  sgce -->|"SpecLinterCommandPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns), and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

- **`spec-hygiene-rules-core` (split applied for `M3`):** Refined under `@paynless/spec-hygiene-rules-core` into flat single-function node folders `specHygieneTypes`, `specFrontmatterAndTagValidator` (package-internal, with `.fuzz.ts`), `specCitationAndOwnershipValidator` (package-internal, with `.fuzz.ts`), and `specHygieneEnginePort`.
- **`spec-guard-cli-entrypoint` (split applied for `M3`):** Refined under `@paynless/spec-guard-cli-entrypoint` into flat single-function node folders `specGuardDiagnosticFormatter` (package-internal) and `specLinterCommandPort` (invoked by Class A `.agent/spec-guard/check.mts`).
