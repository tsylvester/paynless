/**
 * @module docsAgentsLinkIntegrityVerifier
 * Package-internal (omitted from package `exports`) pure read-only
 * deterministic verifier of `docs/agents/**` markdown intra-repository
 * relative link integrity over {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * This folder imports `StandardsCorpusPort` and `FilesystemPort`, performs
 * zero direct OS calls, has zero runtime third-party npm dependencies,
 * mutates no files on disk, and declares no CLI exit codes; it returns
 * structured pass or fail-closed violation outcomes defined in
 * {@link selfVerifyTypes}.
 *
 * Folder dependencies: {@link selfVerifyTypes},
 * {@link @paynless/standards-corpus/standards-corpus-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-SVC-04`
 *
 * Branches (`verifyDocsAgentsLinkIntegrity`):
 * - `BRANCH-CORPUS-LIST-FAILURE`: Condition: `StandardsCorpusPort.getInventory`
 *   supplies the `docs/agents/` corpus root prefix and
 *   `FilesystemPort.listDirectoryRecursive` returns a `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`) for that root.
 *   Decision: fails closed immediately without partial link verification,
 *   recording a typed finding naming the corpus root path, the
 *   `FilesystemFailure` disposition, and the opaque member `Error` source.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} carrying the offending corpus-root finding.
 * - `BRANCH-EMPTY-CORPUS-MARKDOWN-LIST`: Condition:
 *   `FilesystemPort.listDirectoryRecursive` succeeds for the `docs/agents/`
 *   corpus root, and filtering the deterministically sorted descendant paths
 *   for markdown files (`*.md`, case-insensitive extension) yields zero files.
 *   Decision: fails closed because a conformant Paynless `docs/agents/**`
 *   standards corpus cannot contain zero markdown documents, recording a typed
 *   finding naming the corpus root path.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} carrying the empty-corpus violation finding.
 * - `BRANCH-MARKDOWN-READ-FAILURE`: Condition: while scanning the
 *   deterministically sorted markdown file paths beneath `docs/agents/`,
 *   `FilesystemPort.readText` returns a `FilesystemFailure` (`not-found`,
 *   `path-escape`, `permission-denied`, `io-error`, or `invalid-path`,
 *   including `maxFileBytes` bound refusals) for a markdown file.
 *   Decision: records a typed finding naming the offending markdown file path,
 *   the `FilesystemFailure` disposition, and the opaque member `Error` source,
 *   and continues scanning remaining markdown files so every defect is
 *   reported in one deterministic pass.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: accumulates the unreadable-file finding into the fail-closed
 *   verification outcome from {@link selfVerifyTypes}.
 * - `BRANCH-SKIP-NON-INTRA-REPO-LINKS`: Condition: a markdown file read via
 *   `FilesystemPort.readText` contains fenced code blocks, inline code spans,
 *   external URI links (such as `http:`, `https:`, `mailto:`, or `file:`), or
 *   pure same-file fragment anchors (`#section`).
 *   Decision: excludes fenced code blocks and inline code spans before link
 *   extraction, skips external URI schemes and pure same-file `#fragment`
 *   anchors (rationale: `REQ-M2-SVC-04` checks intra-repository relative
 *   markdown links purely offline without false positives from code examples),
 *   and strips trailing `#fragment` and `?query` suffixes from relative link
 *   targets prior to path normalization.
 *   Dependency: none.
 *   Outcome: yields the deterministically ordered list of intra-repository
 *   relative link targets for the markdown file.
 * - `BRANCH-LINK-TARGET-ESCAPE-OR-IO-FAILURE`: Condition: normalizing an
 *   extracted intra-repository relative link target against the containing
 *   markdown file's directory escapes the declared target root (for example,
 *   via parent-directory `..` traversal above the repository root), or
 *   `FilesystemPort.exists` returns a `FilesystemFailure` (`path-escape`,
 *   `invalid-path`, `permission-denied`, or `io-error`).
 *   Decision: fails closed on that link by recording a typed broken-link
 *   finding naming both the offending source markdown file path and the broken
 *   link target (together with any `FilesystemFailure` disposition and opaque
 *   member `Error` source), while continuing to verify remaining links and
 *   files so every violation is reported.
 *   Dependency: `FilesystemPort.exists`.
 *   Outcome: accumulates the broken-link finding into the fail-closed
 *   verification outcome from {@link selfVerifyTypes}.
 * - `BRANCH-BROKEN-RELATIVE-LINK`: Condition: an extracted intra-repository
 *   relative link normalizes within the target root and
 *   `FilesystemPort.exists` returns `{ ok: true, exists: false }`.
 *   Decision: records a typed broken-link finding naming both the offending
 *   source markdown file path and the broken link target (raw target and
 *   resolved repository-relative path), continuing across all remaining links
 *   and markdown files so every offending file and broken link target is
 *   enumerated deterministically.
 *   Dependency: `FilesystemPort.exists`.
 *   Outcome: returns a fail-closed verification outcome from
 *   {@link selfVerifyTypes} listing every offending file and broken link
 *   target in deterministic sorted order.
 * - `BRANCH-ALL-LINKS-VALID`: Condition: `FilesystemPort.listDirectoryRecursive`
 *   succeeds with at least one markdown file under `docs/agents/`, every
 *   markdown file succeeds under `FilesystemPort.readText`, and every
 *   extracted intra-repository relative markdown link resolves within the
 *   target root and returns `{ ok: true, exists: true }` from
 *   `FilesystemPort.exists`.
 *   Decision: confirms all intra-repository relative links across
 *   `docs/agents/**` resolve to existing targets with zero violations and zero
 *   disk mutations.
 *   Dependency: `StandardsCorpusPort.getInventory`,
 *   `FilesystemPort.listDirectoryRecursive`, `FilesystemPort.readText`,
 *   `FilesystemPort.exists`.
 *   Outcome: returns a pass verification outcome from {@link selfVerifyTypes}
 *   with an empty findings list.
 */

import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import type { SelfVerifyFinding } from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import type { VerifyDocsAgentsLinkIntegrityFn } from "./docsAgentsLinkIntegrityVerifier.interface.ts";

export type {
  VerifyDocsAgentsLinkIntegrityDeps,
  VerifyDocsAgentsLinkIntegrityFn,
  VerifyDocsAgentsLinkIntegrityParams,
  VerifyDocsAgentsLinkIntegrityPayload,
  VerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.interface.ts";

export {
  isVerifyDocsAgentsLinkIntegrityDeps,
  isVerifyDocsAgentsLinkIntegrityFn,
  isVerifyDocsAgentsLinkIntegrityParams,
  isVerifyDocsAgentsLinkIntegrityPayload,
  isVerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.guard.ts";

interface ExtractedRelativeLink {
  readonly rawTarget: string;
  readonly strippedTarget: string;
}

type RelativeResolution =
  | { readonly ok: true; readonly resolvedPath: string }
  | { readonly ok: false; readonly reason: string };

const EXTERNAL_URI_SCHEME_PATTERN = /^[A-Za-z][A-Za-z0-9+.-]+:/;
const WINDOWS_DRIVE_PATTERN = /^[A-Za-z]:/;
const FENCE_LINE_PATTERN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const REF_DEF_PREFIX_PATTERN = /^ {0,3}\[[^\]]+\]:(.*)$/;

function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareFindings(a: SelfVerifyFinding, b: SelfVerifyFinding): number {
  return (
    compareCodeUnits(a.path, b.path) ||
    compareCodeUnits(a.linkTarget ?? "", b.linkTarget ?? "") ||
    compareCodeUnits(a.message, b.message)
  );
}

function makeFinding(
  path: string,
  message: string,
  linkTarget?: string,
): SelfVerifyFinding {
  return linkTarget !== undefined
    ? { kind: "broken-or-escaping-docs-link", path, message, linkTarget }
    : { kind: "broken-or-escaping-docs-link", path, message };
}

function describeFailureDisposition(
  disposition: FilesystemFailureDisposition,
): string {
  switch (disposition) {
    case "not-found":
      return "not-found";
    case "path-escape":
      return "path-escape";
    case "permission-denied":
      return "permission-denied";
    case "io-error":
      return "io-error";
    case "invalid-path":
      return "invalid-path";
  }
  const exhaustive: never = disposition;
  return String(exhaustive);
}

function formatFilesystemFailure(failure: FilesystemFailure): string {
  const dispositionLabel = describeFailureDisposition(failure.disposition);
  const sourceMessage = failure.source.message;
  if (sourceMessage.length > 0 && sourceMessage !== failure.message) {
    return `${dispositionLabel}: ${failure.message} (source: ${sourceMessage})`;
  }
  return `${dispositionLabel}: ${failure.message}`;
}

function stripFencedCodeBlocks(markdown: string): readonly string[] {
  const lines = markdown
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");
  const result: string[] = [];
  let activeFence: { readonly char: string; readonly length: number } | null =
    null;

  for (const line of lines) {
    const match = FENCE_LINE_PATTERN.exec(line);
    if (activeFence !== null) {
      if (
        match !== null &&
        match[1] !== undefined &&
        match[1][0] === activeFence.char &&
        match[1].length >= activeFence.length &&
        (match[2] ?? "").trim().length === 0
      ) {
        activeFence = null;
      }
      continue;
    }
    if (match !== null && match[1] !== undefined) {
      const fence = match[1];
      const rest = match[2] ?? "";
      if (fence[0] !== "`" || !rest.includes("`")) {
        activeFence = { char: fence[0] ?? "`", length: fence.length };
        continue;
      }
    }
    result.push(line);
  }
  return result;
}

function stripInlineCodeSpans(line: string): string {
  let output = "";
  let index = 0;
  while (index < line.length) {
    if (line[index] !== "`") {
      output += line[index];
      index += 1;
      continue;
    }
    let tickCount = 0;
    while (index + tickCount < line.length && line[index + tickCount] === "`") {
      tickCount += 1;
    }
    let search = index + tickCount;
    let foundClose = -1;
    while (search < line.length) {
      if (line[search] !== "`") {
        search += 1;
        continue;
      }
      let closeCount = 0;
      while (
        search + closeCount < line.length &&
        line[search + closeCount] === "`"
      ) {
        closeCount += 1;
      }
      if (closeCount === tickCount) {
        foundClose = search + closeCount;
        break;
      }
      search += closeCount;
    }
    if (foundClose !== -1) {
      output += " ";
      index = foundClose;
    } else {
      output += line.slice(index, index + tickCount);
      index += tickCount;
    }
  }
  return output;
}

function parseLinkDestination(
  text: string,
  startIndex: number,
  stopAtCloseParen: boolean,
): { readonly destination: string; readonly nextIndex: number } | null {
  let index = startIndex;
  while (index < text.length && (text[index] === " " || text[index] === "\t")) {
    index += 1;
  }
  if (index >= text.length) {
    return null;
  }
  if (text[index] === "<") {
    const closeAngle = text.indexOf(">", index + 1);
    if (closeAngle === -1) {
      return null;
    }
    const destination = text.slice(index + 1, closeAngle);
    if (!stopAtCloseParen) {
      return { destination, nextIndex: closeAngle + 1 };
    }
    const closeParen = text.indexOf(")", closeAngle + 1);
    if (closeParen === -1) {
      return null;
    }
    return { destination, nextIndex: closeParen + 1 };
  }

  let cursor = index;
  let parenDepth = 0;
  while (cursor < text.length) {
    const ch = text[cursor];
    if (ch === " " || ch === "\t") {
      break;
    }
    if (ch === "(") {
      parenDepth += 1;
    } else if (ch === ")") {
      if (stopAtCloseParen && parenDepth === 0) {
        break;
      }
      if (parenDepth > 0) {
        parenDepth -= 1;
      }
    }
    cursor += 1;
  }
  const destination = text.slice(index, cursor);
  if (!stopAtCloseParen) {
    return { destination, nextIndex: cursor };
  }
  let closeIndex = cursor;
  while (closeIndex < text.length && text[closeIndex] !== ")") {
    closeIndex += 1;
  }
  if (closeIndex >= text.length) {
    return null;
  }
  return { destination, nextIndex: closeIndex + 1 };
}

function extractReferenceDefinitionTarget(cleanLine: string): string | null {
  const match = REF_DEF_PREFIX_PATTERN.exec(cleanLine);
  if (match === null || match[1] === undefined) {
    return null;
  }
  const parsed = parseLinkDestination(match[1], 0, false);
  return parsed !== null ? parsed.destination : null;
}

function extractInlineLinkTargets(cleanLine: string): readonly string[] {
  const targets: string[] = [];
  let index = 0;
  while (index < cleanLine.length) {
    if (cleanLine[index] !== "[") {
      index += 1;
      continue;
    }
    let depth = 1;
    let cursor = index + 1;
    while (cursor < cleanLine.length && depth > 0) {
      if (cleanLine[cursor] === "\\" && cursor + 1 < cleanLine.length) {
        cursor += 2;
        continue;
      }
      if (cleanLine[cursor] === "[") {
        depth += 1;
      } else if (cleanLine[cursor] === "]") {
        depth -= 1;
      }
      cursor += 1;
    }
    if (depth !== 0 || cleanLine[cursor] !== "(") {
      index += 1;
      continue;
    }
    const parsed = parseLinkDestination(cleanLine, cursor + 1, true);
    if (parsed !== null) {
      targets.push(parsed.destination);
      index = parsed.nextIndex;
    } else {
      index = cursor + 1;
    }
  }
  return targets;
}

function classifyAndNormalizeTarget(
  rawDestination: string,
): ExtractedRelativeLink | null {
  const trimmed = rawDestination.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
    return null;
  }
  if (EXTERNAL_URI_SCHEME_PATTERN.test(trimmed)) {
    return null;
  }
  const hashIndex = trimmed.indexOf("#");
  const queryIndex = trimmed.indexOf("?");
  let cutIndex = trimmed.length;
  if (hashIndex !== -1 && hashIndex < cutIndex) {
    cutIndex = hashIndex;
  }
  if (queryIndex !== -1 && queryIndex < cutIndex) {
    cutIndex = queryIndex;
  }
  const strippedTarget = trimmed.slice(0, cutIndex).trim();
  if (strippedTarget.length === 0) {
    return null;
  }
  return { rawTarget: trimmed, strippedTarget };
}

function extractIntraRepoRelativeLinks(
  markdown: string,
): readonly ExtractedRelativeLink[] {
  const links: ExtractedRelativeLink[] = [];
  const lines = stripFencedCodeBlocks(markdown);

  for (const line of lines) {
    const cleanLine = stripInlineCodeSpans(line);
    const refTarget = extractReferenceDefinitionTarget(cleanLine);
    if (refTarget !== null) {
      const normalized = classifyAndNormalizeTarget(refTarget);
      if (normalized !== null) {
        links.push(normalized);
      }
      continue;
    }
    for (const inlineTarget of extractInlineLinkTargets(cleanLine)) {
      const normalized = classifyAndNormalizeTarget(inlineTarget);
      if (normalized !== null) {
        links.push(normalized);
      }
    }
  }

  return links;
}

function resolveRelativeTarget(
  sourceFilePath: string,
  strippedTarget: string,
): RelativeResolution {
  if (strippedTarget.includes("\0")) {
    return { ok: false, reason: "link target contains NUL byte" };
  }
  if (
    strippedTarget.startsWith("/") ||
    strippedTarget.startsWith("\\") ||
    WINDOWS_DRIVE_PATTERN.test(strippedTarget)
  ) {
    return {
      ok: false,
      reason: "absolute link target escapes declared target root",
    };
  }
  const baseSegments = sourceFilePath
    .replace(/\\/g, "/")
    .split("/")
    .slice(0, -1);
  const stack: string[] = [...baseSegments];
  for (const segment of strippedTarget.replace(/\\/g, "/").split("/")) {
    if (segment === "" || segment === ".") {
      continue;
    }
    if (segment === "..") {
      if (stack.length === 0) {
        return {
          ok: false,
          reason: "relative traversal escapes declared target root",
        };
      }
      stack.pop();
      continue;
    }
    stack.push(segment);
  }
  return {
    ok: true,
    resolvedPath: stack.length === 0 ? "." : stack.join("/"),
  };
}

/**
 * Pure read-only deterministic verifier of `docs/agents/**` markdown
 * intra-repository relative link integrity (`REQ-M2-SVC-04`).
 */
export const verifyDocsAgentsLinkIntegrity: VerifyDocsAgentsLinkIntegrityFn =
  async (deps) => {
    const inventory = deps.standardsCorpusPort.getInventory({}, {});
    const corpusRootPrefix = inventory.corpusRootPrefix;
    const targetRoot = deps.filesystemPort.targetRoot;

    const listOutcome = await deps.filesystemPort.listDirectoryRecursive({
      relativePath: corpusRootPrefix,
    });
    if (!listOutcome.ok) {
      return {
        status: "fail",
        report: {
          targetRoot,
          findings: [
            makeFinding(
              corpusRootPrefix,
              `Failed to list standards corpus root ${corpusRootPrefix}: ${formatFilesystemFailure(listOutcome)}`,
            ),
          ],
        },
      };
    }

    const markdownFiles = listOutcome.entries
      .filter((entry) => entry.toLowerCase().endsWith(".md"))
      .sort(compareCodeUnits);

    if (markdownFiles.length === 0) {
      return {
        status: "fail",
        report: {
          targetRoot,
          findings: [
            makeFinding(
              corpusRootPrefix,
              `Standards corpus root ${corpusRootPrefix} contains zero markdown files.`,
            ),
          ],
        },
      };
    }

    const findings: SelfVerifyFinding[] = [];

    for (const filePath of markdownFiles) {
      const readOutcome = await deps.filesystemPort.readText({
        relativePath: filePath,
      });
      if (!readOutcome.ok) {
        findings.push(
          makeFinding(
            filePath,
            `Failed to read markdown file ${filePath}: ${formatFilesystemFailure(readOutcome)}`,
          ),
        );
        continue;
      }

      const links = extractIntraRepoRelativeLinks(readOutcome.content);
      for (const link of links) {
        const resolved = resolveRelativeTarget(filePath, link.strippedTarget);
        if (!resolved.ok) {
          findings.push(
            makeFinding(
              filePath,
              `Link target ${link.rawTarget} in ${filePath} is invalid or escapes target root: ${resolved.reason}.`,
              link.rawTarget,
            ),
          );
          continue;
        }

        const existsOutcome = await deps.filesystemPort.exists({
          relativePath: resolved.resolvedPath,
        });
        if (!existsOutcome.ok) {
          findings.push(
            makeFinding(
              filePath,
              `Failed to verify link target ${link.rawTarget} (resolved: ${resolved.resolvedPath}) in ${filePath}: ${formatFilesystemFailure(existsOutcome)}`,
              link.rawTarget,
            ),
          );
          continue;
        }

        if (!existsOutcome.exists) {
          findings.push(
            makeFinding(
              filePath,
              `Broken relative markdown link ${link.rawTarget} in ${filePath}: resolved target ${resolved.resolvedPath} does not exist.`,
              link.rawTarget,
            ),
          );
        }
      }
    }

    findings.sort(compareFindings);
    return findings.length > 0
      ? { status: "fail", report: { targetRoot, findings } }
      : { status: "pass", report: { targetRoot, findings: [] } };
  };
