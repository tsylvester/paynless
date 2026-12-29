import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildDedicatedClassADirResult,
  buildPathTaxonomyError,
  buildPaynlessConfigExceptionResult,
  buildRepoPathPayload,
} from "./classifyRepoPath.mock.ts";
import {
  isDedicatedClassADir,
  isPaynlessConfigClassCException,
  pathTaxonomyPort,
} from "./classifyRepoPath.ts";

/**
 * Covers: REQ-M1-TAX-02, BRANCH-DEDICATED-CLASS-A-INVALID-PATH
 * Contract: isDedicatedClassADir refuses empty, NUL-byte, absolute, and traversal paths with PathTaxonomyError.
 * Arrange: payloads with empty string, NUL byte, absolute path, and parent traversal.
 * Act:     call isDedicatedClassADir for each invalid payload.
 * Assert:  each call returns the exact expected PathTaxonomyError.
 */
test("isDedicatedClassADir refuses invalid paths with PathTaxonomyError", () => {
  // Arrange
  const emptyPayload = buildRepoPathPayload({ rawPath: "" });
  const nulPayload = buildRepoPathPayload({
    rawPath: "docs/\0agents/index.md",
  });
  const absPayload = buildRepoPathPayload({ rawPath: "/docs/agents/index.md" });
  const traversalPayload = buildRepoPathPayload({
    rawPath: "docs/agents/../../secret",
  });

  // Act
  const emptyResult = isDedicatedClassADir({}, {}, emptyPayload);
  const nulResult = isDedicatedClassADir({}, {}, nulPayload);
  const absResult = isDedicatedClassADir({}, {}, absPayload);
  const traversalResult = isDedicatedClassADir({}, {}, traversalPayload);

  // Assert
  assert.deepEqual(
    emptyResult,
    buildPathTaxonomyError({ reason: "empty-path", detail: "" }),
  );
  assert.deepEqual(
    nulResult,
    buildPathTaxonomyError({
      reason: "nul-byte",
      detail: "docs/\0agents/index.md",
    }),
  );
  assert.deepEqual(
    absResult,
    buildPathTaxonomyError({
      reason: "absolute-path",
      detail: "/docs/agents/index.md",
    }),
  );
  assert.deepEqual(
    traversalResult,
    buildPathTaxonomyError({
      reason: "parent-traversal",
      detail: "docs/agents/../../secret",
    }),
  );
}); // isDedicatedClassADir refuses invalid paths with PathTaxonomyError

/**
 * Covers: REQ-M1-TAX-02, REQ-M1-TAX-05, BRANCH-DEDICATED-CLASS-A-MATCH
 * Contract: isDedicatedClassADir returns inDedicatedClassADir true for paths under all five dedicated Class A directories.
 * Arrange: payloads beneath docs/agents, docs/templates, .cursor/commands, .cursor/rules, and .github/skills including Windows separators.
 * Act:     call isDedicatedClassADir and pathTaxonomyPort.isDedicatedClassADir for each path.
 * Assert:  each call returns DedicatedClassADirResult with normalized POSIX path and inDedicatedClassADir true.
 */
test("isDedicatedClassADir matches all five dedicated Class A directories", () => {
  // Arrange
  const inputs = [
    { raw: "docs\\agents\\index.md", expected: "docs/agents/index.md" },
    { raw: "docs/templates/plan.md", expected: "docs/templates/plan.md" },
    {
      raw: ".cursor/commands/implementNode.prompt.md",
      expected: ".cursor/commands/implementNode.prompt.md",
    },
    { raw: ".cursor/rules/rules.mdc", expected: ".cursor/rules/rules.mdc" },
    {
      raw: ".github/skills/github/SKILL.md",
      expected: ".github/skills/github/SKILL.md",
    },
  ];

  // Act
  const results = inputs.map((item) => ({
    direct: isDedicatedClassADir(
      {},
      {},
      buildRepoPathPayload({ rawPath: item.raw }),
    ),
    port: pathTaxonomyPort.isDedicatedClassADir(
      {},
      buildRepoPathPayload({ rawPath: item.raw }),
    ),
    expected: item.expected,
  }));

  // Assert
  for (const entry of results) {
    const expectedResult = buildDedicatedClassADirResult({
      normalizedPath: entry.expected,
      inDedicatedClassADir: true,
    });
    assert.deepEqual(entry.direct, expectedResult);
    assert.deepEqual(entry.port, expectedResult);
  }
}); // isDedicatedClassADir matches all five dedicated Class A directories

/**
 * Covers: REQ-M1-TAX-02, BRANCH-DEDICATED-CLASS-A-NON-MATCH
 * Contract: isDedicatedClassADir returns inDedicatedClassADir false for valid paths outside the five dedicated Class A directories.
 * Arrange: payloads for AGENTS.md, .agent/orchestrate/probe.mts, and docs/agents-extra/file.md.
 * Act:     call isDedicatedClassADir for each path.
 * Assert:  each call returns DedicatedClassADirResult with inDedicatedClassADir false.
 */
test("isDedicatedClassADir returns false for paths outside the five dedicated directories", () => {
  // Arrange
  const nonDedicatedPaths = [
    "AGENTS.md",
    ".agent/orchestrate/probe.mts",
    "docs/agents-extra/file.md",
  ];

  // Act
  const results = nonDedicatedPaths.map((rawPath) => ({
    actual: isDedicatedClassADir({}, {}, buildRepoPathPayload({ rawPath })),
    expected: rawPath,
  }));

  // Assert
  for (const entry of results) {
    assert.deepEqual(
      entry.actual,
      buildDedicatedClassADirResult({
        normalizedPath: entry.expected,
        inDedicatedClassADir: false,
      }),
    );
  }
}); // isDedicatedClassADir returns false for paths outside the five dedicated directories

/**
 * Covers: REQ-M1-TAX-03, BRANCH-CLASS-C-EXCEPTION-INVALID-PATH
 * Contract: isPaynlessConfigClassCException refuses malformed paths with PathTaxonomyError.
 * Arrange: payloads with empty string, NUL byte, Windows drive path, and parent traversal.
 * Act:     call isPaynlessConfigClassCException for each invalid payload.
 * Assert:  each call returns the exact expected PathTaxonomyError.
 */
test("isPaynlessConfigClassCException refuses invalid paths with PathTaxonomyError", () => {
  // Arrange
  const emptyPayload = buildRepoPathPayload({ rawPath: "" });
  const nulPayload = buildRepoPathPayload({ rawPath: ".paynless.json\0" });
  const drivePayload = buildRepoPathPayload({
    rawPath: "C:/repo/.paynless.json",
  });
  const traversalPayload = buildRepoPathPayload({
    rawPath: "../.paynless.json",
  });

  // Act
  const emptyResult = isPaynlessConfigClassCException({}, {}, emptyPayload);
  const nulResult = isPaynlessConfigClassCException({}, {}, nulPayload);
  const driveResult = isPaynlessConfigClassCException({}, {}, drivePayload);
  const traversalResult = isPaynlessConfigClassCException(
    {},
    {},
    traversalPayload,
  );

  // Assert
  assert.deepEqual(
    emptyResult,
    buildPathTaxonomyError({ reason: "empty-path", detail: "" }),
  );
  assert.deepEqual(
    nulResult,
    buildPathTaxonomyError({ reason: "nul-byte", detail: ".paynless.json\0" }),
  );
  assert.deepEqual(
    driveResult,
    buildPathTaxonomyError({
      reason: "absolute-path",
      detail: "C:/repo/.paynless.json",
    }),
  );
  assert.deepEqual(
    traversalResult,
    buildPathTaxonomyError({
      reason: "parent-traversal",
      detail: "../.paynless.json",
    }),
  );
}); // isPaynlessConfigClassCException refuses invalid paths with PathTaxonomyError

/**
 * Covers: REQ-M1-TAX-03, REQ-M1-TAX-05, BRANCH-CLASS-C-EXCEPTION-MATCH
 * Contract: isPaynlessConfigClassCException returns isPaynlessConfigException true only for .paynless.json.
 * Arrange: a payload for ./.paynless.json.
 * Act:     call isPaynlessConfigClassCException and pathTaxonomyPort.isPaynlessConfigClassCException.
 * Assert:  both calls return PaynlessConfigExceptionResult with normalizedPath .paynless.json and isPaynlessConfigException true.
 */
test("isPaynlessConfigClassCException matches .paynless.json", () => {
  // Arrange
  const payload = buildRepoPathPayload({ rawPath: "./.paynless.json" });

  // Act
  const directResult = isPaynlessConfigClassCException({}, {}, payload);
  const portResult = pathTaxonomyPort.isPaynlessConfigClassCException(
    {},
    payload,
  );

  // Assert
  const expected = buildPaynlessConfigExceptionResult({
    normalizedPath: ".paynless.json",
    isPaynlessConfigException: true,
  });
  assert.deepEqual(directResult, expected);
  assert.deepEqual(portResult, expected);
}); // isPaynlessConfigClassCException matches .paynless.json

/**
 * Covers: REQ-M1-TAX-03, BRANCH-CLASS-C-EXCEPTION-NON-MATCH
 * Contract: isPaynlessConfigClassCException returns isPaynlessConfigException false for any valid path other than root .paynless.json.
 * Arrange: payloads for subdir/.paynless.json, package.json, and .paynless.local.json.
 * Act:     call isPaynlessConfigClassCException for each non-matching path.
 * Assert:  each call returns PaynlessConfigExceptionResult with isPaynlessConfigException false.
 */
test("isPaynlessConfigClassCException returns false for non-root or other paths", () => {
  // Arrange
  const otherPaths = [
    "subdir/.paynless.json",
    "package.json",
    ".paynless.local.json",
  ];

  // Act
  const results = otherPaths.map((rawPath) => ({
    actual: isPaynlessConfigClassCException(
      {},
      {},
      buildRepoPathPayload({ rawPath }),
    ),
    expected: rawPath,
  }));

  // Assert
  for (const entry of results) {
    assert.deepEqual(
      entry.actual,
      buildPaynlessConfigExceptionResult({
        normalizedPath: entry.expected,
        isPaynlessConfigException: false,
      }),
    );
  }
}); // isPaynlessConfigClassCException returns false for non-root or other paths
