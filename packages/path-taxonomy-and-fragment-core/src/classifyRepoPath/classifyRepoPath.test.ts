import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildClassBClassification,
  buildClassDClassification,
} from "../pathClassTypes/pathClassTypes.mock.ts";
import {
  buildClassifyRepoPathParams,
  buildPathTaxonomyError,
  buildRepoPathPayload,
} from "./classifyRepoPath.mock.ts";
import {
  PATH_TAXONOMY_ERROR_DISPOSITIONS,
  PATH_TAXONOMY_ERROR_KINDS,
  PATH_TAXONOMY_REFUSAL_REASONS,
  classifyRepoPath,
  pathTaxonomyPort,
} from "./classifyRepoPath.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: closed-set error tuples contain distinct members with no duplicates in declared order.
 * Arrange: the exported error disposition, error kind, and refusal reason tuples.
 * Act:     construct sets of unique members for each tuple.
 * Assert:  each tuple's unique-member count equals its declared length and matches its expected order.
 */
test("closed-set error tuples contain no repeated members", () => {
  // Arrange
  const dispositions = PATH_TAXONOMY_ERROR_DISPOSITIONS;
  const kinds = PATH_TAXONOMY_ERROR_KINDS;
  const reasons = PATH_TAXONOMY_REFUSAL_REASONS;

  // Act
  const uniqueDispositions = new Set(dispositions);
  const uniqueKinds = new Set(kinds);
  const uniqueReasons = new Set(reasons);

  // Assert
  assert.equal(uniqueDispositions.size, dispositions.length);
  assert.deepEqual([...dispositions], ["valueRefusal"]);
  assert.equal(uniqueKinds.size, kinds.length);
  assert.deepEqual([...kinds], ["invalid-path"]);
  assert.equal(uniqueReasons.size, reasons.length);
  assert.deepEqual(
    [...reasons],
    [
      "invalid-payload",
      "empty-path",
      "nul-byte",
      "absolute-path",
      "parent-traversal",
    ],
  );
}); // closed-set error tuples contain no repeated members

/**
 * Covers: REQ-M1-TAX-01, BRANCH-INVALID-PATH
 * Contract: empty, NUL-byte, absolute, Windows-drive, parent-traversal, and non-object payloads return typed PathTaxonomyError.
 * Arrange: consumer-repo params and malformed payloads covering empty path, NUL byte, POSIX absolute, Windows drive, parent traversal, and non-object payload.
 * Act:     call classifyRepoPath for each malformed payload.
 * Assert:  each call returns the exact expected PathTaxonomyError with disposition valueRefusal, kind invalid-path, matching reason, and detail.
 */
test("classifyRepoPath rejects invalid, absolute, NUL-byte, and traversal paths", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const emptyPayload = buildRepoPathPayload({ rawPath: "" });
  const nulPayload = buildRepoPathPayload({
    rawPath: "docs/agents/\0index.md",
  });
  const posixAbsPayload = buildRepoPathPayload({ rawPath: "/etc/passwd" });
  const winDrivePayload = buildRepoPathPayload({
    rawPath: "C:\\Users\\repo\\AGENTS.md",
  });
  const traversalPayload = buildRepoPathPayload({
    rawPath: "docs\\..\\..\\secret.txt",
  });
  const nonObjectPayload: unknown = null;

  // Act
  const emptyResult = classifyRepoPath({}, params, emptyPayload);
  const nulResult = classifyRepoPath({}, params, nulPayload);
  const posixAbsResult = classifyRepoPath({}, params, posixAbsPayload);
  const winDriveResult = classifyRepoPath({}, params, winDrivePayload);
  const traversalResult = classifyRepoPath({}, params, traversalPayload);
  const nonObjectResult = classifyRepoPath({}, params, nonObjectPayload);

  // Assert
  assert.deepEqual(
    emptyResult,
    buildPathTaxonomyError({ reason: "empty-path", detail: "" }),
  );
  assert.deepEqual(
    nulResult,
    buildPathTaxonomyError({
      reason: "nul-byte",
      detail: "docs/agents/\0index.md",
    }),
  );
  assert.deepEqual(
    posixAbsResult,
    buildPathTaxonomyError({ reason: "absolute-path", detail: "/etc/passwd" }),
  );
  assert.deepEqual(
    winDriveResult,
    buildPathTaxonomyError({
      reason: "absolute-path",
      detail: "C:\\Users\\repo\\AGENTS.md",
    }),
  );
  assert.deepEqual(
    traversalResult,
    buildPathTaxonomyError({
      reason: "parent-traversal",
      detail: "docs\\..\\..\\secret.txt",
    }),
  );
  assert.deepEqual(
    nonObjectResult,
    buildPathTaxonomyError({
      reason: "invalid-payload",
      detail: "invalid-payload",
    }),
  );
}); // classifyRepoPath rejects invalid, absolute, NUL-byte, and traversal paths

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-04, REQ-M1-TAX-05, BRANCH-CLASS-D-FORBIDDEN-OR-STAGING-INTERNAL
 * Contract: unconditionally excluded paths classify as Class D in both contexts, taking precedence over broader Class A prefixes.
 * Arrange: consumer-repo params with .agent/nextest-measure/target/debug/bin, .agent/drop-in/report.json, .agent/drop-in/incoming/a.json, target/out, node_modules/pkg/index.js, test.log, and debug.log.
 * Act:     call classifyRepoPath for each unconditionally excluded path.
 * Assert:  each call returns ClassDClassification with normalized POSIX path, consumer-repo context, and isForbiddenSitePath false.
 */
test("classifyRepoPath classifies unconditionally excluded paths as Class D", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const cases = [
    {
      raw: ".agent\\nextest-measure\\target\\debug\\bin",
      expected: ".agent/nextest-measure/target/debug/bin",
    },
    {
      raw: ".agent/drop-in/report.json",
      expected: ".agent/drop-in/report.json",
    },
    {
      raw: ".agent/drop-in/incoming/drop.json",
      expected: ".agent/drop-in/incoming/drop.json",
    },
    { raw: "target/release/app", expected: "target/release/app" },
    { raw: "node_modules/pkg/index.js", expected: "node_modules/pkg/index.js" },
    { raw: "test.log", expected: "test.log" },
    { raw: "logs/build.log", expected: "logs/build.log" },
  ];

  // Act
  const results = cases.map((item) => ({
    actual: classifyRepoPath(
      {},
      params,
      buildRepoPathPayload({ rawPath: item.raw }),
    ),
    expected: item.expected,
  }));

  // Assert
  for (const entry of results) {
    assert.deepEqual(
      entry.actual,
      buildClassDClassification({
        normalizedPath: entry.expected,
        evaluationContext: "consumer-repo",
        isForbiddenSitePath: false,
      }),
    );
  }
}); // classifyRepoPath classifies unconditionally excluded paths as Class D

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-04, REQ-M1-TAX-05, BRANCH-CLASS-D-FORBIDDEN-OR-STAGING-INTERNAL
 * Contract: Paynless-internal and forbidden site paths classify as Class D in paynless-staging context with isForbiddenSitePath set for site paths.
 * Arrange: paynless-staging params with docs/planning/milestones.md, README.md, .agent/worktrees/wt-1/a.ts, apps/paynless-site/index.html, and docs/my-site-notes.md.
 * Act:     call classifyRepoPath for each staging-excluded path.
 * Assert:  each call returns ClassDClassification with isForbiddenSitePath true for site paths and false for non-site staging paths.
 */
test("classifyRepoPath classifies Paynless-internal and site paths as Class D in staging", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "paynless-staging",
  });
  const planningPayload = buildRepoPathPayload({
    rawPath: "docs/planning/milestones.md",
  });
  const readmePayload = buildRepoPathPayload({ rawPath: "README.md" });
  const worktreePayload = buildRepoPathPayload({
    rawPath: ".agent/worktrees/wt-1/a.ts",
  });
  const siteAppPayload = buildRepoPathPayload({
    rawPath: "apps\\paynless-site\\index.html",
  });
  const siteGlobPayload = buildRepoPathPayload({
    rawPath: "docs/my-site-notes.md",
  });

  // Act
  const planningResult = classifyRepoPath({}, params, planningPayload);
  const readmeResult = classifyRepoPath({}, params, readmePayload);
  const worktreeResult = classifyRepoPath({}, params, worktreePayload);
  const siteAppResult = classifyRepoPath({}, params, siteAppPayload);
  const siteGlobResult = classifyRepoPath({}, params, siteGlobPayload);

  // Assert
  assert.deepEqual(
    planningResult,
    buildClassDClassification({
      normalizedPath: "docs/planning/milestones.md",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: false,
    }),
  );
  assert.deepEqual(
    readmeResult,
    buildClassDClassification({
      normalizedPath: "README.md",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: false,
    }),
  );
  assert.deepEqual(
    worktreeResult,
    buildClassDClassification({
      normalizedPath: ".agent/worktrees/wt-1/a.ts",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: false,
    }),
  );
  assert.deepEqual(
    siteAppResult,
    buildClassDClassification({
      normalizedPath: "apps/paynless-site/index.html",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: true,
    }),
  );
  assert.deepEqual(
    siteGlobResult,
    buildClassDClassification({
      normalizedPath: "docs/my-site-notes.md",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: true,
    }),
  );
}); // classifyRepoPath classifies Paynless-internal and site paths as Class D in staging

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, BRANCH-CLASS-B-MANAGED-BLOCK
 * Contract: .gitignore classifies as Class B with strategy managed-block.
 * Arrange: consumer-repo params and a payload for .gitignore.
 * Act:     call classifyRepoPath with .gitignore.
 * Assert:  returns ClassBClassification with normalizedPath .gitignore and strategy managed-block.
 */
test("classifyRepoPath classifies .gitignore as Class B managed-block", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const payload = buildRepoPathPayload({ rawPath: "./.gitignore" });

  // Act
  const result = classifyRepoPath({}, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildClassBClassification({
      normalizedPath: ".gitignore",
      evaluationContext: "consumer-repo",
      strategy: "managed-block",
    }),
  );
}); // classifyRepoPath classifies .gitignore as Class B managed-block

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, REQ-M1-TAX-05, BRANCH-CLASS-B-LAYERED-BASELINE
 * Contract: .claude/settings.json classifies as Class B with strategy layered-baseline.
 * Arrange: consumer-repo params and a Windows-separator payload for .claude\settings.json.
 * Act:     call classifyRepoPath with .claude\settings.json.
 * Assert:  returns ClassBClassification with normalizedPath .claude/settings.json and strategy layered-baseline.
 */
test("classifyRepoPath classifies .claude/settings.json as Class B layered-baseline", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const payload = buildRepoPathPayload({ rawPath: ".claude\\settings.json" });

  // Act
  const result = classifyRepoPath({}, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildClassBClassification({
      normalizedPath: ".claude/settings.json",
      evaluationContext: "consumer-repo",
      strategy: "layered-baseline",
    }),
  );
}); // classifyRepoPath classifies .claude/settings.json as Class B layered-baseline

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, BRANCH-CLASS-B-SEED-ONCE
 * Contract: all six seed-once files classify as Class B seed-once ahead of broader Class A prefixes.
 * Arrange: paynless-staging params and payloads for all six seed-once files including .agent/orchestrate/settings.json.
 * Act:     call classifyRepoPath for each seed-once file.
 * Assert:  each call returns ClassBClassification with strategy seed-once and matching normalizedPath.
 */
test("classifyRepoPath classifies all six seed-once files as Class B seed-once", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "paynless-staging",
  });
  const seedOncePaths = [
    ".agent/orchestrate/settings.json",
    ".vscode/settings.json",
    ".config/nextest.toml",
    ".cargo/audit.toml",
    ".codex/config.sample.toml",
    ".codex/README.md",
  ];

  // Act
  const results = seedOncePaths.map((rawPath) => ({
    actual: classifyRepoPath({}, params, buildRepoPathPayload({ rawPath })),
    expected: rawPath,
  }));

  // Assert
  for (const entry of results) {
    assert.deepEqual(
      entry.actual,
      buildClassBClassification({
        normalizedPath: entry.expected,
        evaluationContext: "paynless-staging",
        strategy: "seed-once",
      }),
    );
  }
}); // classifyRepoPath classifies all six seed-once files as Class B seed-once

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, REQ-M1-TAX-05, BRANCH-CLASS-B-MANAGED-BLOCK
 * Contract: pathTaxonomyPort delegates classifyRepoPath with identical output to standalone classifyRepoPath.
 * Arrange: consumer-repo params and a .gitignore payload.
 * Act:     call pathTaxonomyPort.classifyRepoPath and standalone classifyRepoPath.
 * Assert:  both calls return identical ClassBClassification objects.
 */
test("pathTaxonomyPort.classifyRepoPath matches standalone classifyRepoPath", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const payload = buildRepoPathPayload({ rawPath: ".gitignore" });

  // Act
  const portResult = pathTaxonomyPort.classifyRepoPath(params, payload);
  const directResult = classifyRepoPath({}, params, payload);

  // Assert
  assert.deepEqual(portResult, directResult);
}); // pathTaxonomyPort.classifyRepoPath matches standalone classifyRepoPath
