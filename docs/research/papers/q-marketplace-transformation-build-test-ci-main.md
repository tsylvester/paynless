# Captured primary sources: bundling, testing, and CI

Question: `Q-MARKETPLACE-TRANSFORMATION` only.

These official `microsoft/vscode-docs` sources were fetched from raw `main` URLs. Each exact document identity is its ContentId plus DateApproved `12/15/2026`. The URLs are mutable; no unobserved commit SHA is assigned. Omissions are marked with `...`; long prose is sometimes abridged and editorial notes are explicit. Code and JSON declarations are unchanged unless described as subsets.

## Source 1 identity: Bundling Extensions

- Path: `api/working-with-extensions/bundling-extension.md`.
- ContentId: `26f0c0d6-1ea8-4cc1-bd10-9fa744056e7c`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/working-with-extensions/bundling-extension.md
- Passages: esbuild, external `vscode`, separate type checking, pre-publish scripts, tests, and package exclusions.

## Source 2 identity: Testing Extensions

- Path: `api/working-with-extensions/testing-extension.md`.
- ContentId: `2447F8EB-15F1-4279-B621-126C7B8EBF4B`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/working-with-extensions/testing-extension.md
- Passages: Extension Development Host integration tests, test CLI configuration, version/workspace selection, isolation, and Workspace Trust tests.

## Source 3 identity: Continuous Integration

- Path: `api/working-with-extensions/continuous-integration.md`.
- ContentId: `891072bb-c46d-4392-800a-84d747072ce3`.
- Fetched: https://raw.githubusercontent.com/microsoft/vscode-docs/main/api/working-with-extensions/continuous-integration.md
- Passages: CI test matrices and GitHub Actions; its PAT-based publication example is retained for comparison with the Publishing Extensions source's newer recommended Trusted Publishing path.

---

# Bundling Extensions (examined source passages)

In addition, extensions can quickly grow in size and complexity. They may be authored in multiple source files and depend on modules from [npm](https://www.npmjs.com). Decomposition and reuse are development best practices but they come at a cost when installing and running extensions. Loading 100 small files is much slower than loading one large file. That's why we recommend bundling.

## Using esbuild

The documented build context uses `src/extension.ts` as entry point, `bundle: true`, `format: 'cjs'`, `platform: 'node'`, `outfile: 'dist/extension.js'`, and `external: ['vscode']`.

The build script excludes the `vscode` module because it is provided by the VS Code runtime.

esbuild can work directly with TypeScript files. However, esbuild simply strips off all type declarations without doing any type checks. Only syntax errors are reported and can cause esbuild to fail.

For that reason, we separately run the TypeScript compiler (`tsc`) to check the types, but without emitting any code (flag `--noEmit`).

The documented scripts are:

```json
"scripts": {
    "compile": "npm run check-types && node esbuild.js",
    "check-types": "tsc --noEmit",
    "vscode:prepublish": "npm run package",
    "package": "npm run check-types && node esbuild.js --production"
}
```

The `compile` and `watch` scripts are for development. The `package` script is used by `vscode:prepublish`, which `vsce` runs before packaging or publishing.

[Watch-only scripts and problem-matcher configuration are omitted.]

...

## Tests

Extension authors often write unit tests for their extension source code. With the correct architectural layering, where the extension source code doesn't depend on tests, the webpack and esbuild produced bundle shouldn't contain any test code. To run unit tests, only a simple compile is necessary.

```json
"scripts": {
    "compile-tests": "tsc -p . --outDir out",
    "pretest": "npm run compile-tests",
    "test": "vscode-test"
}
```

There is no reason to bundle unit tests because they are not part of the published portion of an extension.

## Publishing

Before publishing, you should update the `.vscodeignore` file. Everything that's now bundled into the `dist/extension.js` file can be excluded, usually the `out` folder (in case you didn't delete it yet) and most importantly, the `node_modules` folder.

A typical `.vscodeignore` file looks like this:

```bash
.vscode
node_modules
out/
src/
tsconfig.json
webpack.config.js
esbuild.js
```

The migration checklist adds `esbuild` or `webpack` and related tooling to `devDependencies`, updates npm scripts and tasks, adds the build file, and updates `.vscodeignore` to exclude `node_modules` and intermediate output files.

# Testing Extensions (examined source passages)

Visual Studio Code supports running and debugging tests for your extension. These tests will run inside a special instance of VS Code named the **Extension Development Host**, and have full access to the VS Code API. We refer to these tests as integration tests, because they go beyond unit tests that can run without a VS Code instance.

## Quick Setup: The test CLI

Install `@vscode/test-cli` and `@vscode/test-electron` as development dependencies. The resulting `vscode-test` command is added to the manifest's `test` script.

`vscode-test` looks for a `.vscode-test.js/mjs/cjs` file relative to the current working directory. Common options include:

- **(required)** `files` - A pattern, list of patterns, or absolute paths containing the tests to run.
- `version` - The version of VS Code to use for running tests (defaults to `stable`).
- `workspaceFolder` - The path to a workspace to open during tests.
- `extensionDevelopmentPath` - The path to your extension folder (defaults to the directory of the config file).
- `mocha` - Additional Mocha options.

A minimal source configuration is:

```js
const { defineConfig } = require('@vscode/test-cli');
module.exports = defineConfig({ files: 'out/test/**/*.test.js' });
```

The CLI exclusively uses Mocha under the hood, and test scripts have access to the VS Code API.

The `@vscode/test-electron` API also allows launching VS Code with a specific workspace, downloading a different VS Code version rather than latest stable, and launching with additional CLI parameters.

### Disabling other extensions while debugging

When you debug an extension test in VS Code, VS Code uses the globally installed instance of VS Code and will load all installed extensions. You can add `--disable-extensions` to `launch.json` or the `launchArgs` option of `@vscode/test-electron`.

## Testing Workspace Trust behavior

If your extension declares `capabilities.untrustedWorkspaces` in `package.json`, add integration tests for both trusted and untrusted workspaces. You can't programmatically grant or revoke Workspace Trust from an extension test. Use separate test runs for trusted and untrusted states.

The source defines separate trusted and untrusted test configurations, uses a dedicated `--user-data-dir` for the untrusted run, and asserts behavior against `vscode.workspace.isTrusted`.

# Continuous Integration (examined source passages)

Extension integration tests can be run on CI services. The `@vscode/test-electron` library helps set up extension tests on CI providers.

## GitHub Actions

The documented workflow uses a matrix of `macos-latest`, `ubuntu-latest`, and `windows-latest`, checks out the repository, installs Node.js 22.x, installs dependencies, and runs `npm test`. It wraps the Linux test in `xvfb-run -a` because VS Code is headless in that environment.

The GitHub Actions publication example stores a PAT as `VSCE_PAT`, installs `@vscode/vsce` as a development dependency, declares a `deploy: vsce publish` script, and publishes only after success on a release tag and one selected OS.

[The source's Azure Pipelines and GitLab examples are omitted.]

## Source relationship note

This CI page retains PAT-based examples. The separately captured Publishing Extensions page explicitly recommends GitHub Actions Trusted Publishing with OIDC instead of storing a PAT and labels its PAT path Not Recommended. The transformation path follows that explicit recommendation rather than treating the CI example as a requirement to use PATs.
