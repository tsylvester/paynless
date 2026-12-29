import {
  isConsumerInstallOutcome,
  isConsumerLifecycleRefusalError,
  isConsumerUpdateOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import { isConsumerUpdateEngineDeps } from "../consumerUpdateEngine/consumerUpdateEngine.guard.ts";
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

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runtime type guard for {@link ConsumerInstallUpdateCapabilityPortDeps}. */
export function isConsumerInstallUpdateCapabilityPortDeps(
  value: unknown,
): value is ConsumerInstallUpdateCapabilityPortDeps {
  return isConsumerUpdateEngineDeps(value);
}

/** Runtime type guard for {@link InstallConsumerParams}. */
export function isInstallConsumerParams(
  value: unknown,
): value is InstallConsumerParams {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for {@link UpdateConsumerParams}. */
export function isUpdateConsumerParams(
  value: unknown,
): value is UpdateConsumerParams {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for {@link InstallConsumerReturn}. */
export function isInstallConsumerReturn(
  value: unknown,
): value is InstallConsumerReturn {
  return (
    isConsumerInstallOutcome(value) || isConsumerLifecycleRefusalError(value)
  );
}

/** Runtime type guard for {@link UpdateConsumerReturn}. */
export function isUpdateConsumerReturn(
  value: unknown,
): value is UpdateConsumerReturn {
  return (
    isConsumerUpdateOutcome(value) || isConsumerLifecycleRefusalError(value)
  );
}

/** Runtime type guard for {@link InstallConsumerFn}. */
export function isInstallConsumerFn(
  value: unknown,
): value is InstallConsumerFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link UpdateConsumerFn}. */
export function isUpdateConsumerFn(value: unknown): value is UpdateConsumerFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link ConsumerInstallUpdateCapabilityPort}. */
export function isConsumerInstallUpdateCapabilityPort(
  value: unknown,
): value is ConsumerInstallUpdateCapabilityPort {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isInstallConsumerFn(value["installConsumer"]) &&
    isUpdateConsumerFn(value["updateConsumer"])
  );
}

/** Runtime type guard for {@link CreateConsumerInstallUpdateCapabilityPortFn}. */
export function isCreateConsumerInstallUpdateCapabilityPortFn(
  value: unknown,
): value is CreateConsumerInstallUpdateCapabilityPortFn {
  return typeof value === "function";
}
