# Provision JS/TS Dev-Only Check Binaries and Root Configs

- **Kind:** question
- **Source:** `frame` run `41a03cd0` for `@paynless/telemetry-capture` in `.agent/worktrees/wt-1` (quoted verbatim summary):
  - `typecheck` (`tsc --noEmit`): available on `PATH`; exited `0` (receipt written to `.agent/worktrees/wt-1/check.log`).
  - `format` / `format-check` (`prettier --write` / `prettier --check`): `prettier` is not recognized on `PATH` and no `node_modules` exists in the checkout or worktree.
  - `lint` (`eslint`): `eslint` is not recognized on `PATH` (receipt written to `.agent/worktrees/wt-1/lint.log`).
  - `doc` (`typedoc`): `typedoc` is not recognized on `PATH`.
  - No workspace `tsconfig.json`, ESLint config, or TypeDoc config exists yet in the repository root. Unlanded plan-only files preserved in `.agent/worktrees/wt-1`: `package.json`, `packages/telemetry-capture/package.json`, `packages/telemetry-capture/src/lib.ts`.
- **Blocks:** `frame` for `@paynless/telemetry-capture` (resuming `.agent/worktrees/wt-1`) and all 5 remaining `M1` `frame` units (`@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, `@paynless/filesystem-boundary-port`, `@paynless/node-filesystem-adapter`).
- **Status:** open
- **Missing and command that supplies it:**
  - Install `prettier`, `eslint`, `@eslint/js`, `typescript-eslint`, and `typedoc` globally on `PATH` so every `.agent/worktrees/wt-*` worktree can run checks without per-worktree `node_modules/` installs:
    `npm install -g prettier eslint @eslint/js typescript-eslint typedoc`
  - Confirm whether `frame` should also commit baseline root `tsconfig.json`, `eslint.config.mjs`, and `typedoc.json` alongside root `package.json`.
- **Resolution:**
