import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  admitReleasePublicationTarget,
} from "./conformanceGateTypes.ts";
import { buildReleasePublicationTargetInput } from "./conformanceGateTypes.mock.ts";

test("admitReleasePublicationTarget: defaults dryRun safely to true and pins npmjs registry", () => {
  const result = admitReleasePublicationTarget({
    repositoryRoot: "/workspace/paynless",
  });
  assert.strictEqual(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.strictEqual(result.target.repositoryRoot, "/workspace/paynless");
  assert.strictEqual(result.target.releaseVersion, "0.1.0");
  assert.strictEqual(result.target.tagName, RELEASE_PUBLICATION_DEFAULT_TAG);
  assert.strictEqual(
    result.target.registryUrl,
    RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  );
  assert.strictEqual(result.target.dryRun, true);
  assert.strictEqual(Object.isFrozen(result.target), true);
});

test("admitReleasePublicationTarget: admits explicit releaseVersion, matching tagName, and dryRun: false", () => {
  const result = admitReleasePublicationTarget(
    buildReleasePublicationTargetInput({
      releaseVersion: "0.2.0",
      tagName: "v0.2.0",
      dryRun: false,
    }),
  );
  assert.strictEqual(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.strictEqual(result.target.releaseVersion, "0.2.0");
  assert.strictEqual(result.target.tagName, "v0.2.0");
  assert.strictEqual(result.target.dryRun, false);
});

test("admitReleasePublicationTarget: refuses malformed payload, bad version, or mismatched tag fail-closed", () => {
  const badPayload = admitReleasePublicationTarget(null);
  assert.strictEqual(badPayload.ok, false);
  if (!badPayload.ok) {
    assert.strictEqual(badPayload.disposition, "configurationRefusal");
    assert.strictEqual(badPayload.reason, "invalid-payload");
  }

  const badVersion = admitReleasePublicationTarget({
    repositoryRoot: "/workspace/paynless",
    releaseVersion: "not-semver",
  });
  assert.strictEqual(badVersion.ok, false);
  if (!badVersion.ok) {
    assert.strictEqual(badVersion.disposition, "configurationRefusal");
    assert.strictEqual(badVersion.reason, "invalid-release-version");
  }

  const mismatchedTag = admitReleasePublicationTarget({
    repositoryRoot: "/workspace/paynless",
    releaseVersion: "0.1.0",
    tagName: "v0.2.0",
  });
  assert.strictEqual(mismatchedTag.ok, false);
  if (!mismatchedTag.ok) {
    assert.strictEqual(mismatchedTag.disposition, "configurationRefusal");
    assert.strictEqual(mismatchedTag.reason, "invalid-git-tag");
  }
});
