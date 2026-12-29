import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  createMockSpecHygieneFailure,
  MOCK_COMMIT_SHA,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  isCreateSpecHygieneEnginePortOutcome,
  isCreateSpecHygieneEnginePortOutput,
  isEvaluateSpecsInput,
  isSpecHygieneEngineDeps,
  isSpecHygieneEnginePort,
  isSpecHygieneEnginePortOperationName,
} from "./specHygieneEnginePort.guard.ts";
import {
  createMockEvaluateSpecsInput,
  createMockSpecHygieneEnginePort,
} from "./specHygieneEnginePort.mock.ts";

describe("specHygieneEnginePort.guard", () => {
  it("validates operation names, deps, inputs, ports, and creation outcomes", () => {
    assert.equal(isSpecHygieneEnginePortOperationName("evaluateSpecs"), true);
    assert.equal(isSpecHygieneEnginePortOperationName("other"), false);

    const fsSub = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
    });
    const gitSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
    });
    assert.equal(fsSub.ok, true);
    assert.equal(gitSub.ok, true);
    if (!fsSub.ok || !gitSub.ok) return;

    assert.equal(
      isSpecHygieneEngineDeps({
        filesystemPort: fsSub.port,
        gitMetadataPort: gitSub.port,
        digestAndFragmentPort,
      }),
      true,
    );
    assert.equal(isSpecHygieneEngineDeps(null), false);
    assert.equal(
      isSpecHygieneEngineDeps({
        filesystemPort: {},
        gitMetadataPort: gitSub.port,
        digestAndFragmentPort,
      }),
      false,
    );

    const input = createMockEvaluateSpecsInput();
    assert.equal(isEvaluateSpecsInput(input), true);
    assert.equal(isEvaluateSpecsInput({ policy: null }), false);

    const port = createMockSpecHygieneEnginePort();
    assert.equal(isSpecHygieneEnginePort(port), true);
    assert.equal(isSpecHygieneEnginePort({}), false);

    const created = { ok: true, port };
    assert.equal(isCreateSpecHygieneEnginePortOutput(created), true);
    assert.equal(isCreateSpecHygieneEnginePortOutcome(created), true);
    assert.equal(
      isCreateSpecHygieneEnginePortOutcome(createMockSpecHygieneFailure()),
      true,
    );
    assert.equal(isCreateSpecHygieneEnginePortOutcome(null), false);
  });
});
