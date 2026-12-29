/**
 * @packageDocumentation
 * Shared-product package `@paynless/spec-hygiene-rules-core`.
 *
 * Owns pure deterministic read-only `specs/*.md` hygiene evaluation:
 * - Fail-closed YAML front matter validation (`spec-id`, `version`, closed-set
 *   `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`,
 *   `requires`, `supersedes`, `errata`) and RFC 2119 normative keyword
 *   discipline.
 * - Release-tag and version alignment via `GitMetadataPort` (`+dev` build
 *   metadata required on untagged commits; exact `MAJOR.MINOR.PATCH` required
 *   on `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags; fail-closed on
 *   `git-unavailable` or `not-a-git-repo`).
 * - `Normative References` / `Informative References` separation with immutable
 *   40-char lowercase commit SHA + SemVer tag + lowercase 64-hex SHA-256 digest
 *   pinning via `DigestAndFragmentPort` (rejecting mutable `blob/main/`,
 *   `blob/master/`, and escaping `../` citations), adjacent `Downref
 *   Justification` for `Final` / `>= 1.0.0` specs citing `Draft` / `0.x`, and
 *   configurable single-owner duplicate-`spec-id` / external `docs/research/`
 *   rejection, leaving Class C `specs/*.md` files untouched.
 *
 * Depends on `@paynless/filesystem-boundary-port` (`FilesystemPort`),
 * `@paynless/git-metadata-boundary-port` (`GitMetadataPort`), and
 * `@paynless/path-taxonomy-and-fragment-core` (`DigestAndFragmentPort`), with
 * zero uninjected OS calls and zero runtime third-party npm dependencies.
 * Exposes flat node folders strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports:
 * - `specHygieneTypes` (exported: `./spec-hygiene-types`)
 * - `specFrontmatterAndTagValidator` (package-internal, omitted from `exports`)
 * - `specCitationAndOwnershipValidator` (package-internal, omitted from `exports`)
 * - `specHygieneEnginePort` (exported: `./spec-hygiene-engine-port`)
 */
