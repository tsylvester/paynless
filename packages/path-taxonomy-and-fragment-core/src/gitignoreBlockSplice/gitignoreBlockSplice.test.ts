import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGitignoreBlockSpliceError,
  buildSpliceGitignoreBlockDeps,
  buildSpliceGitignoreBlockParams,
  buildSpliceGitignoreBlockPayload,
  buildValidateGitignoreBlockDeps,
  buildValidateGitignoreBlockParams,
  buildValidateGitignoreBlockPayload,
  invalidateSpliceGitignoreBlockPayload,
  invalidateValidateGitignoreBlockPayload,
} from "./gitignoreBlockSplice.mock.ts";
import {
  spliceGitignoreBlock,
  validateGitignoreBlock,
} from "./gitignoreBlockSplice.ts";

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-INVALID-PAYLOAD
 * Contract: untrusted payload failing the input guard is refused with valueRefusal/invalidPayload.
 * Arrange: non-object and corrupted-field splice payloads from invalidators.
 * Act:     spliceGitignoreBlock over each invalid payload.
 * Assert:  each call returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, invalidPayload).
 */
test("spliceGitignoreBlock refuses invalid untrusted payloads", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const badPayloads: readonly unknown[] = [
    null,
    "raw-string",
    invalidateSpliceGitignoreBlockPayload({ existingContent: 42 }),
    invalidateSpliceGitignoreBlockPayload({ managedBlock: undefined }),
  ];
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "invalidPayload",
    message:
      "Splice payload must be an object with string existingContent and managedBlock fields.",
  });

  // Act
  const results = badPayloads.map((payload) =>
    spliceGitignoreBlock(deps, params, payload),
  );

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, { ok: false, error: expectedError });
  }
}); // spliceGitignoreBlock refuses invalid untrusted payloads

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-EMBEDDED-MARKER
 * Contract: LF-normalized managedBlock containing an opening or closing marker line is refused.
 * Arrange: splice payloads whose managedBlock embeds either marker (with CRLF and LF endings).
 * Act:     spliceGitignoreBlock over both payloads.
 * Assert:  both calls return ok=false with exact GitignoreBlockSpliceError(valueRefusal, embeddedMarkerInManagedBlock).
 */
test("spliceGitignoreBlock refuses embedded marker lines inside managedBlock", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const withStart = buildSpliceGitignoreBlockPayload({
    managedBlock: "dist/\r\n# >>> paynless managed\r\n.agent/worktrees/",
  });
  const withEnd = buildSpliceGitignoreBlockPayload({
    managedBlock: ".agent/worktrees/\n# <<< paynless managed",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "embeddedMarkerInManagedBlock",
    message:
      "Managed block must not contain '# >>> paynless managed' or '# <<< paynless managed' marker lines.",
  });

  // Act
  const startResult = spliceGitignoreBlock(deps, params, withStart);
  const endResult = spliceGitignoreBlock(deps, params, withEnd);

  // Assert
  assert.deepStrictEqual(startResult, { ok: false, error: expectedError });
  assert.deepStrictEqual(endResult, { ok: false, error: expectedError });
}); // spliceGitignoreBlock refuses embedded marker lines inside managedBlock

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-MALFORMED-MARKER
 * Contract: existingContent containing a marker with extra leading or trailing characters is refused fail-closed.
 * Arrange: splice payloads with indented opening marker and trailing-text closing marker.
 * Act:     spliceGitignoreBlock over both payloads.
 * Assert:  both calls return ok=false with exact GitignoreBlockSpliceError(valueRefusal, malformedMarker).
 */
test("spliceGitignoreBlock refuses malformed marker lines in existingContent", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const leadingSpace = buildSpliceGitignoreBlockPayload({
    existingContent: "  # >>> paynless managed\n# <<< paynless managed\n",
  });
  const trailingText = buildSpliceGitignoreBlockPayload({
    existingContent: "# >>> paynless managed\n# <<< paynless managed extra\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "malformedMarker",
    message:
      "Existing .gitignore contains a malformed paynless managed marker line with extra characters.",
  });

  // Act
  const leadingResult = spliceGitignoreBlock(deps, params, leadingSpace);
  const trailingResult = spliceGitignoreBlock(deps, params, trailingText);

  // Assert
  assert.deepStrictEqual(leadingResult, { ok: false, error: expectedError });
  assert.deepStrictEqual(trailingResult, { ok: false, error: expectedError });
}); // spliceGitignoreBlock refuses malformed marker lines in existingContent

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-DUPLICATE-MARKER
 * Contract: existingContent containing more than one opening or closing marker is refused fail-closed.
 * Arrange: splice payloads with duplicate opening markers and duplicate closing markers.
 * Act:     spliceGitignoreBlock over both payloads.
 * Assert:  both calls return ok=false with exact GitignoreBlockSpliceError(valueRefusal, duplicateMarker).
 */
test("spliceGitignoreBlock refuses duplicate opening or closing markers", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const dupStart = buildSpliceGitignoreBlockPayload({
    existingContent:
      "# >>> paynless managed\n# >>> paynless managed\n# <<< paynless managed\n",
  });
  const dupEnd = buildSpliceGitignoreBlockPayload({
    existingContent:
      "# >>> paynless managed\n# <<< paynless managed\n# <<< paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "duplicateMarker",
    message:
      "Existing .gitignore contains duplicate paynless managed marker lines.",
  });

  // Act
  const startResult = spliceGitignoreBlock(deps, params, dupStart);
  const endResult = spliceGitignoreBlock(deps, params, dupEnd);

  // Assert
  assert.deepStrictEqual(startResult, { ok: false, error: expectedError });
  assert.deepStrictEqual(endResult, { ok: false, error: expectedError });
}); // spliceGitignoreBlock refuses duplicate opening or closing markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-UNCLOSED-MARKER
 * Contract: existingContent with an unclosed opening marker or orphan closing marker is refused fail-closed.
 * Arrange: splice payloads with only an opening marker and only a closing marker.
 * Act:     spliceGitignoreBlock over both payloads.
 * Assert:  both calls return ok=false with exact GitignoreBlockSpliceError(valueRefusal, unclosedMarker).
 */
test("spliceGitignoreBlock refuses unclosed or orphan markers", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const onlyStart = buildSpliceGitignoreBlockPayload({
    existingContent:
      "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n",
  });
  const onlyEnd = buildSpliceGitignoreBlockPayload({
    existingContent: "node_modules/\n# <<< paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "unclosedMarker",
    message:
      "Existing .gitignore contains an unclosed or orphan paynless managed marker.",
  });

  // Act
  const startResult = spliceGitignoreBlock(deps, params, onlyStart);
  const endResult = spliceGitignoreBlock(deps, params, onlyEnd);

  // Assert
  assert.deepStrictEqual(startResult, { ok: false, error: expectedError });
  assert.deepStrictEqual(endResult, { ok: false, error: expectedError });
}); // spliceGitignoreBlock refuses unclosed or orphan markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-INVERTED-MARKERS
 * Contract: existingContent where the closing marker appears before the opening marker is refused fail-closed.
 * Arrange: splice payload with closing marker on line 0 and opening marker on line 2.
 * Act:     spliceGitignoreBlock over the inverted payload.
 * Assert:  returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, invertedMarkers).
 */
test("spliceGitignoreBlock refuses inverted markers", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const payload = buildSpliceGitignoreBlockPayload({
    existingContent:
      "# <<< paynless managed\n.agent/worktrees/\n# >>> paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "invertedMarkers",
    message:
      "Existing .gitignore has '# <<< paynless managed' before '# >>> paynless managed'.",
  });

  // Act
  const result = spliceGitignoreBlock(deps, params, payload);

  // Assert
  assert.deepStrictEqual(result, { ok: false, error: expectedError });
}); // spliceGitignoreBlock refuses inverted markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-APPEND-NEW-BLOCK
 * Contract: existingContent with zero markers preserves all existing lines and appends the LF-normalized managed block.
 * Arrange: CRLF/CR existingContent with zero markers and CRLF managedBlock, plus an empty existingContent case.
 * Act:     spliceGitignoreBlock over both payloads.
 * Assert:  both return ok=true with action="appended", LF-only content, zero CR characters, and all prior lines preserved outside markers.
 */
test("spliceGitignoreBlock appends LF-normalized managed block while preserving prior lines", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const withPrior = buildSpliceGitignoreBlockPayload({
    existingContent: "# user rules\r\nnode_modules/\rdist/",
    managedBlock: ".agent/worktrees/\r\n.agent/handoffs/",
  });
  const emptyExisting = buildSpliceGitignoreBlockPayload({
    existingContent: "",
    managedBlock: ".agent/worktrees/",
  });

  // Act
  const priorResult = spliceGitignoreBlock(deps, params, withPrior);
  const emptyResult = spliceGitignoreBlock(deps, params, emptyExisting);

  // Assert
  assert.deepStrictEqual(priorResult, {
    ok: true,
    value: {
      action: "appended",
      content:
        "# user rules\nnode_modules/\ndist/\n# >>> paynless managed\n.agent/worktrees/\n.agent/handoffs/\n# <<< paynless managed\n",
    },
  });
  assert.deepStrictEqual(emptyResult, {
    ok: true,
    value: {
      action: "appended",
      content:
        "# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n",
    },
  });
}); // spliceGitignoreBlock appends LF-normalized managed block while preserving prior lines

/**
 * Covers: REQ-M1-DIG-02, BRANCH-SPLICE-REPLACE-EXISTING-BLOCK
 * Contract: existingContent with one valid marker pair replaces strictly the inner lines while preserving every outside line.
 * Arrange: CRLF existingContent with lines before and after a valid marker pair, and a replacement managedBlock.
 * Act:     spliceGitignoreBlock twice (second pass proving idempotency).
 * Assert:  both calls return ok=true with action="replaced", identical LF-only content, and all outside lines preserved verbatim.
 */
test("spliceGitignoreBlock replaces strictly inner block idempotently while preserving outside lines", () => {
  // Arrange
  const deps = buildSpliceGitignoreBlockDeps();
  const params = buildSpliceGitignoreBlockParams();
  const firstPayload = buildSpliceGitignoreBlockPayload({
    existingContent:
      "# header comment\r\nnode_modules/\r\n# >>> paynless managed\r\nold-entry/\r\n# <<< paynless managed\r\n# footer comment\r\n*.local.json\r\n",
    managedBlock: ".agent/worktrees/\r\n.agent/handoffs/",
  });
  const expectedContent =
    "# header comment\nnode_modules/\n# >>> paynless managed\n.agent/worktrees/\n.agent/handoffs/\n# <<< paynless managed\n# footer comment\n*.local.json\n";

  // Act
  const firstResult = spliceGitignoreBlock(deps, params, firstPayload);
  const secondResult = spliceGitignoreBlock(
    deps,
    params,
    buildSpliceGitignoreBlockPayload({
      existingContent: firstResult.ok ? firstResult.value.content : "",
      managedBlock: ".agent/worktrees/\n.agent/handoffs/",
    }),
  );

  // Assert
  assert.deepStrictEqual(firstResult, {
    ok: true,
    value: { action: "replaced", content: expectedContent },
  });
  assert.deepStrictEqual(secondResult, {
    ok: true,
    value: { action: "replaced", content: expectedContent },
  });
}); // spliceGitignoreBlock replaces strictly inner block idempotently while preserving outside lines

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-INVALID-PAYLOAD
 * Contract: untrusted validation payload failing the input guard is refused with valueRefusal/invalidPayload.
 * Arrange: non-object and corrupted-field validation payloads from invalidators.
 * Act:     validateGitignoreBlock over each invalid payload.
 * Assert:  each call returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, invalidPayload).
 */
test("validateGitignoreBlock refuses invalid untrusted payloads", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const badPayloads: readonly unknown[] = [
    null,
    123,
    invalidateValidateGitignoreBlockPayload({ content: false }),
    {},
  ];
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "invalidPayload",
    message: "Validate payload must be an object with a string content field.",
  });

  // Act
  const results = badPayloads.map((payload) =>
    validateGitignoreBlock(deps, params, payload),
  );

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, { ok: false, error: expectedError });
  }
}); // validateGitignoreBlock refuses invalid untrusted payloads

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-MISSING-MARKERS
 * Contract: content containing zero paynless managed markers is refused with valueRefusal/missingMarkers.
 * Arrange: validation payload with regular .gitignore lines and no managed markers.
 * Act:     validateGitignoreBlock over the payload.
 * Assert:  returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, missingMarkers).
 */
test("validateGitignoreBlock refuses content with missing markers", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const payload = buildValidateGitignoreBlockPayload({
    content: "node_modules/\r\ndist/\r\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "missingMarkers",
    message:
      "Content does not contain '# >>> paynless managed' and '# <<< paynless managed' markers.",
  });

  // Act
  const result = validateGitignoreBlock(deps, params, payload);

  // Assert
  assert.deepStrictEqual(result, { ok: false, error: expectedError });
}); // validateGitignoreBlock refuses content with missing markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-MALFORMED-MARKER
 * Contract: content containing a malformed marker line with extra characters is refused with valueRefusal/malformedMarker.
 * Arrange: validation payload with extra trailing text on the opening marker line.
 * Act:     validateGitignoreBlock over the payload.
 * Assert:  returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, malformedMarker).
 */
test("validateGitignoreBlock refuses malformed marker lines", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const payload = buildValidateGitignoreBlockPayload({
    content:
      "# >>> paynless managed # extra\n.agent/worktrees/\n# <<< paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "malformedMarker",
    message:
      "Existing .gitignore contains a malformed paynless managed marker line with extra characters.",
  });

  // Act
  const result = validateGitignoreBlock(deps, params, payload);

  // Assert
  assert.deepStrictEqual(result, { ok: false, error: expectedError });
}); // validateGitignoreBlock refuses malformed marker lines

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-DUPLICATE-MARKER
 * Contract: content containing duplicate opening or closing markers is refused with valueRefusal/duplicateMarker.
 * Arrange: validation payload with two opening markers and one closing marker.
 * Act:     validateGitignoreBlock over the payload.
 * Assert:  returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, duplicateMarker).
 */
test("validateGitignoreBlock refuses duplicate markers", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const payload = buildValidateGitignoreBlockPayload({
    content:
      "# >>> paynless managed\n# >>> paynless managed\n# <<< paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "duplicateMarker",
    message:
      "Existing .gitignore contains duplicate paynless managed marker lines.",
  });

  // Act
  const result = validateGitignoreBlock(deps, params, payload);

  // Assert
  assert.deepStrictEqual(result, { ok: false, error: expectedError });
}); // validateGitignoreBlock refuses duplicate markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-UNCLOSED-MARKER
 * Contract: content containing an unclosed opening marker or orphan closing marker is refused with valueRefusal/unclosedMarker.
 * Arrange: validation payloads with only an opening marker and only a closing marker.
 * Act:     validateGitignoreBlock over both payloads.
 * Assert:  both calls return ok=false with exact GitignoreBlockSpliceError(valueRefusal, unclosedMarker).
 */
test("validateGitignoreBlock refuses unclosed or orphan markers", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const onlyStart = buildValidateGitignoreBlockPayload({
    content: "# >>> paynless managed\n.agent/worktrees/\n",
  });
  const onlyEnd = buildValidateGitignoreBlockPayload({
    content: ".agent/worktrees/\n# <<< paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "unclosedMarker",
    message:
      "Existing .gitignore contains an unclosed or orphan paynless managed marker.",
  });

  // Act
  const startResult = validateGitignoreBlock(deps, params, onlyStart);
  const endResult = validateGitignoreBlock(deps, params, onlyEnd);

  // Assert
  assert.deepStrictEqual(startResult, { ok: false, error: expectedError });
  assert.deepStrictEqual(endResult, { ok: false, error: expectedError });
}); // validateGitignoreBlock refuses unclosed or orphan markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-INVERTED-MARKERS
 * Contract: content containing closing marker before opening marker is refused with valueRefusal/invertedMarkers.
 * Arrange: validation payload with closing marker preceding opening marker.
 * Act:     validateGitignoreBlock over the payload.
 * Assert:  returns ok=false with exact GitignoreBlockSpliceError(valueRefusal, invertedMarkers).
 */
test("validateGitignoreBlock refuses inverted markers", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const payload = buildValidateGitignoreBlockPayload({
    content: "# <<< paynless managed\n# >>> paynless managed\n",
  });
  const expectedError = buildGitignoreBlockSpliceError({
    disposition: "valueRefusal",
    reason: "invertedMarkers",
    message:
      "Existing .gitignore has '# <<< paynless managed' before '# >>> paynless managed'.",
  });

  // Act
  const result = validateGitignoreBlock(deps, params, payload);

  // Assert
  assert.deepStrictEqual(result, { ok: false, error: expectedError });
}); // validateGitignoreBlock refuses inverted markers

/**
 * Covers: REQ-M1-DIG-02, BRANCH-VALIDATE-SUCCESS
 * Contract: content containing one valid opening marker followed by one valid closing marker extracts LF-normalized inner block and line bounds.
 * Arrange: CRLF content with lines before and after a well-formed managed block, plus an empty-block round-trip.
 * Act:     validateGitignoreBlock over both payloads.
 * Assert:  both return ok=true with exact LF-normalized managedBlock, startLineIndex, and endLineIndex.
 */
test("validateGitignoreBlock extracts LF-normalized inner block and marker line bounds", () => {
  // Arrange
  const deps = buildValidateGitignoreBlockDeps();
  const params = buildValidateGitignoreBlockParams();
  const crlfPayload = buildValidateGitignoreBlockPayload({
    content:
      "node_modules/\r\n# >>> paynless managed\r\n.agent/worktrees/\r\n.agent/handoffs/\r\n# <<< paynless managed\r\ndist/\r\n",
  });
  const emptyBlockPayload = buildValidateGitignoreBlockPayload({
    content: "# >>> paynless managed\n# <<< paynless managed\n",
  });

  // Act
  const crlfResult = validateGitignoreBlock(deps, params, crlfPayload);
  const emptyResult = validateGitignoreBlock(deps, params, emptyBlockPayload);

  // Assert
  assert.deepStrictEqual(crlfResult, {
    ok: true,
    value: {
      managedBlock: ".agent/worktrees/\n.agent/handoffs/",
      startLineIndex: 1,
      endLineIndex: 4,
    },
  });
  assert.deepStrictEqual(emptyResult, {
    ok: true,
    value: {
      managedBlock: "",
      startLineIndex: 0,
      endLineIndex: 1,
    },
  });
}); // validateGitignoreBlock extracts LF-normalized inner block and marker line bounds
