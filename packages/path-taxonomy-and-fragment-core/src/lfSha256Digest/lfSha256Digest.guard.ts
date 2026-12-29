import type {
  LfSha256DigestDeps,
  LfSha256DigestFn,
  LfSha256DigestParams,
  LfSha256DigestPayload,
  LfSha256DigestReturn,
} from "./lfSha256Digest.interface.ts";

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

function isPlainObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runtime type guard for `LfSha256DigestDeps`. */
export function isLfSha256DigestDeps(
  value: unknown,
): value is LfSha256DigestDeps {
  return isPlainObjectRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for `LfSha256DigestParams`. */
export function isLfSha256DigestParams(
  value: unknown,
): value is LfSha256DigestParams {
  return isPlainObjectRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for `LfSha256DigestPayload`. */
export function isLfSha256DigestPayload(
  value: unknown,
): value is LfSha256DigestPayload {
  return (
    isPlainObjectRecord(value) &&
    "content" in value &&
    typeof value.content === "string"
  );
}

/** Runtime type guard for `LfSha256DigestReturn`. */
export function isLfSha256DigestReturn(
  value: unknown,
): value is LfSha256DigestReturn {
  return (
    isPlainObjectRecord(value) &&
    "normalizedContent" in value &&
    typeof value.normalizedContent === "string" &&
    !value.normalizedContent.includes("\r") &&
    "sha256Hex" in value &&
    typeof value.sha256Hex === "string" &&
    SHA256_HEX_PATTERN.test(value.sha256Hex)
  );
}

/** Runtime type guard for `LfSha256DigestFn`. */
export function isLfSha256DigestFn(value: unknown): value is LfSha256DigestFn {
  return typeof value === "function";
}
