import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import {
  isInvalidInputErrorReturn,
  isManifestCleanupFailureErrorReturn,
  isManifestContractWrappedErrorReturn,
  isManifestWriteFailureErrorReturn,
  isMissingOrchestratePayloadErrorReturn,
  isPackageManifestFailureErrorReturn,
  isPacklistLeakDetectedErrorReturn,
  isPacklistReadFailureErrorReturn,
  isPrepackPostpackErrorReturn,
  isTestSuiteFailureErrorReturn,
} from "./prepack-postpack.guard.ts";
import {
  buildInvalidInputErrorReturn,
  buildIoOperationFailure,
  buildListPackFilesFailure,
  buildManifestCleanupFailureErrorReturn,
  buildManifestContractWrappedErrorReturn,
  buildManifestWriteFailureErrorReturn,
  buildMissingOrchestratePayloadErrorReturn,
  buildNodeTestRunFailure,
  buildPackageManifestFailureErrorReturn,
  buildPackageManifestParseFailure,
  buildPacklistLeakDetectedErrorReturn,
  buildPacklistReadFailureErrorReturn,
  buildTestSuiteFailureErrorReturn,
  invalidateInvalidInputErrorReturn,
  invalidateManifestCleanupFailureErrorReturn,
  invalidateManifestContractWrappedErrorReturn,
  invalidateManifestWriteFailureErrorReturn,
  invalidateMissingOrchestratePayloadErrorReturn,
  invalidatePackageManifestFailureErrorReturn,
  invalidatePacklistLeakDetectedErrorReturn,
  invalidatePacklistReadFailureErrorReturn,
  invalidateTestSuiteFailureErrorReturn,
} from "./prepack-postpack.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isInvalidInputErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isInvalidInputErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isInvalidInputErrorReturn(buildInvalidInputErrorReturn()), true);
  assert.equal(
    isInvalidInputErrorReturn(buildInvalidInputErrorReturn({ message: "Custom invalid input." })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInvalidInputErrorReturn(x), false);
  for (const bad of [
    invalidateInvalidInputErrorReturn({ ok: true }),
    invalidateInvalidInputErrorReturn({ code: "testSuiteFailure" }),
    invalidateInvalidInputErrorReturn({ message: "   " }),
  ]) {
    assert.equal(isInvalidInputErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildInvalidInputErrorReturn();
  const { code: _code, ...missingCode } = buildInvalidInputErrorReturn();
  const { message: _msg, ...missingMessage } = buildInvalidInputErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage]) {
    assert.equal(isInvalidInputErrorReturn(missing), false);
  }
}); // isInvalidInputErrorReturn satisfies the 6-case checklist

/** Contract: isTestSuiteFailureErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isTestSuiteFailureErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isTestSuiteFailureErrorReturn(buildTestSuiteFailureErrorReturn()), true);
  assert.equal(
    isTestSuiteFailureErrorReturn(
      buildTestSuiteFailureErrorReturn({
        message: "Guard test failed.",
        target: ".agent/terminal-guard/guard.test.mts",
        cause: buildNodeTestRunFailure({ exitCode: null, stderr: "signal" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isTestSuiteFailureErrorReturn(x), false);
  for (const bad of [
    invalidateTestSuiteFailureErrorReturn({ ok: true }),
    invalidateTestSuiteFailureErrorReturn({ code: "invalidInput" }),
    invalidateTestSuiteFailureErrorReturn({ message: "" }),
    invalidateTestSuiteFailureErrorReturn({ target: "  " }),
    invalidateTestSuiteFailureErrorReturn({ cause: {} }),
  ]) {
    assert.equal(isTestSuiteFailureErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildTestSuiteFailureErrorReturn();
  const { code: _code, ...missingCode } = buildTestSuiteFailureErrorReturn();
  const { message: _msg, ...missingMessage } = buildTestSuiteFailureErrorReturn();
  const { target: _target, ...missingTarget } = buildTestSuiteFailureErrorReturn();
  const { cause: _cause, ...missingCause } = buildTestSuiteFailureErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingTarget, missingCause]) {
    assert.equal(isTestSuiteFailureErrorReturn(missing), false);
  }
}); // isTestSuiteFailureErrorReturn satisfies the 6-case checklist

/** Contract: isManifestContractWrappedErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isManifestContractWrappedErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(
    isManifestContractWrappedErrorReturn(buildManifestContractWrappedErrorReturn()),
    true,
  );
  assert.equal(
    isManifestContractWrappedErrorReturn(
      buildManifestContractWrappedErrorReturn({
        message: "Wrapped manifest error.",
        cause: buildManifestContractErrorReturn({ code: "pathEscape", path: "../x" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isManifestContractWrappedErrorReturn(x), false);
  for (const bad of [
    invalidateManifestContractWrappedErrorReturn({ ok: true }),
    invalidateManifestContractWrappedErrorReturn({ code: "invalidInput" }),
    invalidateManifestContractWrappedErrorReturn({ message: "" }),
    invalidateManifestContractWrappedErrorReturn({ cause: {} }),
  ]) {
    assert.equal(isManifestContractWrappedErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildManifestContractWrappedErrorReturn();
  const { code: _code, ...missingCode } = buildManifestContractWrappedErrorReturn();
  const { message: _msg, ...missingMessage } = buildManifestContractWrappedErrorReturn();
  const { cause: _cause, ...missingCause } = buildManifestContractWrappedErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingCause]) {
    assert.equal(isManifestContractWrappedErrorReturn(missing), false);
  }
}); // isManifestContractWrappedErrorReturn satisfies the 6-case checklist

/** Contract: isManifestWriteFailureErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isManifestWriteFailureErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isManifestWriteFailureErrorReturn(buildManifestWriteFailureErrorReturn()), true);
  assert.equal(
    isManifestWriteFailureErrorReturn(
      buildManifestWriteFailureErrorReturn({
        message: "Disk full.",
        manifestPath: "/other/paynless-manifest.json",
        cause: buildIoOperationFailure({ message: "ENOSPC", code: "ENOSPC" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isManifestWriteFailureErrorReturn(x), false);
  for (const bad of [
    invalidateManifestWriteFailureErrorReturn({ ok: true }),
    invalidateManifestWriteFailureErrorReturn({ code: "manifestCleanupFailure" }),
    invalidateManifestWriteFailureErrorReturn({ message: "" }),
    invalidateManifestWriteFailureErrorReturn({ manifestPath: " " }),
    invalidateManifestWriteFailureErrorReturn({ cause: null }),
  ]) {
    assert.equal(isManifestWriteFailureErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildManifestWriteFailureErrorReturn();
  const { code: _code, ...missingCode } = buildManifestWriteFailureErrorReturn();
  const { message: _msg, ...missingMessage } = buildManifestWriteFailureErrorReturn();
  const { manifestPath: _mp, ...missingMp } = buildManifestWriteFailureErrorReturn();
  const { cause: _cause, ...missingCause } = buildManifestWriteFailureErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingMp, missingCause]) {
    assert.equal(isManifestWriteFailureErrorReturn(missing), false);
  }
}); // isManifestWriteFailureErrorReturn satisfies the 6-case checklist

/** Contract: isPacklistReadFailureErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isPacklistReadFailureErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isPacklistReadFailureErrorReturn(buildPacklistReadFailureErrorReturn()), true);
  assert.equal(
    isPacklistReadFailureErrorReturn(
      buildPacklistReadFailureErrorReturn({
        message: "Packlist failed.",
        cause: buildListPackFilesFailure({ exitCode: null, stderr: "timeout" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isPacklistReadFailureErrorReturn(x), false);
  for (const bad of [
    invalidatePacklistReadFailureErrorReturn({ ok: true }),
    invalidatePacklistReadFailureErrorReturn({ code: "invalidInput" }),
    invalidatePacklistReadFailureErrorReturn({ message: "" }),
    invalidatePacklistReadFailureErrorReturn({ cause: null }),
  ]) {
    assert.equal(isPacklistReadFailureErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildPacklistReadFailureErrorReturn();
  const { code: _code, ...missingCode } = buildPacklistReadFailureErrorReturn();
  const { message: _msg, ...missingMessage } = buildPacklistReadFailureErrorReturn();
  const { cause: _cause, ...missingCause } = buildPacklistReadFailureErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingCause]) {
    assert.equal(isPacklistReadFailureErrorReturn(missing), false);
  }
}); // isPacklistReadFailureErrorReturn satisfies the 6-case checklist

/** Contract: isPacklistLeakDetectedErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isPacklistLeakDetectedErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isPacklistLeakDetectedErrorReturn(buildPacklistLeakDetectedErrorReturn()), true);
  assert.equal(
    isPacklistLeakDetectedErrorReturn(
      buildPacklistLeakDetectedErrorReturn({
        message: "Leaked files found.",
        leakedPaths: ["docs/planning/a.md", "docs/research/b.md"],
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isPacklistLeakDetectedErrorReturn(x), false);
  for (const bad of [
    invalidatePacklistLeakDetectedErrorReturn({ ok: true }),
    invalidatePacklistLeakDetectedErrorReturn({ code: "invalidInput" }),
    invalidatePacklistLeakDetectedErrorReturn({ message: "" }),
    invalidatePacklistLeakDetectedErrorReturn({ leakedPaths: [] }),
    invalidatePacklistLeakDetectedErrorReturn({ leakedPaths: [1] }),
  ]) {
    assert.equal(isPacklistLeakDetectedErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildPacklistLeakDetectedErrorReturn();
  const { code: _code, ...missingCode } = buildPacklistLeakDetectedErrorReturn();
  const { message: _msg, ...missingMessage } = buildPacklistLeakDetectedErrorReturn();
  const { leakedPaths: _lp, ...missingLp } = buildPacklistLeakDetectedErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingLp]) {
    assert.equal(isPacklistLeakDetectedErrorReturn(missing), false);
  }
}); // isPacklistLeakDetectedErrorReturn satisfies the 6-case checklist

/** Contract: isMissingOrchestratePayloadErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isMissingOrchestratePayloadErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(
    isMissingOrchestratePayloadErrorReturn(buildMissingOrchestratePayloadErrorReturn()),
    true,
  );
  assert.equal(
    isMissingOrchestratePayloadErrorReturn(
      buildMissingOrchestratePayloadErrorReturn({ message: "No orchestrate entries." }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isMissingOrchestratePayloadErrorReturn(x), false);
  for (const bad of [
    invalidateMissingOrchestratePayloadErrorReturn({ ok: true }),
    invalidateMissingOrchestratePayloadErrorReturn({ code: "invalidInput" }),
    invalidateMissingOrchestratePayloadErrorReturn({ message: "   " }),
  ]) {
    assert.equal(isMissingOrchestratePayloadErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildMissingOrchestratePayloadErrorReturn();
  const { code: _code, ...missingCode } = buildMissingOrchestratePayloadErrorReturn();
  const { message: _msg, ...missingMessage } = buildMissingOrchestratePayloadErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage]) {
    assert.equal(isMissingOrchestratePayloadErrorReturn(missing), false);
  }
}); // isMissingOrchestratePayloadErrorReturn satisfies the 6-case checklist

/** Contract: isManifestCleanupFailureErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isManifestCleanupFailureErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isManifestCleanupFailureErrorReturn(buildManifestCleanupFailureErrorReturn()), true);
  assert.equal(
    isManifestCleanupFailureErrorReturn(
      buildManifestCleanupFailureErrorReturn({
        message: "Unlink failed.",
        manifestPath: "/other/paynless-manifest.json",
        cause: buildIoOperationFailure({ message: "EPERM", code: "EPERM" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isManifestCleanupFailureErrorReturn(x), false);
  for (const bad of [
    invalidateManifestCleanupFailureErrorReturn({ ok: true }),
    invalidateManifestCleanupFailureErrorReturn({ code: "manifestWriteFailure" }),
    invalidateManifestCleanupFailureErrorReturn({ message: "" }),
    invalidateManifestCleanupFailureErrorReturn({ manifestPath: "" }),
    invalidateManifestCleanupFailureErrorReturn({ cause: "bad" }),
  ]) {
    assert.equal(isManifestCleanupFailureErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildManifestCleanupFailureErrorReturn();
  const { code: _code, ...missingCode } = buildManifestCleanupFailureErrorReturn();
  const { message: _msg, ...missingMessage } = buildManifestCleanupFailureErrorReturn();
  const { manifestPath: _mp, ...missingMp } = buildManifestCleanupFailureErrorReturn();
  const { cause: _cause, ...missingCause } = buildManifestCleanupFailureErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingMp, missingCause]) {
    assert.equal(isManifestCleanupFailureErrorReturn(missing), false);
  }
}); // isManifestCleanupFailureErrorReturn satisfies the 6-case checklist

/** Contract: isPackageManifestFailureErrorReturn satisfies cases 1-5 of the 6-case checklist. */
test("isPackageManifestFailureErrorReturn satisfies the 6-case checklist", () => {
  assert.equal(isPackageManifestFailureErrorReturn(buildPackageManifestFailureErrorReturn()), true);
  assert.equal(
    isPackageManifestFailureErrorReturn(
      buildPackageManifestFailureErrorReturn({
        message: "Read error.",
        packageJsonPath: "/other/package.json",
        cause: buildIoOperationFailure({ message: "ENOENT", code: "ENOENT" }),
      }),
    ),
    true,
  );
  assert.equal(
    isPackageManifestFailureErrorReturn(
      buildPackageManifestFailureErrorReturn({
        cause: buildPackageManifestParseFailure({ reason: "missingVersion" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isPackageManifestFailureErrorReturn(x), false);
  for (const bad of [
    invalidatePackageManifestFailureErrorReturn({ ok: true }),
    invalidatePackageManifestFailureErrorReturn({ code: "invalidInput" }),
    invalidatePackageManifestFailureErrorReturn({ message: "" }),
    invalidatePackageManifestFailureErrorReturn({ packageJsonPath: "" }),
    invalidatePackageManifestFailureErrorReturn({ cause: {} }),
  ]) {
    assert.equal(isPackageManifestFailureErrorReturn(bad), false);
  }
  const { ok: _ok, ...missingOk } = buildPackageManifestFailureErrorReturn();
  const { code: _code, ...missingCode } = buildPackageManifestFailureErrorReturn();
  const { message: _msg, ...missingMessage } = buildPackageManifestFailureErrorReturn();
  const { packageJsonPath: _pjp, ...missingPjp } = buildPackageManifestFailureErrorReturn();
  const { cause: _cause, ...missingCause } = buildPackageManifestFailureErrorReturn();
  for (const missing of [missingOk, missingCode, missingMessage, missingPjp, missingCause]) {
    assert.equal(isPackageManifestFailureErrorReturn(missing), false);
  }
}); // isPackageManifestFailureErrorReturn satisfies the 6-case checklist

/** Contract: isPrepackPostpackErrorReturn delegates to all 9 error variant guards. */
test("isPrepackPostpackErrorReturn validates all 9 error variants", () => {
  for (const valid of [
    buildInvalidInputErrorReturn(),
    buildTestSuiteFailureErrorReturn(),
    buildManifestContractWrappedErrorReturn(),
    buildManifestWriteFailureErrorReturn(),
    buildPacklistReadFailureErrorReturn(),
    buildPacklistLeakDetectedErrorReturn(),
    buildMissingOrchestratePayloadErrorReturn(),
    buildManifestCleanupFailureErrorReturn(),
    buildPackageManifestFailureErrorReturn(),
    buildPackageManifestFailureErrorReturn({ cause: buildIoOperationFailure() }),
  ]) {
    assert.equal(isPrepackPostpackErrorReturn(valid), true);
  }
  for (const invalid of [
    ...NON_OBJECTS,
    invalidateInvalidInputErrorReturn({ code: "unknownCode" }),
    invalidateInvalidInputErrorReturn({ ok: true }),
    invalidateTestSuiteFailureErrorReturn({ target: "" }),
    invalidateManifestContractWrappedErrorReturn({ cause: {} }),
    invalidateManifestWriteFailureErrorReturn({ manifestPath: "" }),
    invalidatePacklistReadFailureErrorReturn({ cause: null }),
    invalidatePacklistLeakDetectedErrorReturn({ leakedPaths: [] }),
    invalidateMissingOrchestratePayloadErrorReturn({ message: "   " }),
    invalidateManifestCleanupFailureErrorReturn({ cause: "bad" }),
    invalidatePackageManifestFailureErrorReturn({ packageJsonPath: "" }),
  ]) {
    assert.equal(isPrepackPostpackErrorReturn(invalid), false);
  }
}); // isPrepackPostpackErrorReturn validates all 9 error variants
