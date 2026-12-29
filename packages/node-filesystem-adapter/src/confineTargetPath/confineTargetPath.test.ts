import assert from "node:assert/strict";
import { test } from "node:test";
import { buildNodeFsSettings } from "../nodeFsSettings/nodeFsSettings.mock.ts";
import { confineTargetPath } from "./confineTargetPath.ts";
import type { ResolveRealPath } from "./confineTargetPath.interface.ts";
import {
  buildConfineTargetPathDeps,
  buildConfineTargetPathEscapeError,
  buildConfineTargetPathFailure,
  buildConfineTargetPathInvalidPathError,
  buildConfineTargetPathRequest,
  buildConfineTargetPathResolutionError,
  buildConfineTargetPathSuccess,
  buildConfinedTargetPath,
  buildRealPathResolutionFailure,
  buildRealPathResolutionSuccess,
  generateMalformedConfineTargetPathRequests,
  invalidateConfineTargetPathRequest,
} from "./confineTargetPath.mock.ts";

/**
 * Covers: REQ-M1-NFA-02, BRANCH-INVALID-PATH-INPUT
 * Contract: malformed rawRequest shapes (non-plain objects, undeclared keys, wrong field types) are refused with invalidPath before calling resolveRealPath.
 * Arrange: non-plain inputs, objects with extra keys, wrong rawPath/allowTargetRoot types, and a spy resolveRealPath that fails if called.
 * Act:     confineTargetPath over each malformed input.
 * Assert:  each call returns ok false with kind invalidPath and never invokes resolveRealPath.
 */
test("confineTargetPath refuses malformed rawRequest shapes without resolving real paths", async () => {
  // Arrange
  let resolverCalls = 0;
  const resolveRealPath: ResolveRealPath = async (hostPath) => {
    resolverCalls += 1;
    return buildRealPathResolutionSuccess({ realPath: hostPath });
  };
  const deps = buildConfineTargetPathDeps({ resolveRealPath });
  const settings = buildNodeFsSettings();
  const malformedInputs: readonly unknown[] = [
    null,
    undefined,
    "docs/index.md",
    123,
    true,
    [],
    new Date(0),
    new Map<string, unknown>(),
    {},
    { ...buildConfineTargetPathRequest(), extraKey: true },
    invalidateConfineTargetPathRequest({ rawPath: 42 }),
    invalidateConfineTargetPathRequest({ allowTargetRoot: "true" }),
  ];

  // Act
  const results = await Promise.all(
    malformedInputs.map((input) => confineTargetPath(deps, settings, input)),
  );

  // Assert
  assert.equal(resolverCalls, 0);
  for (const result of results) {
    assert.deepStrictEqual(
      result,
      buildConfineTargetPathFailure({
        error: buildConfineTargetPathInvalidPathError({
          message:
            "rawRequest must be a plain object with string rawPath, optional boolean allowTargetRoot, and no undeclared keys.",
        }),
      }),
    );
  }
}); // confineTargetPath refuses malformed rawRequest shapes without resolving real paths

/**
 * Covers: REQ-M1-NFA-02, BRANCH-INVALID-PATH-INPUT
 * Contract: empty, whitespace-only, NUL-bearing, and disallowed root-self rawPath inputs are refused with invalidPath before calling resolveRealPath.
 * Arrange: empty, whitespace, NUL-bearing, and root-self requests with allowTargetRoot omitted or false, plus a call-counting resolver.
 * Act:     confineTargetPath over each invalid path request.
 * Assert:  each call returns ok false with kind invalidPath and never invokes resolveRealPath.
 */
test("confineTargetPath refuses empty, NUL-bearing, and disallowed root-self paths", async () => {
  // Arrange
  let resolverCalls = 0;
  const resolveRealPath: ResolveRealPath = async (hostPath) => {
    resolverCalls += 1;
    return buildRealPathResolutionSuccess({ realPath: hostPath });
  };
  const deps = buildConfineTargetPathDeps({ resolveRealPath });
  const settings = buildNodeFsSettings();
  const invalidRequests: readonly unknown[] = [
    buildConfineTargetPathRequest({ rawPath: "" }),
    buildConfineTargetPathRequest({ rawPath: "   \t\n" }),
    buildConfineTargetPathRequest({ rawPath: "docs/file\0.md" }),
    buildConfineTargetPathRequest({ rawPath: ".", allowTargetRoot: false }),
    { rawPath: "." },
    { rawPath: "./" },
    { rawPath: ".\\" },
    { rawPath: "././." },
  ];

  // Act
  const results = await Promise.all(
    invalidRequests.map((req) => confineTargetPath(deps, settings, req)),
  );

  // Assert
  assert.equal(resolverCalls, 0);
  for (const result of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidPath");
      assert.equal(result.error.message.length > 0, true);
    }
  }
}); // confineTargetPath refuses empty, NUL-bearing, and disallowed root-self paths

/**
 * Covers: REQ-M1-NFA-02, BRANCH-ABSOLUTE-PATH-ESCAPE
 * Contract: POSIX root, Windows backslash root, Windows drive-prefixed, and UNC paths are refused with pathEscape/absolutePath before calling resolveRealPath.
 * Arrange: absolute, drive-prefixed, and UNC rawPath requests and a call-counting resolver.
 * Act:     confineTargetPath over each absolute escape request.
 * Assert:  each call returns the exact pathEscape/absolutePath failure and never invokes resolveRealPath.
 */
test("confineTargetPath refuses POSIX, Windows drive, backslash root, and UNC paths", async () => {
  // Arrange
  let resolverCalls = 0;
  const resolveRealPath: ResolveRealPath = async (hostPath) => {
    resolverCalls += 1;
    return buildRealPathResolutionSuccess({ realPath: hostPath });
  };
  const deps = buildConfineTargetPathDeps({ resolveRealPath });
  const settings = buildNodeFsSettings();
  const absolutePaths: readonly string[] = [
    "/etc/passwd",
    "/",
    "\\windows\\system32",
    "\\",
    "C:\\workspace\\escape",
    "c:/workspace/escape",
    "D:drive-relative\\file.txt",
    "//server/share/file.txt",
    "\\\\server\\share\\file.txt",
  ];
  const expected = buildConfineTargetPathFailure({
    error: buildConfineTargetPathEscapeError({
      reason: "absolutePath",
      message:
        "rawPath must be a repo-relative path and must not be an absolute, drive-prefixed, or UNC path.",
    }),
  });

  // Act
  const results = await Promise.all(
    absolutePaths.map((rawPath) =>
      confineTargetPath(
        deps,
        settings,
        buildConfineTargetPathRequest({ rawPath }),
      ),
    ),
  );

  // Assert
  assert.equal(resolverCalls, 0);
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // confineTargetPath refuses POSIX, Windows drive, backslash root, and UNC paths

/**
 * Covers: REQ-M1-NFA-02, BRANCH-TRAVERSAL-ESCAPE
 * Contract: any '..' traversal segment (including mixed separators or symlink-interleaved '..') is refused with pathEscape/traversal before calling resolveRealPath.
 * Arrange: traversal-bearing rawPath requests and a call-counting resolver.
 * Act:     confineTargetPath over each traversal request.
 * Assert:  each call returns the exact pathEscape/traversal failure and never invokes resolveRealPath.
 */
test("confineTargetPath refuses '..' traversal segments unconditionally", async () => {
  // Arrange
  let resolverCalls = 0;
  const resolveRealPath: ResolveRealPath = async (hostPath) => {
    resolverCalls += 1;
    return buildRealPathResolutionSuccess({ realPath: hostPath });
  };
  const deps = buildConfineTargetPathDeps({ resolveRealPath });
  const settings = buildNodeFsSettings();
  const traversalPaths: readonly string[] = [
    "..",
    "../outside.md",
    "docs/../../outside.md",
    "docs\\..\\outside.md",
    "a/link/../inside.md",
    "docs/..",
  ];
  const expected = buildConfineTargetPathFailure({
    error: buildConfineTargetPathEscapeError({
      reason: "traversal",
      message: "rawPath must not contain '..' traversal segments.",
    }),
  });

  // Act
  const results = await Promise.all(
    traversalPaths.map((rawPath) =>
      confineTargetPath(
        deps,
        settings,
        buildConfineTargetPathRequest({ rawPath }),
      ),
    ),
  );

  // Assert
  assert.equal(resolverCalls, 0);
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // confineTargetPath refuses '..' traversal segments unconditionally

/**
 * Covers: REQ-M1-NFA-02, BRANCH-SYMLINK-ESCAPE
 * Contract: symlink escapes outside canonical targetRoot, sibling-prefix escapes, escaping ancestors of missing leaves, and symlink loops are refused with pathEscape/symlinkEscape.
 * Arrange: resolver stubs modeling direct escape, sibling-prefix (/workspace/target-other), missing leaf under escaping ancestor, and symlinkLoop on target and root.
 * Act:     confineTargetPath over each symlink escape scenario.
 * Assert:  each call returns ok false with kind pathEscape and reason symlinkEscape.
 */
test("confineTargetPath refuses symlink escapes, sibling-prefix matches, and symlink loops", async () => {
  // Arrange
  const settings = buildNodeFsSettings({ targetRoot: "/workspace/target" });
  const directEscapeResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    return buildRealPathResolutionSuccess({ realPath: "/outside/secret.txt" });
  };
  const siblingPrefixResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    return buildRealPathResolutionSuccess({
      realPath: "/workspace/target-other/file.txt",
    });
  };
  const ancestorEscapeResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    if (hostPath === "/workspace/target/link/new-file.txt") {
      return buildRealPathResolutionFailure({ kind: "notFound" });
    }
    return buildRealPathResolutionSuccess({ realPath: "/outside/dir" });
  };
  const targetLoopResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    return buildRealPathResolutionFailure({
      kind: "symlinkLoop",
      cause: new Error("ELOOP"),
    });
  };
  const rootLoopResolver: ResolveRealPath = async () => {
    return buildRealPathResolutionFailure({
      kind: "symlinkLoop",
      cause: new Error("ELOOP"),
    });
  };

  // Act
  const results = await Promise.all([
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: directEscapeResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "link.txt" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: siblingPrefixResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "sibling.txt" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: ancestorEscapeResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "link/new-file.txt" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: targetLoopResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "loop.txt" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: rootLoopResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "docs/index.md" }),
    ),
  ]);

  // Assert
  for (const result of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "pathEscape");
      if (result.error.kind === "pathEscape") {
        assert.equal(result.error.reason, "symlinkEscape");
      }
      assert.equal(result.error.message.length > 0, true);
    }
  }
}); // confineTargetPath refuses symlink escapes, sibling-prefix matches, and symlink loops

/**
 * Covers: REQ-M1-NFA-02, BRANCH-CANONICAL-RESOLUTION-IO-ERROR
 * Contract: canonical resolution failures on targetRoot (notFound, permissionDenied, ioError) and non-notFound failures on target/ancestor return resolutionError preserving the exact opaque cause.
 * Arrange: resolver stubs returning distinct Error instances for root notFound, root permissionDenied, target ioError, and ancestor permissionDenied.
 * Act:     confineTargetPath over each failing resolution scenario.
 * Assert:  each call returns ok false with kind resolutionError and exact reference equality on error.cause.
 */
test("confineTargetPath propagates canonical resolution errors with opaque cause intact", async () => {
  // Arrange
  const settings = buildNodeFsSettings({ targetRoot: "/workspace/target" });
  const rootNotFoundCause = new Error("ENOENT: targetRoot missing");
  const rootPermCause = new Error("EACCES: targetRoot denied");
  const targetIoCause = new Error("EIO: disk failure");
  const ancestorPermCause = new Error("EPERM: ancestor denied");

  const rootNotFoundResolver: ResolveRealPath = async () =>
    buildRealPathResolutionFailure({
      kind: "notFound",
      cause: rootNotFoundCause,
    });
  const rootPermResolver: ResolveRealPath = async () =>
    buildRealPathResolutionFailure({
      kind: "permissionDenied",
      cause: rootPermCause,
    });
  const targetIoResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    return buildRealPathResolutionFailure({
      kind: "ioError",
      cause: targetIoCause,
    });
  };
  const ancestorPermResolver: ResolveRealPath = async (hostPath) => {
    if (hostPath === "/workspace/target") {
      return buildRealPathResolutionSuccess({ realPath: "/workspace/target" });
    }
    if (hostPath === "/workspace/target/dir/missing.txt") {
      return buildRealPathResolutionFailure({ kind: "notFound" });
    }
    return buildRealPathResolutionFailure({
      kind: "permissionDenied",
      cause: ancestorPermCause,
    });
  };

  // Act
  const [r1, r2, r3, r4] = await Promise.all([
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: rootNotFoundResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "docs/index.md" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: rootPermResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "docs/index.md" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: targetIoResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "docs/index.md" }),
    ),
    confineTargetPath(
      buildConfineTargetPathDeps({ resolveRealPath: ancestorPermResolver }),
      settings,
      buildConfineTargetPathRequest({ rawPath: "dir/missing.txt" }),
    ),
  ]);

  // Assert
  assert.deepStrictEqual(
    r1,
    buildConfineTargetPathFailure({
      error: buildConfineTargetPathResolutionError({
        message: "Failed to resolve canonical targetRoot.",
        cause: rootNotFoundCause,
      }),
    }),
  );
  assert.deepStrictEqual(
    r2,
    buildConfineTargetPathFailure({
      error: buildConfineTargetPathResolutionError({
        message: "Failed to resolve canonical targetRoot.",
        cause: rootPermCause,
      }),
    }),
  );
  assert.deepStrictEqual(
    r3,
    buildConfineTargetPathFailure({
      error: buildConfineTargetPathResolutionError({
        message: "Failed to resolve canonical target path.",
        cause: targetIoCause,
      }),
    }),
  );
  assert.deepStrictEqual(
    r4,
    buildConfineTargetPathFailure({
      error: buildConfineTargetPathResolutionError({
        message: "Failed to resolve canonical target path.",
        cause: ancestorPermCause,
      }),
    }),
  );
  assert.equal(
    !r1.ok && r1.error.kind === "resolutionError" ? r1.error.cause : undefined,
    rootNotFoundCause,
  );
  assert.equal(
    !r2.ok && r2.error.kind === "resolutionError" ? r2.error.cause : undefined,
    rootPermCause,
  );
  assert.equal(
    !r3.ok && r3.error.kind === "resolutionError" ? r3.error.cause : undefined,
    targetIoCause,
  );
  assert.equal(
    !r4.ok && r4.error.kind === "resolutionError" ? r4.error.cause : undefined,
    ancestorPermCause,
  );
}); // confineTargetPath propagates canonical resolution errors with opaque cause intact

/**
 * Covers: REQ-M1-NFA-02, BRANCH-CONFINE-PATH-SUCCESS
 * Contract: valid paths normalize to POSIX repo-relative form, confine beneath POSIX/Windows/UNC targetRoots, walk missing leaves to confined ancestors, and allow targetRoot itself only when allowTargetRoot is true.
 * Arrange: POSIX, Windows drive, and UNC settings with identity and missing-leaf ancestor resolvers.
 * Act:     confineTargetPath over nested normalized paths, missing-leaf paths, and allowTargetRoot true root-self paths.
 * Assert:  each call returns ok true with frozen ConfinedTargetPath carrying exact normalizedPath and hostPath.
 */
test("confineTargetPath confines valid paths, missing leaves, and allowed targetRoot", async () => {
  // Arrange
  const deps = buildConfineTargetPathDeps();
  const posixSettings = buildNodeFsSettings({
    targetRoot: "/workspace/target",
  });
  const winSettings = buildNodeFsSettings({
    targetRoot: "C:\\workspace\\target",
  });
  const uncSettings = buildNodeFsSettings({
    targetRoot: "\\\\server\\share\\repo",
  });
  const missingLeafResolver: ResolveRealPath = async (hostPath) => {
    if (
      hostPath === "/workspace/target" ||
      hostPath === "/workspace/target/docs"
    ) {
      return buildRealPathResolutionSuccess({ realPath: hostPath });
    }
    return buildRealPathResolutionFailure({ kind: "notFound" });
  };

  // Act
  const posixResult = await confineTargetPath(
    deps,
    posixSettings,
    buildConfineTargetPathRequest({ rawPath: "./docs\\agents//index.md/" }),
  );
  const missingLeafResult = await confineTargetPath(
    buildConfineTargetPathDeps({ resolveRealPath: missingLeafResolver }),
    posixSettings,
    buildConfineTargetPathRequest({ rawPath: "docs/new-dir/new-file.md" }),
  );
  const rootSelfResult = await confineTargetPath(
    deps,
    posixSettings,
    buildConfineTargetPathRequest({ rawPath: "./", allowTargetRoot: true }),
  );
  const winResult = await confineTargetPath(
    deps,
    winSettings,
    buildConfineTargetPathRequest({ rawPath: "docs/agents/index.md" }),
  );
  const uncResult = await confineTargetPath(
    deps,
    uncSettings,
    buildConfineTargetPathRequest({ rawPath: "docs/agents/index.md" }),
  );

  // Assert
  assert.deepStrictEqual(
    posixResult,
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "docs/agents/index.md",
        hostPath: "/workspace/target/docs/agents/index.md",
      }),
    }),
  );
  assert.equal(posixResult.ok && Object.isFrozen(posixResult.value), true);
  assert.deepStrictEqual(
    missingLeafResult,
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "docs/new-dir/new-file.md",
        hostPath: "/workspace/target/docs/new-dir/new-file.md",
      }),
    }),
  );
  assert.deepStrictEqual(
    rootSelfResult,
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "",
        hostPath: "/workspace/target",
      }),
    }),
  );
  assert.deepStrictEqual(
    winResult,
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "docs/agents/index.md",
        hostPath: "C:\\workspace\\target\\docs\\agents\\index.md",
      }),
    }),
  );
  assert.deepStrictEqual(
    uncResult,
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "docs/agents/index.md",
        hostPath: "\\\\server\\share\\repo\\docs\\agents\\index.md",
      }),
    }),
  );
}); // confineTargetPath confines valid paths, missing leaves, and allowed targetRoot

/**
 * Covers: REQ-M1-NFA-02, BRANCH-INVALID-PATH-INPUT, BRANCH-ABSOLUTE-PATH-ESCAPE, BRANCH-TRAVERSAL-ESCAPE
 * Contract: every malformed or escaping request from generateMalformedConfineTargetPathRequests is refused without throwing.
 * Arrange: seeded corpus of malformed/escaping requests from generateMalformedConfineTargetPathRequests.
 * Act:     confineTargetPath over every generated request.
 * Assert:  every request returns ok false with a non-empty error message.
 */
test("confineTargetPath refuses all generated malformed and escaping inputs without throwing", async () => {
  // Arrange
  const deps = buildConfineTargetPathDeps();
  const settings = buildNodeFsSettings();
  const corpus = generateMalformedConfineTargetPathRequests(7);

  // Act
  const results = await Promise.all(
    corpus.map((req) => confineTargetPath(deps, settings, req)),
  );

  // Assert
  for (const result of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.message.length > 0, true);
    }
  }
}); // confineTargetPath refuses all generated malformed and escaping inputs without throwing
