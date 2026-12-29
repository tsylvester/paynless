import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confineGitTarget,
  isConfineGitTargetResult,
} from "./confineGitTarget.ts";
import {
  buildConfineGitTargetDeps,
  buildConfineGitTargetRequest,
} from "./confineGitTarget.mock.ts";

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-TARGET-REQUEST
 * Contract: confineGitTarget refuses malformed deps or request without calling filesystem dependencies.
 */
test("confineGitTarget refuses malformed request or deps fail-closed", async () => {
  let called = false;
  const deps = buildConfineGitTargetDeps({
    statPath: async () => {
      called = true;
      return { ok: true, isDirectory: true, isFile: false };
    },
  });
  for (const badRequest of [
    null,
    undefined,
    {},
    { settings: { targetRoot: "relative" } },
    { ...buildConfineGitTargetRequest(), extra: 1 },
    { ...buildConfineGitTargetRequest(), evaluationContext: "invalid" },
  ]) {
    const res = await confineGitTarget(deps, badRequest);
    assert.equal(isConfineGitTargetResult(res), true);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.error.kind, "invalidTargetRoot");
    }
  }
  assert.equal(called, false);

  const badDepsRes = await confineGitTarget(
    null as never,
    buildConfineGitTargetRequest(),
  );
  assert.equal(badDepsRes.ok, false);
  if (!badDepsRes.ok) {
    assert.equal(badDepsRes.error.kind, "invalidTargetRoot");
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-TARGET-ROOT-MISSING-OR-NOT-DIRECTORY
 * Contract: confineGitTarget refuses missing or non-directory targetRoot.
 */
test("confineGitTarget refuses missing or non-directory targetRoot", async () => {
  const missingDeps = buildConfineGitTargetDeps({
    statPath: async () => ({
      ok: false,
      kind: "notFound",
      cause: new Error("ENOENT"),
    }),
  });
  const missingRes = await confineGitTarget(
    missingDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(missingRes.ok, false);
  if (!missingRes.ok) {
    assert.equal(missingRes.error.kind, "invalidTargetRoot");
  }

  const fileDeps = buildConfineGitTargetDeps({
    statPath: async () => ({ ok: true, isDirectory: false, isFile: true }),
  });
  const fileRes = await confineGitTarget(
    fileDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(fileRes.ok, false);
  if (!fileRes.ok) {
    assert.equal(fileRes.error.kind, "invalidTargetRoot");
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-TARGET-ROOT-ESCAPE
 * Contract: confineGitTarget refuses failed or non-absolute canonical resolution.
 */
test("confineGitTarget refuses canonical resolution errors or non-absolute paths", async () => {
  const loopDeps = buildConfineGitTargetDeps({
    resolveRealPath: async () => ({
      ok: false,
      kind: "symlinkLoop",
      cause: new Error("ELOOP"),
    }),
  });
  const loopRes = await confineGitTarget(
    loopDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(loopRes.ok, false);
  if (!loopRes.ok) {
    assert.equal(loopRes.error.kind, "invalidTargetRoot");
  }

  const relRealDeps = buildConfineGitTargetDeps({
    resolveRealPath: async () => ({ ok: true, realPath: "relative/canonical" }),
  });
  const relRes = await confineGitTarget(
    relRealDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(relRes.ok, false);
  if (!relRes.ok) {
    assert.equal(relRes.error.kind, "invalidTargetRoot");
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-NOT-A-GIT-REPO
 * Contract: confineGitTarget refuses directories without a local .git directory or valid .git gitdir file.
 */
test("confineGitTarget refuses non-repository directories and invalid .git pointer files", async () => {
  const noGitDeps = buildConfineGitTargetDeps({
    statPath: async (hostPath: string) =>
      hostPath === "/workspace/target"
        ? { ok: true, isDirectory: true, isFile: false }
        : { ok: false, kind: "notFound", cause: new Error("ENOENT") },
  });
  const noGitRes = await confineGitTarget(
    noGitDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(noGitRes.ok, false);
  if (!noGitRes.ok) {
    assert.equal(noGitRes.error.kind, "notAGitRepo");
  }

  const badPointerDeps = buildConfineGitTargetDeps({
    statPath: async (hostPath: string) => {
      if (hostPath === "/workspace/target") {
        return { ok: true, isDirectory: true, isFile: false };
      }
      if (hostPath === "/workspace/target/.git") {
        return { ok: true, isDirectory: false, isFile: true };
      }
      return { ok: false, kind: "notFound", cause: new Error("ENOENT") };
    },
    readTextFile: async () => ({ ok: true, text: "not-a-gitdir-line\n" }),
  });
  const badPointerRes = await confineGitTarget(
    badPointerDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(badPointerRes.ok, false);
  if (!badPointerRes.ok) {
    assert.equal(badPointerRes.error.kind, "notAGitRepo");
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-CONFINED-GIT-TARGET-SUCCESS
 * Contract: confineGitTarget succeeds for local .git directories and valid .git worktree gitdir files.
 */
test("confineGitTarget succeeds for .git directory and .git worktree pointer file", async () => {
  const dirRes = await confineGitTarget(
    buildConfineGitTargetDeps(),
    buildConfineGitTargetRequest({ evaluationContext: "consumer-repo" }),
  );
  assert.equal(dirRes.ok, true);
  if (dirRes.ok) {
    assert.equal(dirRes.value.canonicalTargetRoot, "/workspace/target");
    assert.equal(dirRes.value.gitDirPath, "/workspace/target/.git");
    assert.equal(dirRes.value.evaluationContext, "consumer-repo");
  }

  const worktreeDeps = buildConfineGitTargetDeps({
    statPath: async (hostPath: string) => {
      if (
        hostPath === "/workspace/target" ||
        hostPath === "/workspace/main/.git/worktrees/wt-1"
      ) {
        return { ok: true, isDirectory: true, isFile: false };
      }
      if (hostPath === "/workspace/target/.git") {
        return { ok: true, isDirectory: false, isFile: true };
      }
      return { ok: false, kind: "notFound", cause: new Error("ENOENT") };
    },
    resolveRealPath: async (hostPath: string) => ({
      ok: true,
      realPath: hostPath,
    }),
    readTextFile: async () => ({
      ok: true,
      text: "gitdir: ../main/.git/worktrees/wt-1\n",
    }),
  });
  const wtRes = await confineGitTarget(
    worktreeDeps,
    buildConfineGitTargetRequest(),
  );
  assert.equal(wtRes.ok, true);
  if (wtRes.ok) {
    assert.equal(wtRes.value.canonicalTargetRoot, "/workspace/target");
    assert.equal(wtRes.value.gitDirPath, "/workspace/main/.git/worktrees/wt-1");
  }
});
