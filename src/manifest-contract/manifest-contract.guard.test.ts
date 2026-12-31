import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isBuildReleaseManifestDeps,
  isBuildReleaseManifestParams,
  isBuildReleaseManifestPayload,
  isBuildReleaseManifestReturn,
  isBuildReleaseManifestSuccessReturn,
  isHashRawBytesDeps,
  isHashRawBytesParams,
  isHashRawBytesPayload,
  isHashRawBytesReturn,
  isHashRawBytesSuccessReturn,
  isManifestContractErrorCode,
  isManifestContractErrorReturn,
  isManifestSchemaVersion,
  isNormalizePathDeps,
  isNormalizePathParams,
  isNormalizePathPayload,
  isNormalizePathReturn,
  isNormalizePathSuccessReturn,
  isPackageContract,
  isPackageContractBin,
  isPackageContractEngines,
  isParseReleaseManifestDeps,
  isParseReleaseManifestParams,
  isParseReleaseManifestPayload,
  isParseReleaseManifestReturn,
  isParseReleaseManifestSuccessReturn,
  isPathEntryKind,
  isReleaseManifest,
  isSerializeReleaseManifestDeps,
  isSerializeReleaseManifestParams,
  isSerializeReleaseManifestReturn,
  isSerializeReleaseManifestSuccessReturn,
  isSha256Hex,
} from "./manifest-contract.guard.ts";
import {
  buildBuildReleaseManifestDeps,
  buildBuildReleaseManifestParams,
  buildBuildReleaseManifestPayload,
  buildBuildReleaseManifestSuccessReturn,
  buildHashRawBytesDeps,
  buildHashRawBytesParams,
  buildHashRawBytesPayload,
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildNormalizePathDeps,
  buildNormalizePathParams,
  buildNormalizePathPayload,
  buildNormalizePathSuccessReturn,
  buildPackageContract,
  buildPackageContractBin,
  buildPackageContractEngines,
  buildParseReleaseManifestDeps,
  buildParseReleaseManifestParams,
  buildParseReleaseManifestPayload,
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
  buildSerializeReleaseManifestDeps,
  buildSerializeReleaseManifestParams,
  buildSerializeReleaseManifestSuccessReturn,
  invalidateBuildReleaseManifestDeps,
  invalidateBuildReleaseManifestParams,
  invalidateBuildReleaseManifestPayload,
  invalidateBuildReleaseManifestSuccessReturn,
  invalidateHashRawBytesDeps,
  invalidateHashRawBytesPayload,
  invalidateHashRawBytesSuccessReturn,
  invalidateManifestContractErrorReturn,
  invalidateNormalizePathPayload,
  invalidateNormalizePathSuccessReturn,
  invalidatePackageContract,
  invalidatePackageContractBin,
  invalidatePackageContractEngines,
  invalidateParseReleaseManifestPayload,
  invalidateParseReleaseManifestSuccessReturn,
  invalidateReleaseManifest,
  invalidateSerializeReleaseManifestSuccessReturn,
} from "./manifest-contract.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isSha256Hex accepts only 64-character lowercase hexadecimal strings. */
test("isSha256Hex accepts canonical digests and rejects invalid values", () => {
  assert.equal(isSha256Hex("0123456789abcdef".repeat(4)), true);
  for (const invalid of ["", "A".repeat(64), "0".repeat(63), "0".repeat(65), "g".repeat(64), ...NON_OBJECTS]) {
    assert.equal(isSha256Hex(invalid), false);
  }
}); // isSha256Hex accepts canonical digests and rejects invalid values

/** Contract: isManifestSchemaVersion accepts only 1 and rejects other values. */
test("isManifestSchemaVersion accepts 1 and rejects non-1 values", () => {
  assert.equal(isManifestSchemaVersion(1), true);
  for (const invalid of [0, 2, "1", null, undefined, {}]) {
    assert.equal(isManifestSchemaVersion(invalid), false);
  }
}); // isManifestSchemaVersion accepts 1 and rejects non-1 values

/** Contract: isPathEntryKind accepts only file, directory, missing, and other. */
test("isPathEntryKind accepts valid kinds and rejects invalid values", () => {
  for (const valid of ["file", "directory", "missing", "other"]) {
    assert.equal(isPathEntryKind(valid), true);
  }
  for (const invalid of ["symlink", "", null, undefined, 1, {}]) {
    assert.equal(isPathEntryKind(invalid), false);
  }
}); // isPathEntryKind accepts valid kinds and rejects invalid values

/** Contract: isManifestContractErrorCode accepts all 11 codes and rejects others. */
test("isManifestContractErrorCode accepts valid codes and rejects invalid values", () => {
  for (const valid of [
    "invalidPath",
    "pathEscape",
    "hashFailure",
    "invalidParams",
    "missingAllowlistPath",
    "ioFailure",
    "invalidJson",
    "unsupportedSchemaVersion",
    "malformedManifest",
    "invalidFileEntry",
    "invalidScaffoldDirs",
  ]) {
    assert.equal(isManifestContractErrorCode(valid), true);
  }
  for (const invalid of ["unknownCode", "", null, undefined, 42, {}]) {
    assert.equal(isManifestContractErrorCode(invalid), false);
  }
}); // isManifestContractErrorCode accepts valid codes and rejects invalid values

/** Contract: isPackageContractEngines satisfies the 6-case guard checklist. */
test("isPackageContractEngines satisfies the guard checklist", () => {
  assert.equal(isPackageContractEngines(buildPackageContractEngines()), true);
  assert.equal(isPackageContractEngines(buildPackageContractEngines({ node: ">=22.18.0" })), true);
  for (const x of NON_OBJECTS) assert.equal(isPackageContractEngines(x), false);
  assert.equal(isPackageContractEngines(invalidatePackageContractEngines({ node: ">=18.0.0" })), false);
  const { node: _node, ...missingNode } = buildPackageContractEngines();
  assert.equal(isPackageContractEngines(missingNode), false);
}); // isPackageContractEngines satisfies the guard checklist

/** Contract: isPackageContractBin satisfies the 6-case guard checklist. */
test("isPackageContractBin satisfies the guard checklist", () => {
  assert.equal(isPackageContractBin(buildPackageContractBin()), true);
  assert.equal(isPackageContractBin(buildPackageContractBin({ paynless: "bin/paynless.mjs" })), true);
  for (const x of NON_OBJECTS) assert.equal(isPackageContractBin(x), false);
  assert.equal(isPackageContractBin(invalidatePackageContractBin({ paynless: "bin/other.mjs" })), false);
  const { paynless: _paynless, ...missingPaynless } = buildPackageContractBin();
  assert.equal(isPackageContractBin(missingPaynless), false);
}); // isPackageContractBin satisfies the guard checklist

/** Contract: isPackageContract satisfies the 6-case guard checklist. */
test("isPackageContract satisfies the guard checklist", () => {
  assert.equal(isPackageContract(buildPackageContract()), true);
  assert.equal(
    isPackageContract(buildPackageContract({ engines: buildPackageContractEngines() })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isPackageContract(x), false);
  assert.equal(isPackageContract(invalidatePackageContract({ name: "other" })), false);
  assert.equal(isPackageContract(invalidatePackageContract({ type: "commonjs" })), false);
  assert.equal(
    isPackageContract(invalidatePackageContract({ engines: invalidatePackageContractEngines({ node: "1" }) })),
    false,
  );
  assert.equal(
    isPackageContract(invalidatePackageContract({ bin: invalidatePackageContractBin({ paynless: 1 }) })),
    false,
  );
  assert.equal(isPackageContract(invalidatePackageContract({ lifecycleScripts: ["prepack"] })), false);
  assert.equal(isPackageContract(invalidatePackageContract({ runtimeDependencyCount: 1 })), false);
  assert.equal(isPackageContract(invalidatePackageContract({ buildStepCount: 1 })), false);
  assert.equal(isPackageContract(invalidatePackageContract({ removedObsoletePaths: [] })), false);
  const { name: _name, ...missingName } = buildPackageContract();
  assert.equal(isPackageContract(missingName), false);
  const { type: _type, ...missingType } = buildPackageContract();
  assert.equal(isPackageContract(missingType), false);
  const { engines: _engines, ...missingEngines } = buildPackageContract();
  assert.equal(isPackageContract(missingEngines), false);
  const { bin: _bin, ...missingBin } = buildPackageContract();
  assert.equal(isPackageContract(missingBin), false);
  const { lifecycleScripts: _scripts, ...missingScripts } = buildPackageContract();
  assert.equal(isPackageContract(missingScripts), false);
  const { runtimeDependencyCount: _depsCount, ...missingDepsCount } = buildPackageContract();
  assert.equal(isPackageContract(missingDepsCount), false);
  const { buildStepCount: _buildCount, ...missingBuildCount } = buildPackageContract();
  assert.equal(isPackageContract(missingBuildCount), false);
  const { removedObsoletePaths: _removed, ...missingRemoved } = buildPackageContract();
  assert.equal(isPackageContract(missingRemoved), false);
}); // isPackageContract satisfies the guard checklist

/** Contract: isReleaseManifest satisfies the 6-case guard checklist. */
test("isReleaseManifest satisfies the guard checklist", () => {
  assert.equal(isReleaseManifest(buildReleaseManifest()), true);
  assert.equal(isReleaseManifest(buildReleaseManifest({ packageVersion: "1.2.3" })), true);
  for (const x of NON_OBJECTS) assert.equal(isReleaseManifest(x), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ schemaVersion: 2 })), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ packageVersion: "   " })), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ files: [] })), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ files: { "AGENTS.md": 123 } })), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ emptyDirs: "not-an-array" })), false);
  assert.equal(isReleaseManifest(invalidateReleaseManifest({ emptyDirs: [123] })), false);
  const { schemaVersion: _v, ...missingVersion } = buildReleaseManifest();
  assert.equal(isReleaseManifest(missingVersion), false);
  const { packageVersion: _p, ...missingPackageVersion } = buildReleaseManifest();
  assert.equal(isReleaseManifest(missingPackageVersion), false);
  const { files: _f, ...missingFiles } = buildReleaseManifest();
  assert.equal(isReleaseManifest(missingFiles), false);
  const { emptyDirs: _d, ...missingEmptyDirs } = buildReleaseManifest();
  assert.equal(isReleaseManifest(missingEmptyDirs), false);
}); // isReleaseManifest satisfies the guard checklist

/** Contract: isManifestContractErrorReturn satisfies the 6-case guard checklist including optional path. */
test("isManifestContractErrorReturn satisfies the guard checklist", () => {
  assert.equal(isManifestContractErrorReturn(buildManifestContractErrorReturn()), true);
  assert.equal(
    isManifestContractErrorReturn(buildManifestContractErrorReturn({ path: "AGENTS.md" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isManifestContractErrorReturn(x), false);
  assert.equal(
    isManifestContractErrorReturn(invalidateManifestContractErrorReturn({ ok: true })),
    false,
  );
  assert.equal(
    isManifestContractErrorReturn(invalidateManifestContractErrorReturn({ code: "unknown" })),
    false,
  );
  assert.equal(
    isManifestContractErrorReturn(invalidateManifestContractErrorReturn({ message: "" })),
    false,
  );
  assert.equal(
    isManifestContractErrorReturn(invalidateManifestContractErrorReturn({ path: 123 })),
    false,
  );
  const { ok: _ok, ...missingOk } = buildManifestContractErrorReturn();
  assert.equal(isManifestContractErrorReturn(missingOk), false);
  const { code: _code, ...missingCode } = buildManifestContractErrorReturn();
  assert.equal(isManifestContractErrorReturn(missingCode), false);
  const { message: _msg, ...missingMessage } = buildManifestContractErrorReturn();
  assert.equal(isManifestContractErrorReturn(missingMessage), false);
}); // isManifestContractErrorReturn satisfies the guard checklist

/** Contract: fieldless deps/params guards accept plain objects and reject non-objects. */
test("fieldless deps and params guards accept plain objects and reject non-objects", () => {
  assert.equal(isNormalizePathDeps(buildNormalizePathDeps()), true);
  assert.equal(isNormalizePathParams(buildNormalizePathParams()), true);
  assert.equal(isHashRawBytesParams(buildHashRawBytesParams()), true);
  assert.equal(isParseReleaseManifestDeps(buildParseReleaseManifestDeps()), true);
  assert.equal(isParseReleaseManifestParams(buildParseReleaseManifestParams()), true);
  assert.equal(isSerializeReleaseManifestDeps(buildSerializeReleaseManifestDeps()), true);
  assert.equal(isSerializeReleaseManifestParams(buildSerializeReleaseManifestParams()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isNormalizePathDeps(x), false);
    assert.equal(isNormalizePathParams(x), false);
    assert.equal(isHashRawBytesParams(x), false);
    assert.equal(isParseReleaseManifestDeps(x), false);
    assert.equal(isParseReleaseManifestParams(x), false);
    assert.equal(isSerializeReleaseManifestDeps(x), false);
    assert.equal(isSerializeReleaseManifestParams(x), false);
  }
}); // fieldless deps and params guards accept plain objects and reject non-objects

/** Contract: isNormalizePathPayload satisfies the 6-case guard checklist. */
test("isNormalizePathPayload satisfies the guard checklist", () => {
  assert.equal(isNormalizePathPayload(buildNormalizePathPayload()), true);
  assert.equal(isNormalizePathPayload(buildNormalizePathPayload({ path: ".agent/orchestrate/" })), true);
  for (const x of NON_OBJECTS) assert.equal(isNormalizePathPayload(x), false);
  assert.equal(isNormalizePathPayload(invalidateNormalizePathPayload({ path: "" })), false);
  assert.equal(isNormalizePathPayload(invalidateNormalizePathPayload({ path: "   " })), false);
  assert.equal(isNormalizePathPayload(invalidateNormalizePathPayload({ path: 42 })), false);
  const { path: _p, ...missingPath } = buildNormalizePathPayload();
  assert.equal(isNormalizePathPayload(missingPath), false);
}); // isNormalizePathPayload satisfies the guard checklist

/** Contract: isNormalizePathSuccessReturn and isNormalizePathReturn satisfy the guard checklist. */
test("isNormalizePathSuccessReturn and isNormalizePathReturn satisfy the guard checklist", () => {
  assert.equal(isNormalizePathSuccessReturn(buildNormalizePathSuccessReturn()), true);
  assert.equal(
    isNormalizePathSuccessReturn(buildNormalizePathSuccessReturn({ excluded: true })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isNormalizePathSuccessReturn(x), false);
  assert.equal(
    isNormalizePathSuccessReturn(invalidateNormalizePathSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isNormalizePathSuccessReturn(invalidateNormalizePathSuccessReturn({ normalizedPath: "" })),
    false,
  );
  assert.equal(
    isNormalizePathSuccessReturn(invalidateNormalizePathSuccessReturn({ excluded: "no" })),
    false,
  );
  const { ok: _okNorm, ...missingOkNorm } = buildNormalizePathSuccessReturn();
  assert.equal(isNormalizePathSuccessReturn(missingOkNorm), false);
  const { normalizedPath: _n, ...missingNorm } = buildNormalizePathSuccessReturn();
  assert.equal(isNormalizePathSuccessReturn(missingNorm), false);
  const { excluded: _ex, ...missingExcluded } = buildNormalizePathSuccessReturn();
  assert.equal(isNormalizePathSuccessReturn(missingExcluded), false);
  assert.equal(isNormalizePathReturn(buildNormalizePathSuccessReturn()), true);
  assert.equal(isNormalizePathReturn(buildManifestContractErrorReturn()), true);
  assert.equal(isNormalizePathReturn({ ok: true }), false);
}); // isNormalizePathSuccessReturn and isNormalizePathReturn satisfy the guard checklist

/** Contract: isHashRawBytesDeps, isHashRawBytesPayload, isHashRawBytesSuccessReturn, and isHashRawBytesReturn satisfy the guard checklist. */
test("HashRawBytes guards satisfy the guard checklist", () => {
  assert.equal(isHashRawBytesDeps(buildHashRawBytesDeps()), true);
  assert.equal(isHashRawBytesDeps(buildHashRawBytesDeps({ sha256: () => "0".repeat(64) })), true);
  for (const x of NON_OBJECTS) assert.equal(isHashRawBytesDeps(x), false);
  assert.equal(isHashRawBytesDeps(invalidateHashRawBytesDeps({ sha256: "not-fn" })), false);
  const { sha256: _s, ...missingSha } = buildHashRawBytesDeps();
  assert.equal(isHashRawBytesDeps(missingSha), false);

  assert.equal(isHashRawBytesPayload(buildHashRawBytesPayload()), true);
  assert.equal(isHashRawBytesPayload(buildHashRawBytesPayload({ bytes: new Uint8Array([1]) })), true);
  for (const x of NON_OBJECTS) assert.equal(isHashRawBytesPayload(x), false);
  assert.equal(isHashRawBytesPayload(invalidateHashRawBytesPayload({ bytes: "abc" })), false);
  const { bytes: _b, ...missingBytes } = buildHashRawBytesPayload();
  assert.equal(isHashRawBytesPayload(missingBytes), false);

  assert.equal(isHashRawBytesSuccessReturn(buildHashRawBytesSuccessReturn()), true);
  assert.equal(
    isHashRawBytesSuccessReturn(buildHashRawBytesSuccessReturn({ sha256: "a".repeat(64) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isHashRawBytesSuccessReturn(x), false);
  assert.equal(
    isHashRawBytesSuccessReturn(invalidateHashRawBytesSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isHashRawBytesSuccessReturn(invalidateHashRawBytesSuccessReturn({ sha256: "not-hex" })),
    false,
  );
  const { ok: _okHash, ...missingOkHash } = buildHashRawBytesSuccessReturn();
  assert.equal(isHashRawBytesSuccessReturn(missingOkHash), false);
  const { sha256: _d, ...missingDigest } = buildHashRawBytesSuccessReturn();
  assert.equal(isHashRawBytesSuccessReturn(missingDigest), false);

  assert.equal(isHashRawBytesReturn(buildHashRawBytesSuccessReturn()), true);
  assert.equal(isHashRawBytesReturn(buildManifestContractErrorReturn()), true);
  assert.equal(isHashRawBytesReturn({}), false);
}); // HashRawBytes guards satisfy the guard checklist

/** Contract: BuildReleaseManifest guards satisfy the guard checklist. */
test("BuildReleaseManifest guards satisfy the guard checklist", () => {
  assert.equal(isBuildReleaseManifestDeps(buildBuildReleaseManifestDeps()), true);
  assert.equal(
    isBuildReleaseManifestDeps(buildBuildReleaseManifestDeps({ statPath: async () => "directory" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isBuildReleaseManifestDeps(x), false);
  assert.equal(
    isBuildReleaseManifestDeps(invalidateBuildReleaseManifestDeps({ statPath: null })),
    false,
  );
  assert.equal(
    isBuildReleaseManifestDeps(invalidateBuildReleaseManifestDeps({ readDir: 1 })),
    false,
  );
  assert.equal(
    isBuildReleaseManifestDeps(invalidateBuildReleaseManifestDeps({ readFileBytes: "x" })),
    false,
  );
  assert.equal(
    isBuildReleaseManifestDeps(invalidateBuildReleaseManifestDeps({ sha256: false })),
    false,
  );
  const { statPath: _sp, ...missingStat } = buildBuildReleaseManifestDeps();
  assert.equal(isBuildReleaseManifestDeps(missingStat), false);
  const { readDir: _rd, ...missingReadDir } = buildBuildReleaseManifestDeps();
  assert.equal(isBuildReleaseManifestDeps(missingReadDir), false);
  const { readFileBytes: _rf, ...missingReadFile } = buildBuildReleaseManifestDeps();
  assert.equal(isBuildReleaseManifestDeps(missingReadFile), false);
  const { sha256: _bs, ...missingBuildSha } = buildBuildReleaseManifestDeps();
  assert.equal(isBuildReleaseManifestDeps(missingBuildSha), false);

  assert.equal(isBuildReleaseManifestParams(buildBuildReleaseManifestParams()), true);
  assert.equal(
    isBuildReleaseManifestParams(buildBuildReleaseManifestParams({ packageVersion: "2.0.0" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isBuildReleaseManifestParams(x), false);
  assert.equal(
    isBuildReleaseManifestParams(invalidateBuildReleaseManifestParams({ packageVersion: "  " })),
    false,
  );
  const { packageVersion: _pv, ...missingPv } = buildBuildReleaseManifestParams();
  assert.equal(isBuildReleaseManifestParams(missingPv), false);

  assert.equal(isBuildReleaseManifestPayload(buildBuildReleaseManifestPayload()), true);
  assert.equal(
    isBuildReleaseManifestPayload(buildBuildReleaseManifestPayload({ repoRoot: "/other" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isBuildReleaseManifestPayload(x), false);
  assert.equal(
    isBuildReleaseManifestPayload(invalidateBuildReleaseManifestPayload({ repoRoot: "" })),
    false,
  );
  const { repoRoot: _rr, ...missingRr } = buildBuildReleaseManifestPayload();
  assert.equal(isBuildReleaseManifestPayload(missingRr), false);

  assert.equal(isBuildReleaseManifestSuccessReturn(buildBuildReleaseManifestSuccessReturn()), true);
  assert.equal(
    isBuildReleaseManifestSuccessReturn(
      buildBuildReleaseManifestSuccessReturn({
        manifest: buildReleaseManifest({ packageVersion: "2.0.0" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isBuildReleaseManifestSuccessReturn(x), false);
  assert.equal(
    isBuildReleaseManifestSuccessReturn(invalidateBuildReleaseManifestSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isBuildReleaseManifestSuccessReturn(
      invalidateBuildReleaseManifestSuccessReturn({ manifest: invalidateReleaseManifest({ schemaVersion: 9 }) }),
    ),
    false,
  );
  const { ok: _okBuild, ...missingOkBuild } = buildBuildReleaseManifestSuccessReturn();
  assert.equal(isBuildReleaseManifestSuccessReturn(missingOkBuild), false);
  const { manifest: _m, ...missingManifest } = buildBuildReleaseManifestSuccessReturn();
  assert.equal(isBuildReleaseManifestSuccessReturn(missingManifest), false);

  assert.equal(isBuildReleaseManifestReturn(buildBuildReleaseManifestSuccessReturn()), true);
  assert.equal(isBuildReleaseManifestReturn(buildManifestContractErrorReturn()), true);
  assert.equal(isBuildReleaseManifestReturn(null), false);
}); // BuildReleaseManifest guards satisfy the guard checklist

/** Contract: ParseReleaseManifest guards satisfy the guard checklist. */
test("ParseReleaseManifest guards satisfy the guard checklist", () => {
  assert.equal(isParseReleaseManifestPayload(buildParseReleaseManifestPayload()), true);
  assert.equal(
    isParseReleaseManifestPayload(buildParseReleaseManifestPayload({ json: "{}" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isParseReleaseManifestPayload(x), false);
  assert.equal(
    isParseReleaseManifestPayload(invalidateParseReleaseManifestPayload({ json: 123 })),
    false,
  );
  const { json: _j, ...missingJson } = buildParseReleaseManifestPayload();
  assert.equal(isParseReleaseManifestPayload(missingJson), false);

  assert.equal(isParseReleaseManifestSuccessReturn(buildParseReleaseManifestSuccessReturn()), true);
  assert.equal(
    isParseReleaseManifestSuccessReturn(
      buildParseReleaseManifestSuccessReturn({
        manifest: buildReleaseManifest({ packageVersion: "2.0.0" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isParseReleaseManifestSuccessReturn(x), false);
  assert.equal(
    isParseReleaseManifestSuccessReturn(invalidateParseReleaseManifestSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isParseReleaseManifestSuccessReturn(
      invalidateParseReleaseManifestSuccessReturn({ manifest: null }),
    ),
    false,
  );
  const { ok: _okParse, ...missingOkParse } = buildParseReleaseManifestSuccessReturn();
  assert.equal(isParseReleaseManifestSuccessReturn(missingOkParse), false);
  const { manifest: _pm, ...missingPm } = buildParseReleaseManifestSuccessReturn();
  assert.equal(isParseReleaseManifestSuccessReturn(missingPm), false);

  assert.equal(isParseReleaseManifestReturn(buildParseReleaseManifestSuccessReturn()), true);
  assert.equal(isParseReleaseManifestReturn(buildManifestContractErrorReturn()), true);
  assert.equal(isParseReleaseManifestReturn("bad"), false);
}); // ParseReleaseManifest guards satisfy the guard checklist

/** Contract: SerializeReleaseManifest guards satisfy the guard checklist. */
test("SerializeReleaseManifest guards satisfy the guard checklist", () => {
  assert.equal(
    isSerializeReleaseManifestSuccessReturn(buildSerializeReleaseManifestSuccessReturn()),
    true,
  );
  assert.equal(
    isSerializeReleaseManifestSuccessReturn(
      buildSerializeReleaseManifestSuccessReturn({ json: "{}\n" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isSerializeReleaseManifestSuccessReturn(x), false);
  assert.equal(
    isSerializeReleaseManifestSuccessReturn(
      invalidateSerializeReleaseManifestSuccessReturn({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isSerializeReleaseManifestSuccessReturn(
      invalidateSerializeReleaseManifestSuccessReturn({ json: 42 }),
    ),
    false,
  );
  const { ok: _okSer, ...missingOkSer } = buildSerializeReleaseManifestSuccessReturn();
  assert.equal(isSerializeReleaseManifestSuccessReturn(missingOkSer), false);
  const { json: _sj, ...missingSj } = buildSerializeReleaseManifestSuccessReturn();
  assert.equal(isSerializeReleaseManifestSuccessReturn(missingSj), false);

  assert.equal(isSerializeReleaseManifestReturn(buildSerializeReleaseManifestSuccessReturn()), true);
  assert.equal(isSerializeReleaseManifestReturn(buildManifestContractErrorReturn()), true);
  assert.equal(isSerializeReleaseManifestReturn(undefined), false);
}); // SerializeReleaseManifest guards satisfy the guard checklist
