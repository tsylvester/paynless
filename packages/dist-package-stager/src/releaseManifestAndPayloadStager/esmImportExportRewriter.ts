/**
 * @module esmImportExportRewriter
 * Package-internal helper for `releaseManifestAndPayloadStager` that scans
 * top-level ESM `import` and `export` statements in TypeScript-stripped source
 * text (respecting comments, strings, template literals, regex literals, and
 * brace nesting) (`REQ-M5-DPS-02`).
 */

import {
  canPrecedeRegex,
  consumeOptionalSemicolon,
  isIdentChar,
  readStringLiteral,
  skipRegexLiteral,
  skipStringLiteral,
  skipTemplateLiteral,
  skipWhitespaceAndComments,
} from "./esmLexerHelpers.ts";

export interface NamedBinding {
  readonly imported: string;
  readonly local: string;
}

export interface ParsedImportClause {
  readonly defaultLocal?: string;
  readonly namespaceLocal?: string;
  readonly named: readonly NamedBinding[];
}

export interface ParsedImportStatement {
  readonly kind: "import";
  readonly start: number;
  readonly end: number;
  readonly specifier: string;
  readonly clause: ParsedImportClause;
}

export interface ParsedReExportStatement {
  readonly kind: "re-export";
  readonly start: number;
  readonly end: number;
  readonly specifier: string;
  readonly star: boolean;
  readonly namespaceExport?: string;
  readonly named: readonly NamedBinding[];
}

export interface ParsedLocalExportList {
  readonly kind: "local-export-list";
  readonly start: number;
  readonly end: number;
  readonly named: readonly NamedBinding[];
}

export interface ParsedExportDeclaration {
  readonly kind: "export-declaration";
  readonly start: number;
  readonly exportKeywordEnd: number;
  readonly localName: string;
}

export interface ParsedExportDefault {
  readonly kind: "export-default";
  readonly start: number;
  readonly defaultKeywordEnd: number;
}

export type ParsedEsmStatement =
  | ParsedImportStatement
  | ParsedReExportStatement
  | ParsedLocalExportList
  | ParsedExportDeclaration
  | ParsedExportDefault;

function parseNamedList(inner: string): readonly NamedBinding[] {
  const bindings: NamedBinding[] = [];
  const parts = inner.split(",");
  for (const rawPart of parts) {
    const cleaned = rawPart
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/\/\/[^\n]*/g, " ")
      .trim();
    if (cleaned.length === 0) {
      continue;
    }
    const asMatch = /^([A-Za-z0-9_$]+)\s+as\s+([A-Za-z0-9_$]+)$/.exec(cleaned);
    if (asMatch !== null) {
      const imported = asMatch[1];
      const local = asMatch[2];
      if (imported !== undefined && local !== undefined) {
        bindings.push({ imported, local });
      }
      continue;
    }
    const singleMatch = /^([A-Za-z0-9_$]+)$/.exec(cleaned);
    if (singleMatch !== null && singleMatch[1] !== undefined) {
      bindings.push({ imported: singleMatch[1], local: singleMatch[1] });
    }
  }
  return bindings;
}

function parseImportStatement(
  src: string,
  start: number,
): ParsedImportStatement | null {
  let i = skipWhitespaceAndComments(src, start + "import".length);
  if (src[i] === "(" || src[i] === ".") {
    return null;
  }

  const sideEffectStr = readStringLiteral(src, i);
  if (sideEffectStr !== null) {
    return {
      kind: "import",
      start,
      end: consumeOptionalSemicolon(src, sideEffectStr.end),
      specifier: sideEffectStr.value,
      clause: { named: [] },
    };
  }

  let defaultLocal: string | undefined;
  let namespaceLocal: string | undefined;
  let named: readonly NamedBinding[] = [];

  if (src[i] !== "*" && src[i] !== "{") {
    const idStart = i;
    while (i < src.length && isIdentChar(src[i] ?? "")) {
      i += 1;
    }
    if (i === idStart) {
      return null;
    }
    defaultLocal = src.slice(idStart, i);
    i = skipWhitespaceAndComments(src, i);
    if (src[i] === ",") {
      i = skipWhitespaceAndComments(src, i + 1);
    }
  }

  if (src[i] === "*") {
    i = skipWhitespaceAndComments(src, i + 1);
    if (!src.startsWith("as", i) || isIdentChar(src[i + 2] ?? "")) {
      return null;
    }
    i = skipWhitespaceAndComments(src, i + 2);
    const nsStart = i;
    while (i < src.length && isIdentChar(src[i] ?? "")) {
      i += 1;
    }
    if (i === nsStart) {
      return null;
    }
    namespaceLocal = src.slice(nsStart, i);
    i = skipWhitespaceAndComments(src, i);
  } else if (src[i] === "{") {
    const closeIdx = src.indexOf("}", i + 1);
    if (closeIdx === -1) {
      return null;
    }
    named = parseNamedList(src.slice(i + 1, closeIdx));
    i = skipWhitespaceAndComments(src, closeIdx + 1);
  }

  if (!src.startsWith("from", i) || isIdentChar(src[i + 4] ?? "")) {
    return null;
  }
  i = skipWhitespaceAndComments(src, i + 4);
  const spec = readStringLiteral(src, i);
  if (spec === null) {
    return null;
  }

  return {
    kind: "import",
    start,
    end: consumeOptionalSemicolon(src, spec.end),
    specifier: spec.value,
    clause: {
      ...(defaultLocal !== undefined ? { defaultLocal } : {}),
      ...(namespaceLocal !== undefined ? { namespaceLocal } : {}),
      named,
    },
  };
}

function parseExportStatement(
  src: string,
  start: number,
): ParsedEsmStatement | null {
  const afterExport = start + "export".length;
  let i = skipWhitespaceAndComments(src, afterExport);

  if (src[i] === "*") {
    i = skipWhitespaceAndComments(src, i + 1);
    let namespaceExport: string | undefined;
    if (src.startsWith("as", i) && !isIdentChar(src[i + 2] ?? "")) {
      i = skipWhitespaceAndComments(src, i + 2);
      const nsStart = i;
      while (i < src.length && isIdentChar(src[i] ?? "")) {
        i += 1;
      }
      namespaceExport = src.slice(nsStart, i);
      i = skipWhitespaceAndComments(src, i);
    }
    if (!src.startsWith("from", i) || isIdentChar(src[i + 4] ?? "")) {
      return null;
    }
    i = skipWhitespaceAndComments(src, i + 4);
    const spec = readStringLiteral(src, i);
    if (spec === null) {
      return null;
    }
    return {
      kind: "re-export",
      start,
      end: consumeOptionalSemicolon(src, spec.end),
      specifier: spec.value,
      star: true,
      ...(namespaceExport !== undefined ? { namespaceExport } : {}),
      named: [],
    };
  }

  if (src[i] === "{") {
    const closeIdx = src.indexOf("}", i + 1);
    if (closeIdx === -1) {
      return null;
    }
    const named = parseNamedList(src.slice(i + 1, closeIdx));
    const afterBrace = skipWhitespaceAndComments(src, closeIdx + 1);
    if (
      src.startsWith("from", afterBrace) &&
      !isIdentChar(src[afterBrace + 4] ?? "")
    ) {
      const specIdx = skipWhitespaceAndComments(src, afterBrace + 4);
      const spec = readStringLiteral(src, specIdx);
      if (spec === null) {
        return null;
      }
      return {
        kind: "re-export",
        start,
        end: consumeOptionalSemicolon(src, spec.end),
        specifier: spec.value,
        star: false,
        named,
      };
    }
    return {
      kind: "local-export-list",
      start,
      end: consumeOptionalSemicolon(src, closeIdx + 1),
      named,
    };
  }

  if (src.startsWith("default", i) && !isIdentChar(src[i + 7] ?? "")) {
    return {
      kind: "export-default",
      start,
      defaultKeywordEnd: i + 7,
    };
  }

  const declMatch =
    /^(?:async\s+function\*?|function\*?|class|const|let|var)\s+([A-Za-z0-9_$]+)/.exec(
      src.slice(i, i + 128),
    );
  if (declMatch !== null && declMatch[1] !== undefined) {
    return {
      kind: "export-declaration",
      start,
      exportKeywordEnd: afterExport,
      localName: declMatch[1],
    };
  }

  return null;
}

/**
 * Scans all top-level ESM `import` and `export` statements in stripped JS/ESM
 * source code while skipping strings, comments, regex literals, template
 * literals, and nested blocks.
 */
export function scanTopLevelEsmStatements(
  src: string,
): readonly ParsedEsmStatement[] {
  const statements: ParsedEsmStatement[] = [];
  let i = 0;
  let braceDepth = 0;
  let prevChar = "";
  let prevWord = "";
  const len = src.length;

  while (i < len) {
    const ch = src[i] ?? "";
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      i = skipStringLiteral(src, i);
      prevChar = ch;
      prevWord = "";
      continue;
    }
    if (ch === "`") {
      i = skipTemplateLiteral(src, i);
      prevChar = "`";
      prevWord = "";
      continue;
    }
    if (ch === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) {
      i = skipWhitespaceAndComments(src, i);
      continue;
    }
    if (ch === "/" && canPrecedeRegex(prevChar, prevWord)) {
      const end = skipRegexLiteral(src, i);
      if (end > i + 1) {
        i = end;
        prevChar = "/";
        prevWord = "";
        continue;
      }
    }
    if (ch === "{") {
      braceDepth += 1;
      prevChar = "{";
      prevWord = "";
      i += 1;
      continue;
    }
    if (ch === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      prevChar = "}";
      prevWord = "";
      i += 1;
      continue;
    }

    if (isIdentChar(ch)) {
      const wordStart = i;
      while (i < len && isIdentChar(src[i] ?? "")) {
        i += 1;
      }
      const word = src.slice(wordStart, i);
      if (braceDepth === 0 && prevChar !== ".") {
        if (word === "import") {
          const parsed = parseImportStatement(src, wordStart);
          if (parsed !== null) {
            statements.push(parsed);
            i = parsed.end;
            prevChar = ";";
            prevWord = "";
            continue;
          }
        }
        if (word === "export") {
          const parsed = parseExportStatement(src, wordStart);
          if (parsed !== null) {
            statements.push(parsed);
            if (parsed.kind === "export-declaration") {
              i = parsed.exportKeywordEnd;
            } else if (parsed.kind === "export-default") {
              i = parsed.defaultKeywordEnd;
            } else {
              i = parsed.end;
            }
            prevChar = ";";
            prevWord = "";
            continue;
          }
        }
      }
      prevChar = word[word.length - 1] ?? "";
      prevWord = word;
      continue;
    }

    prevChar = ch;
    prevWord = "";
    i += 1;
  }

  return statements;
}

/**
 * Scans dynamic `import("...")` string literal specifiers anywhere in source
 * code (outside comments, regex literals, and strings).
 */
export function scanDynamicImportSpecifiers(src: string): readonly string[] {
  const specifiers: string[] = [];
  let i = 0;
  let prevChar = "";
  let prevWord = "";
  const len = src.length;
  while (i < len) {
    const ch = src[i] ?? "";
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      i = skipStringLiteral(src, i);
      prevChar = ch;
      prevWord = "";
      continue;
    }
    if (ch === "`") {
      i = skipTemplateLiteral(src, i);
      prevChar = "`";
      prevWord = "";
      continue;
    }
    if (ch === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) {
      i = skipWhitespaceAndComments(src, i);
      continue;
    }
    if (ch === "/" && canPrecedeRegex(prevChar, prevWord)) {
      const end = skipRegexLiteral(src, i);
      if (end > i + 1) {
        i = end;
        prevChar = "/";
        prevWord = "";
        continue;
      }
    }
    if (isIdentChar(ch)) {
      const wordStart = i;
      while (i < len && isIdentChar(src[i] ?? "")) {
        i += 1;
      }
      const word = src.slice(wordStart, i);
      if (word === "import" && prevChar !== ".") {
        const parenIdx = skipWhitespaceAndComments(src, i);
        if (src[parenIdx] === "(") {
          const argIdx = skipWhitespaceAndComments(src, parenIdx + 1);
          const spec = readStringLiteral(src, argIdx);
          if (spec !== null) {
            specifiers.push(spec.value);
            i = spec.end;
            prevChar = ")";
            prevWord = "";
            continue;
          }
        }
      }
      prevChar = word[word.length - 1] ?? "";
      prevWord = word;
      continue;
    }
    prevChar = ch;
    prevWord = "";
    i += 1;
  }
  return specifiers;
}
