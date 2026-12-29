import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { InMemoryFilesystemSeedEntry } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import {
  isConsumerInstallSuccessOutcome,
  isConsumerLifecycleAlreadyInstalledOutcome,
  isConsumerLifecyclePreconditionFailedOutcome,
  isConsumerLifecycleRefusalError,
  isConsumerLifecycleSchemaRefusalOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import type { ConsumerInstallEngineDeps } from "./consumerInstallEngine.interface.ts";
import { runConsumerInstall } from "./consumerInstallEngine.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

const AGENT_INDEX = "# Agent Index\nFollow loop.\n";
const GITIGNORE_BLOCK = ".agent/worktrees/\n.agent/nextest-measure/";
const CLAUDE_SETTINGS = '{"permissions":{"allow":["Read"]}}\n';
const VSCODE_SEED = '{"editor.formatOnSave":true}\n';

function createPayloadEntries(
  version = "1.0.0",
  manifestOverride?: string,
): readonly InMemoryFilesystemSeedEntry[] {
  const manifestJson =
    manifestOverride ??
    JSON.stringify({
      schema_version: 1,
      version,
      class_a: {
        "docs/agents/index.md": sha(AGENT_INDEX),
      },
      class_b: {
        ".gitignore": sha(GITIGNORE_BLOCK),
        ".claude/settings.json": sha(CLAUDE_SETTINGS),
        ".vscode/settings.json": sha(VSCODE_SEED),
      },
      class_c_protected_globs: ["src/**", ".paynless.json"],
      class_d_forbidden_globs: ["apps/paynless-site/**", "*site*"],
    });

  return [
    {
      kind: "text-file",
      relativePath: "payload/paynless-manifest.json",
      content: manifestJson,
    },
    {
      kind: "text-file",
      relativePath: "payload/docs/agents/index.md",
      content: AGENT_INDEX.replaceAll("\n", "\r\n"),
    },
    {
      kind: "text-file",
      relativePath: "payload/.gitignore",
      content: GITIGNORE_BLOCK,
    },
    {
      kind: "text-file",
      relativePath: "payload/.claude/settings.json",
      content: CLAUDE_SETTINGS,
    },
    {
      kind: "text-file",
      relativePath: "payload/.vscode/settings.json",
      content: VSCODE_SEED,
    },
  ];
}

function buildDeps(options: {
  readonly consumerEntries?: readonly InMemoryFilesystemSeedEntry[];
  readonly payloadEntries?: readonly InMemoryFilesystemSeedEntry[];
  readonly dirtyPaths?: readonly string[];
}): ConsumerInstallEngineDeps {
  const consumerFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: options.consumerEntries ?? [],
  });
  if (!consumerFs.ok) {
    throw new Error(consumerFs.message);
  }
  const payloadFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/payload-root",
    maxFileBytes: 1_048_576,
    evaluationContext: "paynless-staging",
    entries: options.payloadEntries ?? createPayloadEntries(),
  });
  if (!payloadFs.ok) {
    throw new Error(payloadFs.message);
  }
  const gitSub = createInMemoryGitMetadataPortSubstitute({
    targetRoot: "/workspace/consumer",
    timeoutMs: 5_000,
    maxOutputBytes: 65_536,
    evaluationContext: "consumer-repo",
    dirtyPaths: options.dirtyPaths ?? [],
  });
  if (!gitSub.ok) {
    throw new Error(gitSub.message);
  }
  const tarSub = createInMemoryTarballArchivePortSubstitute({
    targetRoot: "/workspace/payload-root",
    maxArchiveBytes: 1_048_576,
    maxEntryBytes: 262_144,
    maxEntryCount: 128,
    maxTotalUncompressedBytes: 1_048_576,
    evaluationContext: "paynless-staging",
  });
  if (!tarSub.ok) {
    throw new Error(tarSub.message);
  }
  return {
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFs.port,
    payloadFilesystemPort: payloadFs.port,
    gitMetadataPort: gitSub.port,
    tarballArchivePort: tarSub.port,
  };
}

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02, REQ-M4-CIU-04, REQ-M4-CIU-05 | Contract: dirty worktree refuses install with exitCode 1 unless allowDirty is true. */
test("runConsumerInstall refuses dirty worktree (exitCode 1) and allows with allowDirty: true", async () => {
  const deps = buildDeps({ dirtyPaths: ["src/main.ts"] });
  const refused = await runConsumerInstall(
    deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload" } },
  );
  assert(isConsumerLifecyclePreconditionFailedOutcome(refused));
  assert.strictEqual(refused.exitCode, 1);
  assert.deepStrictEqual(refused.report.offendingPaths, ["src/main.ts"]);

  const lockExists = await deps.filesystemPort.exists({
    relativePath: ".paynless.lock.json",
  });
  assert(lockExists.ok && lockExists.exists === false);

  const allowed = await runConsumerInstall(
    deps,
    {},
    {
      payloadSource: { kind: "directory", relativeDirPath: "payload" },
      allowDirty: true,
    },
  );
  assert(isConsumerInstallSuccessOutcome(allowed));
  assert.strictEqual(allowed.exitCode, 0);
}); // runConsumerInstall refuses dirty worktree (exitCode 1) and allows with allowDirty: true

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02 | Contract: existing .paynless.lock.json refuses install with exitCode 2 and zero mutations. */
test("runConsumerInstall refuses already-installed repository (exitCode 2)", async () => {
  const deps = buildDeps({
    consumerEntries: [
      {
        kind: "text-file",
        relativePath: ".paynless.lock.json",
        content: '{"schema_version":1,"class_a":{},"class_b":{}}',
      },
    ],
  });
  const outcome = await runConsumerInstall(
    deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload" } },
  );
  assert(isConsumerLifecycleAlreadyInstalledOutcome(outcome));
  assert.strictEqual(outcome.exitCode, 2);
  assert.deepStrictEqual(outcome.report.offendingPaths, [
    ".paynless.lock.json",
  ]);
}); // runConsumerInstall refuses already-installed repository (exitCode 2)

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02 | Contract: corrupt manifest or Class D / *site* entry fails closed with exitCode 3 and zero mutations. */
test("runConsumerInstall refuses invalid schema_version or Class D / *site* manifest entries (exitCode 3)", async () => {
  const badSchemaDeps = buildDeps({
    payloadEntries: createPayloadEntries(
      "1.0.0",
      JSON.stringify({
        schema_version: 2,
        version: "1.0.0",
        class_a: {},
        class_b: {},
        class_c_protected_globs: [],
        class_d_forbidden_globs: [],
      }),
    ),
  });
  const badSchemaOutcome = await runConsumerInstall(
    badSchemaDeps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload" } },
  );
  assert(isConsumerLifecycleSchemaRefusalOutcome(badSchemaOutcome));
  assert.strictEqual(badSchemaOutcome.exitCode, 3);

  const siteDeps = buildDeps({
    payloadEntries: createPayloadEntries(
      "1.0.0",
      JSON.stringify({
        schema_version: 1,
        version: "1.0.0",
        class_a: {
          "apps/paynless-site/index.html": sha("<html></html>"),
        },
        class_b: {},
        class_c_protected_globs: [],
        class_d_forbidden_globs: ["apps/paynless-site/**"],
      }),
    ),
  });
  const siteOutcome = await runConsumerInstall(
    siteDeps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload" } },
  );
  assert(isConsumerLifecycleSchemaRefusalOutcome(siteOutcome));
  assert.strictEqual(siteOutcome.exitCode, 3);
}); // runConsumerInstall refuses invalid schema_version or Class D / *site* manifest entries (exitCode 3)

/** Covers: REQ-M4-CIU-02, REQ-M4-CIU-04, REQ-M4-CIU-05 | Contract: install writes LF Class A (chmodReadonly: false), splices .gitignore preserving outside lines, writes .claude/settings.json leaving .claude/settings.local.json untouched, preserves existing seed-once files, and creates .paynless.json only if absent. */
test("runConsumerInstall enforces Class A/B/C rules and preserves existing custom files", async () => {
  const existingGitignore = "# local\nnode_modules/\n.env\n";
  const existingLocalClaude = '{"localOnly":true}\n';
  const existingVscodeSeed = '{"editor.tabSize":4}\n';

  const deps = buildDeps({
    consumerEntries: [
      {
        kind: "text-file",
        relativePath: ".gitignore",
        content: existingGitignore,
      },
      {
        kind: "text-file",
        relativePath: ".claude/settings.local.json",
        content: existingLocalClaude,
      },
      {
        kind: "text-file",
        relativePath: ".vscode/settings.json",
        content: existingVscodeSeed,
      },
      {
        kind: "text-file",
        relativePath: "src/app.ts",
        content: "export {};\n",
      },
    ],
  });

  const outcome = await runConsumerInstall(
    deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload" } },
  );
  assert(isConsumerInstallSuccessOutcome(outcome));
  assert.strictEqual(outcome.exitCode, 0);
  assert.deepStrictEqual(outcome.report.writtenClassAFiles, [
    "docs/agents/index.md",
  ]);
  assert.deepStrictEqual(outcome.report.updatedLayeredBaselineFiles, [
    ".claude/settings.json",
  ]);
  assert.deepStrictEqual(outcome.report.preservedSeedFiles, [
    ".vscode/settings.json",
  ]);
  assert.strictEqual(outcome.report.gitignoreUpdated, true);
  assert.strictEqual(outcome.report.paynlessConfigCreated, true);
  assert.strictEqual(outcome.report.lockfileWritten, true);

  const indexStat = await deps.filesystemPort.stat({
    relativePath: "docs/agents/index.md",
  });
  assert(indexStat.ok && indexStat.readonly === false);

  const gitignoreRead = await deps.filesystemPort.readText({
    relativePath: ".gitignore",
  });
  assert(gitignoreRead.ok);
  assert(gitignoreRead.content.includes("node_modules/"));
  assert(gitignoreRead.content.includes("# >>> paynless managed"));
  assert(gitignoreRead.content.includes("# <<< paynless managed"));

  const localClaudeRead = await deps.filesystemPort.readText({
    relativePath: ".claude/settings.local.json",
  });
  assert(localClaudeRead.ok && localClaudeRead.content === existingLocalClaude);

  const vscodeRead = await deps.filesystemPort.readText({
    relativePath: ".vscode/settings.json",
  });
  assert(vscodeRead.ok && vscodeRead.content === existingVscodeSeed);

  const malformed = await runConsumerInstall(deps, { bad: 1 }, {});
  assert(isConsumerLifecycleRefusalError(malformed));
  assert.strictEqual(malformed.disposition, "valueRefusal");
}); // runConsumerInstall enforces Class A/B/C rules and preserves existing custom files

/** Covers: REQ-M4-CIU-02, REQ-M5-DPS-01 | Contract: install resolves staged payload/class-a and payload/class-b layouts matching dist/package. */
test("runConsumerInstall resolves staged payload/class-a and payload/class-b layout", async () => {
  const manifestJson = JSON.stringify({
    schema_version: 1,
    version: "0.1.0",
    class_a: {
      "docs/agents/index.md": sha(AGENT_INDEX),
    },
    class_b: {
      ".gitignore": sha(GITIGNORE_BLOCK),
      ".claude/settings.json": sha(CLAUDE_SETTINGS),
      ".vscode/settings.json": sha(VSCODE_SEED),
    },
    class_c_protected_globs: ["src/**", ".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**", "*site*"],
  });
  const deps = buildDeps({
    payloadEntries: [
      {
        kind: "text-file",
        relativePath: "dist/package/paynless-manifest.json",
        content: manifestJson,
      },
      {
        kind: "text-file",
        relativePath: "dist/package/payload/class-a/docs/agents/index.md",
        content: AGENT_INDEX,
      },
      {
        kind: "text-file",
        relativePath: "dist/package/payload/class-b/.gitignore",
        content: GITIGNORE_BLOCK,
      },
      {
        kind: "text-file",
        relativePath: "dist/package/payload/class-b/.claude/settings.json",
        content: CLAUDE_SETTINGS,
      },
      {
        kind: "text-file",
        relativePath: "dist/package/payload/class-b/.vscode/settings.json",
        content: VSCODE_SEED,
      },
    ],
  });

  const outcome = await runConsumerInstall(
    deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "dist/package" } },
  );
  assert(isConsumerInstallSuccessOutcome(outcome));
  assert.strictEqual(outcome.exitCode, 0);
  assert.deepStrictEqual(outcome.report.writtenClassAFiles, [
    "docs/agents/index.md",
  ]);
  const indexRead = await deps.filesystemPort.readText({
    relativePath: "docs/agents/index.md",
  });
  assert(indexRead.ok && indexRead.content === AGENT_INDEX);
}); // runConsumerInstall resolves staged payload/class-a and payload/class-b layout
