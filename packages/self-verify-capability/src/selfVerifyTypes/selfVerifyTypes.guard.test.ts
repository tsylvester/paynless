import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSelfVerifyFailOutcome,
  isSelfVerifyFinding,
  isSelfVerifyFindingKind,
  isSelfVerifyOutcome,
  isSelfVerifyOutcomeStatus,
  isSelfVerifyPassOutcome,
  isSelfVerifyRefusalDetail,
  isSelfVerifyRefusalDisposition,
  isSelfVerifyRefusalError,
  isSelfVerifyReport,
} from "./selfVerifyTypes.guard.ts";
import {
  SELF_VERIFY_FINDING_KINDS,
  SELF_VERIFY_OUTCOME_STATUSES,
  SELF_VERIFY_REFUSAL_DETAILS,
  SELF_VERIFY_REFUSAL_DISPOSITIONS,
} from "./selfVerifyTypes.interface.ts";
import {
  buildSelfVerifyFailOutcome,
  buildSelfVerifyFinding,
  buildSelfVerifyFindingKind,
  buildSelfVerifyOutcome,
  buildSelfVerifyOutcomeStatus,
  buildSelfVerifyPassOutcome,
  buildSelfVerifyRefusalDetail,
  buildSelfVerifyRefusalDisposition,
  buildSelfVerifyRefusalError,
  buildSelfVerifyReport,
  invalidateSelfVerifyFailOutcome,
  invalidateSelfVerifyFinding,
  invalidateSelfVerifyPassOutcome,
  invalidateSelfVerifyRefusalError,
  invalidateSelfVerifyReport,
} from "./selfVerifyTypes.mock.ts";

/** Covers: REQ-M2-SVC-01 | Contract: isSelfVerifyFindingKind accepts all seven closed finding kinds and rejects unknown values. */
test("isSelfVerifyFindingKind accepts all seven kinds and rejects others", () => {
  assert(isSelfVerifyFindingKind(buildSelfVerifyFindingKind()));
  for (const kind of SELF_VERIFY_FINDING_KINDS) {
    assert(isSelfVerifyFindingKind(kind));
  }
  for (const invalid of [null, undefined, 1, "", "unknown-kind", [], {}]) {
    assert(!isSelfVerifyFindingKind(invalid));
  }
}); // isSelfVerifyFindingKind accepts all seven kinds and rejects others

/** Covers: REQ-M2-SVC-01 | Contract: isSelfVerifyOutcomeStatus accepts pass and fail and rejects unknown values. */
test("isSelfVerifyOutcomeStatus accepts pass and fail and rejects others", () => {
  assert(isSelfVerifyOutcomeStatus(buildSelfVerifyOutcomeStatus()));
  for (const status of SELF_VERIFY_OUTCOME_STATUSES) {
    assert(isSelfVerifyOutcomeStatus(status));
  }
  for (const invalid of [null, undefined, 1, "", "error", "ok", [], {}]) {
    assert(!isSelfVerifyOutcomeStatus(invalid));
  }
}); // isSelfVerifyOutcomeStatus accepts pass and fail and rejects others

/** Covers: REQ-M2-SVC-01 | Contract: isSelfVerifyRefusalDisposition accepts valueRefusal and preEffectFailure and rejects others. */
test("isSelfVerifyRefusalDisposition accepts closed dispositions and rejects others", () => {
  assert(isSelfVerifyRefusalDisposition(buildSelfVerifyRefusalDisposition()));
  for (const disposition of SELF_VERIFY_REFUSAL_DISPOSITIONS) {
    assert(isSelfVerifyRefusalDisposition(disposition));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "settledPostEffectFailure",
    "inFlightUnknownOutcome",
    [],
    {},
  ]) {
    assert(!isSelfVerifyRefusalDisposition(invalid));
  }
}); // isSelfVerifyRefusalDisposition accepts closed dispositions and rejects others

/** Covers: REQ-M2-SVC-01 | Contract: isSelfVerifyRefusalDetail accepts all three closed refusal details and rejects others. */
test("isSelfVerifyRefusalDetail accepts all three details and rejects others", () => {
  assert(isSelfVerifyRefusalDetail(buildSelfVerifyRefusalDetail()));
  for (const detail of SELF_VERIFY_REFUSAL_DETAILS) {
    assert(isSelfVerifyRefusalDetail(detail));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "exit-3",
    "unknown-detail",
    [],
    {},
  ]) {
    assert(!isSelfVerifyRefusalDetail(invalid));
  }
}); // isSelfVerifyRefusalDetail accepts all three details and rejects others

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyFinding is accepted. */
test("isSelfVerifyFinding accepts the valid default", () => {
  assert(isSelfVerifyFinding(buildSelfVerifyFinding()));
}); // isSelfVerifyFinding accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — valid overrides for SelfVerifyFinding are accepted. */
test("isSelfVerifyFinding accepts valid overrides", () => {
  assert(
    isSelfVerifyFinding(
      buildSelfVerifyFinding({
        kind: "broken-or-escaping-docs-link",
        path: "docs/agents/index.md",
        message: "Broken relative markdown link.",
        linkTarget: "./missing.md",
      }),
    ),
  );
}); // isSelfVerifyFinding accepts valid overrides

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyFinding. */
test("isSelfVerifyFinding rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyFinding(x));
  }
}); // isSelfVerifyFinding rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted fields are rejected for SelfVerifyFinding. */
test("isSelfVerifyFinding rejects corrupted fields", () => {
  assert(
    !isSelfVerifyFinding(invalidateSelfVerifyFinding({ kind: "unknown" })),
  );
  assert(!isSelfVerifyFinding(invalidateSelfVerifyFinding({ path: "" })));
  assert(!isSelfVerifyFinding(invalidateSelfVerifyFinding({ message: "" })));
  assert(!isSelfVerifyFinding(invalidateSelfVerifyFinding({ linkTarget: "" })));
  assert(!isSelfVerifyFinding(invalidateSelfVerifyFinding({ linkTarget: 42 })));
}); // isSelfVerifyFinding rejects corrupted fields

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyFinding. */
test("isSelfVerifyFinding rejects omitted required fields", () => {
  const { kind: _k, ...noKind } = buildSelfVerifyFinding();
  const { path: _p, ...noPath } = buildSelfVerifyFinding();
  const { message: _m, ...noMsg } = buildSelfVerifyFinding();
  void _k;
  void _p;
  void _m;
  assert(!isSelfVerifyFinding(noKind));
  assert(!isSelfVerifyFinding(noPath));
  assert(!isSelfVerifyFinding(noMsg));
}); // isSelfVerifyFinding rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — omitted optional linkTarget is accepted and non-plain objects are rejected for SelfVerifyFinding. */
test("isSelfVerifyFinding handles optional linkTarget and rejects non-plain objects", () => {
  const { linkTarget: _l, ...withoutLinkTarget } = buildSelfVerifyFinding({
    linkTarget: "./a.md",
  });
  void _l;
  assert(isSelfVerifyFinding(withoutLinkTarget));
  assert(!isSelfVerifyFinding(new Date()));
}); // isSelfVerifyFinding handles optional linkTarget and rejects non-plain objects

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyReport is accepted. */
test("isSelfVerifyReport accepts the valid default", () => {
  assert(isSelfVerifyReport(buildSelfVerifyReport()));
}); // isSelfVerifyReport accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — valid overrides for SelfVerifyReport are accepted. */
test("isSelfVerifyReport accepts valid overrides", () => {
  assert(
    isSelfVerifyReport(
      buildSelfVerifyReport({
        targetRoot: "/workspace/repo",
        findings: [buildSelfVerifyFinding()],
      }),
    ),
  );
}); // isSelfVerifyReport accepts valid overrides

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyReport. */
test("isSelfVerifyReport rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyReport(x));
  }
}); // isSelfVerifyReport rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted fields are rejected for SelfVerifyReport. */
test("isSelfVerifyReport rejects corrupted fields", () => {
  assert(!isSelfVerifyReport(invalidateSelfVerifyReport({ targetRoot: "" })));
  assert(
    !isSelfVerifyReport(
      invalidateSelfVerifyReport({ findings: "not-an-array" }),
    ),
  );
  assert(
    !isSelfVerifyReport(
      invalidateSelfVerifyReport({
        findings: [invalidateSelfVerifyFinding({ kind: "bad" })],
      }),
    ),
  );
}); // isSelfVerifyReport rejects corrupted fields

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyReport. */
test("isSelfVerifyReport rejects omitted required fields", () => {
  const { targetRoot: _t, ...noRoot } = buildSelfVerifyReport();
  const { findings: _f, ...noFindings } = buildSelfVerifyReport();
  void _t;
  void _f;
  assert(!isSelfVerifyReport(noRoot));
  assert(!isSelfVerifyReport(noFindings));
}); // isSelfVerifyReport rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — non-plain objects and non-string targetRoot are rejected for SelfVerifyReport. */
test("isSelfVerifyReport rejects non-plain objects and non-string targetRoot", () => {
  assert(!isSelfVerifyReport(invalidateSelfVerifyReport({ targetRoot: 123 })));
  assert(!isSelfVerifyReport(new Map()));
}); // isSelfVerifyReport rejects non-plain objects and non-string targetRoot

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyPassOutcome is accepted. */
test("isSelfVerifyPassOutcome accepts the valid default", () => {
  assert(isSelfVerifyPassOutcome(buildSelfVerifyPassOutcome()));
}); // isSelfVerifyPassOutcome accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — valid overrides for SelfVerifyPassOutcome are accepted. */
test("isSelfVerifyPassOutcome accepts valid overrides", () => {
  assert(
    isSelfVerifyPassOutcome(
      buildSelfVerifyPassOutcome({
        report: buildSelfVerifyReport({
          targetRoot: "/other/repo",
          findings: [],
        }),
      }),
    ),
  );
}); // isSelfVerifyPassOutcome accepts valid overrides

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyPassOutcome. */
test("isSelfVerifyPassOutcome rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyPassOutcome(x));
  }
}); // isSelfVerifyPassOutcome rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted fields are rejected for SelfVerifyPassOutcome. */
test("isSelfVerifyPassOutcome rejects corrupted fields", () => {
  assert(
    !isSelfVerifyPassOutcome(
      invalidateSelfVerifyPassOutcome({ status: "fail" }),
    ),
  );
  assert(
    !isSelfVerifyPassOutcome(
      invalidateSelfVerifyPassOutcome({
        report: invalidateSelfVerifyReport({ targetRoot: "" }),
      }),
    ),
  );
}); // isSelfVerifyPassOutcome rejects corrupted fields

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyPassOutcome. */
test("isSelfVerifyPassOutcome rejects omitted required fields", () => {
  const { status: _s, ...noStatus } = buildSelfVerifyPassOutcome();
  const { report: _r, ...noReport } = buildSelfVerifyPassOutcome();
  void _s;
  void _r;
  assert(!isSelfVerifyPassOutcome(noStatus));
  assert(!isSelfVerifyPassOutcome(noReport));
}); // isSelfVerifyPassOutcome rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — non-empty findings and non-plain objects are rejected for SelfVerifyPassOutcome. */
test("isSelfVerifyPassOutcome rejects non-empty findings and non-plain objects", () => {
  assert(
    !isSelfVerifyPassOutcome(
      invalidateSelfVerifyPassOutcome({
        report: buildSelfVerifyReport({ findings: [buildSelfVerifyFinding()] }),
      }),
    ),
  );
  assert(!isSelfVerifyPassOutcome(new Set()));
}); // isSelfVerifyPassOutcome rejects non-empty findings and non-plain objects

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyFailOutcome is accepted. */
test("isSelfVerifyFailOutcome accepts the valid default", () => {
  assert(isSelfVerifyFailOutcome(buildSelfVerifyFailOutcome()));
}); // isSelfVerifyFailOutcome accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — valid overrides for SelfVerifyFailOutcome are accepted. */
test("isSelfVerifyFailOutcome accepts valid overrides", () => {
  assert(
    isSelfVerifyFailOutcome(
      buildSelfVerifyFailOutcome({
        report: buildSelfVerifyReport({
          targetRoot: "/other/repo",
          findings: [
            buildSelfVerifyFinding({ kind: "forbidden-manifest-entry" }),
          ],
        }),
      }),
    ),
  );
}); // isSelfVerifyFailOutcome accepts valid overrides

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyFailOutcome. */
test("isSelfVerifyFailOutcome rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyFailOutcome(x));
  }
}); // isSelfVerifyFailOutcome rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted fields are rejected for SelfVerifyFailOutcome. */
test("isSelfVerifyFailOutcome rejects corrupted fields", () => {
  assert(
    !isSelfVerifyFailOutcome(
      invalidateSelfVerifyFailOutcome({ status: "pass" }),
    ),
  );
  assert(
    !isSelfVerifyFailOutcome(
      invalidateSelfVerifyFailOutcome({
        report: invalidateSelfVerifyReport({ findings: "bad" }),
      }),
    ),
  );
}); // isSelfVerifyFailOutcome rejects corrupted fields

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyFailOutcome. */
test("isSelfVerifyFailOutcome rejects omitted required fields", () => {
  const { status: _s, ...noStatus } = buildSelfVerifyFailOutcome();
  const { report: _r, ...noReport } = buildSelfVerifyFailOutcome();
  void _s;
  void _r;
  assert(!isSelfVerifyFailOutcome(noStatus));
  assert(!isSelfVerifyFailOutcome(noReport));
}); // isSelfVerifyFailOutcome rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — empty findings and non-plain objects are rejected for SelfVerifyFailOutcome. */
test("isSelfVerifyFailOutcome rejects empty findings and non-plain objects", () => {
  assert(
    !isSelfVerifyFailOutcome(
      invalidateSelfVerifyFailOutcome({
        report: buildSelfVerifyReport({ findings: [] }),
      }),
    ),
  );
  assert(!isSelfVerifyFailOutcome(new Date()));
}); // isSelfVerifyFailOutcome rejects empty findings and non-plain objects

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyOutcome is accepted. */
test("isSelfVerifyOutcome accepts the valid default", () => {
  assert(isSelfVerifyOutcome(buildSelfVerifyOutcome()));
}); // isSelfVerifyOutcome accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — both pass and fail variants are accepted for SelfVerifyOutcome. */
test("isSelfVerifyOutcome accepts valid pass and fail variants", () => {
  assert(isSelfVerifyOutcome(buildSelfVerifyPassOutcome()));
  assert(isSelfVerifyOutcome(buildSelfVerifyFailOutcome()));
}); // isSelfVerifyOutcome accepts valid pass and fail variants

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyOutcome. */
test("isSelfVerifyOutcome rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyOutcome(x));
  }
}); // isSelfVerifyOutcome rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted status or mismatched finding counts are rejected for SelfVerifyOutcome. */
test("isSelfVerifyOutcome rejects corrupted variants", () => {
  assert(
    !isSelfVerifyOutcome(
      invalidateSelfVerifyPassOutcome({ status: "unknown" }),
    ),
  );
  assert(
    !isSelfVerifyOutcome(
      invalidateSelfVerifyPassOutcome({
        report: buildSelfVerifyReport({ findings: [buildSelfVerifyFinding()] }),
      }),
    ),
  );
  assert(
    !isSelfVerifyOutcome(
      invalidateSelfVerifyFailOutcome({
        report: buildSelfVerifyReport({ findings: [] }),
      }),
    ),
  );
}); // isSelfVerifyOutcome rejects corrupted variants

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyOutcome. */
test("isSelfVerifyOutcome rejects omitted required fields", () => {
  const { status: _s, ...noStatus } = buildSelfVerifyPassOutcome();
  const { report: _r, ...noReport } = buildSelfVerifyFailOutcome();
  void _s;
  void _r;
  assert(!isSelfVerifyOutcome(noStatus));
  assert(!isSelfVerifyOutcome(noReport));
}); // isSelfVerifyOutcome rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — non-plain objects are rejected for SelfVerifyOutcome. */
test("isSelfVerifyOutcome rejects non-plain objects", () => {
  assert(!isSelfVerifyOutcome(new Map()));
  assert(!isSelfVerifyOutcome(new Error("fail")));
}); // isSelfVerifyOutcome rejects non-plain objects

/** Covers: REQ-M2-SVC-01 | Contract: case 1 — the builder default for SelfVerifyRefusalError is accepted. */
test("isSelfVerifyRefusalError accepts the valid default", () => {
  assert(isSelfVerifyRefusalError(buildSelfVerifyRefusalError()));
}); // isSelfVerifyRefusalError accepts the valid default

/** Covers: REQ-M2-SVC-01 | Contract: case 2 — valid overrides for SelfVerifyRefusalError are accepted. */
test("isSelfVerifyRefusalError accepts valid overrides", () => {
  assert(
    isSelfVerifyRefusalError(
      buildSelfVerifyRefusalError({
        disposition: "preEffectFailure",
        detail: "injected-port-pre-effect-failure",
        path: ".gitignore",
        message: "Injected filesystem port failed before inspection.",
        source: new Error("EACCES"),
      }),
    ),
  );
}); // isSelfVerifyRefusalError accepts valid overrides

/** Covers: REQ-M2-SVC-01 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for SelfVerifyRefusalError. */
test("isSelfVerifyRefusalError rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isSelfVerifyRefusalError(x));
  }
}); // isSelfVerifyRefusalError rejects non-objects

/** Covers: REQ-M2-SVC-01 | Contract: case 4 — corrupted required fields are rejected for SelfVerifyRefusalError. */
test("isSelfVerifyRefusalError rejects corrupted required fields", () => {
  assert(
    !isSelfVerifyRefusalError(
      invalidateSelfVerifyRefusalError({
        disposition: "settledPostEffectFailure",
      }),
    ),
  );
  assert(
    !isSelfVerifyRefusalError(
      invalidateSelfVerifyRefusalError({ detail: "unknown-detail" }),
    ),
  );
  assert(
    !isSelfVerifyRefusalError(invalidateSelfVerifyRefusalError({ path: "" })),
  );
  assert(
    !isSelfVerifyRefusalError(
      invalidateSelfVerifyRefusalError({ message: "" }),
    ),
  );
}); // isSelfVerifyRefusalError rejects corrupted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 5 — omitted required fields are rejected for SelfVerifyRefusalError. */
test("isSelfVerifyRefusalError rejects omitted required fields", () => {
  const { disposition: _d, ...noDisp } = buildSelfVerifyRefusalError();
  const { detail: _t, ...noDetail } = buildSelfVerifyRefusalError();
  const { path: _p, ...noPath } = buildSelfVerifyRefusalError();
  const { message: _m, ...noMsg } = buildSelfVerifyRefusalError();
  void _d;
  void _t;
  void _p;
  void _m;
  assert(!isSelfVerifyRefusalError(noDisp));
  assert(!isSelfVerifyRefusalError(noDetail));
  assert(!isSelfVerifyRefusalError(noPath));
  assert(!isSelfVerifyRefusalError(noMsg));
}); // isSelfVerifyRefusalError rejects omitted required fields

/** Covers: REQ-M2-SVC-01 | Contract: case 6 — optional source may be omitted, is rejected when invalid, and non-plain objects are rejected for SelfVerifyRefusalError. */
test("isSelfVerifyRefusalError handles optional source and rejects non-plain objects", () => {
  const { source: _s, ...withoutSource } = buildSelfVerifyRefusalError({
    source: new Error("EIO"),
  });
  void _s;
  assert(isSelfVerifyRefusalError(withoutSource));
  assert(
    !isSelfVerifyRefusalError(
      invalidateSelfVerifyRefusalError({ source: "not-an-error" }),
    ),
  );
  assert(!isSelfVerifyRefusalError(new Date()));
}); // isSelfVerifyRefusalError handles optional source and rejects non-plain objects
