# Releasing `@paynless/harness`

This guide defines the permanent, repeatable release and publication workflow for `@paynless/harness`. Run all commands from the repository root (`i:\Coding\paynless`).

This file is Paynless-internal (`Class D`) and is excluded from published `@paynless/harness` tarballs and GitHub Release assets.

## Prerequisites

- **Node.js `>= 22.18.0`** (runs `.mjs` and `.mts` natively, and provides `node:module` `stripTypeScriptTypes` used during staging)
- **`git`** with push access to `origin`
- **`cargo`** (used by `CHECK-03` to verify Rust `.crate` non-transitivity via `cargo package --list --allow-dirty`)
- **Authenticated `npm`** with publish permission for `@paynless` on `https://registry.npmjs.org`
- **Authenticated `gh`** (GitHub CLI) with release permission on the repository

## Versioning and Schema Policy

- **Release SemVer** (`MAJOR.MINOR.PATCH[-prerelease]`) is read from `"version"` in root [package.json](package.json).
- **Config schema version** (`"schema_version": 1`) is decoupled from Release SemVer and changes only on breaking JSON format changes.
- [scripts/stage-release.mjs](scripts/stage-release.mjs) enforces:
  - **Idempotency:** running twice when nothing changed touches zero files in `dist\` and exits `0`.
  - **Same-version drift refusal:** running with the same `"version"` when any staged content changed fails closed (exit `1`), leaves existing `dist\` untouched, and lists the changed entries.
  - **Monotonic bumps:** rejects versions lower than the currently staged `dist\` version or the highest existing `vMAJOR.MINOR.PATCH` Git tag.
  - **Tag protection:** rejects re-staging an already-tagged `v<VERSION>` if `HEAD` differs from that tag or the working tree has uncommitted changes.

## 1. Bump Version (When Releasing Changes)

1. Update `"version"` in root `package.json` (for example, `0.1.1`).
2. Sync `package-lock.json`:
   ```powershell
   npm install --package-lock-only
   ```
3. Commit the version bump on `main` (working tree must be clean before tagging).

## 2. Run Pre-Release Verification

```powershell
node bin/paynless.mjs verify --self
tsc --noEmit -p tsconfig.json
eslint --config eslint.config.mjs packages scripts
node --test scripts/stage-release.test.mjs
```

Run the full package unit, fuzz, live `.test.mts`, and E2E suites before publishing:

```powershell
$unitFiles = Get-ChildItem -Recurse -Path packages -Include '*.test.ts','*.fuzz.ts' -File |
  Where-Object { $_.Name -notmatch '\.e2e\.test\.ts$' } |
  Sort-Object FullName | Select-Object -ExpandProperty FullName
node --test $unitFiles

$mtsFiles = Get-ChildItem -Recurse -Path '.agent','.claude','.cursor' -Filter '*.test.mts' -File |
  Where-Object { $_.FullName -notmatch '\\worktrees\\' -and $_.FullName -notmatch '\\node_modules\\' } |
  Sort-Object FullName | Select-Object -ExpandProperty FullName
node --test $mtsFiles

node --test packages/paynless-cli/src/story02E2eAcceptance/story02E2eAcceptance.e2e.test.ts
node --test packages/paynless-cli/src/story04E2eAcceptance/story04E2eAcceptance.e2e.test.ts
node --test packages/conformance-and-release-gate/src/story03E2eAcceptance/story03E2eAcceptance.e2e.test.ts
```

## 3. Stage Into `dist\` and Verify Conformance

`dist\` is listed in `.gitignore`. The root `package.json` is the private monorepo workspace (`@paynless/workspace`, `"private": true`) and is never published directly. Instead, staging emits an isolated, allowlist-filtered release tree into `dist\package`:

- `dist\package\package.json` (`@paynless/harness`, zero runtime dependencies, omits internal root `README.md`)
- `dist\package\bin\paynless.mjs` (self-contained zero-`node_modules` ESM)
- `dist\package\payload\class-a\**` (LF-normalized Class A files; `.mts` entrypoints bundled to self-contained zero-`node_modules` ESM)
- `dist\package\payload\class-b\**` (LF-normalized Class B fragments and baselines)
- `dist\package\paynless-manifest.json` (`"schema_version": 1`, LF lowercase 64-hex SHA-256 digests)
- `dist\package\LICENSE`
- `dist\paynless-harness-v<VERSION>.tgz`
- `dist\SHA256SUMS`

Run staging **with** binary conformance checks `CHECK-01` through `CHECK-05` before promoting into `dist\`:

```powershell
npm run stage-release:check
```

For fast re-runs without conformance checks:

```powershell
npm run stage-release
```

Supported flags on `node scripts/stage-release.mjs`:

- `--conformance` — run `CHECK-01`–`CHECK-05` against the candidate before updating `dist\`
- `--version <semver>` — override the version read from `package.json`
- `--staging-dir <dir>` — override the default `dist\` output directory

Optional independent checksum cross-check (replace `<VERSION>` with the released version):

```powershell
Get-FileHash dist\paynless-harness-v<VERSION>.tgz, dist\package\paynless-manifest.json -Algorithm SHA256
Get-Content dist\SHA256SUMS
```

## 4. Push, Tag, Publish to npm, and Create GitHub Release

Replace `<VERSION>` with the version in root `package.json` (for example, `0.1.1`):

```powershell
git push origin main
git tag -a v<VERSION> -m "Release @paynless/harness@<VERSION>"
git push origin v<VERSION>

npm publish dist\package --access public --registry https://registry.npmjs.org

gh release create v<VERSION> `
  dist\paynless-harness-v<VERSION>.tgz `
  dist\package\paynless-manifest.json `
  dist\SHA256SUMS `
  --title "@paynless/harness v<VERSION>" `
  --notes "Release verified by CHECK-01 through CHECK-05."
```

## 5. Post-Release Consumer Check

Verify the published release against a disposable repository (via npm or the mirrored GitHub Release tarball):

```powershell
npx @paynless/harness@<VERSION> install --target <consumer-dir>
npx @paynless/harness@<VERSION> verify --target <consumer-dir>
```

Or offline without npm:

```powershell
npx @paynless/harness@<VERSION> install --target <consumer-dir> --tarball dist\paynless-harness-v<VERSION>.tgz
```
