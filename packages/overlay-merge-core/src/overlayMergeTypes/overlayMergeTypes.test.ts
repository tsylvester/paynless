import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_OWNED_JSON_KINDS,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { buildOverlayMergeError } from "./overlayMergeTypes.mock.ts";
import {
  OVERLAY_MANAGED_CONFIG_KINDS,
  OVERLAY_MERGE_DISPOSITIONS,
  OVERLAY_MERGE_REFUSAL_DETAILS,
  TERMINAL_ALLOWLIST_OVERLAY_KINDS,
} from "./overlayMergeTypes.ts";

/**
 * Covers: REQ-M2-OMC-01
 * Contract: OVERLAY_MANAGED_CONFIG_KINDS enumerates exactly the six overlay-managed harness JSON config paths in canonical order with no repeated members, as a subset of HARNESS_OWNED_JSON_KINDS and disjoint from EXCLUDED_VENDOR_IDE_JSON_PATTERNS.
 * Arrange: expected ordered list of the six managed config paths, the set of HARNESS_OWNED_JSON_KINDS, and the set of EXCLUDED_VENDOR_IDE_JSON_PATTERNS.
 * Act:     deduplicate OVERLAY_MANAGED_CONFIG_KINDS, verify subset membership in HARNESS_OWNED_JSON_KINDS, and check overlap with EXCLUDED_VENDOR_IDE_JSON_PATTERNS.
 * Assert:  tuple matches all six paths verbatim, contains no duplicates, every member is harness-owned, and zero vendor IDE JSON descriptors appear.
 */
test("OVERLAY_MANAGED_CONFIG_KINDS enumerates all six managed config paths disjoint from vendor IDE JSON", () => {
  // Arrange
  const expected = [
    ".paynless.json",
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];
  const harnessOwnedSet = new Set<string>(HARNESS_OWNED_JSON_KINDS);
  const vendorExcludedSet = new Set<string>(EXCLUDED_VENDOR_IDE_JSON_PATTERNS);

  // Act
  const uniqueCount = new Set(OVERLAY_MANAGED_CONFIG_KINDS).size;
  const allHarnessOwned = OVERLAY_MANAGED_CONFIG_KINDS.every((kind) =>
    harnessOwnedSet.has(kind),
  );
  const vendorOverlapCount = OVERLAY_MANAGED_CONFIG_KINDS.filter((kind) =>
    vendorExcludedSet.has(kind),
  ).length;

  // Assert
  assert.deepStrictEqual([...OVERLAY_MANAGED_CONFIG_KINDS], expected);
  assert.strictEqual(uniqueCount, OVERLAY_MANAGED_CONFIG_KINDS.length);
  assert.strictEqual(allHarnessOwned, true);
  assert.strictEqual(vendorOverlapCount, 0);
}); // OVERLAY_MANAGED_CONFIG_KINDS enumerates all six managed config paths disjoint from vendor IDE JSON

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04
 * Contract: TERMINAL_ALLOWLIST_OVERLAY_KINDS enumerates both optional Class C overlay paths in canonical order without duplicates as a subset of OVERLAY_MANAGED_CONFIG_KINDS.
 * Arrange: expected ordered list of the two optional Class C overlay paths and the set of OVERLAY_MANAGED_CONFIG_KINDS.
 * Act:     deduplicate TERMINAL_ALLOWLIST_OVERLAY_KINDS and verify subset membership in OVERLAY_MANAGED_CONFIG_KINDS.
 * Assert:  tuple matches both optional overlay paths verbatim, has no duplicates, and every member belongs to OVERLAY_MANAGED_CONFIG_KINDS.
 */
test("TERMINAL_ALLOWLIST_OVERLAY_KINDS enumerates both optional Class C overlays without duplicates", () => {
  // Arrange
  const expected = [
    ".paynless.json",
    ".agent/terminal-guard/allowlist.local.json",
  ];
  const managedSet = new Set<string>(OVERLAY_MANAGED_CONFIG_KINDS);

  // Act
  const uniqueCount = new Set(TERMINAL_ALLOWLIST_OVERLAY_KINDS).size;
  const allManaged = TERMINAL_ALLOWLIST_OVERLAY_KINDS.every((kind) =>
    managedSet.has(kind),
  );

  // Assert
  assert.deepStrictEqual([...TERMINAL_ALLOWLIST_OVERLAY_KINDS], expected);
  assert.strictEqual(uniqueCount, TERMINAL_ALLOWLIST_OVERLAY_KINDS.length);
  assert.strictEqual(allManaged, true);
}); // TERMINAL_ALLOWLIST_OVERLAY_KINDS enumerates both optional Class C overlays without duplicates

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04
 * Contract: OVERLAY_MERGE_DISPOSITIONS carries only valueRefusal and preEffectFailure because read-only in-memory merging never mutates disk.
 * Arrange: expected ordered tuple ["valueRefusal", "preEffectFailure"].
 * Act:     deduplicate OVERLAY_MERGE_DISPOSITIONS and compare against the expected tuple.
 * Assert:  tuple equals ["valueRefusal", "preEffectFailure"] with no duplicates.
 */
test("OVERLAY_MERGE_DISPOSITIONS contains only valueRefusal and preEffectFailure", () => {
  // Arrange
  const expected = ["valueRefusal", "preEffectFailure"];

  // Act
  const uniqueCount = new Set(OVERLAY_MERGE_DISPOSITIONS).size;

  // Assert
  assert.deepStrictEqual([...OVERLAY_MERGE_DISPOSITIONS], expected);
  assert.strictEqual(uniqueCount, OVERLAY_MERGE_DISPOSITIONS.length);
}); // OVERLAY_MERGE_DISPOSITIONS contains only valueRefusal and preEffectFailure

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04
 * Contract: OVERLAY_MERGE_REFUSAL_DETAILS enumerates all eight closed fail-closed refusal details without duplicates and makes zero CLI exit 3 claims.
 * Arrange: expected ordered list of all eight closed refusal details.
 * Act:     deduplicate OVERLAY_MERGE_REFUSAL_DETAILS and check that no detail mentions exit code 3.
 * Assert:  tuple matches all eight details verbatim, contains no duplicates, and contains zero exit-code claims.
 */
test("OVERLAY_MERGE_REFUSAL_DETAILS enumerates all eight refusal details without duplicates or CLI exit claims", () => {
  // Arrange
  const expected = [
    "missing-required-baseline",
    "unreadable-config-input",
    "malformed-or-non-declarative-json",
    "missing-schema-version",
    "non-integer-schema-version",
    "unsupported-schema-version",
    "schema-shape-violation",
    "invalid-or-escaping-config-path",
  ];

  // Act
  const uniqueCount = new Set(OVERLAY_MERGE_REFUSAL_DETAILS).size;
  const hasExitClaim = OVERLAY_MERGE_REFUSAL_DETAILS.some((detail) =>
    detail.includes("exit"),
  );

  // Assert
  assert.deepStrictEqual([...OVERLAY_MERGE_REFUSAL_DETAILS], expected);
  assert.strictEqual(uniqueCount, OVERLAY_MERGE_REFUSAL_DETAILS.length);
  assert.strictEqual(hasExitClaim, false);
}); // OVERLAY_MERGE_REFUSAL_DETAILS enumerates all eight refusal details without duplicates or CLI exit claims

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04
 * Contract: OverlayMergeError records omit any CLI exit code property and never claim CLI exit 3.
 * Arrange: default OverlayMergeError fixture built by buildOverlayMergeError.
 * Act:     inspect own property keys and message text of the refusal record.
 * Assert:  record has no exitCode key and its message does not claim CLI exit 3.
 */
test("OverlayMergeError omits CLI exit code and never claims exit 3", () => {
  // Arrange
  const error = buildOverlayMergeError();

  // Act
  const hasExitCodeKey = Object.hasOwn(error, "exitCode");
  const claimsExit3 = /exit\s*3/i.test(error.message);

  // Assert
  assert.strictEqual(hasExitCodeKey, false);
  assert.strictEqual(claimsExit3, false);
}); // OverlayMergeError omits CLI exit code and never claims exit 3
