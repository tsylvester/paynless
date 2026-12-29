/**
 * @module specCitationAndOwnershipValidator
 * Package-internal validator module over {@link specHygieneTypes} and
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port}.
 *
 * Folder dependencies:
 * - {@link specHygieneTypes}
 * - {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port}
 *
 * Pure, read-only, deterministic validator enforcing:
 * - `Normative References` / `Informative References` separation.
 * - Immutable cross-repository citation pinning (40-character lowercase commit
 *   SHA + SemVer tag + lowercase 64-hex SHA-256 digest via injected
 *   `DigestAndFragmentPort`).
 * - Fail-closed rejection of mutable `blob/main/`, `blob/master/`,
 *   `tree/main/`, `tree/master/`, and escaping relative citations (`../`).
 * - Adjacent `Downref Justification` whenever a `Final` or `>= 1.0.0` spec
 *   cites a `Draft` or `0.x` spec.
 * - Configurable single-owner governance rejecting duplicate `spec-id`
 *   ownership (including configured foreign/known single-owner `spec-id`
 *   lists) and forbidden external `docs/research/` references.
 *
 * Zero direct OS calls, zero runtime third-party npm dependencies, and zero
 * mutations to Class C `specs/*.md`.
 *
 * Requirements:
 * - `REQ-M3-SHR-03`
 * - `REQ-M3-SHR-04`
 * - `REQ-M3-SHR-05`
 *
 * Branches (`validateSpecCitationsAndOwnership`):
 * - `BRANCH-CIT-INVALID-INPUT`: Condition: `deps` fails
 *   `isSpecCitationAndOwnershipValidatorDeps` or `input` fails
 *   `isValidateSpecCitationsAndOwnershipInput`. Decision: fail closed before
 *   evaluating documents. Dependency: guards in
 *   {@link specCitationAndOwnershipValidator}. Outcome: returns
 *   `SpecHygieneFailure` with disposition `"invalid-input"`.
 * - `BRANCH-CIT-OWNERSHIP-AND-RESEARCH`: Condition: two documents declare the
 *   same `spec-id`, a document declares a `spec-id` in
 *   `policy.foreignOwnedSpecIds`, or a document body references
 *   `docs/research/`. Decision: emit `ownership-duplicate-spec-id`,
 *   `ownership-foreign-spec-id-conflict`, or
 *   `ownership-forbidden-research-ref`. Dependency: none. Outcome: records
 *   fail-closed error diagnostics.
 * - `BRANCH-CIT-MUTABLE-AND-ESCAPING`: Condition: a document body outside
 *   fenced code blocks contains `blob/main/`, `blob/master/`, `tree/main/`,
 *   `tree/master/`, or a markdown link/reference containing `../` or `..\\`.
 *   Decision: emit `citation-mutable-branch-ref` or
 *   `citation-escaping-relative-path`. Dependency: none. Outcome: records
 *   fail-closed error diagnostics.
 * - `BRANCH-CIT-SEPARATION-AND-PINNING`: Condition: a document uses a generic
 *   `References` heading, places external URLs outside `Normative References`
 *   / `Informative References`, or includes an external citation in
 *   `Normative References` without 40-hex commit SHA + SemVer tag + 64-hex
 *   `sha256:` digest (or whose digest fails verification via
 *   `DigestAndFragmentPort.computeLfSha256`). Decision: emit
 *   `citation-missing-reference-separation`,
 *   `citation-unpinned-external-ref`, or `citation-digest-mismatch`.
 *   Dependency: `DigestAndFragmentPort` in
 *   {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port}.
 *   Outcome: records fail-closed error diagnostics.
 * - `BRANCH-CIT-DOWNREF-JUSTIFICATION`: Condition: a `Final` or `>= 1.0.0`
 *   specification cites a `Draft` or `0.x` specification in
 *   `Normative References` without an adjacent `Downref Justification`.
 *   Decision: emit `citation-downref-justification-missing`. Dependency: none.
 *   Outcome: returns `ok: true` with deterministically sorted diagnostics.
 */

import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type {
  ParsedSpecDocument,
  PinnedReferenceContentMap,
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneFailure,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";
import {
  isSpecCitationAndOwnershipValidatorDeps,
  isValidateSpecCitationsAndOwnershipInput,
} from "./specCitationAndOwnershipValidator.guard.ts";
import type { ValidateSpecCitationsAndOwnershipOutcome } from "./specCitationAndOwnershipValidator.interface.ts";

const EXTERNAL_URL_PATTERN = /https?:\/\/[^\s)>\]]+/g;
const MUTABLE_BRANCH_PATTERN = /\b(?:blob|tree)\/(?:main|master)\//i;
const MARKDOWN_LINK_PATTERN = /\[[^\]]*\]\(([^)]+)\)/g;
const REFERENCE_DEF_PATTERN = /^\s*\[[^\]]+\]:\s*(\S+)/;
const RESEARCH_REF_PATTERN = /(?:^|[\s("'`[/])docs\/research\//i;
const COMMIT_SHA_PATTERN = /\b[0-9a-f]{40}\b/;
const SEMVER_TAG_PATTERN =
  /\bv(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\b/;
const SHA256_PIN_PATTERN = /\bsha256:([0-9a-f]{64})\b/;
const GENERIC_REFERENCES_HEADING = /^#{1,6}\s+References\s*$/i;
const NORMATIVE_REFERENCES_HEADING = /^#{1,6}\s+Normative\s+References\s*$/i;
const INFORMATIVE_REFERENCES_HEADING =
  /^#{1,6}\s+Informative\s+References\s*$/i;
const ANY_HEADING_PATTERN = /^#{1,6}\s+/;
const DOWNREF_JUSTIFICATION_PATTERN = /\bDownref\s+Justification\b/i;
const DRAFT_OR_ZERO_X_PATTERN =
  /\b(?:status\s*:\s*Draft|\(Draft\)|Draft\s+spec|v?0\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))\b/i;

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

function parseMajorVersion(version: string): number {
  const dotIndex = version.indexOf(".");
  if (dotIndex <= 0) {
    return 0;
  }
  const major = Number.parseInt(version.slice(0, dotIndex), 10);
  return Number.isNaN(major) ? 0 : major;
}

function isStableSpec(frontmatter: SpecFrontmatter | null): boolean {
  if (frontmatter === null) {
    return false;
  }
  return (
    frontmatter.status === "Final" ||
    parseMajorVersion(frontmatter.version) >= 1
  );
}

function isDraftOrZeroXSpec(frontmatter: SpecFrontmatter | null): boolean {
  if (frontmatter === null) {
    return false;
  }
  return (
    frontmatter.status === "Draft" ||
    parseMajorVersion(frontmatter.version) === 0
  );
}

function hasAdjacentDownrefJustification(
  lines: readonly string[],
  lineIndex: number,
  sectionEndIndex: number,
): boolean {
  const currentLine = lines[lineIndex] ?? "";
  if (DOWNREF_JUSTIFICATION_PATTERN.test(currentLine)) {
    return true;
  }

  for (
    let i = lineIndex + 1;
    i < sectionEndIndex && i <= lineIndex + 4;
    i += 1
  ) {
    const candidate = (lines[i] ?? "").trim();
    if (candidate.length === 0) {
      continue;
    }
    if (ANY_HEADING_PATTERN.test(candidate)) {
      break;
    }
    if (DOWNREF_JUSTIFICATION_PATTERN.test(candidate)) {
      return true;
    }
    if (/^[-*+]\s+/.test(candidate)) {
      break;
    }
  }

  return false;
}

function referencesLocalDraftOrZeroX(
  line: string,
  localDraftSpecIds: ReadonlySet<string>,
): boolean {
  for (const specId of localDraftSpecIds) {
    if (line.includes(specId)) {
      return true;
    }
  }
  return false;
}

function validateDocumentCitations(
  doc: ParsedSpecDocument,
  localDraftSpecIds: ReadonlySet<string>,
  digestAndFragmentPort: DigestAndFragmentPort,
  pinnedReferenceContents: PinnedReferenceContentMap | undefined,
): readonly SpecHygieneDiagnostic[] {
  const diagnostics: SpecHygieneDiagnostic[] = [];
  const lines = doc.body.split("\n");
  const stableCitingSpec = isStableSpec(doc.frontmatter);

  let inFence = false;
  let activeSection: "none" | "normative" | "informative" = "none";

  const sectionRanges: Array<{
    readonly kind: "normative" | "informative";
    readonly start: number;
    end: number;
  }> = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    if (ANY_HEADING_PATTERN.test(trimmed)) {
      if (sectionRanges.length > 0) {
        const last = sectionRanges[sectionRanges.length - 1];
        if (last !== undefined && last.end === lines.length) {
          last.end = i;
        }
      }
      if (GENERIC_REFERENCES_HEADING.test(trimmed)) {
        activeSection = "none";
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "citation-missing-reference-separation",
          severity: "error",
          message:
            "Generic 'References' heading is forbidden; separate into 'Normative References' and 'Informative References'.",
          line: i + 1,
        });
        continue;
      }
      if (NORMATIVE_REFERENCES_HEADING.test(trimmed)) {
        activeSection = "normative";
        sectionRanges.push({
          kind: "normative",
          start: i + 1,
          end: lines.length,
        });
        continue;
      }
      if (INFORMATIVE_REFERENCES_HEADING.test(trimmed)) {
        activeSection = "informative";
        sectionRanges.push({
          kind: "informative",
          start: i + 1,
          end: lines.length,
        });
        continue;
      }
      if (!DOWNREF_JUSTIFICATION_PATTERN.test(trimmed)) {
        activeSection = "none";
      }
      continue;
    }

    if (RESEARCH_REF_PATTERN.test(line)) {
      diagnostics.push({
        filePath: doc.filePath,
        ruleId: "ownership-forbidden-research-ref",
        severity: "error",
        message:
          "External or local 'docs/research/' references are forbidden in specifications.",
        line: i + 1,
      });
    }

    if (MUTABLE_BRANCH_PATTERN.test(line)) {
      diagnostics.push({
        filePath: doc.filePath,
        ruleId: "citation-mutable-branch-ref",
        severity: "error",
        message:
          "Mutable branch citation ('blob/main/', 'blob/master/', 'tree/main/', 'tree/master/') is forbidden.",
        line: i + 1,
      });
    }

    for (const match of line.matchAll(MARKDOWN_LINK_PATTERN)) {
      const target = (match[1] ?? "").trim();
      if (target.includes("../") || target.includes("..\\")) {
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "citation-escaping-relative-path",
          severity: "error",
          message: `Escaping relative citation '${target}' ('../') is forbidden.`,
          line: i + 1,
        });
      }
    }

    const refDefMatch = REFERENCE_DEF_PATTERN.exec(line);
    if (refDefMatch !== null) {
      const target = refDefMatch[1] ?? "";
      if (target.includes("../") || target.includes("..\\")) {
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "citation-escaping-relative-path",
          severity: "error",
          message: `Escaping relative citation '${target}' ('../') is forbidden.`,
          line: i + 1,
        });
      }
    }

    const urls = [...line.matchAll(EXTERNAL_URL_PATTERN)].map((m) => m[0]);
    if (urls.length > 0 && activeSection === "none") {
      diagnostics.push({
        filePath: doc.filePath,
        ruleId: "citation-missing-reference-separation",
        severity: "error",
        message:
          "External citations must appear under 'Normative References' or 'Informative References'.",
        line: i + 1,
      });
    }

    if (activeSection === "normative" && urls.length > 0) {
      const hasSha = COMMIT_SHA_PATTERN.test(line);
      const hasTag = SEMVER_TAG_PATTERN.test(line);
      const sha256Match = SHA256_PIN_PATTERN.exec(line);

      if (!hasSha || !hasTag || sha256Match === null) {
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "citation-unpinned-external-ref",
          severity: "error",
          message:
            "Normative external citation must pin a 40-char lowercase commit SHA, SemVer tag (vMAJOR.MINOR.PATCH), and lowercase 64-hex sha256:<digest>.",
          line: i + 1,
        });
      } else if (
        pinnedReferenceContents !== undefined &&
        sha256Match[1] !== undefined
      ) {
        const expectedDigest = sha256Match[1];
        for (const url of urls) {
          const pinnedContent = pinnedReferenceContents[url];
          if (pinnedContent !== undefined) {
            const computed = digestAndFragmentPort.computeLfSha256(
              {},
              { content: pinnedContent },
            );
            if (computed.sha256Hex !== expectedDigest) {
              diagnostics.push({
                filePath: doc.filePath,
                ruleId: "citation-digest-mismatch",
                severity: "error",
                message: `Pinned SHA-256 digest mismatch for '${url}': expected '${expectedDigest}', computed '${computed.sha256Hex}'.`,
                line: i + 1,
              });
            }
          }
        }
      }
    }

    if (
      activeSection === "normative" &&
      stableCitingSpec &&
      !DOWNREF_JUSTIFICATION_PATTERN.test(line)
    ) {
      const citesDraftOrZeroX =
        DRAFT_OR_ZERO_X_PATTERN.test(line) ||
        referencesLocalDraftOrZeroX(line, localDraftSpecIds);

      if (citesDraftOrZeroX) {
        const currentRange = sectionRanges[sectionRanges.length - 1];
        const end =
          currentRange !== undefined ? currentRange.end : lines.length;
        if (!hasAdjacentDownrefJustification(lines, i, end)) {
          diagnostics.push({
            filePath: doc.filePath,
            ruleId: "citation-downref-justification-missing",
            severity: "error",
            message:
              "Stable specification ('Final' or '>= 1.0.0') citing a 'Draft' or '0.x' specification requires an adjacent 'Downref Justification'.",
            line: i + 1,
          });
        }
      }
    }
  }

  return diagnostics;
}

/**
 * Pure, synchronous, read-only validator for citation pinning,
 * `Normative References` / `Informative References` separation, adjacent
 * `Downref Justification`, and configurable single-owner `spec-id` /
 * `docs/research/` governance.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export function validateSpecCitationsAndOwnership(
  deps: unknown,
  input: unknown,
): ValidateSpecCitationsAndOwnershipOutcome {
  if (!isSpecCitationAndOwnershipValidatorDeps(deps)) {
    return makeInvalidInputFailure(
      "Expected SpecCitationAndOwnershipValidatorDeps with valid DigestAndFragmentPort.",
    );
  }
  if (!isValidateSpecCitationsAndOwnershipInput(input)) {
    return makeInvalidInputFailure(
      "Expected ValidateSpecCitationsAndOwnershipInput with valid documents and policy.",
    );
  }

  const sortedDocuments = [...input.documents].sort((a, b) =>
    a.filePath.localeCompare(b.filePath),
  );
  const foreignOwnedSet = new Set(input.policy.foreignOwnedSpecIds);
  const seenSpecIds = new Map<string, string>();
  const localDraftSpecIds = new Set<string>();
  const diagnostics: SpecHygieneDiagnostic[] = [];

  for (const doc of sortedDocuments) {
    if (doc.frontmatter !== null && isDraftOrZeroXSpec(doc.frontmatter)) {
      localDraftSpecIds.add(doc.frontmatter.specId);
    }
  }

  for (const doc of sortedDocuments) {
    if (doc.frontmatter !== null) {
      const specId = doc.frontmatter.specId;
      if (foreignOwnedSet.has(specId)) {
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "ownership-foreign-spec-id-conflict",
          severity: "error",
          message: `Specification '${specId}' is owned by a configured foreign single-owner repository.`,
          line: 1,
        });
      }
      const existingOwner = seenSpecIds.get(specId);
      if (existingOwner !== undefined) {
        diagnostics.push({
          filePath: doc.filePath,
          ruleId: "ownership-duplicate-spec-id",
          severity: "error",
          message: `Duplicate 'spec-id' '${specId}' already owned by '${existingOwner}'.`,
          line: 1,
        });
      } else {
        seenSpecIds.set(specId, doc.filePath);
      }
    }

    diagnostics.push(
      ...validateDocumentCitations(
        doc,
        localDraftSpecIds,
        deps.digestAndFragmentPort,
        input.pinnedReferenceContents,
      ),
    );
  }

  diagnostics.sort((a, b) => {
    const fileCmp = a.filePath.localeCompare(b.filePath);
    if (fileCmp !== 0) return fileCmp;
    const lineCmp = (a.line ?? 0) - (b.line ?? 0);
    if (lineCmp !== 0) return lineCmp;
    const ruleCmp = a.ruleId.localeCompare(b.ruleId);
    if (ruleCmp !== 0) return ruleCmp;
    return a.message.localeCompare(b.message);
  });

  return {
    ok: true,
    diagnostics,
  };
}
