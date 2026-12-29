import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildConsumerVerifyConformantOutcome } from "../consumerVerifyTypes/consumerVerifyTypes.mock.ts";
import type {
  ConsumerVerifyCapabilityPort,
  ConsumerVerifyCapabilityPortDeps,
  CreateConsumerVerifyCapabilityPortFn,
  VerifyConsumerFn,
  VerifyConsumerParams,
  VerifyConsumerPayload,
  VerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.interface.ts";

/** Override type for {@link buildConsumerVerifyCapabilityPortDeps}. */
export type ConsumerVerifyCapabilityPortDepsOverrides =
  Partial<ConsumerVerifyCapabilityPortDeps>;

/** Builds a valid {@link ConsumerVerifyCapabilityPortDeps} fixture. */
export function buildConsumerVerifyCapabilityPortDeps(
  overrides?: ConsumerVerifyCapabilityPortDepsOverrides,
): ConsumerVerifyCapabilityPortDeps {
  const base: ConsumerVerifyCapabilityPortDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    filesystemPort: buildFilesystemPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyCapabilityPortDeps}. */
export type ConsumerVerifyCapabilityPortDepsCorruptions = {
  [K in keyof ConsumerVerifyCapabilityPortDeps]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyCapabilityPortDeps} typed `unknown`. */
export function invalidateConsumerVerifyCapabilityPortDeps(
  corruptions: ConsumerVerifyCapabilityPortDepsCorruptions,
): unknown {
  return { ...buildConsumerVerifyCapabilityPortDeps(), ...corruptions };
}

/** Builds a valid {@link VerifyConsumerParams} fixture. */
export function buildVerifyConsumerParams(): VerifyConsumerParams {
  return {};
}

/** Builds a valid {@link VerifyConsumerPayload} fixture. */
export function buildVerifyConsumerPayload(): VerifyConsumerPayload {
  return {};
}

/** Builds a valid {@link VerifyConsumerReturn} fixture. */
export function buildVerifyConsumerReturn(
  override?: VerifyConsumerReturn,
): VerifyConsumerReturn {
  return override !== undefined
    ? override
    : buildConsumerVerifyConformantOutcome();
}

/** Mock implementation of {@link VerifyConsumerFn}. */
export const mockVerifyConsumer: VerifyConsumerFn = async () =>
  buildConsumerVerifyConformantOutcome();

/** Override type for {@link buildConsumerVerifyCapabilityPort}. */
export type ConsumerVerifyCapabilityPortOverrides =
  Partial<ConsumerVerifyCapabilityPort>;

/** Builds a valid {@link ConsumerVerifyCapabilityPort} fixture. */
export function buildConsumerVerifyCapabilityPort(
  overrides?: ConsumerVerifyCapabilityPortOverrides,
): ConsumerVerifyCapabilityPort {
  const base: ConsumerVerifyCapabilityPort = {
    verifyConsumer: mockVerifyConsumer,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyCapabilityPort}. */
export type ConsumerVerifyCapabilityPortCorruptions = {
  [K in keyof ConsumerVerifyCapabilityPort]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyCapabilityPort} typed `unknown`. */
export function invalidateConsumerVerifyCapabilityPort(
  corruptions: ConsumerVerifyCapabilityPortCorruptions,
): unknown {
  return { ...buildConsumerVerifyCapabilityPort(), ...corruptions };
}

/** Mock implementation of {@link CreateConsumerVerifyCapabilityPortFn}. */
export const mockCreateConsumerVerifyCapabilityPort: CreateConsumerVerifyCapabilityPortFn =
  () => buildConsumerVerifyCapabilityPort();
