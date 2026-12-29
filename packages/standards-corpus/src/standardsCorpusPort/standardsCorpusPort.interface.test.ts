import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  CreateStandardsCorpusPortDeps,
  CreateStandardsCorpusPortFn,
  CreateStandardsCorpusPortParams,
  CreateStandardsCorpusPortPayload,
  CreateStandardsCorpusPortReturn,
  GetStandardsCorpusInventoryFn,
  GetStandardsCorpusInventoryParams,
  GetStandardsCorpusInventoryPayload,
  StandardsCorpusInventory,
  StandardsCorpusPort,
} from "./standardsCorpusPort.interface.ts";

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03, REQ-M1-STD-04, REQ-M1-STD-05
 * Contract: StandardsCorpusInventory has the exact four-property key surface for the Class A standards corpus inventory.
 */
test("StandardsCorpusInventory has the required surface", () => {
  const surface: Record<keyof StandardsCorpusInventory, true> = {
    corpusRootPrefix: true,
    item04Amendments: true,
    layerBoundaryRule: true,
    limit03Invariants: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StandardsCorpusInventory has the required surface

/**
 * Covers: REQ-M1-STD-05, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * Contract: GetStandardsCorpusInventoryFn takes fieldless GetStandardsCorpusInventoryParams and GetStandardsCorpusInventoryPayload and synchronously returns StandardsCorpusInventory.
 */
test("GetStandardsCorpusInventoryFn has the required parameter and return surfaces", () => {
  const paramsSurface: Record<
    keyof Parameters<GetStandardsCorpusInventoryFn>[0],
    true
  > = {};
  const declaredParams: Record<keyof GetStandardsCorpusInventoryParams, true> =
    paramsSurface;
  const payloadSurface: Record<
    keyof Parameters<GetStandardsCorpusInventoryFn>[1],
    true
  > = {};
  const declaredPayload: Record<
    keyof GetStandardsCorpusInventoryPayload,
    true
  > = payloadSurface;
  const returnSurface: Record<
    keyof ReturnType<GetStandardsCorpusInventoryFn>,
    true
  > = {
    corpusRootPrefix: true,
    item04Amendments: true,
    layerBoundaryRule: true,
    limit03Invariants: true,
  };
  const declaredReturn: Record<keyof StandardsCorpusInventory, true> =
    returnSurface;

  assert.equal(Object.keys(declaredParams).length, 0);
  assert.equal(Object.keys(declaredPayload).length, 0);
  assert.equal(Object.keys(declaredReturn).length, 4);
}); // GetStandardsCorpusInventoryFn has the required parameter and return surfaces

/**
 * Covers: REQ-M1-STD-05, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * Contract: StandardsCorpusPort has the exact required key surface exposing getInventory.
 */
test("StandardsCorpusPort has the required surface", () => {
  const surface: Record<keyof StandardsCorpusPort, true> = {
    getInventory: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // StandardsCorpusPort has the required surface

/**
 * Covers: REQ-M1-STD-05, BRANCH-CREATE-STANDARDS-CORPUS-PORT
 * Contract: CreateStandardsCorpusPortFn takes fieldless CreateStandardsCorpusPortDeps, CreateStandardsCorpusPortParams, and CreateStandardsCorpusPortPayload and synchronously returns CreateStandardsCorpusPortReturn (StandardsCorpusPort).
 */
test("CreateStandardsCorpusPortFn has the required parameter and return surfaces", () => {
  const depsSurface: Record<
    keyof Parameters<CreateStandardsCorpusPortFn>[0],
    true
  > = {};
  const declaredDeps: Record<keyof CreateStandardsCorpusPortDeps, true> =
    depsSurface;
  const paramsSurface: Record<
    keyof Parameters<CreateStandardsCorpusPortFn>[1],
    true
  > = {};
  const declaredParams: Record<keyof CreateStandardsCorpusPortParams, true> =
    paramsSurface;
  const payloadSurface: Record<
    keyof Parameters<CreateStandardsCorpusPortFn>[2],
    true
  > = {};
  const declaredPayload: Record<keyof CreateStandardsCorpusPortPayload, true> =
    payloadSurface;
  const returnSurface: Record<
    keyof ReturnType<CreateStandardsCorpusPortFn>,
    true
  > = {
    getInventory: true,
  };
  const declaredReturn: Record<keyof CreateStandardsCorpusPortReturn, true> =
    returnSurface;
  const portSurface: Record<keyof StandardsCorpusPort, true> = declaredReturn;

  assert.equal(Object.keys(declaredDeps).length, 0);
  assert.equal(Object.keys(declaredParams).length, 0);
  assert.equal(Object.keys(declaredPayload).length, 0);
  assert.equal(Object.keys(portSurface).length, 1);
}); // CreateStandardsCorpusPortFn has the required parameter and return surfaces
