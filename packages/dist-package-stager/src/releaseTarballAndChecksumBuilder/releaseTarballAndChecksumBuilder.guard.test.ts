import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReleaseStagingFailure } from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import {
  isBuildReleaseTarballAndChecksumsOutcome,
  isBuildReleaseTarballAndChecksumsParams,
  isBuildReleaseTarballAndChecksumsSuccess,
  isReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.guard.ts";
import {
  buildBuildReleaseTarballAndChecksumsParams,
  buildBuildReleaseTarballAndChecksumsSuccess,
  buildReleaseTarballAndChecksumBuilderDeps,
  invalidateBuildReleaseTarballAndChecksumsParams,
  invalidateBuildReleaseTarballAndChecksumsSuccess,
  invalidateReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.mock.ts";

test("releaseTarballAndChecksumBuilder guard: deps, params, and outcome guards accept valid shapes and reject corruptions", () => {
  assert.strictEqual(
    isReleaseTarballAndChecksumBuilderDeps(
      buildReleaseTarballAndChecksumBuilderDeps(),
    ),
    true,
  );
  assert.strictEqual(
    isReleaseTarballAndChecksumBuilderDeps(
      invalidateReleaseTarballAndChecksumBuilderDeps({
        tarballArchivePort: null,
      }),
    ),
    false,
  );

  assert.strictEqual(
    isBuildReleaseTarballAndChecksumsParams(
      buildBuildReleaseTarballAndChecksumsParams(),
    ),
    true,
  );
  assert.strictEqual(
    isBuildReleaseTarballAndChecksumsParams(
      invalidateBuildReleaseTarballAndChecksumsParams({
        packageDirRelativePath: "wrong",
      }),
    ),
    false,
  );

  const success = buildBuildReleaseTarballAndChecksumsSuccess();
  const failure = buildReleaseStagingFailure({
    disposition: "tarballFailure",
    message: "pack failed",
  });
  assert.strictEqual(isBuildReleaseTarballAndChecksumsSuccess(success), true);
  assert.strictEqual(
    isBuildReleaseTarballAndChecksumsSuccess(
      invalidateBuildReleaseTarballAndChecksumsSuccess({
        checksumsContent: "   ",
      }),
    ),
    false,
  );
  assert.strictEqual(isBuildReleaseTarballAndChecksumsOutcome(success), true);
  assert.strictEqual(isBuildReleaseTarballAndChecksumsOutcome(failure), true);
  assert.strictEqual(
    isBuildReleaseTarballAndChecksumsOutcome(undefined),
    false,
  );
});
