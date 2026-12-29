/**
 * @packageDocumentation
 * Shared-product package `@paynless/consumer-verify-capability`.
 *
 * Owns pure read-only deterministic verification of an installed consumer
 * repository (`paynless verify [--target <dir>]`): validating integer
 * `"schema_version": 1` and declarative JSON shape fail-closed on
 * `.paynless.lock.json` and `.paynless.json` via `HarnessSchemaGuardPort`
 * (excluding vendor IDE JSON files); recomputing LF-normalized lowercase
 * 64-hex SHA-256 digests via `DigestAndFragmentPort` for every managed Class A
 * and Class B lockfile entry without relying on OS `readonly` file bits;
 * scanning dedicated Class A directories (`docs/agents/**`,
 * `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`,
 * `.github/skills/**`) via `FilesystemPort` and `PathTaxonomyPort` for deleted
 * managed files and extra unlisted files; and validating `.gitignore`
 * `# >>> paynless managed` ... `# <<< paynless managed` marker and inner block
 * integrity while ignoring custom lines outside the markers, exporting
 * `ConsumerVerifyCapabilityPort`.
 *
 * Depends strictly on family and shared-product packages
 * (`@paynless/filesystem-boundary-port`, `@paynless/harness-json-schema-guards`,
 * and `@paynless/path-taxonomy-and-fragment-core`), with zero uninjected OS
 * calls, zero adapter imports, zero disk mutations, and zero runtime
 * third-party packages. Planned flat node folders will be exposed strictly
 * through explicit `package.json` subpath exports with zero barrel re-exports:
 * - `consumerVerifyTypes` (exported: `./consumer-verify-types`)
 * - `lockfileDigestAndExtraFileVerifier` (package-internal, omitted from `exports`)
 * - `gitignoreBlockIntegrityVerifier` (package-internal, omitted from `exports`)
 * - `consumerVerifyCapabilityPort` (exported: `./consumer-verify-capability-port`)
 */
