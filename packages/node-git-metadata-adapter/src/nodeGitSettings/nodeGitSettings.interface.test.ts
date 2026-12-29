import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AdmitNodeGitSettings,
  AdmitNodeGitSettingsFailure,
  AdmitNodeGitSettingsResult,
  AdmitNodeGitSettingsSuccess,
  NodeGitAdapterDeclaration,
  NodeGitSettings,
  NodeGitSettingsConfigurationError,
  NodeGitSettingsConfigurationErrorKind,
  NodeGitSettingsErrorField,
  NodeGitSettingsInput,
} from "./nodeGitSettings.interface.ts";

/**
 * Covers: REQ-M3-NGA-01
 * Contract: NodeGitAdapterDeclaration's key surface is exact.
 */
test("NodeGitAdapterDeclaration has the required surface", () => {
  const surface: Record<keyof NodeGitAdapterDeclaration, true> = {
    adapterId: true,
    portName: true,
    packageName: true,
    minNodeVersion: true,
    runtimeThirdPartyDependencies: true,
    minTimeoutMs: true,
    defaultTimeoutMs: true,
    maxTimeoutMs: true,
    minMaxOutputBytes: true,
    defaultMaxOutputBytes: true,
    maxMaxOutputBytes: true,
    defaultGitExecutable: true,
  };
  assert.equal(Object.keys(surface).length, 12);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: NodeGitSettingsInput's key surface is exact.
 */
test("NodeGitSettingsInput has the required surface", () => {
  const surface: Record<keyof NodeGitSettingsInput, true> = {
    targetRoot: true,
    timeoutMs: true,
    maxOutputBytes: true,
    gitExecutable: true,
  };
  assert.equal(Object.keys(surface).length, 4);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: NodeGitSettings's key surface is exact.
 */
test("NodeGitSettings has the required surface", () => {
  const surface: Record<keyof NodeGitSettings, true> = {
    targetRoot: true,
    timeoutMs: true,
    maxOutputBytes: true,
    gitExecutable: true,
  };
  assert.equal(Object.keys(surface).length, 4);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: NodeGitSettingsConfigurationErrorKind admits all closed error kinds.
 */
test("NodeGitSettingsConfigurationErrorKind admits all closed error kinds", () => {
  const kinds: readonly NodeGitSettingsConfigurationErrorKind[] = [
    "invalidSettingsDocument",
    "invalidTargetRoot",
    "invalidTimeoutMs",
    "invalidMaxOutputBytes",
    "invalidGitExecutable",
  ];
  assert.equal(kinds.length, 5);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: NodeGitSettingsErrorField admits all closed error fields.
 */
test("NodeGitSettingsErrorField admits all closed error fields", () => {
  const fields: readonly NodeGitSettingsErrorField[] = [
    "settings",
    "targetRoot",
    "timeoutMs",
    "maxOutputBytes",
    "gitExecutable",
  ];
  assert.equal(fields.length, 5);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: NodeGitSettingsConfigurationError's key surface is exact.
 */
test("NodeGitSettingsConfigurationError has the required surface", () => {
  const surface: Record<keyof NodeGitSettingsConfigurationError, true> = {
    kind: true,
    field: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: AdmitNodeGitSettingsResult unites success and failure arms.
 */
test("AdmitNodeGitSettingsResult admits success and failure arms", () => {
  const success: AdmitNodeGitSettingsSuccess = {
    ok: true,
    value: {
      targetRoot: "/workspace/target",
      timeoutMs: 5_000,
      maxOutputBytes: 1_048_576,
      gitExecutable: "git",
    },
  };
  const failure: AdmitNodeGitSettingsFailure = {
    ok: false,
    error: {
      kind: "invalidSettingsDocument",
      field: "settings",
      message: "Invalid settings.",
    },
  };
  const r1: AdmitNodeGitSettingsResult = success;
  const r2: AdmitNodeGitSettingsResult = failure;
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, false);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: AdmitNodeGitSettings accepts unknown input and returns AdmitNodeGitSettingsResult.
 */
test("AdmitNodeGitSettings accepts one unknown rawSettings parameter", () => {
  const raw: Parameters<AdmitNodeGitSettings>[0] = { targetRoot: "/workspace" };
  const args: Parameters<AdmitNodeGitSettings> = [raw];
  const returned: ReturnType<AdmitNodeGitSettings> = {
    ok: false,
    error: {
      kind: "invalidTargetRoot",
      field: "targetRoot",
      message: "Invalid targetRoot.",
    },
  };
  assert.equal(args.length, 1);
  assert.equal(returned.ok, false);
});
