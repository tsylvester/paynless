import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ConsumerVerifyCapabilityPort,
  ConsumerVerifyCapabilityPortDeps,
  CreateConsumerVerifyCapabilityPortFn,
  VerifyConsumerFn,
  VerifyConsumerParams,
  VerifyConsumerPayload,
  VerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.interface.ts";

/** Covers: REQ-M4-CVC-05 | Contract: ConsumerVerifyCapabilityPortDeps requires the four injected ports. */
test("ConsumerVerifyCapabilityPortDeps has the four required port keys", () => {
  const surface: Record<keyof ConsumerVerifyCapabilityPortDeps, true> = {
    pathTaxonomyPort: true,
    digestAndFragmentPort: true,
    harnessSchemaGuardPort: true,
    filesystemPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // ConsumerVerifyCapabilityPortDeps has the four required port keys

/** Covers: REQ-M4-CVC-05 | Contract: VerifyConsumerParams and VerifyConsumerPayload are fieldless objects. */
test("VerifyConsumerParams and VerifyConsumerPayload are fieldless", () => {
  const params: VerifyConsumerParams = {};
  const payload: VerifyConsumerPayload = {};
  assert.strictEqual(Object.keys(params).length, 0);
  assert.strictEqual(Object.keys(payload).length, 0);
}); // VerifyConsumerParams and VerifyConsumerPayload are fieldless

/** Covers: REQ-M4-CVC-05 | Contract: ConsumerVerifyCapabilityPort exposes verifyConsumer and CreateConsumerVerifyCapabilityPortFn binds deps. */
test("ConsumerVerifyCapabilityPort exposes verifyConsumer", () => {
  const verifyConsumer: VerifyConsumerFn =
    async (): Promise<VerifyConsumerReturn> => ({
      status: "conformant",
      exitCode: 0,
      report: { targetRoot: "/workspace/consumer", findings: [] },
    });
  const factory: CreateConsumerVerifyCapabilityPortFn = () => ({
    verifyConsumer,
  });
  const surface: Record<keyof ConsumerVerifyCapabilityPort, true> = {
    verifyConsumer: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
  assert.strictEqual(typeof factory, "function");
}); // ConsumerVerifyCapabilityPort exposes verifyConsumer
