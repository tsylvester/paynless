import {
  buildConsumerInstallSuccessOutcome,
  buildConsumerUpdateSuccessOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.mock.ts";
import { buildConsumerUpdateEngineDeps } from "../consumerUpdateEngine/consumerUpdateEngine.mock.ts";
import type {
  ConsumerInstallUpdateCapabilityPort,
  ConsumerInstallUpdateCapabilityPortDeps,
  InstallConsumerReturn,
  UpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.interface.ts";

/**
 * Owned-object builder for {@link ConsumerInstallUpdateCapabilityPortDeps}.
 */
export function buildConsumerInstallUpdateCapabilityPortDeps(
  overrides?: Partial<ConsumerInstallUpdateCapabilityPortDeps>,
): ConsumerInstallUpdateCapabilityPortDeps {
  return buildConsumerUpdateEngineDeps(overrides);
}

/**
 * Function-mock builder for {@link ConsumerInstallUpdateCapabilityPort}.
 */
export function buildConsumerInstallUpdateCapabilityPortMock(overrides?: {
  readonly installReturn?: InstallConsumerReturn;
  readonly updateReturn?: UpdateConsumerReturn;
}): ConsumerInstallUpdateCapabilityPort {
  const installResult: InstallConsumerReturn =
    overrides?.installReturn ?? buildConsumerInstallSuccessOutcome();
  const updateResult: UpdateConsumerReturn =
    overrides?.updateReturn ?? buildConsumerUpdateSuccessOutcome();
  return Object.freeze({
    installConsumer: async () => installResult,
    updateConsumer: async () => updateResult,
  });
}
