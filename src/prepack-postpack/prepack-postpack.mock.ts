import { createHash } from "node:crypto";

import type { PathEntryKind, Sha256Fn } from "../manifest-contract/manifest-contract.interface.ts";
import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import type {
  InvalidInputErrorReturn,
  IoOperationFailure,
  IoOperationSuccess,
  ListPackFilesFailure,
  ListPackFilesSuccess,
  ManifestCleanupFailureErrorReturn,
  ManifestContractWrappedErrorReturn,
  ManifestWriteFailureErrorReturn,
  MissingOrchestratePayloadErrorReturn,
  NodeTestRunFailure,
  NodeTestRunSuccess,
  PackageManifestFailureErrorReturn,
  PackageManifestParseFailure,
  PacklistLeakDetectedErrorReturn,
  PacklistReadFailureErrorReturn,
  ReadFileUtf8Success,
  RunLifecycleCliDeps,
  RunLifecycleCliFn,
  RunLifecycleCliParams,
  RunLifecycleCliPayload,
  RunLifecycleCliPostpackSuccessReturn,
  RunLifecycleCliPrepackSuccessReturn,
  RunPostpackDeps,
  RunPostpackFn,
  RunPostpackParams,
  RunPostpackPayload,
  RunPostpackSuccessReturn,
  RunPrepackDeps,
  RunPrepackFn,
  RunPrepackParams,
  RunPrepackPayload,
  RunPrepackSuccessReturn,
  TestSuiteFailureErrorReturn,
} from "./prepack-postpack.interface.ts";

const DEFAULT_SHA256: Sha256Fn = (bytes) => createHash("sha256").update(bytes).digest("hex");

const ALLOWLIST_FILE_SUFFIXES: readonly string[] = [
  "/.config/nextest.toml",
  "/.github/copilot-instructions.md",
  "/AGENTS.md",
  "/CLAUDE.md",
  "/docs/development-flow-README.md",
  "/docs/development-flow.md",
  "/paynless-manifest.json",
  "/.agent/orchestrate/settings.json",
];

async function defaultStatPath(absolutePath: string): Promise<PathEntryKind> {
  const normalized = absolutePath.replaceAll("\\", "/");
  for (const suffix of ALLOWLIST_FILE_SUFFIXES) {
    if (normalized.endsWith(suffix)) return "file";
  }
  return "directory";
}

async function defaultReadDir(absolutePath: string): Promise<readonly string[]> {
  const normalized = absolutePath.replaceAll("\\", "/");
  if (normalized.endsWith("/.agent")) return ["orchestrate"];
  if (normalized.endsWith("/.agent/orchestrate")) return ["settings.json"];
  return [];
}

export type NodeTestRunSuccessOverrides = Partial<NodeTestRunSuccess>;
export function buildNodeTestRunSuccess(overrides?: NodeTestRunSuccessOverrides): NodeTestRunSuccess {
  const base: NodeTestRunSuccess = { ok: true, exitCode: 0 };
  return overrides ? { ...base, ...overrides } : base;
}
export type NodeTestRunSuccessCorruptions = { [K in keyof NodeTestRunSuccess]?: unknown };
export function invalidateNodeTestRunSuccess(corruptions: NodeTestRunSuccessCorruptions): unknown {
  return { ...buildNodeTestRunSuccess(), ...corruptions };
}

export type NodeTestRunFailureOverrides = Partial<NodeTestRunFailure>;
export function buildNodeTestRunFailure(overrides?: NodeTestRunFailureOverrides): NodeTestRunFailure {
  const base: NodeTestRunFailure = {
    ok: false,
    exitCode: 1,
    message: "Test suite exited with non-zero status.",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type NodeTestRunFailureCorruptions = { [K in keyof NodeTestRunFailure]?: unknown };
export function invalidateNodeTestRunFailure(corruptions: NodeTestRunFailureCorruptions): unknown {
  return { ...buildNodeTestRunFailure(), ...corruptions };
}

export type IoOperationSuccessOverrides = Partial<IoOperationSuccess>;
export function buildIoOperationSuccess(overrides?: IoOperationSuccessOverrides): IoOperationSuccess {
  const base: IoOperationSuccess = { ok: true };
  return overrides ? { ...base, ...overrides } : base;
}
export type IoOperationSuccessCorruptions = { [K in keyof IoOperationSuccess]?: unknown };
export function invalidateIoOperationSuccess(corruptions: IoOperationSuccessCorruptions): unknown {
  return { ...buildIoOperationSuccess(), ...corruptions };
}

export type IoOperationFailureOverrides = Partial<IoOperationFailure>;
export function buildIoOperationFailure(overrides?: IoOperationFailureOverrides): IoOperationFailure {
  const base: IoOperationFailure = {
    ok: false,
    message: "I/O operation failed.",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type IoOperationFailureCorruptions = { [K in keyof IoOperationFailure]?: unknown };
export function invalidateIoOperationFailure(corruptions: IoOperationFailureCorruptions): unknown {
  return { ...buildIoOperationFailure(), ...corruptions };
}

export type ReadFileUtf8SuccessOverrides = Partial<ReadFileUtf8Success>;
export function buildReadFileUtf8Success(
  overrides?: ReadFileUtf8SuccessOverrides,
): ReadFileUtf8Success {
  const base: ReadFileUtf8Success = {
    ok: true,
    content: "{\"name\":\"paynless\",\"version\":\"0.1.0\"}\n",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ReadFileUtf8SuccessCorruptions = { [K in keyof ReadFileUtf8Success]?: unknown };
export function invalidateReadFileUtf8Success(
  corruptions: ReadFileUtf8SuccessCorruptions,
): unknown {
  return { ...buildReadFileUtf8Success(), ...corruptions };
}

export type ListPackFilesSuccessOverrides = Partial<ListPackFilesSuccess>;
export function buildListPackFilesSuccess(overrides?: ListPackFilesSuccessOverrides): ListPackFilesSuccess {
  const base: ListPackFilesSuccess = {
    ok: true,
    files: [
      "AGENTS.md",
      "paynless-manifest.json",
      ".agent/orchestrate/settings.json",
    ],
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ListPackFilesSuccessCorruptions = { [K in keyof ListPackFilesSuccess]?: unknown };
export function invalidateListPackFilesSuccess(corruptions: ListPackFilesSuccessCorruptions): unknown {
  return { ...buildListPackFilesSuccess(), ...corruptions };
}

export type ListPackFilesFailureOverrides = Partial<ListPackFilesFailure>;
export function buildListPackFilesFailure(overrides?: ListPackFilesFailureOverrides): ListPackFilesFailure {
  const base: ListPackFilesFailure = {
    ok: false,
    message: "npm pack --dry-run failed.",
    exitCode: 1,
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ListPackFilesFailureCorruptions = { [K in keyof ListPackFilesFailure]?: unknown };
export function invalidateListPackFilesFailure(corruptions: ListPackFilesFailureCorruptions): unknown {
  return { ...buildListPackFilesFailure(), ...corruptions };
}

export type PackageManifestParseFailureOverrides = Partial<PackageManifestParseFailure>;
export function buildPackageManifestParseFailure(
  overrides?: PackageManifestParseFailureOverrides,
): PackageManifestParseFailure {
  const base: PackageManifestParseFailure = {
    ok: false,
    reason: "invalidJson",
    message: "package.json contains invalid JSON.",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type PackageManifestParseFailureCorruptions = { [K in keyof PackageManifestParseFailure]?: unknown };
export function invalidatePackageManifestParseFailure(
  corruptions: PackageManifestParseFailureCorruptions,
): unknown {
  return { ...buildPackageManifestParseFailure(), ...corruptions };
}

export type InvalidInputErrorReturnOverrides = Partial<InvalidInputErrorReturn>;
export function buildInvalidInputErrorReturn(
  overrides?: InvalidInputErrorReturnOverrides,
): InvalidInputErrorReturn {
  const base: InvalidInputErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid prepack/postpack input.",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type InvalidInputErrorReturnCorruptions = { [K in keyof InvalidInputErrorReturn]?: unknown };
export function invalidateInvalidInputErrorReturn(
  corruptions: InvalidInputErrorReturnCorruptions,
): unknown {
  return { ...buildInvalidInputErrorReturn(), ...corruptions };
}

export type TestSuiteFailureErrorReturnOverrides = Partial<TestSuiteFailureErrorReturn>;
export function buildTestSuiteFailureErrorReturn(
  overrides?: TestSuiteFailureErrorReturnOverrides,
): TestSuiteFailureErrorReturn {
  const base: TestSuiteFailureErrorReturn = {
    ok: false,
    code: "testSuiteFailure",
    message: "Test suite failed.",
    target: ".agent/skills-sync/sync.test.mts",
    cause: buildNodeTestRunFailure(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type TestSuiteFailureErrorReturnCorruptions = { [K in keyof TestSuiteFailureErrorReturn]?: unknown };
export function invalidateTestSuiteFailureErrorReturn(
  corruptions: TestSuiteFailureErrorReturnCorruptions,
): unknown {
  return { ...buildTestSuiteFailureErrorReturn(), ...corruptions };
}

export type ManifestContractWrappedErrorReturnOverrides = Partial<ManifestContractWrappedErrorReturn>;
export function buildManifestContractWrappedErrorReturn(
  overrides?: ManifestContractWrappedErrorReturnOverrides,
): ManifestContractWrappedErrorReturn {
  const base: ManifestContractWrappedErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: "Manifest contract error.",
    cause: buildManifestContractErrorReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ManifestContractWrappedErrorReturnCorruptions = {
  [K in keyof ManifestContractWrappedErrorReturn]?: unknown;
};
export function invalidateManifestContractWrappedErrorReturn(
  corruptions: ManifestContractWrappedErrorReturnCorruptions,
): unknown {
  return { ...buildManifestContractWrappedErrorReturn(), ...corruptions };
}

export type ManifestWriteFailureErrorReturnOverrides = Partial<ManifestWriteFailureErrorReturn>;
export function buildManifestWriteFailureErrorReturn(
  overrides?: ManifestWriteFailureErrorReturnOverrides,
): ManifestWriteFailureErrorReturn {
  const base: ManifestWriteFailureErrorReturn = {
    ok: false,
    code: "manifestWriteFailure",
    message: "Failed to write paynless-manifest.json.",
    manifestPath: "/repo/paynless-manifest.json",
    cause: buildIoOperationFailure(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ManifestWriteFailureErrorReturnCorruptions = {
  [K in keyof ManifestWriteFailureErrorReturn]?: unknown;
};
export function invalidateManifestWriteFailureErrorReturn(
  corruptions: ManifestWriteFailureErrorReturnCorruptions,
): unknown {
  return { ...buildManifestWriteFailureErrorReturn(), ...corruptions };
}

export type PacklistReadFailureErrorReturnOverrides = Partial<PacklistReadFailureErrorReturn>;
export function buildPacklistReadFailureErrorReturn(
  overrides?: PacklistReadFailureErrorReturnOverrides,
): PacklistReadFailureErrorReturn {
  const base: PacklistReadFailureErrorReturn = {
    ok: false,
    code: "packlistReadFailure",
    message: "Failed to inspect candidate npm packlist.",
    cause: buildListPackFilesFailure(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type PacklistReadFailureErrorReturnCorruptions = {
  [K in keyof PacklistReadFailureErrorReturn]?: unknown;
};
export function invalidatePacklistReadFailureErrorReturn(
  corruptions: PacklistReadFailureErrorReturnCorruptions,
): unknown {
  return { ...buildPacklistReadFailureErrorReturn(), ...corruptions };
}

export type PacklistLeakDetectedErrorReturnOverrides = Partial<PacklistLeakDetectedErrorReturn>;
export function buildPacklistLeakDetectedErrorReturn(
  overrides?: PacklistLeakDetectedErrorReturnOverrides,
): PacklistLeakDetectedErrorReturn {
  const base: PacklistLeakDetectedErrorReturn = {
    ok: false,
    code: "packlistLeakDetected",
    message: "Candidate packlist contains excluded paths.",
    leakedPaths: ["docs/planning/plan.md"],
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type PacklistLeakDetectedErrorReturnCorruptions = {
  [K in keyof PacklistLeakDetectedErrorReturn]?: unknown;
};
export function invalidatePacklistLeakDetectedErrorReturn(
  corruptions: PacklistLeakDetectedErrorReturnCorruptions,
): unknown {
  return { ...buildPacklistLeakDetectedErrorReturn(), ...corruptions };
}

export type MissingOrchestratePayloadErrorReturnOverrides =
  Partial<MissingOrchestratePayloadErrorReturn>;
export function buildMissingOrchestratePayloadErrorReturn(
  overrides?: MissingOrchestratePayloadErrorReturnOverrides,
): MissingOrchestratePayloadErrorReturn {
  const base: MissingOrchestratePayloadErrorReturn = {
    ok: false,
    code: "missingOrchestratePayload",
    message: "Candidate packlist contains zero entries under .agent/orchestrate/.",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type MissingOrchestratePayloadErrorReturnCorruptions = {
  [K in keyof MissingOrchestratePayloadErrorReturn]?: unknown;
};
export function invalidateMissingOrchestratePayloadErrorReturn(
  corruptions: MissingOrchestratePayloadErrorReturnCorruptions,
): unknown {
  return { ...buildMissingOrchestratePayloadErrorReturn(), ...corruptions };
}

export type ManifestCleanupFailureErrorReturnOverrides = Partial<ManifestCleanupFailureErrorReturn>;
export function buildManifestCleanupFailureErrorReturn(
  overrides?: ManifestCleanupFailureErrorReturnOverrides,
): ManifestCleanupFailureErrorReturn {
  const base: ManifestCleanupFailureErrorReturn = {
    ok: false,
    code: "manifestCleanupFailure",
    message: "Failed to clean up paynless-manifest.json.",
    manifestPath: "/repo/paynless-manifest.json",
    cause: buildIoOperationFailure(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type ManifestCleanupFailureErrorReturnCorruptions = {
  [K in keyof ManifestCleanupFailureErrorReturn]?: unknown;
};
export function invalidateManifestCleanupFailureErrorReturn(
  corruptions: ManifestCleanupFailureErrorReturnCorruptions,
): unknown {
  return { ...buildManifestCleanupFailureErrorReturn(), ...corruptions };
}

export type PackageManifestFailureErrorReturnOverrides = Partial<PackageManifestFailureErrorReturn>;
export function buildPackageManifestFailureErrorReturn(
  overrides?: PackageManifestFailureErrorReturnOverrides,
): PackageManifestFailureErrorReturn {
  const base: PackageManifestFailureErrorReturn = {
    ok: false,
    code: "packageManifestFailure",
    message: "Failed to load package.json version.",
    packageJsonPath: "/repo/package.json",
    cause: buildPackageManifestParseFailure(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type PackageManifestFailureErrorReturnCorruptions = {
  [K in keyof PackageManifestFailureErrorReturn]?: unknown;
};
export function invalidatePackageManifestFailureErrorReturn(
  corruptions: PackageManifestFailureErrorReturnCorruptions,
): unknown {
  return { ...buildPackageManifestFailureErrorReturn(), ...corruptions };
}

export type RunPrepackDepsOverrides = Partial<RunPrepackDeps>;
export function buildRunPrepackDeps(overrides?: RunPrepackDepsOverrides): RunPrepackDeps {
  const base: RunPrepackDeps = {
    runNodeTest: async () => buildNodeTestRunSuccess(),
    statPath: defaultStatPath,
    readDir: defaultReadDir,
    readFileBytes: async () => new Uint8Array([112, 97, 121, 110, 108, 101, 115, 115]),
    sha256: DEFAULT_SHA256,
    writeFileUtf8: async () => buildIoOperationSuccess(),
    listPackFiles: async () => buildListPackFilesSuccess(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPrepackDepsCorruptions = { [K in keyof RunPrepackDeps]?: unknown };
export function invalidateRunPrepackDeps(corruptions: RunPrepackDepsCorruptions): unknown {
  return { ...buildRunPrepackDeps(), ...corruptions };
}

export type RunPrepackParamsOverrides = Partial<RunPrepackParams>;
export function buildRunPrepackParams(overrides?: RunPrepackParamsOverrides): RunPrepackParams {
  const base: RunPrepackParams = {
    packageVersion: "0.1.0",
    guardTestPaths: [".agent/terminal-guard/guard.test.mts"],
    cliTestPaths: ["src/manifest-contract/manifest-contract.test.ts"],
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPrepackParamsCorruptions = { [K in keyof RunPrepackParams]?: unknown };
export function invalidateRunPrepackParams(corruptions: RunPrepackParamsCorruptions): unknown {
  return { ...buildRunPrepackParams(), ...corruptions };
}

export type RunPrepackPayloadOverrides = Partial<RunPrepackPayload>;
export function buildRunPrepackPayload(overrides?: RunPrepackPayloadOverrides): RunPrepackPayload {
  const base: RunPrepackPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPrepackPayloadCorruptions = { [K in keyof RunPrepackPayload]?: unknown };
export function invalidateRunPrepackPayload(corruptions: RunPrepackPayloadCorruptions): unknown {
  return { ...buildRunPrepackPayload(), ...corruptions };
}

export type RunPrepackSuccessReturnOverrides = Partial<RunPrepackSuccessReturn>;
export function buildRunPrepackSuccessReturn(
  overrides?: RunPrepackSuccessReturnOverrides,
): RunPrepackSuccessReturn {
  const base: RunPrepackSuccessReturn = {
    ok: true,
    manifestPath: "/repo/paynless-manifest.json",
    executedTestSuites: [
      ".agent/skills-sync/sync.test.mts",
      ".agent/terminal-guard/guard.test.mts",
      "src/manifest-contract/manifest-contract.test.ts",
    ],
    manifestFileCount: 7,
    verifiedPackFileCount: 3,
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPrepackSuccessReturnCorruptions = { [K in keyof RunPrepackSuccessReturn]?: unknown };
export function invalidateRunPrepackSuccessReturn(
  corruptions: RunPrepackSuccessReturnCorruptions,
): unknown {
  return { ...buildRunPrepackSuccessReturn(), ...corruptions };
}

export type RunPostpackDepsOverrides = Partial<RunPostpackDeps>;
export function buildRunPostpackDeps(overrides?: RunPostpackDepsOverrides): RunPostpackDeps {
  const base: RunPostpackDeps = {
    statPath: async () => "file",
    removeFile: async () => buildIoOperationSuccess(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPostpackDepsCorruptions = { [K in keyof RunPostpackDeps]?: unknown };
export function invalidateRunPostpackDeps(corruptions: RunPostpackDepsCorruptions): unknown {
  return { ...buildRunPostpackDeps(), ...corruptions };
}

export function buildRunPostpackParams(): RunPostpackParams {
  return {};
}

export type RunPostpackPayloadOverrides = Partial<RunPostpackPayload>;
export function buildRunPostpackPayload(overrides?: RunPostpackPayloadOverrides): RunPostpackPayload {
  const base: RunPostpackPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPostpackPayloadCorruptions = { [K in keyof RunPostpackPayload]?: unknown };
export function invalidateRunPostpackPayload(corruptions: RunPostpackPayloadCorruptions): unknown {
  return { ...buildRunPostpackPayload(), ...corruptions };
}

export type RunPostpackSuccessReturnOverrides = Partial<RunPostpackSuccessReturn>;
export function buildRunPostpackSuccessReturn(
  overrides?: RunPostpackSuccessReturnOverrides,
): RunPostpackSuccessReturn {
  const base: RunPostpackSuccessReturn = {
    ok: true,
    manifestPath: "/repo/paynless-manifest.json",
    removed: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunPostpackSuccessReturnCorruptions = { [K in keyof RunPostpackSuccessReturn]?: unknown };
export function invalidateRunPostpackSuccessReturn(
  corruptions: RunPostpackSuccessReturnCorruptions,
): unknown {
  return { ...buildRunPostpackSuccessReturn(), ...corruptions };
}

export type RunLifecycleCliDepsOverrides = Partial<RunLifecycleCliDeps>;
export function buildRunLifecycleCliDeps(
  overrides?: RunLifecycleCliDepsOverrides,
): RunLifecycleCliDeps {
  const prepackDeps = buildRunPrepackDeps();
  const base: RunLifecycleCliDeps = {
    readFileUtf8: async () => buildReadFileUtf8Success(),
    writeStdout: () => {},
    writeStderr: () => {},
    runNodeTest: prepackDeps.runNodeTest,
    statPath: prepackDeps.statPath,
    readDir: prepackDeps.readDir,
    readFileBytes: prepackDeps.readFileBytes,
    sha256: prepackDeps.sha256,
    writeFileUtf8: prepackDeps.writeFileUtf8,
    listPackFiles: prepackDeps.listPackFiles,
    removeFile: async () => buildIoOperationSuccess(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunLifecycleCliDepsCorruptions = { [K in keyof RunLifecycleCliDeps]?: unknown };
export function invalidateRunLifecycleCliDeps(corruptions: RunLifecycleCliDepsCorruptions): unknown {
  return { ...buildRunLifecycleCliDeps(), ...corruptions };
}

export type RunLifecycleCliParamsOverrides = Partial<RunLifecycleCliParams>;
export function buildRunLifecycleCliParams(
  overrides?: RunLifecycleCliParamsOverrides,
): RunLifecycleCliParams {
  const base: RunLifecycleCliParams = {
    guardTestPaths: [".agent/terminal-guard/guard.test.mts"],
    cliTestPaths: ["src/manifest-contract/manifest-contract.test.ts"],
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunLifecycleCliParamsCorruptions = { [K in keyof RunLifecycleCliParams]?: unknown };
export function invalidateRunLifecycleCliParams(
  corruptions: RunLifecycleCliParamsCorruptions,
): unknown {
  return { ...buildRunLifecycleCliParams(), ...corruptions };
}

export type RunLifecycleCliPayloadOverrides = Partial<RunLifecycleCliPayload>;
export function buildRunLifecycleCliPayload(
  overrides?: RunLifecycleCliPayloadOverrides,
): RunLifecycleCliPayload {
  const base: RunLifecycleCliPayload = { argv: ["prepack"], repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunLifecycleCliPayloadCorruptions = { [K in keyof RunLifecycleCliPayload]?: unknown };
export function invalidateRunLifecycleCliPayload(
  corruptions: RunLifecycleCliPayloadCorruptions,
): unknown {
  return { ...buildRunLifecycleCliPayload(), ...corruptions };
}

export type RunLifecycleCliPrepackSuccessReturnOverrides =
  Partial<RunLifecycleCliPrepackSuccessReturn>;
export function buildRunLifecycleCliPrepackSuccessReturn(
  overrides?: RunLifecycleCliPrepackSuccessReturnOverrides,
): RunLifecycleCliPrepackSuccessReturn {
  const base: RunLifecycleCliPrepackSuccessReturn = {
    ok: true,
    hook: "prepack",
    exitCode: 0,
    prepack: buildRunPrepackSuccessReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunLifecycleCliPrepackSuccessReturnCorruptions = {
  [K in keyof RunLifecycleCliPrepackSuccessReturn]?: unknown;
};
export function invalidateRunLifecycleCliPrepackSuccessReturn(
  corruptions: RunLifecycleCliPrepackSuccessReturnCorruptions,
): unknown {
  return { ...buildRunLifecycleCliPrepackSuccessReturn(), ...corruptions };
}

export type RunLifecycleCliPostpackSuccessReturnOverrides =
  Partial<RunLifecycleCliPostpackSuccessReturn>;
export function buildRunLifecycleCliPostpackSuccessReturn(
  overrides?: RunLifecycleCliPostpackSuccessReturnOverrides,
): RunLifecycleCliPostpackSuccessReturn {
  const base: RunLifecycleCliPostpackSuccessReturn = {
    ok: true,
    hook: "postpack",
    exitCode: 0,
    postpack: buildRunPostpackSuccessReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type RunLifecycleCliPostpackSuccessReturnCorruptions = {
  [K in keyof RunLifecycleCliPostpackSuccessReturn]?: unknown;
};
export function invalidateRunLifecycleCliPostpackSuccessReturn(
  corruptions: RunLifecycleCliPostpackSuccessReturnCorruptions,
): unknown {
  return { ...buildRunLifecycleCliPostpackSuccessReturn(), ...corruptions };
}

export const mockRunPrepack: RunPrepackFn = async (_deps, _params, _payload) =>
  buildRunPrepackSuccessReturn();

export const mockRunPostpack: RunPostpackFn = async (_deps, _params, _payload) =>
  buildRunPostpackSuccessReturn();

export const mockRunLifecycleCli: RunLifecycleCliFn = async (_deps, _params, _payload) =>
  buildRunLifecycleCliPrepackSuccessReturn();
