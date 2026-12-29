import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import { buildSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import type {
  VerifyDocsAgentsLinkIntegrityDeps,
  VerifyDocsAgentsLinkIntegrityFn,
  VerifyDocsAgentsLinkIntegrityParams,
  VerifyDocsAgentsLinkIntegrityPayload,
  VerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.interface.ts";

/** Override type for {@link buildVerifyDocsAgentsLinkIntegrityDeps}. */
export type VerifyDocsAgentsLinkIntegrityDepsOverrides =
  Partial<VerifyDocsAgentsLinkIntegrityDeps>;

/** Builds a valid {@link VerifyDocsAgentsLinkIntegrityDeps} fixture. */
export function buildVerifyDocsAgentsLinkIntegrityDeps(
  overrides?: VerifyDocsAgentsLinkIntegrityDepsOverrides,
): VerifyDocsAgentsLinkIntegrityDeps {
  const base: VerifyDocsAgentsLinkIntegrityDeps = {
    standardsCorpusPort: buildStandardsCorpusPort(),
    filesystemPort: buildFilesystemPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateVerifyDocsAgentsLinkIntegrityDeps}. */
export type VerifyDocsAgentsLinkIntegrityDepsCorruptions = {
  [K in keyof VerifyDocsAgentsLinkIntegrityDeps]?: unknown;
};

/** Builds a corrupted {@link VerifyDocsAgentsLinkIntegrityDeps} value typed `unknown`. */
export function invalidateVerifyDocsAgentsLinkIntegrityDeps(
  corruptions: VerifyDocsAgentsLinkIntegrityDepsCorruptions,
): unknown {
  return { ...buildVerifyDocsAgentsLinkIntegrityDeps(), ...corruptions };
}

/** Builds a valid fieldless {@link VerifyDocsAgentsLinkIntegrityParams} fixture. */
export function buildVerifyDocsAgentsLinkIntegrityParams(): VerifyDocsAgentsLinkIntegrityParams {
  return {};
}

/** Builds a valid fieldless {@link VerifyDocsAgentsLinkIntegrityPayload} fixture. */
export function buildVerifyDocsAgentsLinkIntegrityPayload(): VerifyDocsAgentsLinkIntegrityPayload {
  return {};
}

/** Builds a valid {@link VerifyDocsAgentsLinkIntegrityReturn} fixture. */
export function buildVerifyDocsAgentsLinkIntegrityReturn(
  override?: VerifyDocsAgentsLinkIntegrityReturn,
): VerifyDocsAgentsLinkIntegrityReturn {
  return override !== undefined ? override : buildSelfVerifyOutcome();
}

/** Stub implementation of {@link VerifyDocsAgentsLinkIntegrityFn}. */
export const mockVerifyDocsAgentsLinkIntegrity: VerifyDocsAgentsLinkIntegrityFn =
  async () => buildVerifyDocsAgentsLinkIntegrityReturn();

/**
 * Deterministic adversarial and malformed markdown seeds for fuzz replay
 * against `verifyDocsAgentsLinkIntegrity`.
 */
export const MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS: readonly string[] = [
  "",
  "[unclosed](missing.md",
  "[escape](../../../../etc/passwd)",
  "[abs](/etc/passwd)",
  "[win](C:\\Windows\\System32\\cmd.exe)",
  "[nul](bad\0file.md)",
  "```md\n[fenced](does-not-exist.md)\n```\n[real](./missing.md#frag?q=1)",
  "~~~text\n[tilde-fenced](missing.md)\n~~~\n``inline [code](missing.md)``",
  "[ext](https://example.com) [mail](mailto:a@b.c) [file](file:///a) [frag](#only)",
  "[ref]: ../../../../escape.md\n[empty]()\n[angle](<../missing path.md> 'title')",
  "[[[[[[[[[[[[[[[[[[[[[[[(((((((((((((((((((((((",
];
