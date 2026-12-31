#!/usr/bin/env node

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runCli } from "../src/cli-router/cli-router.ts";
import { stageConflict } from "../src/conflict-staging/conflict-staging.ts";
import { runInstall } from "../src/install-command/install-command.ts";
import {
  hashRawBytes,
  normalizeRepoRelativePath,
  parseReleaseManifest,
} from "../src/manifest-contract/manifest-contract.ts";
import {
  checkGitPreconditions,
  syncLocalExcludeBlock,
  writePaynlessLock,
} from "../src/repo-state/repo-state.ts";

const GIT_MAX_BUFFER_BYTES = 10 * 1024 * 1024;

function runGit(request) {
  return new Promise((resolveResult) => {
    execFile(
      "git",
      [...request.args],
      {
        cwd: request.cwd,
        encoding: "utf8",
        maxBuffer: GIT_MAX_BUFFER_BYTES,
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

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const installDeps = {
  readTextFile,
  parseReleaseManifest: (payload) => parseReleaseManifest({}, {}, payload),
  pathExists,
  ensureDir,
  readFileBytes,
  hashRawBytes: (payload) => hashRawBytes({ sha256 }, {}, payload),
  writeFileBytes,
  stageConflict: (params, payload) =>
    stageConflict({ mkdir: ensureDir, writeFile: writeFileBuffer }, params, payload),
  writePaynlessLock: (payload) =>
    writePaynlessLock(
      { normalizeRepoRelativePath, ensureDir, writeTextFile },
      {},
      payload,
    ),
  syncLocalExcludeBlock: (params, payload) =>
    syncLocalExcludeBlock(
      { normalizeRepoRelativePath, runGit, readTextFile, ensureDir, writeTextFile },
      params,
      payload,
    ),
};

const liveDeps = {
  checkGitPreconditions: (params, payload) =>
    checkGitPreconditions({ runGit }, params, payload),
  runInstall: (params, payload) => runInstall(installDeps, params, payload),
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
