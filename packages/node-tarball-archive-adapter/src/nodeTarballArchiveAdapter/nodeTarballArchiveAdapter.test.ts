import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { runTarballArchivePortContractSuite } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { buildRawTarballFixtureBytes } from "./nodeTarballArchiveAdapter.mock.ts";
import {
  NODE_TARBALL_PORT_IDENTIFIER,
  NODE_TARBALL_TELEMETRY_TARGET,
  NodeTarballArchiveMemberError,
  createNodeTarballArchiveAdapter,
} from "./nodeTarballArchiveAdapter.ts";

const TEXT_ENCODER = new TextEncoder();

function mustCreateAdapter(
  rawSettings: Record<string, unknown>,
  options?: Parameters<typeof createNodeTarballArchiveAdapter>[1],
) {
  const created = createNodeTarballArchiveAdapter(rawSettings, options);
  if (!created.ok) {
    throw new Error(
      `Expected adapter creation to succeed: ${created.error.message}`,
    );
  }
  return created.value;
}

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, REQ-M4-NTA-03, REQ-M4-NTA-04
 * Contract: NodeTarballArchiveAdapterPort conforms to the shared TarballArchivePort contract suite against real disposable .tgz fixtures on disk.
 */
runTarballArchivePortContractSuite({
  suiteName: "NodeTarballArchiveAdapterPort TarballArchivePort contract suite",
  createRoundTripFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-rt-"));
    const sourceDir = path.join(dir, "src");
    const destDir = path.join(dir, "dest");
    const archivePath = path.join(dir, "out", "bundle.tgz");
    await fs.mkdir(path.join(sourceDir, "nested"), { recursive: true });
    await fs.writeFile(path.join(sourceDir, "README.md"), "# Paynless\n");
    await fs.writeFile(
      path.join(sourceDir, "nested", "spec.json"),
      '{"ok":true}\n',
    );
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      sourceDirPath: sourceDir,
      archivePath,
      destinationDirPath: destDir,
      expectedEntries: [
        { relativePath: "README.md", byteLength: 11 },
        { relativePath: "nested/spec.json", byteLength: 12 },
      ],
      readUnpackedFile: async (relativePath: string) => {
        const bytes = await fs.readFile(
          path.join(destDir, ...relativePath.split("/")),
        );
        return new Uint8Array(bytes);
      },
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createMissingArchiveFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-miss-"));
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      archivePath: path.join(dir, "missing.tgz"),
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createInvalidArchiveFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-bad-"));
    const archivePath = path.join(dir, "corrupt.tgz");
    await fs.writeFile(archivePath, "not-a-valid-gzip-archive");
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      archivePath,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createPathTraversalFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-trav-"));
    const archivePath = path.join(dir, "traversal.tgz");
    await fs.writeFile(
      archivePath,
      buildRawTarballFixtureBytes([
        {
          name: "../escape.txt",
          content: TEXT_ENCODER.encode("escaped"),
        },
      ]),
    );
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      archivePath,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createSymlinkRejectedFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-sym-"));
    const archivePath = path.join(dir, "symlink.tgz");
    await fs.writeFile(
      archivePath,
      buildRawTarballFixtureBytes([
        {
          name: "evil-link",
          typeflag: "2",
          linkname: "/etc/passwd",
        },
      ]),
    );
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      archivePath,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createEntryCountExceededFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-cnt-"));
    const archivePath = path.join(dir, "three.tgz");
    await fs.writeFile(
      archivePath,
      buildRawTarballFixtureBytes([
        { name: "a.txt", content: TEXT_ENCODER.encode("a") },
        { name: "b.txt", content: TEXT_ENCODER.encode("b") },
        { name: "c.txt", content: TEXT_ENCODER.encode("c") },
      ]),
    );
    return {
      port: mustCreateAdapter({ allowedRoot: dir, maxEntryCount: 2 }),
      archivePath,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createArchiveSizeExceededFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-size-"));
    const archivePath = path.join(dir, "big.tgz");
    await fs.writeFile(
      archivePath,
      buildRawTarballFixtureBytes([
        { name: "big.txt", content: new Uint8Array(512).fill(65) },
      ]),
    );
    return {
      port: mustCreateAdapter({ allowedRoot: dir, maxEntryBytes: 64 }),
      archivePath,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
  createInvalidTargetRootFixture: async () => {
    const missingRoot = path.join(
      os.tmpdir(),
      `paynless-nta-missing-root-${Date.now()}`,
    );
    return {
      port: mustCreateAdapter({ allowedRoot: missingRoot }),
      archivePath: path.join(missingRoot, "a.tgz"),
      destinationDirPath: path.join(missingRoot, "dest"),
    };
  },
  createIoFailureFixture: async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-io-"));
    const archiveAsDir = path.join(dir, "not-a-file.tgz");
    await fs.mkdir(archiveAsDir, { recursive: true });
    return {
      port: mustCreateAdapter({ allowedRoot: dir }),
      sourceDirPath: path.join(dir, "does-not-exist"),
      archivePath: archiveAsDir,
      destinationDirPath: path.join(dir, "dest"),
      cleanup: async () => {
        await fs.rm(dir, { recursive: true, force: true });
      },
    };
  },
});

/**
 * Covers: REQ-M4-NTA-02, REQ-M4-NTA-03
 * Contract: PAX extended headers round-trip long (>100 char) relative paths deterministically.
 */
test("PAX extended headers round-trip long paths without external tar subprocesses", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-pax-"));
  try {
    const longDir = path.join(
      dir,
      "src",
      "segment-alpha-012345678901234567890123456789",
      "segment-beta-012345678901234567890123456789",
      "segment-gamma-012345678901234567890123456789",
    );
    await fs.mkdir(longDir, { recursive: true });
    const fileName = "very-long-declarative-payload-filename-0123456789.txt";
    await fs.writeFile(path.join(longDir, fileName), "pax-payload-content");

    const port = mustCreateAdapter({ allowedRoot: dir });
    const archivePath = path.join(dir, "long.tgz");
    const destDir = path.join(dir, "dest");

    const packed = await port.packDirectoryToTarball({
      sourceDirPath: path.join(dir, "src"),
      archivePath,
    });
    assert.equal(packed.ok, true);
    if (!packed.ok) return;
    assert.equal(packed.entryCount, 1);
    assert.equal((packed.entries[0]?.relativePath.length ?? 0) > 100, true);

    const listed = await port.listTarballEntries({ archivePath });
    assert.equal(listed.ok, true);
    if (listed.ok) {
      assert.deepEqual(listed.entries, packed.entries);
    }

    const unpacked = await port.unpackTarballToDirectory({
      archivePath,
      destinationDirPath: destDir,
    });
    assert.equal(unpacked.ok, true);
    if (unpacked.ok) {
      const rel = unpacked.entries[0]?.relativePath ?? "";
      const text = await fs.readFile(
        path.join(destDir, ...rel.split("/")),
        "utf8",
      );
      assert.equal(text, "pax-payload-content");
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M4-NTA-02, REQ-M4-NTA-03
 * Contract: hardlinks, special tar types, absolute/backslash/drive paths fail closed with zero destination mutations.
 */
test("hardlinks, special types, and unsafe entry paths fail closed with zero destination mutations", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-sec-"));
  try {
    const port = mustCreateAdapter({ allowedRoot: dir });
    const cases: ReadonlyArray<{
      readonly filename: string;
      readonly bytes: Uint8Array;
      readonly expected: "symlink-rejected" | "path-traversal";
    }> = [
      {
        filename: "hardlink.tgz",
        bytes: buildRawTarballFixtureBytes([
          { name: "ok.txt", content: TEXT_ENCODER.encode("ok") },
          { name: "hl", typeflag: "1", linkname: "ok.txt" },
        ]),
        expected: "symlink-rejected",
      },
      {
        filename: "fifo.tgz",
        bytes: buildRawTarballFixtureBytes([
          { name: "pipe-entry", typeflag: "6" },
        ]),
        expected: "symlink-rejected",
      },
      {
        filename: "abs.tgz",
        bytes: buildRawTarballFixtureBytes([
          { name: "/etc/passwd", content: TEXT_ENCODER.encode("x") },
        ]),
        expected: "path-traversal",
      },
      {
        filename: "backslash.tgz",
        bytes: buildRawTarballFixtureBytes([
          { name: "dir\\evil.txt", content: TEXT_ENCODER.encode("x") },
        ]),
        expected: "path-traversal",
      },
      {
        filename: "drive.tgz",
        bytes: buildRawTarballFixtureBytes([
          { name: "C:/evil.txt", content: TEXT_ENCODER.encode("x") },
        ]),
        expected: "path-traversal",
      },
    ];

    for (const item of cases) {
      const archivePath = path.join(dir, item.filename);
      const destDir = path.join(dir, `dest-${item.filename}`);
      await fs.writeFile(archivePath, item.bytes);

      const unpackRes = await port.unpackTarballToDirectory({
        archivePath,
        destinationDirPath: destDir,
      });
      assert.equal(unpackRes.ok, false);
      if (!unpackRes.ok) {
        assert.equal(unpackRes.disposition, item.expected);
        assert.equal(
          unpackRes.source instanceof NodeTarballArchiveMemberError,
          true,
        );
      }
      await assert.rejects(fs.access(destDir));
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M4-NTA-05, REQ-M4-NTA-02
 * Contract: InMemoryTelemetryCapture records timestamped spans and structured outcome events naming each governing bound setting.
 */
test("InMemoryTelemetryCapture verifies spans and governing-setting boundReached events", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-tel-"));
  let tick = 1_000;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      tick += 5;
      return tick;
    },
  });
  const guard = capture.arm({
    maxRecords: 128,
    targets: [NODE_TARBALL_TELEMETRY_TARGET],
  });

  try {
    const srcDir = path.join(dir, "src");
    await fs.mkdir(srcDir, { recursive: true });
    await fs.writeFile(path.join(srcDir, "a.txt"), "hello-world");
    await fs.writeFile(path.join(srcDir, "b.txt"), "second-file");

    const okArchive = path.join(dir, "ok.tgz");
    const okPort = mustCreateAdapter(
      { allowedRoot: dir },
      { telemetryObserver: capture },
    );
    const packOk = await okPort.packDirectoryToTarball({
      sourceDirPath: srcDir,
      archivePath: okArchive,
    });
    assert.equal(packOk.ok, true);

    const archiveCapPort = mustCreateAdapter(
      { allowedRoot: dir, maxArchiveBytes: 8 },
      { telemetryObserver: capture },
    );
    const archiveCapRes = await archiveCapPort.listTarballEntries({
      archivePath: okArchive,
    });
    assert.equal(archiveCapRes.ok, false);
    if (!archiveCapRes.ok) {
      assert.equal(archiveCapRes.disposition, "archive-size-exceeded");
      assert.equal(
        archiveCapRes.source instanceof NodeTarballArchiveMemberError,
        true,
      );
      if (archiveCapRes.source instanceof NodeTarballArchiveMemberError) {
        assert.equal(archiveCapRes.source.governingSetting, "maxArchiveBytes");
      }
    }

    const countCapPort = mustCreateAdapter(
      { allowedRoot: dir, maxEntryCount: 1 },
      { telemetryObserver: capture },
    );
    const countCapRes = await countCapPort.listTarballEntries({
      archivePath: okArchive,
    });
    assert.equal(countCapRes.ok, false);
    if (!countCapRes.ok) {
      assert.equal(countCapRes.disposition, "entry-count-exceeded");
    }

    const entryCapPort = mustCreateAdapter(
      { allowedRoot: dir, maxEntryBytes: 4 },
      { telemetryObserver: capture },
    );
    const entryCapRes = await entryCapPort.listTarballEntries({
      archivePath: okArchive,
    });
    assert.equal(entryCapRes.ok, false);
    if (!entryCapRes.ok) {
      assert.equal(entryCapRes.disposition, "archive-size-exceeded");
    }

    const totalCapPort = mustCreateAdapter(
      { allowedRoot: dir, maxTotalUncompressedBytes: 15 },
      { telemetryObserver: capture },
    );
    const totalCapRes = await totalCapPort.listTarballEntries({
      archivePath: okArchive,
    });
    assert.equal(totalCapRes.ok, false);
    if (!totalCapRes.ok) {
      assert.equal(totalCapRes.disposition, "archive-size-exceeded");
    }

    const snap = capture.snapshot();
    assert.equal(snap.armed, true);
    assert.equal(snap.spans.length, 5);
    for (const span of snap.spans) {
      assert.equal(span.fields["port"], NODE_TARBALL_PORT_IDENTIFIER);
      assert.equal(span.fields["allowedRoot"], dir);
      assert.equal((span.endedAtMs ?? 0) > span.startedAtMs, true);
      assert.equal(span.exitCount, 1);
    }

    const okEvent = snap.events.find(
      (e) => e.name === "nodeTarballArchiveAdapter.packDirectoryToTarball.ok",
    );
    assert.equal(okEvent?.fields["outcome"], "ok");

    const boundEvents = snap.events.filter(
      (e) =>
        e.name === "nodeTarballArchiveAdapter.listTarballEntries.boundReached",
    );
    const reportedSettings = boundEvents.map(
      (e) => e.fields["governingSetting"],
    );
    assert.deepEqual(reportedSettings, [
      "maxArchiveBytes",
      "maxEntryCount",
      "maxEntryBytes",
      "maxTotalUncompressedBytes",
    ]);
  } finally {
    guard.dispose();
    await fs.rm(dir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: factory and port operations return closed error arms on malformed inputs without throwing.
 */
test("factory and port operations guard malformed inputs without throwing", async () => {
  const badFactory = createNodeTarballArchiveAdapter(null);
  assert.equal(badFactory.ok, false);

  const badOptions = createNodeTarballArchiveAdapter(
    { allowedRoot: "/workspace/archives" },
    { telemetryObserver: {} as never },
  );
  assert.equal(badOptions.ok, false);

  const port = mustCreateAdapter({ allowedRoot: "/workspace/archives" });
  const badPack = await port.packDirectoryToTarball(null as never);
  assert.equal(badPack.ok, false);
  const badList = await port.listTarballEntries(null as never);
  assert.equal(badList.ok, false);
  const badUnpack = await port.unpackTarballToDirectory(null as never);
  assert.equal(badUnpack.ok, false);
});

/**
 * Covers: REQ-M4-NTA-02, REQ-M4-NTA-03
 * Contract: unpack confines every entry before any disk mutation so a later symlink collision causes zero partial writes.
 */
test("unpack fails closed with zero partial writes when a later entry collides with a pre-existing symlink", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nta-2pass-"));
  const outsideDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-nta-outside-"),
  );
  try {
    const destDir = path.join(dir, "dest");
    await fs.mkdir(destDir, { recursive: true });
    const symlinkTargetDir = path.join(destDir, "linked");
    await fs.symlink(
      outsideDir,
      symlinkTargetDir,
      process.platform === "win32" ? "junction" : "dir",
    );

    const archivePath = path.join(dir, "two-entries.tgz");
    await fs.writeFile(
      archivePath,
      buildRawTarballFixtureBytes([
        { name: "a-valid.txt", content: TEXT_ENCODER.encode("first") },
        { name: "linked/escape.txt", content: TEXT_ENCODER.encode("second") },
      ]),
    );

    const port = mustCreateAdapter({ allowedRoot: dir });
    const unpackRes = await port.unpackTarballToDirectory({
      archivePath,
      destinationDirPath: destDir,
    });
    assert.equal(unpackRes.ok, false);
    if (!unpackRes.ok) {
      assert.equal(unpackRes.disposition, "symlink-rejected");
    }

    await assert.rejects(fs.access(path.join(destDir, "a-valid.txt")));
    await assert.rejects(fs.access(path.join(outsideDir, "escape.txt")));
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
    await fs.rm(outsideDir, { recursive: true, force: true });
  }
});
