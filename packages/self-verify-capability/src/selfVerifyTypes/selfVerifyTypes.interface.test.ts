import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  SelfVerifyFailOutcome,
  SelfVerifyFinding,
  SelfVerifyFindingKind,
  SelfVerifyOutcome,
  SelfVerifyOutcomeStatus,
  SelfVerifyPassOutcome,
  SelfVerifyRefusalDetail,
  SelfVerifyRefusalDisposition,
  SelfVerifyRefusalError,
  SelfVerifyReport,
} from "./selfVerifyTypes.interface.ts";

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyFindingKind admits all seven closed fail-closed self-verification finding kinds. */
test("SelfVerifyFindingKind admits all seven closed finding kinds", () => {
  const kinds: readonly SelfVerifyFindingKind[] = [
    "missing-required-baseline-path",
    "misclassified-baseline-path",
    "invalid-harness-json-schema",
    "non-empty-class-a-toolchains",
    "gitignore-managed-block-or-digest-violation",
    "forbidden-manifest-entry",
    "broken-or-escaping-docs-link",
  ];
  assert.strictEqual(kinds.length, 7);
}); // SelfVerifyFindingKind admits all seven closed finding kinds

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyOutcomeStatus admits pass and fail only. */
test("SelfVerifyOutcomeStatus admits pass and fail", () => {
  const statuses: readonly SelfVerifyOutcomeStatus[] = ["pass", "fail"];
  assert.strictEqual(statuses.length, 2);
}); // SelfVerifyOutcomeStatus admits pass and fail

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyRefusalDisposition admits valueRefusal and preEffectFailure only. */
test("SelfVerifyRefusalDisposition admits valueRefusal and preEffectFailure", () => {
  const dispositions: readonly SelfVerifyRefusalDisposition[] = [
    "valueRefusal",
    "preEffectFailure",
  ];
  assert.strictEqual(dispositions.length, 2);
}); // SelfVerifyRefusalDisposition admits valueRefusal and preEffectFailure

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyRefusalDetail admits all three closed read-only refusal details. */
test("SelfVerifyRefusalDetail admits all three closed refusal details", () => {
  const details: readonly SelfVerifyRefusalDetail[] = [
    "invalid-or-escaping-target-root",
    "unreadable-repository-root",
    "injected-port-pre-effect-failure",
  ];
  assert.strictEqual(details.length, 3);
}); // SelfVerifyRefusalDetail admits all three closed refusal details

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyFinding key surface is kind, path, message, and optional linkTarget. */
test("SelfVerifyFinding has the required key surface", () => {
  const surface: Record<keyof SelfVerifyFinding, true> = {
    kind: true,
    path: true,
    message: true,
    linkTarget: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // SelfVerifyFinding has the required key surface

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyReport key surface is targetRoot and findings. */
test("SelfVerifyReport has the required key surface", () => {
  const surface: Record<keyof SelfVerifyReport, true> = {
    targetRoot: true,
    findings: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // SelfVerifyReport has the required key surface

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyPassOutcome key surface is status and report with pass discriminator. */
test("SelfVerifyPassOutcome has the required key surface", () => {
  const surface: Record<keyof SelfVerifyPassOutcome, true> = {
    status: true,
    report: true,
  };
  const passStatus: SelfVerifyPassOutcome["status"] = "pass";
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(passStatus, "pass");
}); // SelfVerifyPassOutcome has the required key surface

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyFailOutcome key surface is status and report with fail discriminator. */
test("SelfVerifyFailOutcome has the required key surface", () => {
  const surface: Record<keyof SelfVerifyFailOutcome, true> = {
    status: true,
    report: true,
  };
  const failStatus: SelfVerifyFailOutcome["status"] = "fail";
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(failStatus, "fail");
}); // SelfVerifyFailOutcome has the required key surface

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyPassOutcome is a member of SelfVerifyOutcome. */
test("SelfVerifyPassOutcome is a member of SelfVerifyOutcome", () => {
  const passOutcome: SelfVerifyPassOutcome = {
    status: "pass",
    report: {
      targetRoot: "/repo/paynless",
      findings: [],
    },
  };
  const outcome: SelfVerifyOutcome = passOutcome;
  assert.strictEqual(outcome, passOutcome);
}); // SelfVerifyPassOutcome is a member of SelfVerifyOutcome

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyFailOutcome is a member of SelfVerifyOutcome. */
test("SelfVerifyFailOutcome is a member of SelfVerifyOutcome", () => {
  const failOutcome: SelfVerifyFailOutcome = {
    status: "fail",
    report: {
      targetRoot: "/repo/paynless",
      findings: [
        {
          kind: "missing-required-baseline-path",
          path: ".agent/terminal-guard/allowlist.json",
          message: "Required Class A baseline source path is missing.",
        },
      ],
    },
  };
  const outcome: SelfVerifyOutcome = failOutcome;
  assert.strictEqual(outcome, failOutcome);
}); // SelfVerifyFailOutcome is a member of SelfVerifyOutcome

/** Covers: REQ-M2-SVC-01 | Contract: SelfVerifyRefusalError key surface is disposition, detail, path, message, and optional source with no CLI exit code property. */
test("SelfVerifyRefusalError has the required key surface without exitCode", () => {
  const surface: Record<keyof SelfVerifyRefusalError, true> = {
    disposition: true,
    detail: true,
    path: true,
    message: true,
    source: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
  assert.strictEqual(Object.hasOwn(surface, "exitCode"), false);
}); // SelfVerifyRefusalError has the required key surface without exitCode
