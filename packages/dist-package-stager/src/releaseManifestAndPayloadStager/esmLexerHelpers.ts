/**
 * @module esmLexerHelpers
 * Package-internal lexer primitives for `esmImportExportRewriter` skipping
 * whitespace, comments, string literals, template literals, and regex literals
 * (`REQ-M5-DPS-02`).
 */

const REGEX_PRECEDING_KEYWORDS: ReadonlySet<string> = new Set([
  "return",
  "case",
  "throw",
  "typeof",
  "void",
  "delete",
  "in",
  "instanceof",
  "new",
  "of",
  "await",
  "yield",
  "else",
  "do",
]);

export function isIdentChar(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

export function skipWhitespaceAndComments(src: string, index: number): number {
  let i = index;
  const len = src.length;
  while (i < len) {
    const ch = src[i];
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i += 1;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      i += 2;
      while (i < len && src[i] !== "\n") {
        i += 1;
      }
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < len && !(src[i] === "*" && src[i + 1] === "/")) {
        i += 1;
      }
      i = Math.min(len, i + 2);
      continue;
    }
    break;
  }
  return i;
}

export function skipStringLiteral(src: string, start: number): number {
  const quote = src[start];
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i + 1;
    }
    i += 1;
  }
  return src.length;
}

export function skipTemplateLiteral(src: string, start: number): number {
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "`") {
      return i + 1;
    }
    if (ch === "$" && src[i + 1] === "{") {
      i += 2;
      let depth = 1;
      while (i < src.length && depth > 0) {
        const inner = src[i];
        if (inner === "'" || inner === '"') {
          i = skipStringLiteral(src, i);
          continue;
        }
        if (inner === "`") {
          i = skipTemplateLiteral(src, i);
          continue;
        }
        if (inner === "/" && (src[i + 1] === "/" || src[i + 1] === "*")) {
          i = skipWhitespaceAndComments(src, i);
          continue;
        }
        if (inner === "{") {
          depth += 1;
        } else if (inner === "}") {
          depth -= 1;
        }
        i += 1;
      }
      continue;
    }
    i += 1;
  }
  return src.length;
}

export function skipRegexLiteral(src: string, start: number): number {
  let i = start + 1;
  let inCharClass = false;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      return start + 1;
    }
    if (ch === "[") {
      inCharClass = true;
      i += 1;
      continue;
    }
    if (ch === "]" && inCharClass) {
      inCharClass = false;
      i += 1;
      continue;
    }
    if (ch === "/" && !inCharClass) {
      i += 1;
      while (i < src.length && /[a-zA-Z]/.test(src[i] ?? "")) {
        i += 1;
      }
      return i;
    }
    i += 1;
  }
  return src.length;
}

export function canPrecedeRegex(prevChar: string, prevWord: string): boolean {
  if (prevWord.length > 0) {
    return REGEX_PRECEDING_KEYWORDS.has(prevWord);
  }
  if (prevChar === "") {
    return true;
  }
  return "([{,;:?!=+-*%&|^~<>\n".includes(prevChar);
}

export function readStringLiteral(
  src: string,
  start: number,
): { readonly value: string; readonly end: number } | null {
  const quote = src[start];
  if (quote !== '"' && quote !== "'") {
    return null;
  }
  const end = skipStringLiteral(src, start);
  const raw = src.slice(start + 1, end - 1);
  return { value: raw, end };
}

export function consumeOptionalSemicolon(src: string, index: number): number {
  const next = skipWhitespaceAndComments(src, index);
  return src[next] === ";" ? next + 1 : index;
}
