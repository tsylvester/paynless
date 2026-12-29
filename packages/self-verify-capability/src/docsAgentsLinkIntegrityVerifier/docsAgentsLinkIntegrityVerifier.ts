/**
 * @module docsAgentsLinkIntegrityVerifier
 * Package-internal (omitted from package `exports`) pure read-only
 * deterministic verifier of `docs/agents/**` markdown intra-repository
 * relative link integrity over {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * This folder imports `StandardsCorpusPort` and `FilesystemPort`, performs
 * zero direct OS calls, has zero runtime third-party npm dependencies,
 * mutates no files on disk, and declares no CLI exit codes; it returns
 * structured pass or fail-closed violation outcomes defined in
 * {@link selfVerifyTypes}.
 *
 * Folder dependencies: {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-SVC-04`
 *
 * Branches (`verifyDocsAgentsLinkIntegrity`):
 * - `BRANCH-CORPUS-LIST-FAILURE`: Condition: `StandardsCorpusPort.getInventory`
 *   supplies the `docs/agents/` corpus root prefix and
 *   `FilesystemPort.listDirectoryRecursive` returns a `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`) for that root.
 *   Decision: fails closed immediately without partial link verification,
 *   recording a typed finding naming the corpus root path, the
 *   `FilesystemFailure` disposition, and the opaque member `Error` source.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} carrying the offending corpus-root finding.
 * - `BRANCH-EMPTY-CORPUS-MARKDOWN-LIST`: Condition:
 *   `FilesystemPort.listDirectoryRecursive` succeeds for the `docs/agents/`
 *   corpus root, and filtering the deterministically sorted descendant paths
 *   for markdown files (`*.md`, case-insensitive extension) yields zero files.
 *   Decision: fails closed because a conformant Paynless `docs/agents/**`
 *   standards corpus cannot contain zero markdown documents, recording a typed
 *   finding naming the corpus root path.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} carrying the empty-corpus violation finding.
 * - `BRANCH-MARKDOWN-READ-FAILURE`: Condition: while scanning the
 *   deterministically sorted markdown file paths beneath `docs/agents/`,
 *   `FilesystemPort.readText` returns a `FilesystemFailure` (`not-found`,
 *   `path-escape`, `permission-denied`, `io-error`, or `invalid-path`,
 *   including `maxFileBytes` bound refusals) for a markdown file.
 *   Decision: records a typed finding naming the offending markdown file path,
 *   the `FilesystemFailure` disposition, and the opaque member `Error` source,
 *   and continues scanning remaining markdown files so every defect is
 *   reported in one deterministic pass.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: accumulates the unreadable-file finding into the fail-closed
 *   verification outcome from {@link selfVerifyTypes}.
 * - `BRANCH-SKIP-NON-INTRA-REPO-LINKS`: Condition: a markdown file read via
 *   `FilesystemPort.readText` contains fenced code blocks, inline code spans,
 *   external URI links (such as `http:`, `https:`, `mailto:`, or `file:`), or
 *   pure same-file fragment anchors (`#section`).
 *   Decision: excludes fenced code blocks and inline code spans before link
 *   extraction, skips external URI schemes and pure same-file `#fragment`
 *   anchors (rationale: `REQ-M2-SVC-04` checks intra-repository relative
 *   markdown links purely offline without false positives from code examples),
 *   and strips trailing `#fragment` and `?query` suffixes from relative link
 *   targets prior to path normalization.
 *   Dependency: none.
 *   Outcome: yields the deterministically ordered list of intra-repository
 *   relative link targets for the markdown file.
 * - `BRANCH-LINK-TARGET-ESCAPE-OR-IO-FAILURE`: Condition: normalizing an
 *   extracted intra-repository relative link target against the containing
 *   markdown file's directory escapes the declared target root (for example,
 *   via parent-directory `..` traversal above the repository root), or
 *   `FilesystemPort.exists` returns a `FilesystemFailure` (`path-escape`,
 *   `invalid-path`, `permission-denied`, or `io-error`).
 *   Decision: fails closed on that link by recording a typed broken-link
 *   finding naming both the offending source markdown file path and the broken
 *   link target (together with any `FilesystemFailure` disposition and opaque
 *   member `Error` source), while continuing to verify remaining links and
 *   files so every violation is reported.
 *   Dependency: `FilesystemPort.exists`.
 *   Outcome: accumulates the broken-link finding into the fail-closed
 *   verification outcome from {@link selfVerifyTypes}.
 * - `BRANCH-BROKEN-RELATIVE-LINK`: Condition: an extracted intra-repository
 *   relative link normalizes within the target root and
 *   `FilesystemPort.exists` returns `{ ok: true, exists: false }`.
 *   Decision: records a typed broken-link finding naming both the offending
 *   source markdown file path and the broken link target (raw target and
 *   resolved repository-relative path), continuing across all remaining links
 *   and markdown files so every offending file and broken link target is
 *   enumerated deterministically.
 *   Dependency: `FilesystemPort.exists`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} listing every offending file and broken link
 *   target in deterministic sorted order.
 * - `BRANCH-ALL-LINKS-VALID`: Condition: `FilesystemPort.listDirectoryRecursive`
 *   succeeds with at least one markdown file under `docs/agents/`, every
 *   markdown file succeeds under `FilesystemPort.readText`, and every
 *   extracted intra-repository relative markdown link resolves within the
 *   target root and returns `{ ok: true, exists: true }` from
 *   `FilesystemPort.exists`.
 *   Decision: confirms all intra-repository relative links across
 *   `docs/agents/**` resolve to existing targets with zero violations and zero
 *   disk mutations.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`, `FilesystemPort.readText`,
 *   `FilesystemPort.exists`.
 *   Outcome: returns a pass verification outcome from {@link selfVerifyTypes}
 *   with an empty findings list.
 */
