import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConsumerVerifyDriftOutcome,
  buildConsumerVerifyRefusalError,
  buildConsumerVerifySchemaRefusalOutcome,
} from "../consumerVerifyTypes/consumerVerifyTypes.mock.ts";
import {
  isConsumerVerifyCapabilityPort,
  isConsumerVerifyCapabilityPortDeps,
  isCreateConsumerVerifyCapabilityPortFn,
  isVerifyConsumerFn,
  isVerifyConsumerParams,
  isVerifyConsumerPayload,
  isVerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.guard.ts";
import {
  buildConsumerVerifyCapabilityPort,
  buildConsumerVerifyCapabilityPortDeps,
  buildVerifyConsumerParams,
  buildVerifyConsumerPayload,
  buildVerifyConsumerReturn,
  invalidateConsumerVerifyCapabilityPort,
  invalidateConsumerVerifyCapabilityPortDeps,
  mockCreateConsumerVerifyCapabilityPort,
  mockVerifyConsumer,
} from "./consumerVerifyCapabilityPort.mock.ts";

/** Covers: REQ-M4-CVC-05 | Contract: isConsumerVerifyCapabilityPortDeps validates all four injected ports. */
test("isConsumerVerifyCapabilityPortDeps validates all four injected ports", () => {
  assert(
    isConsumerVerifyCapabilityPortDeps(buildConsumerVerifyCapabilityPortDeps()),
  );
  for (const invalid of [null, undefined, 1, "x", []]) {
    assert(!isConsumerVerifyCapabilityPortDeps(invalid));
  }
  assert(
    !isConsumerVerifyCapabilityPortDeps(
      invalidateConsumerVerifyCapabilityPortDeps({ filesystemPort: null }),
    ),
  );
  assert(
    !isConsumerVerifyCapabilityPortDeps(
      invalidateConsumerVerifyCapabilityPortDeps({ pathTaxonomyPort: {} }),
    ),
  );
}); // isConsumerVerifyCapabilityPortDeps validates all four injected ports

/** Covers: REQ-M4-CVC-05 | Contract: params and payload guards enforce fieldless plain objects. */
test("isVerifyConsumerParams and isVerifyConsumerPayload enforce fieldless plain objects", () => {
  assert(isVerifyConsumerParams(buildVerifyConsumerParams()));
  assert(isVerifyConsumerPayload(buildVerifyConsumerPayload()));
  for (const invalid of [null, undefined, 1, "x", [], { extra: 1 }]) {
    assert(!isVerifyConsumerParams(invalid));
    assert(!isVerifyConsumerPayload(invalid));
  }
}); // isVerifyConsumerParams and isVerifyConsumerPayload enforce fieldless plain objects

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: return, port, and factory guards validate all arms and reject malformed values. */
test("isVerifyConsumerReturn, isConsumerVerifyCapabilityPort, and factory guards validate values", () => {
  assert(isVerifyConsumerReturn(buildVerifyConsumerReturn()));
  assert(isVerifyConsumerReturn(buildConsumerVerifySchemaRefusalOutcome()));
  assert(isVerifyConsumerReturn(buildConsumerVerifyDriftOutcome()));
  assert(isVerifyConsumerReturn(buildConsumerVerifyRefusalError()));
  assert(!isVerifyConsumerReturn({ status: "unknown" }));

  assert(isVerifyConsumerFn(mockVerifyConsumer));
  assert(!isVerifyConsumerFn("not-a-fn"));

  assert(isConsumerVerifyCapabilityPort(buildConsumerVerifyCapabilityPort()));
  assert(
    !isConsumerVerifyCapabilityPort(
      invalidateConsumerVerifyCapabilityPort({ verifyConsumer: "bad" }),
    ),
  );
  assert(
    isCreateConsumerVerifyCapabilityPortFn(
      mockCreateConsumerVerifyCapabilityPort,
    ),
  );
  assert(!isCreateConsumerVerifyCapabilityPortFn(null));
}); // isVerifyConsumerReturn, isConsumerVerifyCapabilityPort, and factory guards validate values
