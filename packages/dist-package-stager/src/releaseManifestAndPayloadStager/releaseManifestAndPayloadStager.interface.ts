import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type {
  HarnessSchemaGuardPort,
  PaynlessManifest,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import type { SpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type {
  RELEASE_PACKAGE_DIR_NAME,
  ReleaseStagingFailure,
  ReleaseStagingSettings,
  StagedArtifactHandle,
  StagedPackageJsonMetadata,
  StagedReleaseManifestSummary,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";

/**
 * Collaborator dependencies injected into
 * {@link StageReleaseManifestAndPayloadFn} (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`,
 * `REQ-M5-DPS-03`, `REQ-M5-DPS-05`).
 */
export interface ReleaseManifestAndPayloadStagerDeps {
  readonly repositoryFilesystemPort: FilesystemPort;
  readonly stagingFilesystemPort: FilesystemPort;
  readonly pathTaxonomyPort: PathTaxonomyPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly standardsCorpusPort: StandardsCorpusPort;
  readonly guardConfigAssetsPort: GuardConfigAssetsPort;
  readonly specLinterCommandPort?: SpecLinterCommandPort;
  readonly paynlessCliBinaryPort?: PaynlessCliBinaryPort;
}

/**
 * Parameters passed to {@link StageReleaseManifestAndPayloadFn}
 * (`REQ-M5-DPS-01`, `REQ-M5-DPS-03`, `REQ-M5-DPS-05`).
 */
export interface StageReleaseManifestAndPayloadParams {
  readonly settings: ReleaseStagingSettings;
  readonly candidateRelativePaths?: readonly string[];
}

/**
 * Success arm returned by {@link StageReleaseManifestAndPayloadFn} after
 * staging `dist/package` (`payload/class-a/**`, `payload/class-b/**`,
 * self-contained `bin/paynless.mjs`, `LICENSE`, `package.json`, and validated
 * declarative `paynless-manifest.json`) (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`,
 * `REQ-M5-DPS-03`).
 */
export interface StagedManifestAndPayloadSuccess {
  readonly ok: true;
  readonly packageDirRelativePath: typeof RELEASE_PACKAGE_DIR_NAME;
  readonly packageJson: StagedPackageJsonMetadata;
  readonly cliBinHandle: StagedArtifactHandle;
  readonly manifest: PaynlessManifest;
  readonly manifestSummary: StagedReleaseManifestSummary;
  readonly stagedClassAPaths: readonly string[];
  readonly stagedClassBPaths: readonly string[];
  readonly strippedEsmPaths: readonly string[];
}

/**
 * Two-arm direct return union for {@link StageReleaseManifestAndPayloadFn}.
 */
export type StageReleaseManifestAndPayloadOutcome =
  StagedManifestAndPayloadSuccess | ReleaseStagingFailure;

/**
 * Async staging function emitting isolated `dist/package`, self-contained ESM
 * via Node.js `node:module` `stripTypeScriptTypes`, and declarative
 * `paynless-manifest.json` (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`, `REQ-M5-DPS-03`,
 * `REQ-M5-DPS-05`).
 */
export type StageReleaseManifestAndPayloadFn = (
  deps: unknown,
  params: unknown,
) => Promise<StageReleaseManifestAndPayloadOutcome>;

/**
 * Success arm returned by {@link StripTypeScriptToSelfContainedEsmFn}
 * (`REQ-M5-DPS-02`).
 */
export interface StripTypeScriptToSelfContainedEsmSuccess {
  readonly ok: true;
  readonly code: string;
}

/**
 * Two-arm direct return union for {@link StripTypeScriptToSelfContainedEsmFn}.
 */
export type StripTypeScriptToSelfContainedEsmResult =
  StripTypeScriptToSelfContainedEsmSuccess | ReleaseStagingFailure;

/**
 * Pure synchronous helper stripping TypeScript syntax to zero-external-dep ESM
 * via Node.js `>= 22.18.0` built-in `node:module` `stripTypeScriptTypes`,
 * rejecting bare non-`node:` external imports (`REQ-M5-DPS-02`).
 */
export type StripTypeScriptToSelfContainedEsmFn = (
  source: unknown,
  relativePath: unknown,
) => StripTypeScriptToSelfContainedEsmResult;
