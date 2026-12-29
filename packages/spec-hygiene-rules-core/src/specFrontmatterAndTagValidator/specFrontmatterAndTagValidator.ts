/**
 * @module specFrontmatterAndTagValidator
 * Package-internal validator module over {@link specHygieneTypes} and
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port}.
 *
 * Folder dependencies:
 * - {@link specHygieneTypes}
 * - {@link @paynless/git-metadata-boundary-port/git-metadata-port}
 *
 * Pure, read-only, deterministic YAML front-matter parsing and validation
 * (`spec-id`, `version`, closed-set `status` in `"Draft" | "Review" |
 * "Candidate" | "Final" | "Deprecated" | "Superseded"`, `requires`,
 * `supersedes`, `errata`), RFC 2119 normative keyword discipline, and
 * release-tag/version alignment over injected `GitMetadataPort`, with zero
 * direct OS calls, zero runtime third-party npm dependencies, and zero
 * mutations to Class C `specs/*.md`.
 *
 * Requirements:
 * - `REQ-M3-SHR-01`
 * - `REQ-M3-SHR-02`
 * - `REQ-M3-SHR-05`
 *
 * Branches (`parseAndValidateFrontmatter`):
 * - `BRANCH-FM-INVALID-INPUT`: Condition: untrusted `input` fails
 *   `isSpecDocumentInput`. Decision: fail closed before parsing. Dependency:
 *   `isSpecDocumentInput` in {@link specHygieneTypes}. Outcome: returns
 *   `SpecHygieneFailure` with disposition `"invalid-input"`.
 * - `BRANCH-FM-MISSING-OR-MALFORMED`: Condition: LF-normalized `content` lacks
 *   opening/closing `---` YAML front-matter fences or contains syntactically
 *   malformed YAML lines. Decision: record `frontmatter-missing` or
 *   `frontmatter-malformed` diagnostic and continue RFC 2119 body check.
 *   Dependency: none. Outcome: returns `ok: true` with `frontmatter: null` and
 *   fail-closed error diagnostics.
 * - `BRANCH-FM-FIELD-AND-RFC2119-VALIDATION`: Condition: YAML front-matter
 *   block parses into key-value entries. Decision: validate required keys
 *   (`spec-id`, `version`, `status`, `requires`, `supersedes`, `errata`),
 *   closed-set `status`, SemVer format, list fields, and RFC 2119 normative
 *   keyword discipline on body lines outside fenced code blocks. Dependency:
 *   `isSpecStatus` in {@link specHygieneTypes}. Outcome: returns `ok: true`
 *   with parsed `frontmatter` (or `null` when required fields are invalid) and
 *   all error diagnostics.
 *
 * Branches (`validateSpecFrontmatterAndTags`):
 * - `BRANCH-TAG-INVALID-INPUT`: Condition: `deps` fails
 *   `isSpecFrontmatterAndTagValidatorDeps` or `input` fails
 *   `isValidateSpecFrontmatterAndTagsInput`. Decision: fail closed before
 *   calling `GitMetadataPort`. Dependency: guards in
 *   {@link specFrontmatterAndTagValidator}. Outcome: returns
 *   `SpecHygieneFailure` with disposition `"invalid-input"`.
 * - `BRANCH-TAG-GIT-METADATA-FAILURE`: Condition:
 *   `deps.gitMetadataPort.getHeadCommitAndTags({})` returns `{ ok: false }`
 *   (`git-unavailable`, `not-a-git-repo`, `timeout`, `output-bound-exceeded`,
 *   `io-failure`, or `invalid-target-root`). Decision: fail closed immediately
 *   preserving the opaque `Error` source. Dependency: `GitMetadataPort` in
 *   {@link @paynless/git-metadata-boundary-port/git-metadata-port}. Outcome:
 *   returns `SpecHygieneFailure` with disposition `"git-metadata-failure"`.
 * - `BRANCH-TAG-UNTAGGED-COMMIT`: Condition: `HEAD` carries no
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tag for a parsed document's
 *   `spec-id`. Decision: require exact `+dev` build metadata suffix on
 *   `frontmatter.version`. Dependency: none. Outcome: emits
 *   `release-tag-dev-suffix-required` when `+dev` is absent, otherwise passes.
 * - `BRANCH-TAG-RELEASE-TAGGED-COMMIT`: Condition: `HEAD` carries one or more
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags for a parsed document's
 *   `spec-id`. Decision: reject `+dev` suffix (`release-tag-dev-suffix-forbidden`)
 *   and require exact `MAJOR.MINOR.PATCH` match (`release-tag-version-mismatch`).
 *   Dependency: none. Outcome: returns `ok: true` with parsed documents,
 *   deterministic diagnostics, `headCommitSha`, and `exactHeadTags`.
 */

import { isSpecDocumentInput } from "../specHygieneTypes/specHygieneTypes.guard.ts";
import type {
  ParsedSpecDocument,
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneFailure,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";
import {
  isSpecFrontmatterAndTagValidatorDeps,
  isValidateSpecFrontmatterAndTagsInput,
} from "./specFrontmatterAndTagValidator.guard.ts";
import type {
  ParseAndValidateFrontmatterOutcome,
  ValidateSpecFrontmatterAndTagsOutcome,
} from "./specFrontmatterAndTagValidator.interface.ts";
import {
  diag,
  extractValidatedFrontmatter,
  normalizeLf,
  parseSimpleYamlFrontmatter,
  validateRfc2119Body,
} from "./specFrontmatterParser.ts";

const SPEC_RELEASE_TAG_PATTERN =
  /^spec\/([a-z0-9]+(?:-[a-z0-9]+)*)\/v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/;

function makeInvalidInputFailure(message: string): SpecHygieneFailure {
  return {
    ok: false,
    disposition: "invalid-input",
    message,
    diagnostics: [diag("<input>", "invalid-input", message)],
  };
}

/**
 * Pure, synchronous, read-only parser and validator for YAML front matter
 * (`spec-id`, `version`, closed `status`, `requires`, `supersedes`, `errata`)
 * and RFC 2119 normative keyword discipline.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function parseAndValidateFrontmatter(
  input: unknown,
): ParseAndValidateFrontmatterOutcome {
  if (!isSpecDocumentInput(input)) {
    return makeInvalidInputFailure(
      "Expected SpecDocumentInput with non-empty filePath and string content.",
    );
  }

  const normalized = normalizeLf(input.content);
  const lines = normalized.split("\n");
  const diagnostics: SpecHygieneDiagnostic[] = [];

  if (lines[0] !== "---") {
    diagnostics.push(
      diag(
        input.filePath,
        "frontmatter-missing",
        "Specification must begin with a YAML front-matter block ('---').",
        1,
      ),
    );
    diagnostics.push(...validateRfc2119Body(input.filePath, normalized, 1));
    return {
      ok: true,
      filePath: input.filePath,
      frontmatter: null,
      body: normalized,
      diagnostics,
    };
  }

  const closingIndex = lines.indexOf("---", 1);
  if (closingIndex === -1) {
    diagnostics.push(
      diag(
        input.filePath,
        "frontmatter-malformed",
        "YAML front-matter block is missing a closing '---' delimiter.",
        1,
      ),
    );
    return {
      ok: true,
      filePath: input.filePath,
      frontmatter: null,
      body: "",
      diagnostics,
    };
  }

  const body = lines.slice(closingIndex + 1).join("\n");
  const parsedYaml = parseSimpleYamlFrontmatter(
    input.filePath,
    lines.slice(1, closingIndex),
  );
  diagnostics.push(...parsedYaml.diagnostics);

  const extracted = extractValidatedFrontmatter(
    input.filePath,
    parsedYaml.entries,
  );
  diagnostics.push(...extracted.diagnostics);
  diagnostics.push(
    ...validateRfc2119Body(input.filePath, body, closingIndex + 2),
  );

  return {
    ok: true,
    filePath: input.filePath,
    frontmatter: extracted.frontmatter,
    body,
    diagnostics,
  };
}

function validateReleaseTagAlignment(
  filePath: string,
  frontmatter: SpecFrontmatter,
  exactHeadTags: readonly string[],
): readonly SpecHygieneDiagnostic[] {
  const diagnostics: SpecHygieneDiagnostic[] = [];
  const matchingTagVersions: string[] = [];

  for (const tag of exactHeadTags) {
    const match = SPEC_RELEASE_TAG_PATTERN.exec(tag);
    if (
      match !== null &&
      match[1] === frontmatter.specId &&
      match[2] !== undefined
    ) {
      matchingTagVersions.push(match[2]);
    }
  }

  const hasDevSuffix = frontmatter.version.endsWith("+dev");
  if (matchingTagVersions.length === 0) {
    if (!hasDevSuffix) {
      diagnostics.push(
        diag(
          filePath,
          "release-tag-dev-suffix-required",
          `Untagged commit for '${frontmatter.specId}' requires '+dev' build metadata suffix on version '${frontmatter.version}'.`,
          1,
        ),
      );
    }
    return diagnostics;
  }

  if (hasDevSuffix) {
    diagnostics.push(
      diag(
        filePath,
        "release-tag-dev-suffix-forbidden",
        `Release-tagged commit for '${frontmatter.specId}' forbids '+dev' suffix on version '${frontmatter.version}'.`,
        1,
      ),
    );
  }
  if (!matchingTagVersions.includes(frontmatter.version)) {
    diagnostics.push(
      diag(
        filePath,
        "release-tag-version-mismatch",
        `Front-matter version '${frontmatter.version}' does not match HEAD release tag version(s) [${matchingTagVersions.join(", ")}] for '${frontmatter.specId}'.`,
        1,
      ),
    );
  }
  return diagnostics;
}

/**
 * Pure, read-only, deterministic validator checking YAML front matter, RFC 2119
 * normative keyword discipline, and release-tag/version alignment over injected
 * `GitMetadataPort`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export async function validateSpecFrontmatterAndTags(
  deps: unknown,
  input: unknown,
): Promise<ValidateSpecFrontmatterAndTagsOutcome> {
  if (!isSpecFrontmatterAndTagValidatorDeps(deps)) {
    return makeInvalidInputFailure(
      "Expected SpecFrontmatterAndTagValidatorDeps with valid GitMetadataPort.",
    );
  }
  if (!isValidateSpecFrontmatterAndTagsInput(input)) {
    return makeInvalidInputFailure(
      "Expected ValidateSpecFrontmatterAndTagsInput with valid documents array.",
    );
  }

  const headResult = await deps.gitMetadataPort.getHeadCommitAndTags({});
  if (!headResult.ok) {
    const message = `Git metadata lookup failed closed (${headResult.disposition}): ${headResult.message}`;
    return {
      ok: false,
      disposition: "git-metadata-failure",
      message,
      diagnostics: [diag("<git>", "release-tag-git-metadata-failure", message)],
      source: headResult.source,
    };
  }

  const sortedDocuments = [...input.documents].sort((a, b) =>
    a.filePath.localeCompare(b.filePath),
  );
  const parsedDocuments: ParsedSpecDocument[] = [];
  const diagnostics: SpecHygieneDiagnostic[] = [];

  for (const doc of sortedDocuments) {
    const parsed = parseAndValidateFrontmatter(doc);
    if (!parsed.ok) return parsed;
    diagnostics.push(...parsed.diagnostics);
    if (parsed.frontmatter !== null) {
      diagnostics.push(
        ...validateReleaseTagAlignment(
          doc.filePath,
          parsed.frontmatter,
          headResult.exactTags,
        ),
      );
    }
    parsedDocuments.push({
      filePath: parsed.filePath,
      frontmatter: parsed.frontmatter,
      body: parsed.body,
    });
  }

  return {
    ok: true,
    parsedDocuments,
    diagnostics,
    headCommitSha: headResult.commitSha,
    exactHeadTags: headResult.exactTags,
  };
}
