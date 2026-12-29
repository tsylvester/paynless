import assert from "node:assert/strict";
import { test } from "node:test";
import { createConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port";
import { isConsumerVerifyConformantOutcome } from "@paynless/consumer-verify-capability/consumer-verify-types/guard";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import {
  isConsumerInstallSuccessOutcome,
  isConsumerLifecycleRefusalError,
  isConsumerUpdateSuccessOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import {
  isConsumerInstallUpdateCapabilityPort,
  isInstallConsumerReturn,
  isUpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.guard.ts";
import { createConsumerInstallUpdateCapabilityPort } from "./consumerInstallUpdateCapabilityPort.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

const V1_INDEX = "# Agent Index v1\n";
const V1_LOOP = "# Work Loop v1\n";
const V2_INDEX = "# Agent Index v2\n";
const V1_GITIGNORE = ".agent/worktrees/";
const V2_GITIGNORE = ".agent/worktrees/\n.agent/nextest-measure/";
const V1_CLAUDE = '{"baseline":"v1"}\n';
const V2_CLAUDE = '{"baseline":"v2"}\n';
const V1_VSCODE = '{"editor.formatOnSave":true}\n';
const V2_VSCODE = '{"editor.formatOnSave":true,"files.eol":"\\n"}\n';

function buildManifest(
  version: string,
  classA: Readonly<Record<string, string>>,
  classB: Readonly<Record<string, string>>,
): string {
  const classADigests: Record<string, string> = {};
  for (const [k, v] of Object.entries(classA)) {
    classADigests[k] = sha(v);
  }
  const classBDigests: Record<string, string> = {};
  for (const [k, v] of Object.entries(classB)) {
    classBDigests[k] = sha(v);
  }
  return JSON.stringify({
    schema_version: 1,
    version,
    class_a: classADigests,
    class_b: classBDigests,
    class_c_protected_globs: ["src/**", ".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**", "*site*"],
  });
}

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02, REQ-M4-CIU-03, REQ-M4-CIU-04, REQ-M4-CIU-05, REQ-M4-CIU-06 | Contract: full round-trip install -> verify (exit 0) -> update -> verify (exit 0) preserves Class C and outside .gitignore lines. */
test("ConsumerInstallUpdateCapabilityPort round-trip install -> verify (0) -> update -> verify (0)", async () => {
  const consumerFsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: [
      {
        kind: "text-file",
        relativePath: ".gitignore",
        content: "# Consumer custom ignores\ndist/\n",
      },
      {
        kind: "text-file",
        relativePath: ".claude/settings.local.json",
        content: '{"consumerLocal":true}\n',
      },
      {
        kind: "text-file",
        relativePath: "src/index.ts",
        content: "export const ok = true;\n",
      },
    ],
  });
  assert(consumerFsSub.ok);

  const payloadFsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/payloads",
    maxFileBytes: 1_048_576,
    evaluationContext: "paynless-staging",
    entries: [
      {
        kind: "text-file",
        relativePath: "v1/paynless-manifest.json",
        content: buildManifest(
          "1.0.0",
          {
            "docs/agents/index.md": V1_INDEX,
            "docs/agents/process/loop.md": V1_LOOP,
          },
          {
            ".gitignore": V1_GITIGNORE,
            ".claude/settings.json": V1_CLAUDE,
            ".vscode/settings.json": V1_VSCODE,
          },
        ),
      },
      {
        kind: "text-file",
        relativePath: "v1/docs/agents/index.md",
        content: V1_INDEX,
      },
      {
        kind: "text-file",
        relativePath: "v1/docs/agents/process/loop.md",
        content: V1_LOOP,
      },
      {
        kind: "text-file",
        relativePath: "v1/.gitignore",
        content: V1_GITIGNORE,
      },
      {
        kind: "text-file",
        relativePath: "v1/.claude/settings.json",
        content: V1_CLAUDE,
      },
      {
        kind: "text-file",
        relativePath: "v1/.vscode/settings.json",
        content: V1_VSCODE,
      },
      {
        kind: "text-file",
        relativePath: "v2/paynless-manifest.json",
        content: buildManifest(
          "2.0.0",
          {
            "docs/agents/index.md": V2_INDEX,
          },
          {
            ".gitignore": V2_GITIGNORE,
            ".claude/settings.json": V2_CLAUDE,
            ".vscode/settings.json": V2_VSCODE,
          },
        ),
      },
      {
        kind: "text-file",
        relativePath: "v2/docs/agents/index.md",
        content: V2_INDEX,
      },
      {
        kind: "text-file",
        relativePath: "v2/.gitignore",
        content: V2_GITIGNORE,
      },
      {
        kind: "text-file",
        relativePath: "v2/.claude/settings.json",
        content: V2_CLAUDE,
      },
      {
        kind: "text-file",
        relativePath: "v2/.vscode/settings.json",
        content: V2_VSCODE,
      },
    ],
  });
  assert(payloadFsSub.ok);

  const gitSub = createInMemoryGitMetadataPortSubstitute({
    targetRoot: "/workspace/consumer",
    timeoutMs: 5_000,
    maxOutputBytes: 65_536,
    evaluationContext: "consumer-repo",
    dirtyPaths: [],
  });
  assert(gitSub.ok);

  const tarSub = createInMemoryTarballArchivePortSubstitute({
    targetRoot: "/workspace/payloads",
    maxArchiveBytes: 1_048_576,
    maxEntryBytes: 262_144,
    maxEntryCount: 128,
    maxTotalUncompressedBytes: 1_048_576,
    evaluationContext: "paynless-staging",
  });
  assert(tarSub.ok);

  const verifyPort = createConsumerVerifyCapabilityPort({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFsSub.port,
  });

  const port = createConsumerInstallUpdateCapabilityPort({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFsSub.port,
    payloadFilesystemPort: payloadFsSub.port,
    gitMetadataPort: gitSub.port,
    tarballArchivePort: tarSub.port,
    consumerVerifyCapabilityPort: verifyPort,
  });
  assert(isConsumerInstallUpdateCapabilityPort(port));

  // 1. Install v1
  const installOutcome = await port.installConsumer(
    {},
    { payloadSource: { kind: "directory", relativeDirPath: "v1" } },
  );
  assert(isInstallConsumerReturn(installOutcome));
  assert(isConsumerInstallSuccessOutcome(installOutcome));
  assert.strictEqual(installOutcome.exitCode, 0);

  // 2. Verify v1 -> conformant (exit 0)
  const verifyV1 = await verifyPort.verifyConsumer({}, {});
  assert(isConsumerVerifyConformantOutcome(verifyV1));
  assert.strictEqual(verifyV1.exitCode, 0);

  // Consumer edits .paynless.json to add toolchains and custom keys, and edits seed-once .vscode/settings.json
  const cfgV1 = await consumerFsSub.port.readText({
    relativePath: ".paynless.json",
  });
  assert(cfgV1.ok);
  const cfgObj = JSON.parse(cfgV1.content) as Record<string, unknown>;
  cfgObj["toolchains"] = { rust: { test: ["cargo", "nextest", "run"] } };
  cfgObj["orgPolicy"] = "strict";
  await consumerFsSub.port.writeTextAtomic({
    relativePath: ".paynless.json",
    content: `${JSON.stringify(cfgObj, null, 2)}\n`,
  });
  await consumerFsSub.port.writeTextAtomic({
    relativePath: ".vscode/settings.json",
    content: '{"editor.formatOnSave":false}\n',
  });

  // 3. Update to v2
  const updateOutcome = await port.updateConsumer(
    {},
    {
      payloadSource: { kind: "directory", relativeDirPath: "v2" },
      emitSeedDiffs: true,
    },
  );
  assert(isUpdateConsumerReturn(updateOutcome));
  assert(isConsumerUpdateSuccessOutcome(updateOutcome));
  assert.strictEqual(updateOutcome.exitCode, 0);
  assert.deepStrictEqual(updateOutcome.report.deletedClassAFiles, [
    "docs/agents/process/loop.md",
  ]);
  assert(
    updateOutcome.report.prunedDirectories.includes("docs/agents/process"),
  );

  // 4. Verify v2 -> conformant (exit 0)
  const verifyV2 = await verifyPort.verifyConsumer({}, {});
  assert(isConsumerVerifyConformantOutcome(verifyV2));
  assert.strictEqual(verifyV2.exitCode, 0);

  // Verify Class C preservation
  const cfgV2 = await consumerFsSub.port.readText({
    relativePath: ".paynless.json",
  });
  assert(cfgV2.ok);
  const parsedCfgV2 = JSON.parse(cfgV2.content) as Record<string, unknown>;
  assert.strictEqual(parsedCfgV2["version"], "2.0.0");
  assert.deepStrictEqual(parsedCfgV2["toolchains"], {
    rust: { test: ["cargo", "nextest", "run"] },
  });
  assert.strictEqual(parsedCfgV2["orgPolicy"], "strict");

  const srcStillThere = await consumerFsSub.port.exists({
    relativePath: "src/index.ts",
  });
  assert(srcStillThere.ok && srcStillThere.exists === true);
}); // ConsumerInstallUpdateCapabilityPort round-trip install -> verify (0) -> update -> verify (0)

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02, REQ-M4-CIU-06 | Contract: offline tarball payload unpacks via TarballArchivePort before manifest validation, and archive errors fail closed. */
test("ConsumerInstallUpdateCapabilityPort loads offline tarball payloads via TarballArchivePort", async () => {
  const consumerFsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: [],
  });
  assert(consumerFsSub.ok);

  const stagingFsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/payloads",
    maxFileBytes: 1_048_576,
    evaluationContext: "paynless-staging",
    entries: [],
  });
  assert(stagingFsSub.ok);

  const gitSub = createInMemoryGitMetadataPortSubstitute({
    targetRoot: "/workspace/consumer",
    timeoutMs: 5_000,
    maxOutputBytes: 65_536,
    evaluationContext: "consumer-repo",
    dirtyPaths: [],
  });
  assert(gitSub.ok);

  const manifestText = buildManifest(
    "1.2.3",
    { "docs/agents/index.md": V1_INDEX },
    { ".gitignore": V1_GITIGNORE },
  );

  const encoder = new TextEncoder();
  const unpackedCalls: string[] = [];
  const tarBridge: TarballArchivePort = {
    targetRoot: "/workspace/payloads",
    maxArchiveBytes: 1_048_576,
    maxEntryBytes: 262_144,
    maxEntryCount: 64,
    maxTotalUncompressedBytes: 1_048_576,
    packDirectoryToTarball: async () => ({
      ok: false,
      disposition: "io-failure",
      message: "unused",
      source: new Error("unused"),
    }),
    listTarballEntries: async () => ({
      ok: false,
      disposition: "io-failure",
      message: "unused",
      source: new Error("unused"),
    }),
    unpackTarballToDirectory: async (input) => {
      unpackedCalls.push(`${input.archivePath}->${input.destinationDirPath}`);
      if (input.archivePath === "missing.tgz") {
        return {
          ok: false,
          disposition: "archive-not-found",
          message: "Archive missing.tgz not found.",
          source: new Error("ENOENT"),
        };
      }
      await stagingFsSub.port.writeTextAtomic({
        relativePath: `${input.destinationDirPath}/paynless-manifest.json`,
        content: manifestText,
      });
      await stagingFsSub.port.writeTextAtomic({
        relativePath: `${input.destinationDirPath}/docs/agents/index.md`,
        content: V1_INDEX,
      });
      await stagingFsSub.port.writeTextAtomic({
        relativePath: `${input.destinationDirPath}/.gitignore`,
        content: V1_GITIGNORE,
      });
      return {
        ok: true,
        destinationDirPath: input.destinationDirPath,
        entryCount: 3,
        totalUncompressedBytes:
          encoder.encode(manifestText).byteLength +
          encoder.encode(V1_INDEX).byteLength +
          encoder.encode(V1_GITIGNORE).byteLength,
        entries: [],
      };
    },
  };

  const verifyPort = createConsumerVerifyCapabilityPort({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFsSub.port,
  });

  const port = createConsumerInstallUpdateCapabilityPort({
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: consumerFsSub.port,
    payloadFilesystemPort: stagingFsSub.port,
    gitMetadataPort: gitSub.port,
    tarballArchivePort: tarBridge,
    consumerVerifyCapabilityPort: verifyPort,
  });

  const missingArchive = await port.installConsumer(
    {},
    {
      payloadSource: {
        kind: "tarball",
        archivePath: "missing.tgz",
        stagingDirPath: "stage",
      },
    },
  );
  assert(isConsumerLifecycleRefusalError(missingArchive));
  assert.strictEqual(missingArchive.detail, "payload-archive-port-failure");

  const installed = await port.installConsumer(
    {},
    {
      payloadSource: {
        kind: "tarball",
        archivePath: "releases/paynless-1.2.3.tgz",
        stagingDirPath: "stage",
      },
    },
  );
  assert(isConsumerInstallSuccessOutcome(installed));
  assert.strictEqual(installed.exitCode, 0);
  assert.strictEqual(installed.report.version, "1.2.3");
  assert(unpackedCalls.includes("releases/paynless-1.2.3.tgz->stage"));
}); // ConsumerInstallUpdateCapabilityPort loads offline tarball payloads via TarballArchivePort
