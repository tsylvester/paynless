import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConsumerVerifyConformantOutcome,
  isConsumerVerifyDriftOutcome,
  isConsumerVerifyExitCode,
  isConsumerVerifyFinding,
  isConsumerVerifyFindingKind,
  isConsumerVerifyOutcome,
  isConsumerVerifyOutcomeStatus,
  isConsumerVerifyRefusalDetail,
  isConsumerVerifyRefusalDisposition,
  isConsumerVerifyRefusalError,
  isConsumerVerifyReport,
  isConsumerVerifySchemaRefusalOutcome,
  isDedicatedClassADirectory,
} from "./consumerVerifyTypes.guard.ts";
import {
  CONSUMER_VERIFY_EXIT_CODES,
  CONSUMER_VERIFY_FINDING_KINDS,
  CONSUMER_VERIFY_OUTCOME_STATUSES,
  CONSUMER_VERIFY_REFUSAL_DETAILS,
  CONSUMER_VERIFY_REFUSAL_DISPOSITIONS,
  DEDICATED_CLASS_A_DIRECTORIES,
} from "./consumerVerifyTypes.interface.ts";
import {
  buildConsumerVerifyConformantOutcome,
  buildConsumerVerifyDriftOutcome,
  buildConsumerVerifyExitCode,
  buildConsumerVerifyFinding,
  buildConsumerVerifyFindingKind,
  buildConsumerVerifyOutcome,
  buildConsumerVerifyOutcomeStatus,
  buildConsumerVerifyRefusalDetail,
  buildConsumerVerifyRefusalDisposition,
  buildConsumerVerifyRefusalError,
  buildConsumerVerifyReport,
  buildConsumerVerifySchemaRefusalOutcome,
  buildDedicatedClassADirectory,
  invalidateConsumerVerifyConformantOutcome,
  invalidateConsumerVerifyDriftOutcome,
  invalidateConsumerVerifyFinding,
  invalidateConsumerVerifyRefusalError,
  invalidateConsumerVerifyReport,
  invalidateConsumerVerifySchemaRefusalOutcome,
} from "./consumerVerifyTypes.mock.ts";

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isDedicatedClassADirectory accepts all five dedicated Class A directories and rejects others. */
test("isDedicatedClassADirectory accepts all five directories and rejects others", () => {
  assert(isDedicatedClassADirectory(buildDedicatedClassADirectory()));
  for (const dir of DEDICATED_CLASS_A_DIRECTORIES) {
    assert(isDedicatedClassADirectory(dir));
  }
  for (const invalid of [null, undefined, 1, "", "src", "docs/other", []]) {
    assert(!isDedicatedClassADirectory(invalid));
  }
}); // isDedicatedClassADirectory accepts all five directories and rejects others

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isConsumerVerifyFindingKind accepts all ten closed finding kinds and rejects others. */
test("isConsumerVerifyFindingKind accepts all ten finding kinds and rejects others", () => {
  assert(isConsumerVerifyFindingKind(buildConsumerVerifyFindingKind()));
  for (const kind of CONSUMER_VERIFY_FINDING_KINDS) {
    assert(isConsumerVerifyFindingKind(kind));
  }
  for (const invalid of [null, undefined, 1, "", "unknown-kind", [], {}]) {
    assert(!isConsumerVerifyFindingKind(invalid));
  }
}); // isConsumerVerifyFindingKind accepts all ten finding kinds and rejects others

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isConsumerVerifyOutcomeStatus accepts conformant, schema-refusal, and drift and rejects others. */
test("isConsumerVerifyOutcomeStatus accepts closed statuses and rejects others", () => {
  assert(isConsumerVerifyOutcomeStatus(buildConsumerVerifyOutcomeStatus()));
  for (const status of CONSUMER_VERIFY_OUTCOME_STATUSES) {
    assert(isConsumerVerifyOutcomeStatus(status));
  }
  for (const invalid of [null, undefined, 1, "", "pass", "fail", [], {}]) {
    assert(!isConsumerVerifyOutcomeStatus(invalid));
  }
}); // isConsumerVerifyOutcomeStatus accepts closed statuses and rejects others

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isConsumerVerifyExitCode accepts 0, 3, and 4 and rejects others. */
test("isConsumerVerifyExitCode accepts 0, 3, and 4 and rejects others", () => {
  assert(isConsumerVerifyExitCode(buildConsumerVerifyExitCode()));
  for (const code of CONSUMER_VERIFY_EXIT_CODES) {
    assert(isConsumerVerifyExitCode(code));
  }
  for (const invalid of [null, undefined, 1, 2, 5, "0", [], {}]) {
    assert(!isConsumerVerifyExitCode(invalid));
  }
}); // isConsumerVerifyExitCode accepts 0, 3, and 4 and rejects others

/** Covers: REQ-M4-CVC-05 | Contract: isConsumerVerifyRefusalDisposition accepts closed read-only dispositions and rejects others. */
test("isConsumerVerifyRefusalDisposition accepts closed dispositions and rejects others", () => {
  assert(
    isConsumerVerifyRefusalDisposition(buildConsumerVerifyRefusalDisposition()),
  );
  for (const disposition of CONSUMER_VERIFY_REFUSAL_DISPOSITIONS) {
    assert(isConsumerVerifyRefusalDisposition(disposition));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "settledPostEffectFailure",
    [],
    {},
  ]) {
    assert(!isConsumerVerifyRefusalDisposition(invalid));
  }
}); // isConsumerVerifyRefusalDisposition accepts closed dispositions and rejects others

/** Covers: REQ-M4-CVC-05 | Contract: isConsumerVerifyRefusalDetail accepts all four closed refusal details and rejects others. */
test("isConsumerVerifyRefusalDetail accepts closed details and rejects others", () => {
  assert(isConsumerVerifyRefusalDetail(buildConsumerVerifyRefusalDetail()));
  for (const detail of CONSUMER_VERIFY_REFUSAL_DETAILS) {
    assert(isConsumerVerifyRefusalDetail(detail));
  }
  for (const invalid of [null, undefined, 1, "", "unknown", [], {}]) {
    assert(!isConsumerVerifyRefusalDetail(invalid));
  }
}); // isConsumerVerifyRefusalDetail accepts closed details and rejects others

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isConsumerVerifyFinding accepts valid findings and rejects malformed ones. */
test("isConsumerVerifyFinding validates findings and optional SHA-256 digests", () => {
  assert(isConsumerVerifyFinding(buildConsumerVerifyFinding()));
  const {
    expectedSha256: _e,
    actualSha256: _a,
    ...withoutDigests
  } = buildConsumerVerifyFinding();
  void _e;
  void _a;
  assert(isConsumerVerifyFinding(withoutDigests));
  for (const x of [null, undefined, 7, "x", true, [], new Date()]) {
    assert(!isConsumerVerifyFinding(x));
  }
  assert(
    !isConsumerVerifyFinding(
      invalidateConsumerVerifyFinding({ kind: "unknown" }),
    ),
  );
  assert(
    !isConsumerVerifyFinding(invalidateConsumerVerifyFinding({ path: "" })),
  );
  assert(
    !isConsumerVerifyFinding(invalidateConsumerVerifyFinding({ message: "" })),
  );
  assert(
    !isConsumerVerifyFinding(
      invalidateConsumerVerifyFinding({ expectedSha256: "not-hex" }),
    ),
  );
  assert(
    !isConsumerVerifyFinding(
      invalidateConsumerVerifyFinding({ actualSha256: "ABCD".repeat(16) }),
    ),
  );
}); // isConsumerVerifyFinding validates findings and optional SHA-256 digests

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: isConsumerVerifyReport validates reports and rejects malformed ones. */
test("isConsumerVerifyReport validates reports and rejects malformed values", () => {
  assert(isConsumerVerifyReport(buildConsumerVerifyReport()));
  assert(
    isConsumerVerifyReport(
      buildConsumerVerifyReport({ findings: [buildConsumerVerifyFinding()] }),
    ),
  );
  for (const x of [null, undefined, 7, "x", true, [], new Map()]) {
    assert(!isConsumerVerifyReport(x));
  }
  assert(
    !isConsumerVerifyReport(invalidateConsumerVerifyReport({ targetRoot: "" })),
  );
  assert(
    !isConsumerVerifyReport(
      invalidateConsumerVerifyReport({ findings: "bad" }),
    ),
  );
  assert(
    !isConsumerVerifyReport(
      invalidateConsumerVerifyReport({
        findings: [invalidateConsumerVerifyFinding({ path: "" })],
      }),
    ),
  );
}); // isConsumerVerifyReport validates reports and rejects malformed values

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: outcome guards enforce exact status, exitCode, and findings count invariants. */
test("outcome guards enforce status, exitCode, and findings count invariants", () => {
  assert(
    isConsumerVerifyConformantOutcome(buildConsumerVerifyConformantOutcome()),
  );
  assert(
    !isConsumerVerifyConformantOutcome(
      invalidateConsumerVerifyConformantOutcome({ exitCode: 3 }),
    ),
  );
  assert(
    !isConsumerVerifyConformantOutcome(
      invalidateConsumerVerifyConformantOutcome({
        report: buildConsumerVerifyReport({
          findings: [buildConsumerVerifyFinding()],
        }),
      }),
    ),
  );

  assert(
    isConsumerVerifySchemaRefusalOutcome(
      buildConsumerVerifySchemaRefusalOutcome(),
    ),
  );
  assert(
    !isConsumerVerifySchemaRefusalOutcome(
      invalidateConsumerVerifySchemaRefusalOutcome({ exitCode: 4 }),
    ),
  );
  assert(
    !isConsumerVerifySchemaRefusalOutcome(
      invalidateConsumerVerifySchemaRefusalOutcome({
        report: buildConsumerVerifyReport({ findings: [] }),
      }),
    ),
  );

  assert(isConsumerVerifyDriftOutcome(buildConsumerVerifyDriftOutcome()));
  assert(
    !isConsumerVerifyDriftOutcome(
      invalidateConsumerVerifyDriftOutcome({ exitCode: 0 }),
    ),
  );
  assert(
    !isConsumerVerifyDriftOutcome(
      invalidateConsumerVerifyDriftOutcome({
        report: buildConsumerVerifyReport({ findings: [] }),
      }),
    ),
  );

  assert(isConsumerVerifyOutcome(buildConsumerVerifyOutcome()));
  assert(isConsumerVerifyOutcome(buildConsumerVerifySchemaRefusalOutcome()));
  assert(isConsumerVerifyOutcome(buildConsumerVerifyDriftOutcome()));
  for (const x of [null, undefined, 1, "ok", [], new Error("bad")]) {
    assert(!isConsumerVerifyOutcome(x));
  }
}); // outcome guards enforce status, exitCode, and findings count invariants

/** Covers: REQ-M4-CVC-05 | Contract: isConsumerVerifyRefusalError validates refusal errors and optional Error source. */
test("isConsumerVerifyRefusalError validates refusal errors and optional source", () => {
  assert(isConsumerVerifyRefusalError(buildConsumerVerifyRefusalError()));
  assert(
    isConsumerVerifyRefusalError(
      buildConsumerVerifyRefusalError({
        disposition: "preEffectFailure",
        detail: "injected-port-pre-effect-failure",
        source: new Error("EIO"),
      }),
    ),
  );
  for (const x of [null, undefined, 7, "x", true, [], new Date()]) {
    assert(!isConsumerVerifyRefusalError(x));
  }
  assert(
    !isConsumerVerifyRefusalError(
      invalidateConsumerVerifyRefusalError({ disposition: "unknown" }),
    ),
  );
  assert(
    !isConsumerVerifyRefusalError(
      invalidateConsumerVerifyRefusalError({ detail: "unknown" }),
    ),
  );
  assert(
    !isConsumerVerifyRefusalError(
      invalidateConsumerVerifyRefusalError({ path: "" }),
    ),
  );
  assert(
    !isConsumerVerifyRefusalError(
      invalidateConsumerVerifyRefusalError({ message: "" }),
    ),
  );
  assert(
    !isConsumerVerifyRefusalError(
      invalidateConsumerVerifyRefusalError({ source: "not-an-error" }),
    ),
  );
}); // isConsumerVerifyRefusalError validates refusal errors and optional source
