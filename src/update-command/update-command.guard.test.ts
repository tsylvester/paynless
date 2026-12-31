import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import { buildStageConflictError } from "../conflict-staging/conflict-staging.mock.ts";
import { buildRepoStateOwnErrorReturn } from "../repo-state/repo-state.mock.ts";
import {
  isDiskDigestValue,
  isPlanUpdateDiffDeps,
  isPlanUpdateDiffParams,
  isPlanUpdateDiffPayload,
  isPlanUpdateDiffReturn,
  isPlanUpdateDiffSuccessReturn,
  isUpdateCommandConflictStagingErrorReturn,
  isUpdateCommandErrorCode,
  isUpdateCommandErrorReturn,
  isUpdateCommandManifestContractErrorReturn,
  isUpdateCommandOwnErrorCode,
  isUpdateCommandOwnErrorReturn,
  isUpdateCommandRepoStateErrorReturn,
  isUpdateConflictReason,
  isUpdateDiffAction,
  isUpdateDiffActionKind,
  isUpdateDiffConflictAction,
  isUpdateDiffWriteAction,
} from "./update-command.guard.ts";
import {
  buildPlanUpdateDiffDeps,
  buildPlanUpdateDiffParams,
  buildPlanUpdateDiffPayload,
  buildPlanUpdateDiffSuccessReturn,
  buildUpdateCommandConflictStagingErrorReturn,
  buildUpdateCommandManifestContractErrorReturn,
  buildUpdateCommandOwnErrorReturn,
  buildUpdateCommandRepoStateErrorReturn,
  buildUpdateDiffConflictAction,
  buildUpdateDiffWriteAction,
  DEFAULT_SHA256_A,
  DEFAULT_SHA256_C,
  invalidatePlanUpdateDiffPayload,
  invalidatePlanUpdateDiffSuccessReturn,
  invalidateUpdateCommandConflictStagingErrorReturn,
  invalidateUpdateCommandManifestContractErrorReturn,
  invalidateUpdateCommandOwnErrorReturn,
  invalidateUpdateCommandRepoStateErrorReturn,
  invalidateUpdateDiffConflictAction,
  invalidateUpdateDiffWriteAction,
} from "./update-command.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isUpdateCommandOwnErrorCode accepts all 4 own codes and rejects others. */
test("isUpdateCommandOwnErrorCode accepts valid codes and rejects invalid values", () => {
  for (const code of ["invalidInput", "delegationFailure", "ioFailure", "packageSourceMismatch"]) {
    assert.equal(isUpdateCommandOwnErrorCode(code), true);
  }
  for (const bad of [...NON_OBJECTS, "manifestContract", "unknown", ""]) {
    assert.equal(isUpdateCommandOwnErrorCode(bad), false);
  }
}); // isUpdateCommandOwnErrorCode accepts valid codes and rejects invalid values

/** Contract: isUpdateCommandErrorCode accepts all 7 codes and rejects others. */
test("isUpdateCommandErrorCode accepts valid codes and rejects invalid values", () => {
  for (const code of [
    "invalidInput",
    "delegationFailure",
    "ioFailure",
    "packageSourceMismatch",
    "manifestContract",
    "repoState",
    "conflictStaging",
  ]) {
    assert.equal(isUpdateCommandErrorCode(code), true);
  }
  for (const bad of [...NON_OBJECTS, "unknown", ""]) {
    assert.equal(isUpdateCommandErrorCode(bad), false);
  }
}); // isUpdateCommandErrorCode accepts valid codes and rejects invalid values

/** Contract: isUpdateDiffActionKind and isUpdateConflictReason validate closed sets. */
test("isUpdateDiffActionKind and isUpdateConflictReason validate closed sets", () => {
  for (const kind of ["write", "conflict"]) {
    assert.equal(isUpdateDiffActionKind(kind), true);
  }
  for (const bad of [...NON_OBJECTS, "skip", ""]) {
    assert.equal(isUpdateDiffActionKind(bad), false);
  }
  for (const reason of ["locallyModified", "sharedFileCollision"]) {
    assert.equal(isUpdateConflictReason(reason), true);
  }
  for (const bad of [...NON_OBJECTS, "other", ""]) {
    assert.equal(isUpdateConflictReason(bad), false);
  }
}); // isUpdateDiffActionKind and isUpdateConflictReason validate closed sets

/** Contract: isDiskDigestValue accepts strings and null and rejects other values. */
test("isDiskDigestValue accepts strings and null and rejects other values", () => {
  assert.equal(isDiskDigestValue(DEFAULT_SHA256_A), true);
  assert.equal(isDiskDigestValue(null), true);
  for (const bad of [undefined, 7, true, [], {}]) {
    assert.equal(isDiskDigestValue(bad), false);
  }
}); // isDiskDigestValue accepts strings and null and rejects other values

/** Contract: isUpdateCommandOwnErrorReturn 6-case checklist. */
test("isUpdateCommandOwnErrorReturn satisfies 6-case checklist", () => {
  assert.equal(isUpdateCommandOwnErrorReturn(buildUpdateCommandOwnErrorReturn()), true);
  assert.equal(
    isUpdateCommandOwnErrorReturn(
      buildUpdateCommandOwnErrorReturn({ code: "ioFailure", path: "AGENTS.md" }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandOwnErrorReturn(bad), false);
  assert.equal(isUpdateCommandOwnErrorReturn(invalidateUpdateCommandOwnErrorReturn({ ok: true })), false);
  assert.equal(
    isUpdateCommandOwnErrorReturn(invalidateUpdateCommandOwnErrorReturn({ code: "manifestContract" })),
    false,
  );
  assert.equal(isUpdateCommandOwnErrorReturn(invalidateUpdateCommandOwnErrorReturn({ message: " " })), false);
  assert.equal(isUpdateCommandOwnErrorReturn(invalidateUpdateCommandOwnErrorReturn({ path: 42 })), false);
  const { ok: _o, ...noOk } = buildUpdateCommandOwnErrorReturn();
  const { code: _c, ...noCode } = buildUpdateCommandOwnErrorReturn();
  const { message: _m, ...noMsg } = buildUpdateCommandOwnErrorReturn();
  for (const omitted of [noOk, noCode, noMsg]) {
    assert.equal(isUpdateCommandOwnErrorReturn(omitted), false);
  }
  assert.equal(isUpdateCommandOwnErrorReturn(buildUpdateCommandOwnErrorReturn({ path: undefined })), true);
}); // isUpdateCommandOwnErrorReturn satisfies 6-case checklist

/** Contract: isUpdateCommandManifestContractErrorReturn 6-case checklist. */
test("isUpdateCommandManifestContractErrorReturn satisfies 6-case checklist", () => {
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(buildUpdateCommandManifestContractErrorReturn()),
    true,
  );
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(
      buildUpdateCommandManifestContractErrorReturn({
        message: "Invalid manifest.",
        cause: buildManifestContractErrorReturn({ code: "invalidJson" }),
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) {
    assert.equal(isUpdateCommandManifestContractErrorReturn(bad), false);
  }
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(
      invalidateUpdateCommandManifestContractErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(
      invalidateUpdateCommandManifestContractErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(
      invalidateUpdateCommandManifestContractErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandManifestContractErrorReturn(
      invalidateUpdateCommandManifestContractErrorReturn({ cause: null }),
    ),
    false,
  );
  const { ok: _o, ...noOk } = buildUpdateCommandManifestContractErrorReturn();
  const { code: _c, ...noCode } = buildUpdateCommandManifestContractErrorReturn();
  const { message: _m, ...noMsg } = buildUpdateCommandManifestContractErrorReturn();
  const { cause: _ca, ...noCause } = buildUpdateCommandManifestContractErrorReturn();
  for (const omitted of [noOk, noCode, noMsg, noCause]) {
    assert.equal(isUpdateCommandManifestContractErrorReturn(omitted), false);
  }
}); // isUpdateCommandManifestContractErrorReturn satisfies 6-case checklist

/** Contract: isUpdateCommandRepoStateErrorReturn 6-case checklist. */
test("isUpdateCommandRepoStateErrorReturn satisfies 6-case checklist", () => {
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(buildUpdateCommandRepoStateErrorReturn()),
    true,
  );
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(
      buildUpdateCommandRepoStateErrorReturn({
        message: "Missing lock.",
        cause: buildRepoStateOwnErrorReturn({ code: "lockNotFound" }),
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) {
    assert.equal(isUpdateCommandRepoStateErrorReturn(bad), false);
  }
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(invalidateUpdateCommandRepoStateErrorReturn({ ok: true })),
    false,
  );
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(
      invalidateUpdateCommandRepoStateErrorReturn({ code: "conflictStaging" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(invalidateUpdateCommandRepoStateErrorReturn({ message: "" })),
    false,
  );
  assert.equal(
    isUpdateCommandRepoStateErrorReturn(invalidateUpdateCommandRepoStateErrorReturn({ cause: 7 })),
    false,
  );
  const { ok: _o, ...noOk } = buildUpdateCommandRepoStateErrorReturn();
  const { code: _c, ...noCode } = buildUpdateCommandRepoStateErrorReturn();
  const { message: _m, ...noMsg } = buildUpdateCommandRepoStateErrorReturn();
  const { cause: _ca, ...noCause } = buildUpdateCommandRepoStateErrorReturn();
  for (const omitted of [noOk, noCode, noMsg, noCause]) {
    assert.equal(isUpdateCommandRepoStateErrorReturn(omitted), false);
  }
}); // isUpdateCommandRepoStateErrorReturn satisfies 6-case checklist

/** Contract: isUpdateCommandConflictStagingErrorReturn 6-case checklist. */
test("isUpdateCommandConflictStagingErrorReturn satisfies 6-case checklist", () => {
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(buildUpdateCommandConflictStagingErrorReturn()),
    true,
  );
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(
      buildUpdateCommandConflictStagingErrorReturn({
        message: "Stage failed.",
        cause: buildStageConflictError({ code: "stageWriteFailed" }),
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) {
    assert.equal(isUpdateCommandConflictStagingErrorReturn(bad), false);
  }
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(
      invalidateUpdateCommandConflictStagingErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(
      invalidateUpdateCommandConflictStagingErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(
      invalidateUpdateCommandConflictStagingErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandConflictStagingErrorReturn(
      invalidateUpdateCommandConflictStagingErrorReturn({ cause: {} }),
    ),
    false,
  );
  const { ok: _o, ...noOk } = buildUpdateCommandConflictStagingErrorReturn();
  const { code: _c, ...noCode } = buildUpdateCommandConflictStagingErrorReturn();
  const { message: _m, ...noMsg } = buildUpdateCommandConflictStagingErrorReturn();
  const { cause: _ca, ...noCause } = buildUpdateCommandConflictStagingErrorReturn();
  for (const omitted of [noOk, noCode, noMsg, noCause]) {
    assert.equal(isUpdateCommandConflictStagingErrorReturn(omitted), false);
  }
}); // isUpdateCommandConflictStagingErrorReturn satisfies 6-case checklist

/** Contract: isUpdateCommandErrorReturn delegates across all 4 error variants. */
test("isUpdateCommandErrorReturn delegates across all 4 variants and rejects invalid values", () => {
  assert.equal(isUpdateCommandErrorReturn(buildUpdateCommandOwnErrorReturn()), true);
  assert.equal(isUpdateCommandErrorReturn(buildUpdateCommandManifestContractErrorReturn()), true);
  assert.equal(isUpdateCommandErrorReturn(buildUpdateCommandRepoStateErrorReturn()), true);
  assert.equal(isUpdateCommandErrorReturn(buildUpdateCommandConflictStagingErrorReturn()), true);
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandErrorReturn(bad), false);
  assert.equal(
    isUpdateCommandErrorReturn(invalidateUpdateCommandOwnErrorReturn({ code: "unknown" })),
    false,
  );
  assert.equal(
    isUpdateCommandErrorReturn(invalidateUpdateCommandRepoStateErrorReturn({ cause: null })),
    false,
  );
}); // isUpdateCommandErrorReturn delegates across all 4 variants and rejects invalid values

/** Contract: isPlanUpdateDiffDeps and isPlanUpdateDiffParams accept plain records and reject non-objects. */
test("isPlanUpdateDiffDeps and isPlanUpdateDiffParams accept plain records and reject non-objects", () => {
  assert.equal(isPlanUpdateDiffDeps(buildPlanUpdateDiffDeps()), true);
  assert.equal(isPlanUpdateDiffParams(buildPlanUpdateDiffParams()), true);
  for (const bad of NON_OBJECTS) {
    assert.equal(isPlanUpdateDiffDeps(bad), false);
    assert.equal(isPlanUpdateDiffParams(bad), false);
  }
}); // isPlanUpdateDiffDeps and isPlanUpdateDiffParams accept plain records and reject non-objects

/** Contract: isPlanUpdateDiffPayload 6-case checklist. */
test("isPlanUpdateDiffPayload satisfies 6-case checklist", () => {
  assert.equal(isPlanUpdateDiffPayload(buildPlanUpdateDiffPayload()), true);
  assert.equal(
    isPlanUpdateDiffPayload(
      buildPlanUpdateDiffPayload({
        conflictedPaths: ["CLAUDE.md"],
        diskDigests: { "AGENTS.md": null },
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isPlanUpdateDiffPayload(bad), false);
  assert.equal(
    isPlanUpdateDiffPayload(invalidatePlanUpdateDiffPayload({ manifestFiles: { a: 42 } })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffPayload(invalidatePlanUpdateDiffPayload({ lockFiles: null })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffPayload(invalidatePlanUpdateDiffPayload({ conflictedPaths: [1] })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffPayload(invalidatePlanUpdateDiffPayload({ diskDigests: { a: 123 } })),
    false,
  );
  const { manifestFiles: _mf, ...noManifest } = buildPlanUpdateDiffPayload();
  const { lockFiles: _lf, ...noLock } = buildPlanUpdateDiffPayload();
  const { conflictedPaths: _cp, ...noConflicted } = buildPlanUpdateDiffPayload();
  const { diskDigests: _dd, ...noDisk } = buildPlanUpdateDiffPayload();
  for (const omitted of [noManifest, noLock, noConflicted, noDisk]) {
    assert.equal(isPlanUpdateDiffPayload(omitted), false);
  }
}); // isPlanUpdateDiffPayload satisfies 6-case checklist

/** Contract: isUpdateDiffWriteAction, isUpdateDiffConflictAction, and isUpdateDiffAction 6-case checklists. */
test("isUpdateDiffWriteAction, isUpdateDiffConflictAction, and isUpdateDiffAction satisfy checklists", () => {
  assert.equal(isUpdateDiffWriteAction(buildUpdateDiffWriteAction()), true);
  assert.equal(
    isUpdateDiffWriteAction(
      buildUpdateDiffWriteAction({ relativePath: "CLAUDE.md", targetSha256: DEFAULT_SHA256_C }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateDiffWriteAction(bad), false);
  assert.equal(isUpdateDiffWriteAction(invalidateUpdateDiffWriteAction({ relativePath: "" })), false);
  assert.equal(isUpdateDiffWriteAction(invalidateUpdateDiffWriteAction({ action: "conflict" })), false);
  assert.equal(isUpdateDiffWriteAction(invalidateUpdateDiffWriteAction({ targetSha256: "bad" })), false);
  const { relativePath: _wr, ...noWr } = buildUpdateDiffWriteAction();
  const { action: _wa, ...noWa } = buildUpdateDiffWriteAction();
  const { targetSha256: _ws, ...noWs } = buildUpdateDiffWriteAction();
  for (const omitted of [noWr, noWa, noWs]) {
    assert.equal(isUpdateDiffWriteAction(omitted), false);
  }

  assert.equal(isUpdateDiffConflictAction(buildUpdateDiffConflictAction()), true);
  assert.equal(
    isUpdateDiffConflictAction(buildUpdateDiffConflictAction({ reason: "sharedFileCollision" })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateDiffConflictAction(bad), false);
  assert.equal(
    isUpdateDiffConflictAction(invalidateUpdateDiffConflictAction({ relativePath: " " })),
    false,
  );
  assert.equal(
    isUpdateDiffConflictAction(invalidateUpdateDiffConflictAction({ action: "write" })),
    false,
  );
  assert.equal(
    isUpdateDiffConflictAction(invalidateUpdateDiffConflictAction({ reason: "other" })),
    false,
  );
  assert.equal(
    isUpdateDiffConflictAction(invalidateUpdateDiffConflictAction({ targetSha256: "bad" })),
    false,
  );
  const { relativePath: _cr, ...noCr } = buildUpdateDiffConflictAction();
  const { action: _ca, ...noCa } = buildUpdateDiffConflictAction();
  const { reason: _cre, ...noCre } = buildUpdateDiffConflictAction();
  const { targetSha256: _cs, ...noCs } = buildUpdateDiffConflictAction();
  for (const omitted of [noCr, noCa, noCre, noCs]) {
    assert.equal(isUpdateDiffConflictAction(omitted), false);
  }

  assert.equal(isUpdateDiffAction(buildUpdateDiffWriteAction()), true);
  assert.equal(isUpdateDiffAction(buildUpdateDiffConflictAction()), true);
  for (const bad of NON_OBJECTS) assert.equal(isUpdateDiffAction(bad), false);
  assert.equal(isUpdateDiffAction(invalidateUpdateDiffWriteAction({ action: "skip" })), false);
}); // isUpdateDiffWriteAction, isUpdateDiffConflictAction, and isUpdateDiffAction satisfy checklists

/** Contract: isPlanUpdateDiffSuccessReturn and isPlanUpdateDiffReturn 6-case checklists. */
test("isPlanUpdateDiffSuccessReturn and isPlanUpdateDiffReturn satisfy 6-case checklists", () => {
  assert.equal(isPlanUpdateDiffSuccessReturn(buildPlanUpdateDiffSuccessReturn()), true);
  assert.equal(
    isPlanUpdateDiffSuccessReturn(
      buildPlanUpdateDiffSuccessReturn({
        actions: [buildUpdateDiffConflictAction()],
        writePaths: [],
        conflictPaths: ["CLAUDE.md"],
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isPlanUpdateDiffSuccessReturn(bad), false);
  assert.equal(
    isPlanUpdateDiffSuccessReturn(invalidatePlanUpdateDiffSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffSuccessReturn(invalidatePlanUpdateDiffSuccessReturn({ actions: [{}] })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffSuccessReturn(invalidatePlanUpdateDiffSuccessReturn({ writePaths: [7] })),
    false,
  );
  assert.equal(
    isPlanUpdateDiffSuccessReturn(invalidatePlanUpdateDiffSuccessReturn({ conflictPaths: "x" })),
    false,
  );
  const { ok: _o, ...noOk } = buildPlanUpdateDiffSuccessReturn();
  const { actions: _a, ...noActions } = buildPlanUpdateDiffSuccessReturn();
  const { writePaths: _w, ...noWrites } = buildPlanUpdateDiffSuccessReturn();
  const { conflictPaths: _c, ...noConflicts } = buildPlanUpdateDiffSuccessReturn();
  for (const omitted of [noOk, noActions, noWrites, noConflicts]) {
    assert.equal(isPlanUpdateDiffSuccessReturn(omitted), false);
  }

  assert.equal(isPlanUpdateDiffReturn(buildPlanUpdateDiffSuccessReturn()), true);
  assert.equal(isPlanUpdateDiffReturn(buildUpdateCommandOwnErrorReturn()), true);
  for (const bad of NON_OBJECTS) assert.equal(isPlanUpdateDiffReturn(bad), false);
}); // isPlanUpdateDiffSuccessReturn and isPlanUpdateDiffReturn satisfy 6-case checklists
