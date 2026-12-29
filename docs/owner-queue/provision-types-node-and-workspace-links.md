# Provision `@types/node`, workspace symlinks, and `ESNext.Disposable`

- **Kind:** question
- **Status:** open
- **Opened:** 2026-12-28 (at `ac76c915`)
- **Blocking:** all `M1` `implement` units (held cleanly in `wt-1`, `wt-3`, and `wt-4`)

## Context

All 6 `M1` packages are now framed in root `package.json` `"workspaces"`, and the first three `implement` runs all passed `prettier`, `eslint`, and `node --test`:

- `wt-1` (`@paynless/telemetry-capture/telemetry-capture`, `7bcef10f`): **60/60 `node --test` pass**; `tsc --noEmit` and `typedoc` fail with `6x TS2591` (missing `@types/node`) and `10x TS2550` (+ 2 cascading errors: `Property 'dispose' does not exist on type 'SymbolConstructor'` because `tsconfig.json` has `"lib": ["ES2024"]` without `"ESNext.Disposable"`).
- `wt-3` (`@paynless/standards-corpus/corpus-manifest`, `17da32f7`): **38/38 `node --test` pass** (and 4 `ITEM-04` Class A amendments applied); `tsc --noEmit` and `typedoc` fail with `11x TS2591`/`TS2304`/`TS2339` (missing `@types/node`).
- `wt-4` (`@paynless/path-taxonomy-and-fragment-core/path-class-types`, `1cc0948d`): **45/45 `node --test` pass**; `tsc --noEmit` and `typedoc` fail with `6x TS2591` (missing `@types/node`).

Upcoming cross-package `implement` runs (`@paynless/harness-json-schema-guards`, `@paynless/filesystem-boundary-port`, `@paynless/node-filesystem-adapter`) will also need `node_modules/@paynless/*` workspace symlinks so `tsc --noEmit`, `typedoc`, and `node --test` resolve sibling `@paynless/*` imports without relative `../../../` hacks.

## Options

- **(A) Recommended — standard npm workspace dev install + `ESNext.Disposable` lib:**
  1. Add `/node_modules/` to `.gitignore`.
  2. Add `"devDependencies": { "@types/node": "^22.18.0" }` to root `package.json` (root dev-only; every `M1` package and staged `dist/package/package.json` remains at zero runtime dependencies per `ITEM-02` / `LIMIT-01`).
  3. Change root `tsconfig.json` `"lib": ["ES2024"]` to `"lib": ["ES2024", "ESNext.Disposable"]`.
  4. Run `npm install` at `i:\Coding\paynless` to generate `package-lock.json`, `node_modules/@types/node`, and `node_modules/@paynless/*` workspace symlinks for all 6 `M1` packages (inherited by every `.agent/worktrees/wt-*` via parent directory traversal).
- **(B) Alternative:** Specify a different `@types/node`, `lib`, and workspace-linking setup (for example, global `@types/node` + `typeRoots` + `tsconfig.json` `paths` + custom loader).

## Answer

Option (A) steps 1–3 (`.gitignore` `/node_modules/`, root `package.json` `"devDependencies": { "@types/node": "^22.18.0" }`, and root `tsconfig.json` `"lib": ["ES2024", "ESNext.Disposable"]`) landed at `9aa61181`. Only step 4 remains: run `npm install` at `i:\Coding\paynless` to install `node_modules/@types/node` and update `package-lock.json` alongside the 6 `@paynless/*` workspace symlinks.
