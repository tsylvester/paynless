/**
 * @module esmBundleCodegen
 * Package-internal code generation helper for `esmModuleBundler` rewriting
 * per-module imports and exports into zero-external-dependency factory bodies
 * (`REQ-M5-DPS-02`).
 */

import type {
  NamedBinding,
  ParsedEsmStatement,
  ParsedImportClause,
} from "./esmImportExportRewriter.ts";

export interface DiscoveredModule {
  readonly relativePath: string;
  readonly strippedCode: string;
  readonly statements: readonly ParsedEsmStatement[];
  readonly resolvedDeps: ReadonlyMap<string, string>;
}

interface TextReplacement {
  readonly start: number;
  readonly end: number;
  readonly replacement: string;
}

function isNodeBuiltinSpecifier(specifier: string): boolean {
  return specifier.startsWith("node:");
}

function applyReplacements(
  source: string,
  replacements: readonly TextReplacement[],
): string {
  const sorted = [...replacements].sort((a, b) => a.start - b.start);
  let out = "";
  let cursor = 0;
  for (const item of sorted) {
    if (item.start < cursor) {
      continue;
    }
    out += source.slice(cursor, item.start);
    out += item.replacement;
    cursor = item.end;
  }
  out += source.slice(cursor);
  return out;
}

function formatNamedDestructure(bindings: readonly NamedBinding[]): string {
  return bindings
    .map((b) =>
      b.imported === b.local ? b.local : `${b.imported}: ${b.local}`,
    )
    .join(", ");
}

function buildImportBindingCode(
  clause: ParsedImportClause,
  defaultExpr: string,
  namespaceExpr: string,
  tempVarName: string,
): string {
  const parts: string[] = [];
  const needsTemp =
    clause.defaultLocal !== undefined &&
    (clause.namespaceLocal !== undefined || clause.named.length > 0) &&
    defaultExpr === `${namespaceExpr}.default`;

  const nsRef = needsTemp ? tempVarName : namespaceExpr;
  if (needsTemp) {
    parts.push(`const ${tempVarName} = ${namespaceExpr};`);
  }
  if (clause.defaultLocal !== undefined) {
    const defRef = needsTemp ? `${tempVarName}.default` : defaultExpr;
    parts.push(`const ${clause.defaultLocal} = ${defRef};`);
  }
  if (clause.namespaceLocal !== undefined) {
    parts.push(`const ${clause.namespaceLocal} = ${nsRef};`);
  }
  if (clause.named.length > 0) {
    parts.push(`const { ${formatNamedDestructure(clause.named)} } = ${nsRef};`);
  }
  return parts.join(" ");
}

/**
 * Rewrites a discovered module's stripped ESM source into either a dependency
 * factory body (`isEntry === false`) or the top-level entry module body
 * (`isEntry === true`).
 */
export function rewriteModuleBody(
  mod: DiscoveredModule,
  isEntry: boolean,
  nodeIdMap: ReadonlyMap<string, number>,
  depIdMap: ReadonlyMap<string, number>,
): string {
  const replacements: TextReplacement[] = [];
  const deferredExports: [string, string][] = [];
  let tempCounter = 0;

  for (const stmt of mod.statements) {
    if (stmt.kind === "import") {
      tempCounter += 1;
      const tmp = `__paynless_imp_${tempCounter}`;
      if (isNodeBuiltinSpecifier(stmt.specifier)) {
        const nodeIdx = nodeIdMap.get(stmt.specifier) ?? 0;
        const code = buildImportBindingCode(
          stmt.clause,
          `__paynless_node_def_${nodeIdx}`,
          `__paynless_node_ns_${nodeIdx}`,
          tmp,
        );
        replacements.push({
          start: stmt.start,
          end: stmt.end,
          replacement: code,
        });
      } else {
        const targetPath = mod.resolvedDeps.get(stmt.specifier) ?? "";
        const depId = depIdMap.get(targetPath) ?? 0;
        const reqExpr = `__paynless_req(${depId})`;
        const code = buildImportBindingCode(
          stmt.clause,
          `${reqExpr}.default`,
          reqExpr,
          tmp,
        );
        replacements.push({
          start: stmt.start,
          end: stmt.end,
          replacement: code.length > 0 ? code : `${reqExpr};`,
        });
      }
      continue;
    }

    if (stmt.kind === "re-export") {
      tempCounter += 1;
      const tmp = `__paynless_reexp_${tempCounter}`;
      const sourceExpr = isNodeBuiltinSpecifier(stmt.specifier)
        ? `__paynless_node_ns_${nodeIdMap.get(stmt.specifier) ?? 0}`
        : `__paynless_req(${depIdMap.get(mod.resolvedDeps.get(stmt.specifier) ?? "") ?? 0})`;

      if (isEntry) {
        if (stmt.star && stmt.namespaceExport !== undefined) {
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: `export const ${stmt.namespaceExport} = ${sourceExpr};`,
          });
        } else if (stmt.named.length > 0) {
          const decls = stmt.named
            .map((b) => `export const ${b.local} = ${tmp}.${b.imported};`)
            .join(" ");
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: `const ${tmp} = ${sourceExpr}; ${decls}`,
          });
        } else {
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: "",
          });
        }
      } else {
        if (stmt.star && stmt.namespaceExport !== undefined) {
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: `__exports.${stmt.namespaceExport} = ${sourceExpr};`,
          });
        } else if (stmt.star) {
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: `Object.assign(__exports, ${sourceExpr});`,
          });
        } else if (stmt.named.length > 0) {
          const assigns = stmt.named
            .map((b) => `__exports.${b.local} = ${tmp}.${b.imported};`)
            .join(" ");
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: `const ${tmp} = ${sourceExpr}; ${assigns}`,
          });
        } else {
          replacements.push({
            start: stmt.start,
            end: stmt.end,
            replacement: "",
          });
        }
      }
      continue;
    }

    if (isEntry) {
      continue;
    }

    if (stmt.kind === "local-export-list") {
      for (const b of stmt.named) {
        deferredExports.push([b.local, b.imported]);
      }
      replacements.push({ start: stmt.start, end: stmt.end, replacement: "" });
      continue;
    }

    if (stmt.kind === "export-declaration") {
      deferredExports.push([stmt.localName, stmt.localName]);
      replacements.push({
        start: stmt.start,
        end: stmt.exportKeywordEnd,
        replacement: "",
      });
      continue;
    }

    if (stmt.kind === "export-default") {
      replacements.push({
        start: stmt.start,
        end: stmt.defaultKeywordEnd,
        replacement: "__exports.default = ",
      });
    }
  }

  let body = applyReplacements(mod.strippedCode, replacements);
  if (!isEntry && deferredExports.length > 0) {
    const exportLines = deferredExports
      .map(
        ([exportName, localName]) => `__exports.${exportName} = ${localName};`,
      )
      .join("\n");
    body = `${body}\n${exportLines}`;
  }
  return body;
}
