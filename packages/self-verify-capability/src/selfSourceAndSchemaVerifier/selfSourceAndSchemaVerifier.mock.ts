import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import { buildSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import type {
  VerifySelfSourceAndSchemaDeps,
  VerifySelfSourceAndSchemaFn,
  VerifySelfSourceAndSchemaParams,
  VerifySelfSourceAndSchemaPayload,
  VerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.interface.ts";

/** Override type for {@link buildVerifySelfSourceAndSchemaDeps}. */
export type VerifySelfSourceAndSchemaDepsOverrides =
  Partial<VerifySelfSourceAndSchemaDeps>;

/** Builds a valid {@link VerifySelfSourceAndSchemaDeps} fixture. */
export function buildVerifySelfSourceAndSchemaDeps(
  overrides?: VerifySelfSourceAndSchemaDepsOverrides,
): VerifySelfSourceAndSchemaDeps {
  const base: VerifySelfSourceAndSchemaDeps = {
    standardsCorpusPort: buildStandardsCorpusPort(),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    filesystemPort: buildFilesystemPort(),
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateVerifySelfSourceAndSchemaDeps}. */
export type VerifySelfSourceAndSchemaDepsCorruptions = {
  [K in keyof VerifySelfSourceAndSchemaDeps]?: unknown;
};

/** Builds a corrupted {@link VerifySelfSourceAndSchemaDeps} value typed `unknown`. */
export function invalidateVerifySelfSourceAndSchemaDeps(
  corruptions: VerifySelfSourceAndSchemaDepsCorruptions,
): unknown {
  return { ...buildVerifySelfSourceAndSchemaDeps(), ...corruptions };
}

/** Builds a valid fieldless {@link VerifySelfSourceAndSchemaParams} fixture. */
export function buildVerifySelfSourceAndSchemaParams(): VerifySelfSourceAndSchemaParams {
  return {};
}

/** Override type for {@link buildVerifySelfSourceAndSchemaPayload}. */
export type VerifySelfSourceAndSchemaPayloadOverrides =
  Partial<VerifySelfSourceAndSchemaPayload>;

/** Builds a valid {@link VerifySelfSourceAndSchemaPayload} fixture. */
export function buildVerifySelfSourceAndSchemaPayload(
  overrides?: VerifySelfSourceAndSchemaPayloadOverrides,
): VerifySelfSourceAndSchemaPayload {
  const base: VerifySelfSourceAndSchemaPayload = {};
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateVerifySelfSourceAndSchemaPayload}. */
export type VerifySelfSourceAndSchemaPayloadCorruptions = {
  [K in keyof VerifySelfSourceAndSchemaPayload]?: unknown;
};

/** Builds a corrupted {@link VerifySelfSourceAndSchemaPayload} value typed `unknown`. */
export function invalidateVerifySelfSourceAndSchemaPayload(
  corruptions: VerifySelfSourceAndSchemaPayloadCorruptions,
): unknown {
  return { ...buildVerifySelfSourceAndSchemaPayload(), ...corruptions };
}

/** Builds a valid {@link VerifySelfSourceAndSchemaReturn} fixture. */
export function buildVerifySelfSourceAndSchemaReturn(
  override?: VerifySelfSourceAndSchemaReturn,
): VerifySelfSourceAndSchemaReturn {
  return override !== undefined ? override : buildSelfVerifyOutcome();
}

/** Stub implementation of {@link VerifySelfSourceAndSchemaFn}. */
export const mockVerifySelfSourceAndSchema: VerifySelfSourceAndSchemaFn =
  async () => buildVerifySelfSourceAndSchemaReturn();
