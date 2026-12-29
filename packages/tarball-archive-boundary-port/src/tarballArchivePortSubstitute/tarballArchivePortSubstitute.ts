/**
 * @module tarballArchivePortSubstitute
 * Stateful in-memory `TarballArchivePort` substitute and reusable `node --test`
 * `runTarballArchivePortContractSuite` contract runner over
 * {@link tarballArchiveTypes} and {@link tarballArchivePort}, exposed strictly
 * behind `/test-support`.
 *
 * This `/test-support`-only folder provides two test-support capabilities with
 * zero production exports and zero shared telemetry ownership in
 * `@paynless/tarball-archive-boundary-port`:
 *
 * - `createInMemoryTarballArchivePortSubstitute`: constructs a deterministic,
 *   stateful in-memory implementation of `TarballArchivePort` from
 *   {@link tarballArchivePort} in an explicit initial archive/directory state
 *   (declared `targetRoot`, positive bounded `maxArchiveBytes`,
 *   `maxEntryBytes`, `maxEntryCount`, and `maxTotalUncompressedBytes`, optional
 *   `evaluationContext`, seeded confined directories and `.tgz` archives
 *   including malformed, traversal, symlink/hardlink, and oversized test
 *   fixtures, and optional configured outer-edge refusal states for
 *   `io-failure` and `invalid-archive`). Exposing seeded archive fixtures and
 *   outer-edge refusal states at construction allows downstream pure-domain
 *   unit tests to exercise every typed failure disposition from
 *   {@link tarballArchiveTypes} with an opaque member `Error` source without
 *   touching the host filesystem or `node:zlib`. No mock concrete variant is
 *   ever added to any production selection type.
 * - `runTarballArchivePortContractSuite`: registers a reusable `node --test`
 *   contract suite verifying behavioral parity across the in-memory substitute
 *   and concrete adapters: declarative `.tgz` pack/list/unpack round-trips with
 *   deterministic sorted entry listings, strict `targetRoot` confinement,
 *   positive archive bounds (`maxArchiveBytes`, `maxEntryBytes`,
 *   `maxEntryCount`, `maxTotalUncompressedBytes`), and fail-closed typed
 *   failure dispositions (`archive-not-found`, `invalid-archive`,
 *   `path-traversal`, `symlink-rejected`, `entry-count-exceeded`,
 *   `archive-size-exceeded`, `invalid-target-root`, `io-failure`) with opaque
 *   member `Error` source preservation. The family package runs this suite over
 *   the in-memory substitute, and concrete adapter packages run the same suite
 *   over their adapters against disposable real `.tgz` fixtures on disk.
 *
 * Requirements:
 * - `REQ-M4-TA-04`
 *
 * Branches (`createInMemoryTarballArchivePortSubstitute`):
 * - `BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE`: Condition: initial substitute
 *   configuration has an invalid `targetRoot` (empty, relative, NUL-containing,
 *   or traversal-containing), non-positive or non-safe-integer archive bounds
 *   (`maxArchiveBytes`, `maxEntryBytes`, `maxEntryCount`,
 *   `maxTotalUncompressedBytes`), or a seeded directory or archive path
 *   escaping `targetRoot`. Decision: constructor validates target root,
 *   positive archive bounds, and seeded paths against boundary types from
 *   {@link tarballArchiveTypes} and {@link tarballArchivePort}. Dependency:
 *   none. Outcome: returns a typed failure outcome (`invalid-target-root` or
 *   `path-traversal` disposition with opaque member `Error` source).
 * - `BRANCH-SUBSTITUTE-INITIALIZED`: Condition: initial substitute
 *   configuration carries a valid `targetRoot`, positive bounded archive
 *   limits, confined seeded directories/archives, and optional outer-edge
 *   refusal states, with zero host OS calls. Decision: constructor snapshots
 *   the seeded state and refusal configuration into an isolated in-memory
 *   store. Dependency: none. Outcome: returns a stateful in-memory
 *   `TarballArchivePort` substitute implementing {@link tarballArchivePort}.
 *
 * Branches (`substitute.packDirectoryToTarball`):
 * - `BRANCH-PACK-OUTER-REFUSAL`: Condition: substitute is configured with an
 *   outer-edge refusal matching `packDirectoryToTarball`. Decision: configured
 *   refusal interceptor short-circuits before reading directory state.
 *   Dependency: none. Outcome: resolves with typed failure outcome matching the
 *   configured disposition from {@link tarballArchiveTypes} and an opaque
 *   `Error` source.
 * - `BRANCH-PACK-INVALID-OR-ESCAPED-PATH`: Condition: `sourceDirPath` or
 *   `archivePath` is invalid, absolute outside `targetRoot`, contains `..`
 *   traversal, or an entry inside `sourceDirPath` escapes confinement.
 *   Decision: confinement validator checks paths before packing. Dependency:
 *   none. Outcome: resolves with typed failure outcome (`invalid-target-root`
 *   or `path-traversal` disposition with opaque `Error` source).
 * - `BRANCH-PACK-SYMLINK-OR-BOUND-VIOLATION`: Condition: source directory
 *   contains a symlink/hardlink/special entry, or packing exceeds
 *   `maxEntryCount`, `maxEntryBytes`, `maxTotalUncompressedBytes`, or
 *   `maxArchiveBytes`. Decision: fail-closed entry and bound checks reject the
 *   operation before storing the archive. Dependency: none. Outcome: resolves
 *   with typed failure outcome (`symlink-rejected`, `entry-count-exceeded`, or
 *   `archive-size-exceeded` disposition with opaque `Error` source).
 * - `BRANCH-PACK-SUCCESS`: Condition: confined source directory contains only
 *   regular files within all positive bounds and `archivePath` is confined.
 *   Decision: stores deterministic archive snapshot in memory and sorts entry
 *   metadata. Dependency: none. Outcome: resolves with pack output object from
 *   {@link tarballArchiveTypes}.
 *
 * Branches (`substitute.listTarballEntries`):
 * - `BRANCH-LIST-OUTER-REFUSAL`: Condition: substitute is configured with an
 *   outer-edge refusal matching `listTarballEntries`. Decision: configured
 *   refusal interceptor short-circuits before reading archive state.
 *   Dependency: none. Outcome: resolves with typed failure outcome matching the
 *   configured disposition from {@link tarballArchiveTypes} and an opaque
 *   `Error` source.
 * - `BRANCH-LIST-MISSING-OR-INVALID-ARCHIVE`: Condition: `archivePath` escapes
 *   `targetRoot`, does not exist, or holds a malformed archive payload.
 *   Decision: confinement and archive validity checks fail closed. Dependency:
 *   none. Outcome: resolves with typed failure outcome (`path-traversal`,
 *   `invalid-target-root`, `archive-not-found`, or `invalid-archive`
 *   disposition with opaque `Error` source).
 * - `BRANCH-LIST-ENTRY-OR-BOUND-VIOLATION`: Condition: archive contains a
 *   traversal (`..`) or absolute entry path, a symlink/hardlink/special entry,
 *   or violates `maxArchiveBytes`, `maxEntryCount`, `maxEntryBytes`, or
 *   `maxTotalUncompressedBytes`. Decision: fail-closed entry and bound checks
 *   reject the archive. Dependency: none. Outcome: resolves with typed failure
 *   outcome (`path-traversal`, `symlink-rejected`, `entry-count-exceeded`, or
 *   `archive-size-exceeded` disposition with opaque `Error` source).
 * - `BRANCH-LIST-SUCCESS`: Condition: confined archive is valid and all entries
 *   are confined regular files within positive bounds. Decision: returns
 *   deterministically sorted entry descriptors without mutating state.
 *   Dependency: none. Outcome: resolves with list output object from
 *   {@link tarballArchiveTypes}.
 *
 * Branches (`substitute.unpackTarballToDirectory`):
 * - `BRANCH-UNPACK-OUTER-REFUSAL`: Condition: substitute is configured with an
 *   outer-edge refusal matching `unpackTarballToDirectory`. Decision:
 *   configured refusal interceptor short-circuits before unpacking. Dependency:
 *   none. Outcome: resolves with typed failure outcome matching the configured
 *   disposition from {@link tarballArchiveTypes} and an opaque `Error` source.
 * - `BRANCH-UNPACK-MISSING-OR-INVALID-ARCHIVE`: Condition: `archivePath` or
 *   `destinationDirPath` escapes `targetRoot`, archive does not exist, or
 *   archive payload is malformed. Decision: confinement and archive validity
 *   checks fail closed with zero destination mutations. Dependency: none.
 *   Outcome: resolves with typed failure outcome (`path-traversal`,
 *   `invalid-target-root`, `archive-not-found`, or `invalid-archive`
 *   disposition with opaque `Error` source).
 * - `BRANCH-UNPACK-ENTRY-OR-BOUND-VIOLATION`: Condition: any archive entry
 *   attempts `..` traversal or uses an absolute path, is a symlink/hardlink or
 *   special entry, or archive/entries exceed `maxArchiveBytes`,
 *   `maxEntryCount`, `maxEntryBytes`, or `maxTotalUncompressedBytes`. Decision:
 *   all entries and bounds are validated fail-closed before mutating
 *   destination directory state. Dependency: none. Outcome: resolves with typed
 *   failure outcome (`path-traversal`, `symlink-rejected`,
 *   `entry-count-exceeded`, or `archive-size-exceeded` disposition with opaque
 *   `Error` source) and zero mutations to destination directory.
 * - `BRANCH-UNPACK-SUCCESS`: Condition: confined archive is valid and every
 *   entry is a confined regular file within all positive bounds. Decision:
 *   writes extracted regular files into the confined in-memory destination
 *   directory. Dependency: none. Outcome: resolves with unpack output object
 *   from {@link tarballArchiveTypes}.
 *
 * Branches (`runTarballArchivePortContractSuite`):
 * - `BRANCH-CONTRACT-SUITE-VERIFY`: Condition: invoked with a
 *   `TarballArchivePort` fixture factory set covering valid declarative `.tgz`
 *   pack/list/unpack round-trips, missing archive, malformed archive, `..`
 *   traversal and absolute entry paths, symlink/hardlink rejection, entry count
 *   bound exceeded, entry/total/archive size bound exceeded, invalid target
 *   root, and optional `io-failure` fixtures. Decision: registers deterministic
 *   `node --test` subtests asserting `packDirectoryToTarball`,
 *   `listTarballEntries`, `unpackTarballToDirectory`, `targetRoot` confinement,
 *   positive archive bounds, and fail-closed typed refusal dispositions with
 *   opaque `Error` source preservation. Dependency: invokes each operation of
 *   the supplied `TarballArchivePort` instances from
 *   {@link tarballArchivePort}. Outcome: passes all registered `node --test`
 *   contract assertions for a conforming port or fails the specific subtest
 *   whose contract invariant is violated.
 */

import type { TarballArchivePort } from "../tarballArchivePort/tarballArchivePort.interface.ts";
import {
  isTarballArchiveBounds,
  isTarballListEntriesInput,
  isTarballPackDirectoryInput,
  isTarballUnpackToDirectoryInput,
} from "../tarballArchiveTypes/tarballArchiveTypes.guard.ts";
import type {
  TarballArchiveBounds,
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
} from "../tarballArchiveTypes/tarballArchiveTypes.interface.ts";
import { isInMemoryTarballArchivePortSubstituteConfig } from "./tarballArchivePortSubstitute.guard.ts";
import type {
  CreateInMemoryTarballArchivePortSubstituteFn,
  InMemoryTarballArchivePortSubstituteConfig,
  InMemoryTarballArchivePortSubstituteOutcome,
} from "./tarballArchivePortSubstitute.interface.ts";
import {
  cloneOuterEdgeRefusal,
  cloneStoredEntry,
  confinePath,
  createFailure,
  findMatchingRefusal,
  isConfinedTargetRoot,
  normalizePosixSlashes,
  validateEntriesAndBounds,
  type StoredArchive,
  type StoredEntry,
} from "./tarballArchivePortSubstituteHelpers.ts";

/**
 * Constructs a deterministic, stateful in-memory `TarballArchivePort`
 * substitute in an explicit initial archive/directory state.
 *
 * Covers: `REQ-M4-TA-04`
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-TA-04
 * import { createInMemoryTarballArchivePortSubstitute } from "@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support";
 *
 * const outcome = createInMemoryTarballArchivePortSubstitute({
 *   targetRoot: "/workspace/target-repo",
 *   maxArchiveBytes: 65_536,
 *   maxEntryBytes: 16_384,
 *   maxEntryCount: 64,
 *   maxTotalUncompressedBytes: 65_536,
 *   directories: [
 *     {
 *       dirPath: "/workspace/target-repo/payload",
 *       entries: [
 *         {
 *           relativePath: "README.md",
 *           content: new TextEncoder().encode("# Paynless\n"),
 *         },
 *       ],
 *     },
 *   ],
 * });
 * if (outcome.ok) {
 *   const packed = await outcome.port.packDirectoryToTarball({
 *     sourceDirPath: "/workspace/target-repo/payload",
 *     archivePath: "/workspace/target-repo/out/payload.tgz",
 *   });
 *   console.assert(packed.ok && packed.entryCount === 1);
 * }
 * ```
 */
export const createInMemoryTarballArchivePortSubstitute: CreateInMemoryTarballArchivePortSubstituteFn =
  (
    config: InMemoryTarballArchivePortSubstituteConfig,
  ): InMemoryTarballArchivePortSubstituteOutcome => {
    if (!isInMemoryTarballArchivePortSubstituteConfig(config)) {
      return createFailure(
        "invalid-target-root",
        "Invalid InMemoryTarballArchivePortSubstituteConfig",
      );
    }
    if (!isConfinedTargetRoot(config.targetRoot)) {
      return createFailure("invalid-target-root", "Invalid targetRoot");
    }
    const bounds: TarballArchiveBounds = Object.freeze({
      maxArchiveBytes: config.maxArchiveBytes,
      maxEntryBytes: config.maxEntryBytes,
      maxEntryCount: config.maxEntryCount,
      maxTotalUncompressedBytes: config.maxTotalUncompressedBytes,
    });
    if (!isTarballArchiveBounds(bounds)) {
      return createFailure("invalid-target-root", "Invalid archive bounds");
    }

    const normalizedRoot = normalizePosixSlashes(config.targetRoot);
    const directoryStore = new Map<string, readonly StoredEntry[]>();
    const archiveStore = new Map<string, StoredArchive>();

    for (const dir of config.directories ?? []) {
      const confined = confinePath(normalizedRoot, dir.dirPath);
      if (!confined.ok) return confined;
      directoryStore.set(
        confined.key,
        Object.freeze(dir.entries.map(cloneStoredEntry)),
      );
    }

    for (const archive of config.archives ?? []) {
      const confined = confinePath(normalizedRoot, archive.archivePath);
      if (!confined.ok) return confined;
      const clonedEntries = Object.freeze(
        (archive.entries ?? []).map(cloneStoredEntry),
      );
      const computedBytes = clonedEntries.reduce(
        (sum, entry) => sum + entry.content.byteLength,
        0,
      );
      archiveStore.set(
        confined.key,
        Object.freeze({
          malformed: archive.malformed === true,
          archiveByteLength:
            archive.archiveByteLength ??
            Math.max(1, computedBytes + clonedEntries.length * 64),
          entries: clonedEntries,
        }),
      );
    }

    const snapRefusals = Object.freeze(
      (config.outerEdgeRefusals ?? []).map(cloneOuterEdgeRefusal),
    );

    const port: TarballArchivePort = Object.freeze({
      targetRoot: config.targetRoot,
      maxArchiveBytes: bounds.maxArchiveBytes,
      maxEntryBytes: bounds.maxEntryBytes,
      maxEntryCount: bounds.maxEntryCount,
      maxTotalUncompressedBytes: bounds.maxTotalUncompressedBytes,
      ...(config.evaluationContext !== undefined
        ? { evaluationContext: config.evaluationContext }
        : {}),
      packDirectoryToTarball: async (
        input: TarballPackDirectoryInput,
      ): Promise<TarballPackDirectoryOutcome> => {
        if (!isTarballPackDirectoryInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid TarballPackDirectoryInput",
          );
        }
        const refusal = findMatchingRefusal(
          snapRefusals,
          "packDirectoryToTarball",
        );
        if (refusal !== undefined) return refusal;

        const sourceConfined = confinePath(normalizedRoot, input.sourceDirPath);
        if (!sourceConfined.ok) return sourceConfined;
        const archiveConfined = confinePath(normalizedRoot, input.archivePath);
        if (!archiveConfined.ok) return archiveConfined;

        const dirEntries = directoryStore.get(sourceConfined.key);
        if (dirEntries === undefined) {
          return createFailure(
            "io-failure",
            `Source directory not found: ${input.sourceDirPath}`,
          );
        }
        const estimatedBytes = Math.max(
          1,
          dirEntries.reduce((sum, entry) => sum + entry.content.byteLength, 0) +
            dirEntries.length * 64,
        );
        const validated = validateEntriesAndBounds(
          dirEntries,
          estimatedBytes,
          bounds,
        );
        if (!validated.ok) return validated;

        archiveStore.set(
          archiveConfined.key,
          Object.freeze({
            malformed: false,
            archiveByteLength: estimatedBytes,
            entries: validated.normalizedEntries,
          }),
        );
        return Object.freeze({
          ok: true as const,
          archivePath: input.archivePath,
          archiveByteLength: estimatedBytes,
          entryCount: validated.descriptors.length,
          totalUncompressedBytes: validated.totalUncompressedBytes,
          entries: validated.descriptors,
        });
      },
      listTarballEntries: async (
        input: TarballListEntriesInput,
      ): Promise<TarballListEntriesOutcome> => {
        if (!isTarballListEntriesInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid TarballListEntriesInput",
          );
        }
        const refusal = findMatchingRefusal(snapRefusals, "listTarballEntries");
        if (refusal !== undefined) return refusal;

        const archiveConfined = confinePath(normalizedRoot, input.archivePath);
        if (!archiveConfined.ok) return archiveConfined;

        const archive = archiveStore.get(archiveConfined.key);
        if (archive === undefined) {
          return createFailure(
            "archive-not-found",
            `Archive not found: ${input.archivePath}`,
          );
        }
        if (archive.malformed) {
          return createFailure(
            "invalid-archive",
            `Archive payload is malformed: ${input.archivePath}`,
          );
        }
        const validated = validateEntriesAndBounds(
          archive.entries,
          archive.archiveByteLength,
          bounds,
        );
        if (!validated.ok) return validated;

        return Object.freeze({
          ok: true as const,
          archivePath: input.archivePath,
          archiveByteLength: archive.archiveByteLength,
          entryCount: validated.descriptors.length,
          totalUncompressedBytes: validated.totalUncompressedBytes,
          entries: validated.descriptors,
        });
      },
      unpackTarballToDirectory: async (
        input: TarballUnpackToDirectoryInput,
      ): Promise<TarballUnpackToDirectoryOutcome> => {
        if (!isTarballUnpackToDirectoryInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid TarballUnpackToDirectoryInput",
          );
        }
        const refusal = findMatchingRefusal(
          snapRefusals,
          "unpackTarballToDirectory",
        );
        if (refusal !== undefined) return refusal;

        const archiveConfined = confinePath(normalizedRoot, input.archivePath);
        if (!archiveConfined.ok) return archiveConfined;
        const destConfined = confinePath(
          normalizedRoot,
          input.destinationDirPath,
        );
        if (!destConfined.ok) return destConfined;

        const archive = archiveStore.get(archiveConfined.key);
        if (archive === undefined) {
          return createFailure(
            "archive-not-found",
            `Archive not found: ${input.archivePath}`,
          );
        }
        if (archive.malformed) {
          return createFailure(
            "invalid-archive",
            `Archive payload is malformed: ${input.archivePath}`,
          );
        }
        const validated = validateEntriesAndBounds(
          archive.entries,
          archive.archiveByteLength,
          bounds,
        );
        if (!validated.ok) return validated;

        directoryStore.set(destConfined.key, validated.normalizedEntries);
        return Object.freeze({
          ok: true as const,
          destinationDirPath: input.destinationDirPath,
          entryCount: validated.descriptors.length,
          totalUncompressedBytes: validated.totalUncompressedBytes,
          entries: validated.descriptors,
        });
      },
    });

    return Object.freeze({ ok: true as const, port });
  };

export { runTarballArchivePortContractSuite } from "./tarballArchivePortContractSuite.ts";

export {
  TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  TARBALL_ARCHIVE_SEED_ENTRY_KINDS,
} from "./tarballArchivePortSubstitute.interface.ts";

export {
  isInMemoryTarballArchiveOuterEdgeRefusal,
  isInMemoryTarballArchivePortSubstituteConfig,
  isInMemoryTarballArchivePortSubstituteOutcome,
  isInMemoryTarballArchivePortSubstituteOutput,
  isInMemoryTarballSeedArchive,
  isInMemoryTarballSeedDirectory,
  isInMemoryTarballSeedEntry,
  isTarballArchiveOuterEdgeRefusalDisposition,
  isTarballArchivePortContractFixture,
  isTarballArchivePortContractSuiteInput,
  isTarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.guard.ts";

export type {
  CreateInMemoryTarballArchivePortSubstituteFn,
  InMemoryTarballArchiveOuterEdgeRefusal,
  InMemoryTarballArchivePortSubstituteConfig,
  InMemoryTarballArchivePortSubstituteOutcome,
  InMemoryTarballArchivePortSubstituteOutput,
  InMemoryTarballSeedArchive,
  InMemoryTarballSeedDirectory,
  InMemoryTarballSeedEntry,
  RunTarballArchivePortContractSuiteFn,
  TarballArchiveOuterEdgeRefusalDisposition,
  TarballArchivePortContractFixture,
  TarballArchivePortContractFixtureCleanupFn,
  TarballArchivePortContractFixtureFactoryFn,
  TarballArchivePortContractReadUnpackedFileFn,
  TarballArchivePortContractSuiteInput,
  TarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.interface.ts";
