import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { runGitMetadataPortContractSuite } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  NODE_GIT_PORT_IDENTIFIER,
  NODE_GIT_TELEMETRY_TARGET,
  NodeGitMetadataMemberError,
  createNodeGitMetadataAdapter,
} from "./nodeGitMetadataAdapter.ts";
import { mapSubprocessError } from "./nodeGitMetadataAdapterHelpers.ts";

function runGitSync(cwd: string, args: readonly string[]): string {
  return execFileSync("git", ["-c", "core.autocrlf=false", ...args], {
    cwd,
    encoding: "utf8",
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

async function initTempGitRepo(prefix: string): Promise<{
  readonly dir: string;
  readonly headSha: string;
}> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  runGitSync(dir, ["init"]);
  runGitSync(dir, ["config", "user.name", "Paynless Test"]);
  runGitSync(dir, ["config", "user.email", "test@paynless.local"]);
  runGitSync(dir, ["config", "core.autocrlf", "false"]);
  await fs.writeFile(path.join(dir, "README.md"), "# test\n", "utf8");
  runGitSync(dir, ["add", "README.md"]);
  runGitSync(dir, ["commit", "-m", "initial commit"]);
  const headSha = runGitSync(dir, ["rev-parse", "--verify", "HEAD"]);
  return { dir, headSha };
}

function mustCreateAdapter(
  rawSettings: Record<string, unknown>,
  options?: Parameters<typeof createNodeGitMetadataAdapter>[1],
) {
  const created = createNodeGitMetadataAdapter(rawSettings, options);
  if (!created.ok) {
    throw new Error(
      `Expected adapter creation to succeed: ${created.error.message}`,
    );
  }
  return created.value;
}

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02, REQ-M3-NGA-03, REQ-M3-NGA-04
 * Contract: NodeGitMetadataAdapterPort conforms to the shared GitMetadataPort contract suite against real disposable local Git repositories.
 */
runGitMetadataPortContractSuite({
  suiteName: "NodeGitMetadataAdapterPort GitMetadataPort contract suite",
  createCleanUntaggedRepoPort: async () => {
    const { dir, headSha } = await initTempGitRepo("paynless-nga-clean-");
    return {
      port: mustCreateAdapter({ targetRoot: dir }),
      expectedHeadCommitSha: headSha,
      expectedDirtyPaths: [],
      expectedHeadExactTags: [],
      expectedSpecTags: [],
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createDirtyRepoPort: async () => {
    const { dir } = await initTempGitRepo("paynless-nga-dirty-");
    await fs.writeFile(path.join(dir, "README.md"), "# modified\n", "utf8");
    await fs.writeFile(path.join(dir, "untracked.txt"), "hello\n", "utf8");
    return {
      port: mustCreateAdapter({ targetRoot: dir }),
      expectedDirtyPaths: ["README.md", "untracked.txt"],
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createSpecTaggedRepoPort: async () => {
    const { dir, headSha } = await initTempGitRepo("paynless-nga-tags-");
    runGitSync(dir, [
      "tag",
      "-a",
      "spec/alpha/v1.0.0",
      "-m",
      "release alpha v1.0.0",
    ]);
    runGitSync(dir, ["tag", "spec/beta/v2.1.0"]);
    runGitSync(dir, ["tag", "non-spec-tag"]);
    return {
      port: mustCreateAdapter({ targetRoot: dir }),
      expectedHeadCommitSha: headSha,
      expectedHeadExactTags: [
        "non-spec-tag",
        "spec/alpha/v1.0.0",
        "spec/beta/v2.1.0",
      ],
      expectedSpecTags: [
        {
          specId: "alpha",
          version: "1.0.0",
          tagName: "spec/alpha/v1.0.0",
          commitSha: headSha,
        },
        {
          specId: "beta",
          version: "2.1.0",
          tagName: "spec/beta/v2.1.0",
          commitSha: headSha,
        },
      ],
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createNotAGitRepoPort: async () => {
    const dir = await fs.mkdtemp(
      path.join(os.tmpdir(), "paynless-nga-nongit-"),
    );
    return {
      port: mustCreateAdapter({ targetRoot: dir }),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createGitUnavailablePort: async () => {
    const { dir } = await initTempGitRepo("paynless-nga-nogit-");
    return {
      port: mustCreateAdapter({
        targetRoot: dir,
        gitExecutable: path.join(dir, "missing-git-executable-404"),
      }),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createOutputBoundExceededPort: async () => {
    const { dir } = await initTempGitRepo("paynless-nga-maxbuf-");
    await fs.writeFile(
      path.join(dir, "dirty-file-exceeding-max-output-bytes.txt"),
      "data\n",
      "utf8",
    );
    runGitSync(dir, ["tag", "spec/alpha/v1.0.0"]);
    return {
      port: mustCreateAdapter({
        targetRoot: dir,
        maxOutputBytes: 8,
      }),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02, BRANCH-ADAPTER-SETTINGS-REFUSED
 * Contract: createNodeGitMetadataAdapter refuses malformed settings and options fail-closed.
 */
test("createNodeGitMetadataAdapter refuses malformed settings and options", () => {
  const badSettings = createNodeGitMetadataAdapter({ targetRoot: "relative" });
  assert.equal(badSettings.ok, false);
  if (!badSettings.ok) {
    assert.equal(badSettings.error.kind, "invalidTargetRoot");
  }

  const badOptions = createNodeGitMetadataAdapter(
    { targetRoot: "/workspace/repo" },
    { telemetryObserver: {} as never },
  );
  assert.equal(badOptions.ok, false);
  if (!badOptions.ok) {
    assert.equal(badOptions.error.kind, "invalidSettingsDocument");
  }
});

/**
 * Covers: REQ-M3-NGA-02, REQ-M3-NGA-03, REQ-M3-NGA-04
 * Contract: subdirectory inside a parent Git repo fails closed as not-a-git-repo without walking up; includeUntracked: false ignores untracked files; tagPrefix filters HEAD tags.
 */
test("confinement prevents parent-repo walk-up and respects includeUntracked and tagPrefix", async () => {
  const { dir } = await initTempGitRepo("paynless-nga-sub-");
  try {
    const nested = path.join(dir, "nested-dir");
    await fs.mkdir(nested, { recursive: true });
    const nestedPort = mustCreateAdapter({ targetRoot: nested });
    const nestedOutcome = await nestedPort.checkWorktreeCleanliness({});
    assert.equal(nestedOutcome.ok, false);
    if (!nestedOutcome.ok) {
      assert.equal(nestedOutcome.disposition, "not-a-git-repo");
      assert.equal(
        nestedOutcome.source instanceof NodeGitMetadataMemberError,
        true,
      );
    }

    await fs.writeFile(path.join(dir, "only-untracked.txt"), "x\n", "utf8");
    runGitSync(dir, ["tag", "spec/core/v1.0.0"]);
    runGitSync(dir, ["tag", "other/v1.0.0"]);

    const rootPort = mustCreateAdapter({ targetRoot: dir });
    const ignoreUntracked = await rootPort.checkWorktreeCleanliness({
      includeUntracked: false,
    });
    assert.equal(ignoreUntracked.ok, true);
    if (ignoreUntracked.ok) {
      assert.equal(ignoreUntracked.clean, true);
      assert.deepEqual([...ignoreUntracked.dirtyPaths], []);
    }

    const prefixed = await rootPort.getHeadCommitAndTags({
      tagPrefix: "spec/core/",
    });
    assert.equal(prefixed.ok, true);
    if (prefixed.ok) {
      assert.deepEqual([...prefixed.exactTags], ["spec/core/v1.0.0"]);
    }

    const badInput = await rootPort.listSpecTags(null as never);
    assert.equal(badInput.ok, false);
    if (!badInput.ok) {
      assert.equal(badInput.disposition, "invalid-target-root");
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M3-NGA-02, REQ-M3-NGA-04, REQ-M3-NGA-05
 * Contract: InMemoryTelemetryCapture records timestamped spans and structured ok, error, and bound-reached events naming maxOutputBytes and timeoutMs.
 */
test("adapter emits timestamped spans and structured events including governing settings", async () => {
  const { dir } = await initTempGitRepo("paynless-nga-tel-");
  let tick = 1_000;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      tick += 10;
      return tick;
    },
  });
  const guard = capture.arm({
    maxRecords: 64,
    targets: [NODE_GIT_TELEMETRY_TARGET],
  });
  try {
    const okPort = mustCreateAdapter(
      { targetRoot: dir },
      { telemetryObserver: capture },
    );
    const cleanRes = await okPort.checkWorktreeCleanliness({});
    assert.equal(cleanRes.ok, true);

    const boundedPort = mustCreateAdapter(
      { targetRoot: dir, maxOutputBytes: 8 },
      { telemetryObserver: capture },
    );
    const overflowRes = await boundedPort.getHeadCommitAndTags({});
    assert.equal(overflowRes.ok, false);
    if (!overflowRes.ok) {
      assert.equal(overflowRes.disposition, "output-bound-exceeded");
      assert.equal(
        overflowRes.source instanceof NodeGitMetadataMemberError,
        true,
      );
      if (overflowRes.source instanceof NodeGitMetadataMemberError) {
        assert.equal(overflowRes.source.governingSetting, "maxOutputBytes");
      }
    }

    const timeoutSpan = capture.startSpan({
      name: "nodeGitMetadataAdapter.listSpecTags",
      level: "info",
      target: NODE_GIT_TELEMETRY_TARGET,
      fields: {
        operation: "listSpecTags",
        port: NODE_GIT_PORT_IDENTIFIER,
        targetRoot: dir,
      },
    });
    const simulatedTimeoutErr = Object.assign(new Error("killed by timeout"), {
      killed: true,
      signal: "SIGTERM",
    });
    const timeoutOutcome = mapSubprocessError(
      capture,
      timeoutSpan,
      boundedPort.settings,
      "listSpecTags",
      simulatedTimeoutErr,
      "",
    );
    capture.endSpan(timeoutSpan);
    assert.equal(timeoutOutcome.ok, false);
    assert.equal(timeoutOutcome.disposition, "timeout");
    assert.equal(
      timeoutOutcome.source instanceof NodeGitMetadataMemberError,
      true,
    );
    if (timeoutOutcome.source instanceof NodeGitMetadataMemberError) {
      assert.equal(timeoutOutcome.source.governingSetting, "timeoutMs");
    }

    const snap = capture.snapshot();
    assert.equal(snap.armed, true);
    assert.equal(snap.spans.length, 3);
    for (const span of snap.spans) {
      assert.equal(span.fields["port"], NODE_GIT_PORT_IDENTIFIER);
      assert.equal(span.fields["targetRoot"], dir);
      assert.equal(typeof span.startedAtMs, "number");
      assert.equal(typeof span.endedAtMs, "number");
      assert.equal((span.endedAtMs ?? 0) > span.startedAtMs, true);
      assert.equal(span.exitCount, 1);
    }

    const okEvent = snap.events.find(
      (e) => e.name === "nodeGitMetadataAdapter.checkWorktreeCleanliness.ok",
    );
    assert.equal(okEvent?.fields["outcome"], "ok");

    const maxBytesEvent = snap.events.find(
      (e) =>
        e.name === "nodeGitMetadataAdapter.getHeadCommitAndTags.boundReached",
    );
    assert.equal(maxBytesEvent?.fields["governingSetting"], "maxOutputBytes");
    assert.equal(maxBytesEvent?.fields["maxOutputBytes"], 8);

    const timeoutEvent = snap.events.find(
      (e) => e.name === "nodeGitMetadataAdapter.listSpecTags.boundReached",
    );
    assert.equal(timeoutEvent?.fields["governingSetting"], "timeoutMs");
    assert.equal(
      timeoutEvent?.fields["timeoutMs"],
      boundedPort.settings.timeoutMs,
    );
  } finally {
    guard.dispose();
    await fs.rm(dir, { recursive: true, force: true });
  }
});
