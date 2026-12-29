import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConsumerLifecycleRefusalError,
  buildConsumerUpdateSuccessOutcome,
  buildInvalidConsumerLifecycleSamples,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import {
  isConsumerUpdateEngineDeps,
  isConsumerUpdateEngineParams,
  isConsumerUpdateEnginePayload,
  isConsumerUpdateEngineReturn,
  isRunConsumerUpdateFn,
} from "./consumerUpdateEngine.guard.ts";
import {
  buildConsumerUpdateEngineDeps,
  buildConsumerUpdateEngineParams,
  buildConsumerUpdateEnginePayload,
} from "./consumerUpdateEngine.mock.ts";
import { runConsumerUpdate } from "./consumerUpdateEngine.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-03 | Contract: consumerUpdateEngine guards narrow deps, params, payload, return, and fn without throwing. */
test("consumerUpdateEngine guards accept valid inputs and reject malformed samples", () => {
  const deps = buildConsumerUpdateEngineDeps();
  const params = buildConsumerUpdateEngineParams();
  const payload = buildConsumerUpdateEnginePayload();

  assert.strictEqual(isConsumerUpdateEngineDeps(deps), true);
  assert.strictEqual(isConsumerUpdateEngineParams(params), true);
  assert.strictEqual(isConsumerUpdateEngineParams({ extra: 1 }), false);
  assert.strictEqual(isConsumerUpdateEnginePayload(payload), true);
  assert.strictEqual(
    isConsumerUpdateEngineReturn(buildConsumerUpdateSuccessOutcome()),
    true,
  );
  assert.strictEqual(
    isConsumerUpdateEngineReturn(buildConsumerLifecycleRefusalError()),
    true,
  );
  assert.strictEqual(isRunConsumerUpdateFn(runConsumerUpdate), true);
  assert.strictEqual(isRunConsumerUpdateFn(null), false);

  for (const invalid of buildInvalidConsumerLifecycleSamples()) {
    assert.strictEqual(isConsumerUpdateEngineDeps(invalid), false);
    assert.strictEqual(isConsumerUpdateEnginePayload(invalid), false);
    assert.strictEqual(isConsumerUpdateEngineReturn(invalid), false);
  }
}); // consumerUpdateEngine guards accept valid inputs and reject malformed samples
