import { isStandardsCorpusManifest } from "../corpusManifest/corpusManifest.guard.ts";
import type {
  CreateStandardsCorpusPortDeps,
  CreateStandardsCorpusPortParams,
  CreateStandardsCorpusPortPayload,
  GetStandardsCorpusInventoryParams,
  GetStandardsCorpusInventoryPayload,
  StandardsCorpusInventory,
  StandardsCorpusPort,
} from "./standardsCorpusPort.interface.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFieldlessObject(
  value: unknown,
): value is Readonly<Record<string, never>> {
  return isRecord(value) && Object.keys(value).length === 0;
}

export function isCreateStandardsCorpusPortDeps(
  value: unknown,
): value is CreateStandardsCorpusPortDeps {
  return isFieldlessObject(value);
}

export function isCreateStandardsCorpusPortParams(
  value: unknown,
): value is CreateStandardsCorpusPortParams {
  return isFieldlessObject(value);
}

export function isCreateStandardsCorpusPortPayload(
  value: unknown,
): value is CreateStandardsCorpusPortPayload {
  return isFieldlessObject(value);
}

export function isGetStandardsCorpusInventoryParams(
  value: unknown,
): value is GetStandardsCorpusInventoryParams {
  return isFieldlessObject(value);
}

export function isGetStandardsCorpusInventoryPayload(
  value: unknown,
): value is GetStandardsCorpusInventoryPayload {
  return isFieldlessObject(value);
}

export function isStandardsCorpusInventory(
  value: unknown,
): value is StandardsCorpusInventory {
  return isStandardsCorpusManifest(value);
}

export function isStandardsCorpusPort(
  value: unknown,
): value is StandardsCorpusPort {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["getInventory"] === "function";
}
