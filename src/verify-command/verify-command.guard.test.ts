import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isVerifyCommandDeps,
  isVerifyCommandErrorCode,
  isVerifyCommandErrorReturn,
  isVerifyCommandManifestContractErrorReturn,
  isVerifyCommandOwnErrorCode,
  isVerifyCommandOwnErrorReturn,
  isVerifyCommandParams,
  isVerifyCommandPayload,
  isVerifyCommandRepoStateErrorReturn,
  isVerifyCommandReturn,
  isVerifyCommandSuccessReturn,
} from "./verify-command.guard.ts";
import {
  buildVerifyCommandDeps,
  buildVerifyCommandManifestContractErrorReturn,
  buildVerifyCommandOwnErrorReturn,
  buildVerifyCommandParams,
  buildVerifyCommandPayload,
  buildVerifyCommandRepoStateErrorReturn,
  buildVerifyCommandSuccessReturn,
  invalidateVerifyCommandDeps,
  invalidateVerifyCommandManifestContractErrorReturn,
  invalidateVerifyCommandOwnErrorReturn,
  invalidateVerifyCommandPayload,
  invalidateVerifyCommandRepoStateErrorReturn,
  invalidateVerifyCommandSuccessReturn,
} from "./verify-command.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Covers: TR-MOD-1. Contract: closed-set error code guards accept only declared members. */
test("closed-set error code guards accept valid members and reject invalid values", () => {
  for (const ownCode of ["invalidInput", "ioFailure"]) {
    assert.equal(isVerifyCommandOwnErrorCode(ownCode), true, ownCode);
    assert.equal(isVerifyCommandErrorCode(ownCode), true, ownCode);
  }
  for (const calleeCode of ["repoState", "manifestContract"]) {
    assert.equal(isVerifyCommandOwnErrorCode(calleeCode), false, calleeCode);
    assert.equal(isVerifyCommandErrorCode(calleeCode), true, calleeCode);
  }
  for (const invalid of ["unknown", "", " ", ...NON_OBJECTS]) {
    assert.equal(isVerifyCommandOwnErrorCode(invalid), false);
    assert.equal(isVerifyCommandErrorCode(invalid), false);
  }
}); // closed-set error code guards accept valid members and reject invalid values

/** Covers: TR-MOD-1. Contract: isVerifyCommandOwnErrorReturn satisfies the 6-case guard checklist. */
test("isVerifyCommandOwnErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(isVerifyCommandOwnErrorReturn(buildVerifyCommandOwnErrorReturn()), true);
  assert.equal(
    isVerifyCommandOwnErrorReturn(
      buildVerifyCommandOwnErrorReturn({
        code: "ioFailure",
        message: "Failed to read file.",
        path: "/repo/AGENTS.md",
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandOwnErrorReturn(x), false);
  assert.equal(
    isVerifyCommandOwnErrorReturn(invalidateVerifyCommandOwnErrorReturn({ ok: true })),
    false,
  );
  assert.equal(
    isVerifyCommandOwnErrorReturn(invalidateVerifyCommandOwnErrorReturn({ code: "repoState" })),
    false,
  );
  assert.equal(
    isVerifyCommandOwnErrorReturn(invalidateVerifyCommandOwnErrorReturn({ code: "unknown" })),
    false,
  );
  assert.equal(
    isVerifyCommandOwnErrorReturn(invalidateVerifyCommandOwnErrorReturn({ message: "   " })),
    false,
  );
  assert.equal(
    isVerifyCommandOwnErrorReturn(invalidateVerifyCommandOwnErrorReturn({ path: 123 })),
    false,
  );
  const { ok: _ok, ...noOk } = buildVerifyCommandOwnErrorReturn();
  assert.equal(isVerifyCommandOwnErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildVerifyCommandOwnErrorReturn();
  assert.equal(isVerifyCommandOwnErrorReturn(noCode), false);
  const { message: _message, ...noMessage } = buildVerifyCommandOwnErrorReturn();
  assert.equal(isVerifyCommandOwnErrorReturn(noMessage), false);
}); // isVerifyCommandOwnErrorReturn satisfies the 6-case guard checklist

/** Covers: TR-MOD-1. Contract: isVerifyCommandRepoStateErrorReturn satisfies the 6-case guard checklist. */
test("isVerifyCommandRepoStateErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(buildVerifyCommandRepoStateErrorReturn()),
    true,
  );
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(
      buildVerifyCommandRepoStateErrorReturn({ message: "Lock file could not be read." }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandRepoStateErrorReturn(x), false);
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(
      invalidateVerifyCommandRepoStateErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(
      invalidateVerifyCommandRepoStateErrorReturn({ code: "ioFailure" }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(
      invalidateVerifyCommandRepoStateErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandRepoStateErrorReturn(
      invalidateVerifyCommandRepoStateErrorReturn({ cause: { ok: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildVerifyCommandRepoStateErrorReturn();
  assert.equal(isVerifyCommandRepoStateErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildVerifyCommandRepoStateErrorReturn();
  assert.equal(isVerifyCommandRepoStateErrorReturn(noCode), false);
  const { message: _message, ...noMessage } = buildVerifyCommandRepoStateErrorReturn();
  assert.equal(isVerifyCommandRepoStateErrorReturn(noMessage), false);
  const { cause: _cause, ...noCause } = buildVerifyCommandRepoStateErrorReturn();
  assert.equal(isVerifyCommandRepoStateErrorReturn(noCause), false);
}); // isVerifyCommandRepoStateErrorReturn satisfies the 6-case guard checklist

/** Covers: TR-MOD-1. Contract: isVerifyCommandManifestContractErrorReturn satisfies the 6-case guard checklist. */
test("isVerifyCommandManifestContractErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      buildVerifyCommandManifestContractErrorReturn(),
    ),
    true,
  );
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      buildVerifyCommandManifestContractErrorReturn({ message: "Invalid manifest." }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isVerifyCommandManifestContractErrorReturn(x), false);
  }
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      invalidateVerifyCommandManifestContractErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      invalidateVerifyCommandManifestContractErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      invalidateVerifyCommandManifestContractErrorReturn({ message: "  " }),
    ),
    false,
  );
  assert.equal(
    isVerifyCommandManifestContractErrorReturn(
      invalidateVerifyCommandManifestContractErrorReturn({ cause: { ok: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildVerifyCommandManifestContractErrorReturn();
  assert.equal(isVerifyCommandManifestContractErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildVerifyCommandManifestContractErrorReturn();
  assert.equal(isVerifyCommandManifestContractErrorReturn(noCode), false);
  const { message: _message, ...noMessage } = buildVerifyCommandManifestContractErrorReturn();
  assert.equal(isVerifyCommandManifestContractErrorReturn(noMessage), false);
  const { cause: _cause, ...noCause } = buildVerifyCommandManifestContractErrorReturn();
  assert.equal(isVerifyCommandManifestContractErrorReturn(noCause), false);
}); // isVerifyCommandManifestContractErrorReturn satisfies the 6-case guard checklist

/** Covers: TR-MOD-1. Contract: isVerifyCommandErrorReturn delegates across all error variants and rejects non-variants. */
test("isVerifyCommandErrorReturn accepts all error variants and rejects invalid values", () => {
  assert.equal(isVerifyCommandErrorReturn(buildVerifyCommandOwnErrorReturn()), true);
  assert.equal(
    isVerifyCommandErrorReturn(buildVerifyCommandOwnErrorReturn({ code: "ioFailure" })),
    true,
  );
  assert.equal(isVerifyCommandErrorReturn(buildVerifyCommandRepoStateErrorReturn()), true);
  assert.equal(
    isVerifyCommandErrorReturn(buildVerifyCommandManifestContractErrorReturn()),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandErrorReturn(x), false);
  assert.equal(isVerifyCommandErrorReturn(buildVerifyCommandSuccessReturn()), false);
  assert.equal(
    isVerifyCommandErrorReturn(invalidateVerifyCommandOwnErrorReturn({ code: "unknown" })),
    false,
  );
  assert.equal(
    isVerifyCommandErrorReturn(invalidateVerifyCommandOwnErrorReturn({ message: "" })),
    false,
  );
  assert.equal(
    isVerifyCommandErrorReturn(invalidateVerifyCommandRepoStateErrorReturn({ cause: null })),
    false,
  );
  assert.equal(
    isVerifyCommandErrorReturn(
      invalidateVerifyCommandManifestContractErrorReturn({ cause: null }),
    ),
    false,
  );
}); // isVerifyCommandErrorReturn accepts all error variants and rejects invalid values

/** Covers: TR-CMD-3, TR-MOD-1. Contract: isVerifyCommandDeps satisfies the 6-case guard checklist. */
test("isVerifyCommandDeps satisfies the 6-case guard checklist", () => {
  assert.equal(isVerifyCommandDeps(buildVerifyCommandDeps()), true);
  assert.equal(
    isVerifyCommandDeps(
      buildVerifyCommandDeps({ readTextFile: async () => "{}" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandDeps(x), false);
  assert.equal(isVerifyCommandDeps(invalidateVerifyCommandDeps({ readPaynlessLock: 1 })), false);
  assert.equal(
    isVerifyCommandDeps(invalidateVerifyCommandDeps({ normalizeRepoRelativePath: null })),
    false,
  );
  assert.equal(isVerifyCommandDeps(invalidateVerifyCommandDeps({ readTextFile: "fn" })), false);
  assert.equal(
    isVerifyCommandDeps(invalidateVerifyCommandDeps({ parseReleaseManifest: false })),
    false,
  );
  assert.equal(isVerifyCommandDeps(invalidateVerifyCommandDeps({ readFileBytes: {} })), false);
  assert.equal(isVerifyCommandDeps(invalidateVerifyCommandDeps({ hashRawBytes: [] })), false);
  assert.equal(isVerifyCommandDeps(invalidateVerifyCommandDeps({ sha256: undefined })), false);
  const { readPaynlessLock: _rpl, ...noRpl } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noRpl), false);
  const { normalizeRepoRelativePath: _norm, ...noNorm } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noNorm), false);
  const { readTextFile: _rtf, ...noRtf } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noRtf), false);
  const { parseReleaseManifest: _prm, ...noPrm } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noPrm), false);
  const { readFileBytes: _rfb, ...noRfb } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noRfb), false);
  const { hashRawBytes: _hrb, ...noHrb } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noHrb), false);
  const { sha256: _sha, ...noSha } = buildVerifyCommandDeps();
  assert.equal(isVerifyCommandDeps(noSha), false);
}); // isVerifyCommandDeps satisfies the 6-case guard checklist

/** Covers: TR-CMD-3, TR-MOD-1. Contract: isVerifyCommandParams satisfies the 6-case guard checklist. */
test("isVerifyCommandParams satisfies the 6-case guard checklist", () => {
  assert.equal(isVerifyCommandParams(buildVerifyCommandParams()), true);
  assert.equal(isVerifyCommandParams(buildVerifyCommandParams({})), true);
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandParams(x), false);
}); // isVerifyCommandParams satisfies the 6-case guard checklist

/** Covers: TR-CMD-3, TR-MOD-1. Contract: isVerifyCommandPayload satisfies the 6-case guard checklist. */
test("isVerifyCommandPayload satisfies the 6-case guard checklist", () => {
  assert.equal(isVerifyCommandPayload(buildVerifyCommandPayload()), true);
  assert.equal(
    isVerifyCommandPayload(
      buildVerifyCommandPayload({ repoRoot: "/other-repo", packageRoot: "/other-pkg" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandPayload(x), false);
  assert.equal(isVerifyCommandPayload(invalidateVerifyCommandPayload({ repoRoot: "   " })), false);
  assert.equal(isVerifyCommandPayload(invalidateVerifyCommandPayload({ repoRoot: 42 })), false);
  assert.equal(
    isVerifyCommandPayload(invalidateVerifyCommandPayload({ packageRoot: "" })),
    false,
  );
  assert.equal(
    isVerifyCommandPayload(invalidateVerifyCommandPayload({ packageRoot: null })),
    false,
  );
  const { repoRoot: _rr, ...noRr } = buildVerifyCommandPayload();
  assert.equal(isVerifyCommandPayload(noRr), false);
  const { packageRoot: _pr, ...noPr } = buildVerifyCommandPayload();
  assert.equal(isVerifyCommandPayload(noPr), false);
}); // isVerifyCommandPayload satisfies the 6-case guard checklist

/** Covers: TR-CMD-3, TR-MOD-1, TR-VER-1. Contract: isVerifyCommandSuccessReturn satisfies the 6-case guard checklist. */
test("isVerifyCommandSuccessReturn satisfies the 6-case guard checklist", () => {
  assert.equal(isVerifyCommandSuccessReturn(buildVerifyCommandSuccessReturn()), true);
  assert.equal(
    isVerifyCommandSuccessReturn(
      buildVerifyCommandSuccessReturn({
        local: true,
        packageVersion: "0.2.0",
        manifestVersion: "0.3.0",
        clean: [],
        modified: ["AGENTS.md"],
        missing: ["CLAUDE.md"],
        conflicted: [".vscode/settings.json"],
        hasDrift: true,
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandSuccessReturn(x), false);
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ local: "true" })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ packageVersion: "" })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ manifestVersion: "  " })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ clean: "AGENTS.md" })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ clean: [1] })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ modified: {} })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ modified: [false] })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ missing: null })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ missing: [2] })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ conflicted: 0 })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ conflicted: [null] })),
    false,
  );
  assert.equal(
    isVerifyCommandSuccessReturn(invalidateVerifyCommandSuccessReturn({ hasDrift: 1 })),
    false,
  );
  const { ok: _ok, ...noOk } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noOk), false);
  const { local: _local, ...noLocal } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noLocal), false);
  const { packageVersion: _pv, ...noPv } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noPv), false);
  const { manifestVersion: _mv, ...noMv } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noMv), false);
  const { clean: _clean, ...noClean } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noClean), false);
  const { modified: _mod, ...noMod } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noMod), false);
  const { missing: _miss, ...noMiss } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noMiss), false);
  const { conflicted: _conf, ...noConf } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noConf), false);
  const { hasDrift: _drift, ...noDrift } = buildVerifyCommandSuccessReturn();
  assert.equal(isVerifyCommandSuccessReturn(noDrift), false);
}); // isVerifyCommandSuccessReturn satisfies the 6-case guard checklist

/** Covers: TR-CMD-3, TR-MOD-1, TR-VER-1. Contract: isVerifyCommandReturn delegates to success and error arm guards and rejects non-members. */
test("isVerifyCommandReturn accepts both arms and rejects invalid values", () => {
  assert.equal(isVerifyCommandReturn(buildVerifyCommandSuccessReturn()), true);
  assert.equal(isVerifyCommandReturn(buildVerifyCommandOwnErrorReturn()), true);
  assert.equal(isVerifyCommandReturn(buildVerifyCommandRepoStateErrorReturn()), true);
  assert.equal(isVerifyCommandReturn(buildVerifyCommandManifestContractErrorReturn()), true);
  for (const x of NON_OBJECTS) assert.equal(isVerifyCommandReturn(x), false);
  assert.equal(isVerifyCommandReturn({ ok: "true" }), false);
  assert.equal(
    isVerifyCommandReturn(invalidateVerifyCommandSuccessReturn({ hasDrift: "no" })),
    false,
  );
  assert.equal(
    isVerifyCommandReturn(invalidateVerifyCommandOwnErrorReturn({ code: "unknown" })),
    false,
  );
}); // isVerifyCommandReturn accepts both arms and rejects invalid values
