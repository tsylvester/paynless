# Subgroup: `spec-guard-linter`

**Source — `docs/planning/concept.md` (`UC-05`, `STORY-04`, `ITEM-01`, `ITEM-03`, `ITEM-06`), `docs/planning/system-architecture.md` (“Components,” “Data Flows,” “Interfaces,” `IP-06`), `docs/planning/technical-requirements.md` (“APIs,” “Components,” “Interfaces”), `docs/planning/master-plan.md` (“Features,” “Components”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `correctness/parse-at-the-boundary`, `failure/fail-closed`, `resources-and-lifecycle/deterministic-core`, `verification/test-first`):**

`spec-guard-linter` is a Rank-3 dependency group (parallel in topological rank with [`guard-and-overlay-loaders.md`](guard-and-overlay-loaders.md)) delivering `F-04` (`STORY-04`, `.agent/spec-guard/check.mts`). It enforces `specs/*.md` YAML front matter, RFC 2119 keywords, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` release-tag version alignment, `Normative References` / `Informative References` separation with 40-char commit-SHA + SemVer-tag + SHA-256 digest pinning, `Downref Justification`, and configurable single-owner duplicate-spec / external `docs/research/` rejection, exiting `0` when conformant and failing closed with a non-zero exit code on violations.

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `spec-hygiene-rules-core` | Pure deterministic `specs/*.md` YAML front-matter, RFC 2119, `+dev`/tag version, 40-char SHA + SemVer tag + SHA-256 citation, `Downref Justification`, and single-owner non-duplication engine (`F-04`, `STORY-04`, `ITEM-06`, `AC-08`, `SM-04`, `SM-05`). | `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort` (from `foundation-contracts`) | `SpecHygieneEnginePort` | `spec-guard-cli-entrypoint` |
| `spec-guard-cli-entrypoint` | Class A `.agent/spec-guard/check.mts` executable script and `paynless check-specs [--target <dir>]` subcommand surface exiting `0` when conformant or fail-closed non-zero on violations (`ITEM-01`, `ITEM-03`, `ITEM-06`, `AC-01A`, `AC-08`, `SM-05`). | `SpecHygieneEnginePort` (from `spec-hygiene-rules-core`); `FilesystemPort`, `GitMetadataPort` (from `foundation-contracts`); `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort` (from `os-boundary-adapters`) | `SpecLinterCommandPort` | `harness-lifecycle-cli` / `paynless-cli-composition-root` (`wiring`); `release-packaging-and-conformance` / `dist-package-stager` |

### Cluster Contract Details

- **`spec-hygiene-rules-core` (`F-04`, `STORY-04`, `ITEM-06`, `AC-08`, `SM-04`, `SM-05`):**
  - Validates YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, and `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags.
  - Enforces `Normative References` / `Informative References` separation with 40-char commit SHA + SemVer tag + SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, and escaping relative paths), adjacent `Downref Justification` whenever `Final` / `>= 1.0.0` cites `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection; unit-tested with `node --test` against port substitutes.
- **`spec-guard-cli-entrypoint` (`F-04`, `STORY-04`, `ITEM-01`, `ITEM-03`, `ITEM-06`, `AC-01A`, `AC-08`, `SM-05`):**
  - Wires `SpecHygieneEnginePort` with `FilesystemPort`, `GitMetadataPort`, `NodeFilesystemAdapterPort`, and `NodeGitMetadataAdapterPort` on Node `>= 22.18.0`, accepting `[--target <dir>]` (without `--tarball <tgz>`) and exiting `0` on conformant `specs/*.md` or fail-closed non-zero on violations.

## Cluster Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (DigestAndFragmentPort, FilesystemPort, GitMetadataPort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort)"]
  shrc["spec-hygiene-rules-core (Exports: SpecHygieneEnginePort)"]
  sgce["spec-guard-cli-entrypoint (Exports: SpecLinterCommandPort)"]
  out_cli["Downstream: harness-lifecycle-cli (paynless-cli-composition-root, wiring)"]
  out_rel["Downstream: release-packaging-and-conformance (dist-package-stager)"]

  in_fc -->|"DigestAndFragmentPort, FilesystemPort, GitMetadataPort"| shrc
  in_fc -->|"FilesystemPort, GitMetadataPort"| sgce
  shrc -->|"SpecHygieneEnginePort"| sgce
  in_os -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort"| sgce
  sgce -->|"SpecLinterCommandPort (wiring)"| out_cli
  sgce -->|"SpecLinterCommandPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), and `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns):**

- **`spec-hygiene-rules-core`:** Splits into `spec-frontmatter-and-tag-validator` (YAML front matter, RFC 2119 keywords, and `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` release-tag checks) and `spec-citation-and-ownership-validator` (`Normative References` / `Informative References` 40-char SHA + SemVer tag + SHA-256 pinning, `Downref Justification`, and duplicate-spec / external `docs/research/` checks) when refined into single-function flat node folders (`single-responsibility.md`) or whenever any source or `node --test` file exceeds 600 lines after deduplication (`file-length.md`).
- **`spec-guard-cli-entrypoint`:** Splits into `spec-guard-diagnostic-formatter` and `spec-guard-process-runner` only if CLI argument parsing and diagnostic rendering exceed 600 lines (`file-length.md`) or mix formatting with process-exit wiring (`single-responsibility.md`).
