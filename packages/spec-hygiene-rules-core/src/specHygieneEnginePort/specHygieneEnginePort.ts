/**
 * @module specHygieneEnginePort
 * Exported pure deterministic `SpecHygieneEnginePort` module over
 * {@link specHygieneTypes}, {@link specFrontmatterAndTagValidator},
 * {@link specCitationAndOwnershipValidator},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port}.
 *
 * Folder dependencies:
 * - {@link specHygieneTypes}
 * - {@link specFrontmatterAndTagValidator}
 * - {@link specCitationAndOwnershipValidator}
 * - {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port}
 * - {@link @paynless/filesystem-boundary-port/filesystem-port}
 * - {@link @paynless/git-metadata-boundary-port/git-metadata-port}
 *
 * Exposes `SpecHygieneEnginePort` (explicit `package.json` subpath exports
 * `./spec-hygiene-engine-port`, `/interface`, `/guard`, `/test-support`) for
 * pure, read-only, deterministic `specs/*.md` hygiene evaluation over injected
 * `DigestAndFragmentPort`, `FilesystemPort`, and `GitMetadataPort`, with zero
 * direct OS calls, zero runtime third-party npm dependencies, and zero
 * mutations to Class C `specs/*.md`.
 *
 * Requirements:
 * - `REQ-M3-SHR-01`
 * - `REQ-M3-SHR-02`
 * - `REQ-M3-SHR-03`
 * - `REQ-M3-SHR-04`
 * - `REQ-M3-SHR-05`
 * - `REQ-M3-SHR-06`
 *
 * Branches (`createSpecHygieneEnginePort`):
 * - `BRANCH-ENGINE-CREATE-INVALID-DEPS`: Condition: untrusted `deps` fails
 *   `isSpecHygieneEngineDeps`. Decision: fail closed without constructing a
 *   port. Dependency: `isSpecHygieneEngineDeps` in
 *   {@link specHygieneEnginePort}. Outcome: returns `SpecHygieneFailure` with
 *   disposition `"invalid-input"`.
 * - `BRANCH-ENGINE-CREATE-SUCCESS`: Condition: `deps` satisfies
 *   `isSpecHygieneEngineDeps`. Decision: bind injected `filesystemPort`,
 *   `gitMetadataPort`, and `digestAndFragmentPort` to a read-only
 *   `SpecHygieneEnginePort`. Dependency: none. Outcome: returns
 *   `{ ok: true, port }`.
 *
 * Branches (`evaluateSpecs`):
 * - `BRANCH-ENGINE-EVAL-INVALID-INPUT`: Condition: `deps` fails
 *   `isSpecHygieneEngineDeps` or `input` fails `isEvaluateSpecsInput`.
 *   Decision: fail closed before calling any port. Dependency: guards in
 *   {@link specHygieneEnginePort}. Outcome: returns `SpecHygieneFailure` with
 *   disposition `"invalid-input"`.
 * - `BRANCH-ENGINE-EVAL-FILESYSTEM-FAILURE`: Condition:
 *   `filesystemPort.listDirectoryRecursive` or `filesystemPort.readText`
 *   returns `{ ok: false }`. Decision: fail closed preserving the opaque
 *   `Error` source without mutating any files. Dependency: `FilesystemPort` in
 *   {@link @paynless/filesystem-boundary-port/filesystem-port}. Outcome:
 *   returns `SpecHygieneFailure` with disposition `"filesystem-failure"`.
 * - `BRANCH-ENGINE-EVAL-FRONTMATTER-OR-GIT-FAILURE`: Condition:
 *   `validateSpecFrontmatterAndTags` returns `{ ok: false }` (including
 *   `git-unavailable`, `not-a-git-repo`, or any `GitMetadataFailure`).
 *   Decision: propagate fail-closed failure directly. Dependency:
 *   `validateSpecFrontmatterAndTags` in {@link specFrontmatterAndTagValidator}.
 *   Outcome: returns `SpecHygieneFailure`.
 * - `BRANCH-ENGINE-EVAL-CITATION-FAILURE`: Condition:
 *   `validateSpecCitationsAndOwnership` returns `{ ok: false }`. Decision:
 *   propagate fail-closed failure directly. Dependency:
 *   `validateSpecCitationsAndOwnership` in
 *   {@link specCitationAndOwnershipValidator}. Outcome: returns
 *   `SpecHygieneFailure`.
 * - `BRANCH-ENGINE-EVAL-REPORT`: Condition: filesystem reads, front-matter/tag
 *   validation, and citation/ownership validation all complete. Decision:
 *   merge and deterministically sort all diagnostics and compute
 *   `passed = diagnostics.length === 0`. Dependency:
 *   `validateSpecFrontmatterAndTags` in {@link specFrontmatterAndTagValidator},
 *   `validateSpecCitationsAndOwnership` in
 *   {@link specCitationAndOwnershipValidator}. Outcome: returns
 *   `SpecHygieneEvaluationReport` with `ok: true`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-SHR-01, REQ-M3-SHR-02, REQ-M3-SHR-03, REQ-M3-SHR-04, REQ-M3-SHR-05, REQ-M3-SHR-06
 * import { createSpecHygieneEnginePort } from "./specHygieneEnginePort.ts";
 * import { DEFAULT_SPEC_OWNERSHIP_POLICY } from "../specHygieneTypes/specHygieneTypes.ts";
 * import type { SpecHygieneEngineDeps } from "./specHygieneEnginePort.interface.ts";
 *
 * async function runExample(deps: SpecHygieneEngineDeps) {
 *   const created = createSpecHygieneEnginePort(deps);
 *   if (!created.ok) return created;
 *   return created.port.evaluateSpecs({
 *     policy: DEFAULT_SPEC_OWNERSHIP_POLICY,
 *   });
 * }
 * void runExample;
 * ```
 */

import { validateSpecCitationsAndOwnership } from "../specCitationAndOwnershipValidator/specCitationAndOwnershipValidator.ts";
import { validateSpecFrontmatterAndTags } from "../specFrontmatterAndTagValidator/specFrontmatterAndTagValidator.ts";
import {
  DEFAULT_SPECS_DIRECTORY,
  type SpecDocumentInput,
  type SpecHygieneDiagnostic,
  type SpecHygieneEvaluationOutcome,
  type SpecHygieneFailure,
} from "../specHygieneTypes/specHygieneTypes.ts";
import {
  isEvaluateSpecsInput,
  isSpecHygieneEngineDeps,
} from "./specHygieneEnginePort.guard.ts";
import {
  SPEC_HYGIENE_ENGINE_PORT_OPERATIONS,
  type CreateSpecHygieneEnginePortOutcome,
  type CreateSpecHygieneEnginePortOutput,
  type EvaluateSpecsFn,
  type EvaluateSpecsInput,
  type SpecHygieneEngineDeps,
  type SpecHygieneEnginePort,
  type SpecHygieneEnginePortOperationName,
} from "./specHygieneEnginePort.interface.ts";

function makeInvalidInputFailure(message: string): SpecHygieneFailure {
  return {
    ok: false,
    disposition: "invalid-input",
    message,
    diagnostics: [
      {
        filePath: "<input>",
        ruleId: "invalid-input",
        severity: "error",
        message,
      },
    ],
  };
}

function makeFilesystemFailure(
  filePath: string,
  disposition: string,
  detail: string,
  source: Error,
): SpecHygieneFailure {
  const message = `Filesystem read failed closed (${disposition}) for '${filePath}': ${detail}`;
  return {
    ok: false,
    disposition: "filesystem-failure",
    message,
    diagnostics: [
      {
        filePath,
        ruleId: "filesystem-read-failure",
        severity: "error",
        message,
      },
    ],
    source,
  };
}

function sortDiagnostics(
  diagnostics: readonly SpecHygieneDiagnostic[],
): readonly SpecHygieneDiagnostic[] {
  return [...diagnostics].sort((a, b) => {
    const fileCmp = a.filePath.localeCompare(b.filePath);
    if (fileCmp !== 0) return fileCmp;
    const lineCmp = (a.line ?? 0) - (b.line ?? 0);
    if (lineCmp !== 0) return lineCmp;
    const ruleCmp = a.ruleId.localeCompare(b.ruleId);
    if (ruleCmp !== 0) return ruleCmp;
    return a.message.localeCompare(b.message);
  });
}

/**
 * Pure, read-only, deterministic evaluation of `specs/*.md` over injected
 * `FilesystemPort`, `GitMetadataPort`, and `DigestAndFragmentPort`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-03`, `REQ-M3-SHR-04`,
 * `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export async function evaluateSpecs(
  deps: unknown,
  input: unknown,
): Promise<SpecHygieneEvaluationOutcome> {
  if (!isSpecHygieneEngineDeps(deps)) {
    return makeInvalidInputFailure(
      "Expected SpecHygieneEngineDeps with valid FilesystemPort, GitMetadataPort, and DigestAndFragmentPort.",
    );
  }
  if (!isEvaluateSpecsInput(input)) {
    return makeInvalidInputFailure(
      "Expected EvaluateSpecsInput with valid SpecOwnershipPolicy.",
    );
  }

  const specsDir = input.policy.specsDirectory ?? DEFAULT_SPECS_DIRECTORY;
  const listed = await deps.filesystemPort.listDirectoryRecursive({
    relativePath: specsDir,
  });
  if (!listed.ok) {
    return makeFilesystemFailure(
      specsDir,
      listed.disposition,
      listed.message,
      listed.source,
    );
  }

  const markdownPaths = [...listed.entries]
    .filter((entry) => entry.endsWith(".md"))
    .sort((a, b) => a.localeCompare(b));

  const documents: SpecDocumentInput[] = [];
  for (const relativePath of markdownPaths) {
    const readOutcome = await deps.filesystemPort.readText({ relativePath });
    if (!readOutcome.ok) {
      return makeFilesystemFailure(
        relativePath,
        readOutcome.disposition,
        readOutcome.message,
        readOutcome.source,
      );
    }
    documents.push({
      filePath: relativePath,
      content: readOutcome.content,
    });
  }

  const frontmatterOutcome = await validateSpecFrontmatterAndTags(
    { gitMetadataPort: deps.gitMetadataPort },
    { documents },
  );
  if (!frontmatterOutcome.ok) {
    return frontmatterOutcome;
  }

  const citationOutcome = validateSpecCitationsAndOwnership(
    { digestAndFragmentPort: deps.digestAndFragmentPort },
    {
      documents: frontmatterOutcome.parsedDocuments,
      policy: input.policy,
      ...(input.pinnedReferenceContents !== undefined
        ? { pinnedReferenceContents: input.pinnedReferenceContents }
        : {}),
    },
  );
  if (!citationOutcome.ok) {
    return citationOutcome;
  }

  const diagnostics = sortDiagnostics([
    ...frontmatterOutcome.diagnostics,
    ...citationOutcome.diagnostics,
  ]);

  return {
    ok: true,
    passed: diagnostics.length === 0,
    filesEvaluated: markdownPaths,
    diagnostics,
    headCommitSha: frontmatterOutcome.headCommitSha,
    exactHeadTags: frontmatterOutcome.exactHeadTags,
  };
}

/**
 * Constructs a pure, read-only, deterministic {@link SpecHygieneEnginePort}
 * bound to the validated injected ports.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export function createSpecHygieneEnginePort(
  deps: unknown,
): CreateSpecHygieneEnginePortOutcome {
  if (!isSpecHygieneEngineDeps(deps)) {
    return makeInvalidInputFailure(
      "Expected SpecHygieneEngineDeps with valid FilesystemPort, GitMetadataPort, and DigestAndFragmentPort.",
    );
  }
  const boundDeps: SpecHygieneEngineDeps = {
    filesystemPort: deps.filesystemPort,
    gitMetadataPort: deps.gitMetadataPort,
    digestAndFragmentPort: deps.digestAndFragmentPort,
  };
  const port: SpecHygieneEnginePort = {
    evaluateSpecs: (input: EvaluateSpecsInput) =>
      evaluateSpecs(boundDeps, input),
  };
  return { ok: true, port };
}

export { SPEC_HYGIENE_ENGINE_PORT_OPERATIONS };
export type {
  CreateSpecHygieneEnginePortOutcome,
  CreateSpecHygieneEnginePortOutput,
  EvaluateSpecsFn,
  EvaluateSpecsInput,
  SpecHygieneEngineDeps,
  SpecHygieneEnginePort,
  SpecHygieneEnginePortOperationName,
};
