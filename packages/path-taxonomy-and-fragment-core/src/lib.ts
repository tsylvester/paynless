/**
 * @packageDocumentation
 * Shared-product package `@paynless/path-taxonomy-and-fragment-core`.
 *
 * Owns the pure deterministic four-class repository path classifier
 * (`PathTaxonomyPort`, partitioning every path mutually exclusively into
 * Classes A, B, C, or D with Class C `.paynless.json`-only exception rules and
 * Class D `*site*` / `apps/paynless-site/**` forbidden globs), LF-normalized
 * lowercase 64-hex SHA-256 hashing, and `.gitignore` `# >>> paynless managed`
 * ... `# <<< paynless managed` block splicing (`DigestAndFragmentPort`).
 *
 * Depends on zero workspace packages and zero runtime third-party packages.
 * Exposes flat node folders strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports.
 */
