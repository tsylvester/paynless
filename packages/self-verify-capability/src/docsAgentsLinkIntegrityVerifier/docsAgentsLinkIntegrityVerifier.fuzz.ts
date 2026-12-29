import assert from "node:assert/strict";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import {
  isVerifyDocsAgentsLinkIntegrityDeps,
  isVerifyDocsAgentsLinkIntegrityFn,
  isVerifyDocsAgentsLinkIntegrityParams,
  isVerifyDocsAgentsLinkIntegrityPayload,
  isVerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.guard.ts";
import {
  MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS,
  buildVerifyDocsAgentsLinkIntegrityParams,
  buildVerifyDocsAgentsLinkIntegrityPayload,
} from "./docsAgentsLinkIntegrityVerifier.mock.ts";
import { verifyDocsAgentsLinkIntegrity } from "./docsAgentsLinkIntegrityVerifier.ts";

/**
 * Fuzz target configuration for untrusted `docs/agents/**` markdown inputs.
 */
export interface DocsAgentsLinkIntegrityVerifierFuzzConfig {
  readonly maxInputLength: number;
  readonly maxRuns: number;
  readonly maxDurationMs: number;
}

/**
 * Default bounded fuzz configuration for `verifyDocsAgentsLinkIntegrity`.
 */
export const DOCS_AGENTS_LINK_INTEGRITY_VERIFIER_FUZZ_CONFIG: DocsAgentsLinkIntegrityVerifierFuzzConfig =
  {
    maxInputLength: 8192,
    maxRuns: 10000,
    maxDurationMs: 10000,
  };

/**
 * Coverage-guided fuzz harness entry point exercising
 * `verifyDocsAgentsLinkIntegrity` and its validating guards over arbitrary
 * untrusted byte buffers without throwing.
 */
export async function fuzzDocsAgentsLinkIntegrity(
  data: Uint8Array,
): Promise<void> {
  const bounded = data.subarray(
    0,
    DOCS_AGENTS_LINK_INTEGRITY_VERIFIER_FUZZ_CONFIG.maxInputLength,
  );
  const rawMarkdown = new TextDecoder().decode(bounded);

  const untrustedInput: unknown = rawMarkdown;
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityDeps(untrustedInput),
    false,
  );
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityParams(untrustedInput),
    false,
  );
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityPayload(untrustedInput),
    false,
  );
  assert.strictEqual(
    isVerifyDocsAgentsLinkIntegrityReturn(untrustedInput),
    false,
  );
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityFn(untrustedInput), false);

  const substituteOutcome = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/fuzz-paynless",
    maxFileBytes: 65_536,
    entries: [
      {
        kind: "text-file",
        relativePath: "docs/agents/fuzz.md",
        content: rawMarkdown,
      },
    ],
  });
  assert.strictEqual(substituteOutcome.ok, true);
  if (!substituteOutcome.ok) {
    return;
  }

  const result = await verifyDocsAgentsLinkIntegrity(
    {
      standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
      filesystemPort: substituteOutcome.port,
    },
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );
  assert.strictEqual(isVerifyDocsAgentsLinkIntegrityReturn(result), true);
}

/**
 * Replays every deterministic malformed markdown seed from
 * `MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS` through `fuzzDocsAgentsLinkIntegrity`.
 */
export async function runDocsAgentsLinkIntegrityFuzzSeeds(): Promise<void> {
  const encoder = new TextEncoder();
  for (const seed of MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS) {
    await fuzzDocsAgentsLinkIntegrity(encoder.encode(seed));
  }
}
