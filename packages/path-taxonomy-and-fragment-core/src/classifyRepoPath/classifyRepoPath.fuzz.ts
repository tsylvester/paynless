import assert from "node:assert/strict";
import { PATH_EVALUATION_CONTEXTS } from "../pathClassTypes/pathClassTypes.interface.ts";
import {
  isClassifyRepoPathReturn,
  isIsDedicatedClassADirReturn,
  isIsPaynlessConfigClassCExceptionReturn,
} from "./classifyRepoPath.guard.ts";
import { MALFORMED_REPO_PATH_SEEDS } from "./classifyRepoPath.mock.ts";
import {
  classifyRepoPath,
  isDedicatedClassADir,
  isPaynlessConfigClassCException,
} from "./classifyRepoPath.ts";

/**
 * Fuzz target configuration for untrusted repository path inputs.
 */
export interface ClassifyRepoPathFuzzConfig {
  readonly maxInputLength: number;
  readonly maxRuns: number;
  readonly maxDurationMs: number;
}

/**
 * Default bounded fuzz configuration for `classifyRepoPath`.
 */
export const CLASSIFY_REPO_PATH_FUZZ_CONFIG: ClassifyRepoPathFuzzConfig = {
  maxInputLength: 4096,
  maxRuns: 10000,
  maxDurationMs: 10000,
};

/**
 * Fuzz harness entry point exercising `classifyRepoPath`, `isDedicatedClassADir`,
 * and `isPaynlessConfigClassCException` over arbitrary untrusted byte buffers without throwing.
 */
export function fuzzClassifyRepoPath(data: Uint8Array): void {
  const bounded = data.subarray(
    0,
    CLASSIFY_REPO_PATH_FUZZ_CONFIG.maxInputLength,
  );
  const rawPath = new TextDecoder().decode(bounded);
  const payload: unknown = { rawPath };

  for (const evaluationContext of PATH_EVALUATION_CONTEXTS) {
    const result = classifyRepoPath({}, { evaluationContext }, payload);
    assert.equal(isClassifyRepoPathReturn(result), true);
  }

  const dedicatedResult = isDedicatedClassADir({}, {}, payload);
  assert.equal(isIsDedicatedClassADirReturn(dedicatedResult), true);

  const exceptionResult = isPaynlessConfigClassCException({}, {}, payload);
  assert.equal(isIsPaynlessConfigClassCExceptionReturn(exceptionResult), true);
}

/**
 * Replays every deterministic malformed seed from `MALFORMED_REPO_PATH_SEEDS`
 * through all three untrusted-input entry points, verifying typed refusal without throws.
 */
export function runClassifyRepoPathFuzzSeeds(): void {
  for (const seed of MALFORMED_REPO_PATH_SEEDS) {
    for (const evaluationContext of PATH_EVALUATION_CONTEXTS) {
      const result = classifyRepoPath({}, { evaluationContext }, seed);
      assert.equal(isClassifyRepoPathReturn(result), true);
      assert.equal("disposition" in result, true);
    }

    const dedicatedResult = isDedicatedClassADir({}, {}, seed);
    assert.equal(isIsDedicatedClassADirReturn(dedicatedResult), true);
    assert.equal("disposition" in dedicatedResult, true);

    const exceptionResult = isPaynlessConfigClassCException({}, {}, seed);
    assert.equal(
      isIsPaynlessConfigClassCExceptionReturn(exceptionResult),
      true,
    );
    assert.equal("disposition" in exceptionResult, true);
  }
}
