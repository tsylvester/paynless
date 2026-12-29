import assert from "node:assert/strict";
import test from "node:test";
import {
  isComputeLfSha256Fn,
  isComputeLfSha256Params,
  isComputeLfSha256Payload,
  isDigestAndFragmentPort,
  isSpliceGitignoreBlockPortFn,
  isValidateGitignoreBlockPortFn,
} from "./digestAndFragmentPort.guard.ts";
import {
  buildComputeLfSha256Params,
  buildComputeLfSha256Payload,
  buildDigestAndFragmentPort,
  invalidateComputeLfSha256Payload,
  invalidateDigestAndFragmentPort,
  mockComputeLfSha256,
  mockSpliceGitignoreBlock,
  mockValidateGitignoreBlock,
} from "./digestAndFragmentPort.mock.ts";

/** Contract: case 1 — the builder's valid default ComputeLfSha256Params is accepted. */
test("isComputeLfSha256Params accepts the valid default", () => {
  assert.equal(isComputeLfSha256Params(buildComputeLfSha256Params()), true);
}); // isComputeLfSha256Params accepts the valid default

/** Contract: case 2 — valid empty overrides for ComputeLfSha256Params are accepted. */
test("isComputeLfSha256Params accepts valid overrides", () => {
  assert.equal(isComputeLfSha256Params(buildComputeLfSha256Params({})), true);
}); // isComputeLfSha256Params accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isComputeLfSha256Params. */
test("isComputeLfSha256Params rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isComputeLfSha256Params(x), false);
  }
}); // isComputeLfSha256Params rejects non-objects

/** Contract: case 4 — an object carrying unexpected keys is rejected by isComputeLfSha256Params. */
test("isComputeLfSha256Params rejects unexpected properties", () => {
  assert.equal(isComputeLfSha256Params({ extra: true }), false);
}); // isComputeLfSha256Params rejects unexpected properties

/** Contract: case 1 — the builder's valid default ComputeLfSha256Payload is accepted. */
test("isComputeLfSha256Payload accepts the valid default", () => {
  assert.equal(isComputeLfSha256Payload(buildComputeLfSha256Payload()), true);
}); // isComputeLfSha256Payload accepts the valid default

/** Contract: case 2 — valid overrides for ComputeLfSha256Payload are accepted. */
test("isComputeLfSha256Payload accepts valid overrides", () => {
  assert.equal(
    isComputeLfSha256Payload(buildComputeLfSha256Payload({ content: "" })),
    true,
  );
  assert.equal(
    isComputeLfSha256Payload(
      buildComputeLfSha256Payload({ content: "line1\r\nline2\r" }),
    ),
    true,
  );
}); // isComputeLfSha256Payload accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isComputeLfSha256Payload. */
test("isComputeLfSha256Payload rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isComputeLfSha256Payload(x), false);
  }
}); // isComputeLfSha256Payload rejects non-objects

/** Contract: case 4 — corrupted content property is rejected by isComputeLfSha256Payload. */
test("isComputeLfSha256Payload rejects each corrupted property", () => {
  assert.equal(
    isComputeLfSha256Payload(
      invalidateComputeLfSha256Payload({ content: null }),
    ),
    false,
  );
  assert.equal(
    isComputeLfSha256Payload(invalidateComputeLfSha256Payload({ content: 42 })),
    false,
  );
}); // isComputeLfSha256Payload rejects each corrupted property

/** Contract: case 5 — omitted required content property is rejected by isComputeLfSha256Payload. */
test("isComputeLfSha256Payload rejects each omitted required property", () => {
  const { content, ...missingContent } = buildComputeLfSha256Payload();
  assert.equal(typeof content, "string");
  assert.equal(isComputeLfSha256Payload(missingContent), false);
}); // isComputeLfSha256Payload rejects each omitted required property

/** Contract: case 1 — a valid ComputeLfSha256Fn mock is accepted. */
test("isComputeLfSha256Fn accepts a function", () => {
  assert.equal(isComputeLfSha256Fn(mockComputeLfSha256), true);
}); // isComputeLfSha256Fn accepts a function

/** Contract: case 3 — non-functions are rejected by isComputeLfSha256Fn. */
test("isComputeLfSha256Fn rejects non-functions", () => {
  for (const x of [null, undefined, 7, "x", {}, []]) {
    assert.equal(isComputeLfSha256Fn(x), false);
  }
}); // isComputeLfSha256Fn rejects non-functions

/** Contract: case 1 — a valid SpliceGitignoreBlockPortFn mock is accepted. */
test("isSpliceGitignoreBlockPortFn accepts a function", () => {
  assert.equal(isSpliceGitignoreBlockPortFn(mockSpliceGitignoreBlock), true);
}); // isSpliceGitignoreBlockPortFn accepts a function

/** Contract: case 3 — non-functions are rejected by isSpliceGitignoreBlockPortFn. */
test("isSpliceGitignoreBlockPortFn rejects non-functions", () => {
  for (const x of [null, undefined, 7, "x", {}, []]) {
    assert.equal(isSpliceGitignoreBlockPortFn(x), false);
  }
}); // isSpliceGitignoreBlockPortFn rejects non-functions

/** Contract: case 1 — a valid ValidateGitignoreBlockPortFn mock is accepted. */
test("isValidateGitignoreBlockPortFn accepts a function", () => {
  assert.equal(
    isValidateGitignoreBlockPortFn(mockValidateGitignoreBlock),
    true,
  );
}); // isValidateGitignoreBlockPortFn accepts a function

/** Contract: case 3 — non-functions are rejected by isValidateGitignoreBlockPortFn. */
test("isValidateGitignoreBlockPortFn rejects non-functions", () => {
  for (const x of [null, undefined, 7, "x", {}, []]) {
    assert.equal(isValidateGitignoreBlockPortFn(x), false);
  }
}); // isValidateGitignoreBlockPortFn rejects non-functions

/** Contract: case 1 — the builder's valid default DigestAndFragmentPort is accepted. */
test("isDigestAndFragmentPort accepts the valid default", () => {
  assert.equal(isDigestAndFragmentPort(buildDigestAndFragmentPort()), true);
}); // isDigestAndFragmentPort accepts the valid default

/** Contract: case 2 — valid overrides for DigestAndFragmentPort are accepted. */
test("isDigestAndFragmentPort accepts valid overrides", () => {
  assert.equal(
    isDigestAndFragmentPort(
      buildDigestAndFragmentPort({
        computeLfSha256: mockComputeLfSha256,
        spliceGitignoreBlock: mockSpliceGitignoreBlock,
        validateGitignoreBlock: mockValidateGitignoreBlock,
      }),
    ),
    true,
  );
}); // isDigestAndFragmentPort accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isDigestAndFragmentPort. */
test("isDigestAndFragmentPort rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isDigestAndFragmentPort(x), false);
  }
}); // isDigestAndFragmentPort rejects non-objects

/** Contract: case 4 — each corrupted operation property is rejected by isDigestAndFragmentPort. */
test("isDigestAndFragmentPort rejects each corrupted property", () => {
  assert.equal(
    isDigestAndFragmentPort(
      invalidateDigestAndFragmentPort({ computeLfSha256: null }),
    ),
    false,
  );
  assert.equal(
    isDigestAndFragmentPort(
      invalidateDigestAndFragmentPort({ spliceGitignoreBlock: "not-a-fn" }),
    ),
    false,
  );
  assert.equal(
    isDigestAndFragmentPort(
      invalidateDigestAndFragmentPort({ validateGitignoreBlock: 42 }),
    ),
    false,
  );
}); // isDigestAndFragmentPort rejects each corrupted property

/** Contract: case 5 — each omitted required operation property is rejected by isDigestAndFragmentPort. */
test("isDigestAndFragmentPort rejects each omitted required property", () => {
  const { computeLfSha256, ...missingCompute } = buildDigestAndFragmentPort();
  assert.equal(typeof computeLfSha256, "function");
  assert.equal(isDigestAndFragmentPort(missingCompute), false);

  const { spliceGitignoreBlock, ...missingSplice } =
    buildDigestAndFragmentPort();
  assert.equal(typeof spliceGitignoreBlock, "function");
  assert.equal(isDigestAndFragmentPort(missingSplice), false);

  const { validateGitignoreBlock, ...missingValidate } =
    buildDigestAndFragmentPort();
  assert.equal(typeof validateGitignoreBlock, "function");
  assert.equal(isDigestAndFragmentPort(missingValidate), false);
}); // isDigestAndFragmentPort rejects each omitted required property
