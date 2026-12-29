/**
 * @module confineTargetPath
 * Package-internal target-root confinement helper over {@link nodeFsSettings}
 * and {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * Surface:
 * - Typed confinement contract (`ConfineTargetPathRequest`,
 *   `ConfineTargetPathDeps`, `RealPathResolution`, `ConfinedTargetPath`,
 *   `ConfineTargetPathError`, `ConfineTargetPathResult`) keeping OS/Node
 *   filesystem primitives behind the injected `resolveRealPath` dependency and
 *   aligning normalized POSIX repo-relative paths with
 *   `@paynless/path-taxonomy-and-fragment-core/path-class-types`.
 * - Path confinement function (`confineTargetPath`) narrowing untrusted
 *   request inputs at entry, rejecting malformed paths, absolute/drive/UNC
 *   escapes, `..` traversal escapes, and symlink escapes outside the admitted
 *   `NodeFsSettings.targetRoot`, and returning the confined absolute host path
 *   paired with its normalized POSIX repo-relative path.
 *
 * Requirements:
 * - `REQ-M1-NFA-02`
 *
 * Branches (`confineTargetPath`):
 * - `BRANCH-INVALID-PATH-INPUT`: Condition: `rawRequest` fails runtime
 *   narrowing (not a plain non-null object record, carries extra keys outside
 *   `rawPath` and `allowTargetRoot`, supplies a non-string `rawPath` or a
 *   defined non-boolean `allowTargetRoot`), `rawPath` is empty or
 *   whitespace-only, contains a NUL byte (`\0`), or normalizes to `targetRoot`
 *   itself while `allowTargetRoot` is `false` or omitted. Decision: this
 *   folder's request guard and lexical validator refuse malformed, empty,
 *   and NUL-bearing inputs before separator normalization, and refuse
 *   disallowed root-self inputs after separator normalization and before
 *   canonical path resolution. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `invalidPath`.
 * - `BRANCH-ABSOLUTE-PATH-ESCAPE`: Condition: `rawRequest` passes input
 *   narrowing, and `rawPath` starts with a POSIX root (`/`), a Windows
 *   backslash root (`\`), a Windows drive specifier (`^[A-Za-z]:`), or a UNC
 *   prefix (`//` or `\\`). Decision: absolute-path check refuses every
 *   host-absolute, drive-prefixed, or UNC path before joining with
 *   `settings.targetRoot` so callers cannot bypass target-root confinement.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `ConfineTargetPathError` with kind `pathEscape` and reason
 *   `absolutePath`.
 * - `BRANCH-TRAVERSAL-ESCAPE`: Condition: `rawRequest` passes input narrowing
 *   and absolute-path checks, and normalizing path separators (`\` to `/`)
 *   reveals any `..` segment or a lexically joined host path outside
 *   `settings.targetRoot`. Decision: traversal guard refuses every `..`
 *   segment and lexical containment escape before invoking canonical path
 *   resolution. Rationale: rejecting `..` unconditionally rather than
 *   collapsing it prevents symlink-interleaved traversal (`a/link/../outside`)
 *   and guarantees canonical POSIX repo-relative paths compatible with
 *   `pathClassTypes`. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `pathEscape` and reason `traversal`.
 * - `BRANCH-SYMLINK-ESCAPE`: Condition: `rawPath` passes lexical confinement,
 *   and canonical resolution of `settings.targetRoot` and the joined target
 *   path (or, when the target leaf does not yet exist, its nearest existing
 *   ancestor directory) resolves outside the canonical `targetRoot` boundary
 *   or reports a symlink loop. Decision: canonical containment check compares
 *   the resolved real path against the canonical `targetRoot` with strict
 *   path-separator boundary matching (so sibling prefixes such as
 *   `/root-other` never match `/root`) and refuses any symlink escape or loop.
 *   Dependency: `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `pathEscape` and reason `symlinkEscape`.
 * - `BRANCH-CANONICAL-RESOLUTION-IO-ERROR`: Condition: `rawPath` passes
 *   lexical confinement, and canonical resolution of `settings.targetRoot`
 *   fails (including `notFound`, I/O, or permission error) or canonical
 *   resolution of the joined target path or an existing ancestor directory
 *   fails with a non-`notFound` I/O or permission error. Decision: propagates the canonical resolution failure
 *   with its opaque underlying error cause preserved so the adapter maps it to
 *   a typed port disposition without swallowing OS errors. Dependency:
 *   `deps.resolveRealPath`. Outcome: returns `{ ok: false, error }` carrying
 *   `ConfineTargetPathError` with kind `resolutionError` and the opaque
 *   underlying error cause.
 * - `BRANCH-CONFINE-PATH-SUCCESS`: Condition: `rawPath` passes input
 *   narrowing, absolute-path rejection, traversal rejection, and canonical
 *   symlink confinement inside the canonical `targetRoot` (directly on an
 *   existing target or via its nearest existing ancestor directory for a
 *   not-yet-created target). Decision: constructs the immutable
 *   `ConfinedTargetPath` carrying the normalized POSIX repo-relative path
 *   (forward-slash separated, no leading `./` or `/`, no trailing `/`) and the
 *   confined absolute host path strictly beneath `settings.targetRoot` (or
 *   `settings.targetRoot` itself only when `allowTargetRoot` is `true`).
 *   Dependency: `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: true, value }` carrying `ConfinedTargetPath`.
 */
