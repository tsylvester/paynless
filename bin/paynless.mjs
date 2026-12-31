#!/usr/bin/env node

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  access,
  mkdir,
  readdir,
  readFile,
  rm,
  rmdir,
  unlink,
  writeFile,
} from "node:fs/promises";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

if (packageRoot.split(/[\\/]/).includes("node_modules")) {
  const isWin32 = process.platform === "win32";
  const srcUrlPrefixRaw = pathToFileURL(resolve(packageRoot, "src") + sep).href;
  const srcUrlPrefix = isWin32 ? srcUrlPrefixRaw.toLowerCase() : srcUrlPrefixRaw;

  registerHooks({
    load(url, context, nextLoad) {
      const normalizedUrl = isWin32 ? url.toLowerCase() : url;
      if (normalizedUrl.startsWith(srcUrlPrefix) && normalizedUrl.endsWith(".ts")) {
        const source = readFileSync(fileURLToPath(url), "utf8");
        return {
          format: "module",
          shortCircuit: true,
          source: stripTypeScriptTypes(source, { mode: "strip" }),
        };
      }
      return nextLoad(url, context);
    },
  });
}

const { runCli } = await import("../src/cli-router/cli-router.ts");
const { cleanupConflicts, stageConflict } = await import(
  "../src/conflict-staging/conflict-staging.ts"
);
const { runInstall } = await import(
  "../src/install-command/install-command.ts"
);
const {
  hashRawBytes,
  normalizeRepoRelativePath,
  parseReleaseManifest,
} = await import("../src/manifest-contract/manifest-contract.ts");
const {
  checkGitPreconditions,
  readPaynlessLock,
  removePaynlessLock,
  syncLocalExcludeBlock,
  writePaynlessLock,
} = await import("../src/repo-state/repo-state.ts");
const { runUninstall } = await import(
  "../src/uninstall-command/uninstall-command.ts"
);
const { runUpdate, UPDATE_DELEGATION_GUARD_ENV } = await import(
  "../src/update-command/update-command.ts"
);
const { runVerify } = await import(
  "../src/verify-command/verify-command.ts"
);

const MAX_BUFFER_BYTES = 10 * 1024 * 1024;
const IS_WIN32 = process.platform === "win32";

function execProcess(command, args, options) {
  return new Promise((resolveResult) => {
    execFile(
      command,
      [...args],
      {
        encoding: "utf8",
        maxBuffer: MAX_BUFFER_BYTES,
        ...options,
      },
      (error, stdout, stderr) => {
        const outText = typeof stdout === "string" ? stdout : "";
        const errText = typeof stderr === "string" ? stderr : "";
        if (!error) {
          resolveResult({ exitCode: 0, stdout: outText, stderr: errText });
          return;
        }
        const exitCode =
          typeof error.code === "number" && Number.isSafeInteger(error.code)
            ? error.code
            : 1;
        resolveResult({
          exitCode,
          stdout: outText,
          stderr: errText.length > 0 ? errText : error.message,
        });
      },
    );
  });
}

function runGit(request) {
  return execProcess("git", request.args, { cwd: request.cwd });
}

async function resolveLatestVersion(request) {
  const result = await execProcess(
    "npm",
    ["view", `${request.packageName}@latest`, "version"],
    { cwd: request.cwd, shell: IS_WIN32 },
  );
  return {
    exitCode: result.exitCode,
    version: result.stdout.trim(),
    stderr: result.stderr,
  };
}

function delegateToLatest(request) {
  return execProcess(
    "npx",
    ["--yes", request.packageSpec, ...request.args],
    {
      cwd: request.cwd,
      env: { ...process.env, [request.guardEnvName]: request.guardEnvValue },
      shell: IS_WIN32,
    },
  );
}

function readCurrentPackageVersion() {
  try {
    const raw = readFileSync(resolve(packageRoot, "package.json"), "utf8");
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" &&
      parsed !== null &&
      typeof parsed.version === "string"
      ? parsed.version
      : "";
  } catch {
    return "";
  }
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function readTextFile(absolutePath) {
  return readFile(absolutePath, "utf8");
}

async function readFileBytes(absolutePath) {
  const buffer = await readFile(absolutePath);
  return new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
}

async function readFileBuffer(filePath) {
  return readFile(filePath);
}

async function writeTextFile(absolutePath, content) {
  await writeFile(absolutePath, content, "utf8");
}

async function writeFileBytes(absolutePath, bytes) {
  await writeFile(absolutePath, bytes);
}

async function writeFileBuffer(filePath, data) {
  await writeFile(filePath, data);
}

async function ensureDir(absolutePath) {
  await mkdir(absolutePath, { recursive: true });
}

async function removeFile(absolutePath) {
  await unlink(absolutePath);
}

async function removeDirRecursive(dirPath) {
  await rm(dirPath, { recursive: true, force: false });
}

async function readDir(absolutePath) {
  return readdir(absolutePath);
}

async function removeEmptyDir(absolutePath) {
  await rmdir(absolutePath);
}

async function pathExists(absolutePath) {
  try {
    await access(absolutePath);
    return true;
  } catch (caught) {
    if (
      typeof caught === "object" &&
      caught !== null &&
      "code" in caught &&
      caught.code === "ENOENT"
    ) {
      return false;
    }
    throw caught;
  }
}

const currentPackageVersion = readCurrentPackageVersion();
const delegationGuardActive = process.env[UPDATE_DELEGATION_GUARD_ENV] === "1";
const allowDelegation = process.env.PAYNLESS_DISABLE_UPDATE_DELEGATION !== "1";

const sharedReadPaynlessLock = (payload) =>
  readPaynlessLock({ readTextFile, normalizeRepoRelativePath }, {}, payload);
const sharedWritePaynlessLock = (payload) =>
  writePaynlessLock(
    { normalizeRepoRelativePath, ensureDir, writeTextFile },
    {},
    payload,
  );
const sharedSyncLocalExcludeBlock = (params, payload) =>
  syncLocalExcludeBlock(
    { normalizeRepoRelativePath, runGit, readTextFile, ensureDir, writeTextFile },
    params,
    payload,
  );
const sharedParseReleaseManifest = (payload) => parseReleaseManifest({}, {}, payload);
const sharedHashRawBytes = (payload) => hashRawBytes({ sha256 }, {}, payload);
const sharedStageConflict = (params, payload) =>
  stageConflict({ mkdir: ensureDir, writeFile: writeFileBuffer }, params, payload);

const installDeps = {
  readTextFile,
  parseReleaseManifest: sharedParseReleaseManifest,
  pathExists,
  ensureDir,
  readFileBytes,
  hashRawBytes: sharedHashRawBytes,
  writeFileBytes,
  stageConflict: sharedStageConflict,
  writePaynlessLock: sharedWritePaynlessLock,
  syncLocalExcludeBlock: sharedSyncLocalExcludeBlock,
};

const updateDeps = {
  readPaynlessLock: sharedReadPaynlessLock,
  resolveLatestVersion,
  delegateToLatest,
  readTextFile,
  parseReleaseManifest: sharedParseReleaseManifest,
  readFileBytes,
  hashRawBytes: sharedHashRawBytes,
  pathExists,
  ensureDir,
  writeFileBytes,
  stageConflict: sharedStageConflict,
  writePaynlessLock: sharedWritePaynlessLock,
  syncLocalExcludeBlock: sharedSyncLocalExcludeBlock,
};

const verifyDeps = {
  readPaynlessLock,
  normalizeRepoRelativePath,
  readTextFile,
  parseReleaseManifest,
  readFileBytes,
  hashRawBytes,
  sha256,
};

const uninstallDeps = {
  readPaynlessLock: sharedReadPaynlessLock,
  readTextFile,
  parseReleaseManifest: sharedParseReleaseManifest,
  readFileBytes,
  hashRawBytes: sharedHashRawBytes,
  removeFile,
  cleanupConflicts: (params, payload) =>
    cleanupConflicts(
      { removeDir: removeDirRecursive, readFile: readFileBuffer, removeFile },
      params,
      payload,
    ),
  removePaynlessLock: (payload) => removePaynlessLock({ removeFile }, {}, payload),
  readDir,
  removeEmptyDir,
  syncLocalExcludeBlock: sharedSyncLocalExcludeBlock,
};

const liveDeps = {
  checkGitPreconditions: (params, payload) =>
    checkGitPreconditions({ runGit }, params, payload),
  runInstall: (params, payload) => runInstall(installDeps, params, payload),
  runUpdate: (_params, payload) =>
    runUpdate(
      updateDeps,
      { allowDelegation, delegationGuardActive },
      {
        repoRoot: payload.repoRoot,
        packageRoot: payload.packageRoot,
        currentPackageVersion,
      },
    ),
  runVerify: (params, payload) => runVerify(verifyDeps, params, payload),
  runUninstall: (params, payload) => runUninstall(uninstallDeps, params, payload),
  writeStdout: ({ text }) => {
    process.stdout.write(text);
    return { ok: true };
  },
  writeStderr: ({ text }) => {
    process.stderr.write(text);
    return { ok: true };
  },
};

const outcome = await runCli(liveDeps, {}, {
  args: process.argv.slice(2),
  repoRoot: process.cwd(),
  packageRoot,
});
process.exitCode = outcome.exitCode;
