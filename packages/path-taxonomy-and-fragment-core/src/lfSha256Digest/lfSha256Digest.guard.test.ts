import assert from "node:assert/strict";
import test from "node:test";
import {
  isLfSha256DigestDeps,
  isLfSha256DigestFn,
  isLfSha256DigestParams,
  isLfSha256DigestPayload,
  isLfSha256DigestReturn,
} from "./lfSha256Digest.guard.ts";
import {
  buildLfSha256DigestDeps,
  buildLfSha256DigestParams,
  buildLfSha256DigestPayload,
  buildLfSha256DigestReturn,
  invalidateLfSha256DigestPayload,
  invalidateLfSha256DigestReturn,
  mockLfSha256Digest,
} from "./lfSha256Digest.mock.ts";

/** Contract: case 1 — the builder's valid default LfSha256DigestDeps is accepted. */
test("isLfSha256DigestDeps accepts the valid default", () => {
  assert.equal(isLfSha256DigestDeps(buildLfSha256DigestDeps()), true);
}); // isLfSha256DigestDeps accepts the valid default

/** Contract: case 2 — valid empty overrides for LfSha256DigestDeps are accepted. */
test("isLfSha256DigestDeps accepts valid overrides", () => {
  assert.equal(isLfSha256DigestDeps(buildLfSha256DigestDeps({})), true);
}); // isLfSha256DigestDeps accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLfSha256DigestDeps. */
test("isLfSha256DigestDeps rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isLfSha256DigestDeps(x), false);
  }
}); // isLfSha256DigestDeps rejects non-objects

/** Contract: case 4 — an object carrying unexpected keys is rejected by isLfSha256DigestDeps. */
test("isLfSha256DigestDeps rejects unexpected properties", () => {
  assert.equal(isLfSha256DigestDeps({ extra: true }), false);
}); // isLfSha256DigestDeps rejects unexpected properties

/** Contract: case 1 — the builder's valid default LfSha256DigestParams is accepted. */
test("isLfSha256DigestParams accepts the valid default", () => {
  assert.equal(isLfSha256DigestParams(buildLfSha256DigestParams()), true);
}); // isLfSha256DigestParams accepts the valid default

/** Contract: case 2 — valid empty overrides for LfSha256DigestParams are accepted. */
test("isLfSha256DigestParams accepts valid overrides", () => {
  assert.equal(isLfSha256DigestParams(buildLfSha256DigestParams({})), true);
}); // isLfSha256DigestParams accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLfSha256DigestParams. */
test("isLfSha256DigestParams rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isLfSha256DigestParams(x), false);
  }
}); // isLfSha256DigestParams rejects non-objects

/** Contract: case 4 — an object carrying unexpected keys is rejected by isLfSha256DigestParams. */
test("isLfSha256DigestParams rejects unexpected properties", () => {
  assert.equal(isLfSha256DigestParams({ mode: "strict" }), false);
}); // isLfSha256DigestParams rejects unexpected properties

/** Contract: case 1 — the builder's valid default LfSha256DigestPayload is accepted. */
test("isLfSha256DigestPayload accepts the valid default", () => {
  assert.equal(isLfSha256DigestPayload(buildLfSha256DigestPayload()), true);
}); // isLfSha256DigestPayload accepts the valid default

/** Contract: case 2 — valid overrides for LfSha256DigestPayload are accepted (including empty string and CRLF). */
test("isLfSha256DigestPayload accepts valid overrides", () => {
  assert.equal(
    isLfSha256DigestPayload(buildLfSha256DigestPayload({ content: "" })),
    true,
  );
  assert.equal(
    isLfSha256DigestPayload(
      buildLfSha256DigestPayload({ content: "a\r\nb\rc\n" }),
    ),
    true,
  );
}); // isLfSha256DigestPayload accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLfSha256DigestPayload. */
test("isLfSha256DigestPayload rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isLfSha256DigestPayload(x), false);
  }
}); // isLfSha256DigestPayload rejects non-objects

/** Contract: case 4 — corrupted content property is rejected by isLfSha256DigestPayload. */
test("isLfSha256DigestPayload rejects each corrupted property", () => {
  assert.equal(
    isLfSha256DigestPayload(invalidateLfSha256DigestPayload({ content: null })),
    false,
  );
  assert.equal(
    isLfSha256DigestPayload(invalidateLfSha256DigestPayload({ content: 42 })),
    false,
  );
}); // isLfSha256DigestPayload rejects each corrupted property

/** Contract: case 5 — omitted required content property is rejected by isLfSha256DigestPayload. */
test("isLfSha256DigestPayload rejects each omitted required property", () => {
  const { content, ...missingContent } = buildLfSha256DigestPayload();
  assert.equal(typeof content, "string");
  assert.equal(isLfSha256DigestPayload(missingContent), false);
}); // isLfSha256DigestPayload rejects each omitted required property

/** Contract: case 1 — the builder's valid default LfSha256DigestReturn is accepted. */
test("isLfSha256DigestReturn accepts the valid default", () => {
  assert.equal(isLfSha256DigestReturn(buildLfSha256DigestReturn()), true);
}); // isLfSha256DigestReturn accepts the valid default

/** Contract: case 2 — valid overrides for LfSha256DigestReturn are accepted. */
test("isLfSha256DigestReturn accepts valid overrides", () => {
  assert.equal(
    isLfSha256DigestReturn(
      buildLfSha256DigestReturn({
        normalizedContent: "",
        sha256Hex:
          "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      }),
    ),
    true,
  );
}); // isLfSha256DigestReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLfSha256DigestReturn. */
test("isLfSha256DigestReturn rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isLfSha256DigestReturn(x), false);
  }
}); // isLfSha256DigestReturn rejects non-objects

/** Contract: case 4 — each corrupted property or violated invariant is rejected by isLfSha256DigestReturn. */
test("isLfSha256DigestReturn rejects each corrupted property", () => {
  assert.equal(
    isLfSha256DigestReturn(
      invalidateLfSha256DigestReturn({ normalizedContent: null }),
    ),
    false,
  );
  assert.equal(
    isLfSha256DigestReturn(
      invalidateLfSha256DigestReturn({ normalizedContent: "line1\r\nline2" }),
    ),
    false,
  );
  assert.equal(
    isLfSha256DigestReturn(
      invalidateLfSha256DigestReturn({ normalizedContent: "line1\rline2" }),
    ),
    false,
  );
  assert.equal(
    isLfSha256DigestReturn(invalidateLfSha256DigestReturn({ sha256Hex: 42 })),
    false,
  );
  assert.equal(
    isLfSha256DigestReturn(
      invalidateLfSha256DigestReturn({
        sha256Hex:
          "5891B5B522D5DF086D0FF0B110FBD9D21BB4FC7163AF34D08286A2E846F6BE03",
      }),
    ),
    false,
  );
  assert.equal(
    isLfSha256DigestReturn(
      invalidateLfSha256DigestReturn({ sha256Hex: "5891b5b5" }),
    ),
    false,
  );
}); // isLfSha256DigestReturn rejects each corrupted property

/** Contract: case 5 — each omitted required property is rejected by isLfSha256DigestReturn. */
test("isLfSha256DigestReturn rejects each omitted required property", () => {
  const { normalizedContent, ...missingNormalizedContent } =
    buildLfSha256DigestReturn();
  assert.equal(typeof normalizedContent, "string");
  assert.equal(isLfSha256DigestReturn(missingNormalizedContent), false);

  const { sha256Hex, ...missingSha256Hex } = buildLfSha256DigestReturn();
  assert.equal(typeof sha256Hex, "string");
  assert.equal(isLfSha256DigestReturn(missingSha256Hex), false);
}); // isLfSha256DigestReturn rejects each omitted required property

/** Contract: case 1 — a valid LfSha256DigestFn mock is accepted. */
test("isLfSha256DigestFn accepts a function", () => {
  assert.equal(isLfSha256DigestFn(mockLfSha256Digest), true);
}); // isLfSha256DigestFn accepts a function

/** Contract: case 3 — non-functions are rejected by isLfSha256DigestFn. */
test("isLfSha256DigestFn rejects non-functions", () => {
  for (const x of [null, undefined, 7, "x", {}, []]) {
    assert.equal(isLfSha256DigestFn(x), false);
  }
}); // isLfSha256DigestFn rejects non-functions
