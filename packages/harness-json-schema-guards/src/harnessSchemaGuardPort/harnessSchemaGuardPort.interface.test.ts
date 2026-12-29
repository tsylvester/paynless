import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ClassifyJsonSchemaTargetDeps,
  ClassifyJsonSchemaTargetFn,
  ClassifyJsonSchemaTargetParams,
  ClassifyJsonSchemaTargetReturn,
  ExcludedVendorIdeJsonTarget,
  HARNESS_JSON_TARGET_CLASSIFICATIONS,
  HarnessJsonTargetClassification,
  HarnessJsonTargetClassificationKind,
  HarnessOwnedJsonTarget,
  HarnessSchemaGuardError,
  HarnessSchemaGuardPort,
  HarnessSchemaGuardPortClassifyJsonSchemaTargetFn,
  HarnessSchemaGuardPortParseGuardConfigFn,
  HarnessSchemaGuardPortParsePaynlessConfigFn,
  HarnessSchemaGuardPortParsePaynlessLockFn,
  HarnessSchemaGuardPortParsePaynlessManifestFn,
  OtherJsonTarget,
  ParsedGuardConfig,
  PaynlessConfig,
  PaynlessLock,
  PaynlessManifest,
  PortParseGuardConfigDeps,
  PortParseGuardConfigFn,
  PortParseGuardConfigReturn,
} from "./harnessSchemaGuardPort.interface.ts";

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02 | Contract: HARNESS_JSON_TARGET_CLASSIFICATIONS declares the three target classifications in canonical order. */
test("HARNESS_JSON_TARGET_CLASSIFICATIONS declares all classifications in canonical order", () => {
  const ordered: typeof HARNESS_JSON_TARGET_CLASSIFICATIONS = [
    "excluded-vendor-ide-json",
    "harness-owned-json",
    "other",
  ];
  assert.strictEqual(ordered.length, 3);
  assert.strictEqual(new Set(ordered).size, 3);
}); // HARNESS_JSON_TARGET_CLASSIFICATIONS declares all classifications in canonical order

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02 | Contract: HarnessJsonTargetClassificationKind admits all three closed-set literals. */
test("HarnessJsonTargetClassificationKind admits all three literals", () => {
  const excluded: HarnessJsonTargetClassificationKind =
    "excluded-vendor-ide-json";
  const owned: HarnessJsonTargetClassificationKind = "harness-owned-json";
  const other: HarnessJsonTargetClassificationKind = "other";
  assert.deepStrictEqual(
    [excluded, owned, other],
    ["excluded-vendor-ide-json", "harness-owned-json", "other"],
  );
}); // HarnessJsonTargetClassificationKind admits all three literals

/** Covers: REQ-M1-SCH-02 | Contract: ExcludedVendorIdeJsonTarget has the exact three-key surface. */
test("ExcludedVendorIdeJsonTarget has the required key surface", () => {
  const surface: Record<keyof ExcludedVendorIdeJsonTarget, true> = {
    normalizedPath: true,
    classification: true,
    requiresHarnessSchemaVersion: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // ExcludedVendorIdeJsonTarget has the required key surface

/** Covers: REQ-M1-SCH-01 | Contract: HarnessOwnedJsonTarget has the exact four-key surface. */
test("HarnessOwnedJsonTarget has the required key surface", () => {
  const surface: Record<keyof HarnessOwnedJsonTarget, true> = {
    normalizedPath: true,
    classification: true,
    kind: true,
    requiresHarnessSchemaVersion: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // HarnessOwnedJsonTarget has the required key surface

/** Covers: REQ-M1-SCH-02 | Contract: OtherJsonTarget has the exact three-key surface. */
test("OtherJsonTarget has the required key surface", () => {
  const surface: Record<keyof OtherJsonTarget, true> = {
    normalizedPath: true,
    classification: true,
    requiresHarnessSchemaVersion: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // OtherJsonTarget has the required key surface

/** Covers: REQ-M1-SCH-02 | Contract: ExcludedVendorIdeJsonTarget is a member of HarnessJsonTargetClassification. */
test("ExcludedVendorIdeJsonTarget is a member of HarnessJsonTargetClassification", () => {
  const target: ExcludedVendorIdeJsonTarget = {
    normalizedPath: ".vscode/settings.json",
    classification: "excluded-vendor-ide-json",
    requiresHarnessSchemaVersion: false,
  };
  const unionValue: HarnessJsonTargetClassification = target;
  assert.strictEqual(unionValue, target);
}); // ExcludedVendorIdeJsonTarget is a member of HarnessJsonTargetClassification

/** Covers: REQ-M1-SCH-01 | Contract: HarnessOwnedJsonTarget is a member of HarnessJsonTargetClassification. */
test("HarnessOwnedJsonTarget is a member of HarnessJsonTargetClassification", () => {
  const target: HarnessOwnedJsonTarget = {
    normalizedPath: ".paynless.json",
    classification: "harness-owned-json",
    kind: ".paynless.json",
    requiresHarnessSchemaVersion: true,
  };
  const unionValue: HarnessJsonTargetClassification = target;
  assert.strictEqual(unionValue, target);
}); // HarnessOwnedJsonTarget is a member of HarnessJsonTargetClassification

/** Covers: REQ-M1-SCH-02 | Contract: OtherJsonTarget is a member of HarnessJsonTargetClassification. */
test("OtherJsonTarget is a member of HarnessJsonTargetClassification", () => {
  const target: OtherJsonTarget = {
    normalizedPath: "package.json",
    classification: "other",
    requiresHarnessSchemaVersion: false,
  };
  const unionValue: HarnessJsonTargetClassification = target;
  assert.strictEqual(unionValue, target);
}); // OtherJsonTarget is a member of HarnessJsonTargetClassification

/** Covers: REQ-M1-SCH-02 | Contract: ClassifyJsonSchemaTargetDeps requires exactly pathTaxonomyPort. */
test("ClassifyJsonSchemaTargetDeps has the required key surface", () => {
  const surface: Record<keyof ClassifyJsonSchemaTargetDeps, true> = {
    pathTaxonomyPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ClassifyJsonSchemaTargetDeps has the required key surface

/** Covers: REQ-M1-SCH-02 | Contract: ClassifyJsonSchemaTargetParams has an empty key surface. */
test("ClassifyJsonSchemaTargetParams has an empty key surface", () => {
  const surface: Record<keyof ClassifyJsonSchemaTargetParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ClassifyJsonSchemaTargetParams has an empty key surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02 | Contract: HarnessJsonTargetClassification is a member of ClassifyJsonSchemaTargetReturn. */
test("HarnessJsonTargetClassification is a member of ClassifyJsonSchemaTargetReturn", () => {
  const target: HarnessJsonTargetClassification = {
    normalizedPath: ".vscode/settings.json",
    classification: "excluded-vendor-ide-json",
    requiresHarnessSchemaVersion: false,
  };
  const returned: ClassifyJsonSchemaTargetReturn = target;
  assert.strictEqual(returned, target);
}); // HarnessJsonTargetClassification is a member of ClassifyJsonSchemaTargetReturn

/** Covers: REQ-M1-SCH-06 | Contract: ClassifyJsonSchemaTargetReturn error arm carries the HarnessSchemaGuardError key surface. */
test("ClassifyJsonSchemaTargetReturn error arm carries the refusal key surface", () => {
  const surface: Record<
    keyof Exclude<
      ClassifyJsonSchemaTargetReturn,
      HarnessJsonTargetClassification
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ClassifyJsonSchemaTargetReturn error arm carries the refusal key surface

/** Covers: REQ-M1-SCH-02 | Contract: ClassifyJsonSchemaTargetFn parameter 0 requires pathTaxonomyPort. */
test("ClassifyJsonSchemaTargetFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<ClassifyJsonSchemaTargetFn>[0], true> =
    {
      pathTaxonomyPort: true,
    };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ClassifyJsonSchemaTargetFn has the required deps surface

/** Covers: REQ-M1-SCH-02 | Contract: ClassifyJsonSchemaTargetFn parameter 1 has an empty params surface. */
test("ClassifyJsonSchemaTargetFn has an empty params surface", () => {
  const surface: Record<keyof Parameters<ClassifyJsonSchemaTargetFn>[1], true> =
    {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ClassifyJsonSchemaTargetFn has an empty params surface

/** Covers: REQ-M1-SCH-06 | Contract: ClassifyJsonSchemaTargetFn parameter 2 accepts untrusted payload. */
test("ClassifyJsonSchemaTargetFn accepts untrusted payload at slot 2", () => {
  const payload: Parameters<ClassifyJsonSchemaTargetFn>[2] = {
    rawPath: ".paynless.json",
  };
  assert.strictEqual(typeof payload, "object");
}); // ClassifyJsonSchemaTargetFn accepts untrusted payload at slot 2

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02 | Contract: ClassifyJsonSchemaTargetFn declared return admits HarnessJsonTargetClassification. */
test("ClassifyJsonSchemaTargetFn returns its declared success arm", () => {
  const target: HarnessJsonTargetClassification = {
    normalizedPath: ".paynless.json",
    classification: "harness-owned-json",
    kind: ".paynless.json",
    requiresHarnessSchemaVersion: true,
  };
  const returned: ReturnType<ClassifyJsonSchemaTargetFn> = target;
  const declared: ClassifyJsonSchemaTargetReturn = returned;
  assert.strictEqual(declared, target);
}); // ClassifyJsonSchemaTargetFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: ClassifyJsonSchemaTargetFn declared return error arm matches HarnessSchemaGuardError key surface. */
test("ClassifyJsonSchemaTargetFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<ClassifyJsonSchemaTargetFn>,
      HarnessJsonTargetClassification
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ClassifyJsonSchemaTargetFn returns its declared error arm

/** Covers: REQ-M1-SCH-05 | Contract: PortParseGuardConfigDeps has an empty key surface. */
test("PortParseGuardConfigDeps has an empty key surface", () => {
  const surface: Record<keyof PortParseGuardConfigDeps, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // PortParseGuardConfigDeps has an empty key surface

/** Covers: REQ-M1-SCH-05 | Contract: PortParseGuardConfigReturn success arm carries the ParsedGuardConfig key surface. */
test("PortParseGuardConfigReturn success arm carries the ParsedGuardConfig key surface", () => {
  const surface: Record<
    keyof Exclude<PortParseGuardConfigReturn, HarnessSchemaGuardError>,
    true
  > = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // PortParseGuardConfigReturn success arm carries the ParsedGuardConfig key surface

/** Covers: REQ-M1-SCH-06 | Contract: PortParseGuardConfigReturn error arm carries the HarnessSchemaGuardError key surface. */
test("PortParseGuardConfigReturn error arm carries the refusal key surface", () => {
  const surface: Record<
    keyof Exclude<PortParseGuardConfigReturn, ParsedGuardConfig>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // PortParseGuardConfigReturn error arm carries the refusal key surface

/** Covers: REQ-M1-SCH-05 | Contract: PortParseGuardConfigFn parameter 0 has an empty deps surface. */
test("PortParseGuardConfigFn has an empty deps surface", () => {
  const surface: Record<keyof Parameters<PortParseGuardConfigFn>[0], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // PortParseGuardConfigFn has an empty deps surface

/** Covers: REQ-M1-SCH-05 | Contract: PortParseGuardConfigFn parameter 1 requires kind. */
test("PortParseGuardConfigFn has the required params surface", () => {
  const surface: Record<keyof Parameters<PortParseGuardConfigFn>[1], true> = {
    kind: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // PortParseGuardConfigFn has the required params surface

/** Covers: REQ-M1-SCH-06 | Contract: PortParseGuardConfigFn parameter 2 accepts untrusted payload. */
test("PortParseGuardConfigFn accepts untrusted payload at slot 2", () => {
  const payload: Parameters<PortParseGuardConfigFn>[2] = { rawJson: "{}" };
  assert.strictEqual(typeof payload, "object");
}); // PortParseGuardConfigFn accepts untrusted payload at slot 2

/** Covers: REQ-M1-SCH-05 | Contract: PortParseGuardConfigFn declared return success arm matches ParsedGuardConfig key surface. */
test("PortParseGuardConfigFn returns its declared success arm", () => {
  const surface: Record<
    keyof Exclude<ReturnType<PortParseGuardConfigFn>, HarnessSchemaGuardError>,
    true
  > = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // PortParseGuardConfigFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: PortParseGuardConfigFn declared return error arm matches HarnessSchemaGuardError key surface. */
test("PortParseGuardConfigFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<ReturnType<PortParseGuardConfigFn>, ParsedGuardConfig>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // PortParseGuardConfigFn returns its declared error arm

/** Covers: REQ-M1-SCH-02 | Contract: HarnessSchemaGuardPortClassifyJsonSchemaTargetFn takes empty params and untrusted payload. */
test("HarnessSchemaGuardPortClassifyJsonSchemaTargetFn has the required parameter surface", () => {
  const paramsSurface: Record<
    keyof Parameters<HarnessSchemaGuardPortClassifyJsonSchemaTargetFn>[0],
    true
  > = {};
  const payload: Parameters<HarnessSchemaGuardPortClassifyJsonSchemaTargetFn>[1] =
    { rawPath: ".vscode/settings.json" };
  assert.strictEqual(Object.keys(paramsSurface).length, 0);
  assert.strictEqual(typeof payload, "object");
}); // HarnessSchemaGuardPortClassifyJsonSchemaTargetFn has the required parameter surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02 | Contract: HarnessSchemaGuardPortClassifyJsonSchemaTargetFn returns HarnessJsonTargetClassification on success. */
test("HarnessSchemaGuardPortClassifyJsonSchemaTargetFn returns its declared success arm", () => {
  const target: HarnessJsonTargetClassification = {
    normalizedPath: "package.json",
    classification: "other",
    requiresHarnessSchemaVersion: false,
  };
  const returned: ReturnType<HarnessSchemaGuardPortClassifyJsonSchemaTargetFn> =
    target;
  assert.strictEqual(returned, target);
}); // HarnessSchemaGuardPortClassifyJsonSchemaTargetFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPortClassifyJsonSchemaTargetFn error arm carries HarnessSchemaGuardError key surface. */
test("HarnessSchemaGuardPortClassifyJsonSchemaTargetFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortClassifyJsonSchemaTargetFn>,
      HarnessJsonTargetClassification
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortClassifyJsonSchemaTargetFn returns its declared error arm

/** Covers: REQ-M1-SCH-03 | Contract: HarnessSchemaGuardPortParsePaynlessManifestFn takes empty params and untrusted payload. */
test("HarnessSchemaGuardPortParsePaynlessManifestFn has the required parameter surface", () => {
  const paramsSurface: Record<
    keyof Parameters<HarnessSchemaGuardPortParsePaynlessManifestFn>[0],
    true
  > = {};
  const payload: Parameters<HarnessSchemaGuardPortParsePaynlessManifestFn>[1] =
    { rawJson: "{}" };
  assert.strictEqual(Object.keys(paramsSurface).length, 0);
  assert.strictEqual(typeof payload, "object");
}); // HarnessSchemaGuardPortParsePaynlessManifestFn has the required parameter surface

/** Covers: REQ-M1-SCH-03 | Contract: HarnessSchemaGuardPortParsePaynlessManifestFn success arm carries PaynlessManifest key surface. */
test("HarnessSchemaGuardPortParsePaynlessManifestFn returns its declared success arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessManifestFn>,
      HarnessSchemaGuardError
    >,
    true
  > = {
    schema_version: true,
    version: true,
    class_a: true,
    class_b: true,
    class_c_protected_globs: true,
    class_d_forbidden_globs: true,
  };
  assert.strictEqual(Object.keys(surface).length, 6);
}); // HarnessSchemaGuardPortParsePaynlessManifestFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPortParsePaynlessManifestFn error arm carries HarnessSchemaGuardError key surface. */
test("HarnessSchemaGuardPortParsePaynlessManifestFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessManifestFn>,
      PaynlessManifest
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortParsePaynlessManifestFn returns its declared error arm

/** Covers: REQ-M1-SCH-03 | Contract: HarnessSchemaGuardPortParsePaynlessConfigFn takes empty params and untrusted payload. */
test("HarnessSchemaGuardPortParsePaynlessConfigFn has the required parameter surface", () => {
  const paramsSurface: Record<
    keyof Parameters<HarnessSchemaGuardPortParsePaynlessConfigFn>[0],
    true
  > = {};
  const payload: Parameters<HarnessSchemaGuardPortParsePaynlessConfigFn>[1] = {
    rawJson: "{}",
  };
  assert.strictEqual(Object.keys(paramsSurface).length, 0);
  assert.strictEqual(typeof payload, "object");
}); // HarnessSchemaGuardPortParsePaynlessConfigFn has the required parameter surface

/** Covers: REQ-M1-SCH-03 | Contract: HarnessSchemaGuardPortParsePaynlessConfigFn success arm carries PaynlessConfig key surface. */
test("HarnessSchemaGuardPortParsePaynlessConfigFn returns its declared success arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessConfigFn>,
      HarnessSchemaGuardError
    >,
    true
  > = {
    schema_version: true,
    version: true,
    toolchains: true,
    chmodReadonly: true,
    localKeys: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortParsePaynlessConfigFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPortParsePaynlessConfigFn error arm carries HarnessSchemaGuardError key surface. */
test("HarnessSchemaGuardPortParsePaynlessConfigFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessConfigFn>,
      PaynlessConfig
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortParsePaynlessConfigFn returns its declared error arm

/** Covers: REQ-M1-SCH-04 | Contract: HarnessSchemaGuardPortParsePaynlessLockFn takes empty params and untrusted payload. */
test("HarnessSchemaGuardPortParsePaynlessLockFn has the required parameter surface", () => {
  const paramsSurface: Record<
    keyof Parameters<HarnessSchemaGuardPortParsePaynlessLockFn>[0],
    true
  > = {};
  const payload: Parameters<HarnessSchemaGuardPortParsePaynlessLockFn>[1] = {
    rawJson: "{}",
  };
  assert.strictEqual(Object.keys(paramsSurface).length, 0);
  assert.strictEqual(typeof payload, "object");
}); // HarnessSchemaGuardPortParsePaynlessLockFn has the required parameter surface

/** Covers: REQ-M1-SCH-04 | Contract: HarnessSchemaGuardPortParsePaynlessLockFn success arm carries PaynlessLock key surface. */
test("HarnessSchemaGuardPortParsePaynlessLockFn returns its declared success arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessLockFn>,
      HarnessSchemaGuardError
    >,
    true
  > = {
    schema_version: true,
    class_a: true,
    class_b: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // HarnessSchemaGuardPortParsePaynlessLockFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPortParsePaynlessLockFn error arm carries HarnessSchemaGuardError key surface. */
test("HarnessSchemaGuardPortParsePaynlessLockFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParsePaynlessLockFn>,
      PaynlessLock
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortParsePaynlessLockFn returns its declared error arm

/** Covers: REQ-M1-SCH-05 | Contract: HarnessSchemaGuardPortParseGuardConfigFn takes kind params and untrusted payload. */
test("HarnessSchemaGuardPortParseGuardConfigFn has the required parameter surface", () => {
  const paramsSurface: Record<
    keyof Parameters<HarnessSchemaGuardPortParseGuardConfigFn>[0],
    true
  > = {
    kind: true,
  };
  const payload: Parameters<HarnessSchemaGuardPortParseGuardConfigFn>[1] = {
    rawJson: "{}",
  };
  assert.strictEqual(Object.keys(paramsSurface).length, 1);
  assert.strictEqual(typeof payload, "object");
}); // HarnessSchemaGuardPortParseGuardConfigFn has the required parameter surface

/** Covers: REQ-M1-SCH-05 | Contract: HarnessSchemaGuardPortParseGuardConfigFn success arm carries ParsedGuardConfig key surface. */
test("HarnessSchemaGuardPortParseGuardConfigFn returns its declared success arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParseGuardConfigFn>,
      HarnessSchemaGuardError
    >,
    true
  > = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // HarnessSchemaGuardPortParseGuardConfigFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPortParseGuardConfigFn error arm carries HarnessSchemaGuardError key surface. */
test("HarnessSchemaGuardPortParseGuardConfigFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<
      ReturnType<HarnessSchemaGuardPortParseGuardConfigFn>,
      ParsedGuardConfig
    >,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPortParseGuardConfigFn returns its declared error arm

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-02, REQ-M1-SCH-03, REQ-M1-SCH-04, REQ-M1-SCH-05, REQ-M1-SCH-06 | Contract: HarnessSchemaGuardPort exposes all five required port operations. */
test("HarnessSchemaGuardPort has the required five-operation surface", () => {
  const surface: Record<keyof HarnessSchemaGuardPort, true> = {
    classifyJsonSchemaTarget: true,
    parsePaynlessManifest: true,
    parsePaynlessConfig: true,
    parsePaynlessLock: true,
    parseGuardConfig: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // HarnessSchemaGuardPort has the required five-operation surface
