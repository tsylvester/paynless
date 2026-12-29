import {
  MAX_MAX_FILE_BYTES,
  MIN_MAX_FILE_BYTES,
  admitNodeFsSettings,
  isAdmitNodeFsSettingsResult,
  isNodeFsSettings,
} from "./nodeFsSettings.ts";
import { generateMalformedNodeFsSettingsInputs } from "./nodeFsSettings.mock.ts";

/**
 * Bounded fuzz configuration for `admitNodeFsSettings` (`nodeFsSettings.fuzz.ts`).
 */
export interface NodeFsSettingsFuzzConfig {
  readonly maxInputBytes: number;
  readonly maxIterations: number;
  readonly maxDurationMs: number;
}

/** Shipped bounded fuzz configuration. */
export const NODE_FS_SETTINGS_FUZZ_CONFIG: NodeFsSettingsFuzzConfig =
  Object.freeze({
    maxInputBytes: 4096,
    maxIterations: 1000,
    maxDurationMs: 5000,
  });

function nextPrng(state: number): number {
  return (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
}

function buildMutatedCandidate(seed: number, maxInputBytes: number): unknown {
  const mode = seed % 6;
  const fragment = String(seed)
    .repeat((seed % 8) + 1)
    .slice(0, maxInputBytes);
  if (mode === 0) {
    return { targetRoot: `/${fragment}/../escape`, chmodReadonly: false };
  }
  if (mode === 1) {
    return { targetRoot: `/${fragment}/`, maxFileBytes: seed % 32_000_000 };
  }
  if (mode === 2) {
    return { targetRoot: `C:\\${fragment}\\`, chmodReadonly: seed % 2 === 0 };
  }
  if (mode === 3) {
    return { targetRoot: `\\\\server\\share\\${fragment}`, extraKey: fragment };
  }
  if (mode === 4) {
    return { targetRoot: fragment, maxFileBytes: Number.NaN };
  }
  return fragment;
}

/**
 * Runs a bounded fuzz pass over `admitNodeFsSettings`, seeded from
 * `generateMalformedNodeFsSettingsInputs` and deterministic mutations.
 * Throws only if an admission invariant is violated.
 */
export function runNodeFsSettingsFuzzTarget(
  config: NodeFsSettingsFuzzConfig = NODE_FS_SETTINGS_FUZZ_CONFIG,
  initialSeed = 1,
): number {
  const startedAt = Date.now();
  const seeds = generateMalformedNodeFsSettingsInputs(initialSeed);
  let executed = 0;

  const verify = (candidate: unknown): void => {
    const result = admitNodeFsSettings(candidate);
    if (!isAdmitNodeFsSettingsResult(result)) {
      throw new Error(
        "admitNodeFsSettings returned a non-conforming result shape.",
      );
    }
    if (result.ok) {
      if (!isNodeFsSettings(result.value)) {
        throw new Error(
          "admitNodeFsSettings admitted an invalid NodeFsSettings record.",
        );
      }
      if (
        result.value.maxFileBytes < MIN_MAX_FILE_BYTES ||
        result.value.maxFileBytes > MAX_MAX_FILE_BYTES
      ) {
        throw new Error(
          "admitNodeFsSettings admitted maxFileBytes outside declared bounds.",
        );
      }
    }
    executed += 1;
  };

  for (const seedInput of seeds) {
    if (
      executed >= config.maxIterations ||
      Date.now() - startedAt >= config.maxDurationMs
    ) {
      return executed;
    }
    verify(seedInput);
  }

  let state = initialSeed >>> 0;
  while (
    executed < config.maxIterations &&
    Date.now() - startedAt < config.maxDurationMs
  ) {
    state = nextPrng(state);
    verify(buildMutatedCandidate(state, config.maxInputBytes));
  }

  return executed;
}
