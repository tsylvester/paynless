import assert from "node:assert/strict";
import { test } from "node:test";
import { buildHarnessSchemaGuardError } from "../schemaVersionTypes/schemaVersionTypes.mock.ts";
import {
  isAllowlistConfigKind,
  isAllowlistGuardConfig,
  isOrchestrateSettingsConfigKind,
  isOrchestrateSettingsGuardConfig,
  isParsedGuardConfig,
  isParseGuardConfigDeps,
  isParseGuardConfigErrorReturn,
  isParseGuardConfigFn,
  isParseGuardConfigParams,
  isParseGuardConfigPayload,
  isParseGuardConfigReturn,
  isParseGuardConfigSuccessReturn,
  isScopePolicyConfigKind,
  isScopePolicyGuardConfig,
} from "./parseGuardConfigs.guard.ts";
import {
  ALLOWLIST_CONFIG_KINDS,
  ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  SCOPE_POLICY_CONFIG_KINDS,
} from "./parseGuardConfigs.interface.ts";
import {
  buildAllowlistGuardConfig,
  buildOrchestrateSettingsGuardConfig,
  buildParsedGuardConfig,
  buildParseGuardConfigDeps,
  buildParseGuardConfigErrorReturn,
  buildParseGuardConfigParams,
  buildParseGuardConfigPayload,
  buildParseGuardConfigReturn,
  buildParseGuardConfigSuccessReturn,
  buildScopePolicyGuardConfig,
  invalidateAllowlistGuardConfig,
  invalidateOrchestrateSettingsGuardConfig,
  invalidateParseGuardConfigErrorReturn,
  invalidateParseGuardConfigParams,
  invalidateParseGuardConfigPayload,
  invalidateParseGuardConfigSuccessReturn,
  invalidateScopePolicyGuardConfig,
  mockParseGuardConfig,
} from "./parseGuardConfigs.mock.ts";

/** Contract: isAllowlistConfigKind accepts both allowlist kinds and rejects all non-members. */
test("isAllowlistConfigKind accepts allowlist kinds and rejects non-members", () => {
  for (const kind of ALLOWLIST_CONFIG_KINDS) {
    assert(isAllowlistConfigKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    [],
    {},
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
    "paynless-manifest.json",
  ]) {
    assert(!isAllowlistConfigKind(invalid));
  }
}); // isAllowlistConfigKind accepts allowlist kinds and rejects non-members

/** Contract: isScopePolicyConfigKind accepts scope-guard policy.json and rejects all non-members. */
test("isScopePolicyConfigKind accepts policy.json and rejects non-members", () => {
  for (const kind of SCOPE_POLICY_CONFIG_KINDS) {
    assert(isScopePolicyConfigKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    [],
    {},
    ".agent/terminal-guard/allowlist.json",
    ".agent/orchestrate/settings.json",
  ]) {
    assert(!isScopePolicyConfigKind(invalid));
  }
}); // isScopePolicyConfigKind accepts policy.json and rejects non-members

/** Contract: isOrchestrateSettingsConfigKind accepts both orchestrate settings kinds and rejects all non-members. */
test("isOrchestrateSettingsConfigKind accepts settings kinds and rejects non-members", () => {
  for (const kind of ORCHESTRATE_SETTINGS_CONFIG_KINDS) {
    assert(isOrchestrateSettingsConfigKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    [],
    {},
    ".agent/terminal-guard/allowlist.json",
    ".agent/scope-guard/policy.json",
  ]) {
    assert(!isOrchestrateSettingsConfigKind(invalid));
  }
}); // isOrchestrateSettingsConfigKind accepts settings kinds and rejects non-members

/** Contract: isParseGuardConfigDeps accepts empty plain objects and rejects non-objects and non-empty objects. */
test("isParseGuardConfigDeps accepts empty plain objects and rejects invalid values", () => {
  assert(isParseGuardConfigDeps(buildParseGuardConfigDeps()));
  for (const invalid of [null, undefined, 7, "x", [], { extra: true }]) {
    assert(!isParseGuardConfigDeps(invalid));
  }
}); // isParseGuardConfigDeps accepts empty plain objects and rejects invalid values

/** Contract: case 1 — isParseGuardConfigParams accepts the builder's valid default. */
test("isParseGuardConfigParams accepts the valid default", () => {
  assert(isParseGuardConfigParams(buildParseGuardConfigParams()));
}); // isParseGuardConfigParams accepts the valid default

/** Contract: case 2 — isParseGuardConfigParams accepts valid overrides. */
test("isParseGuardConfigParams accepts valid overrides", () => {
  assert(
    isParseGuardConfigParams(
      buildParseGuardConfigParams({
        kind: ".agent/orchestrate/settings.local.json",
      }),
    ),
  );
}); // isParseGuardConfigParams accepts valid overrides

/** Contract: case 3 — isParseGuardConfigParams rejects null, undefined, primitives, and arrays. */
test("isParseGuardConfigParams rejects non-objects", () => {
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isParseGuardConfigParams(invalid));
  }
}); // isParseGuardConfigParams rejects non-objects

/** Contract: case 4 — isParseGuardConfigParams rejects each corrupted property. */
test("isParseGuardConfigParams rejects corrupted kind", () => {
  assert(
    !isParseGuardConfigParams(
      invalidateParseGuardConfigParams({ kind: "paynless-manifest.json" }),
    ),
  );
  assert(
    !isParseGuardConfigParams(invalidateParseGuardConfigParams({ kind: 42 })),
  );
}); // isParseGuardConfigParams rejects corrupted kind

/** Contract: case 5 — isParseGuardConfigParams rejects omitted required properties. */
test("isParseGuardConfigParams rejects omitted kind", () => {
  const { kind: _kind, ...missingKind } = buildParseGuardConfigParams();
  void _kind;
  assert(!isParseGuardConfigParams(missingKind));
}); // isParseGuardConfigParams rejects omitted kind

/** Contract: case 1 — isParseGuardConfigPayload accepts the builder's valid default. */
test("isParseGuardConfigPayload accepts the valid default", () => {
  assert(isParseGuardConfigPayload(buildParseGuardConfigPayload()));
}); // isParseGuardConfigPayload accepts the valid default

/** Contract: case 2 — isParseGuardConfigPayload accepts valid overrides. */
test("isParseGuardConfigPayload accepts valid overrides", () => {
  assert(
    isParseGuardConfigPayload(buildParseGuardConfigPayload({ rawJson: "{}" })),
  );
}); // isParseGuardConfigPayload accepts valid overrides

/** Contract: case 3 — isParseGuardConfigPayload rejects null, undefined, primitives, and arrays. */
test("isParseGuardConfigPayload rejects non-objects", () => {
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isParseGuardConfigPayload(invalid));
  }
}); // isParseGuardConfigPayload rejects non-objects

/** Contract: case 4 — isParseGuardConfigPayload rejects each corrupted property. */
test("isParseGuardConfigPayload rejects corrupted rawJson", () => {
  assert(
    !isParseGuardConfigPayload(
      invalidateParseGuardConfigPayload({ rawJson: 123 }),
    ),
  );
  assert(
    !isParseGuardConfigPayload(
      invalidateParseGuardConfigPayload({ rawJson: null }),
    ),
  );
}); // isParseGuardConfigPayload rejects corrupted rawJson

/** Contract: case 5 — isParseGuardConfigPayload rejects omitted required properties. */
test("isParseGuardConfigPayload rejects omitted rawJson", () => {
  const { rawJson: _rawJson, ...missingRawJson } =
    buildParseGuardConfigPayload();
  void _rawJson;
  assert(!isParseGuardConfigPayload(missingRawJson));
}); // isParseGuardConfigPayload rejects omitted rawJson

/** Contract: case 1 — isAllowlistGuardConfig accepts the builder's valid default. */
test("isAllowlistGuardConfig accepts the valid default", () => {
  assert(isAllowlistGuardConfig(buildAllowlistGuardConfig()));
}); // isAllowlistGuardConfig accepts the valid default

/** Contract: case 2 — isAllowlistGuardConfig accepts valid overrides. */
test("isAllowlistGuardConfig accepts valid overrides", () => {
  assert(
    isAllowlistGuardConfig(
      buildAllowlistGuardConfig({
        kind: ".agent/terminal-guard/allowlist.local.json",
      }),
    ),
  );
}); // isAllowlistGuardConfig accepts valid overrides

/** Contract: case 3 — isAllowlistGuardConfig rejects null, undefined, primitives, and arrays. */
test("isAllowlistGuardConfig rejects non-objects", () => {
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isAllowlistGuardConfig(invalid));
  }
}); // isAllowlistGuardConfig rejects non-objects

/** Contract: case 4 — isAllowlistGuardConfig rejects each corrupted property. */
test("isAllowlistGuardConfig rejects each corrupted property", () => {
  assert(
    !isAllowlistGuardConfig(
      invalidateAllowlistGuardConfig({
        kind: ".agent/scope-guard/policy.json",
      }),
    ),
  );
  assert(
    !isAllowlistGuardConfig(
      invalidateAllowlistGuardConfig({ schema_version: 2 }),
    ),
  );
  assert(
    !isAllowlistGuardConfig(invalidateAllowlistGuardConfig({ fields: null })),
  );
}); // isAllowlistGuardConfig rejects each corrupted property

/** Contract: case 5 — isAllowlistGuardConfig rejects each omitted required property. */
test("isAllowlistGuardConfig rejects omitted required properties", () => {
  const { kind: _k, ...missingKind } = buildAllowlistGuardConfig();
  const { schema_version: _v, ...missingVersion } = buildAllowlistGuardConfig();
  const { fields: _f, ...missingFields } = buildAllowlistGuardConfig();
  void _k;
  void _v;
  void _f;
  assert(!isAllowlistGuardConfig(missingKind));
  assert(!isAllowlistGuardConfig(missingVersion));
  assert(!isAllowlistGuardConfig(missingFields));
}); // isAllowlistGuardConfig rejects omitted required properties

/** Contract: case 1 — isScopePolicyGuardConfig accepts the builder's valid default. */
test("isScopePolicyGuardConfig accepts the valid default", () => {
  assert(isScopePolicyGuardConfig(buildScopePolicyGuardConfig()));
}); // isScopePolicyGuardConfig accepts the valid default

/** Contract: case 2 — isScopePolicyGuardConfig accepts valid overrides. */
test("isScopePolicyGuardConfig accepts valid overrides", () => {
  assert(
    isScopePolicyGuardConfig(
      buildScopePolicyGuardConfig({ fields: { schema_version: 1, roles: {} } }),
    ),
  );
}); // isScopePolicyGuardConfig accepts valid overrides

/** Contract: case 3 — isScopePolicyGuardConfig rejects null, undefined, primitives, and arrays. */
test("isScopePolicyGuardConfig rejects non-objects", () => {
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isScopePolicyGuardConfig(invalid));
  }
}); // isScopePolicyGuardConfig rejects non-objects

/** Contract: case 4 — isScopePolicyGuardConfig rejects each corrupted property. */
test("isScopePolicyGuardConfig rejects each corrupted property", () => {
  assert(
    !isScopePolicyGuardConfig(
      invalidateScopePolicyGuardConfig({
        kind: ".agent/orchestrate/settings.json",
      }),
    ),
  );
  assert(
    !isScopePolicyGuardConfig(
      invalidateScopePolicyGuardConfig({ schema_version: "1" }),
    ),
  );
  assert(
    !isScopePolicyGuardConfig(invalidateScopePolicyGuardConfig({ fields: [] })),
  );
}); // isScopePolicyGuardConfig rejects each corrupted property

/** Contract: case 5 — isScopePolicyGuardConfig rejects each omitted required property. */
test("isScopePolicyGuardConfig rejects omitted required properties", () => {
  const { kind: _k, ...missingKind } = buildScopePolicyGuardConfig();
  const { schema_version: _v, ...missingVersion } =
    buildScopePolicyGuardConfig();
  const { fields: _f, ...missingFields } = buildScopePolicyGuardConfig();
  void _k;
  void _v;
  void _f;
  assert(!isScopePolicyGuardConfig(missingKind));
  assert(!isScopePolicyGuardConfig(missingVersion));
  assert(!isScopePolicyGuardConfig(missingFields));
}); // isScopePolicyGuardConfig rejects omitted required properties

/** Contract: case 1 — isOrchestrateSettingsGuardConfig accepts the builder's valid default. */
test("isOrchestrateSettingsGuardConfig accepts the valid default", () => {
  assert(
    isOrchestrateSettingsGuardConfig(buildOrchestrateSettingsGuardConfig()),
  );
}); // isOrchestrateSettingsGuardConfig accepts the valid default

/** Contract: case 2 — isOrchestrateSettingsGuardConfig accepts valid overrides. */
test("isOrchestrateSettingsGuardConfig accepts valid overrides", () => {
  assert(
    isOrchestrateSettingsGuardConfig(
      buildOrchestrateSettingsGuardConfig({
        kind: ".agent/orchestrate/settings.local.json",
      }),
    ),
  );
}); // isOrchestrateSettingsGuardConfig accepts valid overrides

/** Contract: case 3 — isOrchestrateSettingsGuardConfig rejects null, undefined, primitives, and arrays. */
test("isOrchestrateSettingsGuardConfig rejects non-objects", () => {
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isOrchestrateSettingsGuardConfig(invalid));
  }
}); // isOrchestrateSettingsGuardConfig rejects non-objects

/** Contract: case 4 — isOrchestrateSettingsGuardConfig rejects each corrupted property. */
test("isOrchestrateSettingsGuardConfig rejects each corrupted property", () => {
  assert(
    !isOrchestrateSettingsGuardConfig(
      invalidateOrchestrateSettingsGuardConfig({
        kind: ".agent/scope-guard/policy.json",
      }),
    ),
  );
  assert(
    !isOrchestrateSettingsGuardConfig(
      invalidateOrchestrateSettingsGuardConfig({ schema_version: 0 }),
    ),
  );
  assert(
    !isOrchestrateSettingsGuardConfig(
      invalidateOrchestrateSettingsGuardConfig({ fields: "bad" }),
    ),
  );
}); // isOrchestrateSettingsGuardConfig rejects each corrupted property

/** Contract: case 5 — isOrchestrateSettingsGuardConfig rejects each omitted required property. */
test("isOrchestrateSettingsGuardConfig rejects omitted required properties", () => {
  const { kind: _k, ...missingKind } = buildOrchestrateSettingsGuardConfig();
  const { schema_version: _v, ...missingVersion } =
    buildOrchestrateSettingsGuardConfig();
  const { fields: _f, ...missingFields } =
    buildOrchestrateSettingsGuardConfig();
  void _k;
  void _v;
  void _f;
  assert(!isOrchestrateSettingsGuardConfig(missingKind));
  assert(!isOrchestrateSettingsGuardConfig(missingVersion));
  assert(!isOrchestrateSettingsGuardConfig(missingFields));
}); // isOrchestrateSettingsGuardConfig rejects omitted required properties

/** Contract: isParsedGuardConfig accepts all three guard config flavors and rejects invalid values. */
test("isParsedGuardConfig accepts all three flavors and rejects invalid values", () => {
  assert(isParsedGuardConfig(buildParsedGuardConfig()));
  assert(isParsedGuardConfig(buildScopePolicyGuardConfig()));
  assert(isParsedGuardConfig(buildOrchestrateSettingsGuardConfig()));
  for (const invalid of [null, undefined, 7, "x", [], {}]) {
    assert(!isParsedGuardConfig(invalid));
  }
}); // isParsedGuardConfig accepts all three flavors and rejects invalid values

/** Contract: case 1-5 — isParseGuardConfigSuccessReturn accepts valid defaults/overrides and rejects non-objects, corrupted fields, and omitted fields. */
test("isParseGuardConfigSuccessReturn validates all cases", () => {
  assert(isParseGuardConfigSuccessReturn(buildParseGuardConfigSuccessReturn()));
  assert(
    isParseGuardConfigSuccessReturn(
      buildParseGuardConfigSuccessReturn({
        config: buildScopePolicyGuardConfig(),
      }),
    ),
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isParseGuardConfigSuccessReturn(invalid));
  }
  assert(
    !isParseGuardConfigSuccessReturn(
      invalidateParseGuardConfigSuccessReturn({ ok: false }),
    ),
  );
  assert(
    !isParseGuardConfigSuccessReturn(
      invalidateParseGuardConfigSuccessReturn({ config: null }),
    ),
  );
  const { ok: _ok, ...missingOk } = buildParseGuardConfigSuccessReturn();
  const { config: _config, ...missingConfig } =
    buildParseGuardConfigSuccessReturn();
  void _ok;
  void _config;
  assert(!isParseGuardConfigSuccessReturn(missingOk));
  assert(!isParseGuardConfigSuccessReturn(missingConfig));
}); // isParseGuardConfigSuccessReturn validates all cases

/** Contract: case 1-5 — isParseGuardConfigErrorReturn accepts valid defaults/overrides and rejects non-objects, corrupted fields, and omitted fields. */
test("isParseGuardConfigErrorReturn validates all cases", () => {
  assert(isParseGuardConfigErrorReturn(buildParseGuardConfigErrorReturn()));
  assert(
    isParseGuardConfigErrorReturn(
      buildParseGuardConfigErrorReturn({
        error: buildHarnessSchemaGuardError({
          detail: "schema-shape-violation",
          message: "Invalid shape",
          kind: ".agent/scope-guard/policy.json",
        }),
      }),
    ),
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert(!isParseGuardConfigErrorReturn(invalid));
  }
  assert(
    !isParseGuardConfigErrorReturn(
      invalidateParseGuardConfigErrorReturn({ ok: true }),
    ),
  );
  assert(
    !isParseGuardConfigErrorReturn(
      invalidateParseGuardConfigErrorReturn({ error: "bad" }),
    ),
  );
  const { ok: _ok, ...missingOk } = buildParseGuardConfigErrorReturn();
  const { error: _error, ...missingError } = buildParseGuardConfigErrorReturn();
  void _ok;
  void _error;
  assert(!isParseGuardConfigErrorReturn(missingOk));
  assert(!isParseGuardConfigErrorReturn(missingError));
}); // isParseGuardConfigErrorReturn validates all cases

/** Contract: isParseGuardConfigReturn accepts both success and error arms and rejects invalid values. */
test("isParseGuardConfigReturn accepts both arms and rejects invalid values", () => {
  assert(isParseGuardConfigReturn(buildParseGuardConfigReturn()));
  assert(isParseGuardConfigReturn(buildParseGuardConfigErrorReturn()));
  for (const invalid of [null, undefined, 7, "x", [], {}]) {
    assert(!isParseGuardConfigReturn(invalid));
  }
}); // isParseGuardConfigReturn accepts both arms and rejects invalid values

/** Contract: isParseGuardConfigFn accepts function values and rejects non-functions. */
test("isParseGuardConfigFn accepts functions and rejects non-functions", () => {
  assert(isParseGuardConfigFn(mockParseGuardConfig));
  for (const invalid of [null, undefined, 7, "x", [], {}]) {
    assert(!isParseGuardConfigFn(invalid));
  }
}); // isParseGuardConfigFn accepts functions and rejects non-functions
