import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { buildOverlayMergeError } from "@paynless/overlay-merge-core/overlay-merge-types/test-support";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { buildPathTaxonomyError } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import type {
  SelfVerifyFailOutcome,
  SelfVerifyFindingKind,
  SelfVerifyRefusalDetail,
  SelfVerifyRefusalDisposition,
} from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import {
  isSelfVerifyFailOutcome,
  isSelfVerifyPassOutcome,
  isSelfVerifyRefusalError,
} from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import {
  isSelfVerifyCapabilityPort,
  isVerifySelfReturn,
} from "./selfVerifyCapabilityPort.guard.ts";
import type { SelfVerifyCapabilityPortDeps } from "./selfVerifyCapabilityPort.interface.ts";
import {
  buildVerifySelfParams,
  buildVerifySelfPayload,
} from "./selfVerifyCapabilityPort.mock.ts";
import { createSelfVerifyCapabilityPort } from "./selfVerifyCapabilityPort.ts";

const VALID_GITIGNORE =
  "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n";
const VALID_ALLOWLIST_JSON = '{"schema_version":1,"toolchains":{},"rules":[]}';
const VALID_POLICY =
  '{"schema_version":1,"roles":{"implement":{"read":"any","write":["packages/"]}}}';
const VALID_SETTINGS =
  '{"schema_version":1,"loopBound":100,"worktreeRoot":".agent/worktrees","maxConcurrentRuns":2}';

function buildConformantSeedEntries(
  overrides?: Readonly<Record<string, string | null>>,
): readonly InMemoryFilesystemSeedEntry[] {
  const std = createStandardsCorpusPort({}, {}, {}).getInventory({}, {});
  const map = new Map<string, string>([
    ...std.item04Amendments.map((i): [string, string] => [
      i.path,
      `# ${i.requirementId}\n`,
    ]),
    ...std.limit03Invariants.map((i): [string, string] => [
      i.topicPath,
      `# ${i.id}\n`,
    ]),
    ["docs/agents/index.md", "# Index\nSee [loop](./process/turn/loop.md).\n"],
    [
      "docs/agents/process/turn/loop.md",
      "# Loop\nBack to [index](../../index.md).\n",
    ],
    [".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_JSON],
    [".agent/scope-guard/policy.json", VALID_POLICY],
    [".agent/orchestrate/settings.json", VALID_SETTINGS],
    [".gitignore", VALID_GITIGNORE],
  ]);
  for (const [p, c] of Object.entries(overrides ?? {})) {
    if (c === null) map.delete(p);
    else map.set(p, c);
  }
  return [...map.entries()].map(([relativePath, content]) => ({
    kind: "text-file" as const,
    relativePath,
    content,
  }));
}

function buildRealDeps(
  entries: readonly InMemoryFilesystemSeedEntry[],
  options?: {
    readonly maxFileBytes?: number;
    readonly outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[];
    readonly pathTaxonomyPortOverride?: SelfVerifyCapabilityPortDeps["pathTaxonomyPort"];
    readonly guardConfigAssetsPortOverride?: SelfVerifyCapabilityPortDeps["guardConfigAssetsPort"];
  },
): {
  readonly deps: SelfVerifyCapabilityPortDeps;
  readonly readCalls: string[];
  readonly mutationCalls: string[];
} {
  const substitute = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless",
    maxFileBytes: options?.maxFileBytes ?? 65_536,
    entries,
    ...(options?.outerEdgeRefusals !== undefined
      ? { outerEdgeRefusals: options.outerEdgeRefusals }
      : {}),
  });
  if (!substitute.ok) {
    assert.fail(substitute.message);
  }
  const readCalls: string[] = [];
  const mutationCalls: string[] = [];
  const p = substitute.port;
  const spy =
    <I extends { readonly relativePath: string }, R>(
      log: string[],
      op: string,
      fn: (input: I) => Promise<R>,
    ) =>
    async (input: I): Promise<R> => {
      log.push(`${op}:${input.relativePath}`);
      return fn(input);
    };
  const fsPort: SelfVerifyCapabilityPortDeps["filesystemPort"] = {
    ...p,
    exists: spy(readCalls, "exists", p.exists),
    stat: spy(readCalls, "stat", p.stat),
    readText: spy(readCalls, "readText", p.readText),
    listDirectoryRecursive: spy(readCalls, "list", p.listDirectoryRecursive),
    writeTextAtomic: spy(mutationCalls, "writeTextAtomic", p.writeTextAtomic),
    deleteFile: spy(mutationCalls, "deleteFile", p.deleteFile),
    pruneEmptyDirectories: spy(mutationCalls, "prune", p.pruneEmptyDirectories),
  };
  const deps: SelfVerifyCapabilityPortDeps = {
    standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
    pathTaxonomyPort: options?.pathTaxonomyPortOverride ?? pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: fsPort,
    guardConfigAssetsPort:
      options?.guardConfigAssetsPortOverride ??
      createGuardConfigAssetsPort({
        filesystemPort: fsPort,
        harnessSchemaGuardPort,
      }),
  };
  return { deps, readCalls, mutationCalls };
}

const runVerify = (
  deps: SelfVerifyCapabilityPortDeps,
  payload = buildVerifySelfPayload(),
) =>
  createSelfVerifyCapabilityPort(deps).verifySelf(
    buildVerifySelfParams(),
    payload,
  );

function hasFinding(
  outcome: SelfVerifyFailOutcome,
  kind: SelfVerifyFindingKind,
  path: string,
  linkTarget?: string,
): boolean {
  return outcome.report.findings.some(
    (f) =>
      f.kind === kind &&
      f.path === path &&
      (linkTarget === undefined || f.linkTarget === linkTarget),
  );
}

function assertRefusal(
  value: unknown,
  disposition: SelfVerifyRefusalDisposition,
  detail: SelfVerifyRefusalDetail,
  expectedPath?: string,
  expectedSource?: Error,
): void {
  assert.strictEqual(isSelfVerifyRefusalError(value), true);
  if (isSelfVerifyRefusalError(value)) {
    assert.strictEqual(value.disposition, disposition);
    assert.strictEqual(value.detail, detail);
    if (expectedPath !== undefined) {
      assert.strictEqual(value.path, expectedPath);
    } else {
      assert.ok(value.path.length > 0);
    }
    assert.ok(value.source instanceof Error);
    if (expectedSource !== undefined) {
      assert.strictEqual(value.source, expectedSource);
    }
  }
}

/**
 * Covers: REQ-M2-SVC-05, BRANCH-SVC-PORT-BIND
 * Contract: createSelfVerifyCapabilityPort binds the six injected ports into an
 * immutable read-only SelfVerifyCapabilityPort handle without performing I/O
 * or disk mutations at bind time.
 * Arrange: Six real in-memory port collaborators with read and mutation spies.
 * Act: createSelfVerifyCapabilityPort(deps) constructs the port handle.
 * Assert: Handle satisfies isSelfVerifyCapabilityPort, is frozen, and performs zero reads or mutations.
 */
test("binds injected ports into an immutable handle with zero I/O at bind time", () => {
  // Arrange
  const { deps, readCalls, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries(),
  );

  // Act
  const port = createSelfVerifyCapabilityPort(deps);

  // Assert
  assert.strictEqual(isSelfVerifyCapabilityPort(port), true);
  assert.strictEqual(Object.isFrozen(port), true);
  assert.deepStrictEqual(readCalls, []);
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03, REQ-M2-SVC-04, REQ-M2-SVC-05, BRANCH-SVC-VERIFIED-PASS
 * Contract: Conformant repository with valid Class A/B baselines, schema_version: 1
 * harness JSONs, excluded vendor IDE JSONs, valid .gitignore block/digest,
 * clean paynless-manifest.json, and valid docs/agents/** links passes deterministically
 * with zero findings and zero disk mutations.
 * Arrange: Conformant in-memory tree with matching paynless-manifest.json and vendor IDE JSON files.
 * Act: port.verifySelf runs twice over the same conformant tree.
 * Assert: Both calls return identical frozen pass outcomes with zero findings and zero mutations.
 */
test("passes deterministically with zero findings and zero mutations on a conformant repository", async () => {
  // Arrange
  const gitignoreDigest = digestAndFragmentPort.computeLfSha256(
    {},
    { content: VALID_GITIGNORE },
  ).sha256Hex;
  const allowlistDigest = digestAndFragmentPort.computeLfSha256(
    {},
    { content: VALID_ALLOWLIST_JSON },
  ).sha256Hex;
  const manifestJson = JSON.stringify({
    schema_version: 1,
    version: "1.0.0",
    class_a: { ".agent/terminal-guard/allowlist.json": allowlistDigest },
    class_b: { ".gitignore": gitignoreDigest },
    class_c_protected_globs: [".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  });
  const { deps, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries({
      "paynless-manifest.json": manifestJson,
      ".claude/settings.json": JSON.stringify({ permissions: { allow: [] } }),
      ".vscode/settings.json": JSON.stringify({ "editor.tabSize": 2 }),
      ".cursor/hooks.json": JSON.stringify({ version: 1, hooks: {} }),
    }),
  );
  const port = createSelfVerifyCapabilityPort(deps);

  // Act
  const first = await port.verifySelf(
    buildVerifySelfParams(),
    buildVerifySelfPayload(),
  );
  const second = await port.verifySelf(
    buildVerifySelfParams(),
    buildVerifySelfPayload(),
  );

  // Assert
  assert.strictEqual(isVerifySelfReturn(first), true);
  assert.strictEqual(isSelfVerifyPassOutcome(first), true);
  assert.deepStrictEqual(first, second);
  if (isSelfVerifyPassOutcome(first)) {
    assert.strictEqual(first.report.targetRoot, "/workspace/paynless");
    assert.deepStrictEqual(first.report.findings, []);
    assert.strictEqual(Object.isFrozen(first), true);
    assert.strictEqual(Object.isFrozen(first.report), true);
  }
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-05, BRANCH-SVC-INVALID-INPUT
 * Contract: Malformed params or payload are rejected fail-closed with a
 * valueRefusal SelfVerifyRefusalError before dispatching inner verifiers or
 * reading from FilesystemPort.
 * Arrange: Conformant in-memory tree with read and mutation spies, plus invalid params and payloads.
 * Act: port.verifySelf is invoked with invalid params and invalid payloads.
 * Assert: Every call returns a valid valueRefusal SelfVerifyRefusalError and triggers zero filesystem calls.
 */
test("rejects malformed params or payload fail-closed before any filesystem read", async () => {
  // Arrange
  const { deps, readCalls, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries(),
  );
  const port = createSelfVerifyCapabilityPort(deps);

  // Act
  const badParamsResult = await port.verifySelf(
    { unexpected: true },
    buildVerifySelfPayload(),
  );
  const badPayloadNonObject = await port.verifySelf(
    buildVerifySelfParams(),
    "not-an-object",
  );
  const badManifestPaths = await port.verifySelf(buildVerifySelfParams(), {
    manifestPaths: [""],
  });

  // Assert
  for (const res of [badParamsResult, badPayloadNonObject, badManifestPaths]) {
    assert.strictEqual(isVerifySelfReturn(res), true);
    assert.strictEqual(isSelfVerifyRefusalError(res), true);
    if (isSelfVerifyRefusalError(res)) {
      assert.strictEqual(res.disposition, "valueRefusal");
      assert.strictEqual(res.detail, "invalid-or-escaping-target-root");
      assert.strictEqual("exitCode" in res, false);
    }
  }
  if (isSelfVerifyRefusalError(badParamsResult)) {
    assert.strictEqual(badParamsResult.path, "params");
  }
  if (isSelfVerifyRefusalError(badManifestPaths)) {
    assert.strictEqual(badManifestPaths.path, "payload");
  }
  assert.deepStrictEqual(readCalls, []);
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-05, BRANCH-SVC-BASELINE-PATH-VIOLATION
 * Contract: Missing or misclassified required Class A or Class B baseline paths
 * produce a fail-closed SelfVerifyFailOutcome naming every offending path.
 * Arrange: Repository omitting .agent/scope-guard/policy.json and taxonomy override misclassifying .gitignore.
 * Act: port.verifySelf runs over the tree.
 * Assert: Returns status "fail" with exact missing-required-baseline-path and misclassified-baseline-path findings.
 */
test("fails closed on missing and misclassified baseline paths", async () => {
  // Arrange
  const customTaxonomy: SelfVerifyCapabilityPortDeps["pathTaxonomyPort"] = {
    ...pathTaxonomyPort,
    classifyRepoPath: (params, payload) => {
      if (
        typeof payload === "object" &&
        payload !== null &&
        "rawPath" in payload &&
        payload.rawPath === ".gitignore"
      ) {
        return buildPathTaxonomyError({
          reason: "parent-traversal",
          detail: "Injected taxonomy refusal for .gitignore.",
        });
      }
      return pathTaxonomyPort.classifyRepoPath(params, payload);
    },
  };
  const { deps, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries({ ".agent/scope-guard/policy.json": null }),
    { pathTaxonomyPortOverride: customTaxonomy },
  );
  // Act
  const result = await runVerify(deps);

  // Assert
  assert.strictEqual(isSelfVerifyFailOutcome(result), true);
  if (isSelfVerifyFailOutcome(result)) {
    assert.ok(
      hasFinding(
        result,
        "missing-required-baseline-path",
        ".agent/scope-guard/policy.json",
      ),
    );
    assert.ok(hasFinding(result, "misclassified-baseline-path", ".gitignore"));
  }
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-02, REQ-M2-SVC-05, BRANCH-SVC-SCHEMA-OR-TOOLCHAINS-VIOLATION
 * Contract: Harness-owned JSON missing schema_version: 1 and Class A allowlist
 * carrying non-empty toolchains fail closed while native vendor IDE JSON files
 * remain excluded from schema_version: 1 scope.
 * Arrange: Invalid .paynless.json, non-empty toolchains in allowlist.json, and vendor IDE JSON without schema_version.
 * Act: port.verifySelf runs over the tree.
 * Assert: Reports invalid-harness-json-schema and non-empty-class-a-toolchains, with zero findings for vendor IDE JSON.
 */
test("fails closed on harness JSON schema or Class A toolchains violations while excluding vendor IDE JSON", async () => {
  // Arrange
  const { deps, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries({
      ".paynless.json": JSON.stringify({ version: "1.0.0" }),
      ".agent/terminal-guard/allowlist.json": JSON.stringify({
        schema_version: 1,
        toolchains: { typescript: { typecheck: ["tsc --noEmit"] } },
        rules: [],
      }),
      ".claude/settings.local.json": JSON.stringify({ env: {} }),
    }),
  );
  // Act
  const result = await runVerify(deps);

  // Assert
  assert.strictEqual(isSelfVerifyFailOutcome(result), true);
  if (isSelfVerifyFailOutcome(result)) {
    assert.ok(
      hasFinding(result, "invalid-harness-json-schema", ".paynless.json"),
    );
    assert.ok(
      hasFinding(
        result,
        "non-empty-class-a-toolchains",
        ".agent/terminal-guard/allowlist.json",
      ),
    );
    assert.ok(
      !result.report.findings.some(
        (f) => f.path === ".claude/settings.local.json",
      ),
    );
  }
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-03, REQ-M2-SVC-05, BRANCH-SVC-GITIGNORE-OR-MANIFEST-CLASS-D-VIOLATION
 * Contract: Malformed .gitignore managed block and staged paynless-manifest.json
 * carrying Class D or apps/paynless-site/** entries fail closed with exact
 * offending-path findings.
 * Arrange: Unclosed .gitignore managed block plus staged manifest naming apps/paynless-site/index.html.
 * Act: port.verifySelf runs with staged manifest path in payload.manifestPaths.
 * Assert: Reports gitignore-managed-block-or-digest-violation and forbidden-manifest-entry with zero mutations.
 */
test("fails closed on .gitignore managed-block corruption and Class D manifest entries", async () => {
  // Arrange
  const stagedManifestPath = "staged/paynless-manifest.json";
  const allowlistDigest = digestAndFragmentPort.computeLfSha256(
    {},
    { content: VALID_ALLOWLIST_JSON },
  ).sha256Hex;
  const badManifestJson = JSON.stringify({
    schema_version: 1,
    version: "1.0.0",
    class_a: { "apps/paynless-site/index.html": allowlistDigest },
    class_b: {},
    class_c_protected_globs: [".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  });
  const { deps, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries({
      ".gitignore":
        "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n",
      [stagedManifestPath]: badManifestJson,
    }),
  );
  // Act
  const result = await runVerify(
    deps,
    buildVerifySelfPayload({ manifestPaths: [stagedManifestPath] }),
  );

  // Assert
  assert.strictEqual(isSelfVerifyFailOutcome(result), true);
  if (isSelfVerifyFailOutcome(result)) {
    assert.ok(
      hasFinding(
        result,
        "gitignore-managed-block-or-digest-violation",
        ".gitignore",
      ),
    );
    assert.ok(
      hasFinding(result, "forbidden-manifest-entry", stagedManifestPath),
    );
  }
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-04, REQ-M2-SVC-05, BRANCH-SVC-DOCS-AGENTS-BROKEN-LINK
 * Contract: Broken or escaping intra-repository relative markdown links in
 * docs/agents/** fail closed naming both offending markdown file path and
 * broken linkTarget.
 * Arrange: docs/agents/index.md referencing a non-existent relative target.
 * Act: port.verifySelf runs over the repository.
 * Assert: Returns status "fail" with broken-or-escaping-docs-link naming docs/agents/index.md and ./missing-topic.md.
 */
test("fails closed on broken docs/agents/** relative markdown links", async () => {
  // Arrange
  const { deps, mutationCalls } = buildRealDeps(
    buildConformantSeedEntries({
      "docs/agents/index.md": "# Index\nBroken [topic](./missing-topic.md).\n",
    }),
  );
  // Act
  const result = await runVerify(deps);

  // Assert
  assert.strictEqual(isSelfVerifyFailOutcome(result), true);
  if (isSelfVerifyFailOutcome(result)) {
    assert.ok(
      hasFinding(
        result,
        "broken-or-escaping-docs-link",
        "docs/agents/index.md",
        "./missing-topic.md",
      ),
    );
  }
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-05, BRANCH-SVC-PORT-READ-OR-CONFINEMENT-FAILURE
 * Contract: Read-only FilesystemPort or GuardConfigAssetsPort failures
 * (permission-denied, io-error / maxFileBytes overflow, path-escape, or
 * unreadable-config-input) return a typed SelfVerifyRefusalError carrying
 * preEffectFailure or valueRefusal, exact offending path, and preserved opaque
 * Error source with zero disk mutations.
 * Arrange: Four failure configurations covering root permission-denied, maxFileBytes overflow, escaping manifest path, and guardConfigAssetsPort preEffectFailure.
 * Act: port.verifySelf runs against each failure configuration.
 * Assert: Each returns a valid SelfVerifyRefusalError with expected disposition, detail, exact path, preserved Error source, and zero mutations.
 */
test("returns typed SelfVerifyRefusalError with preserved opaque source on port read or confinement failures", async () => {
  // Arrange
  const rootDenied = buildRealDeps(buildConformantSeedEntries(), {
    outerEdgeRefusals: [
      {
        operation: "stat",
        relativePath: ".",
        disposition: "permission-denied",
        message: "Permission denied inspecting repository root.",
      },
    ],
  });
  const oversized = buildRealDeps(
    buildConformantSeedEntries({
      ".gitignore": `${VALID_GITIGNORE}${"# pad\n".repeat(40)}`,
    }),
    { maxFileBytes: 200 },
  );
  const escaping = buildRealDeps(buildConformantSeedEntries());
  const assetSource = new Error("Simulated guard asset read failure");
  const baseAssetsPort = createGuardConfigAssetsPort({
    filesystemPort: escaping.deps.filesystemPort,
    harnessSchemaGuardPort,
  });
  const failingAssets = buildRealDeps(buildConformantSeedEntries(), {
    guardConfigAssetsPortOverride: {
      getBaselineInventory: () => baseAssetsPort.getBaselineInventory(),
      validateBaselineAssets: async () =>
        buildOverlayMergeError({
          disposition: "preEffectFailure",
          detail: "unreadable-config-input",
          path: ".agent/scope-guard/policy.json",
          message: "Unreadable baseline scope policy.",
          source: assetSource,
        }),
    },
  });

  // Act
  const rootDeniedResult = await runVerify(rootDenied.deps);
  const oversizedResult = await runVerify(oversized.deps);
  const escapingResult = await runVerify(
    escaping.deps,
    buildVerifySelfPayload({
      manifestPaths: ["../outside/paynless-manifest.json"],
    }),
  );
  const failingAssetsResult = await runVerify(failingAssets.deps);

  // Assert
  assertRefusal(
    rootDeniedResult,
    "preEffectFailure",
    "unreadable-repository-root",
    ".",
  );
  assertRefusal(
    oversizedResult,
    "preEffectFailure",
    "injected-port-pre-effect-failure",
  );
  assertRefusal(
    escapingResult,
    "valueRefusal",
    "invalid-or-escaping-target-root",
    "../outside/paynless-manifest.json",
  );
  assertRefusal(
    failingAssetsResult,
    "preEffectFailure",
    "injected-port-pre-effect-failure",
    ".agent/scope-guard/policy.json",
    assetSource,
  );
  assert.deepStrictEqual(rootDenied.mutationCalls, []);
  assert.deepStrictEqual(oversized.mutationCalls, []);
  assert.deepStrictEqual(escaping.mutationCalls, []);
  assert.deepStrictEqual(failingAssets.mutationCalls, []);
});
