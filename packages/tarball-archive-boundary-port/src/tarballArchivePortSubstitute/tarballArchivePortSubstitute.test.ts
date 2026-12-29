import assert from "node:assert/strict";
import { test } from "node:test";
import { isTarballArchivePort } from "../tarballArchivePort/tarballArchivePort.ts";
import { isTarballArchiveFailure } from "../tarballArchiveTypes/tarballArchiveTypes.ts";
import {
  buildInMemoryTarballArchiveOuterEdgeRefusal,
  buildInMemoryTarballArchivePortSubstituteConfig,
} from "./tarballArchivePortSubstitute.mock.ts";
import {
  TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  createInMemoryTarballArchivePortSubstitute,
  isTarballArchiveOuterEdgeRefusalDisposition,
  runTarballArchivePortContractSuite,
} from "./tarballArchivePortSubstitute.ts";

const ENCODER = new TextEncoder();

/**
 * Covers: REQ-M4-TA-04
 * Contract: TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS declares the exact two outer-edge refusal dispositions.
 */
test("TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS declares two unique dispositions", () => {
  const unique = new Set(TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS);
  assert.equal(unique.size, 2);
  assert.deepEqual(
    [...TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS],
    ["io-failure", "invalid-archive"],
  );
  assert.equal(
    TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS.every((d) =>
      isTarballArchiveOuterEdgeRefusalDisposition(d),
    ),
    true,
  );
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE
 * Contract: createInMemoryTarballArchivePortSubstitute rejects invalid targetRoot, invalid bounds, and escaped seed paths.
 */
test("createInMemoryTarballArchivePortSubstitute rejects invalid initial states", () => {
  const invalidRootConfigs = [
    buildInMemoryTarballArchivePortSubstituteConfig({ targetRoot: "" }),
    buildInMemoryTarballArchivePortSubstituteConfig({
      targetRoot: "relative/path",
    }),
    buildInMemoryTarballArchivePortSubstituteConfig({
      targetRoot: "/workspace/bad\0root",
    }),
    buildInMemoryTarballArchivePortSubstituteConfig({
      targetRoot: "/workspace/../escape",
    }),
    buildInMemoryTarballArchivePortSubstituteConfig({ maxArchiveBytes: 0 }),
    buildInMemoryTarballArchivePortSubstituteConfig({ maxEntryBytes: -1 }),
    buildInMemoryTarballArchivePortSubstituteConfig({ maxEntryCount: 1.5 }),
    buildInMemoryTarballArchivePortSubstituteConfig({
      maxTotalUncompressedBytes: Number.POSITIVE_INFINITY,
    }),
  ];

  for (const config of invalidRootConfigs) {
    const outcome = createInMemoryTarballArchivePortSubstitute(config);
    assert.equal(outcome.ok, false);
    assert.equal(isTarballArchiveFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
      assert.equal(outcome.source instanceof Error, true);
    }
  }

  const escapedSeedConfigs = [
    buildInMemoryTarballArchivePortSubstituteConfig({
      directories: [{ dirPath: "/outside/repo", entries: [] }],
    }),
    buildInMemoryTarballArchivePortSubstituteConfig({
      archives: [{ archivePath: "/workspace/target-repo/../escape.tgz" }],
    }),
  ];

  for (const config of escapedSeedConfigs) {
    const outcome = createInMemoryTarballArchivePortSubstitute(config);
    assert.equal(outcome.ok, false);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "path-traversal");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE
 * Contract: guard-on-entry on constructor and all three methods rejects malformed runtime inputs without throwing TypeError.
 */
test("guard-on-entry rejects malformed runtime config and method inputs without throwing", async () => {
  const malformedValues: unknown[] = [null, undefined, "bad", 42, []];
  for (const malformed of malformedValues) {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      malformed as never,
    );
    assert.equal(outcome.ok, false);
    assert.equal(isTarballArchiveFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
    }
  }

  const init = createInMemoryTarballArchivePortSubstitute(
    buildInMemoryTarballArchivePortSubstituteConfig(),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;

  const outcomes = [
    await init.port.packDirectoryToTarball(null as never),
    await init.port.packDirectoryToTarball(undefined as never),
    await init.port.packDirectoryToTarball({
      sourceDirPath: "",
      archivePath: "/workspace/target-repo/a.tgz",
    }),
    await init.port.listTarballEntries(null as never),
    await init.port.listTarballEntries({ archivePath: "" }),
    await init.port.unpackTarballToDirectory(null as never),
    await init.port.unpackTarballToDirectory({
      archivePath: "/workspace/target-repo/a.tgz",
      destinationDirPath: "",
    }),
  ];

  for (const outcome of outcomes) {
    assert.equal(outcome.ok, false);
    assert.equal(isTarballArchiveFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-target-root");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-SUBSTITUTE-INITIALIZED, BRANCH-PACK-SUCCESS, BRANCH-LIST-SUCCESS, BRANCH-UNPACK-SUCCESS
 * Contract: seeded arrays and Uint8Array payloads are deep-cloned on construction so post-construction caller mutation cannot alter internal state.
 */
test("substitute deep-clones seeded arrays and Uint8Arrays against post-construction mutation", async () => {
  const mutableBytes = ENCODER.encode("immutable-content");
  const mutableEntries = [
    { relativePath: "docs/z.md", content: mutableBytes },
    { relativePath: "docs/a.md", content: ENCODER.encode("alpha") },
  ];
  const mutableDirs = [
    { dirPath: "/workspace/target-repo/src", entries: mutableEntries },
  ];

  const init = createInMemoryTarballArchivePortSubstitute(
    buildInMemoryTarballArchivePortSubstituteConfig({
      directories: mutableDirs,
    }),
  );
  mutableBytes.fill(0);
  mutableEntries.push({
    relativePath: "docs/mutated.md",
    content: ENCODER.encode("mutated"),
  });
  mutableDirs.pop();

  assert.equal(init.ok, true);
  if (!init.ok) return;
  assert.equal(isTarballArchivePort(init.port), true);

  const packed = await init.port.packDirectoryToTarball({
    sourceDirPath: "/workspace/target-repo/src",
    archivePath: "/workspace/target-repo/out/payload.tgz",
  });
  assert.equal(packed.ok, true);
  if (!packed.ok) return;
  assert.deepEqual(
    packed.entries.map((entry) => ({ ...entry })),
    [
      { relativePath: "docs/a.md", byteLength: 5 },
      { relativePath: "docs/z.md", byteLength: 17 },
    ],
  );
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-PACK-OUTER-REFUSAL, BRANCH-LIST-OUTER-REFUSAL, BRANCH-UNPACK-OUTER-REFUSAL
 * Contract: configured per-operation outer-edge refusals short-circuit all three operations.
 */
test("configured per-operation outer-edge refusals short-circuit pack, list, and unpack", async () => {
  const init = createInMemoryTarballArchivePortSubstitute(
    buildInMemoryTarballArchivePortSubstituteConfig({
      outerEdgeRefusals: [
        buildInMemoryTarballArchiveOuterEdgeRefusal({
          disposition: "io-failure",
          operation: "packDirectoryToTarball",
          message: "pack io failure",
        }),
        buildInMemoryTarballArchiveOuterEdgeRefusal({
          disposition: "invalid-archive",
          operation: "listTarballEntries",
          message: "list invalid archive",
        }),
        buildInMemoryTarballArchiveOuterEdgeRefusal({
          disposition: "io-failure",
          operation: "unpackTarballToDirectory",
          message: "unpack io failure",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;

  const pack = await init.port.packDirectoryToTarball({
    sourceDirPath: "/workspace/target-repo/payload",
    archivePath: "/workspace/target-repo/out/payload.tgz",
  });
  const list = await init.port.listTarballEntries({
    archivePath: "/workspace/target-repo/out/payload.tgz",
  });
  const unpack = await init.port.unpackTarballToDirectory({
    archivePath: "/workspace/target-repo/out/payload.tgz",
    destinationDirPath: "/workspace/target-repo/dest",
  });

  assert.equal(pack.ok, false);
  if (!pack.ok) assert.equal(pack.disposition, "io-failure");
  assert.equal(list.ok, false);
  if (!list.ok) assert.equal(list.disposition, "invalid-archive");
  assert.equal(unpack.ok, false);
  if (!unpack.ok) assert.equal(unpack.disposition, "io-failure");
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-PACK-INVALID-OR-ESCAPED-PATH, BRANCH-PACK-SYMLINK-OR-BOUND-VIOLATION
 * Contract: packDirectoryToTarball fails closed on escaped paths, symlinks, and positive bound violations.
 */
test("packDirectoryToTarball fails closed on traversal, symlink, and bound violations", async () => {
  const init = createInMemoryTarballArchivePortSubstitute(
    buildInMemoryTarballArchivePortSubstituteConfig({
      maxEntryCount: 1,
      maxEntryBytes: 10,
      maxTotalUncompressedBytes: 10,
      directories: [
        {
          dirPath: "/workspace/target-repo/symlink-dir",
          entries: [{ relativePath: "link.md", kind: "symlink" }],
        },
        {
          dirPath: "/workspace/target-repo/too-many-dir",
          entries: [
            { relativePath: "a.md", content: ENCODER.encode("a") },
            { relativePath: "b.md", content: ENCODER.encode("b") },
          ],
        },
        {
          dirPath: "/workspace/target-repo/too-large-dir",
          entries: [
            { relativePath: "big.md", content: ENCODER.encode("01234567890") },
          ],
        },
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;

  const escaped = await init.port.packDirectoryToTarball({
    sourceDirPath: "/outside/dir",
    archivePath: "/workspace/target-repo/out.tgz",
  });
  assert.equal(escaped.ok, false);
  if (!escaped.ok) assert.equal(escaped.disposition, "path-traversal");

  const symlinked = await init.port.packDirectoryToTarball({
    sourceDirPath: "/workspace/target-repo/symlink-dir",
    archivePath: "/workspace/target-repo/out.tgz",
  });
  assert.equal(symlinked.ok, false);
  if (!symlinked.ok) assert.equal(symlinked.disposition, "symlink-rejected");

  const tooMany = await init.port.packDirectoryToTarball({
    sourceDirPath: "/workspace/target-repo/too-many-dir",
    archivePath: "/workspace/target-repo/out.tgz",
  });
  assert.equal(tooMany.ok, false);
  if (!tooMany.ok) assert.equal(tooMany.disposition, "entry-count-exceeded");

  const tooLarge = await init.port.packDirectoryToTarball({
    sourceDirPath: "/workspace/target-repo/too-large-dir",
    archivePath: "/workspace/target-repo/out.tgz",
  });
  assert.equal(tooLarge.ok, false);
  if (!tooLarge.ok) assert.equal(tooLarge.disposition, "archive-size-exceeded");
});

/**
 * Covers: REQ-M4-TA-04, BRANCH-CONTRACT-SUITE-VERIFY
 * Contract: runTarballArchivePortContractSuite verifies round-trip and all fail-closed refusal dispositions against the stateful in-memory substitute.
 */
runTarballArchivePortContractSuite({
  suiteName: "in-memory TarballArchivePort substitute contract suite",
  createRoundTripFixture: () => {
    const contentA = ENCODER.encode("# Alpha\n");
    const contentB = ENCODER.encode("# Zeta\n");
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/roundtrip",
        directories: [
          {
            dirPath: "/workspace/roundtrip/payload",
            entries: [
              { relativePath: "docs/z.md", content: contentB },
              { relativePath: "docs/a.md", content: contentA },
            ],
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      sourceDirPath: "/workspace/roundtrip/payload",
      archivePath: "/workspace/roundtrip/out/payload.tgz",
      destinationDirPath: "/workspace/roundtrip/extracted",
      expectedEntries: [
        { relativePath: "docs/a.md", byteLength: contentA.byteLength },
        { relativePath: "docs/z.md", byteLength: contentB.byteLength },
      ],
    };
  },
  createMissingArchiveFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/missing",
        archives: [],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/missing/does-not-exist.tgz",
      destinationDirPath: "/workspace/missing/extracted",
    };
  },
  createInvalidArchiveFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/malformed",
        archives: [
          {
            archivePath: "/workspace/malformed/corrupt.tgz",
            malformed: true,
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/malformed/corrupt.tgz",
      destinationDirPath: "/workspace/malformed/extracted",
    };
  },
  createPathTraversalFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/traversal",
        archives: [
          {
            archivePath: "/workspace/traversal/evil.tgz",
            entries: [
              {
                relativePath: "../escape.txt",
                content: ENCODER.encode("escape"),
              },
            ],
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/traversal/evil.tgz",
      destinationDirPath: "/workspace/traversal/extracted",
    };
  },
  createSymlinkRejectedFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/symlink",
        archives: [
          {
            archivePath: "/workspace/symlink/link.tgz",
            entries: [{ relativePath: "docs/link.md", kind: "symlink" }],
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/symlink/link.tgz",
      destinationDirPath: "/workspace/symlink/extracted",
    };
  },
  createEntryCountExceededFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/entry-count",
        maxEntryCount: 1,
        archives: [
          {
            archivePath: "/workspace/entry-count/many.tgz",
            entries: [
              { relativePath: "a.md", content: ENCODER.encode("a") },
              { relativePath: "b.md", content: ENCODER.encode("b") },
            ],
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/entry-count/many.tgz",
      destinationDirPath: "/workspace/entry-count/extracted",
    };
  },
  createArchiveSizeExceededFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/archive-size",
        maxArchiveBytes: 64,
        archives: [
          {
            archivePath: "/workspace/archive-size/oversized.tgz",
            archiveByteLength: 1024,
            entries: [{ relativePath: "a.md", content: ENCODER.encode("a") }],
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/archive-size/oversized.tgz",
      destinationDirPath: "/workspace/archive-size/extracted",
    };
  },
  createInvalidTargetRootFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/invalid-path",
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      archivePath: "/workspace/invalid-path/bad\0name.tgz",
      destinationDirPath: "/workspace/invalid-path/extracted",
    };
  },
  createIoFailureFixture: () => {
    const outcome = createInMemoryTarballArchivePortSubstitute(
      buildInMemoryTarballArchivePortSubstituteConfig({
        targetRoot: "/workspace/io-fail",
        outerEdgeRefusals: [
          {
            disposition: "io-failure",
            message: "configured io-failure refusal",
          },
        ],
      }),
    );
    if (!outcome.ok) throw outcome.source;
    return {
      port: outcome.port,
      sourceDirPath: "/workspace/io-fail/payload",
      archivePath: "/workspace/io-fail/out.tgz",
      destinationDirPath: "/workspace/io-fail/extracted",
    };
  },
});
