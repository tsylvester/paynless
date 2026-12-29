import assert from "node:assert/strict";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import {
  isParsePaynlessConfigReturn,
  isParsePaynlessLockReturn,
  isParsePaynlessManifestReturn,
} from "./parseManifestAndLock.guard.ts";
import { MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS } from "./parseManifestAndLock.mock.ts";
import {
  parsePaynlessConfig,
  parsePaynlessLock,
  parsePaynlessManifest,
} from "./parseManifestAndLock.ts";

/**
 * Fuzz target configuration for untrusted manifest, config, and lockfile JSON inputs.
 */
export interface ParseManifestAndLockFuzzConfig {
  readonly maxInputLength: number;
  readonly maxRuns: number;
  readonly maxDurationMs: number;
}

/**
 * Default bounded fuzz configuration for `parseManifestAndLock`.
 */
export const PARSE_MANIFEST_AND_LOCK_FUZZ_CONFIG: ParseManifestAndLockFuzzConfig =
  {
    maxInputLength: 16384,
    maxRuns: 10000,
    maxDurationMs: 10000,
  };

/**
 * Coverage-guided fuzz entry point exercising `parsePaynlessManifest`,
 * `parsePaynlessConfig`, and `parsePaynlessLock` over arbitrary untrusted byte
 * buffers without throwing.
 */
export function fuzzParseManifestAndLock(data: Uint8Array): void {
  const bounded = data.subarray(
    0,
    PARSE_MANIFEST_AND_LOCK_FUZZ_CONFIG.maxInputLength,
  );
  const rawJson = new TextDecoder().decode(bounded);
  const payload: unknown = { rawJson };

  const manifestResult = parsePaynlessManifest(
    { pathTaxonomyPort },
    {},
    payload,
  );
  assert.strictEqual(isParsePaynlessManifestReturn(manifestResult), true);

  const configResult = parsePaynlessConfig({}, {}, payload);
  assert.strictEqual(isParsePaynlessConfigReturn(configResult), true);

  const lockResult = parsePaynlessLock({ pathTaxonomyPort }, {}, payload);
  assert.strictEqual(isParsePaynlessLockReturn(lockResult), true);
}

/**
 * Replays every deterministic malformed seed from
 * `MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS` through all three untrusted-input
 * decoders, verifying fail-closed typed refusals without throwing.
 */
export function runParseManifestAndLockFuzzSeeds(): void {
  for (const seed of MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS) {
    const manifestResult = parsePaynlessManifest(
      { pathTaxonomyPort },
      {},
      seed,
    );
    assert.strictEqual(isParsePaynlessManifestReturn(manifestResult), true);
    assert.strictEqual("disposition" in manifestResult, true);

    const configResult = parsePaynlessConfig({}, {}, seed);
    assert.strictEqual(isParsePaynlessConfigReturn(configResult), true);
    assert.strictEqual("disposition" in configResult, true);

    const lockResult = parsePaynlessLock({ pathTaxonomyPort }, {}, seed);
    assert.strictEqual(isParsePaynlessLockReturn(lockResult), true);
    assert.strictEqual("disposition" in lockResult, true);
  }
}
