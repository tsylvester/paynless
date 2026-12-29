import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import {
  buildSelfVerifyFailOutcome,
  buildSelfVerifyReport,
  invalidateSelfVerifyFailOutcome,
  invalidateSelfVerifyPassOutcome,
} from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import {
  isVerifyDocsAgentsLinkIntegrityDeps,
  isVerifyDocsAgentsLinkIntegrityFn,
  isVerifyDocsAgentsLinkIntegrityParams,
  isVerifyDocsAgentsLinkIntegrityPayload,
  isVerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.guard.ts";
import {
  buildVerifyDocsAgentsLinkIntegrityDeps,
  buildVerifyDocsAgentsLinkIntegrityParams,
  buildVerifyDocsAgentsLinkIntegrityPayload,
  buildVerifyDocsAgentsLinkIntegrityReturn,
  invalidateVerifyDocsAgentsLinkIntegrityDeps,
  mockVerifyDocsAgentsLinkIntegrity,
} from "./docsAgentsLinkIntegrityVerifier.mock.ts";

/** Covers: REQ-M2-SVC-04 | Contract: case 1 — isVerifyDocsAgentsLinkIntegrityDeps accepts the builder's valid default. */
test("isVerifyDocsAgentsLinkIntegrityDeps accepts the valid default", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(
      buildVerifyDocsAgentsLinkIntegrityDeps(),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityDeps accepts the valid default

/** Covers: REQ-M2-SVC-04 | Contract: case 2 — isVerifyDocsAgentsLinkIntegrityDeps accepts valid overrides. */
test("isVerifyDocsAgentsLinkIntegrityDeps accepts valid overrides", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(
      buildVerifyDocsAgentsLinkIntegrityDeps({
        standardsCorpusPort: buildStandardsCorpusPort(),
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/override" }),
      }),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityDeps accepts valid overrides

/** Covers: REQ-M2-SVC-04 | Contract: case 3 — isVerifyDocsAgentsLinkIntegrityDeps rejects null, undefined, primitives, and arrays. */
test("isVerifyDocsAgentsLinkIntegrityDeps rejects non-objects", () => {
  for (const value of [null, undefined, 42, "deps", true, []]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityDeps(value), false);
  }
}); // isVerifyDocsAgentsLinkIntegrityDeps rejects non-objects

/** Covers: REQ-M2-SVC-04 | Contract: case 4 — isVerifyDocsAgentsLinkIntegrityDeps rejects each corrupted property. */
test("isVerifyDocsAgentsLinkIntegrityDeps rejects each corrupted property", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(
      invalidateVerifyDocsAgentsLinkIntegrityDeps({
        standardsCorpusPort: { getInventory: "not-a-function" },
      }),
    ),
    false,
  );
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(
      invalidateVerifyDocsAgentsLinkIntegrityDeps({
        filesystemPort: { targetRoot: "" },
      }),
    ),
    false,
  );
}); // isVerifyDocsAgentsLinkIntegrityDeps rejects each corrupted property

/** Covers: REQ-M2-SVC-04 | Contract: case 5 — isVerifyDocsAgentsLinkIntegrityDeps rejects each omitted required property. */
test("isVerifyDocsAgentsLinkIntegrityDeps rejects each omitted required property", () => {
  const { standardsCorpusPort: omittedStandards, ...missingStandards } =
    buildVerifyDocsAgentsLinkIntegrityDeps();
  const { filesystemPort: omittedFilesystem, ...missingFilesystem } =
    buildVerifyDocsAgentsLinkIntegrityDeps();
  void omittedStandards;
  void omittedFilesystem;
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(missingStandards),
    false,
  );
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(missingFilesystem),
    false,
  );
}); // isVerifyDocsAgentsLinkIntegrityDeps rejects each omitted required property

/** Covers: REQ-M2-SVC-04 | Contract: case 1 — isVerifyDocsAgentsLinkIntegrityParams accepts the fieldless valid default. */
test("isVerifyDocsAgentsLinkIntegrityParams accepts the valid default", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityParams(
      buildVerifyDocsAgentsLinkIntegrityParams(),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityParams accepts the valid default

/** Covers: REQ-M2-SVC-04 | Contract: case 3 and extra keys — isVerifyDocsAgentsLinkIntegrityParams rejects non-objects and non-empty objects. */
test("isVerifyDocsAgentsLinkIntegrityParams rejects non-objects and unexpected keys", () => {
  for (const value of [null, undefined, 0, "params", [], { extra: true }]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityParams(value), false);
  }
}); // isVerifyDocsAgentsLinkIntegrityParams rejects non-objects and unexpected keys

/** Covers: REQ-M2-SVC-04 | Contract: case 1 — isVerifyDocsAgentsLinkIntegrityPayload accepts the fieldless valid default. */
test("isVerifyDocsAgentsLinkIntegrityPayload accepts the valid default", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityPayload(
      buildVerifyDocsAgentsLinkIntegrityPayload(),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityPayload accepts the valid default

/** Covers: REQ-M2-SVC-04 | Contract: case 3 and extra keys — isVerifyDocsAgentsLinkIntegrityPayload rejects non-objects and non-empty objects. */
test("isVerifyDocsAgentsLinkIntegrityPayload rejects non-objects and unexpected keys", () => {
  for (const value of [null, undefined, 0, "payload", [], { extra: true }]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityPayload(value), false);
  }
}); // isVerifyDocsAgentsLinkIntegrityPayload rejects non-objects and unexpected keys

/** Covers: REQ-M2-SVC-04 | Contract: case 1 — isVerifyDocsAgentsLinkIntegrityReturn accepts the builder's valid pass default. */
test("isVerifyDocsAgentsLinkIntegrityReturn accepts the valid default", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityReturn(
      buildVerifyDocsAgentsLinkIntegrityReturn(),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityReturn accepts the valid default

/** Covers: REQ-M2-SVC-04 | Contract: case 2 — isVerifyDocsAgentsLinkIntegrityReturn accepts a valid fail outcome override. */
test("isVerifyDocsAgentsLinkIntegrityReturn accepts valid fail outcome override", () => {
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityReturn(
      buildVerifyDocsAgentsLinkIntegrityReturn(buildSelfVerifyFailOutcome()),
    ),
    true,
  );
}); // isVerifyDocsAgentsLinkIntegrityReturn accepts valid fail outcome override

/** Covers: REQ-M2-SVC-04 | Contract: case 3 and 4 — isVerifyDocsAgentsLinkIntegrityReturn rejects non-objects and malformed outcomes. */
test("isVerifyDocsAgentsLinkIntegrityReturn rejects non-objects and malformed outcomes", () => {
  for (const value of [
    null,
    undefined,
    1,
    "pass",
    [],
    invalidateSelfVerifyPassOutcome({ status: "unknown" }),
    invalidateSelfVerifyFailOutcome({
      report: buildSelfVerifyReport({ findings: [] }),
    }),
  ]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityReturn(value), false);
  }
}); // isVerifyDocsAgentsLinkIntegrityReturn rejects non-objects and malformed outcomes

/** Covers: REQ-M2-SVC-04 | Contract: isVerifyDocsAgentsLinkIntegrityFn satisfies the 6-case checklist for function values. */
test("isVerifyDocsAgentsLinkIntegrityFn enforces the 6-case checklist", () => {
  // 1. Valid mock function accepted
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityFn(mockVerifyDocsAgentsLinkIntegrity),
    true,
  );
  // 2. Valid async arrow function override accepted
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityFn(async () =>
      buildVerifyDocsAgentsLinkIntegrityReturn(),
    ),
    true,
  );
  // 3. Nullish values rejected
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn(null), false);
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn(undefined), false);
  // 4. Primitives rejected
  for (const value of [0, 1, "fn", true, false]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn(value), false);
  }
  // 5. Plain objects and arrays rejected
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn({}), false);
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn([]), false);
  // 6. Non-plain object instances rejected
  for (const value of [new Date(), new Map(), new Set()]) {
    assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn(value), false);
  }
}); // isVerifyDocsAgentsLinkIntegrityFn enforces the 6-case checklist
