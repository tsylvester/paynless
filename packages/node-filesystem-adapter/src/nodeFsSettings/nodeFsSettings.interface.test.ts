import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AdmitNodeFsSettings,
  AdmitNodeFsSettingsFailure,
  AdmitNodeFsSettingsResult,
  AdmitNodeFsSettingsSuccess,
  NodeFsAdapterDeclaration,
  NodeFsSettings,
  NodeFsSettingsConfigurationError,
  NodeFsSettingsConfigurationErrorKind,
  NodeFsSettingsErrorField,
  NodeFsSettingsInput,
} from "./nodeFsSettings.interface.ts";

/**
 * Covers: REQ-M1-NFA-01
 * Contract: NodeFsAdapterDeclaration's key surface is exact.
 */
test("NodeFsAdapterDeclaration has the required surface", () => {
  const surface: Record<keyof NodeFsAdapterDeclaration, true> = {
    adapterId: true,
    portName: true,
    packageName: true,
    minNodeVersion: true,
    runtimeThirdPartyDependencies: true,
    defaultChmodReadonly: true,
    minMaxFileBytes: true,
    defaultMaxFileBytes: true,
    maxMaxFileBytes: true,
  };
  assert.equal(Object.keys(surface).length, 9);
}); // NodeFsAdapterDeclaration has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: NodeFsSettingsInput's key surface is exactly targetRoot, chmodReadonly, and maxFileBytes.
 */
test("NodeFsSettingsInput has the required surface", () => {
  const surface: Record<keyof NodeFsSettingsInput, true> = {
    targetRoot: true,
    chmodReadonly: true,
    maxFileBytes: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // NodeFsSettingsInput has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: NodeFsSettings's key surface is exactly targetRoot, chmodReadonly, and maxFileBytes.
 */
test("NodeFsSettings has the required surface", () => {
  const surface: Record<keyof NodeFsSettings, true> = {
    targetRoot: true,
    chmodReadonly: true,
    maxFileBytes: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // NodeFsSettings has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: NodeFsSettingsConfigurationErrorKind admits invalidSettingsDocument, invalidTargetRoot, and invalidMaxFileBytes.
 */
test("NodeFsSettingsConfigurationErrorKind admits all closed error kinds", () => {
  const kinds: readonly NodeFsSettingsConfigurationErrorKind[] = [
    "invalidSettingsDocument",
    "invalidTargetRoot",
    "invalidMaxFileBytes",
  ];
  assert.equal(kinds.length, 3);
}); // NodeFsSettingsConfigurationErrorKind admits all closed error kinds

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: NodeFsSettingsErrorField admits settings, targetRoot, and maxFileBytes.
 */
test("NodeFsSettingsErrorField admits all closed error fields", () => {
  const fields: readonly NodeFsSettingsErrorField[] = [
    "settings",
    "targetRoot",
    "maxFileBytes",
  ];
  assert.equal(fields.length, 3);
}); // NodeFsSettingsErrorField admits all closed error fields

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: NodeFsSettingsConfigurationError's key surface is exactly kind, field, and message.
 */
test("NodeFsSettingsConfigurationError has the required surface", () => {
  const surface: Record<keyof NodeFsSettingsConfigurationError, true> = {
    kind: true,
    field: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // NodeFsSettingsConfigurationError has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettingsSuccess's key surface is exactly ok and value.
 */
test("AdmitNodeFsSettingsSuccess has the required surface", () => {
  const surface: Record<keyof AdmitNodeFsSettingsSuccess, true> = {
    ok: true,
    value: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // AdmitNodeFsSettingsSuccess has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettingsFailure's key surface is exactly ok and error.
 */
test("AdmitNodeFsSettingsFailure has the required surface", () => {
  const surface: Record<keyof AdmitNodeFsSettingsFailure, true> = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // AdmitNodeFsSettingsFailure has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettingsSuccess is a member of AdmitNodeFsSettingsResult.
 */
test("AdmitNodeFsSettingsSuccess is a member of AdmitNodeFsSettingsResult", () => {
  const success: AdmitNodeFsSettingsSuccess = {
    ok: true,
    value: {
      targetRoot: "/workspace/target",
      chmodReadonly: false,
      maxFileBytes: 4_194_304,
    },
  };
  const result: AdmitNodeFsSettingsResult = success;
  assert.equal(result, success);
}); // AdmitNodeFsSettingsSuccess is a member of AdmitNodeFsSettingsResult

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettingsFailure is a member of AdmitNodeFsSettingsResult.
 */
test("AdmitNodeFsSettingsFailure is a member of AdmitNodeFsSettingsResult", () => {
  const failure: AdmitNodeFsSettingsFailure = {
    ok: false,
    error: {
      kind: "invalidSettingsDocument",
      field: "settings",
      message: "Settings input must be a plain object.",
    },
  };
  const result: AdmitNodeFsSettingsResult = failure;
  assert.equal(result, failure);
}); // AdmitNodeFsSettingsFailure is a member of AdmitNodeFsSettingsResult

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettings accepts a single untrusted unknown parameter.
 */
test("AdmitNodeFsSettings accepts one unknown rawSettings parameter", () => {
  const raw: Parameters<AdmitNodeFsSettings>[0] = { targetRoot: "/workspace" };
  const args: Parameters<AdmitNodeFsSettings> = [raw];
  assert.equal(args.length, 1);
}); // AdmitNodeFsSettings accepts one unknown rawSettings parameter

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettings's declared return admits its success arm.
 */
test("AdmitNodeFsSettings returns its declared success type", () => {
  const success: AdmitNodeFsSettingsSuccess = {
    ok: true,
    value: {
      targetRoot: "/workspace/target",
      chmodReadonly: false,
      maxFileBytes: 4_194_304,
    },
  };
  const returned: ReturnType<AdmitNodeFsSettings> = success;
  const declared: AdmitNodeFsSettingsResult = returned;
  assert.equal(declared, success);
}); // AdmitNodeFsSettings returns its declared success type

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: AdmitNodeFsSettings's declared return admits its failure arm.
 */
test("AdmitNodeFsSettings returns its declared failure type", () => {
  const failure: AdmitNodeFsSettingsFailure = {
    ok: false,
    error: {
      kind: "invalidTargetRoot",
      field: "targetRoot",
      message: "targetRoot must be an absolute path.",
    },
  };
  const returned: ReturnType<AdmitNodeFsSettings> = failure;
  const declared: AdmitNodeFsSettingsResult = returned;
  assert.equal(declared, failure);
}); // AdmitNodeFsSettings returns its declared failure type
