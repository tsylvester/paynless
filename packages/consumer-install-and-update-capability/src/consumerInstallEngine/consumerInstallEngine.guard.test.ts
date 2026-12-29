import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConsumerInstallSuccessOutcome,
  buildConsumerLifecycleRefusalError,
  buildInvalidConsumerLifecycleSamples,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import {
  isConsumerInstallEngineDeps,
  isConsumerInstallEngineParams,
  isConsumerInstallEnginePayload,
  isConsumerInstallEngineReturn,
  isRunConsumerInstallFn,
} from "./consumerInstallEngine.guard.ts";
import {
  buildConsumerInstallEngineDeps,
  buildConsumerInstallEngineParams,
  buildConsumerInstallEnginePayload,
} from "./consumerInstallEngine.mock.ts";
import { runConsumerInstall } from "./consumerInstallEngine.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02 | Contract: consumerInstallEngine guards narrow deps, params, payload, return, and fn without throwing. */
test("consumerInstallEngine guards accept valid inputs and reject malformed samples", () => {
  const deps = buildConsumerInstallEngineDeps();
  const params = buildConsumerInstallEngineParams();
  const payload = buildConsumerInstallEnginePayload();

  assert.strictEqual(isConsumerInstallEngineDeps(deps), true);
  assert.strictEqual(isConsumerInstallEngineParams(params), true);
  assert.strictEqual(isConsumerInstallEngineParams({ extra: 1 }), false);
  assert.strictEqual(isConsumerInstallEnginePayload(payload), true);
  assert.strictEqual(
    isConsumerInstallEngineReturn(buildConsumerInstallSuccessOutcome()),
    true,
  );
  assert.strictEqual(
    isConsumerInstallEngineReturn(buildConsumerLifecycleRefusalError()),
    true,
  );
  assert.strictEqual(isRunConsumerInstallFn(runConsumerInstall), true);
  assert.strictEqual(isRunConsumerInstallFn("not-a-fn"), false);

  for (const invalid of buildInvalidConsumerLifecycleSamples()) {
    assert.strictEqual(isConsumerInstallEngineDeps(invalid), false);
    assert.strictEqual(isConsumerInstallEnginePayload(invalid), false);
    assert.strictEqual(isConsumerInstallEngineReturn(invalid), false);
  }
}); // consumerInstallEngine guards accept valid inputs and reject malformed samples
