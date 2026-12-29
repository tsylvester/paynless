import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildDeclarativeJsonObject,
  buildHarnessSchemaGuardError,
  buildPaynlessConfigToolchains,
  invalidateDeclarativeJsonObject,
  invalidateHarnessSchemaGuardError,
  invalidatePaynlessConfigToolchains,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  isMergedOrchestratorSettings,
  isMergedTerminalAllowlist,
  isOverlayManagedConfigKind,
  isOverlayMergeDisposition,
  isOverlayMergeError,
  isOverlayMergeRefusalDetail,
  isTerminalAllowlistOverlayKind,
  isValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.guard.ts";
import {
  OVERLAY_MANAGED_CONFIG_KINDS,
  OVERLAY_MERGE_DISPOSITIONS,
  OVERLAY_MERGE_REFUSAL_DETAILS,
  TERMINAL_ALLOWLIST_OVERLAY_KINDS,
} from "./overlayMergeTypes.interface.ts";
import {
  buildMergedOrchestratorSettings,
  buildMergedTerminalAllowlist,
  buildOverlayManagedConfigKind,
  buildOverlayMergeDisposition,
  buildOverlayMergeError,
  buildOverlayMergeRefusalDetail,
  buildTerminalAllowlistOverlayKind,
  buildValidatedScopeGuardPolicy,
  invalidateMergedOrchestratorSettings,
  invalidateMergedTerminalAllowlist,
  invalidateOverlayMergeError,
  invalidateValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.mock.ts";

/** Covers: REQ-M2-OMC-01 | Contract: isOverlayManagedConfigKind accepts all six managed config kinds and rejects vendor IDE JSON and unknown values. */
test("isOverlayManagedConfigKind accepts all six kinds and rejects others", () => {
  assert(isOverlayManagedConfigKind(buildOverlayManagedConfigKind()));
  for (const kind of OVERLAY_MANAGED_CONFIG_KINDS) {
    assert(isOverlayManagedConfigKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "paynless-manifest.json",
    ".paynless.lock.json",
    ".claude/settings.json",
    ".vscode/settings.json",
    ".cursor/hooks.json",
    [],
    {},
  ]) {
    assert(!isOverlayManagedConfigKind(invalid));
  }
}); // isOverlayManagedConfigKind accepts all six kinds and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: isTerminalAllowlistOverlayKind accepts both optional Class C overlay kinds and rejects others. */
test("isTerminalAllowlistOverlayKind accepts both overlay kinds and rejects others", () => {
  assert(isTerminalAllowlistOverlayKind(buildTerminalAllowlistOverlayKind()));
  for (const kind of TERMINAL_ALLOWLIST_OVERLAY_KINDS) {
    assert(isTerminalAllowlistOverlayKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    ".agent/terminal-guard/allowlist.json",
    ".agent/scope-guard/policy.json",
    ".vscode/settings.json",
    [],
    {},
  ]) {
    assert(!isTerminalAllowlistOverlayKind(invalid));
  }
}); // isTerminalAllowlistOverlayKind accepts both overlay kinds and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: isOverlayMergeDisposition accepts valueRefusal and preEffectFailure and rejects others. */
test("isOverlayMergeDisposition accepts closed dispositions and rejects others", () => {
  assert(isOverlayMergeDisposition(buildOverlayMergeDisposition()));
  for (const disposition of OVERLAY_MERGE_DISPOSITIONS) {
    assert(isOverlayMergeDisposition(disposition));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "settledPostEffectFailure",
    "inFlightUnknownOutcome",
    [],
    {},
  ]) {
    assert(!isOverlayMergeDisposition(invalid));
  }
}); // isOverlayMergeDisposition accepts closed dispositions and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: isOverlayMergeRefusalDetail accepts all eight closed refusal details and rejects others. */
test("isOverlayMergeRefusalDetail accepts all eight details and rejects others", () => {
  assert(isOverlayMergeRefusalDetail(buildOverlayMergeRefusalDetail()));
  for (const detail of OVERLAY_MERGE_REFUSAL_DETAILS) {
    assert(isOverlayMergeRefusalDetail(detail));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "exit-3",
    "unknown-detail",
    [],
    {},
  ]) {
    assert(!isOverlayMergeRefusalDetail(invalid));
  }
}); // isOverlayMergeRefusalDetail accepts all eight details and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — the builder default for MergedTerminalAllowlist is accepted. */
test("isMergedTerminalAllowlist accepts the valid default", () => {
  assert(isMergedTerminalAllowlist(buildMergedTerminalAllowlist()));
}); // isMergedTerminalAllowlist accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for MergedTerminalAllowlist are accepted. */
test("isMergedTerminalAllowlist accepts valid overrides", () => {
  assert(
    isMergedTerminalAllowlist(
      buildMergedTerminalAllowlist({
        toolchains: buildPaynlessConfigToolchains({}),
        fields: buildDeclarativeJsonObject({ schema_version: 1 }),
        appliedOverlays: [
          ".paynless.json",
          ".agent/terminal-guard/allowlist.local.json",
        ],
      }),
    ),
  );
  assert(
    isMergedTerminalAllowlist(
      buildMergedTerminalAllowlist({ appliedOverlays: [] }),
    ),
  );
}); // isMergedTerminalAllowlist accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for MergedTerminalAllowlist. */
test("isMergedTerminalAllowlist rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isMergedTerminalAllowlist(x));
  }
}); // isMergedTerminalAllowlist rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted fields are rejected for MergedTerminalAllowlist. */
test("isMergedTerminalAllowlist rejects corrupted fields", () => {
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({ schema_version: 2 }),
    ),
  );
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({
        toolchains: invalidatePaynlessConfigToolchains({ rust: "invalid" }),
      }),
    ),
  );
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({
        fields: invalidateDeclarativeJsonObject({ fn: () => true }),
      }),
    ),
  );
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({ appliedOverlays: "not-an-array" }),
    ),
  );
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({
        appliedOverlays: [".vscode/settings.json"],
      }),
    ),
  );
}); // isMergedTerminalAllowlist rejects corrupted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for MergedTerminalAllowlist. */
test("isMergedTerminalAllowlist rejects omitted required fields", () => {
  const { schema_version: _v, ...noVersion } = buildMergedTerminalAllowlist();
  const { toolchains: _t, ...noToolchains } = buildMergedTerminalAllowlist();
  const { fields: _f, ...noFields } = buildMergedTerminalAllowlist();
  const { appliedOverlays: _o, ...noOverlays } = buildMergedTerminalAllowlist();
  void _v;
  void _t;
  void _f;
  void _o;
  assert(!isMergedTerminalAllowlist(noVersion));
  assert(!isMergedTerminalAllowlist(noToolchains));
  assert(!isMergedTerminalAllowlist(noFields));
  assert(!isMergedTerminalAllowlist(noOverlays));
}); // isMergedTerminalAllowlist rejects omitted required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — duplicate appliedOverlays entries and class instances are rejected for MergedTerminalAllowlist. */
test("isMergedTerminalAllowlist rejects duplicate appliedOverlays and non-plain objects", () => {
  assert(
    !isMergedTerminalAllowlist(
      invalidateMergedTerminalAllowlist({
        appliedOverlays: [".paynless.json", ".paynless.json"],
      }),
    ),
  );
  assert(!isMergedTerminalAllowlist(new Date()));
}); // isMergedTerminalAllowlist rejects duplicate appliedOverlays and non-plain objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — the builder default for ValidatedScopeGuardPolicy is accepted. */
test("isValidatedScopeGuardPolicy accepts the valid default", () => {
  assert(isValidatedScopeGuardPolicy(buildValidatedScopeGuardPolicy()));
}); // isValidatedScopeGuardPolicy accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for ValidatedScopeGuardPolicy are accepted. */
test("isValidatedScopeGuardPolicy accepts valid overrides", () => {
  assert(
    isValidatedScopeGuardPolicy(
      buildValidatedScopeGuardPolicy({
        fields: buildDeclarativeJsonObject({
          schema_version: 1,
          roles: { implement: { read: "any", write: ["packages/"] } },
        }),
      }),
    ),
  );
}); // isValidatedScopeGuardPolicy accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for ValidatedScopeGuardPolicy. */
test("isValidatedScopeGuardPolicy rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isValidatedScopeGuardPolicy(x));
  }
}); // isValidatedScopeGuardPolicy rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted fields are rejected for ValidatedScopeGuardPolicy. */
test("isValidatedScopeGuardPolicy rejects corrupted fields", () => {
  assert(
    !isValidatedScopeGuardPolicy(
      invalidateValidatedScopeGuardPolicy({ schema_version: "1" }),
    ),
  );
  assert(
    !isValidatedScopeGuardPolicy(
      invalidateValidatedScopeGuardPolicy({
        fields: invalidateDeclarativeJsonObject({ invalid: Number.NaN }),
      }),
    ),
  );
}); // isValidatedScopeGuardPolicy rejects corrupted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for ValidatedScopeGuardPolicy. */
test("isValidatedScopeGuardPolicy rejects omitted required fields", () => {
  const { schema_version: _v, ...noVersion } = buildValidatedScopeGuardPolicy();
  const { fields: _f, ...noFields } = buildValidatedScopeGuardPolicy();
  void _v;
  void _f;
  assert(!isValidatedScopeGuardPolicy(noVersion));
  assert(!isValidatedScopeGuardPolicy(noFields));
}); // isValidatedScopeGuardPolicy rejects omitted required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — non-plain objects and non-integer schema_version are rejected for ValidatedScopeGuardPolicy. */
test("isValidatedScopeGuardPolicy rejects non-plain objects and non-integer schema_version", () => {
  assert(
    !isValidatedScopeGuardPolicy(
      invalidateValidatedScopeGuardPolicy({ schema_version: 1.5 }),
    ),
  );
  assert(!isValidatedScopeGuardPolicy(new Map()));
}); // isValidatedScopeGuardPolicy rejects non-plain objects and non-integer schema_version

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — the builder default for MergedOrchestratorSettings is accepted. */
test("isMergedOrchestratorSettings accepts the valid default", () => {
  assert(isMergedOrchestratorSettings(buildMergedOrchestratorSettings()));
}); // isMergedOrchestratorSettings accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for MergedOrchestratorSettings are accepted. */
test("isMergedOrchestratorSettings accepts valid overrides", () => {
  assert(
    isMergedOrchestratorSettings(
      buildMergedOrchestratorSettings({
        fields: buildDeclarativeJsonObject({
          schema_version: 1,
          maxConcurrency: 4,
        }),
        localOverlayApplied: true,
      }),
    ),
  );
}); // isMergedOrchestratorSettings accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for MergedOrchestratorSettings. */
test("isMergedOrchestratorSettings rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isMergedOrchestratorSettings(x));
  }
}); // isMergedOrchestratorSettings rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted fields are rejected for MergedOrchestratorSettings. */
test("isMergedOrchestratorSettings rejects corrupted fields", () => {
  assert(
    !isMergedOrchestratorSettings(
      invalidateMergedOrchestratorSettings({ schema_version: 0 }),
    ),
  );
  assert(
    !isMergedOrchestratorSettings(
      invalidateMergedOrchestratorSettings({
        fields: invalidateDeclarativeJsonObject({ bad: Symbol("x") }),
      }),
    ),
  );
  assert(
    !isMergedOrchestratorSettings(
      invalidateMergedOrchestratorSettings({ localOverlayApplied: "true" }),
    ),
  );
}); // isMergedOrchestratorSettings rejects corrupted fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for MergedOrchestratorSettings. */
test("isMergedOrchestratorSettings rejects omitted required fields", () => {
  const { schema_version: _v, ...noVersion } =
    buildMergedOrchestratorSettings();
  const { fields: _f, ...noFields } = buildMergedOrchestratorSettings();
  const { localOverlayApplied: _a, ...noApplied } =
    buildMergedOrchestratorSettings();
  void _v;
  void _f;
  void _a;
  assert(!isMergedOrchestratorSettings(noVersion));
  assert(!isMergedOrchestratorSettings(noFields));
  assert(!isMergedOrchestratorSettings(noApplied));
}); // isMergedOrchestratorSettings rejects omitted required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — non-plain objects and non-declarative nested fields are rejected for MergedOrchestratorSettings. */
test("isMergedOrchestratorSettings rejects non-plain objects and non-finite nested values", () => {
  assert(
    !isMergedOrchestratorSettings(
      invalidateMergedOrchestratorSettings({
        fields: invalidateDeclarativeJsonObject({ limit: Infinity }),
      }),
    ),
  );
  assert(!isMergedOrchestratorSettings(new Set()));
}); // isMergedOrchestratorSettings rejects non-plain objects and non-finite nested values

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 1 — the builder default for OverlayMergeError is accepted. */
test("isOverlayMergeError accepts the valid default", () => {
  assert(isOverlayMergeError(buildOverlayMergeError()));
}); // isOverlayMergeError accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 2 — valid overrides for OverlayMergeError are accepted. */
test("isOverlayMergeError accepts valid overrides", () => {
  assert(
    isOverlayMergeError(
      buildOverlayMergeError({
        disposition: "preEffectFailure",
        detail: "unreadable-config-input",
        path: ".agent/orchestrate/settings.json",
        message: "Failed to read .agent/orchestrate/settings.json.",
        schemaGuardError: buildHarnessSchemaGuardError(),
        source: new Error("EACCES"),
      }),
    ),
  );
}); // isOverlayMergeError accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for OverlayMergeError. */
test("isOverlayMergeError rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isOverlayMergeError(x));
  }
}); // isOverlayMergeError rejects non-objects

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 4 — corrupted required fields are rejected for OverlayMergeError. */
test("isOverlayMergeError rejects corrupted required fields", () => {
  assert(
    !isOverlayMergeError(
      invalidateOverlayMergeError({ disposition: "settledPostEffectFailure" }),
    ),
  );
  assert(
    !isOverlayMergeError(
      invalidateOverlayMergeError({ detail: "unknown-detail" }),
    ),
  );
  assert(!isOverlayMergeError(invalidateOverlayMergeError({ path: "" })));
  assert(!isOverlayMergeError(invalidateOverlayMergeError({ message: "" })));
}); // isOverlayMergeError rejects corrupted required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 5 — omitted required fields are rejected for OverlayMergeError. */
test("isOverlayMergeError rejects omitted required fields", () => {
  const { disposition: _d, ...noDisp } = buildOverlayMergeError();
  const { detail: _t, ...noDetail } = buildOverlayMergeError();
  const { path: _p, ...noPath } = buildOverlayMergeError();
  const { message: _m, ...noMsg } = buildOverlayMergeError();
  void _d;
  void _t;
  void _p;
  void _m;
  assert(!isOverlayMergeError(noDisp));
  assert(!isOverlayMergeError(noDetail));
  assert(!isOverlayMergeError(noPath));
  assert(!isOverlayMergeError(noMsg));
}); // isOverlayMergeError rejects omitted required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: case 6 — optional schemaGuardError and source may be omitted, and are rejected when present with invalid values. */
test("isOverlayMergeError handles optional schemaGuardError and source", () => {
  const { schemaGuardError: _s, ...withoutOptional } = buildOverlayMergeError();
  void _s;
  assert(isOverlayMergeError(withoutOptional));
  assert(
    !isOverlayMergeError(
      invalidateOverlayMergeError({
        schemaGuardError: invalidateHarnessSchemaGuardError({ detail: "bad" }),
      }),
    ),
  );
  assert(
    !isOverlayMergeError(
      invalidateOverlayMergeError({ source: "not-an-error" }),
    ),
  );
}); // isOverlayMergeError handles optional schemaGuardError and source
