import type {
  ComputeLfSha256Fn,
  ComputeLfSha256Params,
  ComputeLfSha256Payload,
  DigestAndFragmentPort,
  SpliceGitignoreBlockPortFn,
  ValidateGitignoreBlockPortFn,
} from "./digestAndFragmentPort.interface.ts";

function isPlainObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runtime type guard for `ComputeLfSha256Params`. */
export function isComputeLfSha256Params(
  value: unknown,
): value is ComputeLfSha256Params {
  return isPlainObjectRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for `ComputeLfSha256Payload`. */
export function isComputeLfSha256Payload(
  value: unknown,
): value is ComputeLfSha256Payload {
  return (
    isPlainObjectRecord(value) &&
    "content" in value &&
    typeof value.content === "string"
  );
}

/** Runtime type guard for `ComputeLfSha256Fn`. */
export function isComputeLfSha256Fn(
  value: unknown,
): value is ComputeLfSha256Fn {
  return typeof value === "function";
}

/** Runtime type guard for `SpliceGitignoreBlockPortFn`. */
export function isSpliceGitignoreBlockPortFn(
  value: unknown,
): value is SpliceGitignoreBlockPortFn {
  return typeof value === "function";
}

/** Runtime type guard for `ValidateGitignoreBlockPortFn`. */
export function isValidateGitignoreBlockPortFn(
  value: unknown,
): value is ValidateGitignoreBlockPortFn {
  return typeof value === "function";
}

/** Runtime type guard for `DigestAndFragmentPort`. */
export function isDigestAndFragmentPort(
  value: unknown,
): value is DigestAndFragmentPort {
  return (
    isPlainObjectRecord(value) &&
    "computeLfSha256" in value &&
    isComputeLfSha256Fn(value.computeLfSha256) &&
    "spliceGitignoreBlock" in value &&
    isSpliceGitignoreBlockPortFn(value.spliceGitignoreBlock) &&
    "validateGitignoreBlock" in value &&
    isValidateGitignoreBlockPortFn(value.validateGitignoreBlock)
  );
}
