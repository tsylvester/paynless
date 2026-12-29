import type {
  GitignoreBlockSpliceError,
  SpliceGitignoreBlockDeps,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockFn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockDeps,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockFn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.interface.ts";

export type GitignoreBlockSpliceErrorOverrides =
  Partial<GitignoreBlockSpliceError>;
export type GitignoreBlockSpliceErrorCorruptions = {
  [K in keyof GitignoreBlockSpliceError]?: unknown;
};

export function buildGitignoreBlockSpliceError(
  overrides?: GitignoreBlockSpliceErrorOverrides,
): GitignoreBlockSpliceError {
  const base: GitignoreBlockSpliceError = {
    disposition: "valueRefusal",
    reason: "invalidPayload",
    message: "Invalid gitignore block splice payload.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitignoreBlockSpliceError(
  corruptions: GitignoreBlockSpliceErrorCorruptions,
): unknown {
  return { ...buildGitignoreBlockSpliceError(), ...corruptions };
}

export function buildSpliceGitignoreBlockDeps(): SpliceGitignoreBlockDeps {
  return {};
}

export function buildSpliceGitignoreBlockParams(): SpliceGitignoreBlockParams {
  return {};
}

export type SpliceGitignoreBlockPayloadOverrides =
  Partial<SpliceGitignoreBlockPayload>;
export type SpliceGitignoreBlockPayloadCorruptions = {
  [K in keyof SpliceGitignoreBlockPayload]?: unknown;
};

export function buildSpliceGitignoreBlockPayload(
  overrides?: SpliceGitignoreBlockPayloadOverrides,
): SpliceGitignoreBlockPayload {
  const base: SpliceGitignoreBlockPayload = {
    existingContent: "node_modules/\n",
    managedBlock: ".agent/worktrees/\n.agent/handoffs/",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateSpliceGitignoreBlockPayload(
  corruptions: SpliceGitignoreBlockPayloadCorruptions,
): unknown {
  return { ...buildSpliceGitignoreBlockPayload(), ...corruptions };
}

export type SpliceGitignoreBlockValueOverrides =
  Partial<SpliceGitignoreBlockValue>;
export type SpliceGitignoreBlockValueCorruptions = {
  [K in keyof SpliceGitignoreBlockValue]?: unknown;
};

export function buildSpliceGitignoreBlockValue(
  overrides?: SpliceGitignoreBlockValueOverrides,
): SpliceGitignoreBlockValue {
  const base: SpliceGitignoreBlockValue = {
    content:
      "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n",
    action: "appended",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateSpliceGitignoreBlockValue(
  corruptions: SpliceGitignoreBlockValueCorruptions,
): unknown {
  return { ...buildSpliceGitignoreBlockValue(), ...corruptions };
}

export type SpliceGitignoreBlockSuccessReturnOverrides =
  Partial<SpliceGitignoreBlockSuccessReturn>;
export type SpliceGitignoreBlockSuccessReturnCorruptions = {
  [K in keyof SpliceGitignoreBlockSuccessReturn]?: unknown;
};

export function buildSpliceGitignoreBlockSuccessReturn(
  overrides?: SpliceGitignoreBlockSuccessReturnOverrides,
): SpliceGitignoreBlockSuccessReturn {
  const base: SpliceGitignoreBlockSuccessReturn = {
    ok: true,
    value: buildSpliceGitignoreBlockValue(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateSpliceGitignoreBlockSuccessReturn(
  corruptions: SpliceGitignoreBlockSuccessReturnCorruptions,
): unknown {
  return { ...buildSpliceGitignoreBlockSuccessReturn(), ...corruptions };
}

export type SpliceGitignoreBlockErrorReturnOverrides =
  Partial<SpliceGitignoreBlockErrorReturn>;
export type SpliceGitignoreBlockErrorReturnCorruptions = {
  [K in keyof SpliceGitignoreBlockErrorReturn]?: unknown;
};

export function buildSpliceGitignoreBlockErrorReturn(
  overrides?: SpliceGitignoreBlockErrorReturnOverrides,
): SpliceGitignoreBlockErrorReturn {
  const base: SpliceGitignoreBlockErrorReturn = {
    ok: false,
    error: buildGitignoreBlockSpliceError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateSpliceGitignoreBlockErrorReturn(
  corruptions: SpliceGitignoreBlockErrorReturnCorruptions,
): unknown {
  return { ...buildSpliceGitignoreBlockErrorReturn(), ...corruptions };
}

export function buildValidateGitignoreBlockDeps(): ValidateGitignoreBlockDeps {
  return {};
}

export function buildValidateGitignoreBlockParams(): ValidateGitignoreBlockParams {
  return {};
}

export type ValidateGitignoreBlockPayloadOverrides =
  Partial<ValidateGitignoreBlockPayload>;
export type ValidateGitignoreBlockPayloadCorruptions = {
  [K in keyof ValidateGitignoreBlockPayload]?: unknown;
};

export function buildValidateGitignoreBlockPayload(
  overrides?: ValidateGitignoreBlockPayloadOverrides,
): ValidateGitignoreBlockPayload {
  const base: ValidateGitignoreBlockPayload = {
    content:
      "node_modules/\n# >>> paynless managed\n.agent/worktrees/\n# <<< paynless managed\n",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateValidateGitignoreBlockPayload(
  corruptions: ValidateGitignoreBlockPayloadCorruptions,
): unknown {
  return { ...buildValidateGitignoreBlockPayload(), ...corruptions };
}

export type ValidateGitignoreBlockValueOverrides =
  Partial<ValidateGitignoreBlockValue>;
export type ValidateGitignoreBlockValueCorruptions = {
  [K in keyof ValidateGitignoreBlockValue]?: unknown;
};

export function buildValidateGitignoreBlockValue(
  overrides?: ValidateGitignoreBlockValueOverrides,
): ValidateGitignoreBlockValue {
  const base: ValidateGitignoreBlockValue = {
    managedBlock: ".agent/worktrees/",
    startLineIndex: 1,
    endLineIndex: 3,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateValidateGitignoreBlockValue(
  corruptions: ValidateGitignoreBlockValueCorruptions,
): unknown {
  return { ...buildValidateGitignoreBlockValue(), ...corruptions };
}

export type ValidateGitignoreBlockSuccessReturnOverrides =
  Partial<ValidateGitignoreBlockSuccessReturn>;
export type ValidateGitignoreBlockSuccessReturnCorruptions = {
  [K in keyof ValidateGitignoreBlockSuccessReturn]?: unknown;
};

export function buildValidateGitignoreBlockSuccessReturn(
  overrides?: ValidateGitignoreBlockSuccessReturnOverrides,
): ValidateGitignoreBlockSuccessReturn {
  const base: ValidateGitignoreBlockSuccessReturn = {
    ok: true,
    value: buildValidateGitignoreBlockValue(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateValidateGitignoreBlockSuccessReturn(
  corruptions: ValidateGitignoreBlockSuccessReturnCorruptions,
): unknown {
  return { ...buildValidateGitignoreBlockSuccessReturn(), ...corruptions };
}

export type ValidateGitignoreBlockErrorReturnOverrides =
  Partial<ValidateGitignoreBlockErrorReturn>;
export type ValidateGitignoreBlockErrorReturnCorruptions = {
  [K in keyof ValidateGitignoreBlockErrorReturn]?: unknown;
};

export function buildValidateGitignoreBlockErrorReturn(
  overrides?: ValidateGitignoreBlockErrorReturnOverrides,
): ValidateGitignoreBlockErrorReturn {
  const base: ValidateGitignoreBlockErrorReturn = {
    ok: false,
    error: buildGitignoreBlockSpliceError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateValidateGitignoreBlockErrorReturn(
  corruptions: ValidateGitignoreBlockErrorReturnCorruptions,
): unknown {
  return { ...buildValidateGitignoreBlockErrorReturn(), ...corruptions };
}

export const mockSpliceGitignoreBlock: SpliceGitignoreBlockFn = (
  _deps,
  _params,
  _payload,
) => {
  void _deps;
  void _params;
  void _payload;
  return buildSpliceGitignoreBlockSuccessReturn();
};

export const mockValidateGitignoreBlock: ValidateGitignoreBlockFn = (
  _deps,
  _params,
  _payload,
) => {
  void _deps;
  void _params;
  void _payload;
  return buildValidateGitignoreBlockSuccessReturn();
};

export function generateMalformedSplicePayloads(): readonly unknown[] {
  return [
    null,
    undefined,
    42,
    "not-an-object",
    [],
    {},
    invalidateSpliceGitignoreBlockPayload({ existingContent: 123 }),
    invalidateSpliceGitignoreBlockPayload({ managedBlock: null }),
    buildSpliceGitignoreBlockPayload({
      managedBlock: "# >>> paynless managed\nsecret/",
    }),
    buildSpliceGitignoreBlockPayload({
      managedBlock: "secret/\n# <<< paynless managed",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent: "  # >>> paynless managed\n# <<< paynless managed\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent: "# >>> paynless managed extra\n# <<< paynless managed\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent:
        "# >>> paynless managed\n# >>> paynless managed\n# <<< paynless managed\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent:
        "# >>> paynless managed\n# <<< paynless managed\n# <<< paynless managed\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent: "# >>> paynless managed\n.agent/worktrees/\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent: ".agent/worktrees/\n# <<< paynless managed\n",
    }),
    buildSpliceGitignoreBlockPayload({
      existingContent: "# <<< paynless managed\n# >>> paynless managed\n",
    }),
  ];
}

export function generateMalformedValidatePayloads(): readonly unknown[] {
  return [
    null,
    undefined,
    42,
    "not-an-object",
    [],
    {},
    invalidateValidateGitignoreBlockPayload({ content: 99 }),
    buildValidateGitignoreBlockPayload({ content: "node_modules/\ndist/\n" }),
    buildValidateGitignoreBlockPayload({
      content: "# >>> paynless managed trailing\n# <<< paynless managed\n",
    }),
    buildValidateGitignoreBlockPayload({
      content: "  # <<< paynless managed\n",
    }),
    buildValidateGitignoreBlockPayload({
      content:
        "# >>> paynless managed\n# >>> paynless managed\n# <<< paynless managed\n",
    }),
    buildValidateGitignoreBlockPayload({
      content:
        "# >>> paynless managed\n# <<< paynless managed\n# <<< paynless managed\n",
    }),
    buildValidateGitignoreBlockPayload({
      content: "# >>> paynless managed\nonly-start/\n",
    }),
    buildValidateGitignoreBlockPayload({
      content: "only-end/\n# <<< paynless managed\n",
    }),
    buildValidateGitignoreBlockPayload({
      content: "# <<< paynless managed\n# >>> paynless managed\n",
    }),
  ];
}
