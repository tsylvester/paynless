import assert from "node:assert/strict";
import { test } from "node:test";

import { mockNormalizeRepoRelativePath } from "../manifest-contract/manifest-contract.mock.ts";
import {
  isParsePaynlessLockDeps,
  isParsePaynlessLockParams,
  isParsePaynlessLockPayload,
  isParsePaynlessLockReturn,
  isParsePaynlessLockSuccessReturn,
  isReadPaynlessLockDeps,
  isReadPaynlessLockParams,
  isReadPaynlessLockPayload,
  isReadPaynlessLockReturn,
  isReadPaynlessLockSuccessReturn,
  isRemovePaynlessLockDeps,
  isRemovePaynlessLockParams,
  isRemovePaynlessLockPayload,
  isRemovePaynlessLockReturn,
  isRemovePaynlessLockSuccessReturn,
  isSerializePaynlessLockDeps,
  isSerializePaynlessLockParams,
  isSerializePaynlessLockPayload,
  isSerializePaynlessLockReturn,
  isSerializePaynlessLockSuccessReturn,
  isWritePaynlessLockDeps,
  isWritePaynlessLockParams,
  isWritePaynlessLockPayload,
  isWritePaynlessLockReturn,
  isWritePaynlessLockSuccessReturn,
} from "./repo-state.guard.ts";
import {
  buildParsePaynlessLockDeps,
  buildParsePaynlessLockParams,
  buildParsePaynlessLockPayload,
  buildParsePaynlessLockSuccessReturn,
  buildReadPaynlessLockDeps,
  buildReadPaynlessLockParams,
  buildReadPaynlessLockPayload,
  buildReadPaynlessLockSuccessReturn,
  buildRemovePaynlessLockDeps,
  buildRemovePaynlessLockParams,
  buildRemovePaynlessLockPayload,
  buildRemovePaynlessLockSuccessReturn,
  buildSerializePaynlessLockDeps,
  buildSerializePaynlessLockParams,
  buildSerializePaynlessLockPayload,
  buildSerializePaynlessLockSuccessReturn,
  buildWritePaynlessLockDeps,
  buildWritePaynlessLockParams,
  buildWritePaynlessLockPayload,
  buildWritePaynlessLockSuccessReturn,
  invalidateParsePaynlessLockDeps,
  invalidateParsePaynlessLockPayload,
  invalidateParsePaynlessLockSuccessReturn,
  invalidateReadPaynlessLockDeps,
  invalidateReadPaynlessLockPayload,
  invalidateReadPaynlessLockSuccessReturn,
  invalidateRemovePaynlessLockDeps,
  invalidateRemovePaynlessLockPayload,
  invalidateRemovePaynlessLockSuccessReturn,
  invalidateSerializePaynlessLockDeps,
  invalidateSerializePaynlessLockPayload,
  invalidateSerializePaynlessLockSuccessReturn,
  invalidateWritePaynlessLockDeps,
  invalidateWritePaynlessLockPayload,
  invalidateWritePaynlessLockSuccessReturn,
} from "./repo-state.lock.mock.ts";
import {
  buildPaynlessLock,
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
} from "./repo-state.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: ParsePaynlessLock guards satisfy the 6-case guard checklist. */
test("ParsePaynlessLock guards satisfy the guard checklist", () => {
  assert.equal(isParsePaynlessLockDeps(buildParsePaynlessLockDeps()), true);
  assert.equal(
    isParsePaynlessLockDeps(
      buildParsePaynlessLockDeps({ normalizeRepoRelativePath: mockNormalizeRepoRelativePath }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isParsePaynlessLockDeps(x), false);
  assert.equal(isParsePaynlessLockDeps(invalidateParsePaynlessLockDeps({ normalizeRepoRelativePath: null })), false);
  const { normalizeRepoRelativePath: _n, ...noNorm } = buildParsePaynlessLockDeps();
  assert.equal(isParsePaynlessLockDeps(noNorm), false);

  assert.equal(isParsePaynlessLockParams(buildParsePaynlessLockParams()), true);
  for (const x of NON_OBJECTS) assert.equal(isParsePaynlessLockParams(x), false);

  assert.equal(isParsePaynlessLockPayload(buildParsePaynlessLockPayload()), true);
  assert.equal(isParsePaynlessLockPayload(buildParsePaynlessLockPayload({ json: "{}" })), true);
  for (const x of NON_OBJECTS) assert.equal(isParsePaynlessLockPayload(x), false);
  assert.equal(isParsePaynlessLockPayload(invalidateParsePaynlessLockPayload({ json: 1 })), false);
  const { json: _j, ...noJson } = buildParsePaynlessLockPayload();
  assert.equal(isParsePaynlessLockPayload(noJson), false);

  assert.equal(isParsePaynlessLockSuccessReturn(buildParsePaynlessLockSuccessReturn()), true);
  assert.equal(
    isParsePaynlessLockSuccessReturn(buildParsePaynlessLockSuccessReturn({ lock: buildPaynlessLock({ local: true }) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isParsePaynlessLockSuccessReturn(x), false);
  assert.equal(isParsePaynlessLockSuccessReturn(invalidateParsePaynlessLockSuccessReturn({ ok: false })), false);
  assert.equal(isParsePaynlessLockSuccessReturn(invalidateParsePaynlessLockSuccessReturn({ lock: null })), false);
  const { ok: _ok, ...noOk } = buildParsePaynlessLockSuccessReturn();
  assert.equal(isParsePaynlessLockSuccessReturn(noOk), false);
  const { lock: _l, ...noLock } = buildParsePaynlessLockSuccessReturn();
  assert.equal(isParsePaynlessLockSuccessReturn(noLock), false);

  assert.equal(isParsePaynlessLockReturn(buildParsePaynlessLockSuccessReturn()), true);
  assert.equal(isParsePaynlessLockReturn(buildRepoStateManifestContractErrorReturn()), true);
  assert.equal(isParsePaynlessLockReturn(null), false);
}); // ParsePaynlessLock guards satisfy the guard checklist

/** Contract: SerializePaynlessLock guards satisfy the 6-case guard checklist. */
test("SerializePaynlessLock guards satisfy the guard checklist", () => {
  assert.equal(isSerializePaynlessLockDeps(buildSerializePaynlessLockDeps()), true);
  assert.equal(
    isSerializePaynlessLockDeps(
      buildSerializePaynlessLockDeps({ normalizeRepoRelativePath: mockNormalizeRepoRelativePath }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isSerializePaynlessLockDeps(x), false);
  assert.equal(isSerializePaynlessLockDeps(invalidateSerializePaynlessLockDeps({ normalizeRepoRelativePath: 1 })), false);
  const { normalizeRepoRelativePath: _n, ...noNorm } = buildSerializePaynlessLockDeps();
  assert.equal(isSerializePaynlessLockDeps(noNorm), false);

  assert.equal(isSerializePaynlessLockParams(buildSerializePaynlessLockParams()), true);
  for (const x of NON_OBJECTS) assert.equal(isSerializePaynlessLockParams(x), false);

  assert.equal(isSerializePaynlessLockPayload(buildSerializePaynlessLockPayload()), true);
  assert.equal(
    isSerializePaynlessLockPayload(buildSerializePaynlessLockPayload({ lock: buildPaynlessLock({ local: true }) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isSerializePaynlessLockPayload(x), false);
  assert.equal(isSerializePaynlessLockPayload(invalidateSerializePaynlessLockPayload({ lock: {} })), false);
  const { lock: _l, ...noLock } = buildSerializePaynlessLockPayload();
  assert.equal(isSerializePaynlessLockPayload(noLock), false);

  assert.equal(isSerializePaynlessLockSuccessReturn(buildSerializePaynlessLockSuccessReturn()), true);
  assert.equal(isSerializePaynlessLockSuccessReturn(buildSerializePaynlessLockSuccessReturn({ json: "{}\n" })), true);
  for (const x of NON_OBJECTS) assert.equal(isSerializePaynlessLockSuccessReturn(x), false);
  assert.equal(isSerializePaynlessLockSuccessReturn(invalidateSerializePaynlessLockSuccessReturn({ ok: false })), false);
  assert.equal(isSerializePaynlessLockSuccessReturn(invalidateSerializePaynlessLockSuccessReturn({ json: 1 })), false);
  const { ok: _ok, ...noOk } = buildSerializePaynlessLockSuccessReturn();
  assert.equal(isSerializePaynlessLockSuccessReturn(noOk), false);
  const { json: _j, ...noJson } = buildSerializePaynlessLockSuccessReturn();
  assert.equal(isSerializePaynlessLockSuccessReturn(noJson), false);

  assert.equal(isSerializePaynlessLockReturn(buildSerializePaynlessLockSuccessReturn()), true);
  assert.equal(isSerializePaynlessLockReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isSerializePaynlessLockReturn(undefined), false);
}); // SerializePaynlessLock guards satisfy the guard checklist

/** Contract: ReadPaynlessLock guards satisfy the 6-case guard checklist. */
test("ReadPaynlessLock guards satisfy the guard checklist", () => {
  assert.equal(isReadPaynlessLockDeps(buildReadPaynlessLockDeps()), true);
  assert.equal(
    isReadPaynlessLockDeps(buildReadPaynlessLockDeps({ readTextFile: async () => "{}" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isReadPaynlessLockDeps(x), false);
  assert.equal(isReadPaynlessLockDeps(invalidateReadPaynlessLockDeps({ readTextFile: 1 })), false);
  assert.equal(isReadPaynlessLockDeps(invalidateReadPaynlessLockDeps({ normalizeRepoRelativePath: "bad" })), false);
  const { readTextFile: _r, ...noRead } = buildReadPaynlessLockDeps();
  assert.equal(isReadPaynlessLockDeps(noRead), false);
  const { normalizeRepoRelativePath: _n, ...noNorm } = buildReadPaynlessLockDeps();
  assert.equal(isReadPaynlessLockDeps(noNorm), false);

  assert.equal(isReadPaynlessLockParams(buildReadPaynlessLockParams()), true);
  for (const x of NON_OBJECTS) assert.equal(isReadPaynlessLockParams(x), false);

  assert.equal(isReadPaynlessLockPayload(buildReadPaynlessLockPayload()), true);
  assert.equal(isReadPaynlessLockPayload(buildReadPaynlessLockPayload({ repoRoot: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isReadPaynlessLockPayload(x), false);
  assert.equal(isReadPaynlessLockPayload(invalidateReadPaynlessLockPayload({ repoRoot: " " })), false);
  const { repoRoot: _rr, ...noRr } = buildReadPaynlessLockPayload();
  assert.equal(isReadPaynlessLockPayload(noRr), false);

  assert.equal(isReadPaynlessLockSuccessReturn(buildReadPaynlessLockSuccessReturn()), true);
  assert.equal(
    isReadPaynlessLockSuccessReturn(buildReadPaynlessLockSuccessReturn({ lock: buildPaynlessLock({ local: true }) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isReadPaynlessLockSuccessReturn(x), false);
  assert.equal(isReadPaynlessLockSuccessReturn(invalidateReadPaynlessLockSuccessReturn({ ok: false })), false);
  assert.equal(isReadPaynlessLockSuccessReturn(invalidateReadPaynlessLockSuccessReturn({ lock: null })), false);
  const { ok: _ok, ...noOk } = buildReadPaynlessLockSuccessReturn();
  assert.equal(isReadPaynlessLockSuccessReturn(noOk), false);
  const { lock: _l, ...noLock } = buildReadPaynlessLockSuccessReturn();
  assert.equal(isReadPaynlessLockSuccessReturn(noLock), false);

  assert.equal(isReadPaynlessLockReturn(buildReadPaynlessLockSuccessReturn()), true);
  assert.equal(isReadPaynlessLockReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isReadPaynlessLockReturn(1), false);
}); // ReadPaynlessLock guards satisfy the guard checklist

/** Contract: WritePaynlessLock guards satisfy the 6-case guard checklist. */
test("WritePaynlessLock guards satisfy the guard checklist", () => {
  assert.equal(isWritePaynlessLockDeps(buildWritePaynlessLockDeps()), true);
  assert.equal(
    isWritePaynlessLockDeps(buildWritePaynlessLockDeps({ ensureDir: async () => {} })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isWritePaynlessLockDeps(x), false);
  assert.equal(isWritePaynlessLockDeps(invalidateWritePaynlessLockDeps({ normalizeRepoRelativePath: null })), false);
  assert.equal(isWritePaynlessLockDeps(invalidateWritePaynlessLockDeps({ ensureDir: null })), false);
  assert.equal(isWritePaynlessLockDeps(invalidateWritePaynlessLockDeps({ writeTextFile: 123 })), false);
  const { normalizeRepoRelativePath: _n, ...noNorm } = buildWritePaynlessLockDeps();
  assert.equal(isWritePaynlessLockDeps(noNorm), false);
  const { ensureDir: _ed, ...noEd } = buildWritePaynlessLockDeps();
  assert.equal(isWritePaynlessLockDeps(noEd), false);
  const { writeTextFile: _w, ...noWrite } = buildWritePaynlessLockDeps();
  assert.equal(isWritePaynlessLockDeps(noWrite), false);

  assert.equal(isWritePaynlessLockParams(buildWritePaynlessLockParams()), true);
  for (const x of NON_OBJECTS) assert.equal(isWritePaynlessLockParams(x), false);

  assert.equal(isWritePaynlessLockPayload(buildWritePaynlessLockPayload()), true);
  assert.equal(
    isWritePaynlessLockPayload(buildWritePaynlessLockPayload({ repoRoot: "/other", lock: buildPaynlessLock({ local: true }) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isWritePaynlessLockPayload(x), false);
  assert.equal(isWritePaynlessLockPayload(invalidateWritePaynlessLockPayload({ repoRoot: "" })), false);
  assert.equal(isWritePaynlessLockPayload(invalidateWritePaynlessLockPayload({ lock: {} })), false);
  const { repoRoot: _rr, ...noRr } = buildWritePaynlessLockPayload();
  assert.equal(isWritePaynlessLockPayload(noRr), false);
  const { lock: _l, ...noLock } = buildWritePaynlessLockPayload();
  assert.equal(isWritePaynlessLockPayload(noLock), false);

  assert.equal(isWritePaynlessLockSuccessReturn(buildWritePaynlessLockSuccessReturn()), true);
  assert.equal(
    isWritePaynlessLockSuccessReturn(buildWritePaynlessLockSuccessReturn({ lockPath: "/other/.agent/paynless.lock.json" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isWritePaynlessLockSuccessReturn(x), false);
  assert.equal(isWritePaynlessLockSuccessReturn(invalidateWritePaynlessLockSuccessReturn({ ok: false })), false);
  assert.equal(isWritePaynlessLockSuccessReturn(invalidateWritePaynlessLockSuccessReturn({ lockPath: "" })), false);
  const { ok: _ok, ...noOk } = buildWritePaynlessLockSuccessReturn();
  assert.equal(isWritePaynlessLockSuccessReturn(noOk), false);
  const { lockPath: _lp, ...noLp } = buildWritePaynlessLockSuccessReturn();
  assert.equal(isWritePaynlessLockSuccessReturn(noLp), false);

  assert.equal(isWritePaynlessLockReturn(buildWritePaynlessLockSuccessReturn()), true);
  assert.equal(isWritePaynlessLockReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isWritePaynlessLockReturn("x"), false);
}); // WritePaynlessLock guards satisfy the guard checklist

/** Contract: RemovePaynlessLock guards satisfy the 6-case guard checklist. */
test("RemovePaynlessLock guards satisfy the guard checklist", () => {
  assert.equal(isRemovePaynlessLockDeps(buildRemovePaynlessLockDeps()), true);
  assert.equal(
    isRemovePaynlessLockDeps(buildRemovePaynlessLockDeps({ removeFile: async () => {} })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRemovePaynlessLockDeps(x), false);
  assert.equal(isRemovePaynlessLockDeps(invalidateRemovePaynlessLockDeps({ removeFile: "no" })), false);
  const { removeFile: _rf, ...noRf } = buildRemovePaynlessLockDeps();
  assert.equal(isRemovePaynlessLockDeps(noRf), false);

  assert.equal(isRemovePaynlessLockParams(buildRemovePaynlessLockParams()), true);
  for (const x of NON_OBJECTS) assert.equal(isRemovePaynlessLockParams(x), false);

  assert.equal(isRemovePaynlessLockPayload(buildRemovePaynlessLockPayload()), true);
  assert.equal(isRemovePaynlessLockPayload(buildRemovePaynlessLockPayload({ repoRoot: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRemovePaynlessLockPayload(x), false);
  assert.equal(isRemovePaynlessLockPayload(invalidateRemovePaynlessLockPayload({ repoRoot: "" })), false);
  const { repoRoot: _rr, ...noRr } = buildRemovePaynlessLockPayload();
  assert.equal(isRemovePaynlessLockPayload(noRr), false);

  assert.equal(isRemovePaynlessLockSuccessReturn(buildRemovePaynlessLockSuccessReturn()), true);
  assert.equal(isRemovePaynlessLockSuccessReturn(buildRemovePaynlessLockSuccessReturn({ removed: false })), true);
  for (const x of NON_OBJECTS) assert.equal(isRemovePaynlessLockSuccessReturn(x), false);
  assert.equal(isRemovePaynlessLockSuccessReturn(invalidateRemovePaynlessLockSuccessReturn({ ok: false })), false);
  assert.equal(isRemovePaynlessLockSuccessReturn(invalidateRemovePaynlessLockSuccessReturn({ removed: "yes" })), false);
  const { ok: _ok, ...noOk } = buildRemovePaynlessLockSuccessReturn();
  assert.equal(isRemovePaynlessLockSuccessReturn(noOk), false);
  const { removed: _rem, ...noRem } = buildRemovePaynlessLockSuccessReturn();
  assert.equal(isRemovePaynlessLockSuccessReturn(noRem), false);

  assert.equal(isRemovePaynlessLockReturn(buildRemovePaynlessLockSuccessReturn()), true);
  assert.equal(isRemovePaynlessLockReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isRemovePaynlessLockReturn([]), false);
}); // RemovePaynlessLock guards satisfy the guard checklist
