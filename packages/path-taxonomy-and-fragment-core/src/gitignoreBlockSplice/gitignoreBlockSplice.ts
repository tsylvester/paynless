/**
 * @module gitignoreBlockSplice
 * Package-internal pure `.gitignore` managed-block splicer and validator for
 * the `# >>> paynless managed` ... `# <<< paynless managed` markers.
 *
 * Normalizes line endings (`\r\n` and `\r` to `\n`) before marker scanning and
 * output emission so splicing and validation are deterministic across POSIX and
 * Windows hosts with zero OS calls and zero runtime third-party dependencies.
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M1-DIG-02`
 *
 * Branches (`spliceGitignoreBlock`):
 * - `BRANCH-SPLICE-INVALID-PAYLOAD`: Condition: untrusted `payload` fails the input guard (non-object or missing/non-string `existingContent` or `managedBlock`).
 *   Decision: entry type guard refuses the payload before marker scanning. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `invalidPayload`).
 * - `BRANCH-SPLICE-EMBEDDED-MARKER`: Condition: LF-normalized `managedBlock` contains a `# >>> paynless managed` or `# <<< paynless managed` marker line.
 *   Decision: managed-block integrity check refuses embedded delimiter lines so spliced output stays unambiguously delimited. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `embeddedMarkerInManagedBlock`).
 * - `BRANCH-SPLICE-MALFORMED-MARKER`: Condition: LF-normalized `existingContent` contains a malformed marker line carrying `# >>> paynless managed` or `# <<< paynless managed` with extra leading or trailing characters.
 *   Decision: line scanner refuses the malformed marker fail-closed without mutating content. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `malformedMarker`).
 * - `BRANCH-SPLICE-DUPLICATE-MARKER`: Condition: LF-normalized `existingContent` contains more than one `# >>> paynless managed` opening marker or more than one `# <<< paynless managed` closing marker.
 *   Decision: marker cardinality check refuses duplicate markers fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `duplicateMarker`).
 * - `BRANCH-SPLICE-UNCLOSED-MARKER`: Condition: LF-normalized `existingContent` contains an opening `# >>> paynless managed` marker without a closing `# <<< paynless managed` marker, or a closing marker without an opening marker.
 *   Decision: marker pairing check refuses the unclosed or orphan marker fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `unclosedMarker`).
 * - `BRANCH-SPLICE-INVERTED-MARKERS`: Condition: LF-normalized `existingContent` contains one opening marker and one closing marker where the closing marker appears before the opening marker.
 *   Decision: marker ordering check refuses inverted markers fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `invertedMarkers`).
 * - `BRANCH-SPLICE-APPEND-NEW-BLOCK`: Condition: LF-normalized `existingContent` contains zero managed markers and `managedBlock` is valid.
 *   Decision: marker scan confirms no managed block exists; splicer preserves every existing line outside the markers and appends the delimited LF managed block. Dependency: none.
 *   Outcome: returns `{ ok: true, value }` carrying the LF-normalized spliced `.gitignore` content with all prior lines preserved outside the appended markers.
 * - `BRANCH-SPLICE-REPLACE-EXISTING-BLOCK`: Condition: LF-normalized `existingContent` contains one valid `# >>> paynless managed` ... `# <<< paynless managed` pair in order and `managedBlock` is valid.
 *   Decision: marker scan locates the opening and closing marker lines; splicer replaces strictly the lines between the markers with LF-normalized `managedBlock` while preserving every line before the opening marker and after the closing marker. Dependency: none.
 *   Outcome: returns `{ ok: true, value }` carrying the LF-normalized spliced `.gitignore` content with every outside line preserved.
 *
 * Branches (`validateGitignoreBlock`):
 * - `BRANCH-VALIDATE-INVALID-PAYLOAD`: Condition: untrusted `payload` fails the validation input guard (non-object or missing/non-string `content`).
 *   Decision: entry type guard refuses the payload before marker scanning. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `invalidPayload`).
 * - `BRANCH-VALIDATE-MISSING-MARKERS`: Condition: LF-normalized `content` contains zero `# >>> paynless managed` and zero `# <<< paynless managed` markers.
 *   Decision: marker presence check refuses the absent managed block fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `missingMarkers`).
 * - `BRANCH-VALIDATE-MALFORMED-MARKER`: Condition: LF-normalized `content` contains a malformed marker line carrying `# >>> paynless managed` or `# <<< paynless managed` with extra leading or trailing characters.
 *   Decision: line scanner refuses the malformed marker fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `malformedMarker`).
 * - `BRANCH-VALIDATE-DUPLICATE-MARKER`: Condition: LF-normalized `content` contains more than one opening `# >>> paynless managed` marker or more than one closing `# <<< paynless managed` marker.
 *   Decision: marker cardinality check refuses duplicate markers fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `duplicateMarker`).
 * - `BRANCH-VALIDATE-UNCLOSED-MARKER`: Condition: LF-normalized `content` contains an opening `# >>> paynless managed` marker without a closing `# <<< paynless managed` marker, or a closing marker without an opening marker.
 *   Decision: marker pairing check refuses the unclosed or orphan marker fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `unclosedMarker`).
 * - `BRANCH-VALIDATE-INVERTED-MARKERS`: Condition: LF-normalized `content` contains one opening marker and one closing marker where the closing marker precedes the opening marker.
 *   Decision: marker ordering check refuses inverted markers fail-closed. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal`, `invertedMarkers`).
 * - `BRANCH-VALIDATE-SUCCESS`: Condition: LF-normalized `content` contains one valid `# >>> paynless managed` opening marker followed by one valid `# <<< paynless managed` closing marker with no malformed or duplicate markers.
 *   Decision: marker scan confirms well-formed delimiters and extracts the LF-normalized inner managed block between them. Dependency: none.
 *   Outcome: returns `{ ok: true, value }` carrying the extracted LF-normalized inner managed block and marker line bounds.
 */
