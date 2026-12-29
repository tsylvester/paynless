import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { isOverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  BASELINE_ASSET_OWNERSHIP_CLASSES,
  BASELINE_GUARD_ASSET_KINDS,
  createGuardConfigAssetsPort,
} from "./guardConfigAssetsPort.ts";

const VALID_ALLOWLIST_JSON = JSON.stringify({
  schema_version: 1,
  toolchains: {},
  allow: ["@typecheck", "@lint"],
});

const VALID_POLICY_JSON = JSON.stringify({
  schema_version: 1,
  protected: [".agent/orchestrate/settings.json"],
  roles: { implement: { read: "any", write: ["packages/"] } },
});

const VALID_SETTINGS_JSON = JSON.stringify({
  schema_version: 1,
  loopBound: 100,
  worktreeRoot: ".agent/worktrees",
  maxConcurrentRuns: 2,
});

function createSeededFilesystemPort(
  entries: readonly {
    readonly kind: "text-file" | "symlink";
    readonly relativePath: string;
    readonly content?: string;
    readonly linkTarget?: string;
  }[],
  options?: {
    readonly maxFileBytes?: number;
    readonly outerEdgeRefusals?: readonly {
      readonly disposition: "permission-denied" | "io-error";
      readonly operation: "readText";
      readonly relativePath: string;
      readonly message: string;
    }[];
  },
): FilesystemPort {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/target-repo",
    maxFileBytes: options?.maxFileBytes ?? 1_048_576,
    evaluationContext: "consumer-repo",
    entries: entries.map((entry) =>
      entry.kind === "symlink"
        ? {
            kind: "symlink" as const,
            relativePath: entry.relativePath,
            linkTarget: entry.linkTarget ?? "../../outside.json",
          }
        : {
            kind: "text-file" as const,
            relativePath: entry.relativePath,
            content: entry.content ?? "",
            readonly: false,
          },
    ),
    outerEdgeRefusals: options?.outerEdgeRefusals
      ? [...options.outerEdgeRefusals]
      : [],
  });
  assert.strictEqual(created.ok, true);
  return created.port;
}

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-PORT-BIND, BRANCH-ASSETS-INVENTORY-DESCRIBE
 * Contract: createGuardConfigAssetsPort binds injected ports without performing filesystem I/O, and getBaselineInventory returns the closed declarative baseline inventory with empty Class A toolchains requirement and vendor IDE JSON exclusions.
 * Arrange: a FilesystemPort spy that throws if readText or writeTextAtomic is invoked, paired with harnessSchemaGuardPort.
 * Act:     bind createGuardConfigAssetsPort and invoke getBaselineInventory synchronously.
 * Assert:  the returned port and inventory are frozen, zero filesystem calls occurred, closed-set tuples BASELINE_GUARD_ASSET_KINDS and BASELINE_ASSET_OWNERSHIP_CLASSES hold no repeated members, all three baseline descriptors match Class A and Class B seed-once rules, requiredSchemaVersion is 1, emptyClassAAllowlistToolchains is true, and vendor IDE exclusions match EXCLUDED_VENDOR_IDE_JSON_PATTERNS.
 */
test("createGuardConfigAssetsPort binds cleanly and getBaselineInventory describes assets without I/O", () => {
  // Arrange
  let ioCallCount = 0;
  const spyFilesystemPort = buildFilesystemPort({
    readText: async () => {
      ioCallCount += 1;
      throw new Error("readText must not be called");
    },
    writeTextAtomic: async () => {
      ioCallCount += 1;
      throw new Error("writeTextAtomic must not be called");
    },
  });

  // Act
  const port = createGuardConfigAssetsPort({
    filesystemPort: spyFilesystemPort,
    harnessSchemaGuardPort,
  });
  const inventory = port.getBaselineInventory();

  // Assert
  assert.strictEqual(Object.isFrozen(port), true);
  assert.strictEqual(Object.isFrozen(inventory), true);
  assert.strictEqual(ioCallCount, 0);
  assert.strictEqual(
    new Set(BASELINE_GUARD_ASSET_KINDS).size,
    BASELINE_GUARD_ASSET_KINDS.length,
  );
  assert.strictEqual(
    new Set(BASELINE_ASSET_OWNERSHIP_CLASSES).size,
    BASELINE_ASSET_OWNERSHIP_CLASSES.length,
  );
  assert.strictEqual(
    inventory.requiredSchemaVersion,
    SUPPORTED_HARNESS_SCHEMA_VERSION,
  );
  assert.strictEqual(inventory.emptyClassAAllowlistToolchains, true);
  assert.deepStrictEqual(
    inventory.assets.map((asset) => asset.path),
    [...BASELINE_GUARD_ASSET_KINDS],
  );
  assert.deepStrictEqual(
    inventory.assets.map((asset) => [
      asset.path,
      asset.ownershipClass,
      asset.requiresEmptyToolchains,
    ]),
    [
      [".agent/terminal-guard/allowlist.json", "class-a", true],
      [".agent/scope-guard/policy.json", "class-a", false],
      [".agent/orchestrate/settings.json", "class-b-seed-once", false],
    ],
  );
  assert.deepStrictEqual(
    [...inventory.excludedVendorIdeJsonPatterns],
    [...EXCLUDED_VENDOR_IDE_JSON_PATTERNS],
  );
}); // createGuardConfigAssetsPort binds cleanly and getBaselineInventory describes assets without I/O

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-VALIDATED-SUCCESS
 * Contract: validateBaselineAssets validates all three required baseline assets in memory over injected ports, ignores excluded native vendor IDE JSON files, and performs zero disk mutations.
 * Arrange: an in-memory FilesystemPort substitute seeded with valid Class A allowlist.json (empty toolchains), Class A policy.json, Class B settings.json, and non-versioned native vendor IDE JSON files (.claude/settings.json, .vscode/settings.json, .cursor/hooks.json).
 * Act:     call validateBaselineAssets() on the port bound to the in-memory substitute and harnessSchemaGuardPort.
 * Assert:  result is a ValidatedBaselineGuardAssets record with emptyClassAAllowlistToolchainsAttested: true, validated allowlist/scopePolicy/orchestrateSettings payloads, and zero write/delete/prune calls.
 */
test("validateBaselineAssets succeeds with valid baselines, excludes vendor IDE JSON, and mutates nothing", async () => {
  // Arrange
  let writeOrDeleteCalls = 0;
  const substitute = createSeededFilesystemPort([
    {
      kind: "text-file",
      relativePath: ".agent/terminal-guard/allowlist.json",
      content: VALID_ALLOWLIST_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".agent/scope-guard/policy.json",
      content: VALID_POLICY_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".agent/orchestrate/settings.json",
      content: VALID_SETTINGS_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".claude/settings.json",
      content: '{"permissions":{"allow":["Read"]}}',
    },
    {
      kind: "text-file",
      relativePath: ".vscode/settings.json",
      content: '{"editor.formatOnSave":true}',
    },
    {
      kind: "text-file",
      relativePath: ".cursor/hooks.json",
      content: '{"hooks":[]}',
    },
  ]);
  const readOnlySpyPort: FilesystemPort = {
    ...substitute,
    writeTextAtomic: async (input) => {
      writeOrDeleteCalls += 1;
      return substitute.writeTextAtomic(input);
    },
    deleteFile: async (input) => {
      writeOrDeleteCalls += 1;
      return substitute.deleteFile(input);
    },
    pruneEmptyDirectories: async (input) => {
      writeOrDeleteCalls += 1;
      return substitute.pruneEmptyDirectories(input);
    },
  };
  const port = createGuardConfigAssetsPort({
    filesystemPort: readOnlySpyPort,
    harnessSchemaGuardPort,
  });

  // Act
  const result = await port.validateBaselineAssets();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), false);
  if (isOverlayMergeError(result)) {
    assert.fail("Expected validated baseline assets");
  }
  assert.strictEqual(writeOrDeleteCalls, 0);
  assert.strictEqual(Object.isFrozen(result), true);
  assert.strictEqual(result.emptyClassAAllowlistToolchainsAttested, true);
  assert.strictEqual(
    result.allowlist.kind,
    ".agent/terminal-guard/allowlist.json",
  );
  assert.strictEqual(
    result.allowlist.schema_version,
    SUPPORTED_HARNESS_SCHEMA_VERSION,
  );
  assert.deepStrictEqual(result.allowlist.fields["toolchains"], {});
  assert.strictEqual(result.scopePolicy.kind, ".agent/scope-guard/policy.json");
  assert.strictEqual(
    result.orchestrateSettings.kind,
    ".agent/orchestrate/settings.json",
  );
  assert.deepStrictEqual(
    [...result.inventory.excludedVendorIdeJsonPatterns],
    [...EXCLUDED_VENDOR_IDE_JSON_PATTERNS],
  );
}); // validateBaselineAssets succeeds with valid baselines, excludes vendor IDE JSON, and mutates nothing

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-MISSING-OR-UNREADABLE
 * Contract: missing required baseline file fails closed with preEffectFailure, missing-required-baseline, exact repo-relative path, preserved source Error, and no CLI exit 3 claim.
 * Arrange: an in-memory FilesystemPort substitute seeded with allowlist.json and settings.json while omitting .agent/scope-guard/policy.json.
 * Act:     call validateBaselineAssets().
 * Assert:  result is an OverlayMergeError with disposition preEffectFailure, detail missing-required-baseline, path .agent/scope-guard/policy.json, Error source, and no exitCode property or exit 3 claim.
 */
test("validateBaselineAssets refuses a missing required baseline file fail-closed", async () => {
  // Arrange
  const filesystemPort = createSeededFilesystemPort([
    {
      kind: "text-file",
      relativePath: ".agent/terminal-guard/allowlist.json",
      content: VALID_ALLOWLIST_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".agent/orchestrate/settings.json",
      content: VALID_SETTINGS_JSON,
    },
  ]);
  const port = createGuardConfigAssetsPort({
    filesystemPort,
    harnessSchemaGuardPort,
  });

  // Act
  const result = await port.validateBaselineAssets();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    assert.fail("Expected OverlayMergeError");
  }
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ".agent/scope-guard/policy.json");
  assert.strictEqual(result.source instanceof Error, true);
  assert.strictEqual(Object.hasOwn(result, "exitCode"), false);
  assert.strictEqual(/exit\s*3/i.test(result.message), false);
}); // validateBaselineAssets refuses a missing required baseline file fail-closed

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-MISSING-OR-UNREADABLE
 * Contract: unreadable baseline file (permission-denied, io-error, or exceeding maxFileBytes) fails closed with preEffectFailure and unreadable-config-input.
 * Arrange: in-memory FilesystemPort substitutes configured with a permission-denied outer-edge refusal and with a tight maxFileBytes limit exceeded by settings.json.
 * Act:     call validateBaselineAssets() on both substitutes.
 * Assert:  both return OverlayMergeError with disposition preEffectFailure, detail unreadable-config-input, exact offending path, and preserved source Error.
 */
test("validateBaselineAssets refuses unreadable or oversized baseline files fail-closed", async () => {
  // Arrange
  const permissionDeniedPort = createGuardConfigAssetsPort({
    filesystemPort: createSeededFilesystemPort(
      [
        {
          kind: "text-file",
          relativePath: ".agent/terminal-guard/allowlist.json",
          content: VALID_ALLOWLIST_JSON,
        },
        {
          kind: "text-file",
          relativePath: ".agent/scope-guard/policy.json",
          content: VALID_POLICY_JSON,
        },
        {
          kind: "text-file",
          relativePath: ".agent/orchestrate/settings.json",
          content: VALID_SETTINGS_JSON,
        },
      ],
      {
        outerEdgeRefusals: [
          {
            disposition: "permission-denied",
            operation: "readText",
            relativePath: ".agent/orchestrate/settings.json",
            message: "EACCES reading settings.json",
          },
        ],
      },
    ),
    harnessSchemaGuardPort,
  });
  const oversizedPort = createGuardConfigAssetsPort({
    filesystemPort: createSeededFilesystemPort(
      [
        {
          kind: "text-file",
          relativePath: ".agent/terminal-guard/allowlist.json",
          content: VALID_ALLOWLIST_JSON,
        },
        {
          kind: "text-file",
          relativePath: ".agent/scope-guard/policy.json",
          content: VALID_POLICY_JSON,
        },
        {
          kind: "text-file",
          relativePath: ".agent/orchestrate/settings.json",
          content: JSON.stringify({
            schema_version: 1,
            padding: "x".repeat(512),
          }),
        },
      ],
      { maxFileBytes: 256 },
    ),
    harnessSchemaGuardPort,
  });

  // Act
  const deniedResult = await permissionDeniedPort.validateBaselineAssets();
  const oversizedResult = await oversizedPort.validateBaselineAssets();

  // Assert
  assert.strictEqual(isOverlayMergeError(deniedResult), true);
  assert.strictEqual(isOverlayMergeError(oversizedResult), true);
  if (
    !isOverlayMergeError(deniedResult) ||
    !isOverlayMergeError(oversizedResult)
  ) {
    assert.fail("Expected OverlayMergeError for both unreadable cases");
  }
  assert.strictEqual(deniedResult.disposition, "preEffectFailure");
  assert.strictEqual(deniedResult.detail, "unreadable-config-input");
  assert.strictEqual(deniedResult.path, ".agent/orchestrate/settings.json");
  assert.strictEqual(deniedResult.source instanceof Error, true);
  assert.strictEqual(oversizedResult.disposition, "preEffectFailure");
  assert.strictEqual(oversizedResult.detail, "unreadable-config-input");
  assert.strictEqual(oversizedResult.path, ".agent/orchestrate/settings.json");
  assert.strictEqual(oversizedResult.source instanceof Error, true);
}); // validateBaselineAssets refuses unreadable or oversized baseline files fail-closed

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-MISSING-OR-UNREADABLE
 * Contract: a required baseline path escaping targetRoot via symlink fails closed with valueRefusal and invalid-or-escaping-config-path.
 * Arrange: an in-memory FilesystemPort substitute where .agent/terminal-guard/allowlist.json is a symlink pointing outside targetRoot.
 * Act:     call validateBaselineAssets().
 * Assert:  result is an OverlayMergeError with disposition valueRefusal, detail invalid-or-escaping-config-path, path .agent/terminal-guard/allowlist.json, and preserved source Error.
 */
test("validateBaselineAssets refuses a baseline symlink escaping targetRoot", async () => {
  // Arrange
  const filesystemPort = createSeededFilesystemPort([
    {
      kind: "symlink",
      relativePath: ".agent/terminal-guard/allowlist.json",
      linkTarget: "../../../outside-allowlist.json",
    },
    {
      kind: "text-file",
      relativePath: ".agent/scope-guard/policy.json",
      content: VALID_POLICY_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".agent/orchestrate/settings.json",
      content: VALID_SETTINGS_JSON,
    },
  ]);
  const port = createGuardConfigAssetsPort({
    filesystemPort,
    harnessSchemaGuardPort,
  });

  // Act
  const result = await port.validateBaselineAssets();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    assert.fail("Expected OverlayMergeError");
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "invalid-or-escaping-config-path");
  assert.strictEqual(result.path, ".agent/terminal-guard/allowlist.json");
  assert.strictEqual(result.source instanceof Error, true);
}); // validateBaselineAssets refuses a baseline symlink escaping targetRoot

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-SCHEMA-REFUSAL
 * Contract: malformed JSON, missing schema_version, non-integer schema_version, unsupported schema_version, and schema-shape violations fail closed with valueRefusal and preserved HarnessSchemaGuardError cause.
 * Arrange: five in-memory FilesystemPort substitutes each corrupting .agent/scope-guard/policy.json with one of the five schema refusal classes.
 * Act:     call validateBaselineAssets() for each corrupted substitute.
 * Assert:  each returns OverlayMergeError with disposition valueRefusal, matching closed detail, path .agent/scope-guard/policy.json, preserved schemaGuardError, and no CLI exit 3 claim.
 */
test("validateBaselineAssets refuses malformed JSON, invalid schema_version, and schema-shape violations", async () => {
  // Arrange
  const cases: readonly {
    readonly policyContent: string;
    readonly expectedDetail:
      | "malformed-or-non-declarative-json"
      | "missing-schema-version"
      | "non-integer-schema-version"
      | "unsupported-schema-version"
      | "schema-shape-violation";
  }[] = [
    {
      policyContent: "export default { schema_version: 1, roles: {} };",
      expectedDetail: "malformed-or-non-declarative-json",
    },
    {
      policyContent: JSON.stringify({ roles: {} }),
      expectedDetail: "missing-schema-version",
    },
    {
      policyContent: JSON.stringify({ schema_version: "1", roles: {} }),
      expectedDetail: "non-integer-schema-version",
    },
    {
      policyContent: JSON.stringify({ schema_version: 2, roles: {} }),
      expectedDetail: "unsupported-schema-version",
    },
    {
      policyContent: JSON.stringify({ schema_version: 1 }),
      expectedDetail: "schema-shape-violation",
    },
  ];

  // Act & Assert
  for (const testCase of cases) {
    // Arrange
    const filesystemPort = createSeededFilesystemPort([
      {
        kind: "text-file",
        relativePath: ".agent/terminal-guard/allowlist.json",
        content: VALID_ALLOWLIST_JSON,
      },
      {
        kind: "text-file",
        relativePath: ".agent/scope-guard/policy.json",
        content: testCase.policyContent,
      },
      {
        kind: "text-file",
        relativePath: ".agent/orchestrate/settings.json",
        content: VALID_SETTINGS_JSON,
      },
    ]);
    const port = createGuardConfigAssetsPort({
      filesystemPort,
      harnessSchemaGuardPort,
    });

    // Act
    const result = await port.validateBaselineAssets();

    // Assert
    assert.strictEqual(isOverlayMergeError(result), true);
    if (!isOverlayMergeError(result)) {
      assert.fail(`Expected OverlayMergeError for ${testCase.expectedDetail}`);
    }
    assert.strictEqual(result.disposition, "valueRefusal");
    assert.strictEqual(result.detail, testCase.expectedDetail);
    assert.strictEqual(result.path, ".agent/scope-guard/policy.json");
    assert.strictEqual(result.schemaGuardError !== undefined, true);
    assert.strictEqual(Object.hasOwn(result, "exitCode"), false);
    assert.strictEqual(/exit\s*3/i.test(result.message), false);
  }
}); // validateBaselineAssets refuses malformed JSON, invalid schema_version, and schema-shape violations

/**
 * Covers: REQ-M2-GOE-04, BRANCH-ASSETS-NON-EMPTY-CLASS-A-TOOLCHAINS
 * Contract: distributed Class A .agent/terminal-guard/allowlist.json carrying any repo-specific entry in toolchains fails closed with valueRefusal naming .agent/terminal-guard/allowlist.json and the non-empty toolchains violation without claiming CLI exit 3.
 * Arrange: an in-memory FilesystemPort substitute where .agent/terminal-guard/allowlist.json has schema_version: 1 and a non-empty toolchains map, alongside valid policy.json and settings.json.
 * Act:     call validateBaselineAssets().
 * Assert:  result is an OverlayMergeError with disposition valueRefusal, detail schema-shape-violation, path .agent/terminal-guard/allowlist.json, message naming allowlist.json and toolchains, and no exitCode or exit 3 claim.
 */
test("validateBaselineAssets refuses non-empty repo-specific toolchains in Class A allowlist.json", async () => {
  // Arrange
  const filesystemPort = createSeededFilesystemPort([
    {
      kind: "text-file",
      relativePath: ".agent/terminal-guard/allowlist.json",
      content: JSON.stringify({
        schema_version: 1,
        toolchains: {
          typescript: { test: ["node --test"] },
        },
        allow: ["@test"],
      }),
    },
    {
      kind: "text-file",
      relativePath: ".agent/scope-guard/policy.json",
      content: VALID_POLICY_JSON,
    },
    {
      kind: "text-file",
      relativePath: ".agent/orchestrate/settings.json",
      content: VALID_SETTINGS_JSON,
    },
  ]);
  const port = createGuardConfigAssetsPort({
    filesystemPort,
    harnessSchemaGuardPort,
  });

  // Act
  const result = await port.validateBaselineAssets();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    assert.fail("Expected OverlayMergeError for non-empty Class A toolchains");
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "schema-shape-violation");
  assert.strictEqual(result.path, ".agent/terminal-guard/allowlist.json");
  assert.match(result.message, /allowlist\.json/);
  assert.match(result.message, /toolchains/);
  assert.strictEqual(Object.hasOwn(result, "exitCode"), false);
  assert.strictEqual(/exit\s*3/i.test(result.message), false);
}); // validateBaselineAssets refuses non-empty repo-specific toolchains in Class A allowlist.json
