import assert from "node:assert/strict";
import {
  buildInMemoryFilesystemOuterEdgeRefusal,
  buildInMemoryFilesystemPortSubstituteConfig,
  buildInMemoryFilesystemSeedSymlinkEntry,
  buildInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.mock.ts";
import {
  createInMemoryFilesystemPortSubstitute,
  runFilesystemPortContractSuite,
} from "./filesystemPortSubstitute.ts";

/**
 * Covers: REQ-M1-FS-04, BRANCH-CONTRACT-SUITE-VERIFY
 * Contract: runFilesystemPortContractSuite verifies every FilesystemPort invariant over the stateful in-memory substitute, including symlink escape, maxFileBytes refusal, and configured permission-denied and io-error outer-edge refusals.
 * Arrange: supply fixture factories creating fresh stateful in-memory substitutes with a symlink escape, an oversized file, and outer-edge refusal configurations.
 * Act:     invoke runFilesystemPortContractSuite with those factories.
 * Assert:  all registered node --test contract subtests pass without violation.
 */
runFilesystemPortContractSuite({
  suiteName: "in-memory FilesystemPort substitute contract suite",
  createPort: () => {
    const outcome = createInMemoryFilesystemPortSubstitute(
      buildInMemoryFilesystemPortSubstituteConfig({
        targetRoot: "/workspace/contract-fixture",
        maxFileBytes: 64,
        entries: [
          buildInMemoryFilesystemSeedSymlinkEntry({
            relativePath: "links/escape-outside",
            linkTarget: "../../outside-target-root.txt",
          }),
          buildInMemoryFilesystemSeedTextFileEntry({
            relativePath: "fixtures/oversized.txt",
            content: "x".repeat(128),
          }),
        ],
      }),
    );
    if (!outcome.ok) {
      throw outcome.source;
    }
    assert.equal(outcome.ok, true);
    return {
      port: outcome.port,
      symlinkEscapePath: "links/escape-outside",
      oversizedFilePath: "fixtures/oversized.txt",
    };
  },
  createPermissionDeniedPort: () => {
    const baseRefusal = buildInMemoryFilesystemOuterEdgeRefusal({
      disposition: "permission-denied",
      message: "configured outer-edge permission-denied refusal",
    });
    const globalRefusal = {
      disposition: baseRefusal.disposition,
      message: baseRefusal.message ?? "configured permission-denied refusal",
    };
    const outcome = createInMemoryFilesystemPortSubstitute(
      buildInMemoryFilesystemPortSubstituteConfig({
        targetRoot: "/workspace/contract-permission-denied",
        maxFileBytes: 64,
        entries: [],
        outerEdgeRefusals: [globalRefusal],
      }),
    );
    if (!outcome.ok) {
      throw outcome.source;
    }
    assert.equal(outcome.ok, true);
    return { port: outcome.port };
  },
  createIoErrorPort: () => {
    const baseRefusal = buildInMemoryFilesystemOuterEdgeRefusal({
      disposition: "io-error",
      message: "configured outer-edge io-error refusal",
    });
    const globalRefusal = {
      disposition: baseRefusal.disposition,
      message: baseRefusal.message ?? "configured io-error refusal",
    };
    const outcome = createInMemoryFilesystemPortSubstitute(
      buildInMemoryFilesystemPortSubstituteConfig({
        targetRoot: "/workspace/contract-io-error",
        maxFileBytes: 64,
        entries: [],
        outerEdgeRefusals: [globalRefusal],
      }),
    );
    if (!outcome.ok) {
      throw outcome.source;
    }
    assert.equal(outcome.ok, true);
    return { port: outcome.port };
  },
});
