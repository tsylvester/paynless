import type {
  ConfineTargetPathDeps,
  ConfineTargetPathEscapeError,
  ConfineTargetPathFailure,
  ConfineTargetPathFn,
  ConfineTargetPathInvalidPathError,
  ConfineTargetPathRequest,
  ConfineTargetPathResolutionError,
  ConfineTargetPathSuccess,
  ConfinedTargetPath,
  RealPathResolutionFailure,
  RealPathResolutionSuccess,
  ResolveRealPath,
} from "./confineTargetPath.interface.ts";

/** Override shape for `buildRealPathResolutionSuccess`. */
export type RealPathResolutionSuccessOverrides =
  Partial<RealPathResolutionSuccess>;

/** Corruption shape for `invalidateRealPathResolutionSuccess`. */
export type RealPathResolutionSuccessCorruptions = {
  [K in keyof RealPathResolutionSuccess]?: unknown;
};

/** Builds a valid `RealPathResolutionSuccess` fixture. */
export function buildRealPathResolutionSuccess(
  overrides?: RealPathResolutionSuccessOverrides,
): RealPathResolutionSuccess {
  const base: RealPathResolutionSuccess = {
    ok: true,
    realPath: "/workspace/target/docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `RealPathResolutionSuccess` typed as `unknown`. */
export function invalidateRealPathResolutionSuccess(
  corruptions: RealPathResolutionSuccessCorruptions,
): unknown {
  return { ...buildRealPathResolutionSuccess(), ...corruptions };
}

/** Override shape for `buildRealPathResolutionFailure`. */
export type RealPathResolutionFailureOverrides =
  Partial<RealPathResolutionFailure>;

/** Corruption shape for `invalidateRealPathResolutionFailure`. */
export type RealPathResolutionFailureCorruptions = {
  [K in keyof RealPathResolutionFailure]?: unknown;
};

/** Builds a valid `RealPathResolutionFailure` fixture. */
export function buildRealPathResolutionFailure(
  overrides?: RealPathResolutionFailureOverrides,
): RealPathResolutionFailure {
  const base: RealPathResolutionFailure = {
    ok: false,
    kind: "notFound",
    cause: new Error("ENOENT: no such file or directory"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `RealPathResolutionFailure` typed as `unknown`. */
export function invalidateRealPathResolutionFailure(
  corruptions: RealPathResolutionFailureCorruptions,
): unknown {
  return { ...buildRealPathResolutionFailure(), ...corruptions };
}

/** Production-typed mock implementation of `ResolveRealPath` returning the input path as canonical. */
export const mockResolveRealPath: ResolveRealPath = async (hostPath) => {
  return buildRealPathResolutionSuccess({ realPath: hostPath });
};

/** Override shape for `buildConfineTargetPathDeps`. */
export type ConfineTargetPathDepsOverrides = Partial<ConfineTargetPathDeps>;

/** Corruption shape for `invalidateConfineTargetPathDeps`. */
export type ConfineTargetPathDepsCorruptions = {
  [K in keyof ConfineTargetPathDeps]?: unknown;
};

/** Builds a valid `ConfineTargetPathDeps` fixture. */
export function buildConfineTargetPathDeps(
  overrides?: ConfineTargetPathDepsOverrides,
): ConfineTargetPathDeps {
  const base: ConfineTargetPathDeps = {
    resolveRealPath: mockResolveRealPath,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathDeps` typed as `unknown`. */
export function invalidateConfineTargetPathDeps(
  corruptions: ConfineTargetPathDepsCorruptions,
): unknown {
  return { ...buildConfineTargetPathDeps(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathRequest`. */
export type ConfineTargetPathRequestOverrides =
  Partial<ConfineTargetPathRequest>;

/** Corruption shape for `invalidateConfineTargetPathRequest`. */
export type ConfineTargetPathRequestCorruptions = {
  [K in keyof ConfineTargetPathRequest]?: unknown;
};

/** Builds a valid `ConfineTargetPathRequest` fixture. */
export function buildConfineTargetPathRequest(
  overrides?: ConfineTargetPathRequestOverrides,
): ConfineTargetPathRequest {
  const base: ConfineTargetPathRequest = {
    rawPath: "docs/agents/index.md",
    allowTargetRoot: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathRequest` typed as `unknown`. */
export function invalidateConfineTargetPathRequest(
  corruptions: ConfineTargetPathRequestCorruptions,
): unknown {
  return { ...buildConfineTargetPathRequest(), ...corruptions };
}

/** Override shape for `buildConfinedTargetPath`. */
export type ConfinedTargetPathOverrides = Partial<ConfinedTargetPath>;

/** Corruption shape for `invalidateConfinedTargetPath`. */
export type ConfinedTargetPathCorruptions = {
  [K in keyof ConfinedTargetPath]?: unknown;
};

/** Builds a valid `ConfinedTargetPath` fixture. */
export function buildConfinedTargetPath(
  overrides?: ConfinedTargetPathOverrides,
): ConfinedTargetPath {
  const base: ConfinedTargetPath = {
    normalizedPath: "docs/agents/index.md",
    hostPath: "/workspace/target/docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfinedTargetPath` typed as `unknown`. */
export function invalidateConfinedTargetPath(
  corruptions: ConfinedTargetPathCorruptions,
): unknown {
  return { ...buildConfinedTargetPath(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathInvalidPathError`. */
export type ConfineTargetPathInvalidPathErrorOverrides =
  Partial<ConfineTargetPathInvalidPathError>;

/** Corruption shape for `invalidateConfineTargetPathInvalidPathError`. */
export type ConfineTargetPathInvalidPathErrorCorruptions = {
  [K in keyof ConfineTargetPathInvalidPathError]?: unknown;
};

/** Builds a valid `ConfineTargetPathInvalidPathError` fixture. */
export function buildConfineTargetPathInvalidPathError(
  overrides?: ConfineTargetPathInvalidPathErrorOverrides,
): ConfineTargetPathInvalidPathError {
  const base: ConfineTargetPathInvalidPathError = {
    kind: "invalidPath",
    message:
      "rawRequest must be a plain object with string rawPath, optional boolean allowTargetRoot, and no undeclared keys.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathInvalidPathError` typed as `unknown`. */
export function invalidateConfineTargetPathInvalidPathError(
  corruptions: ConfineTargetPathInvalidPathErrorCorruptions,
): unknown {
  return { ...buildConfineTargetPathInvalidPathError(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathEscapeError`. */
export type ConfineTargetPathEscapeErrorOverrides =
  Partial<ConfineTargetPathEscapeError>;

/** Corruption shape for `invalidateConfineTargetPathEscapeError`. */
export type ConfineTargetPathEscapeErrorCorruptions = {
  [K in keyof ConfineTargetPathEscapeError]?: unknown;
};

/** Builds a valid `ConfineTargetPathEscapeError` fixture. */
export function buildConfineTargetPathEscapeError(
  overrides?: ConfineTargetPathEscapeErrorOverrides,
): ConfineTargetPathEscapeError {
  const base: ConfineTargetPathEscapeError = {
    kind: "pathEscape",
    reason: "traversal",
    message: "Path must not contain '..' traversal segments.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathEscapeError` typed as `unknown`. */
export function invalidateConfineTargetPathEscapeError(
  corruptions: ConfineTargetPathEscapeErrorCorruptions,
): unknown {
  return { ...buildConfineTargetPathEscapeError(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathResolutionError`. */
export type ConfineTargetPathResolutionErrorOverrides =
  Partial<ConfineTargetPathResolutionError>;

/** Corruption shape for `invalidateConfineTargetPathResolutionError`. */
export type ConfineTargetPathResolutionErrorCorruptions = {
  [K in keyof ConfineTargetPathResolutionError]?: unknown;
};

/** Builds a valid `ConfineTargetPathResolutionError` fixture. */
export function buildConfineTargetPathResolutionError(
  overrides?: ConfineTargetPathResolutionErrorOverrides,
): ConfineTargetPathResolutionError {
  const base: ConfineTargetPathResolutionError = {
    kind: "resolutionError",
    message: "Canonical path resolution failed.",
    cause: new Error("EIO: input/output error"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathResolutionError` typed as `unknown`. */
export function invalidateConfineTargetPathResolutionError(
  corruptions: ConfineTargetPathResolutionErrorCorruptions,
): unknown {
  return { ...buildConfineTargetPathResolutionError(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathSuccess`. */
export type ConfineTargetPathSuccessOverrides =
  Partial<ConfineTargetPathSuccess>;

/** Corruption shape for `invalidateConfineTargetPathSuccess`. */
export type ConfineTargetPathSuccessCorruptions = {
  [K in keyof ConfineTargetPathSuccess]?: unknown;
};

/** Builds a valid `ConfineTargetPathSuccess` fixture. */
export function buildConfineTargetPathSuccess(
  overrides?: ConfineTargetPathSuccessOverrides,
): ConfineTargetPathSuccess {
  const base: ConfineTargetPathSuccess = {
    ok: true,
    value: buildConfinedTargetPath(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathSuccess` typed as `unknown`. */
export function invalidateConfineTargetPathSuccess(
  corruptions: ConfineTargetPathSuccessCorruptions,
): unknown {
  return { ...buildConfineTargetPathSuccess(), ...corruptions };
}

/** Override shape for `buildConfineTargetPathFailure`. */
export type ConfineTargetPathFailureOverrides =
  Partial<ConfineTargetPathFailure>;

/** Corruption shape for `invalidateConfineTargetPathFailure`. */
export type ConfineTargetPathFailureCorruptions = {
  [K in keyof ConfineTargetPathFailure]?: unknown;
};

/** Builds a valid `ConfineTargetPathFailure` fixture. */
export function buildConfineTargetPathFailure(
  overrides?: ConfineTargetPathFailureOverrides,
): ConfineTargetPathFailure {
  const base: ConfineTargetPathFailure = {
    ok: false,
    error: buildConfineTargetPathInvalidPathError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `ConfineTargetPathFailure` typed as `unknown`. */
export function invalidateConfineTargetPathFailure(
  corruptions: ConfineTargetPathFailureCorruptions,
): unknown {
  return { ...buildConfineTargetPathFailure(), ...corruptions };
}

/** Production-typed mock implementation of `ConfineTargetPathFn` returning default success. */
export const mockConfineTargetPath: ConfineTargetPathFn = async () => {
  return buildConfineTargetPathSuccess();
};

/**
 * Deterministic multi-sample generator of malformed and escaping untrusted
 * path confinement requests seeding `confineTargetPath.fuzz.ts` and unit
 * regression checks.
 */
export function generateMalformedConfineTargetPathRequests(
  seed = 1,
): readonly unknown[] {
  const suffix = String(Math.abs(Math.trunc(seed)));
  return [
    null,
    undefined,
    "",
    42,
    true,
    [],
    new Date(0),
    new Map<string, unknown>(),
    {},
    { ...buildConfineTargetPathRequest(), extraKey: suffix },
    invalidateConfineTargetPathRequest({ rawPath: 123 }),
    invalidateConfineTargetPathRequest({ rawPath: null }),
    invalidateConfineTargetPathRequest({ allowTargetRoot: "true" }),
    invalidateConfineTargetPathRequest({ allowTargetRoot: 1 }),
    buildConfineTargetPathRequest({ rawPath: "" }),
    buildConfineTargetPathRequest({ rawPath: "   \t\n" }),
    buildConfineTargetPathRequest({ rawPath: `docs/${suffix}\0evil` }),
    buildConfineTargetPathRequest({ rawPath: ".", allowTargetRoot: false }),
    buildConfineTargetPathRequest({ rawPath: "./", allowTargetRoot: false }),
    buildConfineTargetPathRequest({ rawPath: `/etc/passwd/${suffix}` }),
    buildConfineTargetPathRequest({
      rawPath: `\\windows\\system32\\${suffix}`,
    }),
    buildConfineTargetPathRequest({ rawPath: `C:\\escape\\${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `c:/escape/${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `D:relative\\${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `//server/share/${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `\\\\server\\share\\${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `../${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `docs/../../${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `docs\\..\\${suffix}` }),
    buildConfineTargetPathRequest({ rawPath: `a/link/../${suffix}` }),
  ];
}
