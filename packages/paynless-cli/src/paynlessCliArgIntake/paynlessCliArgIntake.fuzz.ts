import assert from "node:assert/strict";
import {
  isIntakePaynlessCliArgsReturn,
  isPaynlessCliArgIntakeError,
} from "./paynlessCliArgIntake.guard.ts";
import {
  MALFORMED_CLI_ARGV_PAYLOAD_SEEDS,
  buildIntakePaynlessCliArgsParams,
} from "./paynlessCliArgIntake.mock.ts";
import {
  M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  intakePaynlessCliArgs,
} from "./paynlessCliArgIntake.ts";

/**
 * Canonical ordered tuple of orchestrator fuzz cadences for
 * {@link PaynlessCliArgIntakeFuzzConfig}.
 */
export const PAYNLESS_CLI_ARG_INTAKE_FUZZ_CADENCES = [
  "per-pr-and-nightly",
] as const;

/**
 * Closed set of orchestrator fuzz cadences for
 * {@link PaynlessCliArgIntakeFuzzConfig}.
 */
export type PaynlessCliArgIntakeFuzzCadence =
  (typeof PAYNLESS_CLI_ARG_INTAKE_FUZZ_CADENCES)[number];

/**
 * Bounded configuration and cadence for the `paynlessCliArgIntake`
 * coverage-guided fuzz target (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export interface PaynlessCliArgIntakeFuzzConfig {
  /** Maximum untrusted input length in UTF-8 bytes evaluated per iteration. */
  readonly maxInputBytes: number;
  /** Maximum fuzzing iterations per orchestrated run. */
  readonly maxRuns: number;
  /** Maximum wall-clock duration in milliseconds per orchestrated run. */
  readonly maxDurationMs: number;
  /** Orchestrator cadence label for scheduling this fuzz target. */
  readonly cadence: PaynlessCliArgIntakeFuzzCadence;
}

/**
 * Default bounded configuration for the `paynlessCliArgIntake` fuzz target.
 */
export const PAYNLESS_CLI_ARG_INTAKE_FUZZ_CONFIG: PaynlessCliArgIntakeFuzzConfig =
  {
    maxInputBytes: 16_384,
    maxRuns: 10_000,
    maxDurationMs: 15_000,
    cadence: "per-pr-and-nightly",
  };

/**
 * Initial fuzz corpus seeded from {@link MALFORMED_CLI_ARGV_PAYLOAD_SEEDS}.
 */
export const PAYNLESS_CLI_ARG_INTAKE_FUZZ_SEEDS: readonly unknown[] =
  MALFORMED_CLI_ARGV_PAYLOAD_SEEDS;

function decodeBoundedInput(rawInput: Uint8Array | string): string {
  return typeof rawInput === "string"
    ? rawInput.slice(0, PAYNLESS_CLI_ARG_INTAKE_FUZZ_CONFIG.maxInputBytes)
    : new TextDecoder("utf-8", { fatal: false }).decode(
        rawInput.subarray(0, PAYNLESS_CLI_ARG_INTAKE_FUZZ_CONFIG.maxInputBytes),
      );
}

/**
 * Coverage-guided fuzz target for `intakePaynlessCliArgs` over arbitrary
 * untrusted byte buffers or strings without throwing.
 */
export function fuzzPaynlessCliArgIntake(rawInput: Uint8Array | string): void {
  const decoded = decodeBoundedInput(rawInput);
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });

  const directPayloadResult = intakePaynlessCliArgs({}, params, decoded);
  assert.strictEqual(isIntakePaynlessCliArgsReturn(directPayloadResult), true);
  assert.strictEqual(isPaynlessCliArgIntakeError(directPayloadResult), true);

  const tokens = decoded.split(/\s+/u).filter((token) => token.length > 0);
  const tokenizedResult = intakePaynlessCliArgs({}, params, { argv: tokens });
  assert.strictEqual(isIntakePaynlessCliArgsReturn(tokenizedResult), true);

  const verifyPrefixedResult = intakePaynlessCliArgs({}, params, {
    argv: ["verify", ...tokens],
  });
  assert.strictEqual(isIntakePaynlessCliArgsReturn(verifyPrefixedResult), true);
}

/**
 * Replays every deterministic malformed seed from
 * {@link PAYNLESS_CLI_ARG_INTAKE_FUZZ_SEEDS} through `intakePaynlessCliArgs`,
 * asserting fail-closed configuration refusal without throwing.
 */
export function runPaynlessCliArgIntakeFuzzSeeds(): void {
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });
  for (const seed of PAYNLESS_CLI_ARG_INTAKE_FUZZ_SEEDS) {
    const result = intakePaynlessCliArgs({}, params, seed);
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.disposition, "configurationRefusal");
      assert.strictEqual(result.message.length > 0, true);
    }
  }
}
