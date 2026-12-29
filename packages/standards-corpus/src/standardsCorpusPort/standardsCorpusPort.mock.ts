import { buildStandardsCorpusManifest } from "../corpusManifest/corpusManifest.mock.ts";
import type {
  CreateStandardsCorpusPortDeps,
  CreateStandardsCorpusPortFn,
  CreateStandardsCorpusPortParams,
  CreateStandardsCorpusPortPayload,
  GetStandardsCorpusInventoryFn,
  GetStandardsCorpusInventoryParams,
  GetStandardsCorpusInventoryPayload,
  StandardsCorpusInventory,
  StandardsCorpusPort,
} from "./standardsCorpusPort.interface.ts";

export type StandardsCorpusInventoryOverrides =
  Partial<StandardsCorpusInventory>;

export function buildStandardsCorpusInventory(
  overrides?: StandardsCorpusInventoryOverrides,
): StandardsCorpusInventory {
  const base: StandardsCorpusInventory = buildStandardsCorpusManifest();
  return overrides ? { ...base, ...overrides } : base;
}

export type StandardsCorpusInventoryCorruptions = {
  [K in keyof StandardsCorpusInventory]?: unknown;
};

export function invalidateStandardsCorpusInventory(
  corruptions: StandardsCorpusInventoryCorruptions,
): unknown {
  return { ...buildStandardsCorpusInventory(), ...corruptions };
}

export function buildGetStandardsCorpusInventoryParams(): GetStandardsCorpusInventoryParams {
  return {};
}

export function buildGetStandardsCorpusInventoryPayload(): GetStandardsCorpusInventoryPayload {
  return {};
}

export function buildCreateStandardsCorpusPortDeps(): CreateStandardsCorpusPortDeps {
  return {};
}

export function buildCreateStandardsCorpusPortParams(): CreateStandardsCorpusPortParams {
  return {};
}

export function buildCreateStandardsCorpusPortPayload(): CreateStandardsCorpusPortPayload {
  return {};
}

export const mockGetStandardsCorpusInventory: GetStandardsCorpusInventoryFn =
  () => {
    return buildStandardsCorpusInventory();
  };

export type StandardsCorpusPortOverrides = Partial<StandardsCorpusPort>;

export function buildStandardsCorpusPort(
  overrides?: StandardsCorpusPortOverrides,
): StandardsCorpusPort {
  const base: StandardsCorpusPort = {
    getInventory: mockGetStandardsCorpusInventory,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type StandardsCorpusPortCorruptions = {
  [K in keyof StandardsCorpusPort]?: unknown;
};

export function invalidateStandardsCorpusPort(
  corruptions: StandardsCorpusPortCorruptions,
): unknown {
  return { ...buildStandardsCorpusPort(), ...corruptions };
}

export const mockCreateStandardsCorpusPort: CreateStandardsCorpusPortFn =
  () => {
    return buildStandardsCorpusPort();
  };
