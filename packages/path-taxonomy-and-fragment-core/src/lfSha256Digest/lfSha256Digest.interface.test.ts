import assert from "node:assert/strict";
import test from "node:test";
import type {
  LfSha256DigestDeps,
  LfSha256DigestFn,
  LfSha256DigestParams,
  LfSha256DigestPayload,
  LfSha256DigestReturn,
} from "./lfSha256Digest.interface.ts";

/** Contract: LfSha256DigestDeps is an empty object contract with zero required keys. */
test("LfSha256DigestDeps has the required empty surface", () => {
  const surface: Record<keyof LfSha256DigestDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // LfSha256DigestDeps has the required empty surface

/** Contract: LfSha256DigestParams is an empty object contract with zero required keys. */
test("LfSha256DigestParams has the required empty surface", () => {
  const surface: Record<keyof LfSha256DigestParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // LfSha256DigestParams has the required empty surface

/** Contract: LfSha256DigestPayload's required key surface is exactly content. */
test("LfSha256DigestPayload has the required surface", () => {
  const surface: Record<keyof LfSha256DigestPayload, true> = {
    content: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // LfSha256DigestPayload has the required surface

/** Contract: LfSha256DigestReturn's required key surface is exactly normalizedContent and sha256Hex. */
test("LfSha256DigestReturn has the required surface", () => {
  const surface: Record<keyof LfSha256DigestReturn, true> = {
    normalizedContent: true,
    sha256Hex: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // LfSha256DigestReturn has the required surface

/** Contract: LfSha256DigestFn's deps parameter has the empty object surface. */
test("LfSha256DigestFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<LfSha256DigestFn>[0], true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // LfSha256DigestFn has the required deps surface

/** Contract: LfSha256DigestFn's params parameter has the empty object surface. */
test("LfSha256DigestFn has the required params surface", () => {
  const surface: Record<keyof Parameters<LfSha256DigestFn>[1], true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // LfSha256DigestFn has the required params surface

/** Contract: LfSha256DigestFn's payload parameter requires exactly content. */
test("LfSha256DigestFn has the required payload surface", () => {
  const surface: Record<keyof Parameters<LfSha256DigestFn>[2], true> = {
    content: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // LfSha256DigestFn has the required payload surface

/** Contract: LfSha256DigestFn's declared return admits LfSha256DigestReturn. */
test("LfSha256DigestFn returns its declared LfSha256DigestReturn type", () => {
  const digestReturn: LfSha256DigestReturn = {
    normalizedContent: "hello\n",
    sha256Hex:
      "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03",
  };
  const returned: ReturnType<LfSha256DigestFn> = digestReturn;
  const declared: LfSha256DigestReturn = returned;
  assert.equal(declared, digestReturn);
}); // LfSha256DigestFn returns its declared LfSha256DigestReturn type
