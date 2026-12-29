import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import { buildSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import type {
  CreateSelfVerifyCapabilityPortFn,
  SelfVerifyCapabilityPort,
  SelfVerifyCapabilityPortDeps,
  VerifySelfFn,
  VerifySelfParams,
  VerifySelfPayload,
  VerifySelfReturn,
} from "./selfVerifyCapabilityPort.interface.ts";

/** Override type for {@link buildSelfVerifyCapabilityPortDeps}. */
export type SelfVerifyCapabilityPortDepsOverrides =
  Partial<SelfVerifyCapabilityPortDeps>;

/** Builds a valid `SelfVerifyCapabilityPortDeps` fixture. */
export function buildSelfVerifyCapabilityPortDeps(
  overrides?: SelfVerifyCapabilityPortDepsOverrides,
): SelfVerifyCapabilityPortDeps {
  const base: SelfVerifyCapabilityPortDeps = {
    standardsCorpusPort: buildStandardsCorpusPort(),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    filesystemPort: buildFilesystemPort(),
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyCapabilityPortDeps}. */
export type SelfVerifyCapabilityPortDepsCorruptions = {
  [K in keyof SelfVerifyCapabilityPortDeps]?: unknown;
};

/** Builds a corrupted `SelfVerifyCapabilityPortDeps` value typed `unknown`. */
export function invalidateSelfVerifyCapabilityPortDeps(
  corruptions: SelfVerifyCapabilityPortDepsCorruptions,
): unknown {
  return { ...buildSelfVerifyCapabilityPortDeps(), ...corruptions };
}

/** Builds a valid fieldless `VerifySelfParams` fixture. */
export function buildVerifySelfParams(): VerifySelfParams {
  return {};
}

/** Override type for {@link buildVerifySelfPayload}. */
export type VerifySelfPayloadOverrides = Partial<VerifySelfPayload>;

/** Builds a valid `VerifySelfPayload` fixture. */
export function buildVerifySelfPayload(
  overrides?: VerifySelfPayloadOverrides,
): VerifySelfPayload {
  const base: VerifySelfPayload = {};
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateVerifySelfPayload}. */
export type VerifySelfPayloadCorruptions = {
  [K in keyof VerifySelfPayload]?: unknown;
};

/** Builds a corrupted `VerifySelfPayload` value typed `unknown`. */
export function invalidateVerifySelfPayload(
  corruptions: VerifySelfPayloadCorruptions,
): unknown {
  return { ...buildVerifySelfPayload(), ...corruptions };
}

/** Builds a valid `VerifySelfReturn` fixture. */
export function buildVerifySelfReturn(
  override?: VerifySelfReturn,
): VerifySelfReturn {
  return override !== undefined ? override : buildSelfVerifyOutcome();
}

/** Deterministic mock for `VerifySelfFn`. */
export const mockVerifySelf: VerifySelfFn = async () => buildVerifySelfReturn();

/** Override type for {@link buildSelfVerifyCapabilityPort}. */
export type SelfVerifyCapabilityPortOverrides =
  Partial<SelfVerifyCapabilityPort>;

/** Builds a valid `SelfVerifyCapabilityPort` substitute. */
export function buildSelfVerifyCapabilityPort(
  overrides?: SelfVerifyCapabilityPortOverrides,
): SelfVerifyCapabilityPort {
  const base: SelfVerifyCapabilityPort = {
    verifySelf: mockVerifySelf,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyCapabilityPort}. */
export type SelfVerifyCapabilityPortCorruptions = {
  [K in keyof SelfVerifyCapabilityPort]?: unknown;
};

/** Builds a corrupted `SelfVerifyCapabilityPort` value typed `unknown`. */
export function invalidateSelfVerifyCapabilityPort(
  corruptions: SelfVerifyCapabilityPortCorruptions,
): unknown {
  return { ...buildSelfVerifyCapabilityPort(), ...corruptions };
}

/** Deterministic mock for `CreateSelfVerifyCapabilityPortFn`. */
export const mockCreateSelfVerifyCapabilityPort: CreateSelfVerifyCapabilityPortFn =
  (deps) => {
    void deps;
    return buildSelfVerifyCapabilityPort();
  };
