import assert from "node:assert/strict";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { MALFORMED_REPO_PATH_SEEDS } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { generateMalformedGuardConfigJsonSamples } from "../parseGuardConfigs/parseGuardConfigs.mock.ts";
import {
  isParsePaynlessConfigReturn,
  isParsePaynlessLockReturn,
  isParsePaynlessManifestReturn,
} from "../parseManifestAndLock/parseManifestAndLock.guard.ts";
import { MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS } from "../parseManifestAndLock/parseManifestAndLock.mock.ts";
import {
  HARNESS_GUARD_CONFIG_KINDS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";
import {
  isClassifyJsonSchemaTargetReturn,
  isPortParseGuardConfigReturn,
} from "./harnessSchemaGuardPort.guard.ts";
import {
  classifyJsonSchemaTarget,
  harnessSchemaGuardPort,
  parseGuardConfig,
} from "./harnessSchemaGuardPort.ts";

/**
 * Canonical ordered tuple of orchestrator fuzz cadences for
 * {@link HarnessSchemaGuardPortFuzzConfig}.
 */
export const HARNESS_SCHEMA_GUARD_PORT_FUZZ_CADENCES = [
  "per-pr-and-nightly",
] as const;

/**
 * Closed set of orchestrator fuzz cadences for
 * {@link HarnessSchemaGuardPortFuzzConfig}.
 */
export type HarnessSchemaGuardPortFuzzCadence =
  (typeof HARNESS_SCHEMA_GUARD_PORT_FUZZ_CADENCES)[number];

/**
 * Bounded configuration and cadence for the `harnessSchemaGuardPort`
 * coverage-guided fuzz target (`REQ-M1-SCH-01`, `REQ-M1-SCH-02`,
 * `REQ-M1-SCH-05`, `REQ-M1-SCH-06`).
 */
export interface HarnessSchemaGuardPortFuzzConfig {
  /** Maximum untrusted input length in UTF-8 bytes evaluated per iteration. */
  readonly maxInputBytes: number;
  /** Maximum fuzzing iterations per orchestrated run. */
  readonly maxRuns: number;
  /** Maximum wall-clock duration in milliseconds per orchestrated run. */
  readonly maxDurationMs: number;
  /** Orchestrator cadence label for scheduling this fuzz target. */
  readonly cadence: HarnessSchemaGuardPortFuzzCadence;
}

/**
 * Default bounded configuration for the `harnessSchemaGuardPort` fuzz target.
 */
export const HARNESS_SCHEMA_GUARD_PORT_FUZZ_CONFIG: HarnessSchemaGuardPortFuzzConfig =
  {
    maxInputBytes: 65_536,
    maxRuns: 10_000,
    maxDurationMs: 15_000,
    cadence: "per-pr-and-nightly",
  };

/**
 * Initial path fuzz corpus seeded from {@link MALFORMED_REPO_PATH_SEEDS}.
 */
export const HARNESS_SCHEMA_GUARD_PORT_PATH_FUZZ_SEEDS: readonly unknown[] =
  MALFORMED_REPO_PATH_SEEDS;

/**
 * Initial JSON fuzz corpus seeded from
 * {@link MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS} and
 * {@link generateMalformedGuardConfigJsonSamples}.
 */
export const HARNESS_SCHEMA_GUARD_PORT_JSON_FUZZ_SEEDS: readonly unknown[] = [
  ...MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS,
  ...generateMalformedGuardConfigJsonSamples().map((rawJson) => ({ rawJson })),
];

function decodeBoundedInput(rawInput: Uint8Array | string): string {
  return typeof rawInput === "string"
    ? rawInput.slice(0, HARNESS_SCHEMA_GUARD_PORT_FUZZ_CONFIG.maxInputBytes)
    : new TextDecoder("utf-8", { fatal: false }).decode(
        rawInput.subarray(
          0,
          HARNESS_SCHEMA_GUARD_PORT_FUZZ_CONFIG.maxInputBytes,
        ),
      );
}

function assertClassifyTargetResult(result: unknown): void {
  assert.strictEqual(isClassifyJsonSchemaTargetReturn(result), true);
  if (isClassifyJsonSchemaTargetReturn(result) && "disposition" in result) {
    assert.strictEqual(result.disposition, "valueRefusal");
    assert(result.message.length > 0);
  }
}

function assertGuardConfigResult(result: unknown): void {
  assert.strictEqual(isPortParseGuardConfigReturn(result), true);
  if (isPortParseGuardConfigReturn(result)) {
    if ("disposition" in result) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert(result.message.length > 0);
    } else {
      assert.strictEqual(
        result.schema_version,
        SUPPORTED_HARNESS_SCHEMA_VERSION,
      );
    }
  }
}

/**
 * Coverage-guided fuzz target for `classifyJsonSchemaTarget`,
 * `parseGuardConfig`, and all five `harnessSchemaGuardPort` operations over
 * arbitrary untrusted byte buffers or strings without throwing.
 */
export function fuzzHarnessSchemaGuardPort(
  rawInput: Uint8Array | string,
): void {
  const decoded = decodeBoundedInput(rawInput);
  const pathPayload: unknown = { rawPath: decoded };
  const jsonPayload: unknown = { rawJson: decoded };

  assertClassifyTargetResult(
    classifyJsonSchemaTarget({ pathTaxonomyPort }, {}, pathPayload),
  );
  assertClassifyTargetResult(
    harnessSchemaGuardPort.classifyJsonSchemaTarget({}, pathPayload),
  );

  const manifestResult = harnessSchemaGuardPort.parsePaynlessManifest(
    {},
    jsonPayload,
  );
  assert.strictEqual(isParsePaynlessManifestReturn(manifestResult), true);

  const configResult = harnessSchemaGuardPort.parsePaynlessConfig(
    {},
    jsonPayload,
  );
  assert.strictEqual(isParsePaynlessConfigReturn(configResult), true);

  const lockResult = harnessSchemaGuardPort.parsePaynlessLock({}, jsonPayload);
  assert.strictEqual(isParsePaynlessLockReturn(lockResult), true);

  for (const kind of HARNESS_GUARD_CONFIG_KINDS) {
    assertGuardConfigResult(parseGuardConfig({}, { kind }, jsonPayload));
    assertGuardConfigResult(
      harnessSchemaGuardPort.parseGuardConfig({ kind }, jsonPayload),
    );
  }
}

/**
 * Replays every deterministic malformed path and JSON seed from the package's
 * and `@paynless/path-taxonomy-and-fragment-core`'s malformed-input generators
 * through `classifyJsonSchemaTarget`, `parseGuardConfig`, and all five
 * `harnessSchemaGuardPort` operations, asserting fail-closed return-guard
 * invariants without throwing.
 */
export function runHarnessSchemaGuardPortFuzzSeeds(): void {
  for (const pathSeed of HARNESS_SCHEMA_GUARD_PORT_PATH_FUZZ_SEEDS) {
    const standalone = classifyJsonSchemaTarget(
      { pathTaxonomyPort },
      {},
      pathSeed,
    );
    assert.strictEqual(isClassifyJsonSchemaTargetReturn(standalone), true);
    assert.strictEqual("disposition" in standalone, true);

    const viaPort = harnessSchemaGuardPort.classifyJsonSchemaTarget(
      {},
      pathSeed,
    );
    assert.strictEqual(isClassifyJsonSchemaTargetReturn(viaPort), true);
    assert.strictEqual("disposition" in viaPort, true);
  }

  for (const jsonSeed of HARNESS_SCHEMA_GUARD_PORT_JSON_FUZZ_SEEDS) {
    const manifestResult = harnessSchemaGuardPort.parsePaynlessManifest(
      {},
      jsonSeed,
    );
    assert.strictEqual(isParsePaynlessManifestReturn(manifestResult), true);
    assert.strictEqual("disposition" in manifestResult, true);

    const configResult = harnessSchemaGuardPort.parsePaynlessConfig(
      {},
      jsonSeed,
    );
    assert.strictEqual(isParsePaynlessConfigReturn(configResult), true);
    assert.strictEqual("disposition" in configResult, true);

    const lockResult = harnessSchemaGuardPort.parsePaynlessLock({}, jsonSeed);
    assert.strictEqual(isParsePaynlessLockReturn(lockResult), true);
    assert.strictEqual("disposition" in lockResult, true);

    for (const kind of HARNESS_GUARD_CONFIG_KINDS) {
      assertGuardConfigResult(parseGuardConfig({}, { kind }, jsonSeed));
      assertGuardConfigResult(
        harnessSchemaGuardPort.parseGuardConfig({ kind }, jsonSeed),
      );
    }
  }
}
