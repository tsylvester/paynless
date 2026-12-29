/**
 * @packageDocumentation
 * Family package `@paynless/git-metadata-boundary-port`.
 *
 * Declares the cohesive, read-only `GitMetadataPort` boundary contract in the
 * application's own terms: target-root-confined worktree cleanliness inspection
 * (`checkWorktreeCleanliness`), `HEAD` commit and exact tag lookup
 * (`getHeadCommitAndTags`), and `spec/<spec-id>/vMAJOR.MINOR.PATCH` release-tag
 * resolution (`listSpecTags`), governed by bounded query settings (`timeoutMs`,
 * `maxOutputBytes`) and explicit fail-closed failure dispositions
 * (`git-unavailable`, `not-a-git-repo`, `invalid-target-root`, `timeout`,
 * `output-bound-exceeded`, `io-failure`).
 *
 * Also owns the deterministic, stateful in-memory `GitMetadataPort` substitute
 * and reusable `node --test` `runGitMetadataPortContractSuite` contract runner
 * (exposed strictly behind `/git-metadata-port-substitute/test-support` once
 * planned), with zero shared telemetry ownership.
 *
 * Depends on `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`
 * types) and zero runtime third-party packages. Exposes flat node folders
 * strictly through explicit `package.json` subpath exports with zero barrel
 * re-exports.
 */
