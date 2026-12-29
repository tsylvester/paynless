import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  DeclarativeJsonArray,
  DeclarativeJsonObject,
  DeclarativeJsonPrimitive,
  DeclarativeJsonValue,
  ExcludedVendorIdeJsonPattern,
  HarnessGuardConfigKind,
  HarnessOwnedJsonKind,
  HarnessSchemaGuardDisposition,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  SupportedHarnessSchemaVersion,
  VendorIdeJsonExclusionPredicate,
  VendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.interface.ts";

/** Covers: REQ-M1-SCH-01 | Contract: SupportedHarnessSchemaVersion admits integer literal 1. */
test("SupportedHarnessSchemaVersion admits integer literal 1", () => {
  const version: SupportedHarnessSchemaVersion = 1;
  assert.strictEqual(version, 1);
}); // SupportedHarnessSchemaVersion admits integer literal 1

/** Covers: REQ-M1-SCH-01 | Contract: HarnessOwnedJsonKind admits all eight enumerated ITEM-05 harness-owned JSON file kinds. */
test("HarnessOwnedJsonKind admits all eight harness-owned JSON kinds", () => {
  const kinds: readonly HarnessOwnedJsonKind[] = [
    "paynless-manifest.json",
    ".paynless.json",
    ".paynless.lock.json",
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];
  assert.strictEqual(kinds.length, 8);
}); // HarnessOwnedJsonKind admits all eight harness-owned JSON kinds

/** Covers: REQ-M1-SCH-01 | Contract: HarnessGuardConfigKind admits all five guard and orchestrator config kinds and is assignable to HarnessOwnedJsonKind. */
test("HarnessGuardConfigKind admits all five guard config kinds", () => {
  const guardKinds: readonly HarnessGuardConfigKind[] = [
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];
  const ownedKinds: readonly HarnessOwnedJsonKind[] = guardKinds;
  assert.strictEqual(ownedKinds.length, 5);
}); // HarnessGuardConfigKind admits all five guard config kinds

/** Covers: REQ-M1-SCH-02 | Contract: ExcludedVendorIdeJsonPattern admits all three excluded vendor IDE JSON path descriptors. */
test("ExcludedVendorIdeJsonPattern admits all three vendor IDE JSON descriptors", () => {
  const patterns: readonly ExcludedVendorIdeJsonPattern[] = [
    ".claude/settings*.json",
    ".vscode/settings.json",
    ".cursor/hooks.json",
  ];
  assert.strictEqual(patterns.length, 3);
}); // ExcludedVendorIdeJsonPattern admits all three vendor IDE JSON descriptors

/** Covers: REQ-M1-SCH-02 | Contract: VendorIdeJsonExclusionPredicateParams requires exactly normalizedPath. */
test("VendorIdeJsonExclusionPredicateParams has the required surface", () => {
  const surface: Record<keyof VendorIdeJsonExclusionPredicateParams, true> = {
    normalizedPath: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // VendorIdeJsonExclusionPredicateParams has the required surface

/** Covers: REQ-M1-SCH-02 | Contract: VendorIdeJsonExclusionPredicate parameter 0 requires exactly normalizedPath. */
test("VendorIdeJsonExclusionPredicate has the required params surface", () => {
  const surface: Record<
    keyof Parameters<VendorIdeJsonExclusionPredicate>[0],
    true
  > = {
    normalizedPath: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // VendorIdeJsonExclusionPredicate has the required params surface

/** Covers: REQ-M1-SCH-02 | Contract: VendorIdeJsonExclusionPredicate declared return admits boolean. */
test("VendorIdeJsonExclusionPredicate returns boolean", () => {
  const excluded: boolean = true;
  const returned: ReturnType<VendorIdeJsonExclusionPredicate> = excluded;
  assert.strictEqual(returned, true);
}); // VendorIdeJsonExclusionPredicate returns boolean

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardDisposition admits valueRefusal. */
test("HarnessSchemaGuardDisposition admits valueRefusal", () => {
  const disposition: HarnessSchemaGuardDisposition = "valueRefusal";
  assert.strictEqual(disposition, "valueRefusal");
}); // HarnessSchemaGuardDisposition admits valueRefusal

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-06 | Contract: HarnessSchemaGuardRefusalDetail admits all seven closed refusal details. */
test("HarnessSchemaGuardRefusalDetail admits all seven refusal details", () => {
  const details: readonly HarnessSchemaGuardRefusalDetail[] = [
    "missing-schema-version",
    "non-integer-schema-version",
    "unsupported-schema-version",
    "malformed-or-non-declarative-json",
    "schema-shape-violation",
    "invalid-path",
    "forbidden-class-d-or-site-path",
  ];
  assert.strictEqual(details.length, 7);
}); // HarnessSchemaGuardRefusalDetail admits all seven refusal details

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardError key surface is disposition, detail, message, kind, and path. */
test("HarnessSchemaGuardError has the required surface", () => {
  const surface: Record<keyof HarnessSchemaGuardError, true> = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardError has the required surface

/** Covers: REQ-M1-SCH-06 | Contract: DeclarativeJsonPrimitive admits string, number, boolean, and null. */
test("DeclarativeJsonPrimitive admits all four primitive members", () => {
  const text: DeclarativeJsonPrimitive = "declarative";
  const count: DeclarativeJsonPrimitive = 1;
  const flag: DeclarativeJsonPrimitive = false;
  const empty: DeclarativeJsonPrimitive = null;
  assert.deepStrictEqual(
    [text, count, flag, empty],
    ["declarative", 1, false, null],
  );
}); // DeclarativeJsonPrimitive admits all four primitive members

/** Covers: REQ-M1-SCH-06 | Contract: DeclarativeJsonArray is a member of DeclarativeJsonValue. */
test("DeclarativeJsonArray is a member of DeclarativeJsonValue", () => {
  const list: DeclarativeJsonArray = ["a", 1, true, null];
  const value: DeclarativeJsonValue = list;
  assert.strictEqual(value, list);
}); // DeclarativeJsonArray is a member of DeclarativeJsonValue

/** Covers: REQ-M1-SCH-06 | Contract: DeclarativeJsonObject is a member of DeclarativeJsonValue. */
test("DeclarativeJsonObject is a member of DeclarativeJsonValue", () => {
  const record: DeclarativeJsonObject = { schema_version: 1, enabled: false };
  const value: DeclarativeJsonValue = record;
  assert.strictEqual(value, record);
}); // DeclarativeJsonObject is a member of DeclarativeJsonValue

/** Covers: REQ-M1-SCH-06 | Contract: DeclarativeJsonPrimitive is a member of DeclarativeJsonValue. */
test("DeclarativeJsonPrimitive is a member of DeclarativeJsonValue", () => {
  const primitive: DeclarativeJsonPrimitive = "value";
  const value: DeclarativeJsonValue = primitive;
  assert.strictEqual(value, primitive);
}); // DeclarativeJsonPrimitive is a member of DeclarativeJsonValue
