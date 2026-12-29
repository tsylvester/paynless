import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  NODE_FS_PORT_IDENTIFIER,
  NODE_FS_TELEMETRY_TARGET,
  NodeFilesystemMemberError,
  createNodeFilesystemAdapter,
} from "./nodeFilesystemAdapter.ts";

async function makeWritableRecursive(dirPath: string): Promise<void> {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await makeWritableRecursive(fullPath);
    } else if (!entry.isSymbolicLink()) {
      await fs.chmod(fullPath, 0o666).catch(() => undefined);
    }
  }
}

async function withTempDirs(
  body: (dirs: { targetRoot: string; outsideRoot: string }) => Promise<void>,
): Promise<void> {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nfa-unit-"));
  const targetRoot = path.join(base, "target");
  const outsideRoot = path.join(base, "outside");
  await fs.mkdir(targetRoot, { recursive: true });
  await fs.mkdir(outsideRoot, { recursive: true });
  try {
    await body({ targetRoot, outsideRoot });
  } finally {
    await makeWritableRecursive(base);
    await fs.rm(base, { recursive: true, force: true });
  }
}

function createSteppedClock(startMs = 1_000, stepMs = 5): () => number {
  let now = startMs;
  return () => {
    const current = now;
    now += stepMs;
    return current;
  };
}

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-ADAPTER-SETTINGS-REFUSED, BRANCH-ADAPTER-CREATED
 * Contract: createNodeFilesystemAdapter refuses malformed settings, invalid targetRoot, out-of-bounds maxFileBytes, and invalid options, and constructs a frozen NodeFilesystemAdapterPort with chmodReadonly defaulting to false when settings are valid.
 * Arrange: invalid rawSettings inputs (non-object, relative targetRoot, zero maxFileBytes), invalid options object, and a temporary targetRoot directory with valid evaluationContext option.
 * Act: invoke createNodeFilesystemAdapter for each invalid input and for the valid temporary targetRoot input.
 * Assert: badDoc.ok is false with error.kind "invalidSettingsDocument"; badRoot.ok is false with error.kind "invalidTargetRoot"; badBound.ok is false with error.kind "invalidMaxFileBytes"; badOpts.ok is false with error.kind "invalidSettingsDocument"; created.ok is true with Object.isFrozen(created.value) true, created.value.settings.chmodReadonly false, created.value.targetRoot matching settings.targetRoot, created.value.maxFileBytes matching settings.maxFileBytes, and created.value.evaluationContext "consumer-repo".
 */
test("createNodeFilesystemAdapter refuses invalid settings and constructs immutable adapter on valid settings", async () => {
  // Arrange
  const badDocInput = "not-an-object";
  const badRootInput = { targetRoot: "relative/path" };
  const badBoundInput = { targetRoot: "/workspace/target", maxFileBytes: 0 };
  const validRootForBadOpts = { targetRoot: "/workspace/target" };

  // Act
  const badDoc = createNodeFilesystemAdapter(badDocInput);
  const badRoot = createNodeFilesystemAdapter(badRootInput);
  const badBound = createNodeFilesystemAdapter(badBoundInput);
  const badOpts = createNodeFilesystemAdapter(validRootForBadOpts, {
    telemetryObserver: "invalid" as never,
  });

  // Assert
  assert.equal(badDoc.ok, false);
  if (!badDoc.ok) {
    assert.equal(badDoc.error.kind, "invalidSettingsDocument");
  }
  assert.equal(badRoot.ok, false);
  if (!badRoot.ok) {
    assert.equal(badRoot.error.kind, "invalidTargetRoot");
  }
  assert.equal(badBound.ok, false);
  if (!badBound.ok) {
    assert.equal(badBound.error.kind, "invalidMaxFileBytes");
  }
  assert.equal(badOpts.ok, false);
  if (!badOpts.ok) {
    assert.equal(badOpts.error.kind, "invalidSettingsDocument");
  }

  await withTempDirs(async ({ targetRoot }) => {
    // Arrange
    const rawSettings = { targetRoot };
    const options = { evaluationContext: "consumer-repo" as const };

    // Act
    const created = createNodeFilesystemAdapter(rawSettings, options);

    // Assert
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal(Object.isFrozen(created.value), true);
    assert.equal(created.value.settings.chmodReadonly, false);
    assert.equal(created.value.targetRoot, created.value.settings.targetRoot);
    assert.equal(
      created.value.maxFileBytes,
      created.value.settings.maxFileBytes,
    );
    assert.equal(created.value.evaluationContext, "consumer-repo");
  });
}); // createNodeFilesystemAdapter refuses invalid settings and constructs immutable adapter on valid settings

/**
 * Covers: REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04, REQ-M1-NFA-05, BRANCH-READ-TEXT-CONFINEMENT-REFUSED, BRANCH-READ-TEXT-SIZE-BOUND-EXCEEDED, BRANCH-READ-TEXT-OS-ERROR, BRANCH-READ-TEXT-SUCCESS
 * Contract: readText normalizes CRLF/CR to LF, refuses confinement escapes and oversized files (emitting a maxFileBytes bound event), maps OS errors to typed dispositions with NodeFilesystemMemberError, and records spans and events for every call.
 * Arrange: a temporary targetRoot containing docs/note.md with CRLF/CR/LF endings and docs/big.txt exceeding maxFileBytes (24), wired to an armed InMemoryTelemetryCapture.
 * Act: invoke port.readText for "./docs/note.md", "../outside.txt", "", "docs/big.txt", "docs/none.md", and "docs", then capture a telemetry snapshot.
 * Assert: okRes.ok is true with relativePath "docs/note.md", content "one\ntwo\nthree\n", and byteLength 14; escapeRes.ok is false with disposition "path-escape" and NodeFilesystemMemberError source; invalidRes.ok is false with disposition "invalid-path" and NodeFilesystemMemberError source; bigRes.ok is false with disposition "io-error", message containing "maxFileBytes", and NodeFilesystemMemberError source carrying governingSetting "maxFileBytes"; missingRes.ok is false with disposition "not-found" and NodeFilesystemMemberError source; dirRes.ok is false with disposition "io-error" and NodeFilesystemMemberError source; snap.spans has length 6 with operation, port, targetRoot, exitCount 1, and numeric endedAtMs; snap.events includes governingSetting "maxFileBytes", outcome "ok", and disposition "path-escape".
 */
test("readText covers success, confinement refusal, size bound, OS error, and telemetry", async () => {
  await withTempDirs(async ({ targetRoot }) => {
    // Arrange
    await fs.mkdir(path.join(targetRoot, "docs"), { recursive: true });
    await fs.writeFile(
      path.join(targetRoot, "docs", "note.md"),
      "one\r\ntwo\rthree\n",
      "utf8",
    );
    await fs.writeFile(
      path.join(targetRoot, "docs", "big.txt"),
      "a".repeat(32),
      "utf8",
    );

    const capture = new InMemoryTelemetryCapture({
      clock: createSteppedClock(),
    });
    const guard = capture.arm({
      maxRecords: 32,
      targets: [NODE_FS_TELEMETRY_TARGET],
    });
    try {
      const created = createNodeFilesystemAdapter(
        { targetRoot, maxFileBytes: 24 },
        { telemetryObserver: capture },
      );
      assert.equal(created.ok, true);
      if (!created.ok) return;
      const port = created.value;

      // Act
      const okRes = await port.readText({ relativePath: "./docs/note.md" });
      const escapeRes = await port.readText({ relativePath: "../outside.txt" });
      const invalidRes = await port.readText({ relativePath: "" });
      const bigRes = await port.readText({ relativePath: "docs/big.txt" });
      const missingRes = await port.readText({ relativePath: "docs/none.md" });
      const dirRes = await port.readText({ relativePath: "docs" });
      const snap = capture.snapshot();

      // Assert
      assert.equal(okRes.ok, true);
      if (okRes.ok) {
        assert.equal(okRes.relativePath, "docs/note.md");
        assert.equal(okRes.content, "one\ntwo\nthree\n");
        assert.equal(okRes.byteLength, 14);
      }

      assert.equal(escapeRes.ok, false);
      if (!escapeRes.ok) {
        assert.equal(escapeRes.disposition, "path-escape");
        assert.equal(
          escapeRes.source instanceof NodeFilesystemMemberError,
          true,
        );
      }

      assert.equal(invalidRes.ok, false);
      if (!invalidRes.ok) {
        assert.equal(invalidRes.disposition, "invalid-path");
        assert.equal(
          invalidRes.source instanceof NodeFilesystemMemberError,
          true,
        );
      }

      assert.equal(bigRes.ok, false);
      if (!bigRes.ok) {
        assert.equal(bigRes.disposition, "io-error");
        assert.equal(bigRes.message.includes("maxFileBytes"), true);
        assert.equal(bigRes.source instanceof NodeFilesystemMemberError, true);
        if (bigRes.source instanceof NodeFilesystemMemberError) {
          assert.equal(bigRes.source.governingSetting, "maxFileBytes");
        }
      }

      assert.equal(missingRes.ok, false);
      if (!missingRes.ok) {
        assert.equal(missingRes.disposition, "not-found");
        assert.equal(
          missingRes.source instanceof NodeFilesystemMemberError,
          true,
        );
      }

      assert.equal(dirRes.ok, false);
      if (!dirRes.ok) {
        assert.equal(dirRes.disposition, "io-error");
        assert.equal(dirRes.source instanceof NodeFilesystemMemberError, true);
      }

      assert.equal(snap.spans.length, 6);
      for (const span of snap.spans) {
        assert.equal(span.fields["operation"], "readText");
        assert.equal(span.fields["port"], NODE_FS_PORT_IDENTIFIER);
        assert.equal(span.fields["targetRoot"], port.targetRoot);
        assert.equal(span.exitCount, 1);
        assert.equal(typeof span.endedAtMs, "number");
      }
      const boundEvent = snap.events.find(
        (e) => e.fields["governingSetting"] === "maxFileBytes",
      );
      assert.notEqual(boundEvent, undefined);
      assert.equal(
        snap.events.some((e) => e.fields["outcome"] === "ok"),
        true,
      );
      assert.equal(
        snap.events.some((e) => e.fields["disposition"] === "path-escape"),
        true,
      );
    } finally {
      guard.dispose();
    }
  });
}); // readText covers success, confinement refusal, size bound, OS error, and telemetry

/**
 * Covers: REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04, REQ-M1-NFA-05, BRANCH-READ-BINARY-CONFINEMENT-REFUSED, BRANCH-READ-BINARY-SIZE-BOUND-EXCEEDED, BRANCH-READ-BINARY-OS-ERROR, BRANCH-READ-BINARY-SUCCESS
 * Contract: readBinary returns raw bytes unchanged, refuses confinement escapes and oversized files with maxFileBytes telemetry, and maps OS errors to typed dispositions with NodeFilesystemMemberError.
 * Arrange: a temporary targetRoot containing bin.dat (4 raw bytes including CR/LF) and huge.dat (20 bytes exceeding maxFileBytes 10), wired to an armed InMemoryTelemetryCapture.
 * Act: invoke port.readBinary for "bin.dat", "/abs.dat", "huge.dat", and "missing.dat", then capture a telemetry snapshot.
 * Assert: okRes.ok is true with bytes [0x00, 0x0d, 0x0a, 0xff] and byteLength 4; escapeRes.ok is false with disposition "path-escape" and NodeFilesystemMemberError source; bigRes.ok is false with disposition "io-error" and NodeFilesystemMemberError source; missRes.ok is false with disposition "not-found" and NodeFilesystemMemberError source; snap.spans.length is 4 and snap.events contains governingSetting "maxFileBytes".
 */
test("readBinary covers success, confinement refusal, size bound, OS error, and telemetry", async () => {
  await withTempDirs(async ({ targetRoot }) => {
    // Arrange
    const raw = new Uint8Array([0x00, 0x0d, 0x0a, 0xff]);
    await fs.writeFile(path.join(targetRoot, "bin.dat"), raw);
    await fs.writeFile(path.join(targetRoot, "huge.dat"), new Uint8Array(20));

    const capture = new InMemoryTelemetryCapture({
      clock: createSteppedClock(),
    });
    const guard = capture.arm({ maxRecords: 24 });
    try {
      const created = createNodeFilesystemAdapter(
        { targetRoot, maxFileBytes: 10 },
        { telemetryObserver: capture },
      );
      assert.equal(created.ok, true);
      if (!created.ok) return;
      const port = created.value;

      // Act
      const okRes = await port.readBinary({ relativePath: "bin.dat" });
      const escapeRes = await port.readBinary({ relativePath: "/abs.dat" });
      const bigRes = await port.readBinary({ relativePath: "huge.dat" });
      const missRes = await port.readBinary({ relativePath: "missing.dat" });
      const snap = capture.snapshot();

      // Assert
      assert.equal(okRes.ok, true);
      if (okRes.ok) {
        assert.deepEqual([...okRes.bytes], [0x00, 0x0d, 0x0a, 0xff]);
        assert.equal(okRes.byteLength, 4);
      }

      assert.equal(escapeRes.ok, false);
      if (!escapeRes.ok) {
        assert.equal(escapeRes.disposition, "path-escape");
        assert.equal(
          escapeRes.source instanceof NodeFilesystemMemberError,
          true,
        );
      }

      assert.equal(bigRes.ok, false);
      if (!bigRes.ok) {
        assert.equal(bigRes.disposition, "io-error");
        assert.equal(bigRes.source instanceof NodeFilesystemMemberError, true);
      }

      assert.equal(missRes.ok, false);
      if (!missRes.ok) {
        assert.equal(missRes.disposition, "not-found");
        assert.equal(missRes.source instanceof NodeFilesystemMemberError, true);
      }

      assert.equal(snap.spans.length, 4);
      assert.equal(
        snap.events.some(
          (e) => e.fields["governingSetting"] === "maxFileBytes",
        ),
        true,
      );
    } finally {
      guard.dispose();
    }
  });
}); // readBinary covers success, confinement refusal, size bound, OS error, and telemetry
