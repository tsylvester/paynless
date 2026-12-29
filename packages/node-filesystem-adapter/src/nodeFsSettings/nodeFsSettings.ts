/**
 * @module nodeFsSettings
 * Adapter declaration and pure pre-fold settings admission (`targetRoot`,
 * `chmodReadonly` defaulting to `false`, and bounded `maxFileBytes`) for
 * `@paynless/node-filesystem-adapter`.
 *
 * Folder dependencies: none.
 *
 * Surface:
 * - Static adapter declaration (`NODE_FS_ADAPTER_DECLARATION`) and shipped
 *   setting bounds/defaults (`DEFAULT_CHMOD_READONLY = false`,
 *   `MIN_MAX_FILE_BYTES = 1`, `DEFAULT_MAX_FILE_BYTES = 4_194_304`,
 *   `MAX_MAX_FILE_BYTES = 16_777_216`), keeping Node/OS primitives private and
 *   admitting zero runtime third-party dependencies.
 * - Typed settings contract (`NodeFsSettingsInput`, `NodeFsSettings`,
 *   `NodeFsSettingsConfigurationError`, `AdmitNodeFsSettingsResult`) where
 *   admission failures return a distinct pre-run configuration refusal
 *   separate from runtime filesystem port errors.
 * - Settings admission function (`admitNodeFsSettings`) narrowing untrusted
 *   `unknown` input via this folder's settings-document guard before
 *   evaluating bounds and applying defaults, with zero OS or filesystem calls.
 *
 * Requirements:
 * - `REQ-M1-NFA-01`
 * - `REQ-M1-NFA-02`
 *
 * Branches (`admitNodeFsSettings`):
 * - `BRANCH-INVALID-SETTINGS-DOCUMENT`: Condition: `rawSettings` is not a
 *   plain non-null object record, carries extra keys outside `targetRoot`,
 *   `chmodReadonly`, and `maxFileBytes`, or supplies a non-string
 *   `targetRoot`, a defined non-boolean `chmodReadonly`, or a defined
 *   non-number `maxFileBytes`. Decision: this folder's settings-document guard
 *   refuses malformed shapes and undeclared keys before bound evaluation.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `NodeFsSettingsConfigurationError` with kind `invalidSettingsDocument`.
 * - `BRANCH-INVALID-TARGET-ROOT`: Condition: `rawSettings` passes document
 *   narrowing, and `targetRoot` is empty or whitespace-only, contains a NUL
 *   byte (`\0`), is not an absolute POSIX (`/`) or Windows drive/UNC root
 *   path, or contains `.` or `..` traversal segments. Decision: `targetRoot`
 *   validation refuses non-absolute or unnormalized traversal roots so every
 *   downstream adapter operation stays confined inside an explicit absolute
 *   root directory. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeFsSettingsConfigurationError` with kind `invalidTargetRoot`.
 * - `BRANCH-INVALID-MAX-FILE-BYTES`: Condition: `rawSettings` passes document
 *   narrowing and `targetRoot` validation, and `maxFileBytes` is provided as a
 *   non-finite value, non-integer, or integer outside the inclusive range
 *   `[1, 16_777_216]`. Decision: `maxFileBytes` bound check refuses zero,
 *   negative, fractional, non-finite, or above-ceiling byte limits before
 *   adapter construction. Rationale: a `1`-byte lower bound enforces a
 *   positive payload cap, while the `4_194_304`-byte (4 MiB) default and
 *   `16_777_216`-byte (16 MiB) ceiling bound in-memory single-file buffering
 *   for standards Markdown, declarative JSON, and harness payload files
 *   without permitting unbounded allocation. Dependency: none. Outcome:
 *   returns `{ ok: false, error }` carrying `NodeFsSettingsConfigurationError`
 *   with kind `invalidMaxFileBytes`.
 * - `BRANCH-ADMIT-SETTINGS-SUCCESS`: Condition: `rawSettings` passes document
 *   narrowing, `targetRoot` is a valid absolute path without traversal
 *   segments, `chmodReadonly` is omitted or boolean, and `maxFileBytes` is
 *   omitted or an integer in `[1, 16_777_216]`. Decision: applies shipped
 *   defaults (`chmodReadonly: false` when omitted so OS `readonly` attributes
 *   remain unset by default for Windows NTFS worktree operability;
 *   `maxFileBytes: 4_194_304` when omitted), strips redundant trailing path
 *   separators from `targetRoot` while preserving filesystem roots, and
 *   constructs the immutable `NodeFsSettings` record. Dependency: none.
 *   Outcome: returns `{ ok: true, value }` carrying admitted `NodeFsSettings`.
 */
