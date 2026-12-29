import assert from "node:assert/strict";
import {
  isSpliceGitignoreBlockReturn,
  isValidateGitignoreBlockReturn,
} from "./gitignoreBlockSplice.guard.ts";
import {
  buildSpliceGitignoreBlockDeps,
  buildSpliceGitignoreBlockParams,
  buildValidateGitignoreBlockDeps,
  buildValidateGitignoreBlockParams,
  generateMalformedSplicePayloads,
  generateMalformedValidatePayloads,
} from "./gitignoreBlockSplice.mock.ts";
import {
  spliceGitignoreBlock,
  validateGitignoreBlock,
} from "./gitignoreBlockSplice.ts";

/**
 * Bounded fuzz target configuration for {@link gitignoreBlockSplice}.
 */
export interface GitignoreBlockSpliceFuzzConfig {
  readonly maxInputLength: number;
  readonly maxRuns: number;
  readonly seed: number;
}

export const GITIGNORE_BLOCK_SPLICE_FUZZ_CONFIG: GitignoreBlockSpliceFuzzConfig =
  {
    maxInputLength: 4096,
    maxRuns: 1000,
    seed: 0x5f3759df,
  };

const FUZZ_TOKENS: readonly string[] = [
  "# >>> paynless managed",
  "# <<< paynless managed",
  "  # >>> paynless managed",
  "# <<< paynless managed ",
  "node_modules/",
  ".agent/worktrees/",
  "dist/",
  "\n",
  "\r\n",
  "\r",
  "",
];

function nextUint32(state: number): number {
  let x = state >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return x >>> 0;
}

function buildMutatedString(
  initialState: number,
  maxInputLength: number,
): { readonly value: string; readonly state: number } {
  let state = nextUint32(initialState);
  const count = state % 12;
  let result = "";
  for (let i = 0; i < count; i += 1) {
    state = nextUint32(state);
    const token = FUZZ_TOKENS[state % FUZZ_TOKENS.length] ?? "";
    if (result.length + token.length > maxInputLength) {
      break;
    }
    result += token;
  }
  return { value: result, state };
}

/**
 * Runs the bounded deterministic fuzz target over {@link spliceGitignoreBlock}
 * and {@link validateGitignoreBlock}, seeded from the folder's malformed-input
 * generators.
 */
export function runGitignoreBlockSpliceFuzz(
  config: GitignoreBlockSpliceFuzzConfig = GITIGNORE_BLOCK_SPLICE_FUZZ_CONFIG,
): void {
  const spliceDeps = buildSpliceGitignoreBlockDeps();
  const spliceParams = buildSpliceGitignoreBlockParams();
  const validateDeps = buildValidateGitignoreBlockDeps();
  const validateParams = buildValidateGitignoreBlockParams();

  for (const seedPayload of generateMalformedSplicePayloads()) {
    const res = spliceGitignoreBlock(spliceDeps, spliceParams, seedPayload);
    assert(isSpliceGitignoreBlockReturn(res));
    assert.strictEqual(res.ok, false);
  }

  for (const seedPayload of generateMalformedValidatePayloads()) {
    const res = validateGitignoreBlock(
      validateDeps,
      validateParams,
      seedPayload,
    );
    assert(isValidateGitignoreBlockReturn(res));
    assert.strictEqual(res.ok, false);
  }

  let state = config.seed >>> 0;
  for (let run = 0; run < config.maxRuns; run += 1) {
    const existingGen = buildMutatedString(state, config.maxInputLength);
    const managedGen = buildMutatedString(
      existingGen.state,
      config.maxInputLength,
    );
    state = managedGen.state;

    const spliceResult = spliceGitignoreBlock(spliceDeps, spliceParams, {
      existingContent: existingGen.value,
      managedBlock: managedGen.value,
    });
    assert(isSpliceGitignoreBlockReturn(spliceResult));

    if (spliceResult.ok) {
      assert(!spliceResult.value.content.includes("\r"));
      const roundTrip = validateGitignoreBlock(validateDeps, validateParams, {
        content: spliceResult.value.content,
      });
      assert(isValidateGitignoreBlockReturn(roundTrip));
      assert.strictEqual(roundTrip.ok, true);
      if (roundTrip.ok) {
        const expectedLf = managedGen.value
          .replace(/\r\n/g, "\n")
          .replace(/\r/g, "\n");
        assert.strictEqual(roundTrip.value.managedBlock, expectedLf);
      }
    }

    const validateResult = validateGitignoreBlock(
      validateDeps,
      validateParams,
      {
        content: existingGen.value,
      },
    );
    assert(isValidateGitignoreBlockReturn(validateResult));
  }
}
