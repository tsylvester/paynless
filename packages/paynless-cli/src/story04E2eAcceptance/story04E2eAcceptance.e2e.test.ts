import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  PINNED_COMMIT_SHA,
  PINNED_SHA256,
  STORY04_UNIT_TEST_PACKAGE_DIRS,
  assertByteIdenticalSnapshots,
  buildSpecWithBody,
  buildTaggedReleaseSpecWithDownref,
  buildUntaggedDevSpec,
  collectUnitAndFuzzTestFiles,
  createGitSpecFixture,
  createSanitizedPathEnv,
  runNodeCli,
  snapshotSpecFiles,
} from "./story04E2eFixtures.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);
const PAYNLESS_CLI = path.join(REPO_ROOT, "bin/paynless.mjs");
const SPEC_GUARD_CLI = path.join(REPO_ROOT, ".agent/spec-guard/check.mts");

function assertViolationFixture(options: {
  readonly prefix: string;
  readonly files: Readonly<Record<string, string>>;
  readonly tags?: readonly string[];
  readonly expectedFile: string;
  readonly expectedRules: readonly string[];
  readonly label: string;
}): void {
  const tmpRoot = createGitSpecFixture({
    prefix: options.prefix,
    files: options.files,
    ...(options.tags !== undefined ? { tags: options.tags } : {}),
  });
  try {
    const run = runNodeCli(REPO_ROOT, [
      PAYNLESS_CLI,
      "check-specs",
      "--target",
      tmpRoot,
    ]);
    assert.notEqual(
      run.status,
      0,
      `${options.label}: expected non-zero exit code, got ${String(run.status)}\noutput:\n${run.combined}`,
    );
    assert.ok(
      run.combined.includes(options.expectedFile),
      `${options.label}: expected diagnostic naming '${options.expectedFile}', got:\n${run.combined}`,
    );
    for (const ruleId of options.expectedRules) {
      assert.ok(
        run.combined.includes(ruleId),
        `${options.label}: expected diagnostic naming rule '${ruleId}', got:\n${run.combined}`,
      );
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

describe("story04E2eAcceptance (STORY-04)", () => {
  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP2-UNIT-AND-CONTRACT-SUITES
   */
  it("runs all M3 unit, contract, and fuzz suites via nested node --test and exits 0", () => {
    const testFiles = collectUnitAndFuzzTestFiles(
      REPO_ROOT,
      STORY04_UNIT_TEST_PACKAGE_DIRS,
    );
    assert.ok(
      testFiles.length > 0,
      "Expected unit and fuzz test files across M3 packages",
    );
    assert.ok(
      testFiles.some((file) => file.endsWith(".fuzz.ts")),
      "Expected at least one .fuzz.ts file in spec-hygiene-rules-core",
    );

    const childEnv: NodeJS.ProcessEnv = { ...process.env };
    delete childEnv["NODE_TEST_CONTEXT"];

    const run = spawnSync(process.execPath, ["--test", ...testFiles], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      env: childEnv,
      maxBuffer: 64 * 1024 * 1024,
    });
    assert.equal(
      run.status,
      0,
      `Expected M3 node --test suites to exit 0, got ${String(run.status)}\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`,
    );
    assert.match(
      run.stdout,
      /pass\s+[1-9]\d*/,
      `Expected non-zero passing test count:\n${run.stdout}\n${run.stderr}`,
    );
    assert.match(
      run.stdout,
      /fail\s+0\b/,
      `Expected zero failing tests:\n${run.stdout}\n${run.stderr}`,
    );
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP3-CONFORMANT-UNTAGGED-DEV
   */
  it("exits 0 read-only on untagged +dev Git fixture for both paynless check-specs and spec-guard check.mts", () => {
    const tmpRoot = createGitSpecFixture({
      prefix: "paynless-story04-dev-",
      files: {
        "specs/alpha-protocol.md": buildUntaggedDevSpec(),
      },
    });
    try {
      const before = snapshotSpecFiles(tmpRoot);
      assert.equal(before.size, 1);

      const cliRun = runNodeCli(REPO_ROOT, [
        PAYNLESS_CLI,
        "check-specs",
        "--target",
        tmpRoot,
      ]);
      assert.equal(
        cliRun.status,
        0,
        `Expected paynless check-specs exit 0 on untagged +dev fixture:\n${cliRun.combined}`,
      );
      assertByteIdenticalSnapshots(
        before,
        snapshotSpecFiles(tmpRoot),
        "paynless check-specs (untagged +dev)",
      );

      const directRun = runNodeCli(REPO_ROOT, [
        SPEC_GUARD_CLI,
        "--target",
        tmpRoot,
      ]);
      assert.equal(
        directRun.status,
        0,
        `Expected spec-guard check.mts exit 0 on untagged +dev fixture:\n${directRun.combined}`,
      );
      assertByteIdenticalSnapshots(
        before,
        snapshotSpecFiles(tmpRoot),
        "spec-guard check.mts (untagged +dev)",
      );
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP3-CONFORMANT-RELEASE-TAG-DOWNREF
   */
  it("exits 0 read-only on release-tagged Final fixture with valid adjacent Downref Justification for both CLIs", () => {
    const tmpRoot = createGitSpecFixture({
      prefix: "paynless-story04-rel-",
      files: {
        "specs/release-spec.md": buildTaggedReleaseSpecWithDownref(),
      },
      tags: ["spec/release-spec/v1.0.0"],
    });
    try {
      const before = snapshotSpecFiles(tmpRoot);
      assert.equal(before.size, 1);

      const cliRun = runNodeCli(REPO_ROOT, [
        PAYNLESS_CLI,
        "check-specs",
        "--target",
        tmpRoot,
      ]);
      assert.equal(
        cliRun.status,
        0,
        `Expected paynless check-specs exit 0 on release-tagged fixture:\n${cliRun.combined}`,
      );
      assertByteIdenticalSnapshots(
        before,
        snapshotSpecFiles(tmpRoot),
        "paynless check-specs (release tag + downref)",
      );

      const directRun = runNodeCli(REPO_ROOT, [
        SPEC_GUARD_CLI,
        "--target",
        tmpRoot,
      ]);
      assert.equal(
        directRun.status,
        0,
        `Expected spec-guard check.mts exit 0 on release-tagged fixture:\n${directRun.combined}`,
      );
      assertByteIdenticalSnapshots(
        before,
        snapshotSpecFiles(tmpRoot),
        "spec-guard check.mts (release tag + downref)",
      );
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4A-MUTABLE-AND-ESCAPING-CITATIONS
   */
  it("fails closed with exact file and rule ID on mutable blob/main, blob/master, and escaping ../ citations", () => {
    assertViolationFixture({
      prefix: "paynless-story04-main-",
      label: "mutable blob/main/",
      files: {
        "specs/mutable-main.md": buildSpecWithBody({
          specId: "mutable-main",
          version: "0.1.0+dev",
          status: "Draft",
          informativeLines: [
            "- Mutable ref: https://example.org/org/repo/blob/main/specs/other.md",
          ],
        }),
      },
      expectedFile: "specs/mutable-main.md",
      expectedRules: ["citation-mutable-branch-ref"],
    });

    assertViolationFixture({
      prefix: "paynless-story04-master-",
      label: "mutable blob/master/",
      files: {
        "specs/mutable-master.md": buildSpecWithBody({
          specId: "mutable-master",
          version: "0.1.0+dev",
          status: "Draft",
          informativeLines: [
            "- Mutable ref: https://example.org/org/repo/blob/master/specs/other.md",
          ],
        }),
      },
      expectedFile: "specs/mutable-master.md",
      expectedRules: ["citation-mutable-branch-ref"],
    });

    assertViolationFixture({
      prefix: "paynless-story04-escape-",
      label: "escaping relative ../",
      files: {
        "specs/escaping-rel.md": buildSpecWithBody({
          specId: "escaping-rel",
          version: "0.1.0+dev",
          status: "Draft",
          informativeLines: ["- Escaping link: [outside](../outside.md)"],
        }),
      },
      expectedFile: "specs/escaping-rel.md",
      expectedRules: ["citation-escaping-relative-path"],
    });
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4B-MISSING-DOWNREF-JUSTIFICATION
   */
  it("fails closed on Final / >= 1.0.0 spec citing Draft / 0.x without adjacent Downref Justification", () => {
    assertViolationFixture({
      prefix: "paynless-story04-downref-",
      label: "missing Downref Justification",
      files: {
        "specs/missing-downref.md": buildSpecWithBody({
          specId: "missing-downref",
          version: "1.0.0",
          status: "Final",
          normativeLines: [
            `- Companion Draft spec (v0.2.0, status: Draft): https://example.org/org/companion/blob/${PINNED_COMMIT_SHA}/specs/draft.md (v0.2.0, sha256:${PINNED_SHA256})`,
          ],
        }),
      },
      tags: ["spec/missing-downref/v1.0.0"],
      expectedFile: "specs/missing-downref.md",
      expectedRules: ["citation-downref-justification-missing"],
    });
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4C-TAG-VERSION-MISMATCH
   */
  it("fails closed on untagged non-+dev version and release-tagged +dev version", () => {
    assertViolationFixture({
      prefix: "paynless-story04-untagged-",
      label: "non-+dev on untagged commit",
      files: {
        "specs/untagged-release.md": buildSpecWithBody({
          specId: "untagged-release",
          version: "1.0.0",
          status: "Final",
        }),
      },
      expectedFile: "specs/untagged-release.md",
      expectedRules: ["release-tag-dev-suffix-required"],
    });

    assertViolationFixture({
      prefix: "paynless-story04-taggeddev-",
      label: "+dev on release tag",
      files: {
        "specs/tagged-dev.md": buildSpecWithBody({
          specId: "tagged-dev",
          version: "1.0.0+dev",
          status: "Draft",
        }),
      },
      tags: ["spec/tagged-dev/v1.0.0"],
      expectedFile: "specs/tagged-dev.md",
      expectedRules: [
        "release-tag-dev-suffix-forbidden",
        "release-tag-version-mismatch",
      ],
    });
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4D-INVALID-STATUS
   */
  it("fails closed on invalid status outside the closed lifecycle set", () => {
    assertViolationFixture({
      prefix: "paynless-story04-status-",
      label: "invalid status",
      files: {
        "specs/invalid-status.md": buildSpecWithBody({
          specId: "invalid-status",
          version: "0.1.0+dev",
          status: "Published",
        }),
      },
      expectedFile: "specs/invalid-status.md",
      expectedRules: ["frontmatter-invalid-status"],
    });
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4E-DUPLICATE-OWNER-AND-RESEARCH-REF
   */
  it("fails closed on duplicate single-owner spec-id and forbidden docs/research/ reference", () => {
    assertViolationFixture({
      prefix: "paynless-story04-dup-",
      label: "duplicate single-owner spec-id",
      files: {
        "specs/owner-a.md": buildSpecWithBody({
          specId: "shared-owner",
          version: "0.1.0+dev",
          status: "Draft",
        }),
        "specs/owner-b.md": buildSpecWithBody({
          specId: "shared-owner",
          version: "0.1.0+dev",
          status: "Draft",
        }),
      },
      expectedFile: "specs/owner-b.md",
      expectedRules: ["ownership-duplicate-spec-id"],
    });

    assertViolationFixture({
      prefix: "paynless-story04-research-",
      label: "forbidden docs/research/ reference",
      files: {
        "specs/research-ref.md": buildSpecWithBody({
          specId: "research-ref",
          version: "0.1.0+dev",
          status: "Draft",
          extraBodyLines: ["See docs/research/scratch-note.md for background."],
        }),
      },
      expectedFile: "specs/research-ref.md",
      expectedRules: ["ownership-forbidden-research-ref"],
    });
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP4F-FORBIDDEN-CLI-FLAGS
   */
  it("refuses --tarball and --allow-dirty with exit 2 on paynless check-specs and --tarball with exit 2 on spec-guard check.mts", () => {
    const cliTarball = runNodeCli(REPO_ROOT, [
      PAYNLESS_CLI,
      "check-specs",
      "--tarball",
      "foo.tgz",
    ]);
    assert.equal(
      cliTarball.status,
      2,
      `Expected exit 2 for paynless check-specs --tarball foo.tgz, got ${String(cliTarball.status)}\n${cliTarball.combined}`,
    );

    const cliAllowDirty = runNodeCli(REPO_ROOT, [
      PAYNLESS_CLI,
      "check-specs",
      "--allow-dirty",
    ]);
    assert.equal(
      cliAllowDirty.status,
      2,
      `Expected exit 2 for paynless check-specs --allow-dirty, got ${String(cliAllowDirty.status)}\n${cliAllowDirty.combined}`,
    );

    const directTarball = runNodeCli(REPO_ROOT, [
      SPEC_GUARD_CLI,
      "--tarball",
      "foo.tgz",
    ]);
    assert.equal(
      directTarball.status,
      2,
      `Expected exit 2 for spec-guard check.mts --tarball foo.tgz, got ${String(directTarball.status)}\n${directTarball.combined}`,
    );
  });

  /**
   * Covers: REQ-M3-STORY-04, BRANCH-STORY04-STEP5-MISSING-NEED-GIT-METADATA
   */
  it("fails closed with explicit Git-metadata refusal diagnostic on non-Git dir and when git is unavailable in PATH", () => {
    const nonGitDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "paynless-story04-nongit-"),
    );
    try {
      const specPath = path.join(nonGitDir, "specs/example.md");
      fs.mkdirSync(path.dirname(specPath), { recursive: true });
      fs.writeFileSync(specPath, buildUntaggedDevSpec(), "utf8");

      const run = runNodeCli(REPO_ROOT, [
        PAYNLESS_CLI,
        "check-specs",
        "--target",
        nonGitDir,
      ]);
      assert.notEqual(
        run.status,
        0,
        `Expected non-zero exit on non-Git directory:\n${run.combined}`,
      );
      assert.match(
        run.combined,
        /not-a-git-repo|release-tag-git-metadata-failure|gitMetadataUnavailable/i,
        `Expected explicit Git-metadata refusal diagnostic for non-Git dir:\n${run.combined}`,
      );
    } finally {
      fs.rmSync(nonGitDir, { recursive: true, force: true });
    }

    const validGitDir = createGitSpecFixture({
      prefix: "paynless-story04-nogitpath-",
      files: {
        "specs/alpha-protocol.md": buildUntaggedDevSpec(),
      },
    });
    const emptyPathDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "paynless-story04-emptypath-"),
    );
    try {
      const sanitizedEnv = createSanitizedPathEnv(emptyPathDir);
      const run = runNodeCli(
        REPO_ROOT,
        [PAYNLESS_CLI, "check-specs", "--target", validGitDir],
        sanitizedEnv,
      );
      assert.notEqual(
        run.status,
        0,
        `Expected non-zero exit when git is unavailable in PATH:\n${run.combined}`,
      );
      assert.match(
        run.combined,
        /git-unavailable|release-tag-git-metadata-failure|gitMetadataUnavailable/i,
        `Expected explicit git-unavailable diagnostic:\n${run.combined}`,
      );
    } finally {
      fs.rmSync(validGitDir, { recursive: true, force: true });
      fs.rmSync(emptyPathDir, { recursive: true, force: true });
    }
  });
});
