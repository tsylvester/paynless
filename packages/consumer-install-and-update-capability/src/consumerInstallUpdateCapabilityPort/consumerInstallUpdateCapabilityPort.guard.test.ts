import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConsumerInstallSuccessOutcome,
  buildConsumerLifecycleRefusalError,
  buildConsumerUpdateSuccessOutcome,
  buildInvalidConsumerLifecycleSamples,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import {
  isConsumerInstallUpdateCapabilityPort,
  isConsumerInstallUpdateCapabilityPortDeps,
  isCreateConsumerInstallUpdateCapabilityPortFn,
  isInstallConsumerFn,
  isInstallConsumerParams,
  isInstallConsumerReturn,
  isUpdateConsumerFn,
  isUpdateConsumerParams,
  isUpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.guard.ts";
import {
  buildConsumerInstallUpdateCapabilityPortDeps,
  buildConsumerInstallUpdateCapabilityPortMock,
} from "./consumerInstallUpdateCapabilityPort.mock.ts";
import { createConsumerInstallUpdateCapabilityPort } from "./consumerInstallUpdateCapabilityPort.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-06 | Contract: consumerInstallUpdateCapabilityPort guards accept valid handles and reject malformed samples. */
test("consumerInstallUpdateCapabilityPort guards accept valid values and reject malformed inputs", () => {
  const deps = buildConsumerInstallUpdateCapabilityPortDeps();
  const mockPort = buildConsumerInstallUpdateCapabilityPortMock();

  assert.strictEqual(isConsumerInstallUpdateCapabilityPortDeps(deps), true);
  assert.strictEqual(isInstallConsumerParams({}), true);
  assert.strictEqual(isInstallConsumerParams({ a: 1 }), false);
  assert.strictEqual(isUpdateConsumerParams({}), true);
  assert.strictEqual(isUpdateConsumerParams({ a: 1 }), false);
  assert.strictEqual(
    isInstallConsumerReturn(buildConsumerInstallSuccessOutcome()),
    true,
  );
  assert.strictEqual(
    isInstallConsumerReturn(buildConsumerLifecycleRefusalError()),
    true,
  );
  assert.strictEqual(
    isUpdateConsumerReturn(buildConsumerUpdateSuccessOutcome()),
    true,
  );
  assert.strictEqual(
    isUpdateConsumerReturn(buildConsumerLifecycleRefusalError()),
    true,
  );
  assert.strictEqual(isInstallConsumerFn(mockPort.installConsumer), true);
  assert.strictEqual(isUpdateConsumerFn(mockPort.updateConsumer), true);
  assert.strictEqual(isConsumerInstallUpdateCapabilityPort(mockPort), true);
  assert.strictEqual(
    isCreateConsumerInstallUpdateCapabilityPortFn(
      createConsumerInstallUpdateCapabilityPort,
    ),
    true,
  );

  for (const invalid of buildInvalidConsumerLifecycleSamples()) {
    assert.strictEqual(
      isConsumerInstallUpdateCapabilityPortDeps(invalid),
      false,
    );
    assert.strictEqual(isConsumerInstallUpdateCapabilityPort(invalid), false);
    assert.strictEqual(isInstallConsumerReturn(invalid), false);
    assert.strictEqual(isUpdateConsumerReturn(invalid), false);
  }
}); // consumerInstallUpdateCapabilityPort guards accept valid values and reject malformed inputs
