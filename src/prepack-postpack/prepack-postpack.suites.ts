/**
 * @module prepack-postpack
 * Internal default test-suite lists executed by the `prepack` lifecycle gate
 * (`src/prepack-postpack/prepack-postpack.ts`).
 *
 * Requirements:
 * - `TR-PKG-4`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Contract:
 * - `DEFAULT_GUARD_TEST_PATHS` lists the repository hook and guard `node --test` suites.
 * - `DEFAULT_CLI_TEST_PATHS` lists every non-story `*.test.ts` suite across all 9 app modules
 *   (`cli-router`, `conflict-staging`, `install-command`, `manifest-contract`, `prepack-postpack`,
 *   `repo-state`, `uninstall-command`, `update-command`, `verify-command`), sorted deterministically
 *   by POSIX repo-relative path.
 * - `src/story-us-*` end-to-end story suites are intentionally excluded from `DEFAULT_CLI_TEST_PATHS`
 *   because story suites invoke `npm pack`, which triggers `prepack` and would recurse infinitely.
 */

export const DEFAULT_GUARD_TEST_PATHS: readonly string[] = Object.freeze([
  ".agent/scope-guard/engine.test.mts",
  ".agent/terminal-guard/engine.test.mts",
  ".claude/hooks/scope-guard.test.mts",
  ".claude/terminal-guard/guard.test.mts",
  ".cursor/scope-guard/guard.test.mts",
  ".cursor/terminal-guard/guard.test.mts",
]);

export const DEFAULT_CLI_TEST_PATHS: readonly string[] = Object.freeze([
  "src/cli-router/cli-router.commands.test.ts",
  "src/cli-router/cli-router.guard.surface.test.ts",
  "src/cli-router/cli-router.guard.test.ts",
  "src/cli-router/cli-router.interface.test.ts",
  "src/cli-router/cli-router.io.guard.test.ts",
  "src/cli-router/cli-router.parse.test.ts",
  "src/cli-router/cli-router.test.ts",
  "src/conflict-staging/conflict-staging.guard.test.ts",
  "src/conflict-staging/conflict-staging.interface.test.ts",
  "src/conflict-staging/conflict-staging.test.ts",
  "src/install-command/install-command.guard.test.ts",
  "src/install-command/install-command.interface.test.ts",
  "src/install-command/install-command.success.test.ts",
  "src/install-command/install-command.test.ts",
  "src/manifest-contract/manifest-contract.build.test.ts",
  "src/manifest-contract/manifest-contract.codec.test.ts",
  "src/manifest-contract/manifest-contract.guard.test.ts",
  "src/manifest-contract/manifest-contract.interface.test.ts",
  "src/manifest-contract/manifest-contract.test.ts",
  "src/prepack-postpack/prepack-postpack.cli.test.ts",
  "src/prepack-postpack/prepack-postpack.error-guard.test.ts",
  "src/prepack-postpack/prepack-postpack.guard.test.ts",
  "src/prepack-postpack/prepack-postpack.interface.test.ts",
  "src/prepack-postpack/prepack-postpack.suites.test.ts",
  "src/prepack-postpack/prepack-postpack.test.ts",
  "src/repo-state/repo-state.exclude.test.ts",
  "src/repo-state/repo-state.guard.test.ts",
  "src/repo-state/repo-state.interface.test.ts",
  "src/repo-state/repo-state.lock-io.test.ts",
  "src/repo-state/repo-state.lock.guard.test.ts",
  "src/repo-state/repo-state.lock.test.ts",
  "src/repo-state/repo-state.test.ts",
  "src/uninstall-command/uninstall-command.gitkeep.test.ts",
  "src/uninstall-command/uninstall-command.guard.test.ts",
  "src/uninstall-command/uninstall-command.interface.test.ts",
  "src/uninstall-command/uninstall-command.prune.test.ts",
  "src/uninstall-command/uninstall-command.test.ts",
  "src/update-command/update-command.flow.test.ts",
  "src/update-command/update-command.guard.test.ts",
  "src/update-command/update-command.interface.test.ts",
  "src/update-command/update-command.plan.test.ts",
  "src/update-command/update-command.result.guard.test.ts",
  "src/update-command/update-command.test.ts",
  "src/verify-command/verify-command.error.test.ts",
  "src/verify-command/verify-command.guard.test.ts",
  "src/verify-command/verify-command.interface.test.ts",
  "src/verify-command/verify-command.test.ts",
]);
