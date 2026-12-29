import assert from "node:assert/strict";
import { test } from "node:test";
import { isGitMetadataPort } from "../gitMetadataPort/gitMetadataPort.ts";
import { isGitMetadataFailure } from "../gitMetadataTypes/gitMetadataTypes.ts";
import {
  buildGitCheckWorktreeCleanlinessInput,
  buildGitGetHeadCommitAndTagsInput,
  buildGitListSpecTagsInput,
  buildGitSpecReleaseTag,
} from "../gitMetadataTypes/gitMetadataTypes.mock.ts";
import {
  buildInMemoryGitMetadataOuterEdgeRefusal,
  buildInMemoryGitMetadataPortSubstituteConfig,
} from "./gitMetadataPortSubstitute.mock.ts";
import {
  GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  createInMemoryGitMetadataPortSubstitute,
  isGitMetadataOuterEdgeRefusalDisposition,
  runGitMetadataPortContractSuite,
} from "./gitMetadataPortSubstitute.ts";

const SHA_UNTAGGED = "1111111111111111111111111111111111111111";
const SHA_TAGGED = "2222222222222222222222222222222222222222";
const SHA_OLDER = "3333333333333333333333333333333333333333";

/**
 * Covers: REQ-M3-GM-04
 * Contract: GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS declares the exact five outer-edge refusal dispositions in canonical order with no duplicates.
 * Arrange: read GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS from the folder module root.
 * Act:     build a Set over the tuple and verify each member with isGitMetadataOuterEdgeRefusalDisposition.
 * Assert:  the tuple matches the canonical sequence, has zero duplicates, and every member passes the guard.
 */
test("GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS declares five unique canonical dispositions", () => {
  // Arrange
  const dispositions = GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS;

  // Act
  const unique = new Set(dispositions);

  // Assert
  assert.deepEqual(
    [...dispositions],
    [
      "git-unavailable",
      "not-a-git-repo",
      "timeout",
      "output-bound-exceeded",
      "io-failure",
    ],
  );
  assert.equal(unique.size, dispositions.length);
  assert.equal(
    dispositions.every((d) => isGitMetadataOuterEdgeRefusalDisposition(d)),
    true,
  );
}); // GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS declares five unique canonical dispositions

/**
 * Covers: REQ-M3-GM-04, BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE
 * Contract: createInMemoryGitMetadataPortSubstitute rejects invalid targetRoot, non-positive or non-safe-integer timeoutMs/maxOutputBytes, invalid headCommitSha, and malformed specTags with invalid-target-root and an opaque Error source.
 * Arrange: build invalid configs covering empty/relative/NUL/traversal targetRoot, invalid bounds, bad HEAD SHA, and malformed spec tag.
 * Act:     invoke createInMemoryGitMetadataPortSubstitute on each invalid configuration.
 * Assert:  every call returns ok: false with disposition invalid-target-root and source instanceof Error.
 */
test("createInMemoryGitMetadataPortSubstitute rejects invalid initial states", () => {
  // Arrange
  const invalidConfigs = [
    buildInMemoryGitMetadataPortSubstituteConfig({ targetRoot: "" }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      targetRoot: "relative/repo",
    }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      targetRoot: "/workspace/bad\0root",
    }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      targetRoot: "/workspace/../escape",
    }),
    buildInMemoryGitMetadataPortSubstituteConfig({ timeoutMs: 0 }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      timeoutMs: Number.POSITIVE_INFINITY,
    }),
    buildInMemoryGitMetadataPortSubstituteConfig({ maxOutputBytes: 0 }),
    buildInMemoryGitMetadataPortSubstituteConfig({ maxOutputBytes: 12.5 }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      headCommitSha: "NOT-A-VALID-SHA",
    }),
    buildInMemoryGitMetadataPortSubstituteConfig({
      specTags: [
        {
          specId: "paynless-harness",
          version: "1.0.0+dev",
          tagName: "spec/paynless-harness/v1.0.0+dev",
          commitSha: SHA_TAGGED,
        },
      ],
    }),
  ];

  // Act & Assert
  for (const config of invalidConfigs) {
    const outcome = createInMemoryGitMetadataPortSubstitute(config);
    assert.equal(outcome.ok, false);
    assert.equal(isGitMetadataFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
}); // createInMemoryGitMetadataPortSubstitute rejects invalid initial states

/**
 * Covers: REQ-M3-GM-04, BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE
 * Contract: createInMemoryGitMetadataPortSubstitute and substitute port methods reject malformed runtime inputs (null, undefined, non-object, invalid option types, empty specId) with invalid-target-root without throwing TypeError.
 * Arrange: construct malformed config values and a valid substitute port alongside malformed inputs for all three port methods.
 * Act:     invoke createInMemoryGitMetadataPortSubstitute and each substitute method with malformed runtime values.
 * Assert:  every call resolves or returns ok: false with disposition invalid-target-root and source instanceof Error.
 */
test("guard-on-entry rejects malformed runtime config and method inputs without throwing", async () => {
  // Arrange
  const malformedConfigs: unknown[] = [
    null,
    undefined,
    "not-an-object",
    42,
    [],
  ];

  // Act & Assert (constructor)
  for (const malformed of malformedConfigs) {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      malformed as Parameters<
        typeof createInMemoryGitMetadataPortSubstitute
      >[0],
    );
    assert.equal(outcome.ok, false);
    assert.equal(isGitMetadataFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
      assert.equal(outcome.source instanceof Error, true);
    }
  }

  const init = createInMemoryGitMetadataPortSubstitute(
    buildInMemoryGitMetadataPortSubstituteConfig(),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;

  // Act & Assert (methods)
  const methodOutcomes = [
    await init.port.checkWorktreeCleanliness(null as never),
    await init.port.checkWorktreeCleanliness(undefined as never),
    await init.port.checkWorktreeCleanliness({
      includeUntracked: "yes",
    } as never),
    await init.port.getHeadCommitAndTags(null as never),
    await init.port.getHeadCommitAndTags(undefined as never),
    await init.port.getHeadCommitAndTags({ tagPrefix: 123 } as never),
    await init.port.listSpecTags(null as never),
    await init.port.listSpecTags(undefined as never),
    await init.port.listSpecTags({ specId: "" }),
  ];

  for (const outcome of methodOutcomes) {
    assert.equal(outcome.ok, false);
    assert.equal(isGitMetadataFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
}); // guard-on-entry rejects malformed runtime config and method inputs without throwing

/**
 * Covers: REQ-M3-GM-04, BRANCH-SUBSTITUTE-INITIALIZED, BRANCH-CLEANLINESS-SUCCESS, BRANCH-HEAD-SUCCESS, BRANCH-LIST-SPEC-TAGS-SUCCESS
 * Contract: createInMemoryGitMetadataPortSubstitute snapshots initial state without aliasing caller arrays and returns deterministically sorted dirty paths, HEAD exact tags, and filtered spec release tags.
 * Arrange: initialize a substitute with unsorted dirtyPaths, headExactTags, and multi-spec specTags, then mutate caller arrays.
 * Act:     invoke checkWorktreeCleanliness, getHeadCommitAndTags, and listSpecTags (unfiltered and filtered by specId).
 * Assert:  initialization returns a valid GitMetadataPort whose operations return snapshotted, deterministically sorted results unaffected by caller array mutation.
 */
test("createInMemoryGitMetadataPortSubstitute snapshots state and serves sorted metadata", async () => {
  // Arrange
  const dirtyPaths = ["specs/z.md", "specs/a.md"];
  const headExactTags = [
    "spec/zeta/v1.0.0",
    "release/2026",
    "spec/alpha/v2.1.0",
  ];
  const tagZeta = buildGitSpecReleaseTag({
    specId: "zeta",
    version: "1.0.0",
    commitSha: SHA_TAGGED,
  });
  const tagAlpha = buildGitSpecReleaseTag({
    specId: "alpha",
    version: "2.1.0",
    commitSha: SHA_TAGGED,
  });
  const tagAlphaOld = buildGitSpecReleaseTag({
    specId: "alpha",
    version: "1.0.0",
    commitSha: SHA_OLDER,
  });
  const specTags = [tagZeta, tagAlpha, tagAlphaOld];

  const init = createInMemoryGitMetadataPortSubstitute(
    buildInMemoryGitMetadataPortSubstituteConfig({
      targetRoot: "/workspace/snapshot-git-repo",
      timeoutMs: 3_000,
      maxOutputBytes: 65_536,
      dirtyPaths,
      headCommitSha: SHA_TAGGED,
      headExactTags,
      specTags,
    }),
  );
  dirtyPaths.push("mutated.md");
  headExactTags.push("mutated-tag");
  specTags.pop();

  // Act
  assert.equal(init.ok, true);
  if (!init.ok) return;
  assert.equal(isGitMetadataPort(init.port), true);

  const cleanliness = await init.port.checkWorktreeCleanliness(
    buildGitCheckWorktreeCleanlinessInput(),
  );
  const headAll = await init.port.getHeadCommitAndTags({});
  const headSpecOnly = await init.port.getHeadCommitAndTags(
    buildGitGetHeadCommitAndTagsInput({ tagPrefix: "spec/" }),
  );
  const allSpecTags = await init.port.listSpecTags({});
  const alphaSpecTags = await init.port.listSpecTags(
    buildGitListSpecTagsInput({ specId: "alpha" }),
  );

  // Assert
  assert.equal(cleanliness.ok, true);
  if (cleanliness.ok) {
    assert.equal(cleanliness.clean, false);
    assert.deepEqual([...cleanliness.dirtyPaths], ["specs/a.md", "specs/z.md"]);
  }
  assert.equal(headAll.ok, true);
  if (headAll.ok) {
    assert.equal(headAll.commitSha, SHA_TAGGED);
    assert.deepEqual(
      [...headAll.exactTags],
      ["release/2026", "spec/alpha/v2.1.0", "spec/zeta/v1.0.0"],
    );
  }
  assert.equal(headSpecOnly.ok, true);
  if (headSpecOnly.ok) {
    assert.deepEqual(
      [...headSpecOnly.exactTags],
      ["spec/alpha/v2.1.0", "spec/zeta/v1.0.0"],
    );
  }
  assert.equal(allSpecTags.ok, true);
  if (allSpecTags.ok) {
    assert.deepEqual(
      allSpecTags.tags.map((t) => t.tagName),
      ["spec/alpha/v1.0.0", "spec/alpha/v2.1.0", "spec/zeta/v1.0.0"],
    );
  }
  assert.equal(alphaSpecTags.ok, true);
  if (alphaSpecTags.ok) {
    assert.deepEqual(
      alphaSpecTags.tags.map((t) => t.tagName),
      ["spec/alpha/v1.0.0", "spec/alpha/v2.1.0"],
    );
  }
}); // createInMemoryGitMetadataPortSubstitute snapshots state and serves sorted metadata

/**
 * Covers: REQ-M3-GM-04, BRANCH-CLEANLINESS-OUTER-REFUSAL, BRANCH-HEAD-OUTER-REFUSAL, BRANCH-LIST-SPEC-TAGS-OUTER-REFUSAL
 * Contract: Configured per-operation outer-edge refusals short-circuit checkWorktreeCleanliness, getHeadCommitAndTags, and listSpecTags with their configured disposition and opaque Error source.
 * Arrange: initialize a substitute with distinct per-operation outer-edge refusals (timeout, output-bound-exceeded, io-failure).
 * Act:     invoke each of the three operations on the substitute.
 * Assert:  each operation resolves with ok: false, its exact configured disposition, and source instanceof Error.
 */
test("configured per-operation outer-edge refusals short-circuit all three operations", async () => {
  // Arrange
  const init = createInMemoryGitMetadataPortSubstitute(
    buildInMemoryGitMetadataPortSubstituteConfig({
      outerEdgeRefusals: [
        buildInMemoryGitMetadataOuterEdgeRefusal({
          disposition: "timeout",
          operation: "checkWorktreeCleanliness",
          message: "status timed out",
        }),
        buildInMemoryGitMetadataOuterEdgeRefusal({
          disposition: "output-bound-exceeded",
          operation: "getHeadCommitAndTags",
          message: "tag output exceeded bound",
        }),
        buildInMemoryGitMetadataOuterEdgeRefusal({
          disposition: "io-failure",
          operation: "listSpecTags",
          message: "subprocess io failure",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;

  // Act
  const cleanliness = await init.port.checkWorktreeCleanliness({});
  const head = await init.port.getHeadCommitAndTags({});
  const tags = await init.port.listSpecTags({});

  // Assert
  assert.equal(cleanliness.ok, false);
  if (!cleanliness.ok) {
    assert.equal(cleanliness.disposition, "timeout");
    assert.equal(cleanliness.source instanceof Error, true);
  }
  assert.equal(head.ok, false);
  if (!head.ok) {
    assert.equal(head.disposition, "output-bound-exceeded");
    assert.equal(head.source instanceof Error, true);
  }
  assert.equal(tags.ok, false);
  if (!tags.ok) {
    assert.equal(tags.disposition, "io-failure");
    assert.equal(tags.source instanceof Error, true);
  }
}); // configured per-operation outer-edge refusals short-circuit all three operations

/**
 * Covers: REQ-M3-GM-04, BRANCH-CONTRACT-SUITE-VERIFY
 * Contract: runGitMetadataPortContractSuite verifies clean untagged repos, dirty repos, spec-tagged repos, not-a-git-repo, git-unavailable, timeout, output-bound-exceeded, and io-failure against the stateful in-memory substitute.
 * Arrange: supply fixture factories constructing fresh in-memory substitutes for each contract scenario.
 * Act:     invoke runGitMetadataPortContractSuite with those factories.
 * Assert:  all registered node --test contract subtests pass without violation.
 */
runGitMetadataPortContractSuite({
  suiteName: "in-memory GitMetadataPort substitute contract suite",
  createCleanUntaggedRepoPort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/clean-untagged",
        dirtyPaths: [],
        headCommitSha: SHA_UNTAGGED,
        headExactTags: [],
        specTags: [],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      expectedHeadCommitSha: SHA_UNTAGGED,
      expectedDirtyPaths: [],
      expectedHeadExactTags: [],
      expectedSpecTags: [],
    };
  },
  createDirtyRepoPort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/dirty-repo",
        dirtyPaths: ["specs/uncommitted.md", "docs/changed.md"],
        headCommitSha: SHA_UNTAGGED,
        headExactTags: [],
        specTags: [],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      expectedDirtyPaths: ["docs/changed.md", "specs/uncommitted.md"],
    };
  },
  createSpecTaggedRepoPort: () => {
    const alphaTag = buildGitSpecReleaseTag({
      specId: "alpha-spec",
      version: "1.2.3",
      commitSha: SHA_TAGGED,
    });
    const betaTag = buildGitSpecReleaseTag({
      specId: "beta-spec",
      version: "0.4.0",
      commitSha: SHA_OLDER,
    });
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/spec-tagged-repo",
        dirtyPaths: [],
        headCommitSha: SHA_TAGGED,
        headExactTags: [alphaTag.tagName],
        specTags: [betaTag, alphaTag],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      expectedHeadCommitSha: SHA_TAGGED,
      expectedHeadExactTags: [alphaTag.tagName],
      expectedSpecTags: [alphaTag, betaTag],
    };
  },
  createNotAGitRepoPort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/not-a-git-repo",
        outerEdgeRefusals: [
          {
            disposition: "not-a-git-repo",
            message: "configured not-a-git-repo refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return { port: outcome.port };
  },
  createGitUnavailablePort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/git-unavailable",
        outerEdgeRefusals: [
          {
            disposition: "git-unavailable",
            message: "configured git-unavailable refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return { port: outcome.port };
  },
  createTimeoutPort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/git-timeout",
        outerEdgeRefusals: [
          {
            disposition: "timeout",
            message: "configured timeout refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return { port: outcome.port };
  },
  createOutputBoundExceededPort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/git-output-bound",
        outerEdgeRefusals: [
          {
            disposition: "output-bound-exceeded",
            message: "configured output-bound-exceeded refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return { port: outcome.port };
  },
  createIoFailurePort: () => {
    const outcome = createInMemoryGitMetadataPortSubstitute(
      buildInMemoryGitMetadataPortSubstituteConfig({
        targetRoot: "/workspace/git-io-failure",
        outerEdgeRefusals: [
          {
            disposition: "io-failure",
            message: "configured io-failure refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return { port: outcome.port };
  },
});
