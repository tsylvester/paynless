import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  PlanUpdateDiffPayload,
  UpdateCommandErrorReturn,
} from "./update-command.interface.ts";
import {
  buildPlanUpdateDiffDeps,
  buildPlanUpdateDiffParams,
  buildPlanUpdateDiffPayload,
  DEFAULT_SHA256_A,
  DEFAULT_SHA256_B,
  DEFAULT_SHA256_C,
} from "./update-command.mock.ts";
import {
  planUpdateDiff,
  UPDATE_COMMAND_ERROR_CODES,
  UPDATE_COMMAND_OWN_ERROR_CODES,
  UPDATE_CONFLICT_REASONS,
  UPDATE_DIFF_ACTION_KINDS,
} from "./update-command.ts";

interface InvalidPlanCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: PlanUpdateDiffPayload;
  readonly expected: UpdateCommandErrorReturn;
}

/**
 * Covers: TR-CMD-2, BRANCH-PLAN-INVALID-INPUT
 * Contract: planUpdateDiff refuses missing diskDigests entries or non-64-char lowercase hex digests.
 * Arrange: named table of invalid payloads built via buildPlanUpdateDiffPayload.
 * Act: call planUpdateDiff for each row.
 * Assert: each row returns whole invalidInput error without throwing.
 */
test("planUpdateDiff rejects invalid inputs (BRANCH-PLAN-INVALID-INPUT)", () => {
  // Arrange
  const cases: readonly InvalidPlanCase[] = [
    {
      name: "BRANCH-PLAN-INVALID-INPUT: missing diskDigests entry for manifest path",
      branch: "BRANCH-PLAN-INVALID-INPUT",
      payload: buildPlanUpdateDiffPayload({ diskDigests: {} }),
      expected: {
        ok: false,
        code: "invalidInput",
        message: "Missing disk digest entry: AGENTS.md",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-PLAN-INVALID-INPUT: malformed manifestFiles digest",
      branch: "BRANCH-PLAN-INVALID-INPUT",
      payload: buildPlanUpdateDiffPayload({
        manifestFiles: { "AGENTS.md": "NOT-HEX" },
      }),
      expected: {
        ok: false,
        code: "invalidInput",
        message: "Invalid manifest SHA-256 digest: AGENTS.md",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-PLAN-INVALID-INPUT: malformed lockFiles digest",
      branch: "BRANCH-PLAN-INVALID-INPUT",
      payload: buildPlanUpdateDiffPayload({
        lockFiles: { "AGENTS.md": "short" },
      }),
      expected: {
        ok: false,
        code: "invalidInput",
        message: "Invalid lock SHA-256 digest: AGENTS.md",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-PLAN-INVALID-INPUT: malformed non-null diskDigests digest",
      branch: "BRANCH-PLAN-INVALID-INPUT",
      payload: buildPlanUpdateDiffPayload({
        diskDigests: { "AGENTS.md": "A".repeat(64) },
      }),
      expected: {
        ok: false,
        code: "invalidInput",
        message: "Invalid disk SHA-256 digest: AGENTS.md",
        path: "AGENTS.md",
      },
    },
  ];
  const deps = buildPlanUpdateDiffDeps();
  const params = buildPlanUpdateDiffParams();

  for (const row of cases) {
    // Act
    const result = planUpdateDiff(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // planUpdateDiff rejects invalid inputs (BRANCH-PLAN-INVALID-INPUT)

interface WriteUnmodifiedCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: PlanUpdateDiffPayload;
}

/**
 * Covers: TR-CMD-2, BRANCH-PLAN-WRITE-UNMODIFIED
 * Contract: planUpdateDiff classifies absent, already-current, and baseline-matching files as write.
 * Arrange: named table covering null disk digest, incoming match, and lock baseline match.
 * Act: call planUpdateDiff for each row.
 * Assert: each row returns ok with a single write action and empty conflictPaths.
 */
test("planUpdateDiff classifies unmodified or absent files as write (BRANCH-PLAN-WRITE-UNMODIFIED)", () => {
  // Arrange
  const cases: readonly WriteUnmodifiedCase[] = [
    {
      name: "BRANCH-PLAN-WRITE-UNMODIFIED: absent file (null disk digest)",
      branch: "BRANCH-PLAN-WRITE-UNMODIFIED",
      payload: buildPlanUpdateDiffPayload({
        manifestFiles: { "AGENTS.md": DEFAULT_SHA256_B },
        lockFiles: {},
        diskDigests: { "AGENTS.md": null },
      }),
    },
    {
      name: "BRANCH-PLAN-WRITE-UNMODIFIED: disk already matches incoming digest",
      branch: "BRANCH-PLAN-WRITE-UNMODIFIED",
      payload: buildPlanUpdateDiffPayload({
        manifestFiles: { "AGENTS.md": DEFAULT_SHA256_B },
        lockFiles: {},
        diskDigests: { "AGENTS.md": DEFAULT_SHA256_B },
      }),
    },
    {
      name: "BRANCH-PLAN-WRITE-UNMODIFIED: disk matches lock baseline digest",
      branch: "BRANCH-PLAN-WRITE-UNMODIFIED",
      payload: buildPlanUpdateDiffPayload({
        manifestFiles: { "AGENTS.md": DEFAULT_SHA256_B },
        lockFiles: { "AGENTS.md": DEFAULT_SHA256_A },
        diskDigests: { "AGENTS.md": DEFAULT_SHA256_A },
      }),
    },
  ];
  const deps = buildPlanUpdateDiffDeps();
  const params = buildPlanUpdateDiffParams();

  for (const row of cases) {
    // Act
    const result = planUpdateDiff(deps, params, row.payload);

    // Assert
    assert.deepEqual(
      result,
      {
        ok: true,
        actions: [
          {
            relativePath: "AGENTS.md",
            action: "write",
            targetSha256: DEFAULT_SHA256_B,
          },
        ],
        writePaths: ["AGENTS.md"],
        conflictPaths: [],
      },
      row.name,
    );
  }
}); // planUpdateDiff classifies unmodified or absent files as write (BRANCH-PLAN-WRITE-UNMODIFIED)

/**
 * Covers: TR-CMD-2, BRANCH-PLAN-CONFLICT-LOCAL-EDIT
 * Contract: locally modified managed file (disk differs from lock baseline and incoming) -> conflict(locallyModified).
 * Arrange: payload with lock baseline A, incoming B, and disk digest C.
 * Act: call planUpdateDiff.
 * Assert: returns conflict action with reason locallyModified.
 */
test("planUpdateDiff classifies locally modified managed file as conflict (BRANCH-PLAN-CONFLICT-LOCAL-EDIT)", () => {
  // Arrange
  const payload = buildPlanUpdateDiffPayload({
    manifestFiles: { "AGENTS.md": DEFAULT_SHA256_B },
    lockFiles: { "AGENTS.md": DEFAULT_SHA256_A },
    conflictedPaths: [],
    diskDigests: { "AGENTS.md": DEFAULT_SHA256_C },
  });

  // Act
  const result = planUpdateDiff(buildPlanUpdateDiffDeps(), buildPlanUpdateDiffParams(), payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    actions: [
      {
        relativePath: "AGENTS.md",
        action: "conflict",
        reason: "locallyModified",
        targetSha256: DEFAULT_SHA256_B,
      },
    ],
    writePaths: [],
    conflictPaths: ["AGENTS.md"],
  });
}); // planUpdateDiff classifies locally modified managed file as conflict (BRANCH-PLAN-CONFLICT-LOCAL-EDIT)

/**
 * Covers: TR-CMD-2, BRANCH-PLAN-CONFLICT-SHARED
 * Contract: pre-existing differing shared file without lock baseline -> conflict(sharedFileCollision).
 * Arrange: payload with absent lockFiles entry, path in conflictedPaths, and differing disk digest.
 * Act: call planUpdateDiff.
 * Assert: returns conflict action with reason sharedFileCollision.
 */
test("planUpdateDiff classifies colliding shared file as conflict (BRANCH-PLAN-CONFLICT-SHARED)", () => {
  // Arrange
  const payload = buildPlanUpdateDiffPayload({
    manifestFiles: { "CLAUDE.md": DEFAULT_SHA256_B },
    lockFiles: {},
    conflictedPaths: ["CLAUDE.md"],
    diskDigests: { "CLAUDE.md": DEFAULT_SHA256_C },
  });

  // Act
  const result = planUpdateDiff(buildPlanUpdateDiffDeps(), buildPlanUpdateDiffParams(), payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    actions: [
      {
        relativePath: "CLAUDE.md",
        action: "conflict",
        reason: "sharedFileCollision",
        targetSha256: DEFAULT_SHA256_B,
      },
    ],
    writePaths: [],
    conflictPaths: ["CLAUDE.md"],
  });
}); // planUpdateDiff classifies colliding shared file as conflict (BRANCH-PLAN-CONFLICT-SHARED)

/**
 * Covers: TR-CMD-2, TR-VER-1, BRANCH-PLAN-SUCCESS
 * Contract: planUpdateDiff deterministically sorts actions in lexicographical path.posix order.
 * Arrange: payload with unsorted manifest keys spanning write, locallyModified, and sharedFileCollision.
 * Act: call planUpdateDiff.
 * Assert: actions, writePaths, and conflictPaths are in strict lexicographical order.
 */
test("planUpdateDiff classifies mixed paths in deterministic lexicographical order (BRANCH-PLAN-SUCCESS)", () => {
  // Arrange
  const payload = buildPlanUpdateDiffPayload({
    manifestFiles: {
      "docs/agents/index.md": DEFAULT_SHA256_B,
      ".agent/orchestrate/settings.json": DEFAULT_SHA256_B,
      "AGENTS.md": DEFAULT_SHA256_B,
    },
    lockFiles: {
      "AGENTS.md": DEFAULT_SHA256_A,
      ".agent/orchestrate/settings.json": DEFAULT_SHA256_A,
    },
    conflictedPaths: [],
    diskDigests: {
      "docs/agents/index.md": DEFAULT_SHA256_C,
      ".agent/orchestrate/settings.json": DEFAULT_SHA256_A,
      "AGENTS.md": DEFAULT_SHA256_C,
    },
  });

  // Act
  const result = planUpdateDiff(buildPlanUpdateDiffDeps(), buildPlanUpdateDiffParams(), payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    actions: [
      {
        relativePath: ".agent/orchestrate/settings.json",
        action: "write",
        targetSha256: DEFAULT_SHA256_B,
      },
      {
        relativePath: "AGENTS.md",
        action: "conflict",
        reason: "locallyModified",
        targetSha256: DEFAULT_SHA256_B,
      },
      {
        relativePath: "docs/agents/index.md",
        action: "conflict",
        reason: "sharedFileCollision",
        targetSha256: DEFAULT_SHA256_B,
      },
    ],
    writePaths: [".agent/orchestrate/settings.json"],
    conflictPaths: ["AGENTS.md", "docs/agents/index.md"],
  });
}); // planUpdateDiff classifies mixed paths in deterministic lexicographical order (BRANCH-PLAN-SUCCESS)

interface ClosedSetTupleCase {
  readonly name: string;
  readonly members: readonly string[];
}

/**
 * Covers: TR-MOD-1, TR-VER-1
 * Contract: every exported closed-set tuple holds strictly distinct members in declared order.
 * Arrange: named table of all four closed-set tuples owned by update-command.
 * Act: construct a Set from each tuple's members.
 * Assert: each Set size equals the tuple length (zero duplicate members).
 */
test("closed-set tuples hold no repeated members", () => {
  // Arrange
  const tuples: readonly ClosedSetTupleCase[] = [
    { name: "UPDATE_COMMAND_OWN_ERROR_CODES", members: UPDATE_COMMAND_OWN_ERROR_CODES },
    { name: "UPDATE_COMMAND_ERROR_CODES", members: UPDATE_COMMAND_ERROR_CODES },
    { name: "UPDATE_DIFF_ACTION_KINDS", members: UPDATE_DIFF_ACTION_KINDS },
    { name: "UPDATE_CONFLICT_REASONS", members: UPDATE_CONFLICT_REASONS },
  ];

  for (const row of tuples) {
    // Act
    const uniqueCount = new Set(row.members).size;

    // Assert
    assert.equal(uniqueCount, row.members.length, row.name);
  }
}); // closed-set tuples hold no repeated members
