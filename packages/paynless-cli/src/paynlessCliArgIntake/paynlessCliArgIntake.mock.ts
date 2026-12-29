import type {
  AdmittedCliInvocation,
  CliFlagDeclaration,
  IntakePaynlessCliArgsDeps,
  IntakePaynlessCliArgsParams,
  IntakePaynlessCliArgsPayload,
  PaynlessCliArgIntakeError,
  WiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.interface.ts";

/**
 * Valid builder for {@link CliFlagDeclaration}.
 */
export function buildCliFlagDeclaration(
  overrides: Partial<CliFlagDeclaration> = {},
): CliFlagDeclaration {
  return {
    name: overrides.name ?? "--self",
    valueKind: overrides.valueKind ?? "boolean",
    required: overrides.required ?? true,
  };
}

/**
 * Invalidator for {@link CliFlagDeclaration} guard negative tests.
 */
export function invalidateCliFlagDeclaration(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildCliFlagDeclaration(), ...overrides };
}

/**
 * Valid builder for {@link WiredCliCapabilityDeclaration}.
 */
export function buildWiredCliCapabilityDeclaration(
  overrides: Partial<WiredCliCapabilityDeclaration> = {},
): WiredCliCapabilityDeclaration {
  return {
    capabilityId: overrides.capabilityId ?? "self-verify",
    subcommand: overrides.subcommand ?? "verify",
    flags: overrides.flags ?? [
      buildCliFlagDeclaration({
        name: "--self",
        valueKind: "boolean",
        required: true,
      }),
      buildCliFlagDeclaration({
        name: "--target",
        valueKind: "string",
        required: false,
      }),
    ],
    maxPositionalArgs: overrides.maxPositionalArgs ?? 0,
  };
}

/**
 * Invalidator for {@link WiredCliCapabilityDeclaration} guard negative tests.
 */
export function invalidateWiredCliCapabilityDeclaration(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildWiredCliCapabilityDeclaration(), ...overrides };
}

/**
 * Valid builder for {@link IntakePaynlessCliArgsDeps}.
 */
export function buildIntakePaynlessCliArgsDeps(
  overrides: Partial<IntakePaynlessCliArgsDeps> = {},
): IntakePaynlessCliArgsDeps {
  return { ...overrides };
}

/**
 * Invalidator for {@link IntakePaynlessCliArgsDeps} guard negative tests.
 */
export function invalidateIntakePaynlessCliArgsDeps(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildIntakePaynlessCliArgsDeps(), ...overrides };
}

/**
 * Valid builder for {@link IntakePaynlessCliArgsParams}.
 */
export function buildIntakePaynlessCliArgsParams(
  overrides: Partial<IntakePaynlessCliArgsParams> = {},
): IntakePaynlessCliArgsParams {
  return {
    wiredCapabilities: overrides.wiredCapabilities ?? [
      buildWiredCliCapabilityDeclaration(),
    ],
    defaultTargetRoot: overrides.defaultTargetRoot ?? "/workspace/paynless",
  };
}

/**
 * Invalidator for {@link IntakePaynlessCliArgsParams} guard negative tests.
 */
export function invalidateIntakePaynlessCliArgsParams(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildIntakePaynlessCliArgsParams(), ...overrides };
}

/**
 * Valid builder for {@link IntakePaynlessCliArgsPayload}.
 */
export function buildIntakePaynlessCliArgsPayload(
  overrides: Partial<IntakePaynlessCliArgsPayload> = {},
): IntakePaynlessCliArgsPayload {
  return {
    argv: overrides.argv ?? ["verify", "--self"],
  };
}

/**
 * Invalidator for {@link IntakePaynlessCliArgsPayload} guard negative tests.
 */
export function invalidateIntakePaynlessCliArgsPayload(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildIntakePaynlessCliArgsPayload(), ...overrides };
}

/**
 * Valid builder for {@link AdmittedCliInvocation}.
 */
export function buildAdmittedCliInvocation(
  overrides: Partial<AdmittedCliInvocation> = {},
): AdmittedCliInvocation {
  return {
    capabilityId: overrides.capabilityId ?? "self-verify",
    subcommand: overrides.subcommand ?? "verify",
    targetRoot: overrides.targetRoot ?? "/workspace/paynless",
    booleanFlags: overrides.booleanFlags ?? ["--self"],
    stringFlags: overrides.stringFlags ?? {},
    positionalArgs: overrides.positionalArgs ?? [],
  };
}

/**
 * Invalidator for {@link AdmittedCliInvocation} guard negative tests.
 */
export function invalidateAdmittedCliInvocation(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildAdmittedCliInvocation(), ...overrides };
}

/**
 * Valid builder for {@link PaynlessCliArgIntakeError}.
 */
export function buildPaynlessCliArgIntakeError(
  overrides: Partial<PaynlessCliArgIntakeError> = {},
): PaynlessCliArgIntakeError {
  const base: PaynlessCliArgIntakeError = {
    disposition: overrides.disposition ?? "configurationRefusal",
    code: overrides.code ?? "missingSubcommand",
    message:
      overrides.message ??
      "CLI invocation is missing a leading subcommand token.",
  };
  return {
    ...base,
    ...(overrides.subcommand !== undefined
      ? { subcommand: overrides.subcommand }
      : {}),
    ...(overrides.flag !== undefined ? { flag: overrides.flag } : {}),
    ...(overrides.offendingValue !== undefined
      ? { offendingValue: overrides.offendingValue }
      : {}),
  };
}

/**
 * Invalidator for {@link PaynlessCliArgIntakeError} guard negative tests.
 */
export function invalidatePaynlessCliArgIntakeError(
  overrides: Record<string, unknown>,
): unknown {
  return { ...buildPaynlessCliArgIntakeError(), ...overrides };
}

/**
 * Deterministic malformed untrusted payload seeds for CLI argument intake
 * fuzzing and negative regression tests (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export const MALFORMED_CLI_ARGV_PAYLOAD_SEEDS: readonly unknown[] = [
  null,
  undefined,
  42,
  "verify --self",
  ["verify", "--self"],
  {},
  { argv: null },
  { argv: "verify" },
  { argv: [123] },
  { argv: ["verify", null] },
  { argv: [] },
  { argv: [""] },
  { argv: ["   "] },
  { argv: ["--self"] },
  { argv: ["-h"] },
  { argv: ["unwired"] },
  { argv: ["verify"] },
  { argv: ["verify", "--self", "--self"] },
  { argv: ["verify", "--self", "--tarball", "bundle.tgz"] },
  { argv: ["verify", "--self", "--allow-dirty"] },
  { argv: ["verify", "--self", "--target"] },
  { argv: ["verify", "--self", "--target", ""] },
  { argv: ["verify", "--self", "--target", "   "] },
  { argv: ["verify", "--self", "--target", "/tmp/bad\0dir"] },
  { argv: ["verify", "--self", "--target", "/tmp/bad\ndir"] },
  { argv: ["verify", "--self", "extra-positional"] },
];
