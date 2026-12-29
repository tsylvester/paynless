/**
 * @module check01Audit
 * Internal helper module for `conformanceCheckSuite` implementing `CHECK-01`
 * (`REQ-M5-CRG-01`): audits staged `dist/package`, `paynless-manifest.json`,
 * `paynless-harness-v<version>.tgz`, and any planted-leak override / fixture
 * root to prove zero Class D entries (including internal root `README.md`),
 * zero `*site*`, and zero `apps/paynless-site/**` entries. Fails closed naming
 * EVERY offending path.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { RELEASE_MANIFEST_FILENAME } from "@paynless/dist-package-stager/release-staging-types";
import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type { ConformanceCheckDiagnostic } from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import type { ConformanceRunInput } from "./conformanceCheckSuite.interface.ts";

const ALLOWED_PACKAGE_ROOT_FILES = new Set<string>([
  "bin/paynless.mjs",
  "paynless-manifest.json",
  "package.json",
  "LICENSE",
  "payload/**",
]);

function normalizePosix(rawPath: string): string {
  return rawPath.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
}

function stripStagingPrefixes(normPath: string): string {
  let stripped = normPath;
  if (stripped.startsWith("package/")) {
    stripped = stripped.slice("package/".length);
  }
  if (stripped.startsWith("payload/class-a/")) {
    return stripped.slice("payload/class-a/".length);
  }
  if (stripped.startsWith("payload/class-b/")) {
    const classBRel = stripped.slice("payload/class-b/".length);
    return classBRel === "gitignore.template" ? ".gitignore" : classBRel;
  }
  return stripped;
}

const EXPLICIT_CLASS_D_PREFIXES: readonly string[] = [
  "docs/planning/",
  "apps/paynless-site/",
  ".agent/worktrees/",
  ".agent/handoffs/",
  "dist/",
];

function isExplicitlyForbiddenSiteOrClassD(normPath: string): boolean {
  const lower = normPath.toLowerCase();
  if (lower.includes("site")) {
    return true;
  }
  if (lower === "readme.md") {
    return true;
  }
  for (const prefix of EXPLICIT_CLASS_D_PREFIXES) {
    const dirName = prefix.slice(0, -1);
    if (lower === dirName || lower.startsWith(prefix)) {
      return true;
    }
  }
  return false;
}

/**
 * Evaluates whether a single staged or planted path violates `CHECK-01`
 * (Class D, internal root `README.md`, `*site*`, or `apps/paynless-site/**`).
 */
export function isForbiddenCheck01Path(
  rawPath: string,
  pathTaxonomyPort: PathTaxonomyPort,
): boolean {
  const norm = normalizePosix(rawPath);
  if (norm.length === 0) {
    return true;
  }
  const stripped = stripStagingPrefixes(norm);
  if (
    isExplicitlyForbiddenSiteOrClassD(norm) ||
    isExplicitlyForbiddenSiteOrClassD(stripped)
  ) {
    return true;
  }
  if (ALLOWED_PACKAGE_ROOT_FILES.has(stripped)) {
    return false;
  }
  const classification = pathTaxonomyPort.classifyRepoPath(
    { evaluationContext: "paynless-staging" },
    { rawPath: stripped },
  );
  if ("disposition" in classification) {
    return true;
  }
  return classification.pathClass === "class-d";
}

async function listFilesRecursiveOnDisk(
  rootDir: string,
  prefix = "",
): Promise<string[]> {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const rel = prefix.length > 0 ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFilesRecursiveOnDisk(full, rel)));
    } else {
      results.push(rel);
    }
  }
  return results.sort();
}

export interface Check01AuditDeps {
  readonly pathTaxonomyPort: PathTaxonomyPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly stagingFilesystemPort: FilesystemPort;
  readonly tarballArchivePort: TarballArchivePort;
}

/**
 * Runs `CHECK-01` across `dist/package`, `paynless-manifest.json`,
 * `paynless-harness-v<version>.tgz`, and any planted leak inputs, failing
 * closed and naming every offending path (`REQ-M5-CRG-01`).
 */
export async function runCheck01Audit(
  deps: Check01AuditDeps,
  stagedHandle: StagedReleasePackageHandle,
  runInput: ConformanceRunInput,
): Promise<ConformanceCheckDiagnostic> {
  const offendingSet = new Set<string>();

  const inspectPath = (candidate: string): void => {
    if (isForbiddenCheck01Path(candidate, deps.pathTaxonomyPort)) {
      offendingSet.add(normalizePosix(candidate));
    }
  };

  if (runInput.plantedLeakRelativePath !== undefined) {
    inspectPath(runInput.plantedLeakRelativePath);
  }

  if (runInput.plantedLeakFixtureRoot !== undefined) {
    try {
      const fixtureFiles = await listFilesRecursiveOnDisk(
        runInput.plantedLeakFixtureRoot,
      );
      for (const rel of fixtureFiles) {
        inspectPath(rel);
      }
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : String(err);
      return Object.freeze({
        checkId: "CHECK-01",
        status: "failed",
        summary: `CHECK-01 failed reading plantedLeakFixtureRoot: ${detail}`,
        disposition: "ioFailure",
        offendingPath: runInput.plantedLeakFixtureRoot,
        detail,
      });
    }
  }

  for (const fileEntry of stagedHandle.packageJson.files) {
    inspectPath(fileEntry);
  }
  for (const rel of stagedHandle.stagedClassAPaths) {
    inspectPath(rel);
  }
  for (const rel of stagedHandle.stagedClassBPaths) {
    inspectPath(rel);
  }

  const pkgListOutcome =
    await deps.stagingFilesystemPort.listDirectoryRecursive({
      relativePath: stagedHandle.packageDirRelativePath,
    });
  if (!pkgListOutcome.ok) {
    return Object.freeze({
      checkId: "CHECK-01",
      status: "failed",
      summary: `CHECK-01 failed listing staged package directory: ${pkgListOutcome.message}`,
      disposition: "ioFailure",
      offendingPath: stagedHandle.packageDirRelativePath,
      detail: pkgListOutcome.disposition,
    });
  }
  const normalizedPkgEntries = pkgListOutcome.entries.map(normalizePosix);
  for (const entry of normalizedPkgEntries) {
    const isContainerDir = normalizedPkgEntries.some((other) =>
      other.startsWith(`${entry}/`),
    );
    if (isContainerDir) {
      const stripped = stripStagingPrefixes(entry);
      if (
        isExplicitlyForbiddenSiteOrClassD(entry) ||
        isExplicitlyForbiddenSiteOrClassD(stripped)
      ) {
        offendingSet.add(entry);
      }
      continue;
    }
    inspectPath(entry);
  }

  const manifestRelPath = `${stagedHandle.packageDirRelativePath}/${RELEASE_MANIFEST_FILENAME}`;
  const manifestRead = await deps.stagingFilesystemPort.readText({
    relativePath: manifestRelPath,
  });
  if (!manifestRead.ok) {
    return Object.freeze({
      checkId: "CHECK-01",
      status: "failed",
      summary: `CHECK-01 failed reading staged ${RELEASE_MANIFEST_FILENAME}: ${manifestRead.message}`,
      disposition: "ioFailure",
      offendingPath: manifestRelPath,
      detail: manifestRead.disposition,
    });
  }

  const parsedManifest = deps.harnessSchemaGuardPort.parsePaynlessManifest(
    {},
    { rawJson: manifestRead.content },
  );
  if ("disposition" in parsedManifest) {
    return Object.freeze({
      checkId: "CHECK-01",
      status: "failed",
      summary: `CHECK-01 manifest schema guard refused ${manifestRelPath}: ${parsedManifest.detail}`,
      disposition: "schemaRefusal",
      offendingPath: manifestRelPath,
      ...(parsedManifest.kind !== undefined
        ? { detail: parsedManifest.kind }
        : {}),
    });
  }
  for (const classAPath of Object.keys(parsedManifest.class_a)) {
    inspectPath(classAPath);
  }
  for (const classBPath of Object.keys(parsedManifest.class_b)) {
    inspectPath(classBPath);
  }

  const tarListOutcome = await deps.tarballArchivePort.listTarballEntries({
    archivePath: stagedHandle.tarballHandle.relativePath,
  });
  if (!tarListOutcome.ok) {
    return Object.freeze({
      checkId: "CHECK-01",
      status: "failed",
      summary: `CHECK-01 failed listing release tarball ${stagedHandle.tarballHandle.relativePath}: ${tarListOutcome.message}`,
      disposition: "ioFailure",
      offendingPath: stagedHandle.tarballHandle.relativePath,
      detail: tarListOutcome.disposition,
    });
  }
  for (const entry of tarListOutcome.entries) {
    inspectPath(entry.relativePath);
  }

  const offendingPaths = [...offendingSet].sort();
  const firstOffending = offendingPaths[0];
  if (firstOffending !== undefined) {
    const joined = offendingPaths.join(", ");
    return Object.freeze({
      checkId: "CHECK-01",
      status: "failed",
      summary: `CHECK-01 blocked ${offendingPaths.length} forbidden Class D or *site* path(s): ${joined}`,
      disposition: "forbiddenPathLeak",
      offendingPath: firstOffending,
      detail: `Offending paths: ${joined}`,
    });
  }

  return Object.freeze({
    checkId: "CHECK-01",
    status: "passed",
    summary:
      "CHECK-01 passed: zero Class D (including internal root README.md) and zero *site* paths across dist/package, paynless-manifest.json, and release tarball.",
  });
}
