#!/usr/bin/env node
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { createConsumerInstallUpdateCapabilityPort } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port";
import { createConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeGitMetadataAdapter } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createPaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring";
import { createSelfVerifyCapabilityPort } from "@paynless/self-verify-capability/self-verify-capability-port";
import { createSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port";
import { createSpecHygieneEnginePort } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";

const DEFAULT_PACKAGE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

const SELF_VERIFY_DECLARATION = Object.freeze({
  capabilityId: "self-verify",
  subcommand: "verify",
  flags: Object.freeze([
    Object.freeze({ name: "--self", valueKind: "boolean", required: true }),
    Object.freeze({ name: "--target", valueKind: "string", required: false }),
  ]),
  maxPositionalArgs: 0,
});

const CHECK_SPECS_DECLARATION = Object.freeze({
  capabilityId: "check-specs",
  subcommand: "check-specs",
  flags: Object.freeze([
    Object.freeze({ name: "--target", valueKind: "string", required: false }),
  ]),
  maxPositionalArgs: 0,
});

const CONSUMER_VERIFY_DECLARATION = Object.freeze({
  capabilityId: "consumer-verify",
  subcommand: "verify",
  flags: Object.freeze([
    Object.freeze({ name: "--target", valueKind: "string", required: false }),
  ]),
  maxPositionalArgs: 0,
});

const CONSUMER_INSTALL_DECLARATION = Object.freeze({
  capabilityId: "consumer-install",
  subcommand: "install",
  flags: Object.freeze([
    Object.freeze({ name: "--target", valueKind: "string", required: false }),
    Object.freeze({ name: "--tarball", valueKind: "string", required: false }),
    Object.freeze({
      name: "--allow-dirty",
      valueKind: "boolean",
      required: false,
    }),
  ]),
  maxPositionalArgs: 0,
});

const CONSUMER_UPDATE_DECLARATION = Object.freeze({
  capabilityId: "consumer-update",
  subcommand: "update",
  flags: Object.freeze([
    Object.freeze({ name: "--target", valueKind: "string", required: false }),
    Object.freeze({ name: "--tarball", valueKind: "string", required: false }),
    Object.freeze({
      name: "--force-reset",
      valueKind: "boolean",
      required: false,
    }),
    Object.freeze({
      name: "--emit-seed-diffs",
      valueKind: "boolean",
      required: false,
    }),
    Object.freeze({
      name: "--allow-dirty",
      valueKind: "boolean",
      required: false,
    }),
  ]),
  maxPositionalArgs: 0,
});

const port = createPaynlessCliBinaryPort({
  pathTaxonomyPort,
  harnessSchemaGuardPort,
  createNodeFilesystemAdapter,
  capabilityWirings: [
    {
      kind: "self-verify",
      declaration: SELF_VERIFY_DECLARATION,
      standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
      digestAndFragmentPort,
      createGuardConfigAssetsPort,
      createSelfVerifyCapabilityPort,
    },
    {
      kind: "check-specs",
      declaration: CHECK_SPECS_DECLARATION,
      digestAndFragmentPort,
      createNodeGitMetadataAdapter,
      createSpecHygieneEnginePort,
      createSpecLinterCommandPort,
    },
    {
      kind: "consumer-verify",
      declaration: CONSUMER_VERIFY_DECLARATION,
      digestAndFragmentPort,
      createConsumerVerifyCapabilityPort,
    },
    {
      kind: "consumer-install",
      declaration: CONSUMER_INSTALL_DECLARATION,
      digestAndFragmentPort,
      createConsumerVerifyCapabilityPort,
      createConsumerInstallUpdateCapabilityPort,
      createNodeGitMetadataAdapter,
      createNodeTarballArchiveAdapter,
      defaultPayloadDirectory: DEFAULT_PACKAGE_ROOT,
    },
    {
      kind: "consumer-update",
      declaration: CONSUMER_UPDATE_DECLARATION,
      digestAndFragmentPort,
      createConsumerVerifyCapabilityPort,
      createConsumerInstallUpdateCapabilityPort,
      createNodeGitMetadataAdapter,
      createNodeTarballArchiveAdapter,
      defaultPayloadDirectory: DEFAULT_PACKAGE_ROOT,
    },
  ],
});

const outcome = await port.run(
  { defaultTargetRoot: process.cwd() },
  { argv: process.argv.slice(2) },
);

if (outcome.exitCode === 0) {
  process.stdout.write(`${outcome.summary}\n`);
} else {
  process.stderr.write(`${outcome.summary}\n`);
}
process.exitCode = outcome.exitCode;
