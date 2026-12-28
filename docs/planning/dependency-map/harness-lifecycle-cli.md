# Subgroup: `harness-lifecycle-cli`

**Source — `docs/planning/concept.md` (“Main Story,” `UC-02`, `UC-03`, `UC-05`, `STORY-01`–`STORY-04`, “Existing Behavior,” `ITEM-01`–`ITEM-06`, `LIMIT-01`–`LIMIT-04`, `OPTION-03(A)`–`OPTION-06(A)`), `docs/planning/system-architecture.md` (“Components,” “Data Flows,” “Interfaces,” “Dependency Resolution”), `docs/planning/technical-requirements.md` (“APIs,” “Components,” “Interfaces”), `docs/planning/master-plan.md` (“Features,” “Components,” “Dependency Rules”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/families/further-family.md`:**

`harness-lifecycle-cli` is the Rank-4 dependency group delivering `bin/paynless.mjs` (`F-01`, plus the `verify --self` entrypoint of `F-02` and `check-specs` dispatch of `F-04`) and retiring the defective one-shot `.agent/drop-in/install.mts` script (`OPTION-06(A)`, covering its upgrade refusal when `.agent/drop-in/report.json` exists and its whole-file `.gitignore` copy). `paynless-cli-composition-root` is **shared equipment** (`further-family.md`): stories `STORY-02`, `STORY-04`, `STORY-03`, and `STORY-01` wire and exercise its subcommands incrementally across phases without recutting earlier capabilities.

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `self-verify-capability` | Deterministic `paynless verify --self` engine checking `Paynless` repo root Class A/B paths, guard/orchestrator JSON `"schema_version": 1`, zero Class D manifest entries, and `docs/agents/**` link integrity (`STORY-02`, `ITEM-03`–`ITEM-05`, `AC-05`, `SM-04`). | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`; `GuardConfigAssetsPort` | `SelfVerifyCapabilityPort` | `paynless-cli-composition-root` (`wiring`) |
| `consumer-verify-capability` | Deterministic `paynless verify [--target <dir>]` and pre-update drift gate validating `.paynless.lock.json` / `.paynless.json` `"schema_version": 1`, LF SHA-256 digests, dedicated Class A dirs, and `.gitignore` block markers (`STORY-01`, `ITEM-01`, `ITEM-03`, `LIMIT-02`, `AC-05`, `SM-03`). | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort` | `ConsumerVerifyCapabilityPort` | `consumer-install-and-update-capability` (need edge); `paynless-cli-composition-root` (`wiring`) |
| `consumer-install-and-update-capability` | Manifest-driven `install` and `update` engine retiring `.agent/drop-in/install.mts` (`OPTION-06(A)`), enforcing preconditions, Class A/B sync, `.gitignore` block splicing, Class C `.paynless.json`-only mutation rule, and LF SHA-256 `.paynless.lock.json` (`ITEM-01`, `ITEM-03`, `LIMIT-01`, `LIMIT-02`, `AC-03A`–`AC-04B`). | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`; `ConsumerVerifyCapabilityPort` | `ConsumerInstallUpdateCapabilityPort` | `paynless-cli-composition-root` (`wiring`) |
| `paynless-cli-composition-root` | **Shared equipment (`bin/paynless.mjs`, Node `>= 22.18.0` ESM):** CLI intake, flag validation, subcommand/adapter wiring, and exit-code mapping across `install`, `update`, `verify`, `verify --self`, and `check-specs` (`ITEM-03`, `ITEM-06`, `AC-03A`–`AC-05`, `AC-08`, `AC-10`). | Need: `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`. Wiring: `SelfVerifyCapabilityPort` `wiring`, `SpecLinterCommandPort` `wiring`, `ConsumerVerifyCapabilityPort` `wiring`, `ConsumerInstallUpdateCapabilityPort` `wiring`, `GitMetadataPort` `wiring`, `TarballArchivePort` `wiring`, `NodeGitMetadataAdapterPort` `wiring`, `NodeTarballArchiveAdapterPort` `wiring` | `PaynlessCliBinaryPort` | `release-packaging-and-conformance` / `dist-package-stager` and `conformance-and-release-gate` |

### Cluster Contract Details

- **`self-verify-capability` (`F-02`, `F-01`, `STORY-02`, `AC-05`, `AC-06D`, `AC-07`, `SM-04`):**
  - Imports `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, and `FilesystemPort` from `foundation-contracts`, plus `GuardConfigAssetsPort` from `guard-and-overlay-loaders`.
  - Validates `Paynless` repo root Class A/B source paths, checks integer `"schema_version": 1` strictly on the enumerated harness-owned JSON files in `ITEM-05` (excluding vendor IDE JSON files `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`), verifies zero Class D / `*site*` entries in generated/staged `paynless-manifest.json`, and checks `docs/agents/**` markdown link integrity.
- **`consumer-verify-capability` (`F-01`, `STORY-01`, `ITEM-01`, `ITEM-03`, `LIMIT-02`, `AC-05`, `SM-03`):**
  - Imports `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, and `FilesystemPort` from `foundation-contracts`.
  - Validates `"schema_version": 1` on `.paynless.lock.json` and `.paynless.json` (returning typed schema/integrity refusal mapped to CLI exit `3`), checks LF-normalized lowercase 64-hex SHA-256 digests without relying on OS `readonly` file bits (`LIMIT-02`), inspects dedicated Class A directories (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`) for deleted or extra unlisted files, and verifies `.gitignore` `# >>> paynless managed` ... `# <<< paynless managed` block integrity (exit `0` conformant, `4` drift). Accepts `--target <dir>` only (`--tarball <tgz>` does not apply to `verify`).
- **`consumer-install-and-update-capability` (`F-01`, `STORY-01`, `ITEM-01`, `ITEM-03`, `Existing Behavior`, `OPTION-06(A)`, `LIMIT-01`, `LIMIT-02`, `AC-03A`–`AC-04B`, `SM-03`):**
  - Retires `.agent/drop-in/install.mts` (`OPTION-06(A)`, replacing both upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copy).
  - Pre-mutation checks: checks Git worktree cleanliness via `GitMetadataPort` unless `--allow-dirty` (exit `1` on dirty/precondition failure); refuses `install` with exit `2` when `.paynless.lock.json` already exists; loads payload from packaged directory or offline `--tarball <tgz>` via `TarballArchivePort` (`--tarball <tgz>` applies strictly to `install` and `update`); validates `paynless-manifest.json` (`"schema_version": 1`) and rejects Class D paths (exit `3` on manifest/schema/integrity error); on `update`, runs `ConsumerVerifyCapabilityPort` pre-update gate first and exits `4` naming every offending path with zero mutations unless `--force-reset` is passed.
  - Managed Class A/B and lockfile writes: writes LF-normalized Class A files (`"chmodReadonly": false` default per `LIMIT-02`), deletes retired Class A files and prunes empty managed directories on `update`, splices `.gitignore` inner managed markers preserving outside lines, writes/updates Class B `layered-baseline` `.claude/settings.json` (leaving Class C `.claude/settings.local.json` untouched), seeds absent Class B `seed-once` files on `install` and leaves existing `seed-once` files untouched on `update` (printing an advisory or writing `<path>.paynless-new` with `--emit-seed-diffs`), and writes/rewrites LF-normalized SHA-256 `.paynless.lock.json`.
  - Class C protection and `.paynless.json` rule: **never deletes Class C paths** and touches **only** `.paynless.json` among Class C paths — creating `.paynless.json` only if absent on `install`, updating only `"version"` on `update` while preserving `"toolchains"` and all other local keys, and leaving every other Class C path untouched.
- **`paynless-cli-composition-root` (`bin/paynless.mjs` — shared equipment, `further-family.md`, `ITEM-03`, `ITEM-06`, `AC-03A`–`AC-05`, `AC-08`, `AC-10`):**
  - **Need edges** (unmarked, required whichever subcommand runs): `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort` (`foundation-contracts`), and `NodeFilesystemAdapterPort` (`os-boundary-adapters`).
  - **Wiring edges** (marked `wiring`, each selected per CLI subcommand / story): `SelfVerifyCapabilityPort` (`verify --self`, `STORY-02`), `SpecLinterCommandPort` (`check-specs [--target <dir>]` from `spec-guard-linter`, `STORY-04`), `ConsumerVerifyCapabilityPort` (`verify [--target <dir>]`, `STORY-01`/`STORY-03`), `ConsumerInstallUpdateCapabilityPort` (`install` and `update`, `STORY-01`/`STORY-03`), `GitMetadataPort` and `NodeGitMetadataAdapterPort` (`foundation-contracts` and `os-boundary-adapters`, dirty-tree and git-tag checks), and `TarballArchivePort` and `NodeTarballArchiveAdapterPort` (`foundation-contracts` and `os-boundary-adapters`, `--tarball <tgz>` on `install` and `update`).
  - **Exit-code and flag scoping:** CLI exit `3` applies specifically to `paynless install` (`0`/`1`/`2`/`3`), `paynless update` (`0`/`1`/`3`/`4`), and `paynless verify` (`0`/`3`/`4`) manifest/schema/integrity errors (including Class D manifest rejection on `install`/`update`, and `.paynless.lock.json`/`.paynless.json` validation on `verify`); `paynless verify --self` exits `0` or fail-closed non-zero; `paynless check-specs` exits `0` on conformant `specs/*.md` or fail-closed non-zero on violations; `--tarball <tgz>` and `--allow-dirty` apply strictly to `install` and `update`.

## Cluster Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort)"]
  in_gol["Upstream: guard-and-overlay-loaders (GuardConfigAssetsPort)"]
  in_sgl["Upstream: spec-guard-linter (SpecLinterCommandPort)"]

  svc["self-verify-capability (Exports: SelfVerifyCapabilityPort)"]
  cvc["consumer-verify-capability (Exports: ConsumerVerifyCapabilityPort)"]
  ciuc["consumer-install-and-update-capability (Exports: ConsumerInstallUpdateCapabilityPort)"]
  pccr["paynless-cli-composition-root [shared equipment] (Exports: PaynlessCliBinaryPort)"]
  out_rel["Downstream: release-packaging-and-conformance"]

  in_fc -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort"| svc
  in_gol -->|"GuardConfigAssetsPort"| svc
  in_fc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort"| cvc
  in_fc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort"| ciuc
  cvc -->|"ConsumerVerifyCapabilityPort (need)"| ciuc

  in_fc -->|"PathTaxonomyPort, HarnessSchemaGuardPort, FilesystemPort (need); GitMetadataPort (wiring), TarballArchivePort (wiring)"| pccr
  in_os -->|"NodeFilesystemAdapterPort (need)"| pccr
  in_os -->|"NodeGitMetadataAdapterPort (wiring), NodeTarballArchiveAdapterPort (wiring)"| pccr
  svc -->|"SelfVerifyCapabilityPort (wiring)"| pccr
  in_sgl -->|"SpecLinterCommandPort (wiring)"| pccr
  cvc -->|"ConsumerVerifyCapabilityPort (wiring)"| pccr
  ciuc -->|"ConsumerInstallUpdateCapabilityPort (wiring)"| pccr

  pccr -->|"PaynlessCliBinaryPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), and `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns):**

- **`self-verify-capability`:** Splits into `self-source-and-schema-verifier` (repo root paths, guard/orchestrator `"schema_version": 1`, and zero Class D manifest check) and `docs-agents-link-integrity-verifier` (`docs/agents/**` markdown intra-doc link checker) when refined into flat single-function node folders (`single-responsibility.md`) or if any module/test file exceeds 600 lines (`file-length.md`).
- **`consumer-verify-capability`:** Splits into `lockfile-digest-and-extra-file-verifier` (`.paynless.lock.json` LF SHA-256 checks and dedicated Class A extra/deleted file scans) and `gitignore-block-integrity-verifier` (`.gitignore` managed-marker validation) if any module/test file exceeds 600 lines (`file-length.md`) or separates lockfile comparison from fragment validation (`single-responsibility.md`).
- **`consumer-install-and-update-capability`:** Splits into `consumer-install-engine` (`ConsumerInstallCapabilityPort`: initial install, `.paynless.lock.json` exit-`2` guard, `seed-once` seeding, and `.paynless.json` create-if-absent) and `consumer-update-engine` (`ConsumerUpdateCapabilityPort`: pre-update exit-`4` verify gate, `--force-reset`, retired Class A deletion/pruning, `--emit-seed-diffs` `<path>.paynless-new` emission, and `.paynless.json` `"version"`-only update preserving `"toolchains"` and local keys) when refined into flat single-function node folders (`single-responsibility.md`) or whenever any file exceeds 600 lines (`file-length.md`), with both wired separately as `wiring` ports on `paynless-cli-composition-root`.
- **`paynless-cli-composition-root`:** Splits into `paynless-cli-arg-intake` (pure flag/subcommand admission enforcing `--tarball <tgz>` restriction to `install` and `update`) and `paynless-cli-main-wiring` (adapter construction, subcommand dispatch, and process exit-code mapping) if CLI flag parsing and composition-root wiring exceed one primary function (`single-responsibility.md`) or 600 lines (`file-length.md`).
