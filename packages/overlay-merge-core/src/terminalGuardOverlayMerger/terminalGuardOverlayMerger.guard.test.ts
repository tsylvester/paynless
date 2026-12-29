import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildHarnessSchemaGuardPort,
  invalidateHarnessSchemaGuardPort,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildMergedTerminalAllowlist,
  buildOverlayMergeError,
  buildValidatedScopeGuardPolicy,
  invalidateMergedTerminalAllowlist,
  invalidateOverlayMergeError,
  invalidateValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import {
  isLoadScopeGuardPolicyDeps,
  isLoadScopeGuardPolicyFn,
  isLoadScopeGuardPolicyParams,
  isLoadScopeGuardPolicyPayload,
  isLoadScopeGuardPolicyReturn,
  isMergeTerminalGuardAllowlistDeps,
  isMergeTerminalGuardAllowlistFn,
  isMergeTerminalGuardAllowlistParams,
  isMergeTerminalGuardAllowlistPayload,
  isMergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.guard.ts";
import {
  buildLoadScopeGuardPolicyDeps,
  buildLoadScopeGuardPolicyParams,
  buildLoadScopeGuardPolicyPayload,
  buildLoadScopeGuardPolicyReturn,
  buildMergeTerminalGuardAllowlistDeps,
  buildMergeTerminalGuardAllowlistParams,
  buildMergeTerminalGuardAllowlistPayload,
  buildMergeTerminalGuardAllowlistReturn,
  invalidateLoadScopeGuardPolicyDeps,
  invalidateLoadScopeGuardPolicyParams,
  invalidateLoadScopeGuardPolicyPayload,
  invalidateMergeTerminalGuardAllowlistDeps,
  invalidateMergeTerminalGuardAllowlistParams,
  invalidateMergeTerminalGuardAllowlistPayload,
  mockLoadScopeGuardPolicy,
  mockMergeTerminalGuardAllowlist,
} from "./terminalGuardOverlayMerger.mock.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — default MergeTerminalGuardAllowlistDeps is accepted. */
test("isMergeTerminalGuardAllowlistDeps accepts valid default", () => {
  assert(
    isMergeTerminalGuardAllowlistDeps(buildMergeTerminalGuardAllowlistDeps()),
  );
}); // isMergeTerminalGuardAllowlistDeps accepts valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for MergeTerminalGuardAllowlistDeps are accepted. */
test("isMergeTerminalGuardAllowlistDeps accepts valid overrides", () => {
  assert(
    isMergeTerminalGuardAllowlistDeps(
      buildMergeTerminalGuardAllowlistDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
      }),
    ),
  );
}); // isMergeTerminalGuardAllowlistDeps accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for MergeTerminalGuardAllowlistDeps. */
test("isMergeTerminalGuardAllowlistDeps rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isMergeTerminalGuardAllowlistDeps(x));
  }
}); // isMergeTerminalGuardAllowlistDeps rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted collaborator fields are rejected for MergeTerminalGuardAllowlistDeps. */
test("isMergeTerminalGuardAllowlistDeps rejects corrupted fields", () => {
  assert(
    !isMergeTerminalGuardAllowlistDeps(
      invalidateMergeTerminalGuardAllowlistDeps({
        filesystemPort: invalidateFilesystemPort({ readText: "bad" }),
      }),
    ),
  );
  assert(
    !isMergeTerminalGuardAllowlistDeps(
      invalidateMergeTerminalGuardAllowlistDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: null,
        }),
      }),
    ),
  );
}); // isMergeTerminalGuardAllowlistDeps rejects corrupted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for MergeTerminalGuardAllowlistDeps. */
test("isMergeTerminalGuardAllowlistDeps rejects omitted fields", () => {
  const { filesystemPort: _f, ...noFs } =
    buildMergeTerminalGuardAllowlistDeps();
  const { harnessSchemaGuardPort: _g, ...noGuard } =
    buildMergeTerminalGuardAllowlistDeps();
  void _f;
  void _g;
  assert(!isMergeTerminalGuardAllowlistDeps(noFs));
  assert(!isMergeTerminalGuardAllowlistDeps(noGuard));
}); // isMergeTerminalGuardAllowlistDeps rejects omitted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — non-plain objects are rejected for MergeTerminalGuardAllowlistDeps. */
test("isMergeTerminalGuardAllowlistDeps rejects non-plain objects", () => {
  assert(!isMergeTerminalGuardAllowlistDeps(new Date()));
  assert(!isMergeTerminalGuardAllowlistDeps(new Map()));
}); // isMergeTerminalGuardAllowlistDeps rejects non-plain objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for MergeTerminalGuardAllowlistParams empty object. */
test("isMergeTerminalGuardAllowlistParams enforces empty plain object", () => {
  assert(
    isMergeTerminalGuardAllowlistParams(
      buildMergeTerminalGuardAllowlistParams(),
    ),
  );
  assert(isMergeTerminalGuardAllowlistParams({}));
  for (const x of [null, undefined, 1, "x", true, []]) {
    assert(!isMergeTerminalGuardAllowlistParams(x));
  }
  assert(
    !isMergeTerminalGuardAllowlistParams(
      invalidateMergeTerminalGuardAllowlistParams({ extra: true }),
    ),
  );
  assert(!isMergeTerminalGuardAllowlistParams(new Set()));
}); // isMergeTerminalGuardAllowlistParams enforces empty plain object

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for MergeTerminalGuardAllowlistPayload empty object. */
test("isMergeTerminalGuardAllowlistPayload enforces empty plain object", () => {
  assert(
    isMergeTerminalGuardAllowlistPayload(
      buildMergeTerminalGuardAllowlistPayload(),
    ),
  );
  assert(isMergeTerminalGuardAllowlistPayload({}));
  for (const x of [null, undefined, 1, "x", true, []]) {
    assert(!isMergeTerminalGuardAllowlistPayload(x));
  }
  assert(
    !isMergeTerminalGuardAllowlistPayload(
      invalidateMergeTerminalGuardAllowlistPayload({ extra: "bad" }),
    ),
  );
  assert(!isMergeTerminalGuardAllowlistPayload(new Date()));
}); // isMergeTerminalGuardAllowlistPayload enforces empty plain object

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for MergeTerminalGuardAllowlistReturn union. */
test("isMergeTerminalGuardAllowlistReturn accepts both arms and rejects invalid", () => {
  assert(
    isMergeTerminalGuardAllowlistReturn(
      buildMergeTerminalGuardAllowlistReturn(),
    ),
  );
  assert(
    isMergeTerminalGuardAllowlistReturn(
      buildMergeTerminalGuardAllowlistReturn(buildOverlayMergeError()),
    ),
  );
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isMergeTerminalGuardAllowlistReturn(x));
  }
  assert(
    !isMergeTerminalGuardAllowlistReturn(
      invalidateMergedTerminalAllowlist({ schema_version: 2 }),
    ),
  );
  assert(
    !isMergeTerminalGuardAllowlistReturn(
      invalidateOverlayMergeError({ detail: "unknown" }),
    ),
  );
  const { appliedOverlays: _a, ...missingField } =
    buildMergedTerminalAllowlist();
  void _a;
  assert(!isMergeTerminalGuardAllowlistReturn(missingField));
  assert(!isMergeTerminalGuardAllowlistReturn(new Map()));
}); // isMergeTerminalGuardAllowlistReturn accepts both arms and rejects invalid

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: isMergeTerminalGuardAllowlistFn accepts functions and rejects non-functions. */
test("isMergeTerminalGuardAllowlistFn accepts functions and rejects others", () => {
  assert(isMergeTerminalGuardAllowlistFn(mockMergeTerminalGuardAllowlist));
  for (const x of [null, undefined, 7, "x", true, [], {}]) {
    assert(!isMergeTerminalGuardAllowlistFn(x));
  }
}); // isMergeTerminalGuardAllowlistFn accepts functions and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — default LoadScopeGuardPolicyDeps is accepted. */
test("isLoadScopeGuardPolicyDeps accepts valid default", () => {
  assert(isLoadScopeGuardPolicyDeps(buildLoadScopeGuardPolicyDeps()));
}); // isLoadScopeGuardPolicyDeps accepts valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for LoadScopeGuardPolicyDeps are accepted. */
test("isLoadScopeGuardPolicyDeps accepts valid overrides", () => {
  assert(
    isLoadScopeGuardPolicyDeps(
      buildLoadScopeGuardPolicyDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
      }),
    ),
  );
}); // isLoadScopeGuardPolicyDeps accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for LoadScopeGuardPolicyDeps. */
test("isLoadScopeGuardPolicyDeps rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isLoadScopeGuardPolicyDeps(x));
  }
}); // isLoadScopeGuardPolicyDeps rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted collaborator fields are rejected for LoadScopeGuardPolicyDeps. */
test("isLoadScopeGuardPolicyDeps rejects corrupted fields", () => {
  assert(
    !isLoadScopeGuardPolicyDeps(
      invalidateLoadScopeGuardPolicyDeps({
        filesystemPort: invalidateFilesystemPort({ maxFileBytes: -1 }),
      }),
    ),
  );
  assert(
    !isLoadScopeGuardPolicyDeps(
      invalidateLoadScopeGuardPolicyDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parsePaynlessConfig: 123,
        }),
      }),
    ),
  );
}); // isLoadScopeGuardPolicyDeps rejects corrupted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for LoadScopeGuardPolicyDeps. */
test("isLoadScopeGuardPolicyDeps rejects omitted fields", () => {
  const { filesystemPort: _f, ...noFs } = buildLoadScopeGuardPolicyDeps();
  const { harnessSchemaGuardPort: _g, ...noGuard } =
    buildLoadScopeGuardPolicyDeps();
  void _f;
  void _g;
  assert(!isLoadScopeGuardPolicyDeps(noFs));
  assert(!isLoadScopeGuardPolicyDeps(noGuard));
}); // isLoadScopeGuardPolicyDeps rejects omitted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — non-plain objects are rejected for LoadScopeGuardPolicyDeps. */
test("isLoadScopeGuardPolicyDeps rejects non-plain objects", () => {
  assert(!isLoadScopeGuardPolicyDeps(new Date()));
  assert(!isLoadScopeGuardPolicyDeps(new Set()));
}); // isLoadScopeGuardPolicyDeps rejects non-plain objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for LoadScopeGuardPolicyParams empty object. */
test("isLoadScopeGuardPolicyParams enforces empty plain object", () => {
  assert(isLoadScopeGuardPolicyParams(buildLoadScopeGuardPolicyParams()));
  assert(isLoadScopeGuardPolicyParams({}));
  for (const x of [null, undefined, 1, "x", true, []]) {
    assert(!isLoadScopeGuardPolicyParams(x));
  }
  assert(
    !isLoadScopeGuardPolicyParams(
      invalidateLoadScopeGuardPolicyParams({ extra: 1 }),
    ),
  );
  assert(!isLoadScopeGuardPolicyParams(new Map()));
}); // isLoadScopeGuardPolicyParams enforces empty plain object

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for LoadScopeGuardPolicyPayload empty object. */
test("isLoadScopeGuardPolicyPayload enforces empty plain object", () => {
  assert(isLoadScopeGuardPolicyPayload(buildLoadScopeGuardPolicyPayload()));
  assert(isLoadScopeGuardPolicyPayload({}));
  for (const x of [null, undefined, 1, "x", true, []]) {
    assert(!isLoadScopeGuardPolicyPayload(x));
  }
  assert(
    !isLoadScopeGuardPolicyPayload(
      invalidateLoadScopeGuardPolicyPayload({ extra: true }),
    ),
  );
  assert(!isLoadScopeGuardPolicyPayload(new Date()));
}); // isLoadScopeGuardPolicyPayload enforces empty plain object

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: 6-case checklist for LoadScopeGuardPolicyReturn union. */
test("isLoadScopeGuardPolicyReturn accepts both arms and rejects invalid", () => {
  assert(isLoadScopeGuardPolicyReturn(buildLoadScopeGuardPolicyReturn()));
  assert(
    isLoadScopeGuardPolicyReturn(
      buildLoadScopeGuardPolicyReturn(buildOverlayMergeError()),
    ),
  );
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isLoadScopeGuardPolicyReturn(x));
  }
  assert(
    !isLoadScopeGuardPolicyReturn(
      invalidateValidatedScopeGuardPolicy({ schema_version: "1" }),
    ),
  );
  assert(
    !isLoadScopeGuardPolicyReturn(
      invalidateOverlayMergeError({ disposition: "unknown" }),
    ),
  );
  const { fields: _f, ...missingField } = buildValidatedScopeGuardPolicy();
  void _f;
  assert(!isLoadScopeGuardPolicyReturn(missingField));
  assert(!isLoadScopeGuardPolicyReturn(new Set()));
}); // isLoadScopeGuardPolicyReturn accepts both arms and rejects invalid

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: isLoadScopeGuardPolicyFn accepts functions and rejects non-functions. */
test("isLoadScopeGuardPolicyFn accepts functions and rejects others", () => {
  assert(isLoadScopeGuardPolicyFn(mockLoadScopeGuardPolicy));
  for (const x of [null, undefined, 7, "x", true, [], {}]) {
    assert(!isLoadScopeGuardPolicyFn(x));
  }
}); // isLoadScopeGuardPolicyFn accepts functions and rejects others
