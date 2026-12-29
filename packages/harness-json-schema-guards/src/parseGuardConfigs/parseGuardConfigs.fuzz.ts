import assert from "node:assert/strict";
import {
  HARNESS_GUARD_CONFIG_KINDS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "../schemaVersionTypes/schemaVersionTypes.ts";
import {
  isParseGuardConfigReturn,
  parseGuardConfig,
} from "./parseGuardConfigs.ts";
import {
  buildParseGuardConfigDeps,
  buildParseGuardConfigParams,
  buildParseGuardConfigPayload,
  generateMalformedGuardConfigJsonSamples,
} from "./parseGuardConfigs.mock.ts";

/**
 * Canonical ordered tuple of orchestrator fuzz cadences for
 * {@link ParseGuardConfigFuzzConfig}.
 */
export const PARSE_GUARD_CONFIG_FUZZ_CADENCES = ["per-pr-and-nightly"] as const;

/**
 * Closed set of orchestrator fuzz cadences for {@link ParseGuardConfigFuzzConfig}.
 */
export type ParseGuardConfigFuzzCadence =
  (typeof PARSE_GUARD_CONFIG_FUZZ_CADENCES)[number];

/**
 * Configuration bounds and cadence for the {@link parseGuardConfig} fuzz
 * target (`REQ-M1-SCH-01`, `REQ-M1-SCH-06`).
 */
export interface ParseGuardConfigFuzzConfig {
  /** Maximum untrusted input length in UTF-8 bytes evaluated per iteration. */
  readonly maxInputBytes: number;
  /** Maximum fuzzing iterations per orchestrated run. */
  readonly maxRuns: number;
  /** Maximum wall-clock duration in milliseconds per orchestrated run. */
  readonly maxDurationMs: number;
  /** Orchestrator cadence label for scheduling this fuzz target. */
  readonly cadence: ParseGuardConfigFuzzCadence;
}

/**
 * Default bounded configuration for the {@link parseGuardConfig} fuzz target.
 */
export const PARSE_GUARD_CONFIG_FUZZ_CONFIG: ParseGuardConfigFuzzConfig = {
  maxInputBytes: 65_536,
  maxRuns: 10_000,
  maxDurationMs: 15_000,
  cadence: "per-pr-and-nightly",
};

/**
 * Initial fuzz corpus seeded from {@link generateMalformedGuardConfigJsonSamples}.
 */
export const PARSE_GUARD_CONFIG_FUZZ_SEEDS: readonly string[] =
  generateMalformedGuardConfigJsonSamples();

/**
 * Coverage-guided fuzz target for {@link parseGuardConfig} over untrusted raw
 * JSON text. Evaluates the bounded input against every member of
 * {@link HARNESS_GUARD_CONFIG_KINDS} and asserts fail-closed return invariants.
 */
export function fuzzParseGuardConfig(rawInput: Uint8Array | string): void {
  const rawJson =
    typeof rawInput === "string"
      ? rawInput.slice(0, PARSE_GUARD_CONFIG_FUZZ_CONFIG.maxInputBytes)
      : new TextDecoder("utf-8", { fatal: false }).decode(
          rawInput.subarray(0, PARSE_GUARD_CONFIG_FUZZ_CONFIG.maxInputBytes),
        );

  const deps = buildParseGuardConfigDeps();
  const payload = buildParseGuardConfigPayload({ rawJson });

  for (const kind of HARNESS_GUARD_CONFIG_KINDS) {
    const params = buildParseGuardConfigParams({ kind });
    const result = parseGuardConfig(deps, params, payload);

    assert(isParseGuardConfigReturn(result));
    if (result.ok) {
      assert.strictEqual(result.config.kind, kind);
      assert.strictEqual(
        result.config.schema_version,
        SUPPORTED_HARNESS_SCHEMA_VERSION,
      );
    } else {
      assert.strictEqual(result.error.disposition, "valueRefusal");
      assert.strictEqual(result.error.kind, kind);
      assert(result.error.message.length > 0);
    }
  }
}
