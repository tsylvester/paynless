# Releasing `paynless`

Maintainer-only quick reference for publishing `paynless` from `main`. Excluded from npm releases (omitted from the `"files"` allowlist in `package.json`) and from `paynless-manifest.json`.

## Prerequisites

- **Node.js `>= 22.18.0`** and `npm` available on `PATH`.
- Clean `main` branch.
- `npm` signed into an account with publish access to unscoped `paynless`:
  - Check with `npm whoami` (if `E401`, run `npm login`).
  - If authenticating with a Granular Access Token, grant **Packages and scopes → Read and write → All packages**.

## Pre-Release Verification

```powershell
npm run typecheck
node --check bin/paynless.mjs
node --test .agent/skills-sync/sync.test.mts
```

Optional full end-to-end story verification (local `npm pack` / `npx` only; never runs `npm publish`):

```powershell
$env:PAYNLESS_RUN_STORY_TESTS = '1'
node --test --test-concurrency=1 src/story-us-1/story-us-1.test.ts src/story-us-2/story-us-2.test.ts src/story-us-3/story-us-3.test.ts src/story-us-4/story-us-4.test.ts src/story-us-5/story-us-5.test.ts src/story-us-6/story-us-6.test.ts
```

## Release Steps

1. **Bump the release version** in `package.json` on `main` (npm does not allow reusing a previously published or unpublished version string) and commit.
2. **Inspect the dry-run packlist** on `main`:
   ```powershell
   npm pack --dry-run
   ```
   Confirm the release file list:
   - **Excludes:** all six internal working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`), `.agent/drop-in/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` build directories, `*.local.(json|toml)`, dev/test `src/` files (`*.test.ts`, `*.mock.ts`, `story-us-*`, `prepack-postpack`, `lib.ts`), `tsconfig.json`, and `RELEASING.md`.
   - **Retains:** `bin/paynless.mjs`, runtime `src/` modules, `paynless-manifest.json`, `.agent/orchestrate/`, and all 16 allowlisted starter-harness paths.
3. **Confirm publish authentication** with `npm whoami` (publishing without publish access fails non-zero and publishes nothing).
4. **Publish** from `main`:
   ```powershell
   npm publish
   ```
   `prepack` automatically runs sync/guard/CLI tests, generates temporary `paynless-manifest.json`, and runs the leak gate; `postpack` removes temporary `paynless-manifest.json`.
5. **Verify clean working tree** on `main`:
   ```powershell
   git status
   ```
   Confirm temporary `paynless-manifest.json` was removed by `postpack` while all live internal files remain intact.
6. **Tag and push `main`**, and optionally smoke-test in a fresh temporary git repository:
   ```powershell
   npx paynless@latest install
   npx paynless verify
   npx paynless uninstall
   ```
