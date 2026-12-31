# Subgroup: `release-packaging`

Maintainer release packaging and SHA-256 release-manifest foundation inside the single unscoped root npm package `paynless` (`concept.md`, `US-6`, `REQ-1`–`REQ-4`, `REQ-8`, `REQ-10`, `Constraints`, `PREF-1`, `NG-4`, `NG-5`, `Answers to Document Questions`, `OQ-FS-2`, `OQ-TA-5`; `feature-spec.md`, `F-6`; `technical-approach.md`, `Layers`, `Components`, `Data`, `Deployment`).

## Clusters

Allowlisted payload paths (`OQ-FS-2`, `OQ-TA-5`, `REQ-10`): 16 verbatim harness paths (`.agent/` explicitly including `.agent/orchestrate/` and filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, deleted `.agent/drop-in/`, `target/` build directories including `.agent/nextest-measure/target/`, and `*.local.(json|toml)` files; `.claude/`; `.codex/`; `.config/nextest.toml`; `.cursor/`; `.devin/`; `.github/copilot-instructions.md`; `.github/skills/`; `.vscode/`; `.windsurf/`; `AGENTS.md`; `CLAUDE.md`; `docs/agents/`; `docs/development-flow-README.md`; `docs/development-flow.md`; `docs/templates/`) plus six empty scaffold folder paths (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`).

| Cluster | Package | Work Set and Scope | Ports (`Import:` / `Export:`) | Sources |
| --- | --- | --- | --- | --- |
| `manifest-contract` | `paynless` | Deletes `.agent/drop-in/` (`OQ-TA-5`), configures root `package.json` (`paynless`, Node `>=22.18.0`, `0` runtime `dependencies`, `bin/paynless.mjs`, `prepack`/`postpack`), declares the 16 verbatim paths (explicitly including `.agent/orchestrate/` and filtering out the six working folders, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and six empty scaffolds, and encodes/narrows versioned raw-byte SHA-256 `paynless-manifest.json`. | `Import:` none (`—`). `Export:` `release-manifest` (matched by `release-packaging` / `prepack-postpack`; `lifecycle-and-state` / `repo-state`, `install-command`, `update-command`, `verify-command`, `uninstall-command`). | `concept.md` (`REQ-1`–`REQ-4`, `REQ-8`, `REQ-10`, `Constraints`, `PREF-1`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`); `feature-spec.md` (`F-6`); `technical-approach.md` (`Components`, `Data`) |
| `prepack-postpack` | `paynless` | Maintainer `prepack` and `postpack` hooks on `main` for local `npm pack` (testing `US-1`–`US-5`) and live `npm publish` (`US-6`, closing last after the complete CLI is built and verified): runs `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites (`OQ-TA-5`), generates `paynless-manifest.json`, aborts if any file from the six working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enters the packlist while keeping `.agent/orchestrate/` intact, and removes temporary `paynless-manifest.json` in `postpack`. | `Import:` `release-manifest` (`release-packaging` / `manifest-contract`). `Export:` none (`—`; `npm pack` / `npm publish` entrypoint on `main`). | `concept.md` (`UC-6`, `US-6`, `REQ-3`, `REQ-10`, `NG-4`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`); `feature-spec.md` (`F-6`); `technical-approach.md` (`Components`, `Deployment`, `Sequencing`) |

## Cluster Graph

Edges point from importer to exporter and name the matched port (`importer -->|"imports <port>"| exporter`).

```mermaid
flowchart TD
    subgraph release_packaging["Subgroup: release-packaging (package: paynless)"]
        prepack_postpack["prepack-postpack"]
        manifest_contract["manifest-contract"]
        prepack_postpack -->|"imports release-manifest"| manifest_contract
    end
    peer_lifecycle["Peer subgroup: lifecycle-and-state"]
    peer_lifecycle -->|"imports release-manifest"| manifest_contract
```

## Threshold Splits

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-DM-1`) and `technical-approach.md` (`Architecture`, `Sequencing`), all clusters remain flat modules inside the single root package `paynless` (`0` barrel re-exports, no multi-package workspace splits, and no artificial numeric cluster-split cap). During `refine`, keep **1 flat node folder per cluster**, splitting a cluster in two only when a sub-part has a genuinely independent consumer:

- **`manifest-contract` (default: 1 flat node folder):** Keeps root `package.json` allowlist/scaffold path policy and `paynless-manifest.json` SHA-256 codec in one flat node folder; splits in two only if static allowlist/scaffold path policy acquires a genuinely independent consumer separate from SHA-256 manifest encoding/decoding (`OQ-FS-2`, `OQ-TA-5`, `REQ-1`–`REQ-3`, `REQ-8`, `REQ-10`).
- **`prepack-postpack` (default: 1 flat node folder):** Keeps `prepack` test/sync/manifest/leak-check and `postpack` cleanup in one flat node folder; splits in two only if `prepack` preparation acquires a genuinely independent consumer separate from `postpack` cleanup (`UC-6`, `REQ-10`, `OQ-TA-5`).
