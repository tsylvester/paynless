import { buildHarnessSchemaGuardError } from "../schemaVersionTypes/schemaVersionTypes.mock.ts";
import type {
  AllowlistGuardConfig,
  OrchestrateSettingsGuardConfig,
  ParsedGuardConfig,
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigFn,
  ParseGuardConfigParams,
  ParseGuardConfigPayload,
  ParseGuardConfigReturn,
  ParseGuardConfigSuccessReturn,
  ScopePolicyGuardConfig,
} from "./parseGuardConfigs.interface.ts";

/** Builds a valid {@link ParseGuardConfigDeps} fixture. */
export function buildParseGuardConfigDeps(): ParseGuardConfigDeps {
  return {};
}

/** Override type for {@link buildParseGuardConfigParams}. */
export type ParseGuardConfigParamsOverrides = Partial<ParseGuardConfigParams>;

/** Builds a valid {@link ParseGuardConfigParams} fixture. */
export function buildParseGuardConfigParams(
  overrides?: ParseGuardConfigParamsOverrides,
): ParseGuardConfigParams {
  const base: ParseGuardConfigParams = {
    kind: ".agent/terminal-guard/allowlist.json",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParseGuardConfigParams}. */
export type ParseGuardConfigParamsCorruptions = {
  [K in keyof ParseGuardConfigParams]?: unknown;
};

/** Builds a corrupted {@link ParseGuardConfigParams} value typed `unknown`. */
export function invalidateParseGuardConfigParams(
  corruptions: ParseGuardConfigParamsCorruptions,
): unknown {
  return { ...buildParseGuardConfigParams(), ...corruptions };
}

/** Override type for {@link buildParseGuardConfigPayload}. */
export type ParseGuardConfigPayloadOverrides = Partial<ParseGuardConfigPayload>;

/** Builds a valid {@link ParseGuardConfigPayload} fixture. */
export function buildParseGuardConfigPayload(
  overrides?: ParseGuardConfigPayloadOverrides,
): ParseGuardConfigPayload {
  const base: ParseGuardConfigPayload = {
    rawJson: JSON.stringify({
      schema_version: 1,
      toolchains: {
        typescript: {
          typecheck: ["tsc --noEmit"],
        },
      },
      allow: ["@typecheck"],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParseGuardConfigPayload}. */
export type ParseGuardConfigPayloadCorruptions = {
  [K in keyof ParseGuardConfigPayload]?: unknown;
};

/** Builds a corrupted {@link ParseGuardConfigPayload} value typed `unknown`. */
export function invalidateParseGuardConfigPayload(
  corruptions: ParseGuardConfigPayloadCorruptions,
): unknown {
  return { ...buildParseGuardConfigPayload(), ...corruptions };
}

/** Override type for {@link buildAllowlistGuardConfig}. */
export type AllowlistGuardConfigOverrides = Partial<AllowlistGuardConfig>;

/** Builds a valid {@link AllowlistGuardConfig} fixture. */
export function buildAllowlistGuardConfig(
  overrides?: AllowlistGuardConfigOverrides,
): AllowlistGuardConfig {
  const base: AllowlistGuardConfig = {
    kind: ".agent/terminal-guard/allowlist.json",
    schema_version: 1,
    fields: {
      schema_version: 1,
      toolchains: {
        typescript: {
          typecheck: ["tsc --noEmit"],
        },
      },
      allow: ["@typecheck"],
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateAllowlistGuardConfig}. */
export type AllowlistGuardConfigCorruptions = {
  [K in keyof AllowlistGuardConfig]?: unknown;
};

/** Builds a corrupted {@link AllowlistGuardConfig} value typed `unknown`. */
export function invalidateAllowlistGuardConfig(
  corruptions: AllowlistGuardConfigCorruptions,
): unknown {
  return { ...buildAllowlistGuardConfig(), ...corruptions };
}

/** Override type for {@link buildScopePolicyGuardConfig}. */
export type ScopePolicyGuardConfigOverrides = Partial<ScopePolicyGuardConfig>;

/** Builds a valid {@link ScopePolicyGuardConfig} fixture. */
export function buildScopePolicyGuardConfig(
  overrides?: ScopePolicyGuardConfigOverrides,
): ScopePolicyGuardConfig {
  const base: ScopePolicyGuardConfig = {
    kind: ".agent/scope-guard/policy.json",
    schema_version: 1,
    fields: {
      schema_version: 1,
      protected: [".agent/orchestrate/settings.json"],
      roles: {
        implement: { read: "any", write: "any" },
        "validate-discovery": { read: "any", write: [] },
      },
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateScopePolicyGuardConfig}. */
export type ScopePolicyGuardConfigCorruptions = {
  [K in keyof ScopePolicyGuardConfig]?: unknown;
};

/** Builds a corrupted {@link ScopePolicyGuardConfig} value typed `unknown`. */
export function invalidateScopePolicyGuardConfig(
  corruptions: ScopePolicyGuardConfigCorruptions,
): unknown {
  return { ...buildScopePolicyGuardConfig(), ...corruptions };
}

/** Override type for {@link buildOrchestrateSettingsGuardConfig}. */
export type OrchestrateSettingsGuardConfigOverrides =
  Partial<OrchestrateSettingsGuardConfig>;

/** Builds a valid {@link OrchestrateSettingsGuardConfig} fixture. */
export function buildOrchestrateSettingsGuardConfig(
  overrides?: OrchestrateSettingsGuardConfigOverrides,
): OrchestrateSettingsGuardConfig {
  const base: OrchestrateSettingsGuardConfig = {
    kind: ".agent/orchestrate/settings.json",
    schema_version: 1,
    fields: {
      schema_version: 1,
      loopBound: 3,
      worktreeRoot: ".agent/worktrees",
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateOrchestrateSettingsGuardConfig}. */
export type OrchestrateSettingsGuardConfigCorruptions = {
  [K in keyof OrchestrateSettingsGuardConfig]?: unknown;
};

/** Builds a corrupted {@link OrchestrateSettingsGuardConfig} value typed `unknown`. */
export function invalidateOrchestrateSettingsGuardConfig(
  corruptions: OrchestrateSettingsGuardConfigCorruptions,
): unknown {
  return { ...buildOrchestrateSettingsGuardConfig(), ...corruptions };
}

/** Builds a valid {@link ParsedGuardConfig} fixture. */
export function buildParsedGuardConfig(
  override?: ParsedGuardConfig,
): ParsedGuardConfig {
  return override !== undefined ? override : buildAllowlistGuardConfig();
}

/** Override type for {@link buildParseGuardConfigSuccessReturn}. */
export type ParseGuardConfigSuccessReturnOverrides =
  Partial<ParseGuardConfigSuccessReturn>;

/** Builds a valid {@link ParseGuardConfigSuccessReturn} fixture. */
export function buildParseGuardConfigSuccessReturn(
  overrides?: ParseGuardConfigSuccessReturnOverrides,
): ParseGuardConfigSuccessReturn {
  const base: ParseGuardConfigSuccessReturn = {
    ok: true,
    config: buildAllowlistGuardConfig(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParseGuardConfigSuccessReturn}. */
export type ParseGuardConfigSuccessReturnCorruptions = {
  [K in keyof ParseGuardConfigSuccessReturn]?: unknown;
};

/** Builds a corrupted {@link ParseGuardConfigSuccessReturn} value typed `unknown`. */
export function invalidateParseGuardConfigSuccessReturn(
  corruptions: ParseGuardConfigSuccessReturnCorruptions,
): unknown {
  return { ...buildParseGuardConfigSuccessReturn(), ...corruptions };
}

/** Override type for {@link buildParseGuardConfigErrorReturn}. */
export type ParseGuardConfigErrorReturnOverrides =
  Partial<ParseGuardConfigErrorReturn>;

/** Builds a valid {@link ParseGuardConfigErrorReturn} fixture. */
export function buildParseGuardConfigErrorReturn(
  overrides?: ParseGuardConfigErrorReturnOverrides,
): ParseGuardConfigErrorReturn {
  const base: ParseGuardConfigErrorReturn = {
    ok: false,
    error: buildHarnessSchemaGuardError({
      detail: "malformed-or-non-declarative-json",
      message: "Guard config input is not valid declarative JSON.",
      kind: ".agent/terminal-guard/allowlist.json",
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParseGuardConfigErrorReturn}. */
export type ParseGuardConfigErrorReturnCorruptions = {
  [K in keyof ParseGuardConfigErrorReturn]?: unknown;
};

/** Builds a corrupted {@link ParseGuardConfigErrorReturn} value typed `unknown`. */
export function invalidateParseGuardConfigErrorReturn(
  corruptions: ParseGuardConfigErrorReturnCorruptions,
): unknown {
  return { ...buildParseGuardConfigErrorReturn(), ...corruptions };
}

/** Builds a valid {@link ParseGuardConfigReturn} fixture. */
export function buildParseGuardConfigReturn(
  override?: ParseGuardConfigReturn,
): ParseGuardConfigReturn {
  return override !== undefined
    ? override
    : buildParseGuardConfigSuccessReturn();
}

/** Standalone function mock for {@link ParseGuardConfigFn}. */
export const mockParseGuardConfig: ParseGuardConfigFn = (
  _deps,
  _params,
  _payload,
) => {
  void _deps;
  void _params;
  void _payload;
  return buildParseGuardConfigSuccessReturn();
};

/**
 * Deterministic malformed-encoding seeds for untrusted guard-config fuzzing
 * and unit regression replay (`REQ-M1-SCH-01`, `REQ-M1-SCH-06`).
 */
export function generateMalformedGuardConfigJsonSamples(): readonly string[] {
  return [
    "",
    "   ",
    "{",
    '{"schema_version": 1,}',
    "module.exports = { schema_version: 1 };",
    "export default { schema_version: 1 };",
    'require("./allowlist.json")',
    "[]",
    "null",
    '"string-root"',
    "1",
    "true",
    "{}",
    '{"schema_version": "1"}',
    '{"schema_version": "1.0.0"}',
    '{"schema_version": 1.5}',
    '{"schema_version": 0}',
    '{"schema_version": 2}',
    '{"schema_version": -1}',
    '{"schema_version": null}',
    '{"schema_version": 1, "toolchains": "invalid"}',
    '{"schema_version": 1, "toolchains": {"typescript": "invalid"}}',
    '{"schema_version": 1, "toolchains": {"typescript": {"typecheck": []}}}',
    '{"schema_version": 1, "roles": "invalid"}',
    '{"schema_version": 1, "roles": {"implement": {"read": 123, "write": "any"}}}',
    '{"schema_version": 1, "loopBound": 0, "worktreeRoot": ".agent/worktrees"}',
    '{"schema_version": 1, "loopBound": 3, "worktreeRoot": ""}',
  ];
}
