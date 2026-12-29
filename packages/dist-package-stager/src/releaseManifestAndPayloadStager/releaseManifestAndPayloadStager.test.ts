import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import type { SpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import { buildReleaseStagingSettings } from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import { bundleEntrypointToSelfContainedEsm } from "./esmModuleBundler.ts";
import {
  isStageReleaseManifestAndPayloadOutcome,
  isStagedManifestAndPayloadSuccess,
} from "./releaseManifestAndPayloadStager.guard.ts";
import {
  stageReleaseManifestAndPayload,
  stripTypeScriptToSelfContainedEsm,
} from "./releaseManifestAndPayloadStager.ts";

const VALID_ALLOWLIST_JSON = JSON.stringify(
  {
    schema_version: 1,
    toolchains: {},
    commands: ["git status"],
  },
  null,
  2,
);

const VALID_SCOPE_POLICY_JSON = JSON.stringify(
  {
    schema_version: 1,
    protected: [".agent/orchestrate/settings.json"],
    roles: {
      implement: { read: "any", write: "any" },
    },
  },
  null,
  2,
);

const VALID_ORCHESTRATE_SETTINGS_JSON = JSON.stringify(
  {
    schema_version: 1,
    loopBound: 3,
    pollTimeoutSeconds: 15,
    worktreeRoot: ".agent/worktrees",
    workspaceManifests: { rust: "Cargo.toml", typescript: "package.json" },
    maxConcurrentRuns: 16,
    maxConcurrentRunChecks: 4,
    testBudgets: {
      perTestSeconds: 30,
      peakMemoryMiB: 512,
      memoryCapMiB: 2048,
      exceptions: {},
    },
    authors: [{ name: "default" }],
    orchestrationHelpers: {
      model: "haiku | luna | hydrogen",
      reasoning: "low",
    },
    standardSubAgent: {
      model: "sonnet | terra | neon",
      reasoning: "mid",
    },
    planningSubAgent: {
      model: "opus | sol | carbon",
      reasoning: "high",
    },
  },
  null,
  2,
);

function buildSeededStagerContext(
  extraEntries: readonly {
    readonly kind: "text-file";
    readonly relativePath: string;
    readonly content: string;
  }[] = [],
) {
  const repoFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless",
    maxFileBytes: 10_485_760,
    entries: [
      {
        kind: "text-file",
        relativePath: "LICENSE",
        content: "MIT License\n",
      },
      {
        kind: "text-file",
        relativePath: "README.md",
        content: "# Internal Paynless Repository README\n",
      },
      {
        kind: "text-file",
        relativePath: "docs/agents/index.md",
        content: "# Agent Standards\r\n",
      },
      {
        kind: "text-file",
        relativePath: ".agent/spec-guard/check.mts",
        content:
          'import path from "node:path";\nexport function runCheck(dir: string): string { return path.normalize(dir); }\n',
      },
      {
        kind: "text-file",
        relativePath: ".agent/terminal-guard/allowlist.json",
        content: VALID_ALLOWLIST_JSON,
      },
      {
        kind: "text-file",
        relativePath: ".agent/scope-guard/policy.json",
        content: VALID_SCOPE_POLICY_JSON,
      },
      {
        kind: "text-file",
        relativePath: ".agent/orchestrate/settings.json",
        content: VALID_ORCHESTRATE_SETTINGS_JSON,
      },
      {
        kind: "text-file",
        relativePath: "packages/paynless-cli/src/bin/paynless.mts",
        content:
          'import process from "node:process";\nexport const version: string = "0.1.0";\nexport function main(argv: readonly string[]): number { return argv.length >= 0 ? process.exitCode ?? 0 : 1; }\n',
      },
      ...extraEntries,
    ],
  });
  const stageFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless/dist",
    maxFileBytes: 10_485_760,
    entries: [],
  });
  assert.strictEqual(repoFs.ok, true);
  assert.strictEqual(stageFs.ok, true);
  if (!repoFs.ok || !stageFs.ok) {
    throw new Error("Failed to construct filesystem substitutes.");
  }

  const guardConfigAssetsPort = createGuardConfigAssetsPort({
    filesystemPort: repoFs.port,
    harnessSchemaGuardPort,
  });

  return {
    deps: {
      repositoryFilesystemPort: repoFs.port,
      stagingFilesystemPort: stageFs.port,
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
      guardConfigAssetsPort,
    },
    stageFs: stageFs.port,
  };
}

/**
 * Covers: REQ-M5-DPS-02
 * Contract: stripTypeScriptToSelfContainedEsm strips TS syntax via node:module stripTypeScriptTypes and rejects bare non-node external imports.
 */
test("stripTypeScriptToSelfContainedEsm emits valid ESM with zero external imports and rejects bare npm specifiers", () => {
  const okRes = stripTypeScriptToSelfContainedEsm(
    'import fs from "node:fs";\nexport function greet(name: string): string { return `${typeof fs.readFileSync}:${name}`; }\n',
    "bin/paynless.mts",
  );
  assert.strictEqual(okRes.ok, true);
  if (!okRes.ok) {
    throw new Error("Expected stripped ESM output.");
  }
  assert.strictEqual(okRes.code.includes(": string"), false);
  assert.strictEqual(okRes.code.includes('from "node:fs"'), true);

  const badImport = stripTypeScriptToSelfContainedEsm(
    'import chalk from "chalk";\nexport const x: string = chalk.red("no");\n',
    ".agent/spec-guard/check.mts",
  );
  assert.strictEqual(badImport.ok, false);
  if (badImport.ok) {
    throw new Error("Expected esmStripFailure on bare external import.");
  }
  assert.strictEqual(badImport.disposition, "esmStripFailure");
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-02, REQ-M5-DPS-03, REQ-M5-DPS-05
 * Contract: stageReleaseManifestAndPayload stages isolated dist/package with allowlisted Class A/B files, self-contained bin/paynless.mjs, schema_version: 1 paynless-manifest.json, LICENSE, and zero-dep package.json omitting internal root README.md.
 */
test("stageReleaseManifestAndPayload stages allowlisted dist/package, strips ESM, emits declarative manifest, and omits root README.md", async () => {
  const { deps, stageFs } = buildSeededStagerContext();
  const settings = buildReleaseStagingSettings();

  const outcome = await stageReleaseManifestAndPayload(deps, { settings });
  assert.strictEqual(isStageReleaseManifestAndPayloadOutcome(outcome), true);
  assert.strictEqual(isStagedManifestAndPayloadSuccess(outcome), true);
  if (!outcome.ok) {
    throw new Error(`Unexpected staging failure: ${outcome.message}`);
  }

  assert.strictEqual(outcome.packageJson.name, "@paynless/harness");
  assert.strictEqual(outcome.packageJson.version, "0.1.0");
  assert.strictEqual(outcome.packageJson.type, "module");
  assert.strictEqual(outcome.packageJson.engines.node, ">=22.18.0");
  assert.strictEqual(outcome.packageJson.bin.paynless, "./bin/paynless.mjs");
  assert.strictEqual(outcome.manifest.schema_version, 1);
  assert.strictEqual(outcome.manifest.version, "0.1.0");
  assert.strictEqual(
    outcome.stagedClassAPaths.includes("docs/agents/index.md"),
    true,
  );
  assert.strictEqual(
    outcome.stagedClassBPaths.includes(".agent/orchestrate/settings.json"),
    true,
  );

  const readmeExists = await stageFs.exists({
    relativePath: "package/README.md",
  });
  assert.strictEqual(readmeExists.ok, true);
  if (readmeExists.ok) {
    assert.strictEqual(readmeExists.exists, false);
  }

  const pkgJsonRead = await stageFs.readText({
    relativePath: "package/package.json",
  });
  assert.strictEqual(pkgJsonRead.ok, true);
  if (pkgJsonRead.ok) {
    const parsed = JSON.parse(pkgJsonRead.content) as Record<string, unknown>;
    assert.strictEqual("dependencies" in parsed, false);
  }

  const manifestRead = await stageFs.readText({
    relativePath: "package/paynless-manifest.json",
  });
  assert.strictEqual(manifestRead.ok, true);
  if (manifestRead.ok) {
    const validated = harnessSchemaGuardPort.parsePaynlessManifest(
      {},
      { rawJson: manifestRead.content },
    );
    assert.strictEqual("schema_version" in validated, true);
  }
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-03
 * Contract: stageReleaseManifestAndPayload fails closed with forbiddenPathLeak when explicit candidateRelativePaths include Class D or *site* paths.
 */
test("stageReleaseManifestAndPayload rejects Class D and *site* paths fail-closed before writing", async () => {
  const { deps, stageFs } = buildSeededStagerContext([
    {
      kind: "text-file",
      relativePath: "apps/paynless-site/index.html",
      content: "<html></html>\n",
    },
    {
      kind: "text-file",
      relativePath: "docs/planning/leak.md",
      content: "# Secret\n",
    },
  ]);
  const settings = buildReleaseStagingSettings();

  for (const badPath of [
    "apps/paynless-site/index.html",
    "docs/planning/leak.md",
  ]) {
    const outcome = await stageReleaseManifestAndPayload(deps, {
      settings,
      candidateRelativePaths: ["docs/agents/index.md", badPath],
    });
    assert.strictEqual(outcome.ok, false);
    if (outcome.ok) {
      throw new Error("Expected forbiddenPathLeak failure.");
    }
    assert.strictEqual(outcome.disposition, "forbiddenPathLeak");
    assert.strictEqual(outcome.offendingPath, badPath);
  }

  const manifestExists = await stageFs.exists({
    relativePath: "package/paynless-manifest.json",
  });
  assert.strictEqual(manifestExists.ok, true);
  if (manifestExists.ok) {
    assert.strictEqual(manifestExists.exists, false);
  }
});

/**
 * Covers: REQ-M5-DPS-05
 * Contract: stageReleaseManifestAndPayload returns configurationRefusal when deps or params fail entry guard validation.
 */
test("stageReleaseManifestAndPayload fails closed with configurationRefusal on invalid deps or params", async () => {
  const outcome = await stageReleaseManifestAndPayload(null, null);
  assert.strictEqual(outcome.ok, false);
  if (outcome.ok) {
    throw new Error("Expected configurationRefusal.");
  }
  assert.strictEqual(outcome.disposition, "configurationRefusal");
});

function wrapFilesystemPortWithWriteSpy(port: FilesystemPort): {
  readonly port: FilesystemPort;
  readonly getWriteCount: () => number;
} {
  let writeCount = 0;
  const wrapped: FilesystemPort = {
    ...port,
    writeTextAtomic: async (input) => {
      writeCount += 1;
      return port.writeTextAtomic(input);
    },
  };
  return { port: wrapped, getWriteCount: () => writeCount };
}

/**
 * Covers: REQ-M5-DPS-03
 * Contract: stageReleaseManifestAndPayload invokes optional specLinterCommandPort and paynlessCliBinaryPort baseline checks, failing closed with baselineCheckFailed on non-zero exit codes and succeeding when both return exit 0.
 */
test("stageReleaseManifestAndPayload enforces optional specLinterCommandPort and paynlessCliBinaryPort baseline checks", async () => {
  const settings = buildReleaseStagingSettings();

  const failingSpecLinter: SpecLinterCommandPort = {
    run: async (runParams) => ({
      exitCode: 1,
      disposition: "specViolation",
      command: "spec-guard",
      targetRoot: runParams.defaultTargetRoot,
      summary: "spec hygiene violation detected",
      outputLines: ["violation"],
      filesEvaluated: ["specs/example.md"],
      diagnostics: [],
    }),
  };

  const { deps: specFailDeps } = buildSeededStagerContext();
  const specFailSpy = wrapFilesystemPortWithWriteSpy(
    specFailDeps.stagingFilesystemPort,
  );
  const specFailOutcome = await stageReleaseManifestAndPayload(
    {
      ...specFailDeps,
      stagingFilesystemPort: specFailSpy.port,
      specLinterCommandPort: failingSpecLinter,
    },
    { settings },
  );
  assert.strictEqual(specFailOutcome.ok, false);
  if (specFailOutcome.ok) {
    throw new Error("Expected baselineCheckFailed from specLinterCommandPort.");
  }
  assert.strictEqual(specFailOutcome.disposition, "baselineCheckFailed");
  assert.strictEqual(specFailSpy.getWriteCount(), 0);

  const cliCalls: { readonly targetRoot: string; readonly payload: unknown }[] =
    [];
  const failingCliPort: PaynlessCliBinaryPort = {
    run: async (runParams, payload) => {
      cliCalls.push({ targetRoot: runParams.defaultTargetRoot, payload });
      return {
        exitCode: 1,
        disposition: "verificationViolation",
        command: "verify",
        targetRoot: runParams.defaultTargetRoot,
        summary: "self-verify violation detected",
      };
    },
  };

  const { deps: cliFailDeps } = buildSeededStagerContext();
  const cliFailSpy = wrapFilesystemPortWithWriteSpy(
    cliFailDeps.stagingFilesystemPort,
  );
  const cliFailOutcome = await stageReleaseManifestAndPayload(
    {
      ...cliFailDeps,
      stagingFilesystemPort: cliFailSpy.port,
      paynlessCliBinaryPort: failingCliPort,
    },
    { settings },
  );
  assert.strictEqual(cliFailOutcome.ok, false);
  if (cliFailOutcome.ok) {
    throw new Error("Expected baselineCheckFailed from paynlessCliBinaryPort.");
  }
  assert.strictEqual(cliFailOutcome.disposition, "baselineCheckFailed");
  assert.strictEqual(cliFailSpy.getWriteCount(), 0);
  assert.deepStrictEqual(cliCalls, [
    {
      targetRoot: settings.repositoryRoot,
      payload: { argv: ["verify", "--self"] },
    },
  ]);

  let specLinterInvoked = 0;
  let cliBinaryInvoked = 0;
  const passingSpecLinter: SpecLinterCommandPort = {
    run: async (runParams) => {
      specLinterInvoked += 1;
      assert.strictEqual(runParams.defaultTargetRoot, settings.repositoryRoot);
      return {
        exitCode: 0,
        disposition: "conformant",
        command: "spec-guard",
        targetRoot: runParams.defaultTargetRoot,
        summary: "all specs conformant",
        outputLines: [],
        filesEvaluated: [],
        diagnostics: [],
      };
    },
  };
  const passingCliPort: PaynlessCliBinaryPort = {
    run: async (runParams, payload) => {
      cliBinaryInvoked += 1;
      assert.strictEqual(runParams.defaultTargetRoot, settings.repositoryRoot);
      assert.deepStrictEqual(payload, { argv: ["verify", "--self"] });
      return {
        exitCode: 0,
        disposition: "conformant",
        command: "verify",
        targetRoot: runParams.defaultTargetRoot,
        summary: "self-verify passed",
      };
    },
  };

  const { deps: okDeps } = buildSeededStagerContext();
  const okOutcome = await stageReleaseManifestAndPayload(
    {
      ...okDeps,
      specLinterCommandPort: passingSpecLinter,
      paynlessCliBinaryPort: passingCliPort,
    },
    { settings },
  );
  assert.strictEqual(okOutcome.ok, true);
  assert.strictEqual(specLinterInvoked, 1);
  assert.strictEqual(cliBinaryInvoked, 1);
});

/**
 * Covers: REQ-M5-DPS-02
 * Contract: bundleEntrypointToSelfContainedEsm rejects dynamic non-node imports in the entry-only path with esmStripFailure.
 */
test("bundleEntrypointToSelfContainedEsm rejects dynamic non-node imports in entry-only path", async () => {
  const { deps } = buildSeededStagerContext();
  const res = await bundleEntrypointToSelfContainedEsm({
    entryRelativePath: ".agent/spec-guard/check.mts",
    entrySource:
      'import path from "node:path";\nexport async function run(dir: string): Promise<unknown> { return import("./helper.ts").then(() => path.normalize(dir)); }\n',
    repositoryFilesystemPort: deps.repositoryFilesystemPort,
  });
  assert.strictEqual(res.ok, false);
  if (res.ok) {
    throw new Error("Expected esmStripFailure on dynamic non-node import.");
  }
  assert.strictEqual(res.disposition, "esmStripFailure");
  assert.strictEqual(res.detail, "./helper.ts");
});

/**
 * Covers: REQ-M5-DPS-02
 * Contract: bundleEntrypointToSelfContainedEsm rejects un-namespaced export * from statements in entry modules with esmStripFailure.
 */
test("bundleEntrypointToSelfContainedEsm rejects un-namespaced export * from in entry modules", async () => {
  const { deps } = buildSeededStagerContext([
    {
      kind: "text-file",
      relativePath: ".agent/spec-guard/helper.mts",
      content: "export const value: number = 42;\n",
    },
  ]);
  const res = await bundleEntrypointToSelfContainedEsm({
    entryRelativePath: ".agent/spec-guard/entry.mts",
    entrySource: 'export * from "./helper.mts";\n',
    repositoryFilesystemPort: deps.repositoryFilesystemPort,
  });
  assert.strictEqual(res.ok, false);
  if (res.ok) {
    throw new Error("Expected esmStripFailure on un-namespaced export * from.");
  }
  assert.strictEqual(res.disposition, "esmStripFailure");
  assert.strictEqual(res.detail, "./helper.mts");
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-02, REQ-M5-DPS-03
 * Contract: stageReleaseManifestAndPayload buffers all staged files in memory and issues zero writeTextAtomic calls when bundling fails with esmStripFailure or manifest schema validation fails with schemaRefusal.
 */
test("stageReleaseManifestAndPayload performs zero partial writes on esmStripFailure or schemaRefusal", async () => {
  const settings = buildReleaseStagingSettings();

  const { deps: stripFailDeps } = buildSeededStagerContext([
    {
      kind: "text-file",
      relativePath: ".agent/spec-guard/bad.mts",
      content: 'import chalk from "chalk";\nexport const v = chalk.red("x");\n',
    },
  ]);
  const stripSpy = wrapFilesystemPortWithWriteSpy(
    stripFailDeps.stagingFilesystemPort,
  );
  const stripOutcome = await stageReleaseManifestAndPayload(
    {
      ...stripFailDeps,
      stagingFilesystemPort: stripSpy.port,
    },
    { settings },
  );
  assert.strictEqual(stripOutcome.ok, false);
  if (stripOutcome.ok) {
    throw new Error("Expected esmStripFailure.");
  }
  assert.strictEqual(stripOutcome.disposition, "esmStripFailure");
  assert.strictEqual(stripSpy.getWriteCount(), 0);

  const { deps: schemaFailDeps } = buildSeededStagerContext();
  const schemaSpy = wrapFilesystemPortWithWriteSpy(
    schemaFailDeps.stagingFilesystemPort,
  );
  const schemaOutcome = await stageReleaseManifestAndPayload(
    {
      ...schemaFailDeps,
      stagingFilesystemPort: schemaSpy.port,
      harnessSchemaGuardPort: {
        ...schemaFailDeps.harnessSchemaGuardPort,
        parsePaynlessManifest: () => ({
          disposition: "schemaRefusal" as const,
          code: "schema_version_mismatch",
          message: "Forced schema refusal for atomicity test",
          path: "paynless-manifest.json",
        }),
      },
    },
    { settings },
  );
  assert.strictEqual(schemaOutcome.ok, false);
  if (schemaOutcome.ok) {
    throw new Error("Expected schemaRefusal.");
  }
  assert.strictEqual(schemaOutcome.disposition, "schemaRefusal");
  assert.strictEqual(schemaSpy.getWriteCount(), 0);
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-03
 * Contract: Default repository discovery never calls listDirectoryRecursive(".") or traverses non-allowlisted directories like node_modules.
 */
test("stageReleaseManifestAndPayload default discovery skips root recursion and non-allowlisted dirs", async () => {
  const { deps } = buildSeededStagerContext([
    { kind: "text-file", relativePath: "AGENTS.md", content: "# Agents\n" },
    { kind: "text-file", relativePath: ".gitignore", content: "dist/\n" },
    {
      kind: "text-file",
      relativePath: "node_modules/pkg/index.js",
      content: "export {};\n",
    },
  ]);
  const listedDirs: string[] = [];
  const spyRepoFs: FilesystemPort = {
    ...deps.repositoryFilesystemPort,
    listDirectoryRecursive: async (input) => {
      listedDirs.push(input.relativePath);
      if (input.relativePath === "." || input.relativePath === "") {
        throw new Error("Root recursive listing must never be invoked.");
      }
      return deps.repositoryFilesystemPort.listDirectoryRecursive(input);
    },
  };
  const okOutcome = await stageReleaseManifestAndPayload(
    { ...deps, repositoryFilesystemPort: spyRepoFs },
    { settings: buildReleaseStagingSettings() },
  );
  assert.strictEqual(okOutcome.ok, true);
  if (okOutcome.ok) {
    assert.strictEqual(okOutcome.stagedClassAPaths.includes("AGENTS.md"), true);
    assert.strictEqual(
      okOutcome.stagedClassBPaths.includes(".gitignore"),
      true,
    );
    assert.strictEqual(listedDirs.includes("."), false);
    assert.strictEqual(
      listedDirs.some((d) => d.startsWith("node_modules")),
      false,
    );
  }
});
