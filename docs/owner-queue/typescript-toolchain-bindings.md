# TypeScript Toolchain Bindings for `M1` Packages

- **Kind:** question
- **Source:** `orchestrate` readiness check after `planning-document: refine M1` (`726ea0d4`), inspecting `.agent/terminal-guard/allowlist.json` (`"toolchains": { "typescript": {} }`), `.agent/orchestrate/settings.json` (`"workspaceManifests": { "rust": "Cargo.toml", "typescript": "package.json" }`), `docs/planning/milestones/M1.md`, `docs/planning/technical-requirements/M1.md`, and `docs/planning/tech-stack.md` (Node.js `>= 22.18.0` ESM, built-in `node --test`, zero runtime npm dependencies in staged `dist/package/package.json`).
- **Blocks:** `frame` (and downstream `plan`, `generate`, `implement`) for all 6 `M1` packages:
  - `@paynless/standards-corpus` (`packages/standards-corpus`)
  - `@paynless/path-taxonomy-and-fragment-core` (`packages/path-taxonomy-and-fragment-core`)
  - `@paynless/harness-json-schema-guards` (`packages/harness-json-schema-guards`)
  - `@paynless/telemetry-capture` (`packages/telemetry-capture`, `test-support`)
  - `@paynless/filesystem-boundary-port` (`packages/filesystem-boundary-port`)
  - `@paynless/node-filesystem-adapter` (`packages/node-filesystem-adapter`)
- **Status:** answered, awaiting planning update
- **Owner's answer (2026-12-28):** `"Understood, then use the standard js/ts toolchains, and log an owner's item for inserting alternatives like deno, vitest, and jest when a user who adds paynless already has them, or wants them instead."`
- **Settled bindings (applied to `.agent/terminal-guard/allowlist.json` under `toolchains.typescript`):**
  - `typecheck`: `["tsc --noEmit"]`
  - `lint`: `["eslint"]`
  - `format-check`: `["prettier --check"]`
  - `format`: `["prettier --write"]`
  - `doc`: `["typedoc"]`
  - `test`: `["node --test"]`
  Alternative consumer JS/TS toolchains (`deno`, `vitest`, `jest`, etc.) are logged separately in `docs/owner-queue/alternative-js-ts-toolchains.md`.
- **Questions:**
  1. Which exact command prefixes should be bound under `toolchains.typescript` in `.agent/terminal-guard/allowlist.json` for `typecheck`, `lint`, `format-check`, `format`, `doc`, and `test` (plus `bench`, `advisory`, `fuzz` if used)? For example:
     - Deno-based tools (`deno check`, `deno lint`, `deno fmt --check`, `deno fmt`, `deno doc --lint`, `node --test` or `deno test`), **or**
     - Node-ecosystem dev tools (`tsc --noEmit`, `biome check` or `eslint`, `biome format` or `prettier --check`, `typedoc`, `node --test`)?
  2. If Node-ecosystem dev tools are chosen, should they be installed by the owner in root workspace `package.json` `devDependencies` (keeping staged `dist/package/package.json` at zero runtime dependencies per `ITEM-02` and `docs/planning/tech-stack.md`), and will the owner update `.agent/terminal-guard/allowlist.json` before `M1` `frame` runs start?
- **Resolution:**
