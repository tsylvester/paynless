import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AdmitNodeTarballSettings,
  AdmitNodeTarballSettingsFailure,
  AdmitNodeTarballSettingsResult,
  AdmitNodeTarballSettingsSuccess,
  NodeTarballAdapterDeclaration,
  NodeTarballSettings,
  NodeTarballSettingsConfigurationError,
  NodeTarballSettingsConfigurationErrorKind,
  NodeTarballSettingsErrorField,
  NodeTarballSettingsInput,
} from "./nodeTarballSettings.interface.ts";

/**
 * Covers: REQ-M4-NTA-01
 * Contract: NodeTarballAdapterDeclaration's key surface is exact.
 */
test("NodeTarballAdapterDeclaration has the required surface", () => {
  const surface: Record<keyof NodeTarballAdapterDeclaration, true> = {
    adapterId: true,
    portName: true,
    packageName: true,
    minNodeVersion: true,
    runtimeThirdPartyDependencies: true,
    minMaxArchiveBytes: true,
    defaultMaxArchiveBytes: true,
    maxMaxArchiveBytes: true,
    minMaxEntryCount: true,
    defaultMaxEntryCount: true,
    maxMaxEntryCount: true,
    minMaxEntryBytes: true,
    defaultMaxEntryBytes: true,
    maxMaxEntryBytes: true,
    minMaxTotalUncompressedBytes: true,
    defaultMaxTotalUncompressedBytes: true,
    maxMaxTotalUncompressedBytes: true,
  };
  assert.equal(Object.keys(surface).length, 17);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: NodeTarballSettingsInput's key surface is exact.
 */
test("NodeTarballSettingsInput has the required surface", () => {
  const surface: Record<keyof NodeTarballSettingsInput, true> = {
    allowedRoot: true,
    maxArchiveBytes: true,
    maxEntryCount: true,
    maxEntryBytes: true,
    maxTotalUncompressedBytes: true,
  };
  assert.equal(Object.keys(surface).length, 5);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: NodeTarballSettings's key surface is exact.
 */
test("NodeTarballSettings has the required surface", () => {
  const surface: Record<keyof NodeTarballSettings, true> = {
    allowedRoot: true,
    maxArchiveBytes: true,
    maxEntryCount: true,
    maxEntryBytes: true,
    maxTotalUncompressedBytes: true,
  };
  assert.equal(Object.keys(surface).length, 5);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: NodeTarballSettingsConfigurationErrorKind admits all closed error kinds.
 */
test("NodeTarballSettingsConfigurationErrorKind admits all closed error kinds", () => {
  const kinds: readonly NodeTarballSettingsConfigurationErrorKind[] = [
    "invalidSettingsDocument",
    "invalidAllowedRoot",
    "invalidMaxArchiveBytes",
    "invalidMaxEntryCount",
    "invalidMaxEntryBytes",
    "invalidMaxTotalUncompressedBytes",
  ];
  assert.equal(kinds.length, 6);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: NodeTarballSettingsErrorField admits all closed error fields.
 */
test("NodeTarballSettingsErrorField admits all closed error fields", () => {
  const fields: readonly NodeTarballSettingsErrorField[] = [
    "settings",
    "allowedRoot",
    "maxArchiveBytes",
    "maxEntryCount",
    "maxEntryBytes",
    "maxTotalUncompressedBytes",
  ];
  assert.equal(fields.length, 6);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: NodeTarballSettingsConfigurationError's key surface is exact.
 */
test("NodeTarballSettingsConfigurationError has the required surface", () => {
  const surface: Record<keyof NodeTarballSettingsConfigurationError, true> = {
    kind: true,
    field: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: AdmitNodeTarballSettingsResult unites success and failure arms.
 */
test("AdmitNodeTarballSettingsResult admits success and failure arms", () => {
  const success: AdmitNodeTarballSettingsSuccess = {
    ok: true,
    value: {
      allowedRoot: "/workspace/archives",
      maxArchiveBytes: 52_428_800,
      maxEntryCount: 10_000,
      maxEntryBytes: 10_485_760,
      maxTotalUncompressedBytes: 104_857_600,
    },
  };
  const failure: AdmitNodeTarballSettingsFailure = {
    ok: false,
    error: {
      kind: "invalidSettingsDocument",
      field: "settings",
      message: "Invalid settings.",
    },
  };
  const r1: AdmitNodeTarballSettingsResult = success;
  const r2: AdmitNodeTarballSettingsResult = failure;
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, false);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: AdmitNodeTarballSettings accepts one unknown rawSettings parameter.
 */
test("AdmitNodeTarballSettings accepts one unknown rawSettings parameter", () => {
  const raw: Parameters<AdmitNodeTarballSettings>[0] = {
    allowedRoot: "/workspace",
  };
  const args: Parameters<AdmitNodeTarballSettings> = [raw];
  const returned: ReturnType<AdmitNodeTarballSettings> = {
    ok: false,
    error: {
      kind: "invalidAllowedRoot",
      field: "allowedRoot",
      message: "Invalid allowedRoot.",
    },
  };
  assert.equal(args.length, 1);
  assert.equal(returned.ok, false);
});
