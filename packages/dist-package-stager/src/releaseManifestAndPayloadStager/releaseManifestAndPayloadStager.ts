/**
 * @module releaseManifestAndPayloadStager
 * Package-internal node folder for `@paynless/dist-package-stager`
 * (`@paynless/dist-package-stager/release-manifest-and-payload-stager`;
 * omitted from `exports`) owning allowlist payload staging, self-contained
 * zero-external-dep ESM emission via `node:module` `stripTypeScriptTypes`, and
 * declarative `paynless-manifest.json` writing (`REQ-M5-DPS-01`,
 * `REQ-M5-DPS-02`, `REQ-M5-DPS-03`, `REQ-M5-DPS-05`).
 *
 * Folder dependencies:
 * - `@paynless/dist-package-stager/release-staging-types`
 * - `@paynless/standards-corpus/standards-corpus-port`
 * - `@paynless/path-taxonomy-and-fragment-core/classify-repo-path`
 * - `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`
 * - `@paynless/harness-json-schema-guards/harness-schema-guard-port`
 * - `@paynless/filesystem-boundary-port/filesystem-port`
 * - `@paynless/overlay-merge-core/guard-config-assets-port`
 * - `@paynless/spec-guard-cli-entrypoint/spec-linter-command-port`
 * - `@paynless/paynless-cli/paynless-cli-main-wiring`
 *
 * Requirements:
 * - `REQ-M5-DPS-01`
 * - `REQ-M5-DPS-02`
 * - `REQ-M5-DPS-03`
 * - `REQ-M5-DPS-05`
 */

import { Buffer } from "node:buffer";
import {
  RELEASE_BIN_PACKAGE_ENTRY,
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_LICENSE_FILENAME,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_DIR_NAME,
  RELEASE_PACKAGE_FILES,
  RELEASE_PACKAGE_JSON_FILENAME,
  RELEASE_PACKAGE_NAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  StagedArtifactHandle,
  StagedPackageJsonMetadata,
  StagedReleaseManifestSummary,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import {
  bundleEntrypointToSelfContainedEsm,
  stripTypeScriptToSelfContainedEsm,
} from "./esmModuleBundler.ts";
import {
  isReleaseManifestAndPayloadStagerDeps,
  isStageReleaseManifestAndPayloadOutcome,
  isStageReleaseManifestAndPayloadParams,
  isStagedManifestAndPayloadSuccess,
  isStripTypeScriptToSelfContainedEsmResult,
  isStripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.guard.ts";
import type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadFn,
  StageReleaseManifestAndPayloadOutcome,
  StageReleaseManifestAndPayloadParams,
  StagedManifestAndPayloadSuccess,
  StripTypeScriptToSelfContainedEsmFn,
  StripTypeScriptToSelfContainedEsmResult,
  StripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.interface.ts";
import {
  collectAllowlistedPaths,
  makeStagingFailure,
  resolveCliSource,
} from "./releasePayloadCollector.ts";

export {
  isReleaseManifestAndPayloadStagerDeps,
  isStageReleaseManifestAndPayloadOutcome,
  isStageReleaseManifestAndPayloadParams,
  isStagedManifestAndPayloadSuccess,
  isStripTypeScriptToSelfContainedEsmResult,
  isStripTypeScriptToSelfContainedEsmSuccess,
  stripTypeScriptToSelfContainedEsm,
};

export type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadFn,
  StageReleaseManifestAndPayloadOutcome,
  StageReleaseManifestAndPayloadParams,
  StagedManifestAndPayloadSuccess,
  StripTypeScriptToSelfContainedEsmFn,
  StripTypeScriptToSelfContainedEsmResult,
  StripTypeScriptToSelfContainedEsmSuccess,
};

const CLASS_C_PROTECTED_GLOBS: readonly string[] = Object.freeze([
  "src/**",
  "packages/**",
  "crates/**",
  ".paynless.json",
  ".claude/settings.local.json",
  ".vscode/settings.json",
  "*.local.*",
]);

const CLASS_D_FORBIDDEN_GLOBS: readonly string[] = Object.freeze([
  "docs/planning/**",
  "apps/paynless-site/**",
  "*site*",
  "README.md",
  ".agent/worktrees/**",
  ".agent/handoffs/**",
  "dist/**",
]);

/**
 * Stages isolated `dist/package` (`payload/class-a/**`, `payload/class-b/**`,
 * self-contained zero-external-dep `bin/paynless.mjs`, `LICENSE`, zero-dep
 * `package.json` omitting internal root `README.md`, and fail-closed validated
 * declarative `paynless-manifest.json` with `"schema_version": 1`)
 * (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`, `REQ-M5-DPS-03`, `REQ-M5-DPS-05`).
 *
 * @example
 * // Covers: REQ-M5-DPS-01, REQ-M5-DPS-02, REQ-M5-DPS-03, REQ-M5-DPS-05
 * const outcome = await stageReleaseManifestAndPayload(deps, { settings });
 */
export const stageReleaseManifestAndPayload: StageReleaseManifestAndPayloadFn =
  async (
    deps: unknown,
    params: unknown,
  ): Promise<StageReleaseManifestAndPayloadOutcome> => {
    if (!isReleaseManifestAndPayloadStagerDeps(deps)) {
      return makeStagingFailure(
        "configurationRefusal",
        "Invalid releaseManifestAndPayloadStager dependencies.",
      );
    }
    if (!isStageReleaseManifestAndPayloadParams(params)) {
      return makeStagingFailure(
        "configurationRefusal",
        "Invalid releaseManifestAndPayloadStager parameters.",
      );
    }

    const collected = await collectAllowlistedPaths(deps, params);
    if (!collected.ok) {
      return collected;
    }

    const corpusInventory = deps.standardsCorpusPort.getInventory({}, {});
    if (corpusInventory.corpusRootPrefix !== "docs/agents/") {
      return makeStagingFailure(
        "baselineCheckFailed",
        "Standards corpus inventory reported an unexpected corpusRootPrefix.",
      );
    }

    const baselineValidation =
      await deps.guardConfigAssetsPort.validateBaselineAssets();
    if ("disposition" in baselineValidation) {
      return makeStagingFailure(
        "baselineCheckFailed",
        `Baseline guard config validation failed: ${baselineValidation.message}`,
        baselineValidation.path,
        baselineValidation.detail,
      );
    }

    if (deps.specLinterCommandPort !== undefined) {
      const specLinterOutcome = await deps.specLinterCommandPort.run(
        { defaultTargetRoot: params.settings.repositoryRoot },
        { argv: [] },
      );
      if (specLinterOutcome.exitCode !== 0) {
        return makeStagingFailure(
          "baselineCheckFailed",
          `Spec linter baseline check failed (exit ${specLinterOutcome.exitCode}): ${specLinterOutcome.summary}`,
          undefined,
          specLinterOutcome.refusalDetail ?? specLinterOutcome.disposition,
        );
      }
    }

    if (deps.paynlessCliBinaryPort !== undefined) {
      const cliSelfVerifyOutcome = await deps.paynlessCliBinaryPort.run(
        { defaultTargetRoot: params.settings.repositoryRoot },
        { argv: ["verify", "--self"] },
      );
      if (cliSelfVerifyOutcome.exitCode !== 0) {
        return makeStagingFailure(
          "baselineCheckFailed",
          `CLI verify --self baseline check failed (exit ${cliSelfVerifyOutcome.exitCode}): ${cliSelfVerifyOutcome.summary}`,
          undefined,
          cliSelfVerifyOutcome.refusalDetail ??
            cliSelfVerifyOutcome.disposition,
        );
      }
    }

    const cliSource = await resolveCliSource(deps);
    if (!cliSource.ok) {
      return cliSource;
    }

    const bundledCli = await bundleEntrypointToSelfContainedEsm({
      entryRelativePath: cliSource.relativePath,
      entrySource: cliSource.source,
      repositoryFilesystemPort: deps.repositoryFilesystemPort,
      ensureNodeShebang: true,
    });
    if (!bundledCli.ok) {
      return bundledCli;
    }

    const licenseRead = await deps.repositoryFilesystemPort.readText({
      relativePath: RELEASE_LICENSE_FILENAME,
    });
    if (!licenseRead.ok) {
      return makeStagingFailure(
        "ioFailure",
        `Required ${RELEASE_LICENSE_FILENAME} file could not be read: ${licenseRead.message}`,
        RELEASE_LICENSE_FILENAME,
        licenseRead.disposition,
      );
    }

    const pendingWrites: {
      readonly relativePath: string;
      readonly content: string;
      readonly label: string;
    }[] = [];

    const strippedEsmPaths: string[] = [];
    const stagedBinRelPath = `${RELEASE_PACKAGE_DIR_NAME}/${RELEASE_BIN_RELATIVE_PATH}`;
    const cliDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: bundledCli.code },
    );
    pendingWrites.push({
      relativePath: stagedBinRelPath,
      content: cliDigest.normalizedContent,
      label: `staged CLI binary ${stagedBinRelPath}`,
    });
    strippedEsmPaths.push(stagedBinRelPath);
    const cliBinHandle: StagedArtifactHandle = Object.freeze({
      relativePath: stagedBinRelPath,
      sha256: cliDigest.sha256Hex,
      byteLength: Buffer.byteLength(cliDigest.normalizedContent, "utf8"),
    });

    const classADigests: Record<string, string> = {};
    for (const relPath of collected.classAPaths) {
      const readRes = await deps.repositoryFilesystemPort.readText({
        relativePath: relPath,
      });
      if (!readRes.ok) {
        return makeStagingFailure(
          "ioFailure",
          `Failed reading Class A file ${relPath}: ${readRes.message}`,
          relPath,
          readRes.disposition,
        );
      }

      let contentToStage = readRes.content;
      const stagedPath = `${RELEASE_PACKAGE_DIR_NAME}/payload/class-a/${relPath}`;
      if (relPath.endsWith(".mts")) {
        const bundledMts = await bundleEntrypointToSelfContainedEsm({
          entryRelativePath: relPath,
          entrySource: readRes.content,
          repositoryFilesystemPort: deps.repositoryFilesystemPort,
        });
        if (!bundledMts.ok) {
          return bundledMts;
        }
        contentToStage = bundledMts.code;
        strippedEsmPaths.push(stagedPath);
      }

      const digest = deps.digestAndFragmentPort.computeLfSha256(
        {},
        { content: contentToStage },
      );
      pendingWrites.push({
        relativePath: stagedPath,
        content: digest.normalizedContent,
        label: `staged Class A file ${stagedPath}`,
      });
      classADigests[relPath] = digest.sha256Hex;
    }

    const classBDigests: Record<string, string> = {};
    for (const relPath of collected.classBPaths) {
      const readRes = await deps.repositoryFilesystemPort.readText({
        relativePath: relPath,
      });
      if (!readRes.ok) {
        return makeStagingFailure(
          "ioFailure",
          `Failed reading Class B file ${relPath}: ${readRes.message}`,
          relPath,
          readRes.disposition,
        );
      }
      const digest = deps.digestAndFragmentPort.computeLfSha256(
        {},
        { content: readRes.content },
      );
      // npm pack/publish unconditionally strips or renames dotfiles named `.gitignore`.
      const stagedRelPath =
        relPath === ".gitignore" ? "gitignore.template" : relPath;
      const stagedPath = `${RELEASE_PACKAGE_DIR_NAME}/payload/class-b/${stagedRelPath}`;
      pendingWrites.push({
        relativePath: stagedPath,
        content: digest.normalizedContent,
        label: `staged Class B file ${stagedPath}`,
      });
      classBDigests[relPath] = digest.sha256Hex;
    }

    const licenseDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: licenseRead.content },
    );
    const stagedLicensePath = `${RELEASE_PACKAGE_DIR_NAME}/${RELEASE_LICENSE_FILENAME}`;
    pendingWrites.push({
      relativePath: stagedLicensePath,
      content: licenseDigest.normalizedContent,
      label: `staged ${stagedLicensePath}`,
    });

    const packageJson: StagedPackageJsonMetadata = Object.freeze({
      name: RELEASE_PACKAGE_NAME,
      version: params.settings.releaseVersion,
      type: "module",
      engines: Object.freeze({
        node: RELEASE_NODE_ENGINE_RANGE,
      }),
      bin: Object.freeze({
        paynless: RELEASE_BIN_PACKAGE_ENTRY,
      }),
      files: Object.freeze([...RELEASE_PACKAGE_FILES]),
    });
    const packageJsonText = `${JSON.stringify(packageJson, null, 2)}\n`;
    const stagedPkgJsonPath = `${RELEASE_PACKAGE_DIR_NAME}/${RELEASE_PACKAGE_JSON_FILENAME}`;
    pendingWrites.push({
      relativePath: stagedPkgJsonPath,
      content: packageJsonText,
      label: `staged ${stagedPkgJsonPath}`,
    });

    const rawManifestObj = {
      schema_version: RELEASE_MANIFEST_SCHEMA_VERSION,
      version: params.settings.releaseVersion,
      class_a: classADigests,
      class_b: classBDigests,
      class_c_protected_globs: [...CLASS_C_PROTECTED_GLOBS],
      class_d_forbidden_globs: [...CLASS_D_FORBIDDEN_GLOBS],
    };
    const manifestJsonText = `${JSON.stringify(rawManifestObj, null, 2)}\n`;
    const validatedManifest = deps.harnessSchemaGuardPort.parsePaynlessManifest(
      {},
      { rawJson: manifestJsonText },
    );
    if ("disposition" in validatedManifest) {
      return makeStagingFailure(
        "schemaRefusal",
        `Staged paynless-manifest.json failed schema validation: ${validatedManifest.message}`,
        validatedManifest.path ?? RELEASE_MANIFEST_FILENAME,
        validatedManifest.detail,
      );
    }

    const manifestDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: manifestJsonText },
    );
    const stagedManifestPath = `${RELEASE_PACKAGE_DIR_NAME}/${RELEASE_MANIFEST_FILENAME}`;
    pendingWrites.push({
      relativePath: stagedManifestPath,
      content: manifestDigest.normalizedContent,
      label: `staged ${stagedManifestPath}`,
    });

    for (const fileWrite of pendingWrites) {
      const writeRes = await deps.stagingFilesystemPort.writeTextAtomic({
        relativePath: fileWrite.relativePath,
        content: fileWrite.content,
        options: { chmodReadonly: false },
      });
      if (!writeRes.ok) {
        return makeStagingFailure(
          "ioFailure",
          `Failed writing ${fileWrite.label}: ${writeRes.message}`,
          fileWrite.relativePath,
          writeRes.disposition,
        );
      }
    }

    const manifestHandle: StagedArtifactHandle = Object.freeze({
      relativePath: stagedManifestPath,
      sha256: manifestDigest.sha256Hex,
      byteLength: Buffer.byteLength(manifestDigest.normalizedContent, "utf8"),
    });
    const manifestSummary: StagedReleaseManifestSummary = Object.freeze({
      schema_version: RELEASE_MANIFEST_SCHEMA_VERSION,
      version: params.settings.releaseVersion,
      classACount: collected.classAPaths.length,
      classBCount: collected.classBPaths.length,
      manifestHandle,
    });

    return Object.freeze({
      ok: true,
      packageDirRelativePath: RELEASE_PACKAGE_DIR_NAME,
      packageJson,
      cliBinHandle,
      manifest: validatedManifest,
      manifestSummary,
      stagedClassAPaths: Object.freeze([...collected.classAPaths]),
      stagedClassBPaths: Object.freeze([...collected.classBPaths]),
      strippedEsmPaths: Object.freeze(strippedEsmPaths),
    });
  };
