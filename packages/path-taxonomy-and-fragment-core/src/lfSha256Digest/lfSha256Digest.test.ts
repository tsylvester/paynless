import assert from "node:assert/strict";
import test from "node:test";
import { lfSha256Digest } from "./lfSha256Digest.ts";
import {
  buildLfSha256DigestDeps,
  buildLfSha256DigestParams,
  buildLfSha256DigestPayload,
} from "./lfSha256Digest.mock.ts";

const SHA256_EMPTY_HEX =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const SHA256_HELLO_LF_HEX =
  "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03";
const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

/**
 * Covers: REQ-M1-DIG-01, BRANCH-LF-ONLY-INPUT
 * Contract: given an empty string with no CR or CRLF line endings, preserves empty string and returns the deterministic lowercase 64-hex SHA-256 digest of empty UTF-8 bytes.
 * Arrange: empty deps, empty params, and payload with empty content string `""`.
 * Act:     call lfSha256Digest with the empty payload.
 * Assert:  normalizedContent equals `""`, sha256Hex matches `/^[0-9a-f]{64}$/`, and sha256Hex equals the known SHA-256 digest of `""`.
 */
test("lfSha256Digest preserves empty string and returns known SHA-256 digest", () => {
  // Arrange
  const deps = buildLfSha256DigestDeps();
  const params = buildLfSha256DigestParams();
  const payload = buildLfSha256DigestPayload({ content: "" });

  // Act
  const result = lfSha256Digest(deps, params, payload);

  // Assert
  assert.equal(result.normalizedContent, "");
  assert.match(result.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(result.sha256Hex, SHA256_EMPTY_HEX);
}); // lfSha256Digest preserves empty string and returns known SHA-256 digest

/**
 * Covers: REQ-M1-DIG-01, BRANCH-LF-ONLY-INPUT
 * Contract: given LF-only content with no CR characters, preserves content unchanged and returns its deterministic lowercase 64-hex UTF-8 SHA-256 digest.
 * Arrange: empty deps, empty params, and payload with LF-only content `"hello\n"`.
 * Act:     call lfSha256Digest twice on the LF-only payload.
 * Assert:  normalizedContent equals `"hello\n"`, sha256Hex equals the known SHA-256 digest of `"hello\n"`, sha256Hex matches `/^[0-9a-f]{64}$/`, and repeated calls return identical digests.
 */
test("lfSha256Digest preserves LF-only content and computes deterministic digest", () => {
  // Arrange
  const deps = buildLfSha256DigestDeps();
  const params = buildLfSha256DigestParams();
  const payload = buildLfSha256DigestPayload({ content: "hello\n" });

  // Act
  const first = lfSha256Digest(deps, params, payload);
  const second = lfSha256Digest(deps, params, payload);

  // Assert
  assert.equal(first.normalizedContent, "hello\n");
  assert.equal(first.sha256Hex, SHA256_HELLO_LF_HEX);
  assert.match(first.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(second.sha256Hex, first.sha256Hex);
}); // lfSha256Digest preserves LF-only content and computes deterministic digest

/**
 * Covers: REQ-M1-DIG-01, BRANCH-CRLF-AND-CR-NORMALIZED
 * Contract: given CRLF (`\r\n`) content, collapses each `\r\n` pair into a single `\n` so normalizedContent has zero `\r` characters and sha256Hex equals the digest of the equivalent LF-only input.
 * Arrange: empty deps, empty params, a CRLF payload `"hello\r\n"` and the equivalent LF-only payload `"hello\n"`.
 * Act:     call lfSha256Digest on both payloads.
 * Assert:  CRLF result normalizedContent equals `"hello\n"` with zero `\r` characters, matches `/^[0-9a-f]{64}$/`, equals the known `"hello\n"` digest, and equals the LF-only call's sha256Hex.
 */
test("lfSha256Digest collapses CRLF to single LF and matches LF-only digest", () => {
  // Arrange
  const deps = buildLfSha256DigestDeps();
  const params = buildLfSha256DigestParams();
  const crlfPayload = buildLfSha256DigestPayload({ content: "hello\r\n" });
  const lfPayload = buildLfSha256DigestPayload({ content: "hello\n" });

  // Act
  const crlfResult = lfSha256Digest(deps, params, crlfPayload);
  const lfResult = lfSha256Digest(deps, params, lfPayload);

  // Assert
  assert.equal(crlfResult.normalizedContent, "hello\n");
  assert.equal(crlfResult.normalizedContent.includes("\r"), false);
  assert.match(crlfResult.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(crlfResult.sha256Hex, SHA256_HELLO_LF_HEX);
  assert.equal(crlfResult.sha256Hex, lfResult.sha256Hex);
}); // lfSha256Digest collapses CRLF to single LF and matches LF-only digest

/**
 * Covers: REQ-M1-DIG-01, BRANCH-CRLF-AND-CR-NORMALIZED
 * Contract: given mixed `\r\n`, standalone `\r`, and `\n` line endings (including UTF-8 characters), replaces every `\r\n` pair with a single `\n` before replacing standalone `\r` with `\n`, producing zero `\r` characters and the exact same digest as the equivalent LF-only input.
 * Arrange: empty deps, empty params, a mixed-ending payload `"alpha\r\nbeta\rgamma\n\r\nδ\r"` and the equivalent LF-only payload `"alpha\nbeta\ngamma\n\nδ\n"`.
 * Act:     call lfSha256Digest on both payloads.
 * Assert:  mixed result normalizedContent equals `"alpha\nbeta\ngamma\n\nδ\n"`, contains zero `\r` characters, sha256Hex matches `/^[0-9a-f]{64}$/`, and sha256Hex equals the LF-only call's sha256Hex.
 */
test("lfSha256Digest normalizes mixed CRLF, standalone CR, and LF identically to LF-only input", () => {
  // Arrange
  const deps = buildLfSha256DigestDeps();
  const params = buildLfSha256DigestParams();
  const mixedPayload = buildLfSha256DigestPayload({
    content: "alpha\r\nbeta\rgamma\n\r\nδ\r",
  });
  const lfPayload = buildLfSha256DigestPayload({
    content: "alpha\nbeta\ngamma\n\nδ\n",
  });

  // Act
  const mixedResult = lfSha256Digest(deps, params, mixedPayload);
  const lfResult = lfSha256Digest(deps, params, lfPayload);

  // Assert
  assert.equal(mixedResult.normalizedContent, "alpha\nbeta\ngamma\n\nδ\n");
  assert.equal(mixedResult.normalizedContent.includes("\r"), false);
  assert.match(mixedResult.sha256Hex, SHA256_HEX_PATTERN);
  assert.equal(mixedResult.sha256Hex, lfResult.sha256Hex);
}); // lfSha256Digest normalizes mixed CRLF, standalone CR, and LF identically to LF-only input
