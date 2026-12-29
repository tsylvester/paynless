import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { isConsumerVerifyRefusalError } from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import { isGitignoreBlockIntegrityVerifySuccess } from "./gitignoreBlockIntegrityVerifier.guard.ts";
import type { GitignoreBlockIntegrityVerifierDeps } from "./gitignoreBlockIntegrityVerifier.interface.ts";
import { verifyGitignoreBlockIntegrity } from "./gitignoreBlockIntegrityVerifier.ts";

function sha(content: string): string {
  return digestAndFragmentPort.computeLfSha256({}, { content }).sha256Hex;
}

function buildDeps(
  entries: readonly InMemoryFilesystemSeedEntry[],
  outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[],
): GitignoreBlockIntegrityVerifierDeps {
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
    digestAndFragmentPort,
    filesystemPort: substitute.port,
  };
}

/** Covers: REQ-M4-CVC-04 | Contract: custom lines outside managed markers are ignored when inner block matches expected digest. */
test("custom lines outside managed markers are ignored when inner block matches", async () => {
  const inner = ".agent/worktrees/\n.agent/nextest-measure/";
  const content = [
    "# Consumer custom ignore rules",
    "dist/",
    "node_modules/",
    "# >>> paynless managed",
    inner,
    "# <<< paynless managed",
    ".env.local",
    "custom-cache/",
    "",
  ].join("\n");

  const result = await verifyGitignoreBlockIntegrity(
    buildDeps([{ kind: "text-file", relativePath: ".gitignore", content }]),
    {},
    { expectedManagedBlockSha256: sha(inner) },
  );
  assert(isGitignoreBlockIntegrityVerifySuccess(result));
  assert.strictEqual(result.findings.length, 0);
}); // custom lines outside managed markers are ignored when inner block matches

/** Covers: REQ-M4-CVC-04 | Contract: missing .gitignore, missing/malformed markers, and drifted inner block produce exact drift findings. */
test("missing, malformed, and drifted .gitignore blocks are reported accurately", async () => {
  const missing = await verifyGitignoreBlockIntegrity(buildDeps([]), {}, {});
  assert(isGitignoreBlockIntegrityVerifySuccess(missing));
  assert.deepStrictEqual(
    missing.findings.map((f) => [f.kind, f.path]),
    [["gitignore-missing", ".gitignore"]],
  );

  const malformed = await verifyGitignoreBlockIntegrity(
    buildDeps([
      {
        kind: "text-file",
        relativePath: ".gitignore",
        content: "# >>> paynless managed\n.agent/worktrees/\n",
      },
    ]),
    {},
    {},
  );
  assert(isGitignoreBlockIntegrityVerifySuccess(malformed));
  assert.deepStrictEqual(
    malformed.findings.map((f) => [f.kind, f.path]),
    [["gitignore-malformed-block", ".gitignore"]],
  );

  const drifted = await verifyGitignoreBlockIntegrity(
    buildDeps([
      {
        kind: "text-file",
        relativePath: ".gitignore",
        content:
          "custom/\n# >>> paynless managed\n.agent/tampered/\n# <<< paynless managed\n",
      },
    ]),
    {},
    { expectedManagedBlockSha256: sha(".agent/worktrees/") },
  );
  assert(isGitignoreBlockIntegrityVerifySuccess(drifted));
  assert.deepStrictEqual(
    drifted.findings.map((f) => [f.kind, f.path]),
    [["gitignore-block-drift", ".gitignore"]],
  );
  assert.strictEqual(
    drifted.findings[0]?.expectedSha256,
    sha(".agent/worktrees/"),
  );
  assert.strictEqual(
    drifted.findings[0]?.actualSha256,
    sha(".agent/tampered/"),
  );
}); // missing, malformed, and drifted .gitignore blocks are reported accurately

/** Covers: REQ-M4-CVC-04 | Contract: malformed inputs and port read failures return ConsumerVerifyRefusalError without throwing. */
test("malformed inputs and filesystem errors return ConsumerVerifyRefusalError", async () => {
  const deps = buildDeps([]);
  const badParams = await verifyGitignoreBlockIntegrity(deps, "bad", {});
  assert(isConsumerVerifyRefusalError(badParams));
  assert.strictEqual(badParams.detail, "invalid-input");

  const badPayload = await verifyGitignoreBlockIntegrity(
    deps,
    {},
    {
      expectedManagedBlockSha256: "not-hex",
    },
  );
  assert(isConsumerVerifyRefusalError(badPayload));
  assert.strictEqual(badPayload.detail, "invalid-input");

  const ioErr = await verifyGitignoreBlockIntegrity(
    buildDeps(
      [{ kind: "text-file", relativePath: ".gitignore", content: "" }],
      [
        {
          disposition: "io-error",
          operation: "readText",
          relativePath: ".gitignore",
          message: "EIO reading .gitignore",
        },
      ],
    ),
    {},
    {},
  );
  assert(isConsumerVerifyRefusalError(ioErr));
  assert.strictEqual(ioErr.disposition, "preEffectFailure");
  assert.strictEqual(ioErr.detail, "injected-port-pre-effect-failure");
}); // malformed inputs and filesystem errors return ConsumerVerifyRefusalError
