import type {
  DeclarativeJsonArray,
  DeclarativeJsonObject,
  DeclarativeJsonPrimitive,
  DeclarativeJsonValue,
  HarnessSchemaGuardError,
  VendorIdeJsonExclusionPredicate,
  VendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.interface.ts";

/** Override type for {@link buildVendorIdeJsonExclusionPredicateParams}. */
export type VendorIdeJsonExclusionPredicateParamsOverrides =
  Partial<VendorIdeJsonExclusionPredicateParams>;

/** Builds a valid {@link VendorIdeJsonExclusionPredicateParams} fixture. */
export function buildVendorIdeJsonExclusionPredicateParams(
  overrides?: VendorIdeJsonExclusionPredicateParamsOverrides,
): VendorIdeJsonExclusionPredicateParams {
  const base: VendorIdeJsonExclusionPredicateParams = {
    normalizedPath: ".vscode/settings.json",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateVendorIdeJsonExclusionPredicateParams}. */
export type VendorIdeJsonExclusionPredicateParamsCorruptions = {
  [K in keyof VendorIdeJsonExclusionPredicateParams]?: unknown;
};

/** Builds a corrupted {@link VendorIdeJsonExclusionPredicateParams} value typed `unknown`. */
export function invalidateVendorIdeJsonExclusionPredicateParams(
  corruptions: VendorIdeJsonExclusionPredicateParamsCorruptions,
): unknown {
  return { ...buildVendorIdeJsonExclusionPredicateParams(), ...corruptions };
}

/** Builds a deterministic {@link VendorIdeJsonExclusionPredicate} function mock. */
export function buildVendorIdeJsonExclusionPredicate(
  returnValue = false,
): VendorIdeJsonExclusionPredicate {
  return () => returnValue;
}

/** Override type for {@link buildHarnessSchemaGuardError}. */
export type HarnessSchemaGuardErrorOverrides = Partial<HarnessSchemaGuardError>;

/** Builds a valid {@link HarnessSchemaGuardError} fixture. */
export function buildHarnessSchemaGuardError(
  overrides?: HarnessSchemaGuardErrorOverrides,
): HarnessSchemaGuardError {
  const base: HarnessSchemaGuardError = {
    disposition: "valueRefusal",
    detail: "missing-schema-version",
    message: "Missing required integer schema_version: 1.",
    kind: "paynless-manifest.json",
    path: "paynless-manifest.json",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateHarnessSchemaGuardError}. */
export type HarnessSchemaGuardErrorCorruptions = {
  [K in keyof HarnessSchemaGuardError]?: unknown;
};

/** Builds a corrupted {@link HarnessSchemaGuardError} value typed `unknown`. */
export function invalidateHarnessSchemaGuardError(
  corruptions: HarnessSchemaGuardErrorCorruptions,
): unknown {
  return { ...buildHarnessSchemaGuardError(), ...corruptions };
}

/** Builds a valid {@link DeclarativeJsonPrimitive} fixture. */
export function buildDeclarativeJsonPrimitive(
  override?: DeclarativeJsonPrimitive,
): DeclarativeJsonPrimitive {
  return override !== undefined ? override : "declarative-value";
}

/** Builds a valid {@link DeclarativeJsonArray} fixture. */
export function buildDeclarativeJsonArray(
  override?: DeclarativeJsonArray,
): DeclarativeJsonArray {
  return override !== undefined ? override : ["item", 1, false, null];
}

/** Builds a valid {@link DeclarativeJsonObject} fixture. */
export function buildDeclarativeJsonObject(
  overrides?: Readonly<Record<string, DeclarativeJsonValue>>,
): DeclarativeJsonObject {
  const base: DeclarativeJsonObject = {
    schema_version: 1,
    label: "default",
    enabled: false,
    metadata: null,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link DeclarativeJsonObject} value typed `unknown`. */
export function invalidateDeclarativeJsonObject(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...buildDeclarativeJsonObject(), ...corruptions };
}

/** Builds a valid {@link DeclarativeJsonValue} fixture. */
export function buildDeclarativeJsonValue(
  override?: DeclarativeJsonValue,
): DeclarativeJsonValue {
  return override !== undefined ? override : buildDeclarativeJsonObject();
}
