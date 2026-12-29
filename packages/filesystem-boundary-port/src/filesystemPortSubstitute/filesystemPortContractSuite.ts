import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type {
  FilesystemPortContractFixture,
  FilesystemPortContractSuiteInput,
  RunFilesystemPortContractSuiteFn,
} from "./filesystemPortSubstitute.interface.ts";

const TEXT_DECODER = new TextDecoder();

async function withFixture(
  factory: () =>
    Promise<FilesystemPortContractFixture> | FilesystemPortContractFixture,
  body: (fixture: FilesystemPortContractFixture) => Promise<void>,
): Promise<void> {
  const fixture = await factory();
  try {
    await body(fixture);
  } finally {
    await fixture.cleanup?.();
  }
}

/**
 * Registers the reusable `node --test` contract suite verifying every
 * `FilesystemPort` response, typed failure disposition, LF normalization,
 * default `chmodReadonly: false` and explicit `chmodReadonly: true` write
 * behavior, target-root confinement, `maxFileBytes` enforcement, inspection,
 * deletion, and empty managed-directory pruning.
 *
 * Covers: `REQ-M1-FS-04`
 */
export const runFilesystemPortContractSuite: RunFilesystemPortContractSuiteFn =
  (input: FilesystemPortContractSuiteInput): void => {
    describe(input.suiteName, () => {
      test("atomic LF write defaults chmodReadonly to false and reads back LF text and binary", async () => {
        await withFixture(input.createPort, async ({ port }) => {
          const write = await port.writeTextAtomic({
            relativePath: "docs/sample.md",
            content: "alpha\r\nbeta\r\n",
          });
          assert.equal(write.ok, true);
          if (!write.ok) return;
          assert.equal(write.readonly, false);
          assert.equal(write.byteLength, 11);

          const text = await port.readText({ relativePath: "docs/sample.md" });
          assert.equal(text.ok, true);
          if (text.ok) {
            assert.equal(text.content, "alpha\nbeta\n");
            assert.equal(text.byteLength, 11);
          }

          const bin = await port.readBinary({ relativePath: "docs/sample.md" });
          assert.equal(bin.ok, true);
          if (bin.ok) {
            assert.equal(bin.byteLength, 11);
            assert.equal(TEXT_DECODER.decode(bin.bytes), "alpha\nbeta\n");
          }

          const info = await port.stat({ relativePath: "docs/sample.md" });
          assert.equal(info.ok, true);
          if (info.ok) {
            assert.equal(info.kind, "file");
            assert.equal(info.readonly, false);
            assert.equal(info.byteLength, 11);
          }
        });
      });

      test("opt-in chmodReadonly: true marks file readonly and blocks overwrite", async () => {
        await withFixture(input.createPort, async ({ port }) => {
          const write = await port.writeTextAtomic({
            relativePath: "docs/readonly.md",
            content: "immutable\n",
            options: { chmodReadonly: true },
          });
          assert.equal(write.ok, true);
          if (write.ok) assert.equal(write.readonly, true);

          const overwrite = await port.writeTextAtomic({
            relativePath: "docs/readonly.md",
            content: "changed\n",
          });
          assert.equal(overwrite.ok, false);
          if (!overwrite.ok) {
            assert.equal(overwrite.disposition, "permission-denied");
            assert.equal(overwrite.source instanceof Error, true);
          }
        });
      });

      test("exists, stat, listDirectoryRecursive, deleteFile, and pruneEmptyDirectories preserve targetRoot", async () => {
        await withFixture(input.createPort, async ({ port }) => {
          await port.writeTextAtomic({
            relativePath: "tree/b.md",
            content: "b\n",
          });
          await port.writeTextAtomic({
            relativePath: "tree/nested/a.md",
            content: "a\n",
          });

          const missingExists = await port.exists({
            relativePath: "tree/absent.md",
          });
          assert.equal(
            missingExists.ok && missingExists.exists === false,
            true,
          );
          const missingStat = await port.stat({
            relativePath: "tree/absent.md",
          });
          assert.equal(
            !missingStat.ok &&
              missingStat.disposition === "not-found" &&
              missingStat.source instanceof Error,
            true,
          );

          const listed = await port.listDirectoryRecursive({
            relativePath: "tree",
          });
          assert.equal(listed.ok, true);
          if (listed.ok) {
            assert.deepEqual(
              [...listed.entries],
              ["tree/b.md", "tree/nested", "tree/nested/a.md"],
            );
          }

          const del = await port.deleteFile({
            relativePath: "tree/nested/a.md",
          });
          assert.equal(del.ok && del.deleted === true, true);
          const delMissing = await port.deleteFile({
            relativePath: "tree/nested/a.md",
          });
          assert.equal(
            !delMissing.ok &&
              delMissing.disposition === "not-found" &&
              delMissing.source instanceof Error,
            true,
          );

          const pruned = await port.pruneEmptyDirectories({
            relativePath: "tree",
          });
          assert.equal(pruned.ok, true);
          if (pruned.ok) {
            assert.deepEqual([...pruned.prunedDirectories], ["tree/nested"]);
          }
          const rootExists = await port.exists({ relativePath: "." });
          assert.equal(rootExists.ok && rootExists.exists === true, true);
        });
      });

      test("target-root confinement refuses traversal, absolute, invalid, and symlink escape paths", async () => {
        await withFixture(
          input.createPort,
          async ({ port, symlinkEscapePath }) => {
            for (const badPath of ["../escape.md", "/etc/passwd"]) {
              const res = await port.readText({ relativePath: badPath });
              assert.equal(
                !res.ok &&
                  res.disposition === "path-escape" &&
                  res.source instanceof Error,
                true,
              );
            }
            const invalid = await port.readText({ relativePath: "" });
            assert.equal(
              !invalid.ok &&
                invalid.disposition === "invalid-path" &&
                invalid.source instanceof Error,
              true,
            );
            if (symlinkEscapePath !== undefined) {
              const sym = await port.readText({
                relativePath: symlinkEscapePath,
              });
              assert.equal(
                !sym.ok &&
                  sym.disposition === "path-escape" &&
                  sym.source instanceof Error,
                true,
              );
            }
          },
        );
      });

      test("maxFileBytes size bound refuses oversized writes and oversized reads", async () => {
        await withFixture(
          input.createPort,
          async ({ port, oversizedFilePath }) => {
            const overWrite = await port.writeTextAtomic({
              relativePath: "docs/over.txt",
              content: "x".repeat(port.maxFileBytes + 1),
            });
            assert.equal(
              !overWrite.ok &&
                overWrite.disposition === "io-error" &&
                overWrite.source instanceof Error,
              true,
            );
            if (oversizedFilePath !== undefined) {
              const overRead = await port.readBinary({
                relativePath: oversizedFilePath,
              });
              assert.equal(
                !overRead.ok &&
                  overRead.disposition === "io-error" &&
                  overRead.source instanceof Error,
                true,
              );
            }
          },
        );
      });

      if (input.createPermissionDeniedPort !== undefined) {
        const factory = input.createPermissionDeniedPort;
        test("configured outer-edge permission-denied fixture returns permission-denied with Error source", async () => {
          await withFixture(factory, async ({ port }) => {
            const res = await port.readText({ relativePath: "docs/denied.md" });
            assert.equal(
              !res.ok &&
                res.disposition === "permission-denied" &&
                res.source instanceof Error,
              true,
            );
          });
        });
      }

      if (input.createIoErrorPort !== undefined) {
        const factory = input.createIoErrorPort;
        test("configured outer-edge io-error fixture returns io-error with Error source", async () => {
          await withFixture(factory, async ({ port }) => {
            const res = await port.readText({ relativePath: "docs/io.md" });
            assert.equal(
              !res.ok &&
                res.disposition === "io-error" &&
                res.source instanceof Error,
              true,
            );
          });
        });
      }
    });
  };
