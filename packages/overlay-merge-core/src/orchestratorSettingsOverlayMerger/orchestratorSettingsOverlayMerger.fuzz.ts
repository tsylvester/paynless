import assert from "node:assert/strict";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { generateMalformedGuardConfigJsonSamples } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { isMergedOrchestratorSettings } from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  buildMergeOrchestratorSettingsOverlayDeps,
  buildMergeOrchestratorSettingsOverlayParams,
} from "./orchestratorSettingsOverlayMerger.mock.ts";
import {
  isMergeOrchestratorSettingsOverlayReturn,
  mergeOrchestratorSettingsOverlay,
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.ts";

/**
 * Canonical ordered tuple of orchestrator fuzz cadences for
 * {@link OrchestratorSettingsOverlayMergerFuzzConfig}.
 */
export const ORCHESTRATOR_SETTINGS_OVERLAY_MERGER_FUZZ_CADENCES = [
  "per-pr-and-nightly",
] as const;

/**
 * Closed set of orchestrator fuzz cadences for
 * {@link OrchestratorSettingsOverlayMergerFuzzConfig}.
 */
export type OrchestratorSettingsOverlayMergerFuzzCadence =
  (typeof ORCHESTRATOR_SETTINGS_OVERLAY_MERGER_FUZZ_CADENCES)[number];

/**
 * Configuration bounds and cadence for the
 * {@link mergeOrchestratorSettingsOverlay} fuzz target (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-03`, `REQ-M2-OMC-04`).
 */
export interface OrchestratorSettingsOverlayMergerFuzzConfig {
  /** Maximum untrusted input length in UTF-8 bytes evaluated per iteration. */
  readonly maxInputBytes: number;
  /** Maximum fuzzing iterations per orchestrated run. */
  readonly maxRuns: number;
  /** Maximum wall-clock duration in milliseconds per orchestrated run. */
  readonly maxDurationMs: number;
  /** Orchestrator cadence label for scheduling this fuzz target. */
  readonly cadence: OrchestratorSettingsOverlayMergerFuzzCadence;
}

/**
 * Default bounded configuration for the
 * {@link mergeOrchestratorSettingsOverlay} fuzz target.
 */
export const ORCHESTRATOR_SETTINGS_OVERLAY_MERGER_FUZZ_CONFIG: OrchestratorSettingsOverlayMergerFuzzConfig =
  {
    maxInputBytes: 65_536,
    maxRuns: 10_000,
    maxDurationMs: 15_000,
    cadence: "per-pr-and-nightly",
  };

/**
 * Initial fuzz corpus seeded from
 * {@link generateMalformedGuardConfigJsonSamples} plus valid baseline samples.
 */
export const ORCHESTRATOR_SETTINGS_OVERLAY_MERGER_FUZZ_SEEDS: readonly string[] =
  [
    ...generateMalformedGuardConfigJsonSamples(),
    JSON.stringify({
      schema_version: 1,
      loopBound: 20,
      worktreeRoot: ".agent/worktrees",
    }),
    JSON.stringify({
      schema_version: 1,
      nested: { keep: true, list: [1, 2] },
    }),
  ];

const VALID_BASE_JSON = JSON.stringify({
  schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
  loopBound: 20,
  worktreeRoot: ".agent/worktrees",
  nested: { keep: "base", override: 1 },
});

/**
 * Coverage-guided async fuzz target for
 * {@link mergeOrchestratorSettingsOverlay}. Evaluates bounded untrusted raw
 * text both as `.agent/orchestrate/settings.json` (base) and as
 * `.agent/orchestrate/settings.local.json` (local overlay over a valid base)
 * against the in-memory `FilesystemPort` substitute and asserts fail-closed
 * return invariants.
 */
export async function fuzzMergeOrchestratorSettingsOverlay(
  rawInput: Uint8Array | string,
): Promise<void> {
  const maxBytes =
    ORCHESTRATOR_SETTINGS_OVERLAY_MERGER_FUZZ_CONFIG.maxInputBytes;
  const rawText =
    typeof rawInput === "string"
      ? rawInput.slice(0, maxBytes)
      : new TextDecoder("utf-8", { fatal: false }).decode(
          rawInput.subarray(0, maxBytes),
        );

  const scenarios: readonly (readonly [string, string | null])[] = [
    [rawText, null],
    [VALID_BASE_JSON, rawText],
  ];

  for (const [baseContent, localContent] of scenarios) {
    const entries =
      localContent === null
        ? [
            {
              kind: "text-file" as const,
              relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
              content: baseContent,
              readonly: false,
            },
          ]
        : [
            {
              kind: "text-file" as const,
              relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
              content: baseContent,
              readonly: false,
            },
            {
              kind: "text-file" as const,
              relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
              content: localContent,
              readonly: false,
            },
          ];

    const created = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/workspace/fuzz-repo",
      maxFileBytes: 1_048_576,
      evaluationContext: "consumer-repo",
      entries,
      outerEdgeRefusals: [],
    });
    assert.strictEqual(created.ok, true);

    const result = await mergeOrchestratorSettingsOverlay(
      buildMergeOrchestratorSettingsOverlayDeps({
        filesystemPort: created.port,
        harnessSchemaGuardPort,
      }),
      buildMergeOrchestratorSettingsOverlayParams(),
    );

    assert.strictEqual(isMergeOrchestratorSettingsOverlayReturn(result), true);
    if (isMergedOrchestratorSettings(result)) {
      assert.strictEqual(
        result.schema_version,
        SUPPORTED_HARNESS_SCHEMA_VERSION,
      );
      assert.strictEqual(result.localOverlayApplied, localContent !== null);
      assert.strictEqual(Object.isFrozen(result), true);
    } else {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(/exit\s*3/i.test(result.message), false);
      assert(result.message.length > 0);
    }
  }
}
