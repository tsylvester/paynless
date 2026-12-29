import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import {
  isConsumerVerifyOutcome,
  isConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import type {
  ConsumerVerifyCapabilityPort,
  ConsumerVerifyCapabilityPortDeps,
  CreateConsumerVerifyCapabilityPortFn,
  VerifyConsumerFn,
  VerifyConsumerParams,
  VerifyConsumerPayload,
  VerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.interface.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link ConsumerVerifyCapabilityPortDeps}.
 */
export function isConsumerVerifyCapabilityPortDeps(
  value: unknown,
): value is ConsumerVerifyCapabilityPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isPathTaxonomyPort(value["pathTaxonomyPort"]) &&
    isDigestAndFragmentPort(value["digestAndFragmentPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"]) &&
    isFilesystemPort(value["filesystemPort"])
  );
}

/**
 * Runtime type guard for {@link VerifyConsumerParams}.
 */
export function isVerifyConsumerParams(
  value: unknown,
): value is VerifyConsumerParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link VerifyConsumerPayload}.
 */
export function isVerifyConsumerPayload(
  value: unknown,
): value is VerifyConsumerPayload {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link VerifyConsumerReturn}.
 */
export function isVerifyConsumerReturn(
  value: unknown,
): value is VerifyConsumerReturn {
  return isConsumerVerifyOutcome(value) || isConsumerVerifyRefusalError(value);
}

/**
 * Runtime type guard for {@link VerifyConsumerFn}.
 */
export function isVerifyConsumerFn(value: unknown): value is VerifyConsumerFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link ConsumerVerifyCapabilityPort}.
 */
export function isConsumerVerifyCapabilityPort(
  value: unknown,
): value is ConsumerVerifyCapabilityPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return isVerifyConsumerFn(value["verifyConsumer"]);
}

/**
 * Runtime type guard for {@link CreateConsumerVerifyCapabilityPortFn}.
 */
export function isCreateConsumerVerifyCapabilityPortFn(
  value: unknown,
): value is CreateConsumerVerifyCapabilityPortFn {
  return typeof value === "function";
}
