# Technical Requirements Entries

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (“Move and link”) and `docs/planning/technical-requirements.md`:**

This folder holds per-milestone refined technical-requirements entries (package and flat node-folder file trees and explicit `REQ-...` requirement identifiers). Each refined milestone replaces its refined cluster rows in [`../technical-requirements.md`](../technical-requirements.md) with a link to its entry below.

## Declared Entries

| Milestone | Entry File | Scope Refined |
| --- | --- | --- |
| `M1` | [`M1.md`](M1.md) | `foundation-contracts` / `standards-corpus-amendments` (all), `foundation-contracts` / `taxonomy-and-schema-contracts` (all), `foundation-contracts` / `process-boundary-ports`: `telemetry-capture` (`test-support`), `filesystem-boundary-port`, and `os-boundary-adapters` / `node-filesystem-adapter` (all) |
| `M2` | [`M2.md`](M2.md) | `guard-and-overlay-loaders` / `overlay-merge-core` (all), `guard-and-overlay-loaders` / `guard-and-orchestrator-entrypoints` (all), `harness-lifecycle-cli` / `self-verify-capability` (all), and `harness-lifecycle-cli` / `paynless-cli-composition-root` (shared equipment: mandatory need edges + `SelfVerifyCapabilityPort` `wiring` + `STORY-02` e2e acceptance test `REQ-M2-STORY-02`) |
| `M3` | [`M3.md`](M3.md) | `foundation-contracts` / `process-boundary-ports`: `git-metadata-boundary-port`, `os-boundary-adapters` / `node-git-and-tarball-adapters`: `node-git-metadata-adapter`, `spec-guard-linter` / `spec-hygiene-rules-core` (all), `spec-guard-linter` / `spec-guard-cli-entrypoint` (all), and `harness-lifecycle-cli` / `paynless-cli-composition-root` (`M3` additive `check-specs` `wiring` + `STORY-04` e2e acceptance test `REQ-M3-STORY-04`) |
| `M4` | [`M4.md`](M4.md) | `foundation-contracts` / `process-boundary-ports`: `tarball-archive-boundary-port`, `os-boundary-adapters` / `node-git-and-tarball-adapters`: `node-tarball-archive-adapter`, `harness-lifecycle-cli` / `consumer-verify-capability` (all), `harness-lifecycle-cli` / `consumer-install-and-update-capability` (all; retires `.agent/drop-in/install.mts`), and `harness-lifecycle-cli` / `paynless-cli-composition-root` (`M4` additive `verify`, `install`, `update` `wiring`) |
| `M5` | [`M5.md`](M5.md) | `release-packaging-and-conformance` / `dist-package-stager` (all: `@paynless/dist-package-stager`) and `release-packaging-and-conformance` / `conformance-and-release-gate` (all: `@paynless/conformance-and-release-gate` + `STORY-03` e2e acceptance test `REQ-M5-STORY-03`) |
