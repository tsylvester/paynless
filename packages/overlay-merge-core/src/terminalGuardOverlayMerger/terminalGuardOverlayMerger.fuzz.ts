import assert from "node:assert/strict";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { generateMalformedGuardConfigJsonSamples } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { isOverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  isLoadScopeGuardPolicyReturn,
  isMergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.guard.ts";
import {
  PAYNLESS_CONFIG_PATH,
  SCOPE_GUARD_POLICY_PATH,
  TERMINAL_ALLOWLIST_BASE_PATH,
  TERMINAL_ALLOWLIST_LOCAL_PATH,
} from "./terminalGuardOverlayMerger.interface.ts";
import {
  buildLoadScopeGuardPolicyDeps,
  buildLoadScopeGuardPolicyParams,
  buildLoadScopeGuardPolicyPayload,
  buildMergeTerminalGuardAllowlistDeps,
  buildMergeTerminalGuardAllowlistParams,
  buildMergeTerminalGuardAllowlistPayload,
} from "./terminalGuardOverlayMerger.mock.ts";
import {
  loadScopeGuardPolicy,
  mergeTerminalGuardAllowlist,
} from "./terminalGuardOverlayMerger.ts";

/**
 * Canonical ordered tuple of orchestrator fuzz cadences for
 * {@link TerminalGuardOverlayMergerFuzzConfig}.
 */
export const TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_CADENCES = [
  "per-pr-and-nightly",
] as const;

/**
 * Closed set of orchestrator fuzz cadences for
 * {@link TerminalGuardOverlayMergerFuzzConfig}.
 */
export type TerminalGuardOverlayMergerFuzzCadence =
  (typeof TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_CADENCES)[number];

/**
 * Bounded configuration for the `terminalGuardOverlayMerger` fuzz target
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`, `REQ-M2-OMC-04`).
 */
export interface TerminalGuardOverlayMergerFuzzConfig {
  /** Maximum untrusted input length in UTF-8 bytes evaluated per iteration. */
  readonly maxInputBytes: number;
  /** Maximum fuzzing iterations per orchestrated run. */
  readonly maxRuns: number;
  /** Maximum wall-clock duration in milliseconds per orchestrated run. */
  readonly maxDurationMs: number;
  /** Orchestrator cadence label for scheduling this fuzz target. */
  readonly cadence: TerminalGuardOverlayMergerFuzzCadence;
}

/**
 * Default bounded configuration for the `terminalGuardOverlayMerger` fuzz target.
 */
export const TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_CONFIG: TerminalGuardOverlayMergerFuzzConfig =
  {
    maxInputBytes: 65_536,
    maxRuns: 10_000,
    maxDurationMs: 15_000,
    cadence: "per-pr-and-nightly",
  };

/**
 * Initial fuzz corpus seeded from upstream malformed guard config JSON samples.
 */
export const TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_SEEDS: readonly string[] =
  generateMalformedGuardConfigJsonSamples();

const VALID_BASE_ALLOWLIST = JSON.stringify({
  schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
  commands: ["git status"],
  toolchains: {},
});

/**
 * Coverage-guided fuzz target for {@link mergeTerminalGuardAllowlist} and
 * {@link loadScopeGuardPolicy} over untrusted JSON file contents fed through
 * the in-memory `FilesystemPort` substitute.
 */
export async function fuzzTerminalGuardOverlayMerger(
  rawInput: Uint8Array | string,
): Promise<void> {
  const rawJson =
    typeof rawInput === "string"
      ? rawInput.slice(
          0,
          TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_CONFIG.maxInputBytes,
        )
      : new TextDecoder("utf-8", { fatal: false }).decode(
          rawInput.subarray(
            0,
            TERMINAL_GUARD_OVERLAY_MERGER_FUZZ_CONFIG.maxInputBytes,
          ),
        );

  const scenarios: ReadonlyArray<
    ReadonlyArray<{ readonly path: string; readonly content: string }>
  > = [
    [{ path: TERMINAL_ALLOWLIST_BASE_PATH, content: rawJson }],
    [
      { path: TERMINAL_ALLOWLIST_BASE_PATH, content: VALID_BASE_ALLOWLIST },
      { path: PAYNLESS_CONFIG_PATH, content: rawJson },
    ],
    [
      { path: TERMINAL_ALLOWLIST_BASE_PATH, content: VALID_BASE_ALLOWLIST },
      { path: TERMINAL_ALLOWLIST_LOCAL_PATH, content: rawJson },
    ],
  ];

  for (const files of scenarios) {
    const sub = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/workspace/fuzz-repo",
      maxFileBytes: 1_048_576,
      evaluationContext: "consumer-repo",
      entries: files.map((f) => ({
        kind: "text-file" as const,
        relativePath: f.path,
        content: f.content,
        readonly: false,
      })),
      outerEdgeRefusals: [],
    });
    assert(sub.ok);
    const outcome = await mergeTerminalGuardAllowlist(
      buildMergeTerminalGuardAllowlistDeps({
        filesystemPort: sub.port,
        harnessSchemaGuardPort,
      }),
      buildMergeTerminalGuardAllowlistParams(),
      buildMergeTerminalGuardAllowlistPayload(),
    );
    assert(isMergeTerminalGuardAllowlistReturn(outcome));
    if (isOverlayMergeError(outcome)) {
      assert.strictEqual(Object.hasOwn(outcome, "exitCode"), false);
    } else {
      assert.strictEqual(
        outcome.schema_version,
        SUPPORTED_HARNESS_SCHEMA_VERSION,
      );
    }
  }

  const scopeSub = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/fuzz-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: [
      {
        kind: "text-file",
        relativePath: SCOPE_GUARD_POLICY_PATH,
        content: rawJson,
        readonly: false,
      },
    ],
    outerEdgeRefusals: [],
  });
  assert(scopeSub.ok);
  const scopeOutcome = await loadScopeGuardPolicy(
    buildLoadScopeGuardPolicyDeps({
      filesystemPort: scopeSub.port,
      harnessSchemaGuardPort,
    }),
    buildLoadScopeGuardPolicyParams(),
    buildLoadScopeGuardPolicyPayload(),
  );
  assert(isLoadScopeGuardPolicyReturn(scopeOutcome));
  if (isOverlayMergeError(scopeOutcome)) {
    assert.strictEqual(Object.hasOwn(scopeOutcome, "exitCode"), false);
  } else {
    assert.strictEqual(
      scopeOutcome.schema_version,
      SUPPORTED_HARNESS_SCHEMA_VERSION,
    );
  }
}
