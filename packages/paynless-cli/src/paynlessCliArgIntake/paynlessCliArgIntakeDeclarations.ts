import { TARGET_ROOT_FLAG_NAME } from "./paynlessCliArgIntake.interface.ts";
import type { WiredCliCapabilityDeclaration } from "./paynlessCliArgIntake.interface.ts";

/**
 * Capability declaration value for `verify --self` registered in Milestone M2
 * (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`, `BRANCH-VERIFY-SELF-INTAKE`).
 */
export const SELF_VERIFY_CLI_CAPABILITY_DECLARATION: WiredCliCapabilityDeclaration =
  {
    capabilityId: "self-verify",
    subcommand: "verify",
    flags: [
      { name: "--self", valueKind: "boolean", required: true },
      { name: TARGET_ROOT_FLAG_NAME, valueKind: "string", required: false },
    ],
    maxPositionalArgs: 0,
  };

/**
 * Milestone M2 wired capability declarations active in the Paynless CLI
 * composition root (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`).
 */
export const M2_WIRED_CLI_CAPABILITY_DECLARATIONS: readonly WiredCliCapabilityDeclaration[] =
  [SELF_VERIFY_CLI_CAPABILITY_DECLARATION];

/**
 * Capability declaration value for `check-specs [--target <dir>]` registered
 * additively in Milestone M3 (`REQ-M3-CLI-01`).
 */
export const CHECK_SPECS_CLI_CAPABILITY_DECLARATION: WiredCliCapabilityDeclaration =
  {
    capabilityId: "check-specs",
    subcommand: "check-specs",
    flags: [
      { name: TARGET_ROOT_FLAG_NAME, valueKind: "string", required: false },
    ],
    maxPositionalArgs: 0,
  };

/**
 * Milestone M3 wired capability declarations active in the Paynless CLI
 * composition root (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`, `REQ-M3-CLI-01`).
 */
export const M3_WIRED_CLI_CAPABILITY_DECLARATIONS: readonly WiredCliCapabilityDeclaration[] =
  [
    SELF_VERIFY_CLI_CAPABILITY_DECLARATION,
    CHECK_SPECS_CLI_CAPABILITY_DECLARATION,
  ];

/**
 * Capability declaration value for consumer `verify [--target <dir>]`
 * registered additively in Milestone M4 (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION: WiredCliCapabilityDeclaration =
  {
    capabilityId: "consumer-verify",
    subcommand: "verify",
    flags: [
      { name: TARGET_ROOT_FLAG_NAME, valueKind: "string", required: false },
    ],
    maxPositionalArgs: 0,
  };

/**
 * Capability declaration value for consumer
 * `install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` registered
 * additively in Milestone M4 (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION: WiredCliCapabilityDeclaration =
  {
    capabilityId: "consumer-install",
    subcommand: "install",
    flags: [
      { name: TARGET_ROOT_FLAG_NAME, valueKind: "string", required: false },
      { name: "--tarball", valueKind: "string", required: false },
      { name: "--allow-dirty", valueKind: "boolean", required: false },
    ],
    maxPositionalArgs: 0,
  };

/**
 * Capability declaration value for consumer
 * `update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]`
 * registered additively in Milestone M4 (`REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION: WiredCliCapabilityDeclaration =
  {
    capabilityId: "consumer-update",
    subcommand: "update",
    flags: [
      { name: TARGET_ROOT_FLAG_NAME, valueKind: "string", required: false },
      { name: "--tarball", valueKind: "string", required: false },
      { name: "--force-reset", valueKind: "boolean", required: false },
      { name: "--emit-seed-diffs", valueKind: "boolean", required: false },
      { name: "--allow-dirty", valueKind: "boolean", required: false },
    ],
    maxPositionalArgs: 0,
  };

/**
 * Milestone M4 wired capability declarations active in the Paynless CLI
 * composition root (`REQ-M2-CLI-01`, `REQ-M2-CLI-02`, `REQ-M3-CLI-01`,
 * `REQ-M4-CLI-01`, `REQ-M4-CLI-02`).
 */
export const M4_WIRED_CLI_CAPABILITY_DECLARATIONS: readonly WiredCliCapabilityDeclaration[] =
  [
    SELF_VERIFY_CLI_CAPABILITY_DECLARATION,
    CHECK_SPECS_CLI_CAPABILITY_DECLARATION,
    CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION,
    CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION,
    CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION,
  ];
