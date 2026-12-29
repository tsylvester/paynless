import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  DedicatedClassADirectory,
} from "./consumerVerifyTypes.interface.ts";

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: DedicatedClassADirectory admits all five dedicated Class A directories. */
test("DedicatedClassADirectory admits all five dedicated Class A directories", () => {
  const dirs: readonly DedicatedClassADirectory[] = [
    "docs/agents",
    "docs/templates",
    ".cursor/commands",
    ".cursor/rules",
    ".github/skills",
  ];
  assert.strictEqual(dirs.length, 5);
}); // DedicatedClassADirectory admits all five dedicated Class A directories

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyFindingKind admits all ten closed finding kinds. */
test("ConsumerVerifyFindingKind admits all ten closed finding kinds", () => {
  const kinds: readonly ConsumerVerifyFindingKind[] = [
    "missing-lockfile",
    "missing-paynless-config",
    "invalid-lockfile-schema",
    "invalid-paynless-config-schema",
    "missing-managed-file",
    "modified-managed-file",
    "extra-unlisted-file",
    "gitignore-missing",
    "gitignore-malformed-block",
    "gitignore-block-drift",
  ];
  assert.strictEqual(kinds.length, 10);
}); // ConsumerVerifyFindingKind admits all ten closed finding kinds

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyOutcomeStatus admits conformant, schema-refusal, and drift only. */
test("ConsumerVerifyOutcomeStatus admits conformant, schema-refusal, and drift", () => {
  const statuses: readonly ConsumerVerifyOutcomeStatus[] = [
    "conformant",
    "schema-refusal",
    "drift",
  ];
  assert.strictEqual(statuses.length, 3);
}); // ConsumerVerifyOutcomeStatus admits conformant, schema-refusal, and drift

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyExitCode admits 0, 3, and 4 only. */
test("ConsumerVerifyExitCode admits 0, 3, and 4", () => {
  const codes: readonly ConsumerVerifyExitCode[] = [0, 3, 4];
  assert.strictEqual(codes.length, 3);
}); // ConsumerVerifyExitCode admits 0, 3, and 4

/** Covers: REQ-M4-CVC-05 | Contract: ConsumerVerifyRefusalDisposition admits valueRefusal and preEffectFailure only. */
test("ConsumerVerifyRefusalDisposition admits valueRefusal and preEffectFailure", () => {
  const dispositions: readonly ConsumerVerifyRefusalDisposition[] = [
    "valueRefusal",
    "preEffectFailure",
  ];
  assert.strictEqual(dispositions.length, 2);
}); // ConsumerVerifyRefusalDisposition admits valueRefusal and preEffectFailure

/** Covers: REQ-M4-CVC-05 | Contract: ConsumerVerifyRefusalDetail admits all four closed refusal details. */
test("ConsumerVerifyRefusalDetail admits all four closed refusal details", () => {
  const details: readonly ConsumerVerifyRefusalDetail[] = [
    "invalid-input",
    "invalid-or-escaping-target-root",
    "unreadable-repository-root",
    "injected-port-pre-effect-failure",
  ];
  assert.strictEqual(details.length, 4);
}); // ConsumerVerifyRefusalDetail admits all four closed refusal details

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyFinding key surface is kind, path, message, and optional SHA-256 digests. */
test("ConsumerVerifyFinding has the required key surface", () => {
  const surface: Record<keyof ConsumerVerifyFinding, true> = {
    kind: true,
    path: true,
    message: true,
    expectedSha256: true,
    actualSha256: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ConsumerVerifyFinding has the required key surface

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyReport key surface is targetRoot and findings. */
test("ConsumerVerifyReport has the required key surface", () => {
  const surface: Record<keyof ConsumerVerifyReport, true> = {
    targetRoot: true,
    findings: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // ConsumerVerifyReport has the required key surface

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: ConsumerVerifyOutcome discriminates conformant (0), schema-refusal (3), and drift (4). */
test("ConsumerVerifyOutcome discriminates conformant, schema-refusal, and drift", () => {
  const conformant: ConsumerVerifyConformantOutcome = {
    status: "conformant",
    exitCode: 0,
    report: { targetRoot: "/repo", findings: [] },
  };
  const refusal: ConsumerVerifySchemaRefusalOutcome = {
    status: "schema-refusal",
    exitCode: 3,
    report: {
      targetRoot: "/repo",
      findings: [
        {
          kind: "missing-lockfile",
          path: ".paynless.lock.json",
          message: "Missing lockfile.",
        },
      ],
    },
  };
  const drift: ConsumerVerifyDriftOutcome = {
    status: "drift",
    exitCode: 4,
    report: {
      targetRoot: "/repo",
      findings: [
        {
          kind: "missing-managed-file",
          path: "docs/agents/index.md",
          message: "Missing managed file.",
        },
      ],
    },
  };
  const outcomes: readonly ConsumerVerifyOutcome[] = [
    conformant,
    refusal,
    drift,
  ];
  assert.strictEqual(outcomes.length, 3);
}); // ConsumerVerifyOutcome discriminates conformant, schema-refusal, and drift

/** Covers: REQ-M4-CVC-05 | Contract: ConsumerVerifyRefusalError key surface is disposition, detail, path, message, and optional source. */
test("ConsumerVerifyRefusalError has the required key surface", () => {
  const surface: Record<keyof ConsumerVerifyRefusalError, true> = {
    disposition: true,
    detail: true,
    path: true,
    message: true,
    source: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ConsumerVerifyRefusalError has the required key surface
