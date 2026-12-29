# Milestone Entries

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (“Move and link”) and `docs/planning/milestones.md`:**

This folder holds per-milestone refined entries. Each refined milestone replaces its section in [`../milestones.md`](../milestones.md) with a link to its entry below.

## Declared Entries

| Milestone | Entry File | Stories | Packages Refined |
| --- | --- | --- | --- |
| `M1` | [`M1.md`](M1.md) | `STORY-02` (serves; closed in `M2`) | `@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, `@paynless/telemetry-capture`, `@paynless/filesystem-boundary-port`, `@paynless/node-filesystem-adapter` |
| `M2` | [`M2.md`](M2.md) | `STORY-02` (`closes`) | `@paynless/overlay-merge-core`, `@paynless/guard-and-orchestrator-entrypoints`, `@paynless/self-verify-capability`, `@paynless/paynless-cli` (`M2` base + `verify --self` + `story-02-e2e-acceptance`) |
| `M3` | [`M3.md`](M3.md) | `STORY-04` (`closes`) | `@paynless/git-metadata-boundary-port`, `@paynless/node-git-metadata-adapter`, `@paynless/spec-hygiene-rules-core`, `@paynless/spec-guard-cli-entrypoint` (`.agent/spec-guard/check.mts`), `@paynless/paynless-cli` (`M3` `check-specs` widening + `story-04-e2e-acceptance`) |
| `M4` | [`M4.md`](M4.md) | `STORY-03` (serves; closed in `M5`) | `@paynless/tarball-archive-boundary-port`, `@paynless/node-tarball-archive-adapter`, `@paynless/consumer-verify-capability`, `@paynless/consumer-install-and-update-capability` (retires `.agent/drop-in/install.mts`), `@paynless/paynless-cli` (`M4` `verify`, `install`, `update` widening) |
| `M5` | [`M5.md`](M5.md) | `STORY-03` (`closes`) | `@paynless/dist-package-stager`, `@paynless/conformance-and-release-gate` (including `story-03-e2e-acceptance`) |
