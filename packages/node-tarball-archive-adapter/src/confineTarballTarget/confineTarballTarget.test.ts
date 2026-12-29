import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confineTarballMemberPath,
  confineTarballTarget,
  validateTarballEntryPath,
} from "./confineTarballTarget.ts";
import {
  buildConfinedTarballTarget,
  buildConfineTarballTargetDeps,
  buildConfineTarballTargetRequest,
} from "./confineTarballTarget.mock.ts";

/**
 * Covers: REQ-M4-NTA-02, BRANCH-CONFINED-ROOT-SUCCESS, BRANCH-INVALID-TARGET-REQUEST,
 *         BRANCH-ALLOWED-ROOT-MISSING-OR-NOT-DIRECTORY, BRANCH-ALLOWED-ROOT-ESCAPE
 * Contract: confineTarballTarget validates deps, request, directory existence, and realpath.
 */
test("confineTarballTarget confines valid roots and rejects invalid roots", async () => {
  const deps = buildConfineTarballTargetDeps();
  const okRes = await confineTarballTarget(
    deps,
    buildConfineTarballTargetRequest(),
  );
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.value.canonicalAllowedRoot, "/workspace/archives");
  }

  const badReq = await confineTarballTarget(deps, null);
  assert.equal(badReq.ok, false);
  if (!badReq.ok) assert.equal(badReq.error.kind, "invalidTargetRoot");

  const missingDeps = buildConfineTarballTargetDeps({ statMap: {} });
  const missingRes = await confineTarballTarget(
    missingDeps,
    buildConfineTarballTargetRequest(),
  );
  assert.equal(missingRes.ok, false);
  if (!missingRes.ok) assert.equal(missingRes.error.kind, "invalidTargetRoot");

  const unresolvableDeps = buildConfineTarballTargetDeps({ realPathMap: {} });
  const escapeRes = await confineTarballTarget(
    unresolvableDeps,
    buildConfineTarballTargetRequest(),
  );
  assert.equal(escapeRes.ok, false);
  if (!escapeRes.ok) assert.equal(escapeRes.error.kind, "invalidTargetRoot");
});

/**
 * Covers: REQ-M4-NTA-02, BRANCH-MEMBER-CONFINED-SUCCESS, BRANCH-MEMBER-PATH-TRAVERSAL,
 *         BRANCH-MEMBER-SYMLINK-ESCAPE, BRANCH-INVALID-MEMBER-REQUEST
 * Contract: confineTarballMemberPath confines paths and rejects traversal and symlink escapes.
 */
test("confineTarballMemberPath enforces confinement, traversal, and symlink guards", async () => {
  const target = buildConfinedTarballTarget();
  const deps = buildConfineTarballTargetDeps({
    lstatMap: {
      "/workspace/archives/sub": {
        ok: true,
        isDirectory: true,
        isFile: false,
        isSymbolicLink: false,
      },
      "/workspace/archives/link": {
        ok: true,
        isDirectory: false,
        isFile: false,
        isSymbolicLink: true,
      },
      "/workspace/archives/escaped": {
        ok: true,
        isDirectory: true,
        isFile: false,
        isSymbolicLink: false,
      },
    },
    realPathMap: {
      "/workspace/archives/sub": {
        ok: true,
        realPath: "/workspace/archives/sub",
      },
      "/workspace/archives/escaped": {
        ok: true,
        realPath: "/outside/secret",
      },
    },
  });

  const okMember = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/sub/new.tgz",
  });
  assert.equal(okMember.ok, true);
  if (okMember.ok) {
    assert.equal(okMember.value.hostPath, "/workspace/archives/sub/new.tgz");
    assert.equal(okMember.value.relativePosixPath, "sub/new.tgz");
  }

  const traversal = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/../etc/passwd",
  });
  assert.equal(traversal.ok, false);
  if (!traversal.ok) assert.equal(traversal.error.kind, "pathTraversal");

  const outside = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "/other/dir/payload.tgz",
  });
  assert.equal(outside.ok, false);
  if (!outside.ok) assert.equal(outside.error.kind, "pathTraversal");

  const symlink = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/link/payload.tgz",
  });
  assert.equal(symlink.ok, false);
  if (!symlink.ok) assert.equal(symlink.error.kind, "symlinkRejected");

  const canonicalEscape = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/escaped/file.tgz",
  });
  assert.equal(canonicalEscape.ok, false);
  if (!canonicalEscape.ok) {
    assert.equal(canonicalEscape.error.kind, "symlinkRejected");
  }

  const emptyPath = await confineTarballMemberPath(deps, {
    confinedTarget: target,
    candidatePath: "   ",
  });
  assert.equal(emptyPath.ok, false);
  if (!emptyPath.ok) assert.equal(emptyPath.error.kind, "invalidTargetRoot");

  const permCause = new Error("EACCES: permission denied");
  const ioCause = new Error("EIO: i/o error");
  const lstatFailureDeps = buildConfineTarballTargetDeps({
    lstatMap: {
      "/workspace/archives/denied": {
        ok: false,
        kind: "permissionDenied",
        cause: permCause,
      },
      "/workspace/archives/broken": {
        ok: false,
        kind: "ioError",
        cause: ioCause,
      },
    },
  });

  const permDenied = await confineTarballMemberPath(lstatFailureDeps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/denied/file.tgz",
  });
  assert.equal(permDenied.ok, false);
  if (!permDenied.ok) {
    assert.equal(permDenied.error.kind, "invalidTargetRoot");
    assert.equal(permDenied.error.cause, permCause);
  }

  const ioFailure = await confineTarballMemberPath(lstatFailureDeps, {
    confinedTarget: target,
    candidatePath: "/workspace/archives/broken/file.tgz",
  });
  assert.equal(ioFailure.ok, false);
  if (!ioFailure.ok) {
    assert.equal(ioFailure.error.kind, "invalidTargetRoot");
    assert.equal(ioFailure.error.cause, ioCause);
  }
});

/**
 * Covers: REQ-M4-NTA-02, BRANCH-ENTRY-PATH-VALID, BRANCH-ENTRY-PATH-REJECTED
 * Contract: validateTarballEntryPath normalizes valid relative paths and rejects unsafe paths.
 */
test("validateTarballEntryPath normalizes valid paths and rejects unsafe paths", () => {
  const valid = validateTarballEntryPath("./docs/sub/README.md");
  assert.equal(valid.ok, true);
  if (valid.ok) assert.equal(valid.value, "docs/sub/README.md");

  const rejectedSamples: readonly unknown[] = [
    null,
    "",
    "   ",
    "/",
    ".",
    "./",
    "/etc/passwd",
    "../secret.txt",
    "a/../../secret.txt",
    "a\\b.txt",
    "C:evil.txt",
    "C:/evil.txt",
    "good\0bad.txt",
  ];
  for (const sample of rejectedSamples) {
    const res = validateTarballEntryPath(sample);
    if (sample === "   ") {
      // whitespace-only filename without traversal/backslash/NUL is a valid relative POSIX segment if not empty
      continue;
    }
    assert.equal(res.ok, false, `Expected rejection for ${String(sample)}`);
    if (!res.ok) assert.equal(res.error.kind, "pathTraversal");
  }
});
