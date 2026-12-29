import assert from "node:assert/strict";
import test from "node:test";
import type {
  ComputeLfSha256Fn,
  ComputeLfSha256Params,
  ComputeLfSha256Payload,
  DigestAndFragmentPort,
  SpliceGitignoreBlockPortFn,
  ValidateGitignoreBlockPortFn,
} from "./digestAndFragmentPort.interface.ts";

/** Contract: ComputeLfSha256Params is an empty object contract with zero required keys. */
test("ComputeLfSha256Params has the required empty surface", () => {
  const surface: Record<keyof ComputeLfSha256Params, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ComputeLfSha256Params has the required empty surface

/** Contract: ComputeLfSha256Payload's required key surface is exactly content. */
test("ComputeLfSha256Payload has the required surface", () => {
  const surface: Record<keyof ComputeLfSha256Payload, true> = {
    content: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ComputeLfSha256Payload has the required surface

/** Contract: ComputeLfSha256Fn's params parameter has the empty object surface. */
test("ComputeLfSha256Fn has the required params surface", () => {
  const surface: Record<keyof Parameters<ComputeLfSha256Fn>[0], true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ComputeLfSha256Fn has the required params surface

/** Contract: ComputeLfSha256Fn's payload parameter requires exactly content. */
test("ComputeLfSha256Fn has the required payload surface", () => {
  const surface: Record<keyof Parameters<ComputeLfSha256Fn>[1], true> = {
    content: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ComputeLfSha256Fn has the required payload surface

/** Contract: ComputeLfSha256Fn's declared return has the normalizedContent and sha256Hex key surface. */
test("ComputeLfSha256Fn returns its declared LfSha256DigestReturn surface", () => {
  const surface: Record<keyof ReturnType<ComputeLfSha256Fn>, true> = {
    normalizedContent: true,
    sha256Hex: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ComputeLfSha256Fn returns its declared LfSha256DigestReturn surface

/** Contract: SpliceGitignoreBlockPortFn's params parameter has the empty object surface. */
test("SpliceGitignoreBlockPortFn has the required params surface", () => {
  const surface: Record<keyof Parameters<SpliceGitignoreBlockPortFn>[0], true> =
    {};
  assert.equal(Object.keys(surface).length, 0);
}); // SpliceGitignoreBlockPortFn has the required params surface

/** Contract: SpliceGitignoreBlockPortFn's payload parameter admits untrusted input. */
test("SpliceGitignoreBlockPortFn payload parameter admits untrusted input", () => {
  const untrusted: Parameters<SpliceGitignoreBlockPortFn>[1] = "untrusted";
  assert.equal(untrusted, "untrusted");
}); // SpliceGitignoreBlockPortFn payload parameter admits untrusted input

/** Contract: SpliceGitignoreBlockPortFn's declared return admits a success arm with ok and value keys. */
test("SpliceGitignoreBlockPortFn returns its declared success arm surface", () => {
  const surface: Record<
    keyof Extract<
      ReturnType<SpliceGitignoreBlockPortFn>,
      { readonly ok: true }
    >,
    true
  > = {
    ok: true,
    value: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockPortFn returns its declared success arm surface

/** Contract: SpliceGitignoreBlockPortFn's declared return admits an error arm with ok and error keys. */
test("SpliceGitignoreBlockPortFn returns its declared error arm surface", () => {
  const surface: Record<
    keyof Extract<
      ReturnType<SpliceGitignoreBlockPortFn>,
      { readonly ok: false }
    >,
    true
  > = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // SpliceGitignoreBlockPortFn returns its declared error arm surface

/** Contract: ValidateGitignoreBlockPortFn's params parameter has the empty object surface. */
test("ValidateGitignoreBlockPortFn has the required params surface", () => {
  const surface: Record<
    keyof Parameters<ValidateGitignoreBlockPortFn>[0],
    true
  > = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ValidateGitignoreBlockPortFn has the required params surface

/** Contract: ValidateGitignoreBlockPortFn's payload parameter admits untrusted input. */
test("ValidateGitignoreBlockPortFn payload parameter admits untrusted input", () => {
  const untrusted: Parameters<ValidateGitignoreBlockPortFn>[1] = "untrusted";
  assert.equal(untrusted, "untrusted");
}); // ValidateGitignoreBlockPortFn payload parameter admits untrusted input

/** Contract: ValidateGitignoreBlockPortFn's declared return admits a success arm with ok and value keys. */
test("ValidateGitignoreBlockPortFn returns its declared success arm surface", () => {
  const surface: Record<
    keyof Extract<
      ReturnType<ValidateGitignoreBlockPortFn>,
      { readonly ok: true }
    >,
    true
  > = {
    ok: true,
    value: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ValidateGitignoreBlockPortFn returns its declared success arm surface

/** Contract: ValidateGitignoreBlockPortFn's declared return admits an error arm with ok and error keys. */
test("ValidateGitignoreBlockPortFn returns its declared error arm surface", () => {
  const surface: Record<
    keyof Extract<
      ReturnType<ValidateGitignoreBlockPortFn>,
      { readonly ok: false }
    >,
    true
  > = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ValidateGitignoreBlockPortFn returns its declared error arm surface

/** Contract: DigestAndFragmentPort declares exactly computeLfSha256, spliceGitignoreBlock, and validateGitignoreBlock. */
test("DigestAndFragmentPort has the required operation surface", () => {
  const surface: Record<keyof DigestAndFragmentPort, true> = {
    computeLfSha256: true,
    spliceGitignoreBlock: true,
    validateGitignoreBlock: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // DigestAndFragmentPort has the required operation surface
