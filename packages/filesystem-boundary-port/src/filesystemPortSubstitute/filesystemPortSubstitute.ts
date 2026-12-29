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
