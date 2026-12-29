/**
 * @module filesystemPortSubstitute
 * Stateful in-memory `FilesystemPort` substitute and reusable `node --test`
 * `runFilesystemPortContractSuite` contract runner over {@link filesystemTypes}
 * and {@link filesystemPort}, exposed strictly behind `/test-support`.
 *
 * This `/test-support`-only folder provides two test-support capabilities with zero
 * production exports and zero shared telemetry ownership in
 * `@paynless/filesystem-boundary-port`:
 *
 * - `createInMemoryFilesystemPortSubstitute`: constructs a deterministic, stateful
 *   in-memory implementation of `FilesystemPort` from {@link filesystemPort} in an
 *   explicit initial service state (declared target root, bounded `maxFileBytes` limit,
 *   seeded directory tree, and optional configured outer-edge refusal states for
 *   `permission-denied` and `io-error`). Exposing outer-edge refusal states at
 *   construction allows downstream pure-domain unit tests to exercise every typed
 *   failure disposition from {@link filesystemTypes} with an opaque member error source
 *   without host OS permissions or fault injection. No mock concrete variant is ever
 *   added to any production selection type.
 * - `runFilesystemPortContractSuite`: registers a reusable `node --test` contract suite
 *   verifying every response, typed refusal disposition (`not-found`, `path-escape`,
 *   `permission-denied`, `io-error`, `invalid-path`) with opaque member error source
 *   preservation, LF normalization, default `chmodReadonly: false` and explicit opt-in
 *   `chmodReadonly: true` write behavior, target-root confinement (`..` traversal,
 *   absolute escapes, and symlink escapes), `maxFileBytes` size-bound enforcement before
 *   buffering, existence/stat inspection, recursive directory listing, file deletion,
 *   and empty managed-directory pruning (never removing the target root itself). The
 *   family package runs this suite over the in-memory substitute, and concrete adapter
 *   packages run the same suite over their adapters against deterministic fixtures.
 *
 * Requirements:
 * - `REQ-M1-FS-04`
 *
 * Branches (`createInMemoryFilesystemPortSubstitute`):
 * - `BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE`: Condition: initial substitute
 *   configuration has an invalid target root, non-positive or non-finite `maxFileBytes`
 *   bound, or a seeded entry escaping the declared target root. Decision: constructor
 *   validates target root, `maxFileBytes`, and seeded paths against target-root
 *   confinement from {@link filesystemPort} and boundary types from
 *   {@link filesystemTypes}. Dependency: none. Outcome: returns a typed failure outcome
 *   (`invalid-path` or `path-escape` disposition with opaque member error source).
 * - `BRANCH-SUBSTITUTE-INITIALIZED`: Condition: initial substitute configuration carries
 *   a valid target root, positive bounded `maxFileBytes`, confined seeded tree, and
 *   optional outer-edge refusal states (`permission-denied`, `io-error`). Decision:
 *   constructor snapshots the seeded in-memory tree and refusal configuration without
 *   host OS calls. Dependency: none. Outcome: returns a stateful in-memory
 *   `FilesystemPort` substitute implementing {@link filesystemPort}.
 *
 * Branches (`substitute.readText` and `substitute.readBinary`):
 * - `BRANCH-READ-INVALID-OR-ESCAPED-PATH`: Condition: requested path is syntactically
 *   invalid, traverses above the target root via `..`, is an absolute escape, or
 *   resolves through a symlink outside the declared target root. Decision: target-root
 *   confinement check refuses the path before reading in-memory state. Dependency: none.
 *   Outcome: resolves with typed failure outcome (`invalid-path` or `path-escape`
 *   disposition with opaque member error source).
 * - `BRANCH-READ-OUTER-REFUSAL`: Condition: substitute is configured in an outer-edge
 *   refusal state (`permission-denied` or `io-error`) matching the read operation.
 *   Decision: configured refusal interceptor short-circuits before payload access.
 *   Dependency: none. Outcome: resolves with typed failure outcome (`permission-denied`
 *   or `io-error` disposition with opaque member error source).
 * - `BRANCH-READ-NOT-FOUND`: Condition: confined path does not exist in the in-memory
 *   tree or targets a directory rather than a file. Decision: in-memory lookup finds no
 *   readable file entry. Dependency: none. Outcome: resolves with typed failure outcome
 *   (`not-found` disposition with opaque member error source).
 * - `BRANCH-READ-EXCEEDS-SIZE-BOUND`: Condition: stored file byte length exceeds the
 *   declared `maxFileBytes` limit. Decision: size-bound guard refuses the read before
 *   buffering payload bytes. Dependency: none. Outcome: resolves with typed failure
 *   outcome (`io-error` disposition with opaque member error source).
 * - `BRANCH-READ-SUCCESS`: Condition: confined file exists within `maxFileBytes` and no
 *   outer-edge refusal applies. Decision: returns LF-normalized UTF-8 text for
 *   `readText` or raw bounded bytes for `readBinary`. Dependency: none. Outcome:
 *   resolves with the read output object from {@link filesystemTypes}.
 *
 * Branches (`substitute.writeTextAtomic`):
 * - `BRANCH-WRITE-INVALID-OR-ESCAPED-PATH`: Condition: target path is invalid, traverses
 *   via `..`, is an absolute escape, or resolves through a symlink outside the declared
 *   target root. Decision: target-root confinement check refuses the write before
 *   mutating state. Dependency: none. Outcome: resolves with typed failure outcome
 *   (`invalid-path` or `path-escape` disposition with opaque member error source),
 *   leaving in-memory state unchanged.
 * - `BRANCH-WRITE-OUTER-REFUSAL-OR-READONLY`: Condition: substitute is configured in an
 *   outer-edge refusal state (`permission-denied` or `io-error`), or the existing target
 *   file is marked `readonly` from a prior opt-in `chmodReadonly: true` write. Decision:
 *   refusal and readonly guards block mutation before updating the in-memory entry.
 *   Dependency: none. Outcome: resolves with typed failure outcome (`permission-denied`
 *   or `io-error` disposition with opaque member error source), leaving in-memory state
 *   unchanged.
 * - `BRANCH-WRITE-EXCEEDS-SIZE-BOUND`: Condition: LF-normalized payload byte length
 *   exceeds the declared `maxFileBytes` limit. Decision: size-bound guard refuses the
 *   write before committing to in-memory state. Dependency: none. Outcome: resolves with
 *   typed failure outcome (`io-error` disposition with opaque member error source),
 *   leaving in-memory state unchanged.
 * - `BRANCH-WRITE-ATOMIC-SUCCESS`: Condition: confined path, payload within
 *   `maxFileBytes`, writable target, and no outer-edge refusal. Decision: normalizes
 *   line endings to LF, ensures parent directories exist beneath the target root,
 *   replaces the file entry atomically, and records `readonly` metadata from write
 *   options (`chmodReadonly` defaulting to `false`). Dependency: none. Outcome: resolves
 *   with the write output object from {@link filesystemTypes}.
 *
 * Branches (`substitute.exists`, `substitute.stat`, and `substitute.listDirectoryRecursive`):
 * - `BRANCH-INSPECT-INVALID-OR-ESCAPED-PATH`: Condition: inspected path is invalid or
 *   escapes the declared target root via `..`, absolute path, or symlink. Decision:
 *   target-root confinement check refuses the path. Dependency: none. Outcome: resolves
 *   with typed failure outcome (`invalid-path` or `path-escape` disposition with opaque
 *   member error source).
 * - `BRANCH-INSPECT-OUTER-REFUSAL`: Condition: substitute is configured in an outer-edge
 *   refusal state (`permission-denied` or `io-error`) for the inspection operation.
 *   Decision: refusal interceptor short-circuits before state lookup. Dependency: none.
 *   Outcome: resolves with typed failure outcome (`permission-denied` or `io-error`
 *   disposition with opaque member error source).
 * - `BRANCH-INSPECT-NOT-FOUND`: Condition: confined path does not exist in the in-memory
 *   tree. Decision: `exists` reports absence; `stat` and `listDirectoryRecursive` fail
 *   closed on missing entry. Dependency: none. Outcome: `exists` resolves with absence
 *   output; `stat` and `listDirectoryRecursive` resolve with typed failure outcome
 *   (`not-found` disposition with opaque member error source).
 * - `BRANCH-INSPECT-SUCCESS`: Condition: confined path exists and no outer-edge refusal
 *   applies. Decision: reads current in-memory entry metadata (including byte size and
 *   `readonly` state) or collects deterministically sorted relative descendant paths
 *   beneath the directory. Dependency: none. Outcome: resolves with the inspection or
 *   directory-listing output object from {@link filesystemTypes}.
 *
 * Branches (`substitute.deleteFile` and `substitute.pruneEmptyDirectories`):
 * - `BRANCH-MUTATE-INVALID-OR-ESCAPED-PATH`: Condition: target path is invalid or
 *   escapes the declared target root via `..`, absolute path, or symlink. Decision:
 *   target-root confinement check refuses the mutation before modifying state.
 *   Dependency: none. Outcome: resolves with typed failure outcome (`invalid-path` or
 *   `path-escape` disposition with opaque member error source), leaving in-memory state
 *   unchanged.
 * - `BRANCH-MUTATE-OUTER-REFUSAL`: Condition: substitute is configured in an outer-edge
 *   refusal state (`permission-denied` or `io-error`) for the deletion or prune
 *   operation. Decision: refusal interceptor short-circuits before modifying state.
 *   Dependency: none. Outcome: resolves with typed failure outcome (`permission-denied`
 *   or `io-error` disposition with opaque member error source), leaving in-memory state
 *   unchanged.
 * - `BRANCH-DELETE-NOT-FOUND`: Condition: `deleteFile` targets a confined path that does
 *   not exist as a file. Decision: in-memory lookup finds no file entry to remove.
 *   Dependency: none. Outcome: resolves with typed failure outcome (`not-found`
 *   disposition with opaque member error source).
 * - `BRANCH-DELETE-SUCCESS`: Condition: `deleteFile` targets an existing confined file
 *   and no outer-edge refusal applies. Decision: removes the file entry from the
 *   in-memory tree. Dependency: none. Outcome: resolves with the delete output object
 *   from {@link filesystemTypes}.
 * - `BRANCH-PRUNE-EMPTY-DIRS-SUCCESS`: Condition: `pruneEmptyDirectories` targets a
 *   confined directory beneath the declared target root and no outer-edge refusal
 *   applies. Decision: removes empty descendant directories bottom-up strictly beneath
 *   the target root, preserving non-empty directories and never removing the target root
 *   itself. Dependency: none. Outcome: resolves with the prune output object from
 *   {@link filesystemTypes}.
 *
 * Branches (`runFilesystemPortContractSuite`):
 * - `BRANCH-CONTRACT-SUITE-VERIFY`: Condition: invoked with a `FilesystemPort` factory
 *   (producing either the in-memory substitute or a concrete adapter bound to a
 *   deterministic fixture target root) and optional outer-edge refusal fixture factories.
 *   Decision: registers deterministic `node --test` subtests asserting LF text and
 *   bounded binary reads, atomic LF writes with `chmodReadonly: false` default and
 *   explicit `chmodReadonly: true` opt-in, existence/stat inspection, recursive
 *   directory listing, file deletion, empty managed-directory pruning preserving the
 *   target root, target-root confinement (`..`, absolute, and symlink escapes producing
 *   `path-escape`), `maxFileBytes` size-bound refusal before buffering, missing-entry
 *   `not-found` outcomes, and configured `permission-denied` / `io-error` outcomes with
 *   opaque member error sources. Dependency: invokes each operation of the supplied
 *   `FilesystemPort` instance from {@link filesystemPort}. Outcome: passes all
 *   registered `node --test` contract assertions for a conforming port or fails the
 *   specific subtest whose contract invariant is violated.
 */

import type {
  FilesystemPort,
  FilesystemPortOperationName,
} from "../filesystemPort/filesystemPort.interface.ts";
import { DEFAULT_FILESYSTEM_WRITE_OPTIONS } from "../filesystemTypes/filesystemTypes.ts";
import type {
  CreateInMemoryFilesystemPortSubstituteFn,
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemPortSubstituteConfig,
  InMemoryFilesystemPortSubstituteOutcome,
} from "./filesystemPortSubstitute.interface.ts";
import {
  compareCodeUnits,
  ensureParents,
  makeFailure,
  matchOuterRefusal,
  normalizeLf,
  normalizeTargetRoot,
  resolveConfinedSegments,
  resolvePathWithSymlinks,
  type PathResolution,
} from "./inMemoryFilesystemPath.ts";

interface StoredFileEntry {
  readonly bytes: Uint8Array;
  readonly readonly: boolean;
}

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();

/**
 * Constructs a deterministic, stateful in-memory `FilesystemPort` substitute
 * in an explicit initial service state (declared `targetRoot`, bounded
 * `maxFileBytes`, seeded tree, and optional outer-edge refusal states).
 *
 * Covers: `REQ-M1-FS-04`
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-FS-04
 * import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
 *
 * const outcome = createInMemoryFilesystemPortSubstitute({
 *   targetRoot: "/workspace/target-repo",
 *   maxFileBytes: 4096,
 *   entries: [
 *     { kind: "text-file", relativePath: "docs/readme.md", content: "# Hi\r\n" },
 *   ],
 * });
 * if (outcome.ok) {
 *   const read = await outcome.port.readText({ relativePath: "docs/readme.md" });
 *   console.assert(read.ok && read.content === "# Hi\n");
 * }
 * ```
 */
export const createInMemoryFilesystemPortSubstitute: CreateInMemoryFilesystemPortSubstituteFn =
  (
    config: InMemoryFilesystemPortSubstituteConfig,
  ): InMemoryFilesystemPortSubstituteOutcome => {
    const targetRoot = normalizeTargetRoot(config.targetRoot);
    if (targetRoot === null) {
      return makeFailure(
        "invalid-path",
        config.targetRoot,
        "targetRoot must be a valid absolute path with no NUL bytes or traversal segments",
      );
    }
    if (
      typeof config.maxFileBytes !== "number" ||
      !Number.isSafeInteger(config.maxFileBytes) ||
      config.maxFileBytes <= 0
    ) {
      return makeFailure(
        "invalid-path",
        config.targetRoot,
        "maxFileBytes must be a positive finite safe integer",
      );
    }

    const files = new Map<string, StoredFileEntry>();
    const dirs = new Set<string>();
    const symlinks = new Map<string, string>();
    const refusals: readonly InMemoryFilesystemOuterEdgeRefusal[] = [
      ...(config.outerEdgeRefusals ?? []),
    ];

    for (const entry of config.entries ?? []) {
      const resolved = resolveConfinedSegments(entry.relativePath);
      if (!resolved.ok) {
        return resolved;
      }
      const canonical = resolved.segments.join("/");
      if (canonical === "") {
        return makeFailure(
          "invalid-path",
          entry.relativePath,
          "seeded entry path cannot target the root directory itself",
        );
      }
      ensureParents(canonical, dirs);
      switch (entry.kind) {
        case "text-file": {
          const bytes = TEXT_ENCODER.encode(normalizeLf(entry.content));
          files.set(canonical, { bytes, readonly: entry.readonly ?? false });
          continue;
        }
        case "binary-file": {
          files.set(canonical, {
            bytes: new Uint8Array(entry.bytes),
            readonly: entry.readonly ?? false,
          });
          continue;
        }
        case "directory": {
          dirs.add(canonical);
          continue;
        }
        case "symlink": {
          symlinks.set(canonical, entry.linkTarget);
          continue;
        }
      }
      const unreachableEntry: never = entry;
      return makeFailure(
        "invalid-path",
        canonical,
        `unsupported seed entry: ${String(unreachableEntry)}`,
      );
    }

    const { maxFileBytes } = config;
    const resolveAndCheck = (
      operation: FilesystemPortOperationName,
      rawPath: string,
    ): PathResolution => {
      const resolved = resolvePathWithSymlinks(rawPath, targetRoot, symlinks);
      if (!resolved.ok) {
        return resolved;
      }
      const refusal = matchOuterRefusal(
        refusals,
        operation,
        resolved.canonical,
        rawPath,
      );
      return refusal ?? resolved;
    };

    const port: FilesystemPort = {
      targetRoot,
      maxFileBytes,
      ...(config.evaluationContext !== undefined
        ? { evaluationContext: config.evaluationContext }
        : {}),
      readText: async (input) => {
        const checked = resolveAndCheck("readText", input.relativePath);
        if (!checked.ok) return checked;
        const entry = files.get(checked.canonical);
        if (entry === undefined) {
          return makeFailure(
            "not-found",
            input.relativePath,
            "file not found beneath targetRoot",
          );
        }
        if (entry.bytes.byteLength > maxFileBytes) {
          return makeFailure(
            "io-error",
            input.relativePath,
            "file exceeds declared maxFileBytes bound",
          );
        }
        const content = normalizeLf(TEXT_DECODER.decode(entry.bytes));
        return {
          ok: true,
          relativePath: input.relativePath,
          content,
          byteLength: TEXT_ENCODER.encode(content).byteLength,
        };
      },
      readBinary: async (input) => {
        const checked = resolveAndCheck("readBinary", input.relativePath);
        if (!checked.ok) return checked;
        const entry = files.get(checked.canonical);
        if (entry === undefined) {
          return makeFailure(
            "not-found",
            input.relativePath,
            "file not found beneath targetRoot",
          );
        }
        if (entry.bytes.byteLength > maxFileBytes) {
          return makeFailure(
            "io-error",
            input.relativePath,
            "file exceeds declared maxFileBytes bound",
          );
        }
        const copy = new Uint8Array(entry.bytes);
        return {
          ok: true,
          relativePath: input.relativePath,
          bytes: copy,
          byteLength: copy.byteLength,
        };
      },
      writeTextAtomic: async (input) => {
        const checked = resolveAndCheck("writeTextAtomic", input.relativePath);
        if (!checked.ok) return checked;
        if (checked.canonical === "" || dirs.has(checked.canonical)) {
          return makeFailure(
            "invalid-path",
            input.relativePath,
            "cannot write text file over a directory",
          );
        }
        const existing = files.get(checked.canonical);
        if (existing?.readonly) {
          return makeFailure(
            "permission-denied",
            input.relativePath,
            "target file is marked readonly",
          );
        }
        const normalized = normalizeLf(input.content);
        const bytes = TEXT_ENCODER.encode(normalized);
        if (bytes.byteLength > maxFileBytes) {
          return makeFailure(
            "io-error",
            input.relativePath,
            "payload exceeds declared maxFileBytes bound",
          );
        }
        const readonlyFlag =
          input.options?.chmodReadonly ??
          DEFAULT_FILESYSTEM_WRITE_OPTIONS.chmodReadonly;
        ensureParents(checked.canonical, dirs);
        files.set(checked.canonical, { bytes, readonly: readonlyFlag });
        return {
          ok: true,
          relativePath: input.relativePath,
          byteLength: bytes.byteLength,
          readonly: readonlyFlag,
        };
      },
      exists: async (input) => {
        const checked = resolveAndCheck("exists", input.relativePath);
        if (!checked.ok) return checked;
        const present =
          checked.canonical === "" ||
          files.has(checked.canonical) ||
          dirs.has(checked.canonical);
        return { ok: true, relativePath: input.relativePath, exists: present };
      },
      stat: async (input) => {
        const checked = resolveAndCheck("stat", input.relativePath);
        if (!checked.ok) return checked;
        const fileEntry = files.get(checked.canonical);
        if (fileEntry !== undefined) {
          return {
            ok: true,
            relativePath: input.relativePath,
            kind: "file",
            byteLength: fileEntry.bytes.byteLength,
            readonly: fileEntry.readonly,
          };
        }
        if (checked.canonical === "" || dirs.has(checked.canonical)) {
          return {
            ok: true,
            relativePath: input.relativePath,
            kind: "directory",
            byteLength: 0,
            readonly: false,
          };
        }
        return makeFailure(
          "not-found",
          input.relativePath,
          "entry not found beneath targetRoot",
        );
      },
      listDirectoryRecursive: async (input) => {
        const checked = resolveAndCheck(
          "listDirectoryRecursive",
          input.relativePath,
        );
        if (!checked.ok) return checked;
        if (checked.canonical !== "" && !dirs.has(checked.canonical)) {
          return makeFailure(
            "not-found",
            input.relativePath,
            "directory not found beneath targetRoot",
          );
        }
        const prefix = checked.canonical === "" ? "" : `${checked.canonical}/`;
        const entries = new Set<string>();
        for (const p of [...files.keys(), ...dirs]) {
          if (prefix === "" ? p.length > 0 : p.startsWith(prefix)) {
            entries.add(p);
          }
        }
        return {
          ok: true,
          relativePath: input.relativePath,
          entries: [...entries].sort(compareCodeUnits),
        };
      },
      deleteFile: async (input) => {
        const checked = resolveAndCheck("deleteFile", input.relativePath);
        if (!checked.ok) return checked;
        if (!files.has(checked.canonical)) {
          return makeFailure(
            "not-found",
            input.relativePath,
            "file not found beneath targetRoot",
          );
        }
        files.delete(checked.canonical);
        return { ok: true, relativePath: input.relativePath, deleted: true };
      },
      pruneEmptyDirectories: async (input) => {
        const checked = resolveAndCheck(
          "pruneEmptyDirectories",
          input.relativePath,
        );
        if (!checked.ok) return checked;
        if (checked.canonical !== "" && !dirs.has(checked.canonical)) {
          return makeFailure(
            "not-found",
            input.relativePath,
            "directory not found beneath targetRoot",
          );
        }
        const prefix = checked.canonical === "" ? "" : `${checked.canonical}/`;
        const pruned: string[] = [];
        let changed = true;
        while (changed) {
          changed = false;
          const candidates = [...dirs]
            .filter(
              (dir) =>
                dir.length > 0 &&
                (prefix === "" ||
                  dir === checked.canonical ||
                  dir.startsWith(prefix)),
            )
            .sort((a, b) => b.split("/").length - a.split("/").length);
          for (const dir of candidates) {
            const childPrefix = `${dir}/`;
            const hasChildFile = [...files.keys()].some((f) =>
              f.startsWith(childPrefix),
            );
            const hasChildDir = [...dirs].some((d) =>
              d.startsWith(childPrefix),
            );
            const hasChildLink = [...symlinks.keys()].some((s) =>
              s.startsWith(childPrefix),
            );
            if (!hasChildFile && !hasChildDir && !hasChildLink) {
              dirs.delete(dir);
              pruned.push(dir);
              changed = true;
            }
          }
        }
        pruned.sort(compareCodeUnits);
        return {
          ok: true,
          relativePath: input.relativePath,
          prunedDirectories: pruned,
        };
      },
    };

    return { ok: true, port };
  };

export { runFilesystemPortContractSuite } from "./filesystemPortContractSuite.ts";

export {
  FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS,
} from "./filesystemPortSubstitute.interface.ts";

export {
  isFilesystemOuterEdgeRefusalDisposition,
  isFilesystemPortContractFixture,
  isFilesystemPortContractSuiteInput,
  isInMemoryFilesystemOuterEdgeRefusal,
  isInMemoryFilesystemPortSubstituteConfig,
  isInMemoryFilesystemPortSubstituteOutcome,
  isInMemoryFilesystemPortSubstituteOutput,
  isInMemoryFilesystemSeedBinaryFileEntry,
  isInMemoryFilesystemSeedDirectoryEntry,
  isInMemoryFilesystemSeedEntry,
  isInMemoryFilesystemSeedEntryKind,
  isInMemoryFilesystemSeedSymlinkEntry,
  isInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.guard.ts";

export type {
  CreateInMemoryFilesystemPortSubstituteFn,
  FilesystemOuterEdgeRefusalDisposition,
  FilesystemPortContractFixture,
  FilesystemPortContractFixtureCleanupFn,
  FilesystemPortContractFixtureFactoryFn,
  FilesystemPortContractSuiteInput,
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemPortSubstituteConfig,
  InMemoryFilesystemPortSubstituteOutcome,
  InMemoryFilesystemPortSubstituteOutput,
  InMemoryFilesystemSeedBinaryFileEntry,
  InMemoryFilesystemSeedDirectoryEntry,
  InMemoryFilesystemSeedEntry,
  InMemoryFilesystemSeedEntryKind,
  InMemoryFilesystemSeedSymlinkEntry,
  InMemoryFilesystemSeedTextFileEntry,
  RunFilesystemPortContractSuiteFn,
} from "./filesystemPortSubstitute.interface.ts";
