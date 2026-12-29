import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ManagedEntryDigestMap,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessConfigReturn,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockReturn,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  ParsePaynlessManifestReturn,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ToolchainCategoryCommandsMap,
} from "./parseManifestAndLock.interface.ts";

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-06 | Contract: RawJsonPayload requires exactly rawJson. */
test("RawJsonPayload has the required key surface", () => {
  const surface: Record<keyof RawJsonPayload, true> = {
    rawJson: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // RawJsonPayload has the required key surface

/** Covers: REQ-M1-SCH-03, REQ-M1-SCH-04 | Contract: ManagedEntryDigestMap maps normalized paths to SHA-256 digest strings. */
test("ManagedEntryDigestMap accepts a path-to-digest record", () => {
  const map: ManagedEntryDigestMap = {
    "AGENTS.md": "0".repeat(64),
  };
  assert.strictEqual(Object.keys(map).length, 1);
}); // ManagedEntryDigestMap accepts a path-to-digest record

/** Covers: REQ-M1-SCH-03 | Contract: ToolchainCategoryCommandsMap maps categories to command string arrays. */
test("ToolchainCategoryCommandsMap accepts a category-to-commands record", () => {
  const map: ToolchainCategoryCommandsMap = {
    typecheck: ["tsc --noEmit"],
  };
  assert.strictEqual(Object.keys(map).length, 1);
}); // ToolchainCategoryCommandsMap accepts a category-to-commands record

/** Covers: REQ-M1-SCH-03 | Contract: PaynlessConfigToolchains maps languages to ToolchainCategoryCommandsMap. */
test("PaynlessConfigToolchains accepts a language-to-category map", () => {
  const toolchains: PaynlessConfigToolchains = {
    typescript: {
      typecheck: ["tsc --noEmit"],
    },
  };
  assert.strictEqual(Object.keys(toolchains).length, 1);
}); // PaynlessConfigToolchains accepts a language-to-category map

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-03 | Contract: PaynlessManifest has the exact six-key surface. */
test("PaynlessManifest has the required key surface", () => {
  const surface: Record<keyof PaynlessManifest, true> = {
    schema_version: true,
    version: true,
    class_a: true,
    class_b: true,
    class_c_protected_globs: true,
    class_d_forbidden_globs: true,
  };
  assert.strictEqual(Object.keys(surface).length, 6);
}); // PaynlessManifest has the required key surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-03 | Contract: PaynlessConfig has the exact five-key surface. */
test("PaynlessConfig has the required key surface", () => {
  const surface: Record<keyof PaynlessConfig, true> = {
    schema_version: true,
    version: true,
    toolchains: true,
    chmodReadonly: true,
    localKeys: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // PaynlessConfig has the required key surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-04 | Contract: PaynlessLock has the exact three-key surface. */
test("PaynlessLock has the required key surface", () => {
  const surface: Record<keyof PaynlessLock, true> = {
    schema_version: true,
    class_a: true,
    class_b: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // PaynlessLock has the required key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessManifestDeps requires exactly pathTaxonomyPort. */
test("ParsePaynlessManifestDeps has the required key surface", () => {
  const surface: Record<keyof ParsePaynlessManifestDeps, true> = {
    pathTaxonomyPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParsePaynlessManifestDeps has the required key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessManifestParams has an empty key surface. */
test("ParsePaynlessManifestParams has an empty key surface", () => {
  const surface: Record<keyof ParsePaynlessManifestParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessManifestParams has an empty key surface

/** Covers: REQ-M1-SCH-03 | Contract: PaynlessManifest is a member of ParsePaynlessManifestReturn. */
test("PaynlessManifest is a member of ParsePaynlessManifestReturn", () => {
  const manifest: PaynlessManifest = {
    schema_version: 1,
    version: "1.0.0",
    class_a: { "AGENTS.md": "a".repeat(64) },
    class_b: { ".gitignore": "b".repeat(64) },
    class_c_protected_globs: ["src/**"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  };
  const returned: ParsePaynlessManifestReturn = manifest;
  assert.strictEqual(returned, manifest);
}); // PaynlessManifest is a member of ParsePaynlessManifestReturn

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessManifestReturn error arm carries the HarnessSchemaGuardError key surface. */
test("ParsePaynlessManifestReturn error arm carries the refusal key surface", () => {
  const surface: Record<
    keyof Exclude<ParsePaynlessManifestReturn, PaynlessManifest>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessManifestReturn error arm carries the refusal key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessManifestFn parameter 0 requires pathTaxonomyPort. */
test("ParsePaynlessManifestFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessManifestFn>[0], true> = {
    pathTaxonomyPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParsePaynlessManifestFn has the required deps surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessManifestFn parameter 1 has an empty params surface. */
test("ParsePaynlessManifestFn has an empty params surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessManifestFn>[1], true> =
    {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessManifestFn has an empty params surface

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessManifestFn parameter 2 accepts untrusted payload. */
test("ParsePaynlessManifestFn accepts untrusted payload at slot 2", () => {
  const payload: Parameters<ParsePaynlessManifestFn>[2] = { rawJson: "{}" };
  assert.strictEqual(typeof payload, "object");
}); // ParsePaynlessManifestFn accepts untrusted payload at slot 2

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessManifestFn declared return admits PaynlessManifest. */
test("ParsePaynlessManifestFn returns its declared success arm", () => {
  const manifest: PaynlessManifest = {
    schema_version: 1,
    version: "1.0.0",
    class_a: { "AGENTS.md": "a".repeat(64) },
    class_b: { ".gitignore": "b".repeat(64) },
    class_c_protected_globs: ["src/**"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  };
  const returned: ReturnType<ParsePaynlessManifestFn> = manifest;
  const declared: ParsePaynlessManifestReturn = returned;
  assert.strictEqual(declared, manifest);
}); // ParsePaynlessManifestFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessManifestFn declared return admits its error arm. */
test("ParsePaynlessManifestFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<ReturnType<ParsePaynlessManifestFn>, PaynlessManifest>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessManifestFn returns its declared error arm

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigDeps has an empty key surface. */
test("ParsePaynlessConfigDeps has an empty key surface", () => {
  const surface: Record<keyof ParsePaynlessConfigDeps, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessConfigDeps has an empty key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigParams has an empty key surface. */
test("ParsePaynlessConfigParams has an empty key surface", () => {
  const surface: Record<keyof ParsePaynlessConfigParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessConfigParams has an empty key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigReturn success arm carries the PaynlessConfig key surface. */
test("ParsePaynlessConfigReturn success arm carries the PaynlessConfig key surface", () => {
  const surface: Record<
    keyof Extract<ParsePaynlessConfigReturn, PaynlessConfig>,
    true
  > = {
    schema_version: true,
    version: true,
    toolchains: true,
    chmodReadonly: true,
    localKeys: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessConfigReturn success arm carries the PaynlessConfig key surface

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessConfigReturn error arm carries the refusal key surface. */
test("ParsePaynlessConfigReturn error arm carries the refusal key surface", () => {
  const surface: Record<
    keyof Exclude<ParsePaynlessConfigReturn, PaynlessConfig>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessConfigReturn error arm carries the refusal key surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigFn parameter 0 has an empty deps surface. */
test("ParsePaynlessConfigFn has an empty deps surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessConfigFn>[0], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessConfigFn has an empty deps surface

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigFn parameter 1 has an empty params surface. */
test("ParsePaynlessConfigFn has an empty params surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessConfigFn>[1], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessConfigFn has an empty params surface

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessConfigFn parameter 2 accepts untrusted payload. */
test("ParsePaynlessConfigFn accepts untrusted payload at slot 2", () => {
  const payload: Parameters<ParsePaynlessConfigFn>[2] = { rawJson: "{}" };
  assert.strictEqual(typeof payload, "object");
}); // ParsePaynlessConfigFn accepts untrusted payload at slot 2

/** Covers: REQ-M1-SCH-03 | Contract: ParsePaynlessConfigFn declared return admits PaynlessConfig. */
test("ParsePaynlessConfigFn returns its declared success arm", () => {
  const surface: Record<
    keyof Extract<ReturnType<ParsePaynlessConfigFn>, PaynlessConfig>,
    true
  > = {
    schema_version: true,
    version: true,
    toolchains: true,
    chmodReadonly: true,
    localKeys: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessConfigFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessConfigFn declared return admits its error arm. */
test("ParsePaynlessConfigFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<ReturnType<ParsePaynlessConfigFn>, PaynlessConfig>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessConfigFn returns its declared error arm

/** Covers: REQ-M1-SCH-04 | Contract: ParsePaynlessLockDeps requires exactly pathTaxonomyPort. */
test("ParsePaynlessLockDeps has the required key surface", () => {
  const surface: Record<keyof ParsePaynlessLockDeps, true> = {
    pathTaxonomyPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParsePaynlessLockDeps has the required key surface

/** Covers: REQ-M1-SCH-04 | Contract: ParsePaynlessLockParams has an empty key surface. */
test("ParsePaynlessLockParams has an empty key surface", () => {
  const surface: Record<keyof ParsePaynlessLockParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessLockParams has an empty key surface

/** Covers: REQ-M1-SCH-04 | Contract: PaynlessLock is a member of ParsePaynlessLockReturn. */
test("PaynlessLock is a member of ParsePaynlessLockReturn", () => {
  const lock: PaynlessLock = {
    schema_version: 1,
    class_a: { "AGENTS.md": "a".repeat(64) },
    class_b: { ".gitignore": "b".repeat(64) },
  };
  const returned: ParsePaynlessLockReturn = lock;
  assert.strictEqual(returned, lock);
}); // PaynlessLock is a member of ParsePaynlessLockReturn

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessLockReturn error arm carries the refusal key surface. */
test("ParsePaynlessLockReturn error arm carries the refusal key surface", () => {
  const surface: Record<
    keyof Exclude<ParsePaynlessLockReturn, PaynlessLock>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessLockReturn error arm carries the refusal key surface

/** Covers: REQ-M1-SCH-04 | Contract: ParsePaynlessLockFn parameter 0 requires pathTaxonomyPort. */
test("ParsePaynlessLockFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessLockFn>[0], true> = {
    pathTaxonomyPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParsePaynlessLockFn has the required deps surface

/** Covers: REQ-M1-SCH-04 | Contract: ParsePaynlessLockFn parameter 1 has an empty params surface. */
test("ParsePaynlessLockFn has an empty params surface", () => {
  const surface: Record<keyof Parameters<ParsePaynlessLockFn>[1], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ParsePaynlessLockFn has an empty params surface

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessLockFn parameter 2 accepts untrusted payload. */
test("ParsePaynlessLockFn accepts untrusted payload at slot 2", () => {
  const payload: Parameters<ParsePaynlessLockFn>[2] = { rawJson: "{}" };
  assert.strictEqual(typeof payload, "object");
}); // ParsePaynlessLockFn accepts untrusted payload at slot 2

/** Covers: REQ-M1-SCH-04 | Contract: ParsePaynlessLockFn declared return admits PaynlessLock. */
test("ParsePaynlessLockFn returns its declared success arm", () => {
  const lock: PaynlessLock = {
    schema_version: 1,
    class_a: { "AGENTS.md": "a".repeat(64) },
    class_b: { ".gitignore": "b".repeat(64) },
  };
  const returned: ReturnType<ParsePaynlessLockFn> = lock;
  const declared: ParsePaynlessLockReturn = returned;
  assert.strictEqual(declared, lock);
}); // ParsePaynlessLockFn returns its declared success arm

/** Covers: REQ-M1-SCH-06 | Contract: ParsePaynlessLockFn declared return admits its error arm. */
test("ParsePaynlessLockFn returns its declared error arm", () => {
  const surface: Record<
    keyof Exclude<ReturnType<ParsePaynlessLockFn>, PaynlessLock>,
    true
  > = {
    disposition: true,
    detail: true,
    message: true,
    kind: true,
    path: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ParsePaynlessLockFn returns its declared error arm
