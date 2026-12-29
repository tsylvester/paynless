/**
 * @module corpusManifest
 * Package-internal leaf types and static declarations for the Paynless Class A
 * standards corpus inventory (`docs/agents/**`), the scoped `ITEM-04` standards
 * corpus entries, and the closed set of preserved `LIMIT-03` engineering
 * invariant topic paths over `EXISTING-01`.
 *
 * This folder has zero compile-time folder dependencies and imports no ports.
 * It holds only leaf types and static declarations (no function); no branch
 * contract applies, and its requirement tags are proved through tagged
 * in-folder unit tests.
 *
 * Requirements:
 * - `REQ-M1-STD-01`
 * - `REQ-M1-STD-02`
 * - `REQ-M1-STD-03`
 * - `REQ-M1-STD-04`
 *
 * Declarations:
 * - `REQ-M1-STD-01` (`docs/agents/standards/families/further-family.md`):
 *   Declares the corpus entry and rule contract separating generic
 *   orchestration and host frameworks (compile-time `FamilyCatalog`, need edges
 *   only, zero family wiring edges) from per-application closed catalogs and
 *   composition roots (closed non-`#[non_exhaustive]` enums, optional
 *   `CombinedCatalog<A, B>`, and all wiring edges).
 * - `REQ-M1-STD-02` (`docs/agents/standards/code/composition/type-parameters.md`):
 *   Declares the corpus entry and rule contract distinguishing strictly
 *   `dyn`-compatible zero-generic, zero-associated-type family port traits
 *   (`IMyFamilyPort`) from statically dispatched compile-time engine and
 *   capability traits (`FamilyCatalog` with `ClosedSetId` associated types).
 * - `REQ-M1-STD-03` (`docs/agents/standards/structure/boundaries/placement.md`,
 *   `docs/agents/standards/structure/boundaries.md`):
 *   Declares the corpus entries and rule contract for the `Layer boundary`
 *   bullet of `placement.md` and the `## Precedence` section of `boundaries.md`
 *   enforcing layer rank ordering (`Foundation` < `Protocol Core` <
 *   `Host Platform` < `Product` / `Operated Service`), `rank(dep) <= rank(pkg)`,
 *   sibling-core sharing exclusively via `Foundation`, cross-core bridges at
 *   `Host Platform` or above, and prohibition of upward production dependencies
 *   or cycle-inducing `[dev-dependencies]`.
 * - `REQ-M1-STD-04` (`LIMIT-03` invariants over `EXISTING-01`):
 *   Declares the closed set of preserved `LIMIT-03` engineering invariants and
 *   topic paths: `#![forbid(unsafe_code)]`, `strict-typing.md`,
 *   `closed-set-matches.md`, `identifiers.md`, `configuration-intake.md`,
 *   `family-port-acceptance-signatures.md`, `least-authority.md`,
 *   `composition-root-lifecycle.md`, `versioned-encodings.md`,
 *   `versioned-formats.md`, and `dependency-admission.md`.
 */
