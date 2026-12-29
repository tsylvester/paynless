import assert from "node:assert/strict";
import { test } from "node:test";
import { isGitMetadataPort } from "../gitMetadataPort/gitMetadataPort.guard.ts";
import {
  isGitCheckWorktreeCleanlinessOutput,
  isGitCommitSha,
  isGitGetHeadCommitAndTagsOutput,
  isGitListSpecTagsOutput,
  isGitMetadataFailure,
  isGitMetadataQuerySettings,
} from "../gitMetadataTypes/gitMetadataTypes.guard.ts";
import type { GitSpecReleaseTag } from "../gitMetadataTypes/gitMetadataTypes.interface.ts";
import { isGitMetadataPortContractSuiteInput } from "./gitMetadataPortSubstitute.guard.ts";
import type {
  GitMetadataOuterEdgeRefusalDisposition,
  GitMetadataPortContractFixture,
  GitMetadataPortContractFixtureFactoryFn,
  GitMetadataPortContractSuiteInput,
  RunGitMetadataPortContractSuiteFn,
} from "./gitMetadataPortSubstitute.interface.ts";

const WINDOWS_DRIVE_ABSOLUTE_PATTERN = /^[A-Za-z]:[\\/]/;

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareSpecTags(a: GitSpecReleaseTag, b: GitSpecReleaseTag): number {
  const byName = compareStrings(a.tagName, b.tagName);
  return byName !== 0 ? byName : compareStrings(a.commitSha, b.commitSha);
}

function sortedStrings(values: readonly string[]): string[] {
  return [...values].sort(compareStrings);
}

function isConfinedTargetRoot(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    return false;
  }
  const isAbsolute =
    value.startsWith("/") ||
    value.startsWith("\\\\") ||
    WINDOWS_DRIVE_ABSOLUTE_PATTERN.test(value);
  return isAbsolute && !value.split(/[\\/]/).includes("..");
}

async function withContractFixture(
  factory: GitMetadataPortContractFixtureFactoryFn,
  run: (fixture: GitMetadataPortContractFixture) => Promise<void>,
): Promise<void> {
  const fixture = await factory();
  try {
    assert.equal(isGitMetadataPort(fixture.port), true);
    assert.equal(isConfinedTargetRoot(fixture.port.targetRoot), true);
    assert.equal(
      isGitMetadataQuerySettings({
        timeoutMs: fixture.port.timeoutMs,
        maxOutputBytes: fixture.port.maxOutputBytes,
      }),
      true,
    );
    await run(fixture);
  } finally {
    if (fixture.cleanup !== undefined) await fixture.cleanup();
  }
}

async function assertRefusalAcrossAllOperations(
  factory: GitMetadataPortContractFixtureFactoryFn,
  expectedDisposition: GitMetadataOuterEdgeRefusalDisposition,
): Promise<void> {
  await withContractFixture(factory, async (fixture) => {
    const outcomes = [
      await fixture.port.checkWorktreeCleanliness({}),
      await fixture.port.getHeadCommitAndTags({}),
      await fixture.port.listSpecTags({}),
    ];
    for (const outcome of outcomes) {
      assert.equal(outcome.ok, false);
      assert.equal(isGitMetadataFailure(outcome), true);
      if (!outcome.ok) {
        assert.equal(outcome.disposition, expectedDisposition);
        assert.equal(outcome.source instanceof Error, true);
        assert.equal(outcome.message.length > 0, true);
      }
    }
  });
}

async function verifyCleanUntaggedRepo(
  fixture: GitMetadataPortContractFixture,
): Promise<void> {
  const cleanliness = await fixture.port.checkWorktreeCleanliness({});
  assert.equal(isGitCheckWorktreeCleanlinessOutput(cleanliness), true);
  assert.equal(cleanliness.ok, true);
  if (cleanliness.ok) {
    assert.equal(cleanliness.clean, true);
    assert.deepEqual(
      [...cleanliness.dirtyPaths],
      fixture.expectedDirtyPaths
        ? sortedStrings(fixture.expectedDirtyPaths)
        : [],
    );
  }
  const head = await fixture.port.getHeadCommitAndTags({});
  assert.equal(isGitGetHeadCommitAndTagsOutput(head), true);
  assert.equal(head.ok, true);
  if (head.ok) {
    assert.equal(isGitCommitSha(head.commitSha), true);
    if (fixture.expectedHeadCommitSha !== undefined) {
      assert.equal(head.commitSha, fixture.expectedHeadCommitSha);
    }
    assert.deepEqual(
      [...head.exactTags],
      fixture.expectedHeadExactTags
        ? sortedStrings(fixture.expectedHeadExactTags)
        : [],
    );
  }
  const tags = await fixture.port.listSpecTags({});
  assert.equal(isGitListSpecTagsOutput(tags), true);
  assert.equal(tags.ok, true);
  if (tags.ok) {
    const expected = fixture.expectedSpecTags
      ? [...fixture.expectedSpecTags]
          .sort(compareSpecTags)
          .map((t) => ({ ...t }))
      : [];
    assert.deepEqual(
      tags.tags.map((t) => ({ ...t })),
      expected,
    );
  }
}

async function verifyDirtyRepo(
  fixture: GitMetadataPortContractFixture,
): Promise<void> {
  const cleanliness = await fixture.port.checkWorktreeCleanliness({});
  assert.equal(isGitCheckWorktreeCleanlinessOutput(cleanliness), true);
  assert.equal(cleanliness.ok, true);
  if (cleanliness.ok) {
    assert.equal(cleanliness.clean, false);
    assert.equal(cleanliness.dirtyPaths.length > 0, true);
    assert.deepEqual(
      [...cleanliness.dirtyPaths],
      sortedStrings(cleanliness.dirtyPaths),
    );
    if (fixture.expectedDirtyPaths !== undefined) {
      assert.deepEqual(
        [...cleanliness.dirtyPaths],
        sortedStrings(fixture.expectedDirtyPaths),
      );
    }
  }
}

async function verifySpecTaggedRepo(
  fixture: GitMetadataPortContractFixture,
): Promise<void> {
  const head = await fixture.port.getHeadCommitAndTags({});
  assert.equal(isGitGetHeadCommitAndTagsOutput(head), true);
  assert.equal(head.ok, true);
  if (head.ok) {
    assert.equal(isGitCommitSha(head.commitSha), true);
    assert.deepEqual([...head.exactTags], sortedStrings(head.exactTags));
    if (fixture.expectedHeadCommitSha !== undefined) {
      assert.equal(head.commitSha, fixture.expectedHeadCommitSha);
    }
    if (fixture.expectedHeadExactTags !== undefined) {
      assert.deepEqual(
        [...head.exactTags],
        sortedStrings(fixture.expectedHeadExactTags),
      );
    }
  }
  const allTags = await fixture.port.listSpecTags({});
  assert.equal(isGitListSpecTagsOutput(allTags), true);
  assert.equal(allTags.ok, true);
  if (!allTags.ok) return;
  assert.equal(allTags.tags.length > 0, true);
  assert.deepEqual(
    allTags.tags.map((tag) => tag.tagName),
    sortedStrings(allTags.tags.map((tag) => tag.tagName)),
  );
  if (fixture.expectedSpecTags !== undefined) {
    const expected = [...fixture.expectedSpecTags]
      .sort(compareSpecTags)
      .map((t) => ({ ...t }));
    assert.deepEqual(
      allTags.tags.map((t) => ({ ...t })),
      expected,
    );
  }
  const targetSpecId = allTags.tags[0]?.specId;
  assert.equal(typeof targetSpecId, "string");
  if (targetSpecId === undefined) return;
  const filtered = await fixture.port.listSpecTags({ specId: targetSpecId });
  assert.equal(isGitListSpecTagsOutput(filtered), true);
  assert.equal(filtered.ok, true);
  if (filtered.ok) {
    assert.equal(filtered.tags.length > 0, true);
    assert.equal(
      filtered.tags.every((tag) => tag.specId === targetSpecId),
      true,
    );
    assert.deepEqual(
      filtered.tags.map((tag) => tag.tagName),
      allTags.tags
        .filter((tag) => tag.specId === targetSpecId)
        .map((tag) => tag.tagName),
    );
  }
}

/**
 * Registers the reusable `node --test` contract suite verifying behavioral
 * parity across any `GitMetadataPort` substitute or concrete adapter.
 *
 * Covers: `REQ-M3-GM-04`
 */
export const runGitMetadataPortContractSuite: RunGitMetadataPortContractSuiteFn =
  (input: GitMetadataPortContractSuiteInput): void => {
    if (!isGitMetadataPortContractSuiteInput(input)) {
      throw new TypeError("Invalid GitMetadataPortContractSuiteInput");
    }

    const refusalCases: ReadonlyArray<
      readonly [
        GitMetadataOuterEdgeRefusalDisposition,
        GitMetadataPortContractFixtureFactoryFn | undefined,
      ]
    > = [
      ["not-a-git-repo", input.createNotAGitRepoPort],
      ["git-unavailable", input.createGitUnavailablePort],
      ["timeout", input.createTimeoutPort],
      ["output-bound-exceeded", input.createOutputBoundExceededPort],
      ["io-failure", input.createIoFailurePort],
    ];

    test(input.suiteName, async (t) => {
      await t.test("clean untagged repository contract", async () => {
        await withContractFixture(
          input.createCleanUntaggedRepoPort,
          verifyCleanUntaggedRepo,
        );
      });
      await t.test("dirty repository contract", async () => {
        await withContractFixture(input.createDirtyRepoPort, verifyDirtyRepo);
      });
      await t.test("spec-tagged repository contract", async () => {
        await withContractFixture(
          input.createSpecTaggedRepoPort,
          verifySpecTaggedRepo,
        );
      });
      for (const [disposition, factory] of refusalCases) {
        if (factory === undefined) continue;
        await t.test(`fail-closed ${disposition} contract`, async () => {
          await assertRefusalAcrossAllOperations(factory, disposition);
        });
      }
    });
  };
