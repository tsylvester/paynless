# TypeScript / Node Toolchain Bindings for `paynless`

- **Kind:** question
- **Source:** `orchestrate` walk after `M-1` `refine` landed (`bbf2b4b9`). `.agent/terminal-guard/allowlist.json` currently has `"toolchains": { "typescript": {} }`, leaving every check category (`typecheck`, `lint`, `format-check`, `format`, `doc`, `test`, `advisory`) unbound for TypeScript / Node packages. Per `docs/agents/process/terminal-policy/by-category.md` and `.cursor/commands/orchestrate.prompt.md`, the orchestrator must compose package check commands from `toolchains` and may not invent unbound commands or edit `.agent/terminal-guard/allowlist.json` itself.
- **Blocks:** `frame: paynless (M-1)` and all `paynless` `M-1` / `M-2` code units (`src/manifest-contract`, `src/prepack-postpack`, `src/repo-state`, `src/conflict-staging`, `src/install-command`, `src/cli-router`, `src/story-us-1`, `src/story-us-2`, and `M-2`).
- **Status:** `open`
- **Resolution:** (pending)

## Questions for the Owner

1. **Allowlist bindings (`toolchains.typescript` in `.agent/terminal-guard/allowlist.json`):** `paynless` is a zero-runtime-dependency package running directly on Node.js `>=22.18.0` ESM (`concept.md`, `Constraints`). What command prefixes should be bound (or explicitly treated as N/A) for each category?
   - `test` (e.g., `["node --test"]`?)
   - `typecheck` (e.g., `["tsc --noEmit"]` via devDependency/global, or N/A if using pure `.mjs` / Node type-stripping without `tsc`?)
   - `lint` (e.g., `["biome check"]`, `["eslint"]`, or N/A?)
   - `format-check` / `format` (e.g., `["prettier --check"]` / `["biome format"]`, or N/A?)
   - `doc` (e.g., `["typedoc"]`, or N/A?)
   - `advisory` (e.g., `["npm audit"]`, or N/A while runtime dependencies are `0`?)
2. **Source file extension under `src/`:** Should planned `paynless` modules under `src/` use Node-native TypeScript (`.mts` / `.ts` with Node 22.18+ type stripping, matching `.agent/*.mts`) or plain `.mjs`?
