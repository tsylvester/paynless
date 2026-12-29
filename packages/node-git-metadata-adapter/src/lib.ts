/**
 * @packageDocumentation
 * Adapter package `@paynless/node-git-metadata-adapter`.
 *
 * Implements `GitMetadataPort` (`@paynless/git-metadata-boundary-port`) on
 * Node.js `>= 22.18.0` ESM (`node:child_process`, `node:fs/promises`,
 * `node:path`) with zero runtime third-party dependencies (`OPTION-03(A)`,
 * `D-01`, `LIMIT-01`), exporting `NodeGitMetadataAdapterPort` once planned.
 *
 * Admits bounded adapter settings (`targetRoot`, positive bounded `timeoutMs`,
 * positive bounded `maxOutputBytes`, and optional `gitExecutable`) once at
 * construction, confines every Git query strictly to the admitted `targetRoot`
 * directory (`least-authority`), executes read-only `git` subprocess queries
 * via `execFile` without shell interpolation for worktree cleanliness, `HEAD`
 * commit + exact tag lookup, and `spec/<spec-id>/vMAJOR.MINOR.PATCH` release
 * tag resolution, fails closed with typed error dispositions
 * (`git-unavailable`, `not-a-git-repo`, `invalid-target-root`, `timeout`,
 * `output-bound-exceeded`, `io-failure`), and emits timestamped spans and
 * structured outcome events verified in `node --test` via
 * `runGitMetadataPortContractSuite` and
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Keeps all Node/OS and `git` subprocess primitives private behind the adapter
 * boundary and exposes flat node folders strictly through explicit
 * `package.json` subpath exports with zero barrel re-exports.
 */
