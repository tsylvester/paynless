import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  isConsumerVerifyConformantOutcome,
  isConsumerVerifyDriftOutcome,
  isConsumerVerifyRefusalError,
  isConsumerVerifySchemaRefusalOutcome,
} from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import {
  isConsumerVerifyCapabilityPort,
  isVerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.guard.ts";
import type { ConsumerVerifyCapabilityPortDeps } from "./consumerVerifyCapabilityPort.interface.ts";
import { createConsumerVerifyCapabilityPort } from "./consumerVerifyCapabilityPort.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

const DEFAULT_AGENT_INDEX = "# Agent Index\nSee [loop](./process/loop.md).\n";
const DEFAULT_AGENT_LOOP = "# Loop\nFollow the work loop.\n";
const DEFAULT_GITIGNORE_INNER = ".agent/worktrees/\n.agent/nextest-measure/";
const DEFAULT_GITIGNORE = [
  "# Consumer local ignore",
  "node_modules/",
  "# >>> paynless managed",
  DEFAULT_GITIGNORE_INNER,
  "# <<< paynless managed",
  ".env.local",
  "",
].join("\n");

function buildConformantEntries(
  overrides?: Readonly<Record<string, string | null>>,
  readonlyFlags?: Readonly<Record<string, boolean>>,
): readonly InMemoryFilesystemSeedEntry[] {
  const lockJson = JSON.stringify({
    schema_version: 1,
    class_a: {
      "docs/agents/index.md": sha(DEFAULT_AGENT_INDEX),
      "docs/agents/process/loop.md": sha(DEFAULT_AGENT_LOOP),
    },
    class_b: {
      ".gitignore": sha(DEFAULT_GITIGNORE_INNER),
    },
  });
  const configJson = JSON.stringify({
    schema_version: 1,
    version: "0.1.0",
    toolchains: {
      typescript: {
        test: ["node", "--test"],
      },
    },
  });
  const map = new Map<string, string>([
    [".paynless.lock.json", lockJson],
    [".paynless.json", configJson],
    ["docs/agents/index.md", DEFAULT_AGENT_INDEX],
    ["docs/agents/process/loop.md", DEFAULT_AGENT_LOOP],
    [".gitignore", DEFAULT_GITIGNORE],
  ]);
  for (const [relativePath, content] of Object.entries(overrides ?? {})) {
    if (content === null) {
      map.delete(relativePath);
    } else {
      map.set(relativePath, content);
    }
  }
  return [...map.entries()].map(([relativePath, content]) => ({
    kind: "text-file" as const,
    relativePath,
    content,
    readonly: readonlyFlags?.[relativePath] ?? false,
  }));
}

function buildSpyDeps(
  entries: readonly InMemoryFilesystemSeedEntry[],
  outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[],
): {
  readonly deps: ConsumerVerifyCapabilityPortDeps;
  readonly mutationCalls: string[];
  readonly readCalls: string[];
} {
  const substitute = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer-repo",
    maxFileBytes: 65_536,
    evaluationContext: "consumer-repo",
    entries,
    ...(outerEdgeRefusals !== undefined ? { outerEdgeRefusals } : {}),
  });
  if (!substitute.ok) {
    throw new Error(`Substitute creation failed: ${substitute.message}`);
  }
  const mutationCalls: string[] = [];
  const readCalls: string[] = [];
  const basePort = substitute.port;
  const spyFs: FilesystemPort = {
    targetRoot: basePort.targetRoot,
    maxFileBytes: basePort.maxFileBytes,
    readText: async (input) => {
      readCalls.push(`readText:${input.relativePath}`);
      return basePort.readText(input);
    },
    readBinary: async (input) => {
      readCalls.push(`readBinary:${input.relativePath}`);
      return basePort.readBinary(input);
    },
    exists: async (input) => {
      readCalls.push(`exists:${input.relativePath}`);
      return basePort.exists(input);
    },
    stat: async (input) => {
      readCalls.push(`stat:${input.relativePath}`);
      return basePort.stat(input);
    },
    listDirectoryRecursive: async (input) => {
      readCalls.push(`listDirectoryRecursive:${input.relativePath}`);
      return basePort.listDirectoryRecursive(input);
    },
    writeTextAtomic: async (input) => {
      mutationCalls.push(`writeTextAtomic:${input.relativePath}`);
      return basePort.writeTextAtomic(input);
    },
    deleteFile: async (input) => {
      mutationCalls.push(`deleteFile:${input.relativePath}`);
      return basePort.deleteFile(input);
    },
    pruneEmptyDirectories: async (input) => {
      mutationCalls.push(`pruneEmptyDirectories:${input.relativePath}`);
      return basePort.pruneEmptyDirectories(input);
    },
  };
  return {
    deps: {
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      filesystemPort: spyFs,
    },
    mutationCalls,
    readCalls,
  };
}

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03, REQ-M4-CVC-04, REQ-M4-CVC-05 | Contract: conformant consumer repo returns conformant (exitCode 0) with zero disk mutations and zero reliance on readonly bits. */
test("conformant consumer repo returns conformant (exitCode 0) with zero disk mutations", async () => {
  const { deps, mutationCalls } = buildSpyDeps(
    buildConformantEntries(
      {
        "docs/agents/index.md": DEFAULT_AGENT_INDEX.replaceAll("\n", "\r\n"),
      },
      {
        "docs/agents/index.md": false,
        "docs/agents/process/loop.md": false,
      },
    ),
  );
  const port = createConsumerVerifyCapabilityPort(deps);
  assert(isConsumerVerifyCapabilityPort(port));

  const outcome = await port.verifyConsumer({}, {});
  assert(isVerifyConsumerReturn(outcome));
  assert(isConsumerVerifyConformantOutcome(outcome));
  assert.strictEqual(outcome.status, "conformant");
  assert.strictEqual(outcome.exitCode, 0);
  assert.strictEqual(outcome.report.findings.length, 0);
  assert.strictEqual(mutationCalls.length, 0);
}); // conformant consumer repo returns conformant (exitCode 0) with zero disk mutations

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: missing, corrupt, or unknown schema_version on .paynless.lock.json or .paynless.json returns schema-refusal (exitCode 3). */
test("missing, corrupt, or unknown schema_version returns schema-refusal (exitCode 3)", async () => {
  const cases: readonly Readonly<Record<string, string | null>>[] = [
    { ".paynless.lock.json": null },
    { ".paynless.json": null },
    {
      ".paynless.lock.json": JSON.stringify({
        schema_version: 2,
        class_a: {},
        class_b: {},
      }),
    },
    {
      ".paynless.json": JSON.stringify({
        schema_version: "1",
        version: "0.1.0",
      }),
    },
    { ".paynless.lock.json": "{corrupt json" },
  ];

  for (const override of cases) {
    const { deps, mutationCalls } = buildSpyDeps(
      buildConformantEntries(override),
    );
    const port = createConsumerVerifyCapabilityPort(deps);
    const outcome = await port.verifyConsumer({}, {});
    assert(isConsumerVerifySchemaRefusalOutcome(outcome));
    assert.strictEqual(outcome.status, "schema-refusal");
    assert.strictEqual(outcome.exitCode, 3);
    assert(outcome.report.findings.length >= 1);
    assert.strictEqual(mutationCalls.length, 0);
  }
}); // missing, corrupt, or unknown schema_version returns schema-refusal (exitCode 3)

/** Covers: REQ-M4-CVC-02, REQ-M4-CVC-03, REQ-M4-CVC-05 | Contract: modified managed file (even when readonly: true), missing managed file, and extra unlisted Class A file return drift (exitCode 4) naming every offending path. */
test("modified, missing, and extra unlisted files return drift (exitCode 4) naming every offending path", async () => {
  const { deps, mutationCalls } = buildSpyDeps(
    buildConformantEntries(
      {
        "docs/agents/index.md": "# Tampered content\n",
        "docs/agents/process/loop.md": null,
        ".github/skills/unlisted.md": "# Stray skill\n",
      },
      {
        "docs/agents/index.md": true,
      },
    ),
  );
  const port = createConsumerVerifyCapabilityPort(deps);
  const outcome = await port.verifyConsumer({}, {});

  assert(isConsumerVerifyDriftOutcome(outcome));
  assert.strictEqual(outcome.status, "drift");
  assert.strictEqual(outcome.exitCode, 4);
  assert.deepStrictEqual(
    outcome.report.findings.map((f) => [f.kind, f.path]),
    [
      ["extra-unlisted-file", ".github/skills/unlisted.md"],
      ["modified-managed-file", "docs/agents/index.md"],
      ["missing-managed-file", "docs/agents/process/loop.md"],
    ],
  );
  assert.strictEqual(mutationCalls.length, 0);
}); // modified, missing, and extra unlisted files return drift (exitCode 4) naming every offending path

/** Covers: REQ-M4-CVC-04, REQ-M4-CVC-05 | Contract: missing, malformed, or drifted .gitignore managed block returns drift (exitCode 4), while custom lines outside markers are ignored. */
test("missing, malformed, or drifted .gitignore managed block returns drift (exitCode 4) while custom outside lines are ignored", async () => {
  const withCustomLines = buildSpyDeps(
    buildConformantEntries({
      ".gitignore": [
        "custom-top/",
        "# >>> paynless managed",
        DEFAULT_GITIGNORE_INNER,
        "# <<< paynless managed",
        "custom-bottom/",
        "",
      ].join("\n"),
    }),
  );
  const conformant = await createConsumerVerifyCapabilityPort(
    withCustomLines.deps,
  ).verifyConsumer({}, {});
  assert(isConsumerVerifyConformantOutcome(conformant));

  const driftScenarios: readonly (readonly [string | null, string])[] = [
    [null, "gitignore-missing"],
    ["node_modules/\n", "gitignore-malformed-block"],
    [
      "# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n# <<< paynless managed\n",
      "gitignore-malformed-block",
    ],
    [
      "custom/\n# >>> paynless managed\n.agent/drifted/\n# <<< paynless managed\n",
      "gitignore-block-drift",
    ],
  ];

  for (const [gitignoreContent, expectedKind] of driftScenarios) {
    const { deps, mutationCalls } = buildSpyDeps(
      buildConformantEntries({ ".gitignore": gitignoreContent }),
    );
    const outcome = await createConsumerVerifyCapabilityPort(
      deps,
    ).verifyConsumer({}, {});
    assert(isConsumerVerifyDriftOutcome(outcome));
    assert.strictEqual(outcome.status, "drift");
    assert.strictEqual(outcome.exitCode, 4);
    assert.deepStrictEqual(
      outcome.report.findings.map((f) => [f.kind, f.path]),
      [[expectedKind, ".gitignore"]],
    );
    assert.strictEqual(mutationCalls.length, 0);
  }
}); // missing, malformed, or drifted .gitignore managed block returns drift (exitCode 4) while custom outside lines are ignored

/** Covers: REQ-M4-CVC-05 | Contract: guard-on-entry rejects malformed params/payload without throwing TypeError or touching FilesystemPort. */
test("guard-on-entry rejects malformed inputs without throwing or touching FilesystemPort", async () => {
  const { deps, readCalls, mutationCalls } = buildSpyDeps(
    buildConformantEntries(),
  );
  const port = createConsumerVerifyCapabilityPort(deps);

  const badParams = await port.verifyConsumer(null, {});
  assert(isConsumerVerifyRefusalError(badParams));
  assert.strictEqual(badParams.disposition, "valueRefusal");
  assert.strictEqual(badParams.detail, "invalid-input");
  assert.strictEqual(badParams.path, "params");

  const badPayload = await port.verifyConsumer({}, ["not-an-object"]);
  assert(isConsumerVerifyRefusalError(badPayload));
  assert.strictEqual(badPayload.disposition, "valueRefusal");
  assert.strictEqual(badPayload.detail, "invalid-input");
  assert.strictEqual(badPayload.path, "payload");

  assert.strictEqual(readCalls.length, 0);
  assert.strictEqual(mutationCalls.length, 0);
}); // guard-on-entry rejects malformed inputs without throwing or touching FilesystemPort
