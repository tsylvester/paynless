import assert from "node:assert/strict";
import { test } from "node:test";
import { createConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { InMemoryFilesystemSeedEntry } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import {
  isConsumerLifecycleDriftOutcome,
  isConsumerLifecyclePreconditionFailedOutcome,
  isConsumerLifecycleRefusalError,
  isConsumerLifecycleSchemaRefusalOutcome,
  isConsumerUpdateSuccessOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import type { ConsumerUpdateEngineDeps } from "./consumerUpdateEngine.interface.ts";
import { runConsumerUpdate } from "./consumerUpdateEngine.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

const V1_INDEX = "# Agent Index v1\n";
const V1_RETIRED = "# Retired Guide\n";
const V2_INDEX = "# Agent Index v2\n";
const V1_GITIGNORE_BLOCK = ".agent/worktrees/";
const V2_GITIGNORE_BLOCK = ".agent/worktrees/\n.agent/nextest-measure/";
const V1_CLAUDE = '{"version":"1"}\n';
const V2_CLAUDE = '{"version":"2"}\n';
const V2_VSCODE = '{"editor.formatOnSave":true,"v":2}\n';

function createInstalledConsumerEntries(
  overrides?: Readonly<Record<string, string | null>>,
): readonly InMemoryFilesystemSeedEntry[] {
  const lockJson = JSON.stringify({
    schema_version: 1,
    class_a: {
      "docs/agents/index.md": sha(V1_INDEX),
      "docs/agents/retired/old.md": sha(V1_RETIRED),
    },
    class_b: {
      ".gitignore": sha(V1_GITIGNORE_BLOCK),
      ".claude/settings.json": sha(V1_CLAUDE),
    },
  });
  const configJson = JSON.stringify({
    schema_version: 1,
    version: "1.0.0",
    toolchains: {
      typescript: { test: ["node", "--test"] },
    },
    chmodReadonly: false,
    customOwnerTeam: "platform",
  });
  const gitignore = [
    "# custom top",
    "node_modules/",
    "# >>> paynless managed",
    V1_GITIGNORE_BLOCK,
    "# <<< paynless managed",
    ".env.local",
    "",
  ].join("\n");

  const map = new Map<string, string>([
    [".paynless.lock.json", lockJson],
    [".paynless.json", configJson],
    ["docs/agents/index.md", V1_INDEX],
    ["docs/agents/retired/old.md", V1_RETIRED],
    [".gitignore", gitignore],
    [".claude/settings.json", V1_CLAUDE],
    [".claude/settings.local.json", '{"localSecret":true}\n'],
    [".vscode/settings.json", '{"editor.tabSize":2}\n'],
    ["src/consumer.ts", "export const consumer = true;\n"],
  ]);
  for (const [k, v] of Object.entries(overrides ?? {})) {
    if (v === null) {
      map.delete(k);
    } else {
      map.set(k, v);
    }
  }
  return [...map.entries()].map(([relativePath, content]) => ({
    kind: "text-file" as const,
    relativePath,
    content,
  }));
}

function createV2PayloadEntries(): readonly InMemoryFilesystemSeedEntry[] {
  const manifestJson = JSON.stringify({
    schema_version: 1,
    version: "2.0.0",
    class_a: {
      "docs/agents/index.md": sha(V2_INDEX),
    },
    class_b: {
      ".gitignore": sha(V2_GITIGNORE_BLOCK),
      ".claude/settings.json": sha(V2_CLAUDE),
      ".vscode/settings.json": sha(V2_VSCODE),
    },
    class_c_protected_globs: ["src/**", ".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**", "*site*"],
  });
  return [
    {
      kind: "text-file",
      relativePath: "payload-v2/paynless-manifest.json",
      content: manifestJson,
    },
    {
      kind: "text-file",
      relativePath: "payload-v2/docs/agents/index.md",
      content: V2_INDEX,
    },
    {
      kind: "text-file",
      relativePath: "payload-v2/.gitignore",
      content: V2_GITIGNORE_BLOCK,
    },
    {
      kind: "text-file",
      relativePath: "payload-v2/.claude/settings.json",
      content: V2_CLAUDE,
    },
    {
      kind: "text-file",
      relativePath: "payload-v2/.vscode/settings.json",
      content: V2_VSCODE,
    },
  ];
}

function buildSpyUpdateDeps(options: {
  readonly consumerEntries?: readonly InMemoryFilesystemSeedEntry[];
  readonly payloadEntries?: readonly InMemoryFilesystemSeedEntry[];
  readonly dirtyPaths?: readonly string[];
}): {
  readonly deps: ConsumerUpdateEngineDeps;
  readonly mutations: string[];
} {
  const consumerFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: options.consumerEntries ?? createInstalledConsumerEntries(),
  });
  if (!consumerFs.ok) {
    throw new Error(consumerFs.message);
  }
  const mutations: string[] = [];
  const baseFs = consumerFs.port;
  const spyFs: FilesystemPort = {
    targetRoot: baseFs.targetRoot,
    maxFileBytes: baseFs.maxFileBytes,
    readText: (i) => baseFs.readText(i),
    readBinary: (i) => baseFs.readBinary(i),
    exists: (i) => baseFs.exists(i),
    stat: (i) => baseFs.stat(i),
    listDirectoryRecursive: (i) => baseFs.listDirectoryRecursive(i),
    writeTextAtomic: (i) => {
      mutations.push(`write:${i.relativePath}`);
      return baseFs.writeTextAtomic(i);
    },
    deleteFile: (i) => {
      mutations.push(`delete:${i.relativePath}`);
      return baseFs.deleteFile(i);
    },
    pruneEmptyDirectories: (i) => {
      mutations.push(`prune:${i.relativePath}`);
      return baseFs.pruneEmptyDirectories(i);
    },
  };
  const payloadFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/payload-root",
    maxFileBytes: 1_048_576,
    evaluationContext: "paynless-staging",
    entries: options.payloadEntries ?? createV2PayloadEntries(),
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
  const verifyPort = createConsumerVerifyCapabilityPort({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: spyFs,
  });
  return {
    deps: {
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      filesystemPort: spyFs,
      payloadFilesystemPort: payloadFs.port,
      gitMetadataPort: gitSub.port,
      tarballArchivePort: tarSub.port,
      consumerVerifyCapabilityPort: verifyPort,
    },
    mutations,
  };
}

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-03 | Contract: pre-update drift fails closed with exitCode 4 naming every drifted path and zero mutations unless forceReset is true. */
test("runConsumerUpdate refuses drift with zero mutations (exitCode 4) and resets when forceReset: true", async () => {
  const { deps, mutations } = buildSpyUpdateDeps({
    consumerEntries: createInstalledConsumerEntries({
      "docs/agents/index.md": "# Tampered locally\n",
      "docs/agents/stray.md": "# Unlisted file\n",
    }),
  });

  const drifted = await runConsumerUpdate(
    deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload-v2" } },
  );
  assert(isConsumerLifecycleDriftOutcome(drifted));
  assert.strictEqual(drifted.exitCode, 4);
  assert.deepStrictEqual(drifted.report.offendingPaths, [
    "docs/agents/index.md",
    "docs/agents/stray.md",
  ]);
  assert.strictEqual(mutations.length, 0);

  const forced = await runConsumerUpdate(
    deps,
    {},
    {
      payloadSource: { kind: "directory", relativeDirPath: "payload-v2" },
      forceReset: true,
    },
  );
  assert(isConsumerUpdateSuccessOutcome(forced));
  assert.strictEqual(forced.exitCode, 0);
  assert(forced.report.deletedClassAFiles.includes("docs/agents/stray.md"));
  assert(
    forced.report.deletedClassAFiles.includes("docs/agents/retired/old.md"),
  );
}); // runConsumerUpdate refuses drift with zero mutations (exitCode 4) and resets when forceReset: true

/** Covers: REQ-M4-CIU-03, REQ-M4-CIU-04, REQ-M4-CIU-05 | Contract: update deletes retired Class A, prunes empty dirs, preserves .gitignore outside lines, .claude/settings.local.json, seed-once (emitting .paynless-new when emitSeedDiffs: true), and .paynless.json toolchains + local keys. */
test("runConsumerUpdate retires old Class A, prunes dirs, emits seed diffs, and preserves Class C config keys", async () => {
  const { deps } = buildSpyUpdateDeps({});

  const outcome = await runConsumerUpdate(
    deps,
    {},
    {
      payloadSource: { kind: "directory", relativeDirPath: "payload-v2" },
      emitSeedDiffs: true,
    },
  );
  assert(isConsumerUpdateSuccessOutcome(outcome));
  assert.strictEqual(outcome.exitCode, 0);
  assert.deepStrictEqual(outcome.report.deletedClassAFiles, [
    "docs/agents/retired/old.md",
  ]);
  assert(outcome.report.prunedDirectories.includes("docs/agents/retired"));
  assert.deepStrictEqual(outcome.report.preservedSeedFiles, [
    ".vscode/settings.json",
  ]);
  assert.deepStrictEqual(outcome.report.emittedSeedDiffFiles, [
    ".vscode/settings.json.paynless-new",
  ]);
  assert.strictEqual(outcome.report.seedAdvisories.length, 1);

  const configRead = await deps.filesystemPort.readText({
    relativePath: ".paynless.json",
  });
  assert(configRead.ok);
  const parsedConfig = JSON.parse(configRead.content) as Record<
    string,
    unknown
  >;
  assert.strictEqual(parsedConfig["version"], "2.0.0");
  assert.deepStrictEqual(parsedConfig["toolchains"], {
    typescript: { test: ["node", "--test"] },
  });
  assert.strictEqual(parsedConfig["customOwnerTeam"], "platform");

  const localClaude = await deps.filesystemPort.readText({
    relativePath: ".claude/settings.local.json",
  });
  assert(localClaude.ok && localClaude.content === '{"localSecret":true}\n');

  const consumerSrc = await deps.filesystemPort.readText({
    relativePath: "src/consumer.ts",
  });
  assert(consumerSrc.ok);

  const gitignoreRead = await deps.filesystemPort.readText({
    relativePath: ".gitignore",
  });
  assert(gitignoreRead.ok);
  assert(gitignoreRead.content.includes("node_modules/"));
  assert(gitignoreRead.content.includes(".env.local"));
  assert(gitignoreRead.content.includes(".agent/nextest-measure/"));
}); // runConsumerUpdate retires old Class A, prunes dirs, emits seed diffs, and preserves Class C config keys

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-03 | Contract: dirty worktree returns exitCode 1, corrupt consumer lockfile returns schema-refusal exitCode 3, and invalid input returns valueRefusal. */
test("runConsumerUpdate refuses dirty worktree (exitCode 1), schema-refusal (exitCode 3), and invalid inputs", async () => {
  const dirty = buildSpyUpdateDeps({ dirtyPaths: ["README.md"] });
  const dirtyOutcome = await runConsumerUpdate(
    dirty.deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload-v2" } },
  );
  assert(isConsumerLifecyclePreconditionFailedOutcome(dirtyOutcome));
  assert.strictEqual(dirtyOutcome.exitCode, 1);
  assert.strictEqual(dirty.mutations.length, 0);

  const corrupt = buildSpyUpdateDeps({
    consumerEntries: createInstalledConsumerEntries({
      ".paynless.lock.json": '{"schema_version":99,"class_a":{},"class_b":{}}',
    }),
  });
  const corruptOutcome = await runConsumerUpdate(
    corrupt.deps,
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "payload-v2" } },
  );
  assert(isConsumerLifecycleSchemaRefusalOutcome(corruptOutcome));
  assert.strictEqual(corruptOutcome.exitCode, 3);
  assert.strictEqual(corrupt.mutations.length, 0);

  const invalidOutcome = await runConsumerUpdate(dirty.deps, {}, null);
  assert(isConsumerLifecycleRefusalError(invalidOutcome));
  assert.strictEqual(invalidOutcome.disposition, "valueRefusal");
}); // runConsumerUpdate refuses dirty worktree (exitCode 1), schema-refusal (exitCode 3), and invalid inputs
