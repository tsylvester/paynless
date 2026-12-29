import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import {
  buildCreateNodeFilesystemAdapterFailure,
  buildCreateNodeFilesystemAdapterSuccess,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildNodeFsSettingsConfigurationError } from "@paynless/node-filesystem-adapter/node-fs-settings/test-support";
import {
  buildCreateNodeGitMetadataAdapterFailure,
  buildCreateNodeGitMetadataAdapterSuccess,
} from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/test-support";
import { buildNodeGitSettingsConfigurationError } from "@paynless/node-git-metadata-adapter/node-git-settings/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createSpecHygieneEnginePort } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port";
import { createMockSpecHygieneFailure } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  isSpecLinterCommandOutcome,
  isSpecLinterCommandPort,
} from "./specLinterCommandPort.guard.ts";
import {
  SPEC_LINTER_COMMAND_NAME,
  SPEC_LINTER_PORT_NAME,
  SPEC_LINTER_TELEMETRY_TARGET,
} from "./specLinterCommandPort.interface.ts";
import type { SpecLinterCommandOutcome } from "./specLinterCommandPort.interface.ts";
import {
  buildSpecLinterCommandPortDeps,
  buildSpecLinterCommandRunParams,
} from "./specLinterCommandPort.mock.ts";
import {
  createSpecLinterCommandPort,
  runSpecLinterCommand,
} from "./specLinterCommandPort.ts";

const CONFORMANT_SPEC_CONTENT = [
  "---",
  "spec-id: alpha-spec",
  "version: 0.1.0+dev",
  "status: Draft",
  "requires: []",
  "supersedes: []",
  "errata: []",
  "---",
  "",
  "# Alpha Spec",
  "",
  "The key words MUST and SHALL are interpreted per RFC 2119.",
  "",
  "## Normative References",
  "",
  "## Informative References",
  "",
].join("\n");

const VIOLATING_SPEC_CONTENT = [
  "---",
  "spec-id: broken-spec",
  "version: 0.1.0+dev",
  "status: InvalidStatus",
  "requires: []",
  "supersedes: []",
  "errata: []",
  "---",
  "",
  "# Broken Spec",
  "",
  "This spec references docs/research/secret.md directly.",
  "",
].join("\n");

const HEAD_SHA = "0123456789abcdef0123456789abcdef01234567";

async function withTelemetry(
  startMs: number,
  stepMs: number,
  run: (capture: InMemoryTelemetryCapture) => Promise<void>,
): Promise<void> {
  let now = startMs;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      const value = now;
      now += stepMs;
      return value;
    },
  });
  const guard = capture.arm({
    maxRecords: 32,
    targets: [SPEC_LINTER_TELEMETRY_TARGET],
  });
  try {
    await run(capture);
  } finally {
    guard.dispose();
  }
}

function createTrackedWorkspace(
  targetRoot: string,
  specPath: string,
  specContent: string,
  gitRefusal?: "not-a-git-repo",
) {
  const fsSub = createInMemoryFilesystemPortSubstitute({
    targetRoot,
    maxFileBytes: 1_048_576,
    entries: [
      { kind: "text-file", relativePath: specPath, content: specContent },
    ],
  });
  assert.strictEqual(fsSub.ok, true);
  if (!fsSub.ok) throw new Error("Failed to seed filesystem substitute.");

  const mutations: string[] = [];
  const filesystemPort: FilesystemPort = {
    ...fsSub.port,
    writeTextAtomic: async (input) => {
      mutations.push(`writeTextAtomic:${input.relativePath}`);
      return fsSub.port.writeTextAtomic(input);
    },
    deleteFile: async (input) => {
      mutations.push(`deleteFile:${input.relativePath}`);
      return fsSub.port.deleteFile(input);
    },
    pruneEmptyDirectories: async (input) => {
      mutations.push(`pruneEmptyDirectories:${input.relativePath}`);
      return fsSub.port.pruneEmptyDirectories(input);
    },
  };

  const gitSub = createInMemoryGitMetadataPortSubstitute({
    targetRoot,
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    ...(gitRefusal !== undefined
      ? {
          outerEdgeRefusals: [
            {
              disposition: gitRefusal,
              message: "Target root is not a Git repository.",
            },
          ],
        }
      : { headCommitSha: HEAD_SHA, headExactTags: [], specTags: [] }),
  });
  assert.strictEqual(gitSub.ok, true);
  if (!gitSub.ok) throw new Error("Failed to seed git substitute.");

  return {
    filesystemPort,
    rawFs: fsSub.port,
    gitMetadataPort: gitSub.port,
    mutations,
  };
}

function assertSpanAndOutcomeEvent(
  capture: InMemoryTelemetryCapture,
  outcome: SpecLinterCommandOutcome,
  expectedTargetRoot: string,
  expectedExitCode: number,
  expectedDisposition: string,
  expectedRefusalDetail: string | null,
): void {
  assert.strictEqual(isSpecLinterCommandOutcome(outcome), true);
  assert.strictEqual(outcome.exitCode, expectedExitCode);
  assert.strictEqual(outcome.disposition, expectedDisposition);
  assert.strictEqual(
    outcome.refusalDetail,
    expectedRefusalDetail === null ? undefined : expectedRefusalDetail,
  );

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.armed, true);
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);

  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert.ok(span !== undefined && event !== undefined);
  assert.strictEqual(span.target, SPEC_LINTER_TELEMETRY_TARGET);
  assert.strictEqual(span.fields["command"], SPEC_LINTER_COMMAND_NAME);
  assert.strictEqual(span.fields["targetRoot"], expectedTargetRoot);
  assert.strictEqual(span.fields["port"], SPEC_LINTER_PORT_NAME);
  assert.strictEqual(span.enterCount, 1);
  assert.strictEqual(span.exitCount, 1);
  assert.ok((span.endedAtMs ?? 0) > span.startedAtMs);

  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.target, SPEC_LINTER_TELEMETRY_TARGET);
  assert.strictEqual(event.fields["exitCode"], expectedExitCode);
  assert.strictEqual(event.fields["disposition"], expectedDisposition);
  assert.strictEqual(event.fields["refusalDetail"], expectedRefusalDetail);
  assert.ok(
    event.timestampMs >= span.startedAtMs &&
      event.timestampMs <= (span.endedAtMs ?? 0),
  );
}

test("BRANCH-CMD-CREATE-INVALID-DEPS & BRANCH-CMD-CREATE-SUCCESS: createSpecLinterCommandPort validates deps fail-closed", () => {
  for (const badDeps of [
    null,
    undefined,
    "bad",
    {},
    { digestAndFragmentPort: null },
  ]) {
    const failed = createSpecLinterCommandPort(badDeps);
    assert.strictEqual(failed.ok, false);
    if (!failed.ok) {
      assert.strictEqual(failed.disposition, "configurationRefusal");
      assert.ok(failed.message.length > 0);
    }
  }
  const created = createSpecLinterCommandPort(buildSpecLinterCommandPortDeps());
  assert.strictEqual(created.ok, true);
  if (created.ok)
    assert.strictEqual(isSpecLinterCommandPort(created.port), true);
});

test("BRANCH-CMD-RUN-CONFORMANT: conformant specs/*.md exits 0, leaves specs/*.md untouched, and emits timestamped telemetry", async () => {
  const targetRoot = "/workspace/conformant-repo";
  const ws = createTrackedWorkspace(
    targetRoot,
    "specs/alpha-spec.md",
    CONFORMANT_SPEC_CONTENT,
  );

  await withTelemetry(1_000, 25, async (capture) => {
    const created = createSpecLinterCommandPort(
      buildSpecLinterCommandPortDeps({
        digestAndFragmentPort,
        createSpecHygieneEnginePort,
        filesystemPort: ws.filesystemPort,
        gitMetadataPort: ws.gitMetadataPort,
        telemetryObserver: capture,
      }),
    );
    assert.strictEqual(created.ok, true);
    if (!created.ok) return;

    const outcome = await created.port.run(
      buildSpecLinterCommandRunParams({ defaultTargetRoot: targetRoot }),
      { argv: ["--target", targetRoot] },
    );

    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      targetRoot,
      0,
      "conformant",
      null,
    );
    assert.deepStrictEqual(outcome.filesEvaluated, ["specs/alpha-spec.md"]);
    assert.deepStrictEqual(outcome.diagnostics, []);
    assert.deepStrictEqual(ws.mutations, []);

    const reread = await ws.rawFs.readText({
      relativePath: "specs/alpha-spec.md",
    });
    assert.strictEqual(reread.ok, true);
    if (reread.ok) assert.strictEqual(reread.content, CONFORMANT_SPEC_CONTENT);
  });
});

test("BRANCH-CMD-RUN-SPEC-VIOLATION: violating specs/*.md exits 1 naming exact offending file and rule, leaves specs/*.md untouched, and emits telemetry", async () => {
  const targetRoot = "/workspace/violating-repo";
  const ws = createTrackedWorkspace(
    targetRoot,
    "specs/broken-spec.md",
    VIOLATING_SPEC_CONTENT,
  );

  await withTelemetry(2_000, 10, async (capture) => {
    const created = createSpecLinterCommandPort(
      buildSpecLinterCommandPortDeps({
        digestAndFragmentPort,
        createSpecHygieneEnginePort,
        filesystemPort: ws.filesystemPort,
        gitMetadataPort: ws.gitMetadataPort,
        telemetryObserver: capture,
      }),
    );
    assert.strictEqual(created.ok, true);
    if (!created.ok) return;

    const outcome = await created.port.run(
      buildSpecLinterCommandRunParams({ defaultTargetRoot: targetRoot }),
      { argv: [] },
    );

    assert.ok(outcome.diagnostics.length >= 1);
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      targetRoot,
      1,
      "specViolation",
      `spec-violations:${outcome.diagnostics.length}`,
    );
    assert.ok(
      outcome.diagnostics.some(
        (d) =>
          d.filePath === "specs/broken-spec.md" &&
          d.ruleId === "frontmatter-invalid-status",
      ),
    );
    assert.ok(
      outcome.outputLines.some(
        (line) =>
          line.includes("specs/broken-spec.md") &&
          line.includes("[frontmatter-invalid-status]"),
      ),
    );
    assert.deepStrictEqual(ws.mutations, []);

    const reread = await ws.rawFs.readText({
      relativePath: "specs/broken-spec.md",
    });
    assert.strictEqual(reread.ok, true);
    if (reread.ok) assert.strictEqual(reread.content, VIOLATING_SPEC_CONTENT);
  });
});

test("BRANCH-CMD-RUN-GIT-OR-FS-FAILURE: Git-metadata unavailability exits 1 with gitMetadataUnavailable and emits telemetry", async () => {
  const targetRoot = "/workspace/no-git-repo";
  const ws = createTrackedWorkspace(
    targetRoot,
    "specs/alpha-spec.md",
    CONFORMANT_SPEC_CONTENT,
    "not-a-git-repo",
  );

  await withTelemetry(3_000, 15, async (capture) => {
    const created = createSpecLinterCommandPort(
      buildSpecLinterCommandPortDeps({
        digestAndFragmentPort,
        createSpecHygieneEnginePort,
        filesystemPort: ws.filesystemPort,
        gitMetadataPort: ws.gitMetadataPort,
        telemetryObserver: capture,
      }),
    );
    assert.strictEqual(created.ok, true);
    if (!created.ok) return;

    const outcome = await created.port.run(
      buildSpecLinterCommandRunParams({ defaultTargetRoot: targetRoot }),
      { argv: [] },
    );

    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      targetRoot,
      1,
      "gitMetadataUnavailable",
      "git-metadata-failure",
    );
    assert.deepStrictEqual(ws.mutations, []);
  });
});

test("BRANCH-CMD-RUN-ARG-REFUSAL: refuses --tarball, --tarball=..., --allow-dirty, unsupported flags, positional args, duplicate/missing --target with exit 2", async () => {
  const cases: ReadonlyArray<readonly [readonly string[], string]> = [
    [["--tarball", "release.tgz"], "forbidden-flag:--tarball"],
    [["--tarball=release.tgz"], "forbidden-flag:--tarball"],
    [["--allow-dirty"], "forbidden-flag:--allow-dirty"],
    [["--unknown-flag"], "unsupported-flag:--unknown-flag"],
    [["specs/alpha.md"], "unexpected-positional-arg:specs/alpha.md"],
    [["--target"], "missing-target-value"],
    [["--target="], "missing-target-value"],
    [["--target", "/a", "--target", "/b"], "duplicate-flag:--target"],
    [["--target=/a", "--target=/b"], "duplicate-flag:--target"],
  ];

  for (const [argv, expectedDetail] of cases) {
    let adapterCalled = false;
    await withTelemetry(4_000, 5, async (capture) => {
      const created = createSpecLinterCommandPort(
        buildSpecLinterCommandPortDeps({
          telemetryObserver: capture,
          createNodeFilesystemAdapter: () => {
            adapterCalled = true;
            return buildCreateNodeFilesystemAdapterSuccess();
          },
          createNodeGitMetadataAdapter: () => {
            adapterCalled = true;
            return buildCreateNodeGitMetadataAdapterSuccess();
          },
        }),
      );
      assert.strictEqual(created.ok, true);
      if (!created.ok) return;

      const outcome = await created.port.run(
        buildSpecLinterCommandRunParams({ defaultTargetRoot: "/repo/default" }),
        { argv },
      );
      assert.strictEqual(adapterCalled, false);
      assertSpanAndOutcomeEvent(
        capture,
        outcome,
        "/repo/default",
        2,
        "valueRefusal",
        expectedDetail,
      );
    });
  }
});

test("BRANCH-CMD-RUN-ADAPTER-CONFIG-REFUSAL: refuses fs adapter, git adapter, and engine configuration failures with exit 2", async () => {
  await withTelemetry(5_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      buildSpecLinterCommandPortDeps({
        telemetryObserver: capture,
        createNodeFilesystemAdapter: () =>
          buildCreateNodeFilesystemAdapterFailure({
            error: buildNodeFsSettingsConfigurationError({
              kind: "invalidTargetRoot",
              field: "targetRoot",
              message: "Invalid target root.",
            }),
          }),
      }),
      buildSpecLinterCommandRunParams({ defaultTargetRoot: "/bad-root" }),
      { argv: ["--target=/bad-root"] },
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "/bad-root",
      2,
      "configurationRefusal",
      "node-fs-settings:invalidTargetRoot:targetRoot",
    );
  });

  await withTelemetry(6_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      buildSpecLinterCommandPortDeps({
        telemetryObserver: capture,
        createNodeGitMetadataAdapter: () =>
          buildCreateNodeGitMetadataAdapterFailure({
            error: buildNodeGitSettingsConfigurationError({
              kind: "invalidTimeoutMs",
              field: "timeoutMs",
              message: "Invalid timeoutMs.",
            }),
          }),
      }),
      buildSpecLinterCommandRunParams({
        defaultTargetRoot: "/repo/root",
        timeoutMs: 0,
      }),
      { argv: [] },
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "/repo/root",
      2,
      "configurationRefusal",
      "node-git-settings:invalidTimeoutMs:timeoutMs",
    );
  });

  await withTelemetry(7_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      buildSpecLinterCommandPortDeps({
        telemetryObserver: capture,
        createSpecHygieneEnginePort: () =>
          createMockSpecHygieneFailure({
            disposition: "invalid-input",
            message: "Engine configuration refused.",
          }),
      }),
      buildSpecLinterCommandRunParams({ defaultTargetRoot: "/repo/root" }),
      { argv: [] },
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "/repo/root",
      2,
      "configurationRefusal",
      "spec-hygiene-engine:invalid-input",
    );
  });
});

test("BRANCH-CMD-RUN-INVALID-DEPS-OR-PARAMS: guard-on-entry rejects malformed deps, params, and payload without throwing TypeError", async () => {
  await withTelemetry(8_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      { telemetryObserver: capture },
      buildSpecLinterCommandRunParams({ defaultTargetRoot: "/repo/root" }),
      { argv: [] },
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "/repo/root",
      2,
      "valueRefusal",
      "invalid-deps",
    );
  });

  await withTelemetry(9_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      buildSpecLinterCommandPortDeps({ telemetryObserver: capture }),
      null,
      { argv: [] },
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "<unknown>",
      2,
      "valueRefusal",
      "invalid-params",
    );
  });

  await withTelemetry(10_000, 10, async (capture) => {
    const outcome = await runSpecLinterCommand(
      buildSpecLinterCommandPortDeps({ telemetryObserver: capture }),
      buildSpecLinterCommandRunParams({ defaultTargetRoot: "/repo/root" }),
      "not-a-payload",
    );
    assertSpanAndOutcomeEvent(
      capture,
      outcome,
      "/repo/root",
      2,
      "valueRefusal",
      "invalid-payload",
    );
  });
});
