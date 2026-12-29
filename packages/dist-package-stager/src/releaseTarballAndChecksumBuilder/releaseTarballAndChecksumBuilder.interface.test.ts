import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  BuildReleaseTarballAndChecksumsFn,
  BuildReleaseTarballAndChecksumsOutcome,
  BuildReleaseTarballAndChecksumsParams,
  BuildReleaseTarballAndChecksumsSuccess,
  ReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.interface.ts";
import {
  buildBuildReleaseTarballAndChecksumsParams,
  buildBuildReleaseTarballAndChecksumsSuccess,
  buildReleaseTarballAndChecksumBuilderDeps,
  mockBuildReleaseTarballAndChecksums,
} from "./releaseTarballAndChecksumBuilder.mock.ts";

test("releaseTarballAndChecksumBuilder interface: mock builders and function satisfy contract types", async () => {
  const deps: ReleaseTarballAndChecksumBuilderDeps =
    buildReleaseTarballAndChecksumBuilderDeps();
  const params: BuildReleaseTarballAndChecksumsParams =
    buildBuildReleaseTarballAndChecksumsParams();
  const success: BuildReleaseTarballAndChecksumsSuccess =
    buildBuildReleaseTarballAndChecksumsSuccess();
  const fn: BuildReleaseTarballAndChecksumsFn =
    mockBuildReleaseTarballAndChecksums;
  const outcome: BuildReleaseTarballAndChecksumsOutcome = await fn(
    deps,
    params,
  );

  assert.strictEqual(success.ok, true);
  assert.strictEqual(outcome.ok, true);
  if (outcome.ok) {
    assert.strictEqual(
      outcome.tarballHandle.relativePath,
      "paynless-harness-v0.1.0.tgz",
    );
    assert.strictEqual(outcome.checksumsHandle.relativePath, "SHA256SUMS");
  }
});
