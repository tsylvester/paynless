import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildClassAClassification,
  buildClassCClassification,
  buildClassDClassification,
} from "../pathClassTypes/pathClassTypes.mock.ts";
import {
  buildClassifyRepoPathParams,
  buildRepoPathPayload,
} from "./classifyRepoPath.mock.ts";
import { classifyRepoPath } from "./classifyRepoPath.ts";

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-03, BRANCH-CLASS-C-PAYNLESS-CONFIG
 * Contract: .paynless.json classifies as Class C with isPaynlessConfigException true.
 * Arrange: consumer-repo and paynless-staging params with a .paynless.json payload.
 * Act:     call classifyRepoPath in both evaluation contexts.
 * Assert:  both calls return ClassCClassification with normalizedPath .paynless.json and isPaynlessConfigException true.
 */
test("classifyRepoPath classifies .paynless.json as Class C with exception flag true", () => {
  // Arrange
  const consumerParams = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const stagingParams = buildClassifyRepoPathParams({
    evaluationContext: "paynless-staging",
  });
  const payload = buildRepoPathPayload({ rawPath: ".paynless.json" });

  // Act
  const consumerResult = classifyRepoPath({}, consumerParams, payload);
  const stagingResult = classifyRepoPath({}, stagingParams, payload);

  // Assert
  assert.deepEqual(
    consumerResult,
    buildClassCClassification({
      normalizedPath: ".paynless.json",
      evaluationContext: "consumer-repo",
      isPaynlessConfigException: true,
    }),
  );
  assert.deepEqual(
    stagingResult,
    buildClassCClassification({
      normalizedPath: ".paynless.json",
      evaluationContext: "paynless-staging",
      isPaynlessConfigException: true,
    }),
  );
}); // classifyRepoPath classifies .paynless.json as Class C with exception flag true

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-03, BRANCH-CLASS-C-LOCAL-OVERLAY-OR-PROTECTED
 * Contract: *.local.json and *.local.toml overlays classify as Class C ahead of Class A prefixes (CF-01), and enumerated or consumer-protected paths classify as Class C with isPaynlessConfigException false.
 * Arrange: consumer-repo params with .agent/orchestrate/settings.local.json, .agent/terminal-guard/allowlist.local.toml, .claude/settings.local.json, Cargo.toml, packages/app/src/main.ts, and docs/planning/milestones.md.
 * Act:     call classifyRepoPath for each local-overlay and protected path.
 * Assert:  each call returns ClassCClassification with isPaynlessConfigException false.
 */
test("classifyRepoPath classifies local overlays, enumerated Class C, and consumer-protected paths as Class C", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const classCPaths = [
    ".agent/orchestrate/settings.local.json",
    ".agent/terminal-guard/allowlist.local.toml",
    ".claude/settings.local.json",
    "Cargo.toml",
    "packages/app/src/main.ts",
    "docs/planning/milestones.md",
    ".agent/worktrees/wt-1/file.ts",
  ];

  // Act
  const results = classCPaths.map((rawPath) => ({
    actual: classifyRepoPath({}, params, buildRepoPathPayload({ rawPath })),
    expected: rawPath,
  }));

  // Assert
  for (const entry of results) {
    assert.deepEqual(
      entry.actual,
      buildClassCClassification({
        normalizedPath: entry.expected,
        evaluationContext: "consumer-repo",
        isPaynlessConfigException: false,
      }),
    );
  }
}); // classifyRepoPath classifies local overlays, enumerated Class C, and consumer-protected paths as Class C

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-02, REQ-M1-TAX-05, BRANCH-CLASS-A-MANAGED-SHARED
 * Contract: enumerated Class A paths classify as Class A with POSIX/Windows parity and inManagedDirectory set only for the five dedicated Class A directories.
 * Arrange: consumer-repo params with POSIX and Windows paths inside dedicated Class A dirs and outside dedicated Class A dirs.
 * Act:     call classifyRepoPath for each Class A path.
 * Assert:  dedicated-dir paths return inManagedDirectory true, non-dedicated Class A paths return inManagedDirectory false, and POSIX/Windows inputs produce identical results.
 */
test("classifyRepoPath classifies Class A paths with dedicated-dir flag and separator parity", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const posixDedicated = buildRepoPathPayload({
    rawPath: "docs/agents/index.md",
  });
  const winDedicated = buildRepoPathPayload({
    rawPath: "docs\\agents\\index.md",
  });
  const skillsDedicated = buildRepoPathPayload({
    rawPath: ".github/skills/release/SKILL.md",
  });
  const rootAgents = buildRepoPathPayload({ rawPath: "AGENTS.md" });
  const orchestrateScript = buildRepoPathPayload({
    rawPath: ".agent/orchestrate/probe.mts",
  });
  const nextestSource = buildRepoPathPayload({
    rawPath: ".agent/nextest-measure/src/main.rs",
  });

  // Act
  const posixResult = classifyRepoPath({}, params, posixDedicated);
  const winResult = classifyRepoPath({}, params, winDedicated);
  const skillsResult = classifyRepoPath({}, params, skillsDedicated);
  const rootAgentsResult = classifyRepoPath({}, params, rootAgents);
  const orchestrateResult = classifyRepoPath({}, params, orchestrateScript);
  const nextestResult = classifyRepoPath({}, params, nextestSource);

  // Assert
  assert.deepEqual(
    posixResult,
    buildClassAClassification({
      normalizedPath: "docs/agents/index.md",
      evaluationContext: "consumer-repo",
      inManagedDirectory: true,
    }),
  );
  assert.deepEqual(winResult, posixResult);
  assert.deepEqual(
    skillsResult,
    buildClassAClassification({
      normalizedPath: ".github/skills/release/SKILL.md",
      evaluationContext: "consumer-repo",
      inManagedDirectory: true,
    }),
  );
  assert.deepEqual(
    rootAgentsResult,
    buildClassAClassification({
      normalizedPath: "AGENTS.md",
      evaluationContext: "consumer-repo",
      inManagedDirectory: false,
    }),
  );
  assert.deepEqual(
    orchestrateResult,
    buildClassAClassification({
      normalizedPath: ".agent/orchestrate/probe.mts",
      evaluationContext: "consumer-repo",
      inManagedDirectory: false,
    }),
  );
  assert.deepEqual(
    nextestResult,
    buildClassAClassification({
      normalizedPath: ".agent/nextest-measure/src/main.rs",
      evaluationContext: "consumer-repo",
      inManagedDirectory: false,
    }),
  );
}); // classifyRepoPath classifies Class A paths with dedicated-dir flag and separator parity

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-04, BRANCH-UNENUMERATED-STAGING-FALLBACK
 * Contract: unenumerated valid paths in paynless-staging context fail closed as Class D.
 * Arrange: paynless-staging params and an unenumerated path custom/notes.txt.
 * Act:     call classifyRepoPath with custom/notes.txt in paynless-staging context.
 * Assert:  returns ClassDClassification with normalizedPath custom/notes.txt and isForbiddenSitePath false.
 */
test("classifyRepoPath fails closed to Class D for unenumerated paths in paynless-staging", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "paynless-staging",
  });
  const payload = buildRepoPathPayload({ rawPath: "custom/notes.txt" });

  // Act
  const result = classifyRepoPath({}, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildClassDClassification({
      normalizedPath: "custom/notes.txt",
      evaluationContext: "paynless-staging",
      isForbiddenSitePath: false,
    }),
  );
}); // classifyRepoPath fails closed to Class D for unenumerated paths in paynless-staging

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-03, BRANCH-UNENUMERATED-CONSUMER-FALLBACK
 * Contract: unenumerated valid paths in consumer-repo context fall back to untouched Class C.
 * Arrange: consumer-repo params and an unenumerated path custom/notes.txt.
 * Act:     call classifyRepoPath with custom/notes.txt in consumer-repo context.
 * Assert:  returns ClassCClassification with normalizedPath custom/notes.txt and isPaynlessConfigException false.
 */
test("classifyRepoPath falls back to Class C for unenumerated paths in consumer-repo", () => {
  // Arrange
  const params = buildClassifyRepoPathParams({
    evaluationContext: "consumer-repo",
  });
  const payload = buildRepoPathPayload({ rawPath: "custom/notes.txt" });

  // Act
  const result = classifyRepoPath({}, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildClassCClassification({
      normalizedPath: "custom/notes.txt",
      evaluationContext: "consumer-repo",
      isPaynlessConfigException: false,
    }),
  );
}); // classifyRepoPath falls back to Class C for unenumerated paths in consumer-repo
