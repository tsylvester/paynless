# Alternative JS/TS Toolchains for Consuming Repositories

- **Kind:** deferred
- **Source:** Owner's explicit instruction during `orchestrate` session (`a64f5219`, 2026-12-28): `"and log an owner's item for inserting alternatives like deno, vitest, and jest when a user who adds paynless already has them, or wants them instead."`
- **Blocks:** none
- **Status:** open
- **Details:** Support inserting or selecting alternative JS/TS toolchain bindings (such as `deno`, `vitest`, `jest`, and `biome`) under `toolchains.typescript` in `.agent/terminal-guard/allowlist.json` (or consumer overlay config) when a consuming repository adding `paynless` already uses those tools or prefers them over the standard JS/TS toolchain (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test`).
- **Resolution:**
