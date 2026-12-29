# Provision `M2` Workspace Symlinks (`npm install`)

- **Kind:** question
- **Source:** `orchestrate` session (`a64f5219`) after all 4/4 `M2` workspace packages were framed and registered in root `package.json` `workspaces` (`82de324a`).
- **Blocks:** `implement` for `@paynless/guard-and-orchestrator-entrypoints`, `@paynless/self-verify-capability`, and `@paynless/paynless-cli` (non-blocking for remaining `M2` folder docs, all 5 `@paynless/overlay-merge-core` nodes, and the `M2` Document Pass).
- **Status:** resolved
- **Details:** Root `package.json` `workspaces` now registers all four `M2` packages (`packages/overlay-merge-core`, `packages/guard-and-orchestrator-entrypoints`, `packages/self-verify-capability`, `packages/paynless-cli`). Please run `npm install` once at `i:\Coding\paynless` to create the `node_modules/@paynless/{overlay-merge-core,guard-and-orchestrator-entrypoints,self-verify-capability,paynless-cli}` workspace symlinks and update `package-lock.json` so cross-package `@paynless/*` imports resolve in `tsc --noEmit` and `node --test`.
- **Resolution:** Owner ran `npm install` at `i:\Coding\paynless` creating all 4 `M2` workspace symlinks under `node_modules/@paynless/` and updating `package-lock.json`.
