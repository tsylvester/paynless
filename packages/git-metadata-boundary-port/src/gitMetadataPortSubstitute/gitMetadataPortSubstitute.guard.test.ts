import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGitMetadataFailure,
  buildGitSpecReleaseTag,
  invalidateGitSpecReleaseTag,
} from "../gitMetadataTypes/gitMetadataTypes.mock.ts";
import {
  isGitMetadataOuterEdgeRefusalDisposition,
  isGitMetadataPortContractFixture,
  isGitMetadataPortContractSuiteInput,
  isInMemoryGitMetadataOuterEdgeRefusal,
  isInMemoryGitMetadataPortSubstituteConfig,
  isInMemoryGitMetadataPortSubstituteOutcome,
  isInMemoryGitMetadataPortSubstituteOutput,
} from "./gitMetadataPortSubstitute.guard.ts";
import {
  buildGitMetadataPortContractFixture,
  buildGitMetadataPortContractSuiteInput,
  buildInMemoryGitMetadataOuterEdgeRefusal,
  buildInMemoryGitMetadataPortSubstituteConfig,
  buildInMemoryGitMetadataPortSubstituteOutput,
  invalidateGitMetadataPortContractFixture,
  invalidateGitMetadataPortContractSuiteInput,
  invalidateInMemoryGitMetadataOuterEdgeRefusal,
  invalidateInMemoryGitMetadataPortSubstituteConfig,
  invalidateInMemoryGitMetadataPortSubstituteOutput,
} from "./gitMetadataPortSubstitute.mock.ts";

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

/** Covers: REQ-M3-GM-04 — Contract: isGitMetadataOuterEdgeRefusalDisposition accepts the closed five-member set and rejects other values. */
test("isGitMetadataOuterEdgeRefusalDisposition narrows closed refusal dispositions", () => {
  for (const valid of [
    "git-unavailable",
    "not-a-git-repo",
    "timeout",
    "output-bound-exceeded",
    "io-failure",
  ]) {
    assert.equal(isGitMetadataOuterEdgeRefusalDisposition(valid), true);
  }
  for (const invalid of [
    ...NON_OBJECTS,
    "invalid-target-root",
    "unknown",
    "",
  ]) {
    assert.equal(isGitMetadataOuterEdgeRefusalDisposition(invalid), false);
  }
}); // isGitMetadataOuterEdgeRefusalDisposition narrows closed refusal dispositions

/** Covers: REQ-M3-GM-04 — Contract: isInMemoryGitMetadataOuterEdgeRefusal satisfies the 6-case guard checklist. */
test("isInMemoryGitMetadataOuterEdgeRefusal validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isInMemoryGitMetadataOuterEdgeRefusal, {
    validDefault: buildInMemoryGitMetadataOuterEdgeRefusal(),
    validOverride: buildInMemoryGitMetadataOuterEdgeRefusal({
      disposition: "timeout",
      operation: "listSpecTags",
      message: "timed out",
    }),
    omittedOptionalValid: [
      omitKey(buildInMemoryGitMetadataOuterEdgeRefusal(), "operation"),
      omitKey(buildInMemoryGitMetadataOuterEdgeRefusal(), "message"),
    ],
    corrupted: [
      invalidateInMemoryGitMetadataOuterEdgeRefusal({
        disposition: "invalid-target-root",
      }),
      invalidateInMemoryGitMetadataOuterEdgeRefusal({ operation: "badOp" }),
      invalidateInMemoryGitMetadataOuterEdgeRefusal({ operation: undefined }),
      invalidateInMemoryGitMetadataOuterEdgeRefusal({ message: 42 }),
      invalidateInMemoryGitMetadataOuterEdgeRefusal({ message: undefined }),
    ],
    omittedRequired: [
      omitKey(buildInMemoryGitMetadataOuterEdgeRefusal(), "disposition"),
    ],
  });
}); // isInMemoryGitMetadataOuterEdgeRefusal validates valid and rejects invalid values

/** Covers: REQ-M3-GM-04 — Contract: isInMemoryGitMetadataPortSubstituteConfig satisfies the 6-case guard checklist. */
test("isInMemoryGitMetadataPortSubstituteConfig validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isInMemoryGitMetadataPortSubstituteConfig, {
    validDefault: buildInMemoryGitMetadataPortSubstituteConfig(),
    validOverride: buildInMemoryGitMetadataPortSubstituteConfig({
      targetRoot: "/srv/repo",
      timeoutMs: 1_500,
      maxOutputBytes: 8_192,
      dirtyPaths: ["specs/a.md"],
      specTags: [buildGitSpecReleaseTag({ specId: "alpha", version: "0.1.0" })],
    }),
    omittedOptionalValid: [
      "evaluationContext",
      "dirtyPaths",
      "headCommitSha",
      "headExactTags",
      "specTags",
      "outerEdgeRefusals",
    ].map((key) =>
      omitKey(buildInMemoryGitMetadataPortSubstituteConfig(), key),
    ),
    corrupted: [
      invalidateInMemoryGitMetadataPortSubstituteConfig({ targetRoot: 123 }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({ timeoutMs: "5000" }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        maxOutputBytes: null,
      }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        evaluationContext: "bad",
      }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({ dirtyPaths: [42] }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        headCommitSha: 123,
      }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        headExactTags: "not-array",
      }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        specTags: [invalidateGitSpecReleaseTag({ version: "bad" })],
      }),
      invalidateInMemoryGitMetadataPortSubstituteConfig({
        outerEdgeRefusals: [
          invalidateInMemoryGitMetadataOuterEdgeRefusal({
            disposition: "unknown",
          }),
        ],
      }),
    ],
    omittedRequired: ["targetRoot", "timeoutMs", "maxOutputBytes"].map((key) =>
      omitKey(buildInMemoryGitMetadataPortSubstituteConfig(), key),
    ),
  });
}); // isInMemoryGitMetadataPortSubstituteConfig validates valid and rejects invalid values

/** Covers: REQ-M3-GM-04 — Contract: isInMemoryGitMetadataPortSubstituteOutput and Outcome guards validate both arms. */
test("isInMemoryGitMetadataPortSubstituteOutput and Outcome validate valid and reject invalid values", () => {
  assertObjectGuardCases(isInMemoryGitMetadataPortSubstituteOutput, {
    validDefault: buildInMemoryGitMetadataPortSubstituteOutput(),
    validOverride: buildInMemoryGitMetadataPortSubstituteOutput(),
    corrupted: [
      invalidateInMemoryGitMetadataPortSubstituteOutput({ ok: false }),
      invalidateInMemoryGitMetadataPortSubstituteOutput({ port: {} }),
    ],
    omittedRequired: ["ok", "port"].map((key) =>
      omitKey(buildInMemoryGitMetadataPortSubstituteOutput(), key),
    ),
  });

  assert.equal(
    isInMemoryGitMetadataPortSubstituteOutcome(
      buildInMemoryGitMetadataPortSubstituteOutput(),
    ),
    true,
  );
  assert.equal(
    isInMemoryGitMetadataPortSubstituteOutcome(buildGitMetadataFailure()),
    true,
  );
  assert.equal(
    isInMemoryGitMetadataPortSubstituteOutcome({ ok: true, port: null }),
    false,
  );
}); // isInMemoryGitMetadataPortSubstituteOutput and Outcome validate valid and reject invalid values

/** Covers: REQ-M3-GM-04 — Contract: isGitMetadataPortContractFixture satisfies the 6-case guard checklist. */
test("isGitMetadataPortContractFixture validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitMetadataPortContractFixture, {
    validDefault: buildGitMetadataPortContractFixture(),
    validOverride: buildGitMetadataPortContractFixture({
      expectedDirtyPaths: ["specs/a.md"],
      expectedHeadExactTags: [],
      expectedSpecTags: [],
    }),
    omittedOptionalValid: [
      "expectedHeadCommitSha",
      "expectedDirtyPaths",
      "expectedHeadExactTags",
      "expectedSpecTags",
      "cleanup",
    ].map((key) => omitKey(buildGitMetadataPortContractFixture(), key)),
    corrupted: [
      invalidateGitMetadataPortContractFixture({ port: null }),
      invalidateGitMetadataPortContractFixture({
        expectedHeadCommitSha: "short",
      }),
      invalidateGitMetadataPortContractFixture({ expectedDirtyPaths: [7] }),
      invalidateGitMetadataPortContractFixture({
        expectedHeadExactTags: "bad",
      }),
      invalidateGitMetadataPortContractFixture({
        expectedSpecTags: [invalidateGitSpecReleaseTag({ specId: "" })],
      }),
      invalidateGitMetadataPortContractFixture({ cleanup: "fn" }),
    ],
    omittedRequired: [omitKey(buildGitMetadataPortContractFixture(), "port")],
  });
}); // isGitMetadataPortContractFixture validates valid and rejects invalid values

/** Covers: REQ-M3-GM-04 — Contract: isGitMetadataPortContractSuiteInput satisfies the 6-case guard checklist. */
test("isGitMetadataPortContractSuiteInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isGitMetadataPortContractSuiteInput, {
    validDefault: buildGitMetadataPortContractSuiteInput(),
    validOverride: buildGitMetadataPortContractSuiteInput({
      suiteName: "node git metadata adapter contract suite",
    }),
    omittedOptionalValid: [
      "createTimeoutPort",
      "createOutputBoundExceededPort",
      "createIoFailurePort",
    ].map((key) => omitKey(buildGitMetadataPortContractSuiteInput(), key)),
    corrupted: [
      invalidateGitMetadataPortContractSuiteInput({ suiteName: "" }),
      invalidateGitMetadataPortContractSuiteInput({
        createCleanUntaggedRepoPort: null,
      }),
      invalidateGitMetadataPortContractSuiteInput({ createDirtyRepoPort: 42 }),
      invalidateGitMetadataPortContractSuiteInput({
        createSpecTaggedRepoPort: "fn",
      }),
      invalidateGitMetadataPortContractSuiteInput({
        createNotAGitRepoPort: {},
      }),
      invalidateGitMetadataPortContractSuiteInput({
        createGitUnavailablePort: [],
      }),
      invalidateGitMetadataPortContractSuiteInput({ createTimeoutPort: 1 }),
      invalidateGitMetadataPortContractSuiteInput({
        createOutputBoundExceededPort: false,
      }),
      invalidateGitMetadataPortContractSuiteInput({
        createIoFailurePort: undefined,
      }),
    ],
    omittedRequired: [
      "suiteName",
      "createCleanUntaggedRepoPort",
      "createDirtyRepoPort",
      "createSpecTaggedRepoPort",
      "createNotAGitRepoPort",
      "createGitUnavailablePort",
    ].map((key) => omitKey(buildGitMetadataPortContractSuiteInput(), key)),
  });
}); // isGitMetadataPortContractSuiteInput validates valid and rejects invalid values
