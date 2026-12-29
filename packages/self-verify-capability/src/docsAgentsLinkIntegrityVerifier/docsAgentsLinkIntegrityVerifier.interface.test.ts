import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { SelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import type {
  VerifyDocsAgentsLinkIntegrityDeps,
  VerifyDocsAgentsLinkIntegrityFn,
  VerifyDocsAgentsLinkIntegrityParams,
  VerifyDocsAgentsLinkIntegrityPayload,
  VerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/** Covers: REQ-M2-SVC-04 | Contract: VerifyDocsAgentsLinkIntegrityDeps requires exactly standardsCorpusPort and filesystemPort bound to their declared port interfaces. */
test("VerifyDocsAgentsLinkIntegrityDeps has the required key surface", () => {
  const surface: Record<keyof VerifyDocsAgentsLinkIntegrityDeps, true> = {
    standardsCorpusPort: true,
    filesystemPort: true,
  };
  const standardsContract: IsExact<
    VerifyDocsAgentsLinkIntegrityDeps["standardsCorpusPort"],
    StandardsCorpusPort
  > = true;
  const filesystemContract: IsExact<
    VerifyDocsAgentsLinkIntegrityDeps["filesystemPort"],
    FilesystemPort
  > = true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(standardsContract, true);
  assert.strictEqual(filesystemContract, true);
}); // VerifyDocsAgentsLinkIntegrityDeps has the required key surface

/** Covers: REQ-M2-SVC-04 | Contract: VerifyDocsAgentsLinkIntegrityParams is a fieldless readonly object type. */
test("VerifyDocsAgentsLinkIntegrityParams has the required fieldless surface", () => {
  const surface: Record<keyof VerifyDocsAgentsLinkIntegrityParams, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // VerifyDocsAgentsLinkIntegrityParams has the required fieldless surface

/** Covers: REQ-M2-SVC-04 | Contract: VerifyDocsAgentsLinkIntegrityPayload is a fieldless readonly object type. */
test("VerifyDocsAgentsLinkIntegrityPayload has the required fieldless surface", () => {
  const surface: Record<keyof VerifyDocsAgentsLinkIntegrityPayload, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // VerifyDocsAgentsLinkIntegrityPayload has the required fieldless surface

/** Covers: REQ-M2-SVC-04 | Contract: VerifyDocsAgentsLinkIntegrityReturn equals SelfVerifyOutcome with status and report surface. */
test("VerifyDocsAgentsLinkIntegrityReturn matches SelfVerifyOutcome", () => {
  const surface: Record<keyof VerifyDocsAgentsLinkIntegrityReturn, true> = {
    status: true,
    report: true,
  };
  const exactOutcome: IsExact<
    VerifyDocsAgentsLinkIntegrityReturn,
    SelfVerifyOutcome
  > = true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(exactOutcome, true);
}); // VerifyDocsAgentsLinkIntegrityReturn matches SelfVerifyOutcome

/** Covers: REQ-M2-SVC-04 | Contract: VerifyDocsAgentsLinkIntegrityFn accepts deps, params, and payload slots and returns Promise<VerifyDocsAgentsLinkIntegrityReturn>. */
test("VerifyDocsAgentsLinkIntegrityFn has the required parameter and Promise return contract", () => {
  const depsSurface: Record<
    keyof Parameters<VerifyDocsAgentsLinkIntegrityFn>[0],
    true
  > = {
    standardsCorpusPort: true,
    filesystemPort: true,
  };
  const paramsSurface: Record<
    keyof Parameters<VerifyDocsAgentsLinkIntegrityFn>[1],
    true
  > = {};
  const payloadSurface: Record<
    keyof Parameters<VerifyDocsAgentsLinkIntegrityFn>[2],
    true
  > = {};
  const returnContract: IsExact<
    ReturnType<VerifyDocsAgentsLinkIntegrityFn>,
    Promise<VerifyDocsAgentsLinkIntegrityReturn>
  > = true;
  assert.strictEqual(Object.keys(depsSurface).length, 2);
  assert.strictEqual(Object.keys(paramsSurface).length, 0);
  assert.strictEqual(Object.keys(payloadSurface).length, 0);
  assert.strictEqual(returnContract, true);
}); // VerifyDocsAgentsLinkIntegrityFn has the required parameter and Promise return contract
