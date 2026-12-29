import { buildClassAClassification } from "../pathClassTypes/pathClassTypes.mock.ts";
import type {
  ClassifyRepoPathFn,
  ClassifyRepoPathParams,
  DedicatedClassADirResult,
  IsDedicatedClassADirFn,
  IsPaynlessConfigClassCExceptionFn,
  PathTaxonomyError,
  PathTaxonomyPort,
  PaynlessConfigExceptionResult,
  RepoPathPayload,
} from "./classifyRepoPath.interface.ts";

export type PathTaxonomyErrorOverrides = Partial<PathTaxonomyError>;

export function buildPathTaxonomyError(
  overrides?: PathTaxonomyErrorOverrides,
): PathTaxonomyError {
  const base: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type PathTaxonomyErrorCorruptions = {
  [K in keyof PathTaxonomyError]?: unknown;
};

export function invalidatePathTaxonomyError(
  corruptions: PathTaxonomyErrorCorruptions,
): unknown {
  return { ...buildPathTaxonomyError(), ...corruptions };
}

export type RepoPathPayloadOverrides = Partial<RepoPathPayload>;

export function buildRepoPathPayload(
  overrides?: RepoPathPayloadOverrides,
): RepoPathPayload {
  const base: RepoPathPayload = {
    rawPath: "docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type RepoPathPayloadCorruptions = {
  [K in keyof RepoPathPayload]?: unknown;
};

export function invalidateRepoPathPayload(
  corruptions: RepoPathPayloadCorruptions,
): unknown {
  return { ...buildRepoPathPayload(), ...corruptions };
}

export type ClassifyRepoPathParamsOverrides = Partial<ClassifyRepoPathParams>;

export function buildClassifyRepoPathParams(
  overrides?: ClassifyRepoPathParamsOverrides,
): ClassifyRepoPathParams {
  const base: ClassifyRepoPathParams = {
    evaluationContext: "consumer-repo",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ClassifyRepoPathParamsCorruptions = {
  [K in keyof ClassifyRepoPathParams]?: unknown;
};

export function invalidateClassifyRepoPathParams(
  corruptions: ClassifyRepoPathParamsCorruptions,
): unknown {
  return { ...buildClassifyRepoPathParams(), ...corruptions };
}

export type DedicatedClassADirResultOverrides =
  Partial<DedicatedClassADirResult>;

export function buildDedicatedClassADirResult(
  overrides?: DedicatedClassADirResultOverrides,
): DedicatedClassADirResult {
  const base: DedicatedClassADirResult = {
    normalizedPath: "docs/agents/index.md",
    inDedicatedClassADir: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type DedicatedClassADirResultCorruptions = {
  [K in keyof DedicatedClassADirResult]?: unknown;
};

export function invalidateDedicatedClassADirResult(
  corruptions: DedicatedClassADirResultCorruptions,
): unknown {
  return { ...buildDedicatedClassADirResult(), ...corruptions };
}

export type PaynlessConfigExceptionResultOverrides =
  Partial<PaynlessConfigExceptionResult>;

export function buildPaynlessConfigExceptionResult(
  overrides?: PaynlessConfigExceptionResultOverrides,
): PaynlessConfigExceptionResult {
  const base: PaynlessConfigExceptionResult = {
    normalizedPath: ".paynless.json",
    isPaynlessConfigException: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type PaynlessConfigExceptionResultCorruptions = {
  [K in keyof PaynlessConfigExceptionResult]?: unknown;
};

export function invalidatePaynlessConfigExceptionResult(
  corruptions: PaynlessConfigExceptionResultCorruptions,
): unknown {
  return { ...buildPaynlessConfigExceptionResult(), ...corruptions };
}

export const mockClassifyRepoPath: ClassifyRepoPathFn = () => {
  return buildClassAClassification();
};

export const mockIsDedicatedClassADir: IsDedicatedClassADirFn = () => {
  return buildDedicatedClassADirResult();
};

export const mockIsPaynlessConfigClassCException: IsPaynlessConfigClassCExceptionFn =
  () => {
    return buildPaynlessConfigExceptionResult();
  };

export type PathTaxonomyPortOverrides = Partial<PathTaxonomyPort>;

export function buildPathTaxonomyPort(
  overrides?: PathTaxonomyPortOverrides,
): PathTaxonomyPort {
  const base: PathTaxonomyPort = {
    classifyRepoPath: (params, payload) =>
      mockClassifyRepoPath({}, params, payload),
    isDedicatedClassADir: (params, payload) =>
      mockIsDedicatedClassADir({}, params, payload),
    isPaynlessConfigClassCException: (params, payload) =>
      mockIsPaynlessConfigClassCException({}, params, payload),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type PathTaxonomyPortCorruptions = {
  [K in keyof PathTaxonomyPort]?: unknown;
};

export function invalidatePathTaxonomyPort(
  corruptions: PathTaxonomyPortCorruptions,
): unknown {
  return { ...buildPathTaxonomyPort(), ...corruptions };
}

/**
 * Deterministic malformed and adversarial path payloads for fuzzing and negative testing.
 */
export const MALFORMED_REPO_PATH_SEEDS: readonly unknown[] = [
  null,
  undefined,
  42,
  true,
  [],
  {},
  { rawPath: null },
  { rawPath: 123 },
  { rawPath: "" },
  { rawPath: "." },
  { rawPath: "./" },
  { rawPath: "./." },
  { rawPath: "/" },
  { rawPath: "\\" },
  { rawPath: "/etc/passwd" },
  { rawPath: "\\windows\\system32\\cmd.exe" },
  { rawPath: "C:\\Users\\test\\file.txt" },
  { rawPath: "c:/repo/file.txt" },
  { rawPath: "D:relative-drive.txt" },
  { rawPath: ".." },
  { rawPath: "../secret" },
  { rawPath: "docs/../../secret" },
  { rawPath: "docs\\..\\..\\secret" },
  { rawPath: "docs/agents/\0index.md" },
  { rawPath: "\0" },
];
