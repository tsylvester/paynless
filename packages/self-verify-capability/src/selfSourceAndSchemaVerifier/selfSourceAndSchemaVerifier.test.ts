import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { isRepoPathPayload } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { buildPathTaxonomyError } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import { isSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import type { VerifySelfSourceAndSchemaDeps } from "./selfSourceAndSchemaVerifier.interface.ts";
import {
  buildVerifySelfSourceAndSchemaParams,
  buildVerifySelfSourceAndSchemaPayload,
} from "./selfSourceAndSchemaVerifier.mock.ts";
import { verifySelfSourceAndSchema } from "./selfSourceAndSchemaVerifier.ts";

const VALID_GITIGNORE =
  "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n";

const VALID_ALLOWLIST_JSON = JSON.stringify({
  schema_version: 1,
  toolchains: {},
  rules: [],
});

const VALID_SCOPE_POLICY_JSON = JSON.stringify({
  schema_version: 1,
  roles: { implement: { read: "any", write: ["packages/"] } },
});

const VALID_ORCHESTRATE_SETTINGS_JSON = JSON.stringify({
  schema_version: 1,
  loopBound: 100,
  worktreeRoot: ".agent/worktrees",
  maxConcurrentRuns: 2,
});

function buildBaselineSeedEntries(
  overrides?: Readonly<Record<string, string | null>>,
): readonly InMemoryFilesystemSeedEntry[] {
  const standards = createStandardsCorpusPort({}, {}, {}).getInventory({}, {});
  const map = new Map<string, string>();
  for (const item of standards.item04Amendments) {
    map.set(item.path, `# ${item.requirementId}\n`);
  }
  for (const inv of standards.limit03Invariants) {
    map.set(inv.topicPath, `# ${inv.id}\n`);
  }
  map.set(".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_JSON);
  map.set(".agent/scope-guard/policy.json", VALID_SCOPE_POLICY_JSON);
  map.set(".agent/orchestrate/settings.json", VALID_ORCHESTRATE_SETTINGS_JSON);
  map.set(".gitignore", VALID_GITIGNORE);

  if (overrides !== undefined) {
    for (const [relativePath, content] of Object.entries(overrides)) {
      if (content === null) {
        map.delete(relativePath);
      } else {
        map.set(relativePath, content);
      }
    }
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
    readonly outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[];
    readonly pathTaxonomyPortOverride?: VerifySelfSourceAndSchemaDeps["pathTaxonomyPort"];
  },
): {
  readonly deps: VerifySelfSourceAndSchemaDeps;
  readonly mutationCalls: string[];
  readonly listDirCalls: string[];
} {
  const substitute = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless",
    maxFileBytes: 65_536,
    entries,
    ...(options?.outerEdgeRefusals !== undefined
      ? { outerEdgeRefusals: options.outerEdgeRefusals }
      : {}),
  });
  if (!substitute.ok) {
    assert.fail(substitute.message);
  }
  const mutationCalls: string[] = [];
  const listDirCalls: string[] = [];
  const readOnlyFsPort: VerifySelfSourceAndSchemaDeps["filesystemPort"] = {
    ...substitute.port,
    listDirectoryRecursive: async (input) => {
      listDirCalls.push(input.relativePath);
      return substitute.port.listDirectoryRecursive(input);
    },
    writeTextAtomic: async (input) => {
      mutationCalls.push(`writeTextAtomic:${input.relativePath}`);
      return substitute.port.writeTextAtomic(input);
    },
    deleteFile: async (input) => {
      mutationCalls.push(`deleteFile:${input.relativePath}`);
      return substitute.port.deleteFile(input);
    },
    pruneEmptyDirectories: async (input) => {
      mutationCalls.push(`pruneEmptyDirectories:${input.relativePath}`);
      return substitute.port.pruneEmptyDirectories(input);
    },
  };
  const deps: VerifySelfSourceAndSchemaDeps = {
    standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
    pathTaxonomyPort: options?.pathTaxonomyPortOverride ?? pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: readOnlyFsPort,
    guardConfigAssetsPort: createGuardConfigAssetsPort({
      filesystemPort: readOnlyFsPort,
      harnessSchemaGuardPort,
    }),
  };
  return { deps, mutationCalls, listDirCalls };
}

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03, BRANCH-SVC-VERIFICATION-PASS
 * Contract: Conformant repository passes all baseline path, schema_version: 1,
 * empty Class A toolchains, .gitignore block/digest, and zero Class D manifest
 * checks with zero findings and zero disk mutations.
 * Arrange: Full baseline tree plus valid paynless-manifest.json matching .gitignore LF digest.
 * Act: verifySelfSourceAndSchema runs over the conformant in-memory substitute.
 * Assert: Returns status "pass", empty findings, valid SelfVerifyOutcome, and zero mutation calls.
 */
test("passes cleanly with zero findings and zero disk mutations on a conformant repository", async () => {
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
    buildBaselineSeedEntries({ "paynless-manifest.json": manifestJson }),
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "pass");
  assert.strictEqual(outcome.report.targetRoot, "/workspace/paynless");
  assert.deepStrictEqual(outcome.report.findings, []);
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-01, BRANCH-SVC-BASELINE-PATH-MISSING
 * Contract: Missing or unreadable required Class A/B baseline source paths fail
 * closed naming the exact offending repo-relative path.
 * Arrange: Baseline tree omitting one standards file and denying stat on policy.json.
 * Act: verifySelfSourceAndSchema inspects the incomplete tree.
 * Assert: Returns status "fail" with missing-required-baseline-path findings naming both paths.
 */
test("fails closed when a required Class A or Class B baseline source path is missing or unreadable", async () => {
  // Arrange
  const missingStandardsPath = "docs/agents/standards/structure/boundaries.md";
  const { deps, mutationCalls } = buildRealDeps(
    buildBaselineSeedEntries({ [missingStandardsPath]: null }),
    {
      outerEdgeRefusals: [
        {
          operation: "stat",
          relativePath: ".agent/scope-guard/policy.json",
          disposition: "permission-denied",
          message: "stat denied",
        },
      ],
    },
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "missing-required-baseline-path" &&
        f.path === missingStandardsPath,
    ),
  );
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "missing-required-baseline-path" &&
        f.path === ".agent/scope-guard/policy.json" &&
        f.message.includes("permission-denied"),
    ),
  );
  assert.deepStrictEqual(mutationCalls, []);
});

/**
 * Covers: REQ-M2-SVC-01, BRANCH-SVC-BASELINE-PATH-MISCLASSIFIED
 * Contract: Baseline source path rejected by PathTaxonomyPort or classified
 * outside its expected Class A/B ownership class fails closed naming the exact path.
 * Arrange: Baseline tree with PathTaxonomyPort returning PathTaxonomyError for
 * allowlist.json and class-c for settings.json.
 * Act: verifySelfSourceAndSchema verifies baseline path taxonomy.
 * Assert: Returns status "fail" with misclassified-baseline-path findings for both paths.
 */
test("fails closed when a declared baseline source path is rejected or misclassified by PathTaxonomyPort", async () => {
  // Arrange
  const customTaxonomy: VerifySelfSourceAndSchemaDeps["pathTaxonomyPort"] = {
    ...pathTaxonomyPort,
    classifyRepoPath: (params, payload) => {
      const raw = isRepoPathPayload(payload) ? payload.rawPath : "";
      if (raw === ".agent/terminal-guard/allowlist.json") {
        return buildPathTaxonomyError({
          reason: "parent-traversal",
          detail: "simulated refusal",
        });
      }
      if (raw === ".agent/orchestrate/settings.json") {
        return {
          pathClass: "class-c",
          normalizedPath: raw,
          evaluationContext: params.evaluationContext,
          isPaynlessConfigException: false,
        };
      }
      return pathTaxonomyPort.classifyRepoPath(params, payload);
    },
  };
  const { deps } = buildRealDeps(buildBaselineSeedEntries(), {
    pathTaxonomyPortOverride: customTaxonomy,
  });

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "misclassified-baseline-path" &&
        f.path === ".agent/terminal-guard/allowlist.json",
    ),
  );
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "misclassified-baseline-path" &&
        f.path === ".agent/orchestrate/settings.json",
    ),
  );
});

/**
 * Covers: REQ-M2-SVC-02, BRANCH-SVC-VENDOR-IDE-JSON-EXCLUDED
 * Contract: Native vendor IDE JSON files (.claude/settings*.json,
 * .vscode/settings.json, .cursor/hooks.json) and other non-harness JSON files
 * remain excluded from schema_version: 1 validation with zero schema findings.
 * Arrange: Conformant baseline tree plus vendor IDE JSON files lacking schema_version.
 * Act: verifySelfSourceAndSchema inspects the repository.
 * Assert: Returns status "pass" with zero findings.
 */
test("excludes native vendor IDE JSON and non-harness JSON from schema_version: 1 scope", async () => {
  // Arrange
  const { deps } = buildRealDeps(
    buildBaselineSeedEntries({
      ".claude/settings.json": JSON.stringify({ permissions: { allow: [] } }),
      ".claude/settings.local.json": JSON.stringify({ model: "opus" }),
      ".vscode/settings.json": JSON.stringify({ "editor.tabSize": 2 }),
      ".cursor/hooks.json": JSON.stringify({ version: 1, hooks: {} }),
      "package.json": JSON.stringify({ name: "paynless", private: true }),
    }),
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "pass");
  assert.deepStrictEqual(outcome.report.findings, []);
});

/**
 * Covers: REQ-M2-SVC-02, BRANCH-SVC-HARNESS-JSON-SCHEMA-REFUSAL
 * Contract: Enumerated ITEM-05 harness-owned JSON files missing schema_version,
 * using non-integer/unsupported schema_version, or containing malformed JSON
 * fail closed naming the exact offending path and refusal detail.
 * Arrange: Baseline tree with .paynless.json missing schema_version and
 * .agent/scope-guard/policy.json having unsupported schema_version: 2.
 * Act: verifySelfSourceAndSchema validates present harness-owned JSON files.
 * Assert: Returns status "fail" with invalid-harness-json-schema findings for both files.
 */
test("fails closed on ITEM-05 harness-owned JSON schema_version refusals", async () => {
  // Arrange
  const { deps } = buildRealDeps(
    buildBaselineSeedEntries({
      ".paynless.json": JSON.stringify({ version: "1.0.0" }),
      ".agent/scope-guard/policy.json": JSON.stringify({
        schema_version: 2,
        roles: {},
      }),
    }),
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "invalid-harness-json-schema" &&
        f.path === ".paynless.json" &&
        f.message.includes("missing-schema-version"),
    ),
  );
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "invalid-harness-json-schema" &&
        f.path === ".agent/scope-guard/policy.json" &&
        f.message.includes("unsupported-schema-version"),
    ),
  );
});

/**
 * Covers: REQ-M2-SVC-02, BRANCH-SVC-NON-EMPTY-CLASS-A-TOOLCHAINS
 * Contract: Class A .agent/terminal-guard/allowlist.json carrying repo-specific
 * toolchains entries fails closed with non-empty-class-a-toolchains finding.
 * Arrange: Baseline tree whose allowlist.json has schema_version: 1 and a typescript toolchain entry.
 * Act: verifySelfSourceAndSchema validates Class A allowlist purity.
 * Assert: Returns status "fail" with non-empty-class-a-toolchains finding naming allowlist.json.
 */
test("fails closed when Class A .agent/terminal-guard/allowlist.json carries non-empty toolchains", async () => {
  // Arrange
  const { deps } = buildRealDeps(
    buildBaselineSeedEntries({
      ".agent/terminal-guard/allowlist.json": JSON.stringify({
        schema_version: 1,
        toolchains: { typescript: { typecheck: ["tsc --noEmit"] } },
        rules: [],
      }),
    }),
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "non-empty-class-a-toolchains" &&
        f.path === ".agent/terminal-guard/allowlist.json",
    ),
  );
});

/**
 * Covers: REQ-M2-SVC-03, BRANCH-SVC-GITIGNORE-BLOCK-OR-DIGEST-REFUSAL
 * Contract: Missing/malformed .gitignore managed block or LF-normalized SHA-256
 * digest mismatch against paynless-manifest.json or .paynless.lock.json fails
 * closed with gitignore-managed-block-or-digest-violation findings.
 * Arrange: Case 1 has inverted .gitignore markers; Case 2 has valid markers but
 * mismatched digest in .paynless.lock.json.
 * Act: verifySelfSourceAndSchema runs against both repositories.
 * Assert: Both return status "fail" with gitignore-managed-block-or-digest-violation on .gitignore.
 */
test("fails closed on malformed .gitignore managed markers or LF SHA-256 digest mismatch", async () => {
  // Arrange
  const badMarkers = buildRealDeps(
    buildBaselineSeedEntries({
      ".gitignore": "# <<< paynless managed\n# >>> paynless managed\n",
    }),
  );
  const mismatchedLock = JSON.stringify({
    schema_version: 1,
    class_a: {},
    class_b: { ".gitignore": "0".repeat(64) },
  });
  const badDigest = buildRealDeps(
    buildBaselineSeedEntries({ ".paynless.lock.json": mismatchedLock }),
  );

  // Act
  const markerOutcome = await verifySelfSourceAndSchema(
    badMarkers.deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );
  const digestOutcome = await verifySelfSourceAndSchema(
    badDigest.deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );

  // Assert
  assert.strictEqual(markerOutcome.status, "fail");
  assert.ok(
    markerOutcome.report.findings.some(
      (f) =>
        f.kind === "gitignore-managed-block-or-digest-violation" &&
        f.path === ".gitignore",
    ),
  );
  assert.strictEqual(digestOutcome.status, "fail");
  assert.ok(
    digestOutcome.report.findings.some(
      (f) =>
        f.kind === "gitignore-managed-block-or-digest-violation" &&
        f.path === ".gitignore" &&
        f.message.includes(".paynless.lock.json"),
    ),
  );
});

/**
 * Covers: REQ-M2-SVC-03, BRANCH-SVC-MANIFEST-CLASS-D-OR-SITE-ENTRY
 * Contract: Any generated or staged paynless-manifest.json containing a Class D,
 * *site*, or apps/paynless-site/** entry fails closed with forbidden-manifest-entry
 * naming both the manifest path and offending entry path.
 * Arrange: Baseline tree with discovered dist/paynless-manifest.json and
 * caller-supplied staging/custom-manifest.json carrying Class D or site entries.
 * Act: verifySelfSourceAndSchema inspects both discovered and payload.manifestPaths manifests.
 * Assert: Returns status "fail" with forbidden-manifest-entry findings naming both manifest paths
 * and their offending entries.
 */
test("fails closed when any generated or staged paynless-manifest.json contains Class D or site entries", async () => {
  // Arrange
  const stagedManifest = JSON.stringify({
    schema_version: 1,
    version: "1.0.0",
    class_a: { "apps/paynless-site/index.html": "a".repeat(64) },
    class_b: {},
    class_c_protected_globs: [".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  });
  const customStagedManifest = JSON.stringify({
    schema_version: 1,
    version: "1.0.0",
    class_a: { "docs/site-preview.md": "b".repeat(64) },
    class_b: {},
    class_c_protected_globs: [".paynless.json"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  });
  const { deps } = buildRealDeps(
    buildBaselineSeedEntries({
      "dist/paynless-manifest.json": stagedManifest,
      "staging/custom-manifest.json": customStagedManifest,
    }),
  );

  // Act
  const outcome = await verifySelfSourceAndSchema(
    deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload({
      manifestPaths: ["staging/custom-manifest.json"],
    }),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "forbidden-manifest-entry" &&
        f.path === "dist/paynless-manifest.json" &&
        f.message.includes("apps/paynless-site/index.html"),
    ),
  );
  assert.ok(
    outcome.report.findings.some(
      (f) =>
        f.kind === "forbidden-manifest-entry" &&
        f.path === "staging/custom-manifest.json" &&
        f.message.includes("docs/site-preview.md"),
    ),
  );
});

/**
 * Covers: REQ-M2-SVC-02, REQ-M2-SVC-03, BRANCH-SVC-MANIFEST-CLASS-D-OR-SITE-ENTRY
 * Contract: Never invokes listDirectoryRecursive(".") over the repo root while
 * still discovering dist/paynless-manifest.json (when dist exists) and
 * caller-supplied payload.manifestPaths.
 * Arrange: One tree without dist and one with dist/paynless-manifest.json plus
 * staging/custom-manifest.json carrying forbidden entries.
 * Act: verifySelfSourceAndSchema runs over both trees while spying on listDirectoryRecursive.
 * Assert: "." is never passed; "dist" is passed only when dist exists; both manifests are checked.
 */
test("never walks repo root via listDirectoryRecursive('.') while discovering dist and payload manifests", async () => {
  // Arrange
  const noDist = buildRealDeps(buildBaselineSeedEntries());
  const badManifest = (entry: string) =>
    JSON.stringify({
      schema_version: 1,
      version: "1.0.0",
      class_a: { [entry]: "c".repeat(64) },
      class_b: {},
      class_c_protected_globs: [".paynless.json"],
      class_d_forbidden_globs: ["apps/paynless-site/**"],
    });
  const withDist = buildRealDeps(
    buildBaselineSeedEntries({
      "dist/paynless-manifest.json": badManifest("apps/paynless-site/a.html"),
      "staging/custom-manifest.json": badManifest("docs/site-map.md"),
    }),
  );

  // Act
  const passOut = await verifySelfSourceAndSchema(
    noDist.deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload(),
  );
  const failOut = await verifySelfSourceAndSchema(
    withDist.deps,
    buildVerifySelfSourceAndSchemaParams(),
    buildVerifySelfSourceAndSchemaPayload({
      manifestPaths: ["staging/custom-manifest.json"],
    }),
  );

  // Assert
  assert.strictEqual(passOut.status, "pass");
  assert.deepStrictEqual(noDist.listDirCalls, []);
  assert.deepStrictEqual(withDist.listDirCalls, ["dist"]);
  assert.strictEqual(failOut.status, "fail");
  assert.ok(
    failOut.report.findings.some(
      (f) => f.path === "dist/paynless-manifest.json",
    ),
  );
  assert.ok(
    failOut.report.findings.some(
      (f) => f.path === "staging/custom-manifest.json",
    ),
  );
});
