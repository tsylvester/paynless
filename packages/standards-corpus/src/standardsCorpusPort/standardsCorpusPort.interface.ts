import {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
} from "../corpusManifest/corpusManifest.interface.ts";
import type {
  Item04AmendedFilePath,
  Item04AmendmentEntry,
  Item04AmendmentRequirementId,
  LayerBoundaryRule,
  LayerRankName,
  Limit03InvariantEntry,
  Limit03InvariantId,
  Limit03InvariantTopicPath,
} from "../corpusManifest/corpusManifest.interface.ts";

export {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
};

export type {
  Item04AmendedFilePath,
  Item04AmendmentEntry,
  Item04AmendmentRequirementId,
  LayerBoundaryRule,
  LayerRankName,
  Limit03InvariantEntry,
  Limit03InvariantId,
  Limit03InvariantTopicPath,
};

/**
 * Immutable single-source-of-truth inventory of the Paynless Class A standards
 * corpus (`docs/agents/**`), the four scoped `ITEM-04` amended standards files,
 * the `Layer boundary` rule contract, and the eleven preserved `LIMIT-03`
 * engineering invariants over `EXISTING-01` (`REQ-M1-STD-01` through
 * `REQ-M1-STD-05`).
 */
export interface StandardsCorpusInventory {
  readonly corpusRootPrefix: "docs/agents/";
  readonly item04Amendments: readonly Item04AmendmentEntry[];
  readonly layerBoundaryRule: LayerBoundaryRule;
  readonly limit03Invariants: readonly Limit03InvariantEntry[];
}

/**
 * Fieldless call parameters for `StandardsCorpusPort.getInventory`.
 */
export type GetStandardsCorpusInventoryParams = Readonly<Record<string, never>>;

/**
 * Fieldless call payload for `StandardsCorpusPort.getInventory`.
 */
export type GetStandardsCorpusInventoryPayload = Readonly<
  Record<string, never>
>;

/**
 * Synchronous, infallible port operation returning the immutable
 * `StandardsCorpusInventory` product directly.
 */
export type GetStandardsCorpusInventoryFn = (
  params: GetStandardsCorpusInventoryParams,
  payload: GetStandardsCorpusInventoryPayload,
) => StandardsCorpusInventory;

/**
 * Dynamically dispatchable port contract exposing the Paynless Class A
 * standards corpus inventory to downstream verifiers (`self-verify-capability`)
 * and stagers (`dist-package-stager`).
 */
export interface StandardsCorpusPort {
  readonly getInventory: GetStandardsCorpusInventoryFn;
}

/**
 * Fieldless collaborator dependencies for `createStandardsCorpusPort`.
 */
export type CreateStandardsCorpusPortDeps = Readonly<Record<string, never>>;

/**
 * Fieldless configuration parameters for `createStandardsCorpusPort`.
 */
export type CreateStandardsCorpusPortParams = Readonly<Record<string, never>>;

/**
 * Fieldless invocation payload for `createStandardsCorpusPort`.
 */
export type CreateStandardsCorpusPortPayload = Readonly<Record<string, never>>;

/**
 * Direct return type for `createStandardsCorpusPort`.
 */
export type CreateStandardsCorpusPortReturn = StandardsCorpusPort;

/**
 * Four-slot standalone factory signature constructing a synchronous, infallible
 * `StandardsCorpusPort`.
 */
export type CreateStandardsCorpusPortFn = (
  deps: CreateStandardsCorpusPortDeps,
  params: CreateStandardsCorpusPortParams,
  payload: CreateStandardsCorpusPortPayload,
) => CreateStandardsCorpusPortReturn;
