import { buildConsumerInstallUpdateCapabilityPortMock } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port/test-support";
import { buildConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { mockCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildCreateNodeGitMetadataAdapterSuccess } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/test-support";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { buildGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { mockCreateSelfVerifyCapabilityPort } from "@paynless/self-verify-capability/self-verify-capability-port/test-support";
import { mockCreateSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/test-support";
import { createMockSpecHygieneEnginePort } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import {
  buildCliFlagDeclaration,
  buildWiredCliCapabilityDeclaration,
} from "../paynlessCliArgIntake/paynlessCliArgIntake.mock.ts";
import {
  CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION,
  CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION,
  CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION,
} from "../paynlessCliArgIntake/paynlessCliArgIntake.ts";
import type {
  CreatePaynlessCliBinaryPortFn,
  PaynlessCliBinaryPort,
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
  PaynlessCliCheckSpecsWiring,
  PaynlessCliConsumerInstallWiring,
  PaynlessCliConsumerUpdateWiring,
  PaynlessCliConsumerVerifyWiring,
  PaynlessCliInvocationOutcome,
  PaynlessCliRunFn,
  PaynlessCliRunParams,
  PaynlessCliRunPayload,
  PaynlessCliSelfVerifyWiring,
  RunPaynlessCliFn,
} from "./paynlessCliMainWiring.interface.ts";

/** Override type for {@link buildPaynlessCliSelfVerifyWiring}. */
export type PaynlessCliSelfVerifyWiringOverrides =
  Partial<PaynlessCliSelfVerifyWiring>;

/** Corruption type for {@link invalidatePaynlessCliSelfVerifyWiring}. */
export type PaynlessCliSelfVerifyWiringCorruptions = {
  [K in keyof PaynlessCliSelfVerifyWiring]?: unknown;
};

/** Builds a valid `PaynlessCliSelfVerifyWiring` fixture. */
export function buildPaynlessCliSelfVerifyWiring(
  overrides?: PaynlessCliSelfVerifyWiringOverrides,
): PaynlessCliSelfVerifyWiring {
  const base: PaynlessCliSelfVerifyWiring = {
    kind: "self-verify",
    declaration: buildWiredCliCapabilityDeclaration(),
    standardsCorpusPort: buildStandardsCorpusPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
    createSelfVerifyCapabilityPort: mockCreateSelfVerifyCapabilityPort,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliSelfVerifyWiring` value typed `unknown`. */
export function invalidatePaynlessCliSelfVerifyWiring(
  corruptions: PaynlessCliSelfVerifyWiringCorruptions,
): unknown {
  return { ...buildPaynlessCliSelfVerifyWiring(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliCheckSpecsWiring}. */
export type PaynlessCliCheckSpecsWiringOverrides =
  Partial<PaynlessCliCheckSpecsWiring>;

/** Corruption type for {@link invalidatePaynlessCliCheckSpecsWiring}. */
export type PaynlessCliCheckSpecsWiringCorruptions = {
  [K in keyof PaynlessCliCheckSpecsWiring]?: unknown;
};

/** Builds a valid `PaynlessCliCheckSpecsWiring` fixture. */
export function buildPaynlessCliCheckSpecsWiring(
  overrides?: PaynlessCliCheckSpecsWiringOverrides,
): PaynlessCliCheckSpecsWiring {
  const base: PaynlessCliCheckSpecsWiring = {
    kind: "check-specs",
    declaration: buildWiredCliCapabilityDeclaration({
      capabilityId: "check-specs",
      subcommand: "check-specs",
      flags: [
        buildCliFlagDeclaration({
          name: "--target",
          valueKind: "string",
          required: false,
        }),
      ],
      maxPositionalArgs: 0,
    }),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createSpecHygieneEnginePort: () => ({
      ok: true,
      port: createMockSpecHygieneEnginePort(),
    }),
    createNodeGitMetadataAdapter: () =>
      buildCreateNodeGitMetadataAdapterSuccess(),
    createSpecLinterCommandPort: mockCreateSpecLinterCommandPort,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliCheckSpecsWiring` value typed `unknown`. */
export function invalidatePaynlessCliCheckSpecsWiring(
  corruptions: PaynlessCliCheckSpecsWiringCorruptions,
): unknown {
  return { ...buildPaynlessCliCheckSpecsWiring(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliConsumerVerifyWiring}. */
export type PaynlessCliConsumerVerifyWiringOverrides =
  Partial<PaynlessCliConsumerVerifyWiring>;

/** Corruption type for {@link invalidatePaynlessCliConsumerVerifyWiring}. */
export type PaynlessCliConsumerVerifyWiringCorruptions = {
  [K in keyof PaynlessCliConsumerVerifyWiring]?: unknown;
};

/** Builds a valid `PaynlessCliConsumerVerifyWiring` fixture. */
export function buildPaynlessCliConsumerVerifyWiring(
  overrides?: PaynlessCliConsumerVerifyWiringOverrides,
): PaynlessCliConsumerVerifyWiring {
  const base: PaynlessCliConsumerVerifyWiring = {
    kind: "consumer-verify",
    declaration: CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION,
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createConsumerVerifyCapabilityPort: () =>
      buildConsumerVerifyCapabilityPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliConsumerVerifyWiring` value typed `unknown`. */
export function invalidatePaynlessCliConsumerVerifyWiring(
  corruptions: PaynlessCliConsumerVerifyWiringCorruptions,
): unknown {
  return { ...buildPaynlessCliConsumerVerifyWiring(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliConsumerInstallWiring}. */
export type PaynlessCliConsumerInstallWiringOverrides =
  Partial<PaynlessCliConsumerInstallWiring>;

/** Corruption type for {@link invalidatePaynlessCliConsumerInstallWiring}. */
export type PaynlessCliConsumerInstallWiringCorruptions = {
  [K in keyof PaynlessCliConsumerInstallWiring]?: unknown;
};

/** Builds a valid `PaynlessCliConsumerInstallWiring` fixture. */
export function buildPaynlessCliConsumerInstallWiring(
  overrides?: PaynlessCliConsumerInstallWiringOverrides,
): PaynlessCliConsumerInstallWiring {
  const base: PaynlessCliConsumerInstallWiring = {
    kind: "consumer-install",
    declaration: CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION,
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createConsumerVerifyCapabilityPort: () =>
      buildConsumerVerifyCapabilityPort(),
    createConsumerInstallUpdateCapabilityPort: () =>
      buildConsumerInstallUpdateCapabilityPortMock(),
    createNodeGitMetadataAdapter: () =>
      buildCreateNodeGitMetadataAdapterSuccess(),
    createNodeTarballArchiveAdapter,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliConsumerInstallWiring` value typed `unknown`. */
export function invalidatePaynlessCliConsumerInstallWiring(
  corruptions: PaynlessCliConsumerInstallWiringCorruptions,
): unknown {
  return { ...buildPaynlessCliConsumerInstallWiring(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliConsumerUpdateWiring}. */
export type PaynlessCliConsumerUpdateWiringOverrides =
  Partial<PaynlessCliConsumerUpdateWiring>;

/** Corruption type for {@link invalidatePaynlessCliConsumerUpdateWiring}. */
export type PaynlessCliConsumerUpdateWiringCorruptions = {
  [K in keyof PaynlessCliConsumerUpdateWiring]?: unknown;
};

/** Builds a valid `PaynlessCliConsumerUpdateWiring` fixture. */
export function buildPaynlessCliConsumerUpdateWiring(
  overrides?: PaynlessCliConsumerUpdateWiringOverrides,
): PaynlessCliConsumerUpdateWiring {
  const base: PaynlessCliConsumerUpdateWiring = {
    kind: "consumer-update",
    declaration: CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION,
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    createConsumerVerifyCapabilityPort: () =>
      buildConsumerVerifyCapabilityPort(),
    createConsumerInstallUpdateCapabilityPort: () =>
      buildConsumerInstallUpdateCapabilityPortMock(),
    createNodeGitMetadataAdapter: () =>
      buildCreateNodeGitMetadataAdapterSuccess(),
    createNodeTarballArchiveAdapter,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliConsumerUpdateWiring` value typed `unknown`. */
export function invalidatePaynlessCliConsumerUpdateWiring(
  corruptions: PaynlessCliConsumerUpdateWiringCorruptions,
): unknown {
  return { ...buildPaynlessCliConsumerUpdateWiring(), ...corruptions };
}

/** Builds a valid `PaynlessCliCapabilityWiring` fixture. */
export function buildPaynlessCliCapabilityWiring(
  override?: PaynlessCliCapabilityWiring,
): PaynlessCliCapabilityWiring {
  return override !== undefined ? override : buildPaynlessCliSelfVerifyWiring();
}

/** Override type for {@link buildPaynlessCliBinaryPortDeps}. */
export type PaynlessCliBinaryPortDepsOverrides =
  Partial<PaynlessCliBinaryPortDeps>;

/** Corruption type for {@link invalidatePaynlessCliBinaryPortDeps}. */
export type PaynlessCliBinaryPortDepsCorruptions = {
  [K in keyof PaynlessCliBinaryPortDeps]?: unknown;
};

/** Builds a valid `PaynlessCliBinaryPortDeps` fixture. */
export function buildPaynlessCliBinaryPortDeps(
  overrides?: PaynlessCliBinaryPortDepsOverrides,
): PaynlessCliBinaryPortDeps {
  const base: PaynlessCliBinaryPortDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    capabilityWirings: [buildPaynlessCliSelfVerifyWiring()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliBinaryPortDeps` value typed `unknown`. */
export function invalidatePaynlessCliBinaryPortDeps(
  corruptions: PaynlessCliBinaryPortDepsCorruptions,
): unknown {
  return { ...buildPaynlessCliBinaryPortDeps(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliRunParams}. */
export type PaynlessCliRunParamsOverrides = Partial<PaynlessCliRunParams>;

/** Corruption type for {@link invalidatePaynlessCliRunParams}. */
export type PaynlessCliRunParamsCorruptions = {
  [K in keyof PaynlessCliRunParams]?: unknown;
};

/** Builds a valid `PaynlessCliRunParams` fixture. */
export function buildPaynlessCliRunParams(
  overrides?: PaynlessCliRunParamsOverrides,
): PaynlessCliRunParams {
  const base: PaynlessCliRunParams = {
    defaultTargetRoot: "/workspace/paynless",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliRunParams` value typed `unknown`. */
export function invalidatePaynlessCliRunParams(
  corruptions: PaynlessCliRunParamsCorruptions,
): unknown {
  return { ...buildPaynlessCliRunParams(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliRunPayload}. */
export type PaynlessCliRunPayloadOverrides = Partial<PaynlessCliRunPayload>;

/** Corruption type for {@link invalidatePaynlessCliRunPayload}. */
export type PaynlessCliRunPayloadCorruptions = {
  [K in keyof PaynlessCliRunPayload]?: unknown;
};

/** Builds a valid `PaynlessCliRunPayload` fixture. */
export function buildPaynlessCliRunPayload(
  overrides?: PaynlessCliRunPayloadOverrides,
): PaynlessCliRunPayload {
  const base: PaynlessCliRunPayload = {
    argv: ["verify", "--self"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliRunPayload` value typed `unknown`. */
export function invalidatePaynlessCliRunPayload(
  corruptions: PaynlessCliRunPayloadCorruptions,
): unknown {
  return { ...buildPaynlessCliRunPayload(), ...corruptions };
}

/** Override type for {@link buildPaynlessCliInvocationOutcome}. */
export type PaynlessCliInvocationOutcomeOverrides =
  Partial<PaynlessCliInvocationOutcome>;

/** Corruption type for {@link invalidatePaynlessCliInvocationOutcome}. */
export type PaynlessCliInvocationOutcomeCorruptions = {
  [K in keyof PaynlessCliInvocationOutcome]?: unknown;
};

/** Builds a valid `PaynlessCliInvocationOutcome` fixture. */
export function buildPaynlessCliInvocationOutcome(
  overrides?: PaynlessCliInvocationOutcomeOverrides,
): PaynlessCliInvocationOutcome {
  const base: PaynlessCliInvocationOutcome = {
    exitCode: 0,
    disposition: "conformant",
    command: "verify",
    targetRoot: "/workspace/paynless",
    summary: "Paynless self-verification passed with zero findings.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliInvocationOutcome` value typed `unknown`. */
export function invalidatePaynlessCliInvocationOutcome(
  corruptions: PaynlessCliInvocationOutcomeCorruptions,
): unknown {
  return { ...buildPaynlessCliInvocationOutcome(), ...corruptions };
}

/** Deterministic mock for `PaynlessCliRunFn`. */
export const mockPaynlessCliRun: PaynlessCliRunFn = async () =>
  buildPaynlessCliInvocationOutcome();

/** Override type for {@link buildPaynlessCliBinaryPort}. */
export type PaynlessCliBinaryPortOverrides = Partial<PaynlessCliBinaryPort>;

/** Corruption type for {@link invalidatePaynlessCliBinaryPort}. */
export type PaynlessCliBinaryPortCorruptions = {
  [K in keyof PaynlessCliBinaryPort]?: unknown;
};

/** Builds a valid `PaynlessCliBinaryPort` fixture. */
export function buildPaynlessCliBinaryPort(
  overrides?: PaynlessCliBinaryPortOverrides,
): PaynlessCliBinaryPort {
  const base: PaynlessCliBinaryPort = {
    run: mockPaynlessCliRun,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `PaynlessCliBinaryPort` value typed `unknown`. */
export function invalidatePaynlessCliBinaryPort(
  corruptions: PaynlessCliBinaryPortCorruptions,
): unknown {
  return { ...buildPaynlessCliBinaryPort(), ...corruptions };
}

/** Deterministic mock for `CreatePaynlessCliBinaryPortFn`. */
export const mockCreatePaynlessCliBinaryPort: CreatePaynlessCliBinaryPortFn = (
  deps,
) => {
  void deps;
  return buildPaynlessCliBinaryPort();
};

/** Deterministic mock for `RunPaynlessCliFn`. */
export const mockRunPaynlessCli: RunPaynlessCliFn = async (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildPaynlessCliInvocationOutcome();
};
