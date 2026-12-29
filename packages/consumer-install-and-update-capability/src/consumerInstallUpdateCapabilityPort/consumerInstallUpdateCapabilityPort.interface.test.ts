import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ConsumerInstallUpdateCapabilityPort,
  ConsumerInstallUpdateCapabilityPortDeps,
  CreateConsumerInstallUpdateCapabilityPortFn,
  InstallConsumerFn,
  InstallConsumerParams,
  InstallConsumerReturn,
  UpdateConsumerFn,
  UpdateConsumerParams,
  UpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.interface.ts";
import {
  buildConsumerInstallUpdateCapabilityPortDeps,
  buildConsumerInstallUpdateCapabilityPortMock,
} from "./consumerInstallUpdateCapabilityPort.mock.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-06 | Contract: ConsumerInstallUpdateCapabilityPort interface and factory types align. */
test("consumerInstallUpdateCapabilityPort interface types satisfy port boundary contract", async () => {
  const deps: ConsumerInstallUpdateCapabilityPortDeps =
    buildConsumerInstallUpdateCapabilityPortDeps();
  const factory: CreateConsumerInstallUpdateCapabilityPortFn = () =>
    buildConsumerInstallUpdateCapabilityPortMock();
  const port: ConsumerInstallUpdateCapabilityPort = factory(deps);

  const installParams: InstallConsumerParams = {};
  const updateParams: UpdateConsumerParams = {};
  const installFn: InstallConsumerFn = port.installConsumer;
  const updateFn: UpdateConsumerFn = port.updateConsumer;

  const installRet: InstallConsumerReturn = await installFn(installParams, {
    payloadSource: { kind: "directory", relativeDirPath: "payload" },
  });
  const updateRet: UpdateConsumerReturn = await updateFn(updateParams, {
    payloadSource: { kind: "directory", relativeDirPath: "payload" },
  });

  assert.strictEqual("status" in installRet, true);
  assert.strictEqual("status" in updateRet, true);
}); // consumerInstallUpdateCapabilityPort interface types satisfy port boundary contract
