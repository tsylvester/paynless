import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isGitMetadataPort,
  isGitMetadataPortOperationName,
} from "./gitMetadataPort.guard.ts";
import {
  buildGitMetadataPort,
  invalidateGitMetadataPort,
} from "./gitMetadataPort.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(record: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([entryKey]) => entryKey !== key),
  );
}

/** Covers: REQ-M3-GM-01 — Contract: isGitMetadataPortOperationName accepts the closed three-operation set and rejects other values. */
test("isGitMetadataPortOperationName narrows closed operation names", () => {
  for (const valid of [
    "checkWorktreeCleanliness",
    "getHeadCommitAndTags",
    "listSpecTags",
  ]) {
    assert.equal(isGitMetadataPortOperationName(valid), true);
  }
  for (const invalid of [...NON_OBJECTS, "unknown", "LISTSPECTAGS", ""]) {
    assert.equal(isGitMetadataPortOperationName(invalid), false);
  }
}); // isGitMetadataPortOperationName narrows closed operation names

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03 — Contract: case 1 — the builder's valid default GitMetadataPort is accepted. */
test("isGitMetadataPort accepts the valid default", () => {
  assert.equal(isGitMetadataPort(buildGitMetadataPort()), true);
}); // isGitMetadataPort accepts the valid default

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03 — Contract: case 2 — valid overrides on GitMetadataPort are accepted. */
test("isGitMetadataPort accepts valid overrides", () => {
  assert.equal(
    isGitMetadataPort(
      buildGitMetadataPort({
        targetRoot: "/srv/paynless-staging",
        timeoutMs: 2_000,
        maxOutputBytes: 65_536,
        evaluationContext: "paynless-staging",
      }),
    ),
    true,
  );
}); // isGitMetadataPort accepts valid overrides

/** Covers: REQ-M3-GM-01 — Contract: case 3 — null, undefined, primitives, and arrays are rejected. */
test("isGitMetadataPort rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.equal(isGitMetadataPort(value), false);
  }
}); // isGitMetadataPort rejects non-objects

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03 — Contract: case 4 — each property on GitMetadataPort, corrupted in turn, is rejected. */
test("isGitMetadataPort rejects each corrupted property", () => {
  const corruptedCases: readonly unknown[] = [
    invalidateGitMetadataPort({ targetRoot: "" }),
    invalidateGitMetadataPort({ targetRoot: 42 }),
    invalidateGitMetadataPort({ targetRoot: null }),
    invalidateGitMetadataPort({ timeoutMs: 0 }),
    invalidateGitMetadataPort({ timeoutMs: -1 }),
    invalidateGitMetadataPort({ timeoutMs: 1.5 }),
    invalidateGitMetadataPort({ timeoutMs: Number.POSITIVE_INFINITY }),
    invalidateGitMetadataPort({ timeoutMs: "5000" }),
    invalidateGitMetadataPort({ maxOutputBytes: 0 }),
    invalidateGitMetadataPort({ maxOutputBytes: -10 }),
    invalidateGitMetadataPort({ maxOutputBytes: 1024.5 }),
    invalidateGitMetadataPort({ maxOutputBytes: Number.NaN }),
    invalidateGitMetadataPort({ maxOutputBytes: "1048576" }),
    invalidateGitMetadataPort({ evaluationContext: "invalid-context" }),
    invalidateGitMetadataPort({ evaluationContext: 123 }),
    invalidateGitMetadataPort({ evaluationContext: null }),
    invalidateGitMetadataPort({ checkWorktreeCleanliness: null }),
    invalidateGitMetadataPort({ getHeadCommitAndTags: "fn" }),
    invalidateGitMetadataPort({ listSpecTags: 123 }),
  ];
  for (const corrupted of corruptedCases) {
    assert.equal(isGitMetadataPort(corrupted), false);
  }
}); // isGitMetadataPort rejects each corrupted property

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03 — Contract: case 5 — each required property on GitMetadataPort, omitted in turn, is rejected. */
test("isGitMetadataPort rejects each omitted required property", () => {
  const valid = buildGitMetadataPort();
  const requiredKeys: readonly string[] = [
    "targetRoot",
    "timeoutMs",
    "maxOutputBytes",
    "checkWorktreeCleanliness",
    "getHeadCommitAndTags",
    "listSpecTags",
  ];
  for (const key of requiredKeys) {
    assert.equal(isGitMetadataPort(omitKey(valid, key)), false);
  }
}); // isGitMetadataPort rejects each omitted required property

/** Covers: REQ-M3-GM-03 — Contract: case 6 — optional evaluationContext is accepted when omitted and rejected when present as undefined. */
test("isGitMetadataPort handles optional evaluationContext", () => {
  assert.equal(
    isGitMetadataPort(omitKey(buildGitMetadataPort(), "evaluationContext")),
    true,
  );
  assert.equal(
    isGitMetadataPort(
      invalidateGitMetadataPort({ evaluationContext: undefined }),
    ),
    false,
  );
}); // isGitMetadataPort handles optional evaluationContext
