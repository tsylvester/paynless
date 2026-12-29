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

import {
  isSpliceGitignoreBlockPayload,
  isValidateGitignoreBlockPayload,
} from "./gitignoreBlockSplice.guard.ts";
import type {
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  SpliceGitignoreBlockDeps,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockReturn,
  ValidateGitignoreBlockDeps,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockReturn,
} from "./gitignoreBlockSplice.interface.ts";

export {
  isGitignoreBlockSpliceDisposition,
  isGitignoreBlockSpliceError,
  isGitignoreBlockSpliceRefusalReason,
  isSpliceGitignoreBlockAction,
  isSpliceGitignoreBlockDeps,
  isSpliceGitignoreBlockErrorReturn,
  isSpliceGitignoreBlockFn,
  isSpliceGitignoreBlockParams,
  isSpliceGitignoreBlockPayload,
  isSpliceGitignoreBlockReturn,
  isSpliceGitignoreBlockSuccessReturn,
  isSpliceGitignoreBlockValue,
  isValidateGitignoreBlockDeps,
  isValidateGitignoreBlockErrorReturn,
  isValidateGitignoreBlockFn,
  isValidateGitignoreBlockParams,
  isValidateGitignoreBlockPayload,
  isValidateGitignoreBlockReturn,
  isValidateGitignoreBlockSuccessReturn,
  isValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.guard.ts";
export {
  GITIGNORE_BLOCK_SPLICE_DISPOSITIONS,
  GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS,
  SPLICE_GITIGNORE_BLOCK_ACTIONS,
} from "./gitignoreBlockSplice.interface.ts";
export type {
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockDeps,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockFn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockDeps,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockFn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.interface.ts";

/** Exact opening marker line delimiting the Paynless managed `.gitignore` block. */
export const GITIGNORE_MANAGED_START_MARKER = "# >>> paynless managed";

/** Exact closing marker line delimiting the Paynless managed `.gitignore` block. */
export const GITIGNORE_MANAGED_END_MARKER = "# <<< paynless managed";

function normalizeLf(input: string): string {
  return input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function makeRefusal(
  reason: GitignoreBlockSpliceRefusalReason,
  message: string,
): GitignoreBlockSpliceError {
  return {
    disposition: "valueRefusal",
    reason,
    message,
  };
}

interface MarkerScanResult {
  readonly lines: readonly string[];
  readonly hasMalformed: boolean;
  readonly startIndices: readonly number[];
  readonly endIndices: readonly number[];
}

function scanMarkers(normalizedContent: string): MarkerScanResult {
  const lines = normalizedContent.split("\n");
  const startIndices: number[] = [];
  const endIndices: number[] = [];
  let hasMalformed = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (line === GITIGNORE_MANAGED_START_MARKER) {
      startIndices.push(i);
    } else if (line === GITIGNORE_MANAGED_END_MARKER) {
      endIndices.push(i);
    } else if (
      line.includes(GITIGNORE_MANAGED_START_MARKER) ||
      line.includes(GITIGNORE_MANAGED_END_MARKER)
    ) {
      hasMalformed = true;
    }
  }

  return { lines, hasMalformed, startIndices, endIndices };
}

function checkMarkerErrors(
  scan: MarkerScanResult,
): GitignoreBlockSpliceError | null {
  if (scan.hasMalformed) {
    return makeRefusal(
      "malformedMarker",
      "Existing .gitignore contains a malformed paynless managed marker line with extra characters.",
    );
  }
  if (scan.startIndices.length > 1 || scan.endIndices.length > 1) {
    return makeRefusal(
      "duplicateMarker",
      "Existing .gitignore contains duplicate paynless managed marker lines.",
    );
  }
  if (
    (scan.startIndices.length === 1 && scan.endIndices.length === 0) ||
    (scan.startIndices.length === 0 && scan.endIndices.length === 1)
  ) {
    return makeRefusal(
      "unclosedMarker",
      "Existing .gitignore contains an unclosed or orphan paynless managed marker.",
    );
  }
  if (scan.startIndices.length === 1 && scan.endIndices.length === 1) {
    const startIdx = scan.startIndices[0] ?? 0;
    const endIdx = scan.endIndices[0] ?? 0;
    if (endIdx < startIdx) {
      return makeRefusal(
        "invertedMarkers",
        "Existing .gitignore has '# <<< paynless managed' before '# >>> paynless managed'.",
      );
    }
  }
  return null;
}

function containsEmbeddedMarker(normalizedManagedBlock: string): boolean {
  const lines = normalizedManagedBlock.split("\n");
  for (const line of lines) {
    if (
      line === GITIGNORE_MANAGED_START_MARKER ||
      line === GITIGNORE_MANAGED_END_MARKER ||
      line.includes(GITIGNORE_MANAGED_START_MARKER) ||
      line.includes(GITIGNORE_MANAGED_END_MARKER)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Splices a Paynless managed block into `.gitignore` content, normalizing line
 * endings to LF and preserving every line outside the managed markers.
 */
export function spliceGitignoreBlock(
  deps: SpliceGitignoreBlockDeps,
  params: SpliceGitignoreBlockParams,
  payload: unknown,
): SpliceGitignoreBlockReturn {
  void deps;
  void params;

  if (!isSpliceGitignoreBlockPayload(payload)) {
    return {
      ok: false,
      error: makeRefusal(
        "invalidPayload",
        "Splice payload must be an object with string existingContent and managedBlock fields.",
      ),
    };
  }

  const normalizedManaged = normalizeLf(payload.managedBlock);
  if (containsEmbeddedMarker(normalizedManaged)) {
    return {
      ok: false,
      error: makeRefusal(
        "embeddedMarkerInManagedBlock",
        "Managed block must not contain '# >>> paynless managed' or '# <<< paynless managed' marker lines.",
      ),
    };
  }

  const normalizedExisting = normalizeLf(payload.existingContent);
  const scan = scanMarkers(normalizedExisting);
  const scanError = checkMarkerErrors(scan);
  if (scanError !== null) {
    return { ok: false, error: scanError };
  }

  const blockInnerLines =
    normalizedManaged === "" ? [] : normalizedManaged.split("\n");

  if (scan.startIndices.length === 0 && scan.endIndices.length === 0) {
    const prefixLines =
      normalizedExisting === ""
        ? []
        : normalizedExisting.endsWith("\n")
          ? scan.lines.slice(0, -1)
          : scan.lines;
    const appendedLines = [
      ...prefixLines,
      GITIGNORE_MANAGED_START_MARKER,
      ...blockInnerLines,
      GITIGNORE_MANAGED_END_MARKER,
      "",
    ];
    return {
      ok: true,
      value: {
        content: appendedLines.join("\n"),
        action: "appended",
      },
    };
  }

  const startIdx = scan.startIndices[0] ?? 0;
  const endIdx = scan.endIndices[0] ?? 0;
  const before = scan.lines.slice(0, startIdx);
  const after = scan.lines.slice(endIdx + 1);
  const replacedLines = [
    ...before,
    GITIGNORE_MANAGED_START_MARKER,
    ...blockInnerLines,
    GITIGNORE_MANAGED_END_MARKER,
    ...after,
  ];
  return {
    ok: true,
    value: {
      content: replacedLines.join("\n"),
      action: "replaced",
    },
  };
}

/**
 * Validates `.gitignore` content for one well-formed Paynless managed marker
 * pair and extracts the LF-normalized inner block and marker line bounds.
 */
export function validateGitignoreBlock(
  deps: ValidateGitignoreBlockDeps,
  params: ValidateGitignoreBlockParams,
  payload: unknown,
): ValidateGitignoreBlockReturn {
  void deps;
  void params;

  if (!isValidateGitignoreBlockPayload(payload)) {
    return {
      ok: false,
      error: makeRefusal(
        "invalidPayload",
        "Validate payload must be an object with a string content field.",
      ),
    };
  }

  const normalizedContent = normalizeLf(payload.content);
  const scan = scanMarkers(normalizedContent);
  const scanError = checkMarkerErrors(scan);
  if (scanError !== null) {
    return { ok: false, error: scanError };
  }

  if (scan.startIndices.length === 0 && scan.endIndices.length === 0) {
    return {
      ok: false,
      error: makeRefusal(
        "missingMarkers",
        "Content does not contain '# >>> paynless managed' and '# <<< paynless managed' markers.",
      ),
    };
  }

  const startIdx = scan.startIndices[0] ?? 0;
  const endIdx = scan.endIndices[0] ?? 0;
  const innerLines = scan.lines.slice(startIdx + 1, endIdx);

  return {
    ok: true,
    value: {
      managedBlock: innerLines.join("\n"),
      startLineIndex: startIdx,
      endLineIndex: endIdx,
    },
  };
}
