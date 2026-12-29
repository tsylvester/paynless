import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ConsumerUpdateEngineDeps,
  ConsumerUpdateEngineParams,
  ConsumerUpdateEnginePayload,
  ConsumerUpdateEngineReturn,
  RunConsumerUpdateFn,
} from "./consumerUpdateEngine.interface.ts";
import {
  buildConsumerUpdateEngineDeps,
  buildConsumerUpdateEnginePayload,
} from "./consumerUpdateEngine.mock.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-03, REQ-M4-CIU-04, REQ-M4-CIU-05 | Contract: consumerUpdateEngine four-slot signature and return union align with interface types. */
test("consumerUpdateEngine interface types satisfy four-slot signature contract", async () => {
  const deps: ConsumerUpdateEngineDeps = buildConsumerUpdateEngineDeps();
  const params: ConsumerUpdateEngineParams = {};
  const payload: ConsumerUpdateEnginePayload =
    buildConsumerUpdateEnginePayload();
  const fn: RunConsumerUpdateFn = async () => ({
    disposition: "valueRefusal",
    detail: "invalid-input",
    path: "payload",
    message: "stub",
  });
  const outcome: ConsumerUpdateEngineReturn = await fn(deps, params, payload);
  assert.strictEqual("disposition" in outcome, true);
}); // consumerUpdateEngine interface types satisfy four-slot signature contract
