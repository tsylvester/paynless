#!/usr/bin/env node
import process from "node:process";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeGitMetadataAdapter } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port";
import { createSpecHygieneEnginePort } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port";

const portOutcome = createSpecLinterCommandPort({
  digestAndFragmentPort,
  createSpecHygieneEnginePort,
  createNodeFilesystemAdapter,
  createNodeGitMetadataAdapter,
});

if (!portOutcome.ok) {
  process.stderr.write(`${portOutcome.message}\n`);
  process.exitCode = 2;
} else {
  const outcome = await portOutcome.port.run(
    { defaultTargetRoot: process.cwd() },
    { argv: process.argv.slice(2) },
  );
  const text =
    outcome.outputLines.length > 0
      ? `${outcome.outputLines.join("\n")}\n`
      : `${outcome.summary}\n`;

  if (outcome.exitCode === 0) {
    process.stdout.write(text);
  } else {
    process.stderr.write(text);
  }
  process.exitCode = outcome.exitCode;
}
