import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { isConsumerVerifyRefusalError } from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import { isLockfileDigestAndExtraFileVerifySuccess } from "./lockfileDigestAndExtraFileVerifier.guard.ts";
import type { LockfileDigestAndExtraFileVerifierDeps } from "./lockfileDigestAndExtraFileVerifier.interface.ts";
import { verifyLockfileDigestAndExtraFiles } from "./lockfileDigestAndExtraFileVerifier.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

function buildDeps(
  entries: readonly InMemoryFilesystemSeedEntry[],
  outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[],
): LockfileDigestAndExtraFileVerifierDeps {
  const substitute = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer",
    maxFileBytes: 65_536,
    evaluationContext: "consumer-repo",
    entries,
    ...(outerEdgeRefusals !== undefined ? { outerEdgeRefusals } : {}),
  });
  if (!substitute.ok) {
    throw new Error(`Substitute failed: ${substitute.message}`);
  }
  return {
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    filesystemPort: substitute.port,
  };
}

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03 | Contract: conformant consumer repository with CRLF/LF equivalence and writable files passes with zero findings. */
test("conformant lockfile and config pass with LF-normalized digests regardless of readonly bit", async () => {
  const docContent = "# Index\nLine two\n";
  const docContentCrlf = "# Index\r\nLine two\r\n";
  const gitignoreInner = ".agent/worktrees/\n";
  const lockJson = JSON.stringify({
    schema_version: 1,
    class_a: {
      "docs/agents/index.md": sha(docContent),
    },
    class_b: {
      ".gitignore": sha(gitignoreInner),
    },
  });
  const configJson = JSON.stringify({
    schema_version: 1,
    version: "0.1.0",
  });
  const deps = buildDeps([
    {
      kind: "text-file",
      relativePath: ".paynless.lock.json",
      content: lockJson,
    },
    { kind: "text-file", relativePath: ".paynless.json", content: configJson },
    {
      kind: "text-file",
      relativePath: "docs/agents/index.md",
      content: docContentCrlf,
      readonly: false,
    },
  ]);

  const result = await verifyLockfileDigestAndExtraFiles(deps, {}, {});
  assert(isLockfileDigestAndExtraFileVerifySuccess(result));
  assert.strictEqual(result.schemaRefusalFindings.length, 0);
  assert.strictEqual(result.driftFindings.length, 0);
  assert.strictEqual(result.expectedGitignoreSha256, sha(gitignoreInner));
}); // conformant lockfile and config pass with LF-normalized digests regardless of readonly bit

/** Covers: REQ-M4-CVC-01 | Contract: missing, corrupt, or unknown schema_version on .paynless.lock.json or .paynless.json yields schemaRefusalFindings. */
test("missing or unsupported schema_version on lockfile or config yields schemaRefusalFindings", async () => {
  const missingResult = await verifyLockfileDigestAndExtraFiles(
    buildDeps([]),
    {},
    {},
  );
  assert(isLockfileDigestAndExtraFileVerifySuccess(missingResult));
  assert.deepStrictEqual(
    missingResult.schemaRefusalFindings.map((f) => [f.kind, f.path]),
    [
      ["missing-paynless-config", ".paynless.json"],
      ["missing-lockfile", ".paynless.lock.json"],
    ],
  );

  const badVersionResult = await verifyLockfileDigestAndExtraFiles(
    buildDeps([
      {
        kind: "text-file",
        relativePath: ".paynless.lock.json",
        content: JSON.stringify({
          schema_version: 99,
          class_a: {},
          class_b: {},
        }),
      },
      {
        kind: "text-file",
        relativePath: ".paynless.json",
        content: "{not valid json",
      },
    ]),
    {},
    {},
  );
  assert(isLockfileDigestAndExtraFileVerifySuccess(badVersionResult));
  assert.deepStrictEqual(
    badVersionResult.schemaRefusalFindings.map((f) => [f.kind, f.path]),
    [
      ["invalid-paynless-config-schema", ".paynless.json"],
      ["invalid-lockfile-schema", ".paynless.lock.json"],
    ],
  );
}); // missing or unsupported schema_version on lockfile or config yields schemaRefusalFindings

/** Covers: REQ-M4-CVC-02, REQ-M4-CVC-03 | Contract: modified managed file, missing managed file, and extra unlisted file in dedicated Class A dir are all reported. */
test("modified, missing, and extra unlisted files in dedicated Class A dirs are reported as drift", async () => {
  const expectedIndex = "# Expected\n";
  const expectedTemplate = "# Template\n";
  const lockJson = JSON.stringify({
    schema_version: 1,
    class_a: {
      "docs/agents/index.md": sha(expectedIndex),
      "docs/templates/plan.md": sha(expectedTemplate),
    },
    class_b: {},
  });
  const configJson = JSON.stringify({ schema_version: 1, version: "0.1.0" });
  const deps = buildDeps([
    {
      kind: "text-file",
      relativePath: ".paynless.lock.json",
      content: lockJson,
    },
    { kind: "text-file", relativePath: ".paynless.json", content: configJson },
    {
      kind: "text-file",
      relativePath: "docs/agents/index.md",
      content: "# Tampered\n",
    },
    {
      kind: "text-file",
      relativePath: ".cursor/rules/extra-rule.mdc",
      content: "# Extra unlisted\n",
    },
  ]);

  const result = await verifyLockfileDigestAndExtraFiles(deps, {}, {});
  assert(isLockfileDigestAndExtraFileVerifySuccess(result));
  assert.strictEqual(result.schemaRefusalFindings.length, 0);
  assert.deepStrictEqual(
    result.driftFindings.map((f) => [f.kind, f.path]),
    [
      ["extra-unlisted-file", ".cursor/rules/extra-rule.mdc"],
      ["modified-managed-file", "docs/agents/index.md"],
      ["missing-managed-file", "docs/templates/plan.md"],
    ],
  );
}); // modified, missing, and extra unlisted files in dedicated Class A dirs are reported as drift

/** Covers: REQ-M4-CVC-01 | Contract: malformed params/payload and port read failures return ConsumerVerifyRefusalError without throwing. */
test("malformed inputs and port read failures return ConsumerVerifyRefusalError", async () => {
  const deps = buildDeps([]);
  const badParams = await verifyLockfileDigestAndExtraFiles(deps, null, {});
  assert(isConsumerVerifyRefusalError(badParams));
  assert.strictEqual(badParams.detail, "invalid-input");
  assert.strictEqual(badParams.path, "params");

  const badPayload = await verifyLockfileDigestAndExtraFiles(
    deps,
    {},
    { a: 1 },
  );
  assert(isConsumerVerifyRefusalError(badPayload));
  assert.strictEqual(badPayload.detail, "invalid-input");
  assert.strictEqual(badPayload.path, "payload");

  const deniedDeps = buildDeps(
    [
      {
        kind: "text-file",
        relativePath: ".paynless.lock.json",
        content: "{}",
      },
    ],
    [
      {
        disposition: "permission-denied",
        operation: "readText",
        relativePath: ".paynless.lock.json",
        message: "EACCES reading lockfile",
      },
    ],
  );
  const denied = await verifyLockfileDigestAndExtraFiles(deniedDeps, {}, {});
  assert(isConsumerVerifyRefusalError(denied));
  assert.strictEqual(denied.disposition, "preEffectFailure");
  assert.strictEqual(denied.detail, "injected-port-pre-effect-failure");
}); // malformed inputs and port read failures return ConsumerVerifyRefusalError
