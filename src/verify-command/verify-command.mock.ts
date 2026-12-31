import { createHash } from "node:crypto";

import {
  hashRawBytes,
  normalizeRepoRelativePath,
  parseReleaseManifest,
} from "../manifest-contract/manifest-contract.ts";
import type { Sha256Fn } from "../manifest-contract/manifest-contract.interface.ts";
import {
  buildManifestContractErrorReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import { readPaynlessLock } from "../repo-state/repo-state.ts";
import {
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  RunVerifyFn,
  VerifyCommandDeps,
  VerifyCommandManifestContractErrorReturn,
  VerifyCommandOwnErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandRepoStateErrorReturn,
  VerifyCommandSuccessReturn,
} from "./verify-command.interface.ts";

const DEFAULT_FILE_BYTES = new Uint8Array([112, 97, 121, 110, 108, 101, 115, 115]);

const defaultSha256: Sha256Fn = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");

const DEFAULT_FILE_SHA256 = defaultSha256(DEFAULT_FILE_BYTES);

const DEFAULT_LOCK_JSON = `${JSON.stringify(
  buildPaynlessLock({ files: { "AGENTS.md": DEFAULT_FILE_SHA256 } }),
  null,
  2,
)}\n`;

const DEFAULT_MANIFEST_JSON = `${JSON.stringify(
  buildReleaseManifest({ files: { "AGENTS.md": DEFAULT_FILE_SHA256 } }),
  null,
  2,
)}\n`;

export type VerifyCommandOwnErrorReturnOverrides = Partial<VerifyCommandOwnErrorReturn>;

export function buildVerifyCommandOwnErrorReturn(
  overrides?: VerifyCommandOwnErrorReturnOverrides,
): VerifyCommandOwnErrorReturn {
  const base: VerifyCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandOwnErrorReturnCorruptions = {
  [K in keyof VerifyCommandOwnErrorReturn]?: unknown;
};

export function invalidateVerifyCommandOwnErrorReturn(
  corruptions: VerifyCommandOwnErrorReturnCorruptions,
): unknown {
  return { ...buildVerifyCommandOwnErrorReturn(), ...corruptions };
}

export type VerifyCommandRepoStateErrorReturnOverrides =
  Partial<VerifyCommandRepoStateErrorReturn>;

export function buildVerifyCommandRepoStateErrorReturn(
  overrides?: VerifyCommandRepoStateErrorReturnOverrides,
): VerifyCommandRepoStateErrorReturn {
  const cause = buildRepoStateOwnErrorReturn({
    code: "lockNotFound",
    message: "Lock file not found: /repo/.agent/paynless.lock.json",
    path: "/repo/.agent/paynless.lock.json",
  });
  const base: VerifyCommandRepoStateErrorReturn = {
    ok: false,
    code: "repoState",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandRepoStateErrorReturnCorruptions = {
  [K in keyof VerifyCommandRepoStateErrorReturn]?: unknown;
};

export function invalidateVerifyCommandRepoStateErrorReturn(
  corruptions: VerifyCommandRepoStateErrorReturnCorruptions,
): unknown {
  return { ...buildVerifyCommandRepoStateErrorReturn(), ...corruptions };
}

export type VerifyCommandManifestContractErrorReturnOverrides =
  Partial<VerifyCommandManifestContractErrorReturn>;

export function buildVerifyCommandManifestContractErrorReturn(
  overrides?: VerifyCommandManifestContractErrorReturnOverrides,
): VerifyCommandManifestContractErrorReturn {
  const cause = buildManifestContractErrorReturn({
    code: "invalidJson",
    message: "Manifest JSON could not be parsed.",
  });
  const base: VerifyCommandManifestContractErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandManifestContractErrorReturnCorruptions = {
  [K in keyof VerifyCommandManifestContractErrorReturn]?: unknown;
};

export function invalidateVerifyCommandManifestContractErrorReturn(
  corruptions: VerifyCommandManifestContractErrorReturnCorruptions,
): unknown {
  return { ...buildVerifyCommandManifestContractErrorReturn(), ...corruptions };
}

export type VerifyCommandDepsOverrides = Partial<VerifyCommandDeps>;

export function buildVerifyCommandDeps(
  overrides?: VerifyCommandDepsOverrides,
): VerifyCommandDeps {
  const base: VerifyCommandDeps = {
    readPaynlessLock,
    normalizeRepoRelativePath,
    readTextFile: async (absolutePath) =>
      absolutePath.endsWith("paynless-manifest.json")
        ? DEFAULT_MANIFEST_JSON
        : DEFAULT_LOCK_JSON,
    parseReleaseManifest,
    readFileBytes: async () => new Uint8Array(DEFAULT_FILE_BYTES),
    hashRawBytes,
    sha256: defaultSha256,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandDepsCorruptions = {
  [K in keyof VerifyCommandDeps]?: unknown;
};

export function invalidateVerifyCommandDeps(
  corruptions: VerifyCommandDepsCorruptions,
): unknown {
  return { ...buildVerifyCommandDeps(), ...corruptions };
}

export type VerifyCommandParamsOverrides = Partial<VerifyCommandParams>;

export function buildVerifyCommandParams(
  overrides?: VerifyCommandParamsOverrides,
): VerifyCommandParams {
  const base: VerifyCommandParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandPayloadOverrides = Partial<VerifyCommandPayload>;

export function buildVerifyCommandPayload(
  overrides?: VerifyCommandPayloadOverrides,
): VerifyCommandPayload {
  const base: VerifyCommandPayload = {
    repoRoot: "/repo",
    packageRoot: "/pkg",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandPayloadCorruptions = {
  [K in keyof VerifyCommandPayload]?: unknown;
};

export function invalidateVerifyCommandPayload(
  corruptions: VerifyCommandPayloadCorruptions,
): unknown {
  return { ...buildVerifyCommandPayload(), ...corruptions };
}

export type VerifyCommandSuccessReturnOverrides = Partial<VerifyCommandSuccessReturn>;

export function buildVerifyCommandSuccessReturn(
  overrides?: VerifyCommandSuccessReturnOverrides,
): VerifyCommandSuccessReturn {
  const base: VerifyCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    manifestVersion: "0.1.0",
    clean: ["AGENTS.md"],
    modified: [],
    missing: [],
    conflicted: [],
    hasDrift: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type VerifyCommandSuccessReturnCorruptions = {
  [K in keyof VerifyCommandSuccessReturn]?: unknown;
};

export function invalidateVerifyCommandSuccessReturn(
  corruptions: VerifyCommandSuccessReturnCorruptions,
): unknown {
  return { ...buildVerifyCommandSuccessReturn(), ...corruptions };
}

export const mockRunVerify: RunVerifyFn = async () =>
  buildVerifyCommandSuccessReturn();
