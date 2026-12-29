import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSpliceGitignoreBlockParams,
  buildSpliceGitignoreBlockPayload,
  buildValidateGitignoreBlockParams,
  buildValidateGitignoreBlockPayload,
  invalidateSpliceGitignoreBlockPayload,
  invalidateValidateGitignoreBlockPayload,
} from "../gitignoreBlockSplice/gitignoreBlockSplice.mock.ts";
import type { GitignoreBlockSpliceRefusalReason } from "./digestAndFragmentPort.interface.ts";
import {
  buildComputeLfSha256Params,
  buildComputeLfSha256Payload,
} from "./digestAndFragmentPort.mock.ts";
import { digestAndFragmentPort } from "./digestAndFragmentPort.ts";

const SHA256_EMPTY_HEX =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const SHA256_HELLO_LF_HEX =
  "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03";
const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

/**
 * Covers: REQ-M1-DIG-01, BRANCH-PORT-DIGEST-LF-ONLY
 * Contract: given empty string or LF-only content with no CR or CRLF endings, computeLfSha256 delegates to lfSha256Digest and returns unchanged normalizedContent and the deterministic lowercase 64-hex SHA-256 digest.
 * Arrange: empty params and LF-only payloads (`""` and `"hello\n"`).
 * Act:     call digestAndFragmentPort.computeLfSha256 for both payloads.
 * Assert:  both normalizedContent values equal the inputs unchanged, both sha256Hex values match `/^[0-9a-f]{64}$/`, and both equal their known SHA-256 digests.
 */
test("computeLfSha256 preserves empty and LF-only inputs and returns deterministic SHA-256 digests", () => {
  // Arrange
  const params = buildComputeLfSha256Params();
  const emptyPayload = buildComputeLfSha256Payload({ content: "" });
  const lfPayload = buildComputeLfSha256Payload({ content: "hello\n" });

  // Act
  const emptyResult = digestAndFragmentPort.computeLfSha256(
    params,
    emptyPayload,
  );
  const lfResult = digestAndFragmentPort.computeLfSha256(params, lfPayload);

  // Assert
  assert.equal(emptyResult.normalizedContent, "");
  assert.match(emptyResult.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(emptyResult.sha256Hex, SHA256_EMPTY_HEX);
  assert.equal(lfResult.normalizedContent, "hello\n");
  assert.match(lfResult.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(lfResult.sha256Hex, SHA256_HELLO_LF_HEX);
}); // computeLfSha256 preserves empty and LF-only inputs and returns deterministic SHA-256 digests

/**
 * Covers: REQ-M1-DIG-01, BRANCH-PORT-DIGEST-CRLF-AND-CR
 * Contract: given content with CRLF (`\r\n`) or standalone CR (`\r`) line endings, computeLfSha256 normalizes all endings to LF with zero `\r` characters and produces the exact same SHA-256 digest as the equivalent LF-only input.
 * Arrange: empty params, CRLF payload `"hello\r\n"`, mixed-ending payload `"a\r\nb\rc\n\r\n"`, and equivalent LF-only payload `"a\nb\nc\n\n"`.
 * Act:     call digestAndFragmentPort.computeLfSha256 on all three payloads.
 * Assert:  CRLF normalizedContent equals `"hello\n"` and sha256Hex equals the known `"hello\n"` digest; mixed normalizedContent equals `"a\nb\nc\n\n"` with zero `\r` characters, matches `/^[0-9a-f]{64}$/`, and sha256Hex equals the LF-only result's sha256Hex.
 */
test("computeLfSha256 normalizes CRLF and standalone CR to LF and matches LF-only digest", () => {
  // Arrange
  const params = buildComputeLfSha256Params();
  const crlfPayload = buildComputeLfSha256Payload({ content: "hello\r\n" });
  const mixedPayload = buildComputeLfSha256Payload({
    content: "a\r\nb\rc\n\r\n",
  });
  const lfPayload = buildComputeLfSha256Payload({ content: "a\nb\nc\n\n" });

  // Act
  const crlfResult = digestAndFragmentPort.computeLfSha256(params, crlfPayload);
  const mixedResult = digestAndFragmentPort.computeLfSha256(
    params,
    mixedPayload,
  );
  const lfResult = digestAndFragmentPort.computeLfSha256(params, lfPayload);

  // Assert
  assert.equal(crlfResult.normalizedContent, "hello\n");
  assert.equal(crlfResult.sha256Hex, SHA256_HELLO_LF_HEX);
  assert.equal(mixedResult.normalizedContent, "a\nb\nc\n\n");
  assert.equal(mixedResult.normalizedContent.includes("\r"), false);
  assert.match(mixedResult.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(mixedResult.sha256Hex, lfResult.sha256Hex);
}); // computeLfSha256 normalizes CRLF and standalone CR to LF and matches LF-only digest

/**
 * Covers: REQ-M1-DIG-02, BRANCH-PORT-SPLICE-REFUSAL
 * Contract: given untrusted payloads that fail input validation, contain embedded markers in managedBlock, or contain malformed, duplicate, unclosed, or inverted markers in existingContent, spliceGitignoreBlock propagates the exact fail-closed valueRefusal error without mutating or swallowing it.
 * Arrange: empty params and one failing case per splice refusal reason (`invalidPayload`, `embeddedMarkerInManagedBlock`, `malformedMarker`, `duplicateMarker`, `unclosedMarker`, `invertedMarkers`).
 * Act:     call digestAndFragmentPort.spliceGitignoreBlock on each failing case.
 * Assert:  every call returns `{ ok: false, error }` with `disposition: "valueRefusal"`, the exact expected `reason`, and a non-empty string `message`.
 */
test("spliceGitignoreBlock propagates fail-closed valueRefusal for every refusal reason", () => {
  // Arrange
  const params = buildSpliceGitignoreBlockParams();
  const cases: readonly {
    readonly payload: unknown;
    readonly expectedReason: GitignoreBlockSpliceRefusalReason;
  }[] = [
    {
      payload: invalidateSpliceGitignoreBlockPayload({ existingContent: 42 }),
      expectedReason: "invalidPayload",
    },
    {
      payload: buildSpliceGitignoreBlockPayload({
        managedBlock: "# >>> paynless managed\n.agent/worktrees/",
      }),
      expectedReason: "embeddedMarkerInManagedBlock",
    },
    {
      payload: buildSpliceGitignoreBlockPayload({
        existingContent: "  # >>> paynless managed\n# <<< paynless managed\n",
      }),
      expectedReason: "malformedMarker",
    },
    {
      payload: buildSpliceGitignoreBlockPayload({
        existingContent:
          "# >>> paynless managed\n# >>> paynless managed\n# <<< paynless managed\n",
      }),
      expectedReason: "duplicateMarker",
    },
    {
      payload: buildSpliceGitignoreBlockPayload({
        existingContent: "# >>> paynless managed\n.agent/worktrees/\n",
      }),
      expectedReason: "unclosedMarker",
    },
    {
      payload: buildSpliceGitignoreBlockPayload({
        existingContent: "# <<< paynless managed\n# >>> paynless managed\n",
      }),
      expectedReason: "invertedMarkers",
    },
  ];

  // Act
  const results = cases.map((testCase) => ({
    expectedReason: testCase.expectedReason,
    result: digestAndFragmentPort.spliceGitignoreBlock(
      params,
      testCase.payload,
    ),
  }));

  // Assert
  for (const { expectedReason, result } of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.disposition, "valueRefusal");
      assert.equal(result.error.reason, expectedReason);
      assert.equal(typeof result.error.message, "string");
      assert.ok(result.error.message.length > 0);
    }
  }
}); // spliceGitignoreBlock propagates fail-closed valueRefusal for every refusal reason

/**
 * Covers: REQ-M1-DIG-02, BRANCH-PORT-SPLICE-APPEND
 * Contract: given a valid payload whose existingContent contains zero managed markers, spliceGitignoreBlock preserves every existing line outside the markers and appends the LF-normalized delimited managed block.
 * Arrange: empty params and a CRLF existingContent without markers plus a CRLF managedBlock.
 * Act:     call digestAndFragmentPort.spliceGitignoreBlock.
 * Assert:  returns `{ ok: true, value }` with `action: "appended"`, exact LF-only spliced content preserving prior lines outside `# >>> paynless managed` ... `# <<< paynless managed`, and zero `\r` characters.
 */
test("spliceGitignoreBlock appends delimited LF managed block when no markers exist", () => {
  // Arrange
  const params = buildSpliceGitignoreBlockParams();
  const payload = buildSpliceGitignoreBlockPayload({
    existingContent: "node_modules/\r\ndist/\r\n",
    managedBlock: ".agent/worktrees/\r\n.agent/handoffs/",
  });

  // Act
  const result = digestAndFragmentPort.spliceGitignoreBlock(params, payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    value: {
      content:
        "node_modules/\ndist/\n# >>> paynless managed\n.agent/worktrees/\n.agent/handoffs/\n# <<< paynless managed\n",
      action: "appended",
    },
  });
  if (result.ok) {
    assert.equal(result.value.content.includes("\r"), false);
  }
}); // spliceGitignoreBlock appends delimited LF managed block when no markers exist

/**
 * Covers: REQ-M1-DIG-02, BRANCH-PORT-SPLICE-REPLACE
 * Contract: given a valid payload whose existingContent contains one valid marker pair in order, spliceGitignoreBlock replaces strictly the lines between the markers with LF-normalized managedBlock while preserving every line before and after the markers.
 * Arrange: empty params and existingContent containing lines before, inside, and after a valid marker pair plus a new managedBlock.
 * Act:     call digestAndFragmentPort.spliceGitignoreBlock.
 * Assert:  returns `{ ok: true, value }` with `action: "replaced"`, exact LF-only spliced content preserving all outside lines unchanged, and zero `\r` characters.
 */
test("spliceGitignoreBlock replaces strictly inner block lines while preserving outside lines", () => {
  // Arrange
  const params = buildSpliceGitignoreBlockParams();
  const payload = buildSpliceGitignoreBlockPayload({
    existingContent:
      "node_modules/\r\n# >>> paynless managed\r\nold-entry/\r\n# <<< paynless managed\r\ncustom-local/\r\n",
    managedBlock: ".agent/worktrees/\n.agent/handoffs/",
  });

  // Act
  const result = digestAndFragmentPort.spliceGitignoreBlock(params, payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    value: {
      content:
        "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n.agent/handoffs/\n# <<< paynless managed\ncustom-local/\n",
      action: "replaced",
    },
  });
  if (result.ok) {
    assert.equal(result.value.content.includes("\r"), false);
  }
}); // spliceGitignoreBlock replaces strictly inner block lines while preserving outside lines

/**
 * Covers: REQ-M1-DIG-02, BRANCH-PORT-VALIDATE-REFUSAL
 * Contract: given untrusted payloads that fail input validation or contain missing, malformed, duplicate, unclosed, or inverted markers, validateGitignoreBlock propagates the exact fail-closed valueRefusal error without mutating or swallowing it.
 * Arrange: empty params and one failing case per validate refusal reason (`invalidPayload`, `missingMarkers`, `malformedMarker`, `duplicateMarker`, `unclosedMarker`, `invertedMarkers`).
 * Act:     call digestAndFragmentPort.validateGitignoreBlock on each failing case.
 * Assert:  every call returns `{ ok: false, error }` with `disposition: "valueRefusal"`, the exact expected `reason`, and a non-empty string `message`.
 */
test("validateGitignoreBlock propagates fail-closed valueRefusal for every refusal reason", () => {
  // Arrange
  const params = buildValidateGitignoreBlockParams();
  const cases: readonly {
    readonly payload: unknown;
    readonly expectedReason: GitignoreBlockSpliceRefusalReason;
  }[] = [
    {
      payload: invalidateValidateGitignoreBlockPayload({ content: null }),
      expectedReason: "invalidPayload",
    },
    {
      payload: buildValidateGitignoreBlockPayload({
        content: "node_modules/\ndist/\n",
      }),
      expectedReason: "missingMarkers",
    },
    {
      payload: buildValidateGitignoreBlockPayload({
        content: "# >>> paynless managed trailing\n# <<< paynless managed\n",
      }),
      expectedReason: "malformedMarker",
    },
    {
      payload: buildValidateGitignoreBlockPayload({
        content:
          "# >>> paynless managed\n# <<< paynless managed\n# <<< paynless managed\n",
      }),
      expectedReason: "duplicateMarker",
    },
    {
      payload: buildValidateGitignoreBlockPayload({
        content: "# >>> paynless managed\n.agent/worktrees/\n",
      }),
      expectedReason: "unclosedMarker",
    },
    {
      payload: buildValidateGitignoreBlockPayload({
        content: "# <<< paynless managed\n# >>> paynless managed\n",
      }),
      expectedReason: "invertedMarkers",
    },
  ];

  // Act
  const results = cases.map((testCase) => ({
    expectedReason: testCase.expectedReason,
    result: digestAndFragmentPort.validateGitignoreBlock(
      params,
      testCase.payload,
    ),
  }));

  // Assert
  for (const { expectedReason, result } of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.disposition, "valueRefusal");
      assert.equal(result.error.reason, expectedReason);
      assert.equal(typeof result.error.message, "string");
      assert.ok(result.error.message.length > 0);
    }
  }
}); // validateGitignoreBlock propagates fail-closed valueRefusal for every refusal reason

/**
 * Covers: REQ-M1-DIG-02, BRANCH-PORT-VALIDATE-SUCCESS
 * Contract: given a valid payload with one well-formed marker pair in order, validateGitignoreBlock returns `{ ok: true, value }` carrying the extracted LF-normalized inner managed block and exact marker line bounds.
 * Arrange: empty params and CRLF content containing a valid marker pair after one header line.
 * Act:     call digestAndFragmentPort.validateGitignoreBlock.
 * Assert:  returns `{ ok: true, value }` with LF-only `managedBlock`, `startLineIndex: 1`, and `endLineIndex: 4`.
 */
test("validateGitignoreBlock extracts LF-normalized inner block and marker line bounds", () => {
  // Arrange
  const params = buildValidateGitignoreBlockParams();
  const payload = buildValidateGitignoreBlockPayload({
    content:
      "node_modules/\r\n# >>> paynless managed\r\n.agent/worktrees/\r\n.agent/handoffs/\r\n# <<< paynless managed\r\n",
  });

  // Act
  const result = digestAndFragmentPort.validateGitignoreBlock(params, payload);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    value: {
      managedBlock: ".agent/worktrees/\n.agent/handoffs/",
      startLineIndex: 1,
      endLineIndex: 4,
    },
  });
}); // validateGitignoreBlock extracts LF-normalized inner block and marker line bounds
