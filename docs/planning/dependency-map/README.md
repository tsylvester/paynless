# Dependency Map Subgroups

This directory holds the dependency-group subgroup files declared for [docs/planning/dependency-map.md](../dependency-map.md) (`docs/agents/standards/planning/planning-documents/dependency-map.md`; `docs/templates/Document descriptors.md`, `dependency_map`).

All 9 planned clusters across 3 acyclic subgroups belong to the single unscoped root npm package `paynless`, built on Node 22.18+ built-in modules only with zero third-party runtime npm dependencies and no multi-package workspace splits (`concept.md`, `Concept`, `REQ-4`, `Constraints`, `PREF-1`; `feature-spec.md`, `Feature Name`, `Additional Content`; `technical-approach.md`, `Architecture`).

Pre-existing Paynless starter harness files (`.agent/` scripts including `.agent/orchestrate/`, rules, prompts, commands, skills, and markdown folder structures) are existing repository tooling and documentation that ship byte-for-byte verbatim, with the sole owner-approved exception of removing `.agent/drop-in/` (`.agent/drop-in/install.mts`) as unnecessary once packaged (`concept.md`, `REQ-1`, `REQ-2`, `Constraints`, `NG-5`, `Answers to Document Questions`, `OQ-TA-5`; `feature-spec.md`, `Feature Name`; `technical-approach.md`, `Boundaries`; `docs/agents/standards/structure/workplan-structure/adopted.md`, "Tooling is not application code"). Because no `docs/planning/as-built/` record or adopted application package exists (`feature-spec.md`, `Feature Name`), there is no `adopted` subgroup.

## Declared Subgroup Files

| Subgroup | Subgroup File | Package | Clusters | Sources |
| --- | --- | --- | --- | --- |
| `release-packaging` | [release-packaging.md](release-packaging.md) | `paynless` | `manifest-contract`, `prepack-postpack` | `concept.md` (`US-6`, `REQ-1`–`REQ-4`, `REQ-8`, `REQ-10`, `Constraints`, `PREF-1`, `NG-4`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`); `feature-spec.md` (`F-6`); `technical-approach.md` (`Layers`, `Components`, `Data`, `Deployment`) |
| `lifecycle-and-state` | [lifecycle-and-state.md](lifecycle-and-state.md) | `paynless` | `repo-state`, `conflict-staging`, `install-command`, `update-command`, `verify-command`, `uninstall-command` | `concept.md` (`US-1`–`US-5`, `REQ-1`–`REQ-9`, `Constraints`, `NG-1`, `NG-3`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`); `feature-spec.md` (`F-1`–`F-5`); `technical-approach.md` (`Layers`, `Components`, `Data`) |
| `cli-entry` | [cli-entry.md](cli-entry.md) | `paynless` | `cli-router` | `concept.md` (`US-1`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `Constraints`, `NG-2`, `NG-3`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`); `feature-spec.md` (`F-1`–`F-5`); `technical-approach.md` (`Layers`, `Components`, `Deployment`) |
