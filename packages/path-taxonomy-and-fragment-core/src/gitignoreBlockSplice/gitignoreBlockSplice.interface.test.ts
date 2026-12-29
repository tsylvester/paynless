import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GITIGNORE_BLOCK_SPLICE_DISPOSITIONS,
  GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS,
  SPLICE_GITIGNORE_BLOCK_ACTIONS,
} from "./gitignoreBlockSplice.interface.ts";
import type {
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockDeps,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockFn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockDeps,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockFn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.interface.ts";

/** Contract: GITIGNORE_BLOCK_SPLICE_DISPOSITIONS holds distinct members and GitignoreBlockSpliceDisposition admits valueRefusal. */
test("GitignoreBlockSpliceDisposition admits its ordered closed set without duplicates", () => {
  const dispositions: readonly GitignoreBlockSpliceDisposition[] =
    GITIGNORE_BLOCK_SPLICE_DISPOSITIONS;
  assert.strictEqual(dispositions.length, 1);
  assert.strictEqual(new Set(dispositions).size, dispositions.length);
  assert.strictEqual(dispositions[0], "valueRefusal");
}); // GitignoreBlockSpliceDisposition admits its ordered closed set without duplicates

/** Contract: GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS holds seven distinct members and GitignoreBlockSpliceRefusalReason admits all seven. */
test("GitignoreBlockSpliceRefusalReason admits its ordered closed set without duplicates", () => {
  const reasons: readonly GitignoreBlockSpliceRefusalReason[] =
    GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS;
  assert.strictEqual(reasons.length, 7);
  assert.strictEqual(new Set(reasons).size, reasons.length);
}); // GitignoreBlockSpliceRefusalReason admits its ordered closed set without duplicates

/** Contract: GitignoreBlockSpliceError requires disposition, reason, and message. */
test("GitignoreBlockSpliceError has the required surface", () => {
  const surface: Record<keyof GitignoreBlockSpliceError, true> = {
    disposition: true,
    reason: true,
    message: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // GitignoreBlockSpliceError has the required surface

/** Contract: SpliceGitignoreBlockDeps has an empty required key surface. */
test("SpliceGitignoreBlockDeps has an empty required key surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockDeps, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // SpliceGitignoreBlockDeps has an empty required key surface

/** Contract: SpliceGitignoreBlockParams has an empty required key surface. */
test("SpliceGitignoreBlockParams has an empty required key surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // SpliceGitignoreBlockParams has an empty required key surface

/** Contract: SpliceGitignoreBlockPayload requires existingContent and managedBlock. */
test("SpliceGitignoreBlockPayload has the required surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockPayload, true> = {
    existingContent: true,
    managedBlock: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockPayload has the required surface

/** Contract: SPLICE_GITIGNORE_BLOCK_ACTIONS holds distinct members and SpliceGitignoreBlockAction admits appended and replaced. */
test("SpliceGitignoreBlockAction admits its ordered closed set without duplicates", () => {
  const actions: readonly SpliceGitignoreBlockAction[] =
    SPLICE_GITIGNORE_BLOCK_ACTIONS;
  assert.strictEqual(actions.length, 2);
  assert.strictEqual(new Set(actions).size, actions.length);
}); // SpliceGitignoreBlockAction admits its ordered closed set without duplicates

/** Contract: SpliceGitignoreBlockValue requires content and action. */
test("SpliceGitignoreBlockValue has the required surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockValue, true> = {
    content: true,
    action: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockValue has the required surface

/** Contract: SpliceGitignoreBlockSuccessReturn requires ok and value. */
test("SpliceGitignoreBlockSuccessReturn has the required surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockSuccessReturn, true> = {
    ok: true,
    value: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockSuccessReturn has the required surface

/** Contract: SpliceGitignoreBlockErrorReturn requires ok and error. */
test("SpliceGitignoreBlockErrorReturn has the required surface", () => {
  const surface: Record<keyof SpliceGitignoreBlockErrorReturn, true> = {
    ok: true,
    error: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockErrorReturn has the required surface

/** Contract: SpliceGitignoreBlockSuccessReturn is a member of SpliceGitignoreBlockReturn. */
test("SpliceGitignoreBlockSuccessReturn is a member of SpliceGitignoreBlockReturn", () => {
  const success: SpliceGitignoreBlockSuccessReturn = {
    ok: true,
    value: {
      content: "# >>> paynless managed\n# <<< paynless managed\n",
      action: "appended",
    },
  };
  const result: SpliceGitignoreBlockReturn = success;
  assert.strictEqual(result, success);
}); // SpliceGitignoreBlockSuccessReturn is a member of SpliceGitignoreBlockReturn

/** Contract: SpliceGitignoreBlockErrorReturn is a member of SpliceGitignoreBlockReturn. */
test("SpliceGitignoreBlockErrorReturn is a member of SpliceGitignoreBlockReturn", () => {
  const error: SpliceGitignoreBlockErrorReturn = {
    ok: false,
    error: {
      disposition: "valueRefusal",
      reason: "invalidPayload",
      message: "Invalid splice payload.",
    },
  };
  const result: SpliceGitignoreBlockReturn = error;
  assert.strictEqual(result, error);
}); // SpliceGitignoreBlockErrorReturn is a member of SpliceGitignoreBlockReturn

/** Contract: SpliceGitignoreBlockFn deps parameter has an empty required key surface. */
test("SpliceGitignoreBlockFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<SpliceGitignoreBlockFn>[0], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // SpliceGitignoreBlockFn has the required deps surface

/** Contract: SpliceGitignoreBlockFn params parameter has an empty required key surface. */
test("SpliceGitignoreBlockFn has the required params surface", () => {
  const surface: Record<keyof Parameters<SpliceGitignoreBlockFn>[1], true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // SpliceGitignoreBlockFn has the required params surface

/** Contract: SpliceGitignoreBlockFn payload parameter admits untrusted input. */
test("SpliceGitignoreBlockFn payload parameter admits untrusted input", () => {
  const untrusted: Parameters<SpliceGitignoreBlockFn>[2] = "untrusted";
  assert.strictEqual(untrusted, "untrusted");
}); // SpliceGitignoreBlockFn payload parameter admits untrusted input

/** Contract: SpliceGitignoreBlockFn declared return admits its success arm. */
test("SpliceGitignoreBlockFn returns its declared success type", () => {
  const success: SpliceGitignoreBlockSuccessReturn = {
    ok: true,
    value: {
      content: "# >>> paynless managed\ndist/\n# <<< paynless managed\n",
      action: "replaced",
    },
  };
  const returned: ReturnType<SpliceGitignoreBlockFn> = success;
  const declared: SpliceGitignoreBlockReturn = returned;
  assert.strictEqual(declared, success);
}); // SpliceGitignoreBlockFn returns its declared success type

/** Contract: SpliceGitignoreBlockFn declared return admits its error arm. */
test("SpliceGitignoreBlockFn returns its declared error type", () => {
  const error: SpliceGitignoreBlockErrorReturn = {
    ok: false,
    error: {
      disposition: "valueRefusal",
      reason: "malformedMarker",
      message: "Malformed marker.",
    },
  };
  const returned: ReturnType<SpliceGitignoreBlockFn> = error;
  const declared: SpliceGitignoreBlockReturn = returned;
  assert.strictEqual(declared, error);
}); // SpliceGitignoreBlockFn returns its declared error type

/** Contract: ValidateGitignoreBlockDeps has an empty required key surface. */
test("ValidateGitignoreBlockDeps has an empty required key surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockDeps, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ValidateGitignoreBlockDeps has an empty required key surface

/** Contract: ValidateGitignoreBlockParams has an empty required key surface. */
test("ValidateGitignoreBlockParams has an empty required key surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ValidateGitignoreBlockParams has an empty required key surface

/** Contract: ValidateGitignoreBlockPayload requires content. */
test("ValidateGitignoreBlockPayload has the required surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockPayload, true> = {
    content: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ValidateGitignoreBlockPayload has the required surface

/** Contract: ValidateGitignoreBlockValue requires managedBlock, startLineIndex, and endLineIndex. */
test("ValidateGitignoreBlockValue has the required surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockValue, true> = {
    managedBlock: true,
    startLineIndex: true,
    endLineIndex: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // ValidateGitignoreBlockValue has the required surface

/** Contract: ValidateGitignoreBlockSuccessReturn requires ok and value. */
test("ValidateGitignoreBlockSuccessReturn has the required surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockSuccessReturn, true> = {
    ok: true,
    value: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // ValidateGitignoreBlockSuccessReturn has the required surface

/** Contract: ValidateGitignoreBlockErrorReturn requires ok and error. */
test("ValidateGitignoreBlockErrorReturn has the required surface", () => {
  const surface: Record<keyof ValidateGitignoreBlockErrorReturn, true> = {
    ok: true,
    error: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // ValidateGitignoreBlockErrorReturn has the required surface

/** Contract: ValidateGitignoreBlockSuccessReturn is a member of ValidateGitignoreBlockReturn. */
test("ValidateGitignoreBlockSuccessReturn is a member of ValidateGitignoreBlockReturn", () => {
  const success: ValidateGitignoreBlockSuccessReturn = {
    ok: true,
    value: {
      managedBlock: "dist/",
      startLineIndex: 0,
      endLineIndex: 2,
    },
  };
  const result: ValidateGitignoreBlockReturn = success;
  assert.strictEqual(result, success);
}); // ValidateGitignoreBlockSuccessReturn is a member of ValidateGitignoreBlockReturn

/** Contract: ValidateGitignoreBlockErrorReturn is a member of ValidateGitignoreBlockReturn. */
test("ValidateGitignoreBlockErrorReturn is a member of ValidateGitignoreBlockReturn", () => {
  const error: ValidateGitignoreBlockErrorReturn = {
    ok: false,
    error: {
      disposition: "valueRefusal",
      reason: "missingMarkers",
      message: "Missing managed markers.",
    },
  };
  const result: ValidateGitignoreBlockReturn = error;
  assert.strictEqual(result, error);
}); // ValidateGitignoreBlockErrorReturn is a member of ValidateGitignoreBlockReturn

/** Contract: ValidateGitignoreBlockFn deps parameter has an empty required key surface. */
test("ValidateGitignoreBlockFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<ValidateGitignoreBlockFn>[0], true> =
    {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ValidateGitignoreBlockFn has the required deps surface

/** Contract: ValidateGitignoreBlockFn params parameter has an empty required key surface. */
test("ValidateGitignoreBlockFn has the required params surface", () => {
  const surface: Record<keyof Parameters<ValidateGitignoreBlockFn>[1], true> =
    {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // ValidateGitignoreBlockFn has the required params surface

/** Contract: ValidateGitignoreBlockFn payload parameter admits untrusted input. */
test("ValidateGitignoreBlockFn payload parameter admits untrusted input", () => {
  const untrusted: Parameters<ValidateGitignoreBlockFn>[2] = 42;
  assert.strictEqual(untrusted, 42);
}); // ValidateGitignoreBlockFn payload parameter admits untrusted input

/** Contract: ValidateGitignoreBlockFn declared return admits its success arm. */
test("ValidateGitignoreBlockFn returns its declared success type", () => {
  const success: ValidateGitignoreBlockSuccessReturn = {
    ok: true,
    value: {
      managedBlock: "dist/",
      startLineIndex: 0,
      endLineIndex: 2,
    },
  };
  const returned: ReturnType<ValidateGitignoreBlockFn> = success;
  const declared: ValidateGitignoreBlockReturn = returned;
  assert.strictEqual(declared, success);
}); // ValidateGitignoreBlockFn returns its declared success type

/** Contract: ValidateGitignoreBlockFn declared return admits its error arm. */
test("ValidateGitignoreBlockFn returns its declared error type", () => {
  const error: ValidateGitignoreBlockErrorReturn = {
    ok: false,
    error: {
      disposition: "valueRefusal",
      reason: "invertedMarkers",
      message: "Inverted markers.",
    },
  };
  const returned: ReturnType<ValidateGitignoreBlockFn> = error;
  const declared: ValidateGitignoreBlockReturn = returned;
  assert.strictEqual(declared, error);
}); // ValidateGitignoreBlockFn returns its declared error type
