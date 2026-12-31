/**
 * @module paynless
 * Single unscoped root npm package (`paynless`) for distributing and managing
 * the Paynless agent workflow starter harness on Node.js `>=22.18.0` native ESM
 * with zero third-party runtime dependencies and zero build or bundler steps.
 *
 * Flat child node folders beneath `src/` (no barrel `index.*` or `*.provides.*`
 * files and zero root re-exports):
 *
 * Exported entry folders (declared in `package.json` `exports`):
 * - {@link ./manifest-contract/manifest-contract.ts} (`src/manifest-contract`)
 * - {@link ./repo-state/repo-state.ts} (`src/repo-state`)
 * - {@link ./conflict-staging/conflict-staging.ts} (`src/conflict-staging`)
 * - {@link ./install-command/install-command.ts} (`src/install-command`)
 *
 * Internal composition-root folders (omitted from `package.json` `exports`):
 * - {@link ./prepack-postpack/prepack-postpack.ts} (`src/prepack-postpack`)
 * - {@link ./cli-router/cli-router.ts} (`src/cli-router`)
 *
 * End-to-end story-test folders (omitted from runtime `exports` and package unit runs):
 * - {@link ./story-us-1/story-us-1.ts} (`src/story-us-1`)
 * - {@link ./story-us-2/story-us-2.ts} (`src/story-us-2`)
 */
