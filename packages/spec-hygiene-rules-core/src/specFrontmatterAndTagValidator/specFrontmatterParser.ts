/**
 * Private YAML front-matter parsing, field extraction, and RFC 2119 body
 * validation helpers for `specFrontmatterAndTagValidator`. Package-internal
 * and omitted from `exports`.
 */

import { isSpecStatus } from "../specHygieneTypes/specHygieneTypes.guard.ts";
import type {
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneRuleId,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";
import { REQUIRED_FRONTMATTER_KEYS } from "./specFrontmatterAndTagValidator.interface.ts";

const SPEC_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const RFC2119_KEYWORD_PATTERN =
  /\b(?:MUST NOT|MUST|SHALL NOT|SHALL|SHOULD NOT|SHOULD|REQUIRED|RECOMMENDED|MAY|OPTIONAL)\b/;
const RFC2119_FORBIDDEN_MAY_NOT_PATTERN = /\bMAY NOT\b/;
const RFC2119_CITATION_PATTERN = /\bRFC\s*2119\b/i;

export type YamlFieldValue = string | readonly string[];

export function diag(
  filePath: string,
  ruleId: SpecHygieneRuleId,
  message: string,
  line?: number,
): SpecHygieneDiagnostic {
  return {
    filePath,
    ruleId,
    severity: "error",
    message,
    ...(line !== undefined ? { line } : {}),
  };
}

export function normalizeLf(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function stripQuotes(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return "";
  const first = trimmed[0];
  const last = trimmed[trimmed.length - 1];
  if (first === '"' || first === "'") {
    return trimmed.length >= 2 && last === first ? trimmed.slice(1, -1) : null;
  }
  return trimmed;
}

function parseInlineArray(raw: string): readonly string[] | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return null;
  const inner = trimmed.slice(1, -1).trim();
  if (inner.length === 0) return [];
  const result: string[] = [];
  for (const part of inner.split(",")) {
    const unquoted = stripQuotes(part);
    if (unquoted === null || unquoted.length === 0) return null;
    result.push(unquoted);
  }
  return result;
}

export function parseSimpleYamlFrontmatter(
  filePath: string,
  yamlLines: readonly string[],
): {
  readonly entries: ReadonlyMap<string, YamlFieldValue>;
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
} {
  const entries = new Map<string, YamlFieldValue>();
  const diagnostics: SpecHygieneDiagnostic[] = [];
  let activeListKey: string | null = null;
  let activeList: string[] = [];

  const flushActiveList = (): void => {
    if (activeListKey !== null) {
      entries.set(activeListKey, activeList);
      activeListKey = null;
      activeList = [];
    }
  };

  for (let i = 0; i < yamlLines.length; i += 1) {
    const lineNum = i + 2;
    const rawLine = yamlLines[i] ?? "";
    const trimmed = rawLine.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) continue;

    if (/^\s+-\s+/.test(rawLine) || /^\s+-$/.test(rawLine)) {
      if (activeListKey === null) {
        diagnostics.push(
          diag(
            filePath,
            "frontmatter-malformed",
            "Unexpected YAML list item outside a list field.",
            lineNum,
          ),
        );
        continue;
      }
      const unquoted = stripQuotes(rawLine.replace(/^\s+-\s*/, ""));
      if (unquoted === null || unquoted.length === 0) {
        diagnostics.push(
          diag(
            filePath,
            "frontmatter-malformed",
            `Malformed list item in '${activeListKey}'.`,
            lineNum,
          ),
        );
        continue;
      }
      activeList.push(unquoted);
      continue;
    }

    flushActiveList();

    if (/^\s/.test(rawLine)) {
      diagnostics.push(
        diag(
          filePath,
          "frontmatter-malformed",
          "Unexpected leading indentation in YAML front matter.",
          lineNum,
        ),
      );
      continue;
    }

    const colonIndex = rawLine.indexOf(":");
    if (colonIndex <= 0) {
      diagnostics.push(
        diag(
          filePath,
          "frontmatter-malformed",
          "Expected 'key: value' pair in YAML front matter.",
          lineNum,
        ),
      );
      continue;
    }

    const key = rawLine.slice(0, colonIndex).trim();
    const rest = rawLine.slice(colonIndex + 1).trim();

    if (entries.has(key)) {
      diagnostics.push(
        diag(
          filePath,
          "frontmatter-malformed",
          `Duplicate YAML front-matter key '${key}'.`,
          lineNum,
        ),
      );
      continue;
    }

    if (rest.length === 0) {
      activeListKey = key;
      activeList = [];
      continue;
    }

    if (rest.startsWith("[")) {
      const parsedArray = parseInlineArray(rest);
      if (parsedArray === null) {
        diagnostics.push(
          diag(
            filePath,
            "frontmatter-malformed",
            `Malformed inline YAML array for '${key}'.`,
            lineNum,
          ),
        );
      } else {
        entries.set(key, parsedArray);
      }
      continue;
    }

    const unquoted = stripQuotes(rest);
    if (unquoted === null) {
      diagnostics.push(
        diag(
          filePath,
          "frontmatter-malformed",
          `Unclosed quote in YAML value for '${key}'.`,
          lineNum,
        ),
      );
    } else {
      entries.set(key, unquoted);
    }
  }

  flushActiveList();
  return { entries, diagnostics };
}

export function extractValidatedFrontmatter(
  filePath: string,
  entries: ReadonlyMap<string, YamlFieldValue>,
): {
  readonly frontmatter: SpecFrontmatter | null;
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
} {
  const diagnostics: SpecHygieneDiagnostic[] = [];

  for (const key of REQUIRED_FRONTMATTER_KEYS) {
    if (!entries.has(key)) {
      diagnostics.push(
        diag(
          filePath,
          "frontmatter-missing-field",
          `Missing required YAML front-matter field '${key}'.`,
          1,
        ),
      );
    }
  }

  const rawSpecId = entries.get("spec-id");
  const specId =
    typeof rawSpecId === "string" && SPEC_ID_PATTERN.test(rawSpecId)
      ? rawSpecId
      : null;
  if (rawSpecId !== undefined && specId === null) {
    diagnostics.push(
      diag(
        filePath,
        "frontmatter-invalid-spec-id",
        "YAML front-matter 'spec-id' must be a lowercase kebab-case identifier.",
        1,
      ),
    );
  }

  const rawVersion = entries.get("version");
  const version =
    typeof rawVersion === "string" && SEMVER_PATTERN.test(rawVersion)
      ? rawVersion
      : null;
  if (rawVersion !== undefined && version === null) {
    diagnostics.push(
      diag(
        filePath,
        "frontmatter-invalid-version",
        "YAML front-matter 'version' must match MAJOR.MINOR.PATCH with optional build metadata.",
        1,
      ),
    );
  }

  const rawStatus = entries.get("status");
  const status = isSpecStatus(rawStatus) ? rawStatus : null;
  if (rawStatus !== undefined && status === null) {
    diagnostics.push(
      diag(
        filePath,
        "frontmatter-invalid-status",
        "YAML front-matter 'status' must be one of Draft, Review, Candidate, Final, Deprecated, or Superseded.",
        1,
      ),
    );
  }

  const listFields: Record<
    "requires" | "supersedes" | "errata",
    readonly string[] | null
  > = {
    requires: null,
    supersedes: null,
    errata: null,
  };
  for (const listKey of ["requires", "supersedes", "errata"] as const) {
    const rawList = entries.get(listKey);
    if (rawList !== undefined) {
      if (Array.isArray(rawList)) {
        listFields[listKey] = rawList;
      } else {
        diagnostics.push(
          diag(
            filePath,
            "frontmatter-invalid-list-field",
            `YAML front-matter '${listKey}' must be a YAML list of strings.`,
            1,
          ),
        );
      }
    }
  }

  const frontmatter: SpecFrontmatter | null =
    specId !== null &&
    version !== null &&
    status !== null &&
    listFields.requires !== null &&
    listFields.supersedes !== null &&
    listFields.errata !== null
      ? {
          specId,
          version,
          status,
          requires: listFields.requires,
          supersedes: listFields.supersedes,
          errata: listFields.errata,
        }
      : null;

  return { frontmatter, diagnostics };
}

export function validateRfc2119Body(
  filePath: string,
  body: string,
  bodyStartLine: number,
): readonly SpecHygieneDiagnostic[] {
  const diagnostics: SpecHygieneDiagnostic[] = [];
  const lines = body.split("\n");
  let inFence = false;
  let hasNormativeKeyword = false;
  let firstKeywordLine: number | undefined;
  let hasRfc2119Citation = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (RFC2119_CITATION_PATTERN.test(line)) hasRfc2119Citation = true;
    if (RFC2119_FORBIDDEN_MAY_NOT_PATTERN.test(line)) {
      diagnostics.push(
        diag(
          filePath,
          "rfc2119-normative-discipline",
          "Forbidden non-RFC 2119 keyword 'MAY NOT' detected; use 'MUST NOT' or 'SHOULD NOT'.",
          bodyStartLine + i,
        ),
      );
    }
    if (RFC2119_KEYWORD_PATTERN.test(line)) {
      hasNormativeKeyword = true;
      if (firstKeywordLine === undefined) firstKeywordLine = bodyStartLine + i;
    }
  }

  if (hasNormativeKeyword && !hasRfc2119Citation) {
    diagnostics.push(
      diag(
        filePath,
        "rfc2119-normative-discipline",
        "Specification uses uppercase RFC 2119 normative keywords without declaring RFC 2119 interpretation.",
        firstKeywordLine,
      ),
    );
  }
  return diagnostics;
}
