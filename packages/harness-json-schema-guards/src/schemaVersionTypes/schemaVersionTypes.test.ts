import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_GUARD_CONFIG_KINDS,
  HARNESS_OWNED_JSON_KINDS,
  HARNESS_SCHEMA_GUARD_DISPOSITIONS,
  HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "./schemaVersionTypes.ts";

/**
 * Covers: REQ-M1-SCH-01
 * Contract: SUPPORTED_HARNESS_SCHEMA_VERSION is the closed integer literal 1, decoupled from release SemVer.
 * Arrange: imported SUPPORTED_HARNESS_SCHEMA_VERSION constant from schemaVersionTypes.
 * Act:     inspect its integer value and safe-integer property.
 * Assert:  equals integer 1 and satisfies Number.isSafeInteger.
 */
test("SUPPORTED_HARNESS_SCHEMA_VERSION is closed integer 1", () => {
  // Arrange
  const version = SUPPORTED_HARNESS_SCHEMA_VERSION;

  // Act
  const isSafeInt = Number.isSafeInteger(version);

  // Assert
  assert.strictEqual(version, 1);
  assert.strictEqual(isSafeInt, true);
}); // SUPPORTED_HARNESS_SCHEMA_VERSION is closed integer 1

/**
 * Covers: REQ-M1-SCH-01
 * Contract: HARNESS_OWNED_JSON_KINDS enumerates exactly the eight ITEM-05 harness-owned JSON files in canonical order with no repeated members.
 * Arrange: expected ordered list of the eight ITEM-05 harness-owned JSON file kinds.
 * Act:     deduplicate HARNESS_OWNED_JSON_KINDS into a set and compare against the expected list.
 * Assert:  tuple matches all eight ITEM-05 paths verbatim and contains no duplicate entries.
 */
test("HARNESS_OWNED_JSON_KINDS enumerates all eight ITEM-05 kinds without duplicates", () => {
  // Arrange
  const expected = [
    "paynless-manifest.json",
    ".paynless.json",
    ".paynless.lock.json",
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];

  // Act
  const uniqueCount = new Set(HARNESS_OWNED_JSON_KINDS).size;

  // Assert
  assert.deepStrictEqual([...HARNESS_OWNED_JSON_KINDS], expected);
  assert.strictEqual(uniqueCount, HARNESS_OWNED_JSON_KINDS.length);
}); // HARNESS_OWNED_JSON_KINDS enumerates all eight ITEM-05 kinds without duplicates

/**
 * Covers: REQ-M1-SCH-01
 * Contract: HARNESS_GUARD_CONFIG_KINDS enumerates the five guard and orchestrator config kinds as a duplicate-free subset of HARNESS_OWNED_JSON_KINDS.
 * Arrange: set of all HARNESS_OWNED_JSON_KINDS.
 * Act:     check uniqueness and subset membership of HARNESS_GUARD_CONFIG_KINDS.
 * Assert:  length is 5, no duplicates exist, and every member belongs to HARNESS_OWNED_JSON_KINDS.
 */
test("HARNESS_GUARD_CONFIG_KINDS is a duplicate-free five-kind subset of HARNESS_OWNED_JSON_KINDS", () => {
  // Arrange
  const allOwned = new Set<string>(HARNESS_OWNED_JSON_KINDS);

  // Act
  const uniqueCount = new Set(HARNESS_GUARD_CONFIG_KINDS).size;
  const allContained = HARNESS_GUARD_CONFIG_KINDS.every((kind) =>
    allOwned.has(kind),
  );

  // Assert
  assert.strictEqual(HARNESS_GUARD_CONFIG_KINDS.length, 5);
  assert.strictEqual(uniqueCount, HARNESS_GUARD_CONFIG_KINDS.length);
  assert.strictEqual(allContained, true);
}); // HARNESS_GUARD_CONFIG_KINDS is a duplicate-free five-kind subset of HARNESS_OWNED_JSON_KINDS

/**
 * Covers: REQ-M1-SCH-02
 * Contract: EXCLUDED_VENDOR_IDE_JSON_PATTERNS enumerates the three excluded vendor IDE JSON descriptors without duplicates and disjoint from HARNESS_OWNED_JSON_KINDS.
 * Arrange: expected vendor IDE JSON descriptors and the set of HARNESS_OWNED_JSON_KINDS.
 * Act:     verify uniqueness and disjointness against HARNESS_OWNED_JSON_KINDS.
 * Assert:  tuple matches all three vendor IDE descriptors verbatim, has no duplicates, and shares zero entries with HARNESS_OWNED_JSON_KINDS.
 */
test("EXCLUDED_VENDOR_IDE_JSON_PATTERNS enumerates vendor IDE exclusions disjoint from harness kinds", () => {
  // Arrange
  const expected = [
    ".claude/settings*.json",
    ".vscode/settings.json",
    ".cursor/hooks.json",
  ];
  const ownedSet = new Set<string>(HARNESS_OWNED_JSON_KINDS);

  // Act
  const uniqueCount = new Set(EXCLUDED_VENDOR_IDE_JSON_PATTERNS).size;
  const overlapCount = EXCLUDED_VENDOR_IDE_JSON_PATTERNS.filter((pattern) =>
    ownedSet.has(pattern),
  ).length;

  // Assert
  assert.deepStrictEqual([...EXCLUDED_VENDOR_IDE_JSON_PATTERNS], expected);
  assert.strictEqual(uniqueCount, EXCLUDED_VENDOR_IDE_JSON_PATTERNS.length);
  assert.strictEqual(overlapCount, 0);
}); // EXCLUDED_VENDOR_IDE_JSON_PATTERNS enumerates vendor IDE exclusions disjoint from harness kinds

/**
 * Covers: REQ-M1-SCH-06
 * Contract: HARNESS_SCHEMA_GUARD_DISPOSITIONS carries only valueRefusal because pure JSON narrowing performs no irreversible side effects.
 * Arrange: imported HARNESS_SCHEMA_GUARD_DISPOSITIONS tuple.
 * Act:     deduplicate the tuple and inspect its sole member.
 * Assert:  tuple equals ["valueRefusal"] with no duplicates.
 */
test("HARNESS_SCHEMA_GUARD_DISPOSITIONS contains only valueRefusal", () => {
  // Arrange
  const dispositions = HARNESS_SCHEMA_GUARD_DISPOSITIONS;

  // Act
  const uniqueCount = new Set(dispositions).size;

  // Assert
  assert.deepStrictEqual([...dispositions], ["valueRefusal"]);
  assert.strictEqual(uniqueCount, dispositions.length);
}); // HARNESS_SCHEMA_GUARD_DISPOSITIONS contains only valueRefusal

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06
 * Contract: HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS enumerates all seven closed refusal details including invalid-path with no repeated members.
 * Arrange: expected ordered list of all seven closed refusal details.
 * Act:     deduplicate HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS into a set.
 * Assert:  tuple matches all seven details verbatim and contains no duplicates.
 */
test("HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS enumerates all seven closed refusal details without duplicates", () => {
  // Arrange
  const expected = [
    "missing-schema-version",
    "non-integer-schema-version",
    "unsupported-schema-version",
    "malformed-or-non-declarative-json",
    "schema-shape-violation",
    "invalid-path",
    "forbidden-class-d-or-site-path",
  ];

  // Act
  const uniqueCount = new Set(HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS).size;

  // Assert
  assert.deepStrictEqual([...HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS], expected);
  assert.strictEqual(uniqueCount, HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS.length);
}); // HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS enumerates all seven closed refusal details without duplicates
