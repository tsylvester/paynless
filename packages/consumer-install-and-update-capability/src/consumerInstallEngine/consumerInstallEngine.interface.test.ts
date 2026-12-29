import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ConsumerInstallEngineDeps,
  ConsumerInstallEngineParams,
  ConsumerInstallEnginePayload,
  ConsumerInstallEngineReturn,
  RunConsumerInstallFn,
} from "./consumerInstallEngine.interface.ts";
import {
  buildConsumerInstallEngineDeps,
  buildConsumerInstallEnginePayload,
} from "./consumerInstallEngine.mock.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-02, REQ-M4-CIU-04, REQ-M4-CIU-05 | Contract: consumerInstallEngine four-slot signature and return union align with interface types. */
test("consumerInstallEngine interface types satisfy four-slot signature contract", async () => {
  const deps: ConsumerInstallEngineDeps = buildConsumerInstallEngineDeps();
  const params: ConsumerInstallEngineParams = {};
  const payload: ConsumerInstallEnginePayload =
    buildConsumerInstallEnginePayload();
  const fn: RunConsumerInstallFn = async () => ({
    disposition: "valueRefusal",
    detail: "invalid-input",
    path: "payload",
    message: "stub",
  });
  const outcome: ConsumerInstallEngineReturn = await fn(deps, params, payload);
  assert.strictEqual("disposition" in outcome, true);
}); // consumerInstallEngine interface types satisfy four-slot signature contract
