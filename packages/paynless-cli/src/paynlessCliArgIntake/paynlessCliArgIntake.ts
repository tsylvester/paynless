/**
 * @module paynlessCliArgIntake
 * Package-internal shared-equipment CLI argument intake and per-subcommand flag
 * scoping for whatever subcommand capability is wired into the Paynless CLI
 * composition root (omitted from `exports`). Pure Node.js `>= 22.18.0` ESM
 * module with zero runtime third-party npm dependencies and zero uninjected OS
 * or filesystem calls.
 *
 * Folder dependencies: None.
 *
 * Rationale: Isolating CLI argument intake as a pure, configuration-refusal
 * boundary over the wired subcommand capability declarations lets additive
 * capability wiring register its own subcommand and flag schema without
 * altering sibling capabilities or coupling argument parsing to OS adapters.
 *
 * Requirements:
 * - `REQ-M2-CLI-01`
 * - `REQ-M2-CLI-02`
 * - `REQ-M3-CLI-01`
 * - `REQ-M4-CLI-01`
 * - `REQ-M4-CLI-02`
 *
 * Branches (`intakePaynlessCliArgs`):
 * - `BRANCH-EMPTY-OR-MALFORMED-ARGV`:
 *   Condition: raw CLI `argv` is not a string array, is empty, or its leading
 *   token is blank or starts with `-` instead of a subcommand name.
 *   Decision: intake guard rejects malformed or missing subcommand input before
 *   wired-capability lookup.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`malformedArgv` or `missingSubcommand`) with diagnostic detail.
 * - `BRANCH-UNWIRED-SUBCOMMAND-REFUSAL`:
 *   Condition: the leading subcommand token does not match any wired subcommand
 *   capability declaration.
 *   Decision: exhaustive closed-set lookup over wired subcommand capability
 *   declarations finds no matching wired member and refuses fail-closed.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`unwiredSubcommand`, naming the rejected subcommand token).
 * - `BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL`:
 *   Condition: any supplied flag is not declared by the matched wired
 *   subcommand capability (including `--tarball <tgz>` or `--allow-dirty` when
 *   not declared by that capability), is repeated illegally, or is a
 *   value-bearing flag whose value is missing or blank.
 *   Decision: per-subcommand flag validator checks every flag token strictly
 *   against the matched wired capability's declared flag schema and refuses
 *   fail-closed on any undeclared, mis-scoped, duplicate, or valueless flag.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`unsupportedFlag`, `misscopedFlag`, `duplicateFlag`, or
 *   `missingFlagValue`, naming the offending flag and subcommand).
 * - `BRANCH-MISSING-REQUIRED-FLAG-OR-EXTRA-POSITIONAL-REFUSAL`:
 *   Condition: a required flag or mode selector declared by the matched wired
 *   subcommand capability is absent from `argv`, or `argv` contains positional
 *   arguments not declared by that capability.
 *   Decision: completeness guard verifies all required flags and selectors of
 *   the matched wired capability are present and no undeclared positional
 *   tokens remain.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`missingRequiredFlag` or `unexpectedPositionalArg`, naming the missing
 *   flag or offending token).
 * - `BRANCH-TARGET-ROOT-CONFINEMENT-REFUSAL`:
 *   Condition: `--target <dir>` is supplied with a blank string or a path
 *   containing NUL bytes or failing syntactic path-intake validation.
 *   Decision: target-root intake guard rejects invalid `--target` values before
 *   mandatory composition-root need edges are bound to the target root.
 *   Dependency: none.
 *   Outcome: returns typed `PaynlessCliArgIntakeError` configuration refusal
 *   (`invalidTargetRoot`, naming the offending value).
 * - `BRANCH-WIRED-CAPABILITY-ACCEPT`:
 *   Condition: the leading subcommand token matches a wired subcommand
 *   capability declaration, all required flags and selectors are present, every
 *   supplied flag (including `--tarball <tgz>` or `--allow-dirty` solely when
 *   declared by that capability) conforms to that capability's declared flag
 *   schema, no undeclared positional tokens remain, and the resolved `--target`
 *   root (explicit or caller-supplied default working directory) passes
 *   target-root intake validation.
 *   Decision: constructs an immutable typed `AdmittedCliInvocation` carrying
 *   the matched wired capability identifier, validated per-subcommand options,
 *   and resolved target root.
 *   Dependency: none.
 *   Outcome: returns `Ok(AdmittedCliInvocation)` for deterministic dispatch by
 *   the CLI composition root.
 * - `BRANCH-VERIFY-SELF-INTAKE`:
 *   Condition: `verify` is invoked with `--self` and optional `--target <dir>`
 *   while the self-verify capability is wired, with no undeclared flags or
 *   positional arguments.
 *   Decision: matches the wired self-verify capability declaration, enforces
 *   `--self`, admits optional `--target <dir>`, and refuses `--tarball`,
 *   `--allow-dirty`, and any other undeclared flag fail-closed.
 *   Dependency: none.
 *   Outcome: returns `Ok(AdmittedCliInvocation)` bound to the wired self-verify
 *   capability identifier and resolved target root.
 */

import { isIntakePaynlessCliArgsPayload } from "./paynlessCliArgIntake.guard.ts";
import { TARGET_ROOT_FLAG_NAME } from "./paynlessCliArgIntake.interface.ts";
import type {
  AdmittedCliInvocation,
  CliFlagDeclaration,
  IntakePaynlessCliArgsDeps,
  IntakePaynlessCliArgsFn,
  IntakePaynlessCliArgsParams,
  IntakePaynlessCliArgsReturn,
  PaynlessCliArgIntakeError,
  PaynlessCliArgIntakeErrorCode,
  WiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.interface.ts";

export {
  CLI_FLAG_VALUE_KINDS,
  PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS,
  PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES,
  TARGET_ROOT_FLAG_NAME,
} from "./paynlessCliArgIntake.interface.ts";

export type {
  AdmittedCliInvocation,
  CliFlagDeclaration,
  CliFlagValueKind,
  IntakePaynlessCliArgsDeps,
  IntakePaynlessCliArgsErrorReturn,
  IntakePaynlessCliArgsFn,
  IntakePaynlessCliArgsParams,
  IntakePaynlessCliArgsPayload,
  IntakePaynlessCliArgsReturn,
  IntakePaynlessCliArgsSuccessReturn,
  PaynlessCliArgIntakeDisposition,
  PaynlessCliArgIntakeError,
  PaynlessCliArgIntakeErrorCode,
  TargetRootFlagName,
  WiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.interface.ts";

export {
  isAdmittedCliInvocation,
  isCliFlagDeclaration,
  isCliFlagValueKind,
  isIntakePaynlessCliArgsDeps,
  isIntakePaynlessCliArgsParams,
  isIntakePaynlessCliArgsPayload,
  isIntakePaynlessCliArgsReturn,
  isPaynlessCliArgIntakeDisposition,
  isPaynlessCliArgIntakeError,
  isPaynlessCliArgIntakeErrorCode,
  isTargetRootFlagName,
  isWiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.guard.ts";

export {
  CHECK_SPECS_CLI_CAPABILITY_DECLARATION,
  CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION,
  CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION,
  CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION,
  M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  M3_WIRED_CLI_CAPABILITY_DECLARATIONS,
  M4_WIRED_CLI_CAPABILITY_DECLARATIONS,
  SELF_VERIFY_CLI_CAPABILITY_DECLARATION,
} from "./paynlessCliArgIntakeDeclarations.ts";

interface RefusalContext {
  readonly subcommand?: string;
  readonly flag?: string;
  readonly offendingValue?: string;
}

function formatRefusalMessage(
  code: PaynlessCliArgIntakeErrorCode,
  context: RefusalContext,
): string {
  switch (code) {
    case "malformedArgv":
      return "CLI argument payload must be an object containing a string-array argv.";
    case "missingSubcommand":
      return "CLI invocation is missing a leading subcommand name.";
    case "unwiredSubcommand":
      return `CLI subcommand "${context.subcommand ?? ""}" is not wired in this composition root.`;
    case "unsupportedFlag":
      return `Flag "${context.flag ?? ""}" is not declared for subcommand "${context.subcommand ?? ""}".`;
    case "misscopedFlag":
      return `Flag "${context.flag ?? ""}" is scoped to a different wired subcommand and is refused for "${context.subcommand ?? ""}".`;
    case "duplicateFlag":
      return `Flag "${context.flag ?? ""}" may not be repeated for subcommand "${context.subcommand ?? ""}".`;
    case "missingFlagValue":
      return `Flag "${context.flag ?? ""}" for subcommand "${context.subcommand ?? ""}" requires a non-blank value.`;
    case "missingRequiredFlag":
      return `Required flag "${context.flag ?? ""}" is missing for subcommand "${context.subcommand ?? ""}".`;
    case "unexpectedPositionalArg":
      return `Unexpected positional argument "${context.offendingValue ?? ""}" for subcommand "${context.subcommand ?? ""}".`;
    case "invalidTargetRoot":
      return `Invalid target root value "${context.offendingValue ?? ""}" failed syntactic path-intake confinement.`;
  }
  const exhaustive: never = code;
  return exhaustive;
}

function buildRefusal(
  code: PaynlessCliArgIntakeErrorCode,
  context: RefusalContext = {},
): PaynlessCliArgIntakeError {
  return {
    disposition: "configurationRefusal",
    code,
    message: formatRefusalMessage(code, context),
    ...(context.subcommand !== undefined
      ? { subcommand: context.subcommand }
      : {}),
    ...(context.flag !== undefined ? { flag: context.flag } : {}),
    ...(context.offendingValue !== undefined
      ? { offendingValue: context.offendingValue }
      : {}),
  };
}

function isValidTargetRoot(candidate: string): boolean {
  if (candidate.trim().length === 0) {
    return false;
  }
  for (let i = 0; i < candidate.length; i += 1) {
    const charCode = candidate.charCodeAt(i);
    if (charCode <= 0x1f || charCode === 0x7f) {
      return false;
    }
  }
  return true;
}

interface ParsedFlagToken {
  readonly flagName: string;
  readonly inlineValue?: string;
}

function parseFlagToken(token: string): ParsedFlagToken {
  if (token.startsWith("--")) {
    const eqIndex = token.indexOf("=");
    if (eqIndex > 2) {
      return {
        flagName: token.slice(0, eqIndex),
        inlineValue: token.slice(eqIndex + 1),
      };
    }
  }
  return { flagName: token };
}

interface FlagConsumptionResult {
  readonly nextIndex: number;
  readonly error?: PaynlessCliArgIntakeError;
}

function consumeDeclaredFlag(
  flagDecl: CliFlagDeclaration,
  rawToken: string,
  inlineValue: string | undefined,
  argv: readonly string[],
  currentIndex: number,
  subcommand: string,
  booleanFlags: string[],
  stringFlags: Record<string, string>,
): FlagConsumptionResult {
  switch (flagDecl.valueKind) {
    case "boolean": {
      if (inlineValue !== undefined) {
        return {
          nextIndex: currentIndex,
          error: buildRefusal("unsupportedFlag", {
            subcommand,
            flag: rawToken,
          }),
        };
      }
      booleanFlags.push(flagDecl.name);
      return { nextIndex: currentIndex };
    }
    case "string": {
      let resolvedValue: string;
      let nextIndex = currentIndex;
      if (inlineValue !== undefined) {
        resolvedValue = inlineValue;
      } else {
        const nextToken = argv[currentIndex + 1];
        if (nextToken === undefined || nextToken.startsWith("--")) {
          return {
            nextIndex: currentIndex,
            error: buildRefusal("missingFlagValue", {
              subcommand,
              flag: flagDecl.name,
            }),
          };
        }
        resolvedValue = nextToken;
        nextIndex = currentIndex + 1;
      }
      if (flagDecl.name === TARGET_ROOT_FLAG_NAME) {
        if (!isValidTargetRoot(resolvedValue)) {
          return {
            nextIndex,
            error: buildRefusal("invalidTargetRoot", {
              subcommand,
              flag: flagDecl.name,
              offendingValue: resolvedValue,
            }),
          };
        }
      } else if (resolvedValue.trim().length === 0) {
        return {
          nextIndex,
          error: buildRefusal("missingFlagValue", {
            subcommand,
            flag: flagDecl.name,
          }),
        };
      }
      stringFlags[flagDecl.name] = resolvedValue;
      return { nextIndex };
    }
  }
  const exhaustive: never = flagDecl.valueKind;
  return exhaustive;
}

function selectCapabilityForSubcommand(
  wiredCapabilities: readonly WiredCliCapabilityDeclaration[],
  leadingToken: string,
  argv: readonly string[],
): WiredCliCapabilityDeclaration | undefined {
  const candidates = wiredCapabilities.filter(
    (capability) => capability.subcommand === leadingToken,
  );
  if (candidates.length === 0) {
    return undefined;
  }
  if (candidates.length === 1) {
    return candidates[0];
  }
  let hasSelfFlag = false;
  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === undefined) {
      continue;
    }
    if (token === "--") {
      break;
    }
    if (token.startsWith("-") && parseFlagToken(token).flagName === "--self") {
      hasSelfFlag = true;
      break;
    }
  }
  if (hasSelfFlag) {
    return (
      candidates.find((capability) =>
        capability.flags.some(
          (flag) => flag.name === "--self" && flag.valueKind === "boolean",
        ),
      ) ?? candidates[0]
    );
  }
  return (
    candidates.find((capability) =>
      capability.flags.every(
        (flag) => !(flag.name === "--self" && flag.required),
      ),
    ) ?? candidates[0]
  );
}

/**
 * Pure, fail-closed CLI argument intake and per-subcommand flag scoping over
 * whatever subcommand capabilities are wired into the composition root
 * (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 *
 * @example
 * // Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-VERIFY-SELF-INTAKE
 * const result = intakePaynlessCliArgs(
 *   {},
 *   {
 *     wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
 *     defaultTargetRoot: "/workspace/paynless",
 *   },
 *   { argv: ["verify", "--self"] },
 * );
 */
export const intakePaynlessCliArgs: IntakePaynlessCliArgsFn = (
  _deps: IntakePaynlessCliArgsDeps,
  params: IntakePaynlessCliArgsParams,
  payload: unknown,
): IntakePaynlessCliArgsReturn => {
  if (!isIntakePaynlessCliArgsPayload(payload)) {
    return buildRefusal("malformedArgv");
  }

  const { argv } = payload;
  const leadingToken = argv[0];
  if (
    leadingToken === undefined ||
    leadingToken.trim().length === 0 ||
    leadingToken.startsWith("-")
  ) {
    return buildRefusal("missingSubcommand");
  }

  const matched = selectCapabilityForSubcommand(
    params.wiredCapabilities,
    leadingToken,
    argv,
  );
  if (matched === undefined) {
    return buildRefusal("unwiredSubcommand", { subcommand: leadingToken });
  }

  const declaredFlags = new Map<string, CliFlagDeclaration>();
  for (const flag of matched.flags) {
    declaredFlags.set(flag.name, flag);
  }

  const otherCapabilityFlags = new Set<string>();
  for (const capability of params.wiredCapabilities) {
    if (capability.capabilityId === matched.capabilityId) {
      continue;
    }
    for (const flag of capability.flags) {
      otherCapabilityFlags.add(flag.name);
    }
  }

  const seenFlags = new Set<string>();
  const booleanFlags: string[] = [];
  const stringFlags: Record<string, string> = {};
  const positionalArgs: string[] = [];
  let afterDoubleDash = false;

  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === undefined) {
      continue;
    }
    if (!afterDoubleDash && token === "--") {
      afterDoubleDash = true;
      continue;
    }
    if (!afterDoubleDash && token.startsWith("-")) {
      const parsed = parseFlagToken(token);
      const flagDecl = declaredFlags.get(parsed.flagName);
      if (flagDecl === undefined) {
        const refusalCode: PaynlessCliArgIntakeErrorCode =
          otherCapabilityFlags.has(parsed.flagName)
            ? "misscopedFlag"
            : "unsupportedFlag";
        return buildRefusal(refusalCode, {
          subcommand: matched.subcommand,
          flag: parsed.flagName,
        });
      }
      if (seenFlags.has(flagDecl.name)) {
        return buildRefusal("duplicateFlag", {
          subcommand: matched.subcommand,
          flag: flagDecl.name,
        });
      }
      const consumed = consumeDeclaredFlag(
        flagDecl,
        token,
        parsed.inlineValue,
        argv,
        i,
        matched.subcommand,
        booleanFlags,
        stringFlags,
      );
      if (consumed.error !== undefined) {
        return consumed.error;
      }
      seenFlags.add(flagDecl.name);
      i = consumed.nextIndex;
    } else {
      if (positionalArgs.length >= matched.maxPositionalArgs) {
        return buildRefusal("unexpectedPositionalArg", {
          subcommand: matched.subcommand,
          offendingValue: token,
        });
      }
      positionalArgs.push(token);
    }
  }

  for (const flag of matched.flags) {
    if (flag.required && !seenFlags.has(flag.name)) {
      return buildRefusal("missingRequiredFlag", {
        subcommand: matched.subcommand,
        flag: flag.name,
      });
    }
  }

  const resolvedTargetRoot =
    stringFlags[TARGET_ROOT_FLAG_NAME] ?? params.defaultTargetRoot;
  if (!isValidTargetRoot(resolvedTargetRoot)) {
    return buildRefusal("invalidTargetRoot", {
      subcommand: matched.subcommand,
      offendingValue: resolvedTargetRoot,
    });
  }

  const invocation: AdmittedCliInvocation = {
    capabilityId: matched.capabilityId,
    subcommand: matched.subcommand,
    targetRoot: resolvedTargetRoot,
    booleanFlags: [...booleanFlags].sort(),
    stringFlags,
    positionalArgs,
  };
  return invocation;
};
