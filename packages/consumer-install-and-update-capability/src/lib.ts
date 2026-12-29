/**
 * @packageDocumentation
 * Shared-product package `@paynless/consumer-install-and-update-capability`.
 *
 * Owns the manifest-driven Paynless consumer `install` and `update` lifecycle
 * capability (`paynless install` and `paynless update`), retiring the legacy
 * `.agent/drop-in/install.mts` script (`OPTION-06(A)`). Enforces pre-mutation
 * Git worktree cleanliness via `GitMetadataPort` unless `--allow-dirty`, loads
 * payloads from a packaged directory or offline `--tarball <tgz>` via
 * `TarballArchivePort`, validates `paynless-manifest.json` (`"schema_version":
 * 1`) via `HarnessSchemaGuardPort` while rejecting any Class D / `*site*` /
 * `apps/paynless-site/**` entry via `PathTaxonomyPort`, refuses `install` when
 * `.paynless.lock.json` already exists, gates `update` on
 * `ConsumerVerifyCapabilityPort` unless `--force-reset`, writes LF-normalized
 * Class A files (`"chmodReadonly": false` default per `LIMIT-02`), splices the
 * delimited `.gitignore` managed block preserving outside lines, updates
 * `layered-baseline` `.claude/settings.json` while leaving
 * `.claude/settings.local.json` untouched, preserves existing `seed-once` files
 * (supporting `--emit-seed-diffs`), enforces strict Class C protection
 * (creating `.paynless.json` only if absent on `install` and updating only
 * `"version"` on `update`), and writes LF-normalized SHA-256
 * `.paynless.lock.json`, exporting `ConsumerInstallUpdateCapabilityPort`.
 *
 * Depends strictly on family and shared-product packages
 * (`@paynless/consumer-verify-capability`,
 * `@paynless/filesystem-boundary-port`,
 * `@paynless/git-metadata-boundary-port`,
 * `@paynless/harness-json-schema-guards`,
 * `@paynless/path-taxonomy-and-fragment-core`, and
 * `@paynless/tarball-archive-boundary-port`), with zero uninjected OS calls,
 * zero adapter imports, and zero runtime third-party packages. Planned flat
 * node folders will be exposed strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports:
 * - `consumerLifecycleTypes` (exported: `./consumer-lifecycle-types`)
 * - `consumerInstallEngine` (package-internal, omitted from `exports`)
 * - `consumerUpdateEngine` (package-internal, omitted from `exports`)
 * - `consumerInstallUpdateCapabilityPort` (exported: `./consumer-install-update-capability-port`)
 */
