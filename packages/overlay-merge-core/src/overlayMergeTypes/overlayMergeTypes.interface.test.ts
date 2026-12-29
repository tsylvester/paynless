import assert from "node:assert/strict";
import { test } from "node:test";
import type { HarnessOwnedJsonKind } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  MergedTerminalAllowlist,
  OverlayManagedConfigKind,
  OverlayMergeDisposition,
  OverlayMergeError,
  OverlayMergeRefusalDetail,
  TerminalAllowlistOverlayKind,
  ValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.interface.ts";

/** Covers: REQ-M2-OMC-01 | Contract: OverlayManagedConfigKind admits all six overlay-managed harness JSON config paths and is assignable to HarnessOwnedJsonKind. */
test("OverlayManagedConfigKind admits all six overlay-managed config kinds", () => {
  const kinds: readonly OverlayManagedConfigKind[] = [
    ".paynless.json",
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];
  const ownedKinds: readonly HarnessOwnedJsonKind[] = kinds;
  assert.strictEqual(ownedKinds.length, 6);
}); // OverlayManagedConfigKind admits all six overlay-managed config kinds

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: TerminalAllowlistOverlayKind admits the two optional Class C overlay paths and is assignable to OverlayManagedConfigKind. */
test("TerminalAllowlistOverlayKind admits both optional Class C overlay kinds", () => {
  const overlays: readonly TerminalAllowlistOverlayKind[] = [
    ".paynless.json",
    ".agent/terminal-guard/allowlist.local.json",
  ];
  const managed: readonly OverlayManagedConfigKind[] = overlays;
  assert.strictEqual(managed.length, 2);
}); // TerminalAllowlistOverlayKind admits both optional Class C overlay kinds

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: OverlayMergeDisposition admits valueRefusal and preEffectFailure only. */
test("OverlayMergeDisposition admits valueRefusal and preEffectFailure", () => {
  const dispositions: readonly OverlayMergeDisposition[] = [
    "valueRefusal",
    "preEffectFailure",
  ];
  assert.strictEqual(dispositions.length, 2);
}); // OverlayMergeDisposition admits valueRefusal and preEffectFailure

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: OverlayMergeRefusalDetail admits all eight closed refusal details. */
test("OverlayMergeRefusalDetail admits all eight closed refusal details", () => {
  const details: readonly OverlayMergeRefusalDetail[] = [
    "missing-required-baseline",
    "unreadable-config-input",
    "malformed-or-non-declarative-json",
    "missing-schema-version",
    "non-integer-schema-version",
    "unsupported-schema-version",
    "schema-shape-violation",
    "invalid-or-escaping-config-path",
  ];
  assert.strictEqual(details.length, 8);
}); // OverlayMergeRefusalDetail admits all eight closed refusal details

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: MergedTerminalAllowlist key surface is schema_version, toolchains, fields, and appliedOverlays. */
test("MergedTerminalAllowlist has the required key surface", () => {
  const surface: Record<keyof MergedTerminalAllowlist, true> = {
    schema_version: true,
    toolchains: true,
    fields: true,
    appliedOverlays: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // MergedTerminalAllowlist has the required key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: ValidatedScopeGuardPolicy key surface is schema_version and fields. */
test("ValidatedScopeGuardPolicy has the required key surface", () => {
  const surface: Record<keyof ValidatedScopeGuardPolicy, true> = {
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // ValidatedScopeGuardPolicy has the required key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: MergedOrchestratorSettings key surface is schema_version, fields, and localOverlayApplied. */
test("MergedOrchestratorSettings has the required key surface", () => {
  const surface: Record<keyof MergedOrchestratorSettings, true> = {
    schema_version: true,
    fields: true,
    localOverlayApplied: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // MergedOrchestratorSettings has the required key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: OverlayMergeError key surface is disposition, detail, path, message, schemaGuardError, and source with no CLI exit code property. */
test("OverlayMergeError has the required key surface without exitCode", () => {
  const surface: Record<keyof OverlayMergeError, true> = {
    disposition: true,
    detail: true,
    path: true,
    message: true,
    schemaGuardError: true,
    source: true,
  };
  assert.strictEqual(Object.keys(surface).length, 6);
  assert.strictEqual(Object.hasOwn(surface, "exitCode"), false);
}); // OverlayMergeError has the required key surface without exitCode
