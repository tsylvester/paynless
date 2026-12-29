import { buildNodeFsSettings } from "../nodeFsSettings/nodeFsSettings.mock.ts";
import {
  confineTargetPath,
  isConfineTargetPathResult,
  isConfinedTargetPath,
} from "./confineTargetPath.ts";
import {
  buildConfineTargetPathDeps,
  generateMalformedConfineTargetPathRequests,
} from "./confineTargetPath.mock.ts";

/**
 * Bounded fuzz configuration for `confineTargetPath` (`confineTargetPath.fuzz.ts`).
 */
export interface ConfineTargetPathFuzzConfig {
  readonly maxInputBytes: number;
  readonly maxIterations: number;
  readonly maxDurationMs: number;
}

/** Shipped bounded fuzz configuration. */
export const CONFINE_TARGET_PATH_FUZZ_CONFIG: ConfineTargetPathFuzzConfig =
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
    return { rawPath: `docs/${fragment}/../escape`, allowTargetRoot: false };
  }
  if (mode === 1) {
    return { rawPath: `/${fragment}/absolute` };
  }
  if (mode === 2) {
    return { rawPath: `C:\\${fragment}\\file.md`, allowTargetRoot: true };
  }
  if (mode === 3) {
    return { rawPath: `./docs/${fragment}.md`, extraKey: fragment };
  }
  if (mode === 4) {
    return { rawPath: `./docs/${fragment}/file.md`, allowTargetRoot: false };
  }
  return fragment;
}

/**
 * Runs a bounded fuzz pass over `confineTargetPath`, seeded from
 * `generateMalformedConfineTargetPathRequests` and deterministic mutations.
 * Throws only if a confinement invariant is violated.
 */
export async function runConfineTargetPathFuzzTarget(
  config: ConfineTargetPathFuzzConfig = CONFINE_TARGET_PATH_FUZZ_CONFIG,
  initialSeed = 1,
): Promise<number> {
  const startedAt = Date.now();
  const seeds = generateMalformedConfineTargetPathRequests(initialSeed);
  const deps = buildConfineTargetPathDeps();
  const settings = buildNodeFsSettings({ targetRoot: "/workspace/target" });
  let executed = 0;

  const verify = async (candidate: unknown): Promise<void> => {
    const result = await confineTargetPath(deps, settings, candidate);
    if (!isConfineTargetPathResult(result)) {
      throw new Error(
        "confineTargetPath returned a non-conforming result shape.",
      );
    }
    if (result.ok) {
      if (!isConfinedTargetPath(result.value)) {
        throw new Error(
          "confineTargetPath returned an invalid ConfinedTargetPath record.",
        );
      }
      if (
        result.value.normalizedPath.includes("..") ||
        result.value.normalizedPath.includes("\\") ||
        result.value.normalizedPath.startsWith("/")
      ) {
        throw new Error(
          "confineTargetPath returned a non-canonical normalizedPath.",
        );
      }
      if (
        result.value.hostPath !== settings.targetRoot &&
        !result.value.hostPath.startsWith(`${settings.targetRoot}/`)
      ) {
        throw new Error(
          "confineTargetPath returned a hostPath outside targetRoot.",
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
    await verify(seedInput);
  }

  let state = initialSeed >>> 0;
  while (
    executed < config.maxIterations &&
    Date.now() - startedAt < config.maxDurationMs
  ) {
    state = nextPrng(state);
    await verify(buildMutatedCandidate(state, config.maxInputBytes));
  }

  return executed;
}
