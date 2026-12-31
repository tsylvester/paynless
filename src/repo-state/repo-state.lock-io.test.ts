import assert from "node:assert/strict";
import { test } from "node:test";

import {
  readPaynlessLock,
  removePaynlessLock,
  writePaynlessLock,
} from "./repo-state.ts";
import type {
  RepoStateErrorReturn,
  WritePaynlessLockDeps,
} from "./repo-state.interface.ts";
import {
  buildReadPaynlessLockDeps,
  buildReadPaynlessLockParams,
  buildReadPaynlessLockPayload,
  buildReadPaynlessLockSuccessReturn,
  buildRemovePaynlessLockDeps,
  buildRemovePaynlessLockParams,
  buildRemovePaynlessLockPayload,
  buildRemovePaynlessLockSuccessReturn,
  buildWritePaynlessLockDeps,
  buildWritePaynlessLockParams,
  buildWritePaynlessLockPayload,
  buildWritePaynlessLockSuccessReturn,
} from "./repo-state.lock.mock.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
  invalidatePaynlessLock,
} from "./repo-state.mock.ts";

interface WriteIoFailureCase {
  readonly name: string;
  readonly deps: WritePaynlessLockDeps;
  readonly expected: RepoStateErrorReturn;
}

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-READ-INVALID-INPUT
 * Contract: empty or whitespace-only repoRoot returns invalidInput before reading disk.
 * Arrange: readTextFile spy and whitespace repoRoot payload.
 * Act:     call readPaynlessLock with whitespace repoRoot.
 * Assert:  returns exact invalidInput RepoStateErrorReturn and never invokes readTextFile.
 */
test("readPaynlessLock rejects empty or whitespace repoRoot before reading disk", async () => {
  // Arrange
  let reads = 0;
  const deps = buildReadPaynlessLockDeps({
    readTextFile: async () => {
      reads += 1;
      return "{}";
    },
  });
  const params = buildReadPaynlessLockParams();
  const payload = buildReadPaynlessLockPayload({ repoRoot: "   " });

  // Act
  const result = await readPaynlessLock(deps, params, payload);

  // Assert
  assert.equal(reads, 0);
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "invalidInput",
      message: "Repository root must be a non-empty string.",
    }),
  );
}); // readPaynlessLock rejects empty or whitespace repoRoot before reading disk

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-READ-MISSING
 * Contract: ENOENT when reading .agent/paynless.lock.json returns lockNotFound.
 * Arrange: deps whose readTextFile throws ENOENT.
 * Act:     call readPaynlessLock for /repo.
 * Assert:  returns exact lockNotFound RepoStateErrorReturn with resolved lockPath.
 */
test("readPaynlessLock returns lockNotFound when lock file is missing (ENOENT)", async () => {
  // Arrange
  const deps = buildReadPaynlessLockDeps({
    readTextFile: async () => { throw buildEnoentError(); },
  });
  const params = buildReadPaynlessLockParams();
  const payload = buildReadPaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await readPaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "lockNotFound",
      message: "Lock file not found: /repo/.agent/paynless.lock.json",
      path: "/repo/.agent/paynless.lock.json",
    }),
  );
}); // readPaynlessLock returns lockNotFound when lock file is missing (ENOENT)

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-READ-IO-FAILURE
 * Contract: non-ENOENT readTextFile failure returns ioFailure without throwing.
 * Arrange: deps whose readTextFile throws EACCES.
 * Act:     call readPaynlessLock for /repo.
 * Assert:  returns exact ioFailure RepoStateErrorReturn with resolved lockPath.
 */
test("readPaynlessLock converts non-ENOENT read errors into ioFailure", async () => {
  // Arrange
  const deps = buildReadPaynlessLockDeps({
    readTextFile: async () => { throw new Error("EACCES: denied"); },
  });
  const params = buildReadPaynlessLockParams();
  const payload = buildReadPaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await readPaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "ioFailure",
      message: "EACCES: denied",
      path: "/repo/.agent/paynless.lock.json",
    }),
  );
}); // readPaynlessLock converts non-ENOENT read errors into ioFailure

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-READ-INVALID-CONTENT
 * Contract: lock file failing parsePaynlessLock propagates the exact parse error arm unchanged.
 * Arrange: deps returning JSON with unsupported schemaVersion 9.
 * Act:     call readPaynlessLock for /repo.
 * Assert:  returns exact unsupportedLockSchemaVersion RepoStateErrorReturn.
 */
test("readPaynlessLock propagates parse errors unchanged on invalid lock content", async () => {
  // Arrange
  const deps = buildReadPaynlessLockDeps({
    readTextFile: async () => JSON.stringify(invalidatePaynlessLock({ schemaVersion: 9 })),
  });
  const params = buildReadPaynlessLockParams();
  const payload = buildReadPaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await readPaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "unsupportedLockSchemaVersion",
      message: "Unsupported or missing lock schemaVersion; expected 1.",
    }),
  );
}); // readPaynlessLock propagates parse errors unchanged on invalid lock content

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-READ-SUCCESS
 * Contract: valid .agent/paynless.lock.json returns ReadPaynlessLockSuccessReturn with validated lock.
 * Arrange: deps recording read path and returning valid serialized PaynlessLock JSON.
 * Act:     call readPaynlessLock for /repo.
 * Assert:  reads /repo/.agent/paynless.lock.json and returns exact ReadPaynlessLockSuccessReturn.
 */
test("readPaynlessLock reads and validates .agent/paynless.lock.json on success", async () => {
  // Arrange
  const lock = buildPaynlessLock();
  let readPath = "";
  const deps = buildReadPaynlessLockDeps({
    readTextFile: async (p) => {
      readPath = p;
      return `${JSON.stringify(lock, null, 2)}\n`;
    },
  });
  const params = buildReadPaynlessLockParams();
  const payload = buildReadPaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await readPaynlessLock(deps, params, payload);

  // Assert
  assert.equal(readPath, "/repo/.agent/paynless.lock.json");
  assert.deepEqual(result, buildReadPaynlessLockSuccessReturn({ lock }));
}); // readPaynlessLock reads and validates .agent/paynless.lock.json on success

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-WRITE-INVALID-INPUT
 * Contract: empty repoRoot returns invalidInput before any directory creation or file write.
 * Arrange: deps counting ensureDir and writeTextFile calls and empty repoRoot payload.
 * Act:     call writePaynlessLock with empty repoRoot.
 * Assert:  returns exact invalidInput RepoStateErrorReturn with zero disk calls.
 */
test("writePaynlessLock rejects empty repoRoot before touching disk", async () => {
  // Arrange
  let diskWrites = 0;
  const deps = buildWritePaynlessLockDeps({
    ensureDir: async () => { diskWrites += 1; },
    writeTextFile: async () => { diskWrites += 1; },
  });
  const params = buildWritePaynlessLockParams();
  const payload = buildWritePaynlessLockPayload({ repoRoot: "" });

  // Act
  const result = await writePaynlessLock(deps, params, payload);

  // Assert
  assert.equal(diskWrites, 0);
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "invalidInput",
      message: "Repository root must be a non-empty string.",
    }),
  );
}); // writePaynlessLock rejects empty repoRoot before touching disk

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-WRITE-INVALID-LOCK
 * Contract: invalid PaynlessLock refuses disk mutation and propagates serialization error unchanged.
 * Arrange: deps counting disk calls and payload with an invalid digest.
 * Act:     call writePaynlessLock with the invalid lock.
 * Assert:  returns exact invalidLockEntry RepoStateErrorReturn with zero disk calls.
 */
test("writePaynlessLock refuses invalid lock before touching disk", async () => {
  // Arrange
  let diskWrites = 0;
  const deps = buildWritePaynlessLockDeps({
    ensureDir: async () => { diskWrites += 1; },
    writeTextFile: async () => { diskWrites += 1; },
  });
  const params = buildWritePaynlessLockParams();
  const payload = buildWritePaynlessLockPayload({
    lock: buildPaynlessLock({ files: { "AGENTS.md": "bad" } }),
  });

  // Act
  const result = await writePaynlessLock(deps, params, payload);

  // Assert
  assert.equal(diskWrites, 0);
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "invalidLockEntry",
      message: "Lock digest is not a 64-character lowercase SHA-256 hex string: AGENTS.md",
      path: "AGENTS.md",
    }),
  );
}); // writePaynlessLock refuses invalid lock before touching disk

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-WRITE-IO-FAILURE
 * Contract: ensureDir or writeTextFile failures return ioFailure without throwing.
 * Arrange: named cases injecting failures into ensureDir and writeTextFile.
 * Act:     call writePaynlessLock for each I/O failure case.
 * Assert:  each returns exact ioFailure RepoStateErrorReturn.
 */
test("writePaynlessLock converts ensureDir and writeTextFile failures into ioFailure", async () => {
  // Arrange
  const params = buildWritePaynlessLockParams();
  const payload = buildWritePaynlessLockPayload({ repoRoot: "/repo" });
  const cases: readonly WriteIoFailureCase[] = [
    {
      name: "ensureDir failure",
      deps: buildWritePaynlessLockDeps({
        ensureDir: async () => { throw new Error("mkdir failed"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "ioFailure",
        message: "mkdir failed",
        path: "/repo/.agent",
      }),
    },
    {
      name: "writeTextFile failure",
      deps: buildWritePaynlessLockDeps({
        writeTextFile: async () => { throw new Error("ENOSPC"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "ioFailure",
        message: "ENOSPC",
        path: "/repo/.agent/paynless.lock.json",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await writePaynlessLock(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // writePaynlessLock converts ensureDir and writeTextFile failures into ioFailure

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-WRITE-SUCCESS
 * Contract: valid lock ensures .agent/ exists and writes deterministic UTF-8 JSON to .agent/paynless.lock.json.
 * Arrange: deps recording ensured directories and written path/content.
 * Act:     call writePaynlessLock with a valid lock.
 * Assert:  ensures /repo/.agent, writes UTF-8 JSON ending in newline, and returns WritePaynlessLockSuccessReturn.
 */
test("writePaynlessLock ensures .agent directory and writes deterministic UTF-8 lock JSON", async () => {
  // Arrange
  const ensuredDirs: string[] = [];
  let writtenPath = "";
  let writtenContent = "";
  const deps = buildWritePaynlessLockDeps({
    ensureDir: async (d) => { ensuredDirs.push(d); },
    writeTextFile: async (p, c) => {
      writtenPath = p;
      writtenContent = c;
    },
  });
  const params = buildWritePaynlessLockParams();
  const payload = buildWritePaynlessLockPayload({ repoRoot: "/repo", lock: buildPaynlessLock() });

  // Act
  const result = await writePaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildWritePaynlessLockSuccessReturn({ lockPath: "/repo/.agent/paynless.lock.json" }),
  );
  assert.deepEqual(ensuredDirs, ["/repo/.agent"]);
  assert.equal(writtenPath, "/repo/.agent/paynless.lock.json");
  assert.equal(writtenContent.endsWith("\n"), true);
}); // writePaynlessLock ensures .agent directory and writes deterministic UTF-8 lock JSON

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-REMOVE-INVALID-INPUT
 * Contract: empty or whitespace repoRoot returns invalidInput before invoking removeFile.
 * Arrange: removeFile spy and whitespace repoRoot payload.
 * Act:     call removePaynlessLock with whitespace repoRoot.
 * Assert:  returns exact invalidInput RepoStateErrorReturn with zero removeFile calls.
 */
test("removePaynlessLock rejects empty or whitespace repoRoot before removing file", async () => {
  // Arrange
  let removals = 0;
  const deps = buildRemovePaynlessLockDeps({
    removeFile: async () => { removals += 1; },
  });
  const params = buildRemovePaynlessLockParams();
  const payload = buildRemovePaynlessLockPayload({ repoRoot: "  " });

  // Act
  const result = await removePaynlessLock(deps, params, payload);

  // Assert
  assert.equal(removals, 0);
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "invalidInput",
      message: "Repository root must be a non-empty string.",
    }),
  );
}); // removePaynlessLock rejects empty or whitespace repoRoot before removing file

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-REMOVE-ALREADY-ABSENT
 * Contract: ENOENT when removing .agent/paynless.lock.json returns idempotent success with removed: false.
 * Arrange: deps whose removeFile throws ENOENT.
 * Act:     call removePaynlessLock for /repo.
 * Assert:  returns RemovePaynlessLockSuccessReturn with removed: false.
 */
test("removePaynlessLock treats ENOENT as idempotent removed: false", async () => {
  // Arrange
  const deps = buildRemovePaynlessLockDeps({
    removeFile: async () => { throw buildEnoentError(); },
  });
  const params = buildRemovePaynlessLockParams();
  const payload = buildRemovePaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await removePaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildRemovePaynlessLockSuccessReturn({ removed: false }));
}); // removePaynlessLock treats ENOENT as idempotent removed: false

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-REMOVE-IO-FAILURE
 * Contract: non-ENOENT removeFile failure returns ioFailure without throwing.
 * Arrange: deps whose removeFile throws EPERM.
 * Act:     call removePaynlessLock for /repo.
 * Assert:  returns exact ioFailure RepoStateErrorReturn with resolved lockPath.
 */
test("removePaynlessLock converts non-ENOENT remove errors into ioFailure", async () => {
  // Arrange
  const deps = buildRemovePaynlessLockDeps({
    removeFile: async () => { throw new Error("EPERM"); },
  });
  const params = buildRemovePaynlessLockParams();
  const payload = buildRemovePaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await removePaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "ioFailure",
      message: "EPERM",
      path: "/repo/.agent/paynless.lock.json",
    }),
  );
}); // removePaynlessLock converts non-ENOENT remove errors into ioFailure

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-REMOVE-SUCCESS
 * Contract: existing .agent/paynless.lock.json is deleted and returns removed: true.
 * Arrange: deps recording removed path.
 * Act:     call removePaynlessLock for /repo.
 * Assert:  deletes /repo/.agent/paynless.lock.json and returns removed: true.
 */
test("removePaynlessLock deletes existing lock file and returns removed: true", async () => {
  // Arrange
  let removedPath = "";
  const deps = buildRemovePaynlessLockDeps({
    removeFile: async (p) => { removedPath = p; },
  });
  const params = buildRemovePaynlessLockParams();
  const payload = buildRemovePaynlessLockPayload({ repoRoot: "/repo" });

  // Act
  const result = await removePaynlessLock(deps, params, payload);

  // Assert
  assert.equal(removedPath, "/repo/.agent/paynless.lock.json");
  assert.deepEqual(result, buildRemovePaynlessLockSuccessReturn({ removed: true }));
}); // removePaynlessLock deletes existing lock file and returns removed: true
