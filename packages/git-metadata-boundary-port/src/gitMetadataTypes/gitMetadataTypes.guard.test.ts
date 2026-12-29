import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isGitCheckWorktreeCleanlinessInput,
  isGitCheckWorktreeCleanlinessOutcome,
  isGitCheckWorktreeCleanlinessOutput,
  isGitCommitSha,
  isGitGetHeadCommitAndTagsInput,
  isGitGetHeadCommitAndTagsOutcome,
  isGitGetHeadCommitAndTagsOutput,
  isGitListSpecTagsInput,
  isGitListSpecTagsOutcome,
  isGitListSpecTagsOutput,
  isGitMetadataFailure,
  isGitMetadataFailureDisposition,
  isGitMetadataQuerySettings,
  isGitSpecReleaseTag,
} from "./gitMetadataTypes.guard.ts";
import {
  buildGitCheckWorktreeCleanlinessInput,
  buildGitCheckWorktreeCleanlinessOutput,
  buildGitGetHeadCommitAndTagsInput,
  buildGitGetHeadCommitAndTagsOutput,
  buildGitListSpecTagsInput,
  buildGitListSpecTagsOutput,
  buildGitMetadataFailure,
  buildGitMetadataQuerySettings,
  buildGitSpecReleaseTag,
  invalidateGitCheckWorktreeCleanlinessInput,
  invalidateGitCheckWorktreeCleanlinessOutput,
  invalidateGitGetHeadCommitAndTagsInput,
  invalidateGitGetHeadCommitAndTagsOutput,
  invalidateGitListSpecTagsInput,
  invalidateGitListSpecTagsOutput,
  invalidateGitMetadataFailure,
  invalidateGitMetadataQuerySettings,
  invalidateGitSpecReleaseTag,
} from "./gitMetadataTypes.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(record: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([entryKey]) => entryKey !== key),
  );
}

interface ObjectGuardCases {
  readonly validDefault: unknown;
  readonly validOverride: unknown;
  readonly corrupted: readonly unknown[];
  readonly omittedRequired: readonly unknown[];
  readonly omittedOptionalValid?: readonly unknown[];
}

function assertObjectGuardCases(
  guard: (value: unknown) => boolean,
  cases: ObjectGuardCases,
): void {
  assert.equal(guard(cases.validDefault), true);
  assert.equal(guard(cases.validOverride), true);
  for (const optionalValid of cases.omittedOptionalValid ?? []) {
    assert.equal(guard(optionalValid), true);
  }
  for (const nonObject of NON_OBJECTS) {
    assert.equal(guard(nonObject), false);
  }
  for (const corrupted of cases.corrupted) {
    assert.equal(guard(corrupted), false);
  }
  for (const omitted of cases.omittedRequired) {
    assert.equal(guard(omitted), false);
  }
}

/** Covers: REQ-M3-GM-01 — Contract: isGitCommitSha accepts 40-char lowercase hex strings and rejects other values. */
test("isGitCommitSha narrows 40-character lowercase hex commit SHAs", () => {
  assert.equal(
    isGitCommitSha("0123456789abcdef0123456789abcdef01234567"),
    true,
  );
  for (const invalid of [
    ...NON_OBJECTS,
    "",
    "0123456789abcdef",
    "0123456789ABCDEF0123456789ABCDEF01234567",
    "0123456789abcdef0123456789abcdef0123456g",
    "0123456789abcdef0123456789abcdef012345678",
  ]) {
    assert.equal(isGitCommitSha(invalid), false);
  }
}); // isGitCommitSha narrows 40-character lowercase hex commit SHAs

/** Covers: REQ-M3-GM-02 — Contract: isGitMetadataFailureDisposition accepts the closed six-member set and rejects other values. */
test("isGitMetadataFailureDisposition narrows closed disposition values", () => {
  for (const valid of [
    "git-unavailable",
    "not-a-git-repo",
    "invalid-target-root",
    "timeout",
    "output-bound-exceeded",
    "io-failure",
  ]) {
    assert.equal(isGitMetadataFailureDisposition(valid), true);
  }
  for (const invalid of [...NON_OBJECTS, "unknown", "TIMEOUT", ""]) {
    assert.equal(isGitMetadataFailureDisposition(invalid), false);
  }
}); // isGitMetadataFailureDisposition narrows closed disposition values

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: isGitMetadataFailure satisfies the 6-case guard checklist. */
test("isGitMetadataFailure validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitMetadataFailure, {
    validDefault: buildGitMetadataFailure(),
    validOverride: buildGitMetadataFailure({
      disposition: "git-unavailable",
      message: "git executable not found",
      source: new TypeError("missing binary"),
    }),
    corrupted: [
      invalidateGitMetadataFailure({ ok: true }),
      invalidateGitMetadataFailure({ disposition: "unknown" }),
      invalidateGitMetadataFailure({ message: "" }),
      invalidateGitMetadataFailure({ message: 42 }),
      invalidateGitMetadataFailure({ source: "not-an-error" }),
    ],
    omittedRequired: ["ok", "disposition", "message", "source"].map((key) =>
      omitKey(buildGitMetadataFailure(), key),
    ),
  });
}); // isGitMetadataFailure validates valid and rejects invalid values

/** Covers: REQ-M3-GM-02 — Contract: isGitMetadataQuerySettings satisfies the 6-case guard checklist. */
test("isGitMetadataQuerySettings validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitMetadataQuerySettings, {
    validDefault: buildGitMetadataQuerySettings(),
    validOverride: buildGitMetadataQuerySettings({
      timeoutMs: 1_000,
      maxOutputBytes: 4_096,
    }),
    corrupted: [
      invalidateGitMetadataQuerySettings({ timeoutMs: 0 }),
      invalidateGitMetadataQuerySettings({ timeoutMs: -1 }),
      invalidateGitMetadataQuerySettings({ timeoutMs: 1.5 }),
      invalidateGitMetadataQuerySettings({
        timeoutMs: Number.POSITIVE_INFINITY,
      }),
      invalidateGitMetadataQuerySettings({ maxOutputBytes: 0 }),
      invalidateGitMetadataQuerySettings({ maxOutputBytes: -10 }),
      invalidateGitMetadataQuerySettings({ maxOutputBytes: "1024" }),
    ],
    omittedRequired: ["timeoutMs", "maxOutputBytes"].map((key) =>
      omitKey(buildGitMetadataQuerySettings(), key),
    ),
  });
}); // isGitMetadataQuerySettings validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitSpecReleaseTag satisfies the 6-case guard checklist including tagName/specId/version consistency. */
test("isGitSpecReleaseTag validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitSpecReleaseTag, {
    validDefault: buildGitSpecReleaseTag(),
    validOverride: buildGitSpecReleaseTag({
      specId: "core-api",
      version: "2.3.4",
      commitSha: "abcdef0123456789abcdef0123456789abcdef01",
    }),
    corrupted: [
      invalidateGitSpecReleaseTag({ specId: "" }),
      invalidateGitSpecReleaseTag({ specId: "bad/id" }),
      invalidateGitSpecReleaseTag({ version: "1.0.0+dev" }),
      invalidateGitSpecReleaseTag({ version: "v1.0.0" }),
      invalidateGitSpecReleaseTag({ tagName: "spec/other/v1.0.0" }),
      invalidateGitSpecReleaseTag({ commitSha: "not-a-sha" }),
    ],
    omittedRequired: ["specId", "version", "tagName", "commitSha"].map((key) =>
      omitKey(buildGitSpecReleaseTag(), key),
    ),
  });
}); // isGitSpecReleaseTag validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitCheckWorktreeCleanlinessInput satisfies the 6-case guard checklist. */
test("isGitCheckWorktreeCleanlinessInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitCheckWorktreeCleanlinessInput, {
    validDefault: buildGitCheckWorktreeCleanlinessInput(),
    validOverride: buildGitCheckWorktreeCleanlinessInput({
      includeUntracked: false,
    }),
    omittedOptionalValid: [
      omitKey(buildGitCheckWorktreeCleanlinessInput(), "includeUntracked"),
    ],
    corrupted: [
      invalidateGitCheckWorktreeCleanlinessInput({ includeUntracked: "yes" }),
      invalidateGitCheckWorktreeCleanlinessInput({
        includeUntracked: undefined,
      }),
    ],
    omittedRequired: [],
  });
}); // isGitCheckWorktreeCleanlinessInput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitCheckWorktreeCleanlinessOutput satisfies the 6-case guard checklist including clean/dirtyPaths consistency. */
test("isGitCheckWorktreeCleanlinessOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitCheckWorktreeCleanlinessOutput, {
    validDefault: buildGitCheckWorktreeCleanlinessOutput(),
    validOverride: buildGitCheckWorktreeCleanlinessOutput({
      clean: false,
      dirtyPaths: ["specs/harness.md"],
    }),
    corrupted: [
      invalidateGitCheckWorktreeCleanlinessOutput({ ok: false }),
      invalidateGitCheckWorktreeCleanlinessOutput({ clean: "true" }),
      invalidateGitCheckWorktreeCleanlinessOutput({
        clean: true,
        dirtyPaths: ["specs/harness.md"],
      }),
      invalidateGitCheckWorktreeCleanlinessOutput({
        clean: false,
        dirtyPaths: [],
      }),
      invalidateGitCheckWorktreeCleanlinessOutput({ dirtyPaths: [123] }),
    ],
    omittedRequired: ["ok", "clean", "dirtyPaths"].map((key) =>
      omitKey(buildGitCheckWorktreeCleanlinessOutput(), key),
    ),
  });
}); // isGitCheckWorktreeCleanlinessOutput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitGetHeadCommitAndTagsInput satisfies the 6-case guard checklist. */
test("isGitGetHeadCommitAndTagsInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitGetHeadCommitAndTagsInput, {
    validDefault: buildGitGetHeadCommitAndTagsInput(),
    validOverride: buildGitGetHeadCommitAndTagsInput({ tagPrefix: "" }),
    omittedOptionalValid: [
      omitKey(buildGitGetHeadCommitAndTagsInput(), "tagPrefix"),
    ],
    corrupted: [
      invalidateGitGetHeadCommitAndTagsInput({ tagPrefix: 42 }),
      invalidateGitGetHeadCommitAndTagsInput({ tagPrefix: undefined }),
    ],
    omittedRequired: [],
  });
}); // isGitGetHeadCommitAndTagsInput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitGetHeadCommitAndTagsOutput satisfies the 6-case guard checklist. */
test("isGitGetHeadCommitAndTagsOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitGetHeadCommitAndTagsOutput, {
    validDefault: buildGitGetHeadCommitAndTagsOutput(),
    validOverride: buildGitGetHeadCommitAndTagsOutput({ exactTags: [] }),
    corrupted: [
      invalidateGitGetHeadCommitAndTagsOutput({ ok: false }),
      invalidateGitGetHeadCommitAndTagsOutput({ commitSha: "short" }),
      invalidateGitGetHeadCommitAndTagsOutput({ exactTags: [42] }),
      invalidateGitGetHeadCommitAndTagsOutput({ exactTags: "not-array" }),
    ],
    omittedRequired: ["ok", "commitSha", "exactTags"].map((key) =>
      omitKey(buildGitGetHeadCommitAndTagsOutput(), key),
    ),
  });
}); // isGitGetHeadCommitAndTagsOutput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitListSpecTagsInput satisfies the 6-case guard checklist. */
test("isGitListSpecTagsInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitListSpecTagsInput, {
    validDefault: buildGitListSpecTagsInput(),
    validOverride: buildGitListSpecTagsInput({ specId: "other-spec" }),
    omittedOptionalValid: [omitKey(buildGitListSpecTagsInput(), "specId")],
    corrupted: [
      invalidateGitListSpecTagsInput({ specId: "" }),
      invalidateGitListSpecTagsInput({ specId: 42 }),
      invalidateGitListSpecTagsInput({ specId: undefined }),
    ],
    omittedRequired: [],
  });
}); // isGitListSpecTagsInput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01 — Contract: isGitListSpecTagsOutput satisfies the 6-case guard checklist. */
test("isGitListSpecTagsOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitListSpecTagsOutput, {
    validDefault: buildGitListSpecTagsOutput(),
    validOverride: buildGitListSpecTagsOutput({ tags: [] }),
    corrupted: [
      invalidateGitListSpecTagsOutput({ ok: false }),
      invalidateGitListSpecTagsOutput({ tags: "not-array" }),
      invalidateGitListSpecTagsOutput({
        tags: [invalidateGitSpecReleaseTag({ version: "bad" })],
      }),
    ],
    omittedRequired: ["ok", "tags"].map((key) =>
      omitKey(buildGitListSpecTagsOutput(), key),
    ),
  });
}); // isGitListSpecTagsOutput validates valid and rejects invalid values

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: each outcome union guard accepts its output arm and GitMetadataFailure and rejects invalid values. */
test("outcome union guards accept both arms and reject invalid values", () => {
  const failure = buildGitMetadataFailure();
  const invalid = { ok: true, clean: "yes" };

  assert.equal(
    isGitCheckWorktreeCleanlinessOutcome(
      buildGitCheckWorktreeCleanlinessOutput(),
    ),
    true,
  );
  assert.equal(isGitCheckWorktreeCleanlinessOutcome(failure), true);
  assert.equal(isGitCheckWorktreeCleanlinessOutcome(invalid), false);

  assert.equal(
    isGitGetHeadCommitAndTagsOutcome(buildGitGetHeadCommitAndTagsOutput()),
    true,
  );
  assert.equal(isGitGetHeadCommitAndTagsOutcome(failure), true);
  assert.equal(isGitGetHeadCommitAndTagsOutcome(invalid), false);

  assert.equal(isGitListSpecTagsOutcome(buildGitListSpecTagsOutput()), true);
  assert.equal(isGitListSpecTagsOutcome(failure), true);
  assert.equal(isGitListSpecTagsOutcome(invalid), false);
}); // outcome union guards accept both arms and reject invalid values
