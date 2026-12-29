/**
 * @module esmModuleBundler
 * Package-internal helper for `releaseManifestAndPayloadStager` implementing
 * Node.js `>= 22.18.0` built-in `node:module` `stripTypeScriptTypes` single-file
 * stripping and zero-external-dependency topological ESM bundling across
 * workspace `@paynless/*` packages and relative `.ts`/`.mts` modules
 * (`REQ-M5-DPS-02`).
 */

import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { ReleaseStagingFailure } from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import { rewriteModuleBody } from "./esmBundleCodegen.ts";
import type { DiscoveredModule } from "./esmBundleCodegen.ts";
import {
  scanDynamicImportSpecifiers,
  scanTopLevelEsmStatements,
} from "./esmImportExportRewriter.ts";
import type {
  StripTypeScriptToSelfContainedEsmFn,
  StripTypeScriptToSelfContainedEsmResult,
} from "./releaseManifestAndPayloadStager.interface.ts";

function makeEsmStripFailure(
  message: string,
  offendingPath?: string,
  detail?: string,
): ReleaseStagingFailure {
  return Object.freeze({
    ok: false,
    disposition: "esmStripFailure",
    message,
    ...(offendingPath !== undefined ? { offendingPath } : {}),
    ...(detail !== undefined ? { detail } : {}),
  });
}

function splitShebang(source: string): {
  readonly shebang: string;
  readonly body: string;
} {
  if (source.startsWith("#!")) {
    const newlineIdx = source.indexOf("\n");
    if (newlineIdx === -1) {
      return { shebang: `${source}\n`, body: "" };
    }
    return {
      shebang: source.slice(0, newlineIdx + 1),
      body: source.slice(newlineIdx + 1),
    };
  }
  return { shebang: "", body: source };
}

function isNodeBuiltinSpecifier(specifier: string): boolean {
  return specifier.startsWith("node:");
}

function isRelativeSpecifier(specifier: string): boolean {
  return specifier.startsWith("./") || specifier.startsWith("../");
}

function isWorkspacePackageSpecifier(specifier: string): boolean {
  return specifier.startsWith("@paynless/");
}

function stripTypesOrFail(
  body: string,
  relativePath: string,
): { readonly ok: true; readonly code: string } | ReleaseStagingFailure {
  try {
    const stripped = stripTypeScriptTypes(body, { mode: "strip" });
    return { ok: true, code: stripped };
  } catch (error: unknown) {
    const detail = error instanceof Error ? error.message : String(error);
    return makeEsmStripFailure(
      `Failed to strip TypeScript types from ${relativePath}: ${detail}`,
      relativePath,
      detail,
    );
  }
}

/**
 * Pure synchronous helper stripping TypeScript syntax to zero-external-dep ESM
 * via Node.js `>= 22.18.0` built-in `node:module` `stripTypeScriptTypes`,
 * rejecting bare non-`node:` external imports (`REQ-M5-DPS-02`).
 *
 * @example
 * // Covers: REQ-M5-DPS-02
 * const stripped = stripTypeScriptToSelfContainedEsm(
 *   'import fs from "node:fs";\nexport const ok: boolean = Boolean(fs);\n',
 *   "bin/paynless.mts",
 * );
 */
export const stripTypeScriptToSelfContainedEsm: StripTypeScriptToSelfContainedEsmFn =
  (
    source: unknown,
    relativePath: unknown,
  ): StripTypeScriptToSelfContainedEsmResult => {
    if (typeof source !== "string") {
      return makeEsmStripFailure("TypeScript source must be a string.");
    }
    if (typeof relativePath !== "string" || relativePath.trim().length === 0) {
      return makeEsmStripFailure(
        "relativePath must be a non-blank path string.",
      );
    }

    const { shebang, body } = splitShebang(source);
    const stripped = stripTypesOrFail(body, relativePath);
    if (!stripped.ok) {
      return stripped;
    }

    const statements = scanTopLevelEsmStatements(stripped.code);
    for (const stmt of statements) {
      if (stmt.kind === "import" || stmt.kind === "re-export") {
        if (
          !isNodeBuiltinSpecifier(stmt.specifier) &&
          !isRelativeSpecifier(stmt.specifier)
        ) {
          return makeEsmStripFailure(
            `External non-node import specifier "${stmt.specifier}" is forbidden in self-contained ESM (${relativePath}).`,
            relativePath,
            stmt.specifier,
          );
        }
      }
    }

    const dynamicSpecs = scanDynamicImportSpecifiers(stripped.code);
    for (const spec of dynamicSpecs) {
      if (!isNodeBuiltinSpecifier(spec) && !isRelativeSpecifier(spec)) {
        return makeEsmStripFailure(
          `Dynamic external non-node import "${spec}" is forbidden in self-contained ESM (${relativePath}).`,
          relativePath,
          spec,
        );
      }
    }

    return Object.freeze({
      ok: true,
      code: `${shebang}${stripped.code}`,
    });
  };

function extractExportTarget(entry: unknown): string | null {
  if (typeof entry === "string") {
    return entry;
  }
  if (typeof entry === "object" && entry !== null && !Array.isArray(entry)) {
    const rec = entry as Record<string, unknown>;
    if (typeof rec.import === "string") {
      return rec.import;
    }
    if (typeof rec.default === "string") {
      return rec.default;
    }
  }
  return null;
}

async function resolveWorkspaceSpecifier(
  specifier: string,
  repositoryFilesystemPort: FilesystemPort,
  pkgExportsCache: Map<string, Readonly<Record<string, unknown>>>,
): Promise<string | null> {
  const withoutScope = specifier.slice("@paynless/".length);
  const slashIdx = withoutScope.indexOf("/");
  const pkgDirName =
    slashIdx === -1 ? withoutScope : withoutScope.slice(0, slashIdx);
  const subpathKey =
    slashIdx === -1 ? "." : `./${withoutScope.slice(slashIdx + 1)}`;

  let exportsMap = pkgExportsCache.get(pkgDirName);
  if (exportsMap === undefined) {
    const pkgJsonPath = `packages/${pkgDirName}/package.json`;
    const readOutcome = await repositoryFilesystemPort.readText({
      relativePath: pkgJsonPath,
    });
    if (!readOutcome.ok) {
      return null;
    }
    try {
      const parsed = JSON.parse(readOutcome.content) as Record<string, unknown>;
      const rawExports = parsed.exports;
      if (
        typeof rawExports === "object" &&
        rawExports !== null &&
        !Array.isArray(rawExports)
      ) {
        exportsMap = rawExports as Readonly<Record<string, unknown>>;
        pkgExportsCache.set(pkgDirName, exportsMap);
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }

  const target = extractExportTarget(exportsMap[subpathKey]);
  if (target === null) {
    return null;
  }
  return path.posix.normalize(`packages/${pkgDirName}/${target}`);
}

function resolveRelativePath(
  fromModulePath: string,
  specifier: string,
): string {
  const baseDir = path.posix.dirname(fromModulePath);
  const joined = baseDir === "." ? specifier : `${baseDir}/${specifier}`;
  return path.posix.normalize(joined);
}

/**
 * Bundles an entrypoint (such as `bin/paynless.mjs` or a Class A `.mts`
 * script) and all transitive `@paynless/*` / relative workspace `.ts`/`.mts`
 * dependencies into a single self-contained zero-`node_modules` ESM file
 * using Node.js built-in `stripTypeScriptTypes` (`REQ-M5-DPS-02`).
 */
export async function bundleEntrypointToSelfContainedEsm(params: {
  readonly entryRelativePath: string;
  readonly entrySource: string;
  readonly repositoryFilesystemPort: FilesystemPort;
  readonly ensureNodeShebang?: boolean;
}): Promise<StripTypeScriptToSelfContainedEsmResult> {
  const { shebang, body } = splitShebang(params.entrySource);
  const finalShebang =
    shebang.length > 0
      ? shebang
      : params.ensureNodeShebang === true
        ? "#!/usr/bin/env node\n"
        : "";

  const entryStripped = stripTypesOrFail(body, params.entryRelativePath);
  if (!entryStripped.ok) {
    return entryStripped;
  }

  const entryStatements = scanTopLevelEsmStatements(entryStripped.code);
  for (const stmt of entryStatements) {
    if (
      stmt.kind === "re-export" &&
      stmt.star &&
      stmt.namespaceExport === undefined
    ) {
      return makeEsmStripFailure(
        `Un-namespaced "export * from ${JSON.stringify(stmt.specifier)}" is forbidden in self-contained entry ESM (${params.entryRelativePath}).`,
        params.entryRelativePath,
        stmt.specifier,
      );
    }
  }

  const hasLocalImports = entryStatements.some(
    (s) =>
      (s.kind === "import" || s.kind === "re-export") &&
      (isRelativeSpecifier(s.specifier) ||
        isWorkspacePackageSpecifier(s.specifier)),
  );

  if (!hasLocalImports) {
    const entryDynamicSpecs = scanDynamicImportSpecifiers(entryStripped.code);
    for (const dynSpec of entryDynamicSpecs) {
      if (!isNodeBuiltinSpecifier(dynSpec)) {
        return makeEsmStripFailure(
          `Dynamic non-node import "${dynSpec}" is forbidden in self-contained ESM (${params.entryRelativePath}).`,
          params.entryRelativePath,
          dynSpec,
        );
      }
    }
    return stripTypeScriptToSelfContainedEsm(
      `${finalShebang}${body}`,
      params.entryRelativePath,
    );
  }

  const pkgExportsCache = new Map<string, Readonly<Record<string, unknown>>>();
  const discovered = new Map<string, DiscoveredModule>();
  const visiting = new Set<string>();
  const topoOrder: DiscoveredModule[] = [];
  const nodeBuiltins = new Set<string>();

  async function visitModule(
    modulePath: string,
    preloadedSource?: string,
  ): Promise<ReleaseStagingFailure | null> {
    if (discovered.has(modulePath)) {
      return null;
    }
    if (visiting.has(modulePath)) {
      return makeEsmStripFailure(
        `Circular module dependency detected at ${modulePath}.`,
        modulePath,
        "circular-dependency",
      );
    }
    visiting.add(modulePath);

    let rawSource = preloadedSource;
    if (rawSource === undefined) {
      const readRes = await params.repositoryFilesystemPort.readText({
        relativePath: modulePath,
      });
      if (!readRes.ok) {
        return makeEsmStripFailure(
          `Unable to read workspace dependency ${modulePath}: ${readRes.message}`,
          modulePath,
          readRes.disposition,
        );
      }
      rawSource = readRes.content;
    }

    const { body: modBody } = splitShebang(rawSource);
    const stripped = stripTypesOrFail(modBody, modulePath);
    if (!stripped.ok) {
      return stripped;
    }

    const statements = scanTopLevelEsmStatements(stripped.code);
    const dynamicSpecs = scanDynamicImportSpecifiers(stripped.code);
    for (const dynSpec of dynamicSpecs) {
      if (!isNodeBuiltinSpecifier(dynSpec)) {
        return makeEsmStripFailure(
          `Dynamic non-node import "${dynSpec}" is forbidden in self-contained ESM (${modulePath}).`,
          modulePath,
          dynSpec,
        );
      }
    }

    const resolvedDeps = new Map<string, string>();
    for (const stmt of statements) {
      if (stmt.kind !== "import" && stmt.kind !== "re-export") {
        continue;
      }
      if (isNodeBuiltinSpecifier(stmt.specifier)) {
        nodeBuiltins.add(stmt.specifier);
        continue;
      }
      let targetPath: string | null;
      if (isWorkspacePackageSpecifier(stmt.specifier)) {
        targetPath = await resolveWorkspaceSpecifier(
          stmt.specifier,
          params.repositoryFilesystemPort,
          pkgExportsCache,
        );
      } else if (isRelativeSpecifier(stmt.specifier)) {
        targetPath = resolveRelativePath(modulePath, stmt.specifier);
      } else {
        return makeEsmStripFailure(
          `External non-node import specifier "${stmt.specifier}" is forbidden in self-contained ESM (${modulePath}).`,
          modulePath,
          stmt.specifier,
        );
      }
      if (targetPath === null) {
        return makeEsmStripFailure(
          `Unable to resolve workspace import "${stmt.specifier}" from ${modulePath}.`,
          modulePath,
          stmt.specifier,
        );
      }
      resolvedDeps.set(stmt.specifier, targetPath);
      const depErr = await visitModule(targetPath);
      if (depErr !== null) {
        return depErr;
      }
    }

    visiting.delete(modulePath);
    const modRecord: DiscoveredModule = {
      relativePath: modulePath,
      strippedCode: stripped.code,
      statements,
      resolvedDeps,
    };
    discovered.set(modulePath, modRecord);
    topoOrder.push(modRecord);
    return null;
  }

  const visitError = await visitModule(
    params.entryRelativePath,
    params.entrySource,
  );
  if (visitError !== null) {
    return visitError;
  }

  const sortedNodeBuiltins = [...nodeBuiltins].sort((a, b) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  const nodeIdMap = new Map<string, number>();
  const hoistedNodeImports: string[] = [];
  for (let idx = 0; idx < sortedNodeBuiltins.length; idx += 1) {
    const spec = sortedNodeBuiltins[idx];
    if (spec === undefined) {
      continue;
    }
    nodeIdMap.set(spec, idx);
    hoistedNodeImports.push(
      `import __paynless_node_def_${idx}, * as __paynless_node_ns_${idx} from ${JSON.stringify(spec)};`,
    );
  }

  const depModules = topoOrder.filter(
    (m) => m.relativePath !== params.entryRelativePath,
  );
  const entryModule = discovered.get(params.entryRelativePath);
  if (entryModule === undefined) {
    return makeEsmStripFailure(
      `Entry module ${params.entryRelativePath} was not discovered.`,
      params.entryRelativePath,
    );
  }

  const depIdMap = new Map<string, number>();
  for (let idx = 0; idx < depModules.length; idx += 1) {
    const dep = depModules[idx];
    if (dep !== undefined) {
      depIdMap.set(dep.relativePath, idx);
    }
  }

  const factoryChunks: string[] = [];
  for (let idx = 0; idx < depModules.length; idx += 1) {
    const dep = depModules[idx];
    if (dep === undefined) {
      continue;
    }
    const rewritten = rewriteModuleBody(dep, false, nodeIdMap, depIdMap);
    factoryChunks.push(
      `  /* ${dep.relativePath} */\n  function(__paynless_req) {\n    const __exports = {};\n${rewritten}\n    return __exports;\n  }`,
    );
  }

  const entryBody = rewriteModuleBody(entryModule, true, nodeIdMap, depIdMap);

  const runtimePreamble = [
    "const __paynless_mods = [",
    factoryChunks.join(",\n"),
    "];",
    "const __paynless_cache = new Array(__paynless_mods.length);",
    "function __paynless_req(id) {",
    "  if (__paynless_cache[id] !== undefined) return __paynless_cache[id];",
    "  const mod = __paynless_mods[id](__paynless_req);",
    "  __paynless_cache[id] = mod;",
    "  return mod;",
    "}",
  ].join("\n");

  const assembled = [
    ...(finalShebang.length > 0 ? [finalShebang.trimEnd()] : []),
    ...hoistedNodeImports,
    runtimePreamble,
    entryBody,
  ].join("\n");

  return Object.freeze({
    ok: true,
    code: assembled,
  });
}
