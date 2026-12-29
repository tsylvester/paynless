import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { GitMetadataFailure } from "@paynless/git-metadata-boundary-port/git-metadata-types/interface";
import type {
  HarnessSchemaGuardPort,
  PaynlessConfig,
  PaynlessManifest,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { ClassBStrategy } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type { TarballArchiveFailure } from "@paynless/tarball-archive-boundary-port/tarball-archive-types/interface";
import type {
  ConsumerLifecycleOperation,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerPayloadSource,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.interface.ts";

export const MANIFEST_PATH = "paynless-manifest.json";
export const LOCKFILE_PATH = ".paynless.lock.json";
export const CONFIG_PATH = ".paynless.json";
export const GITIGNORE_PATH = ".gitignore";

export interface SharedLifecycleDeps {
  readonly pathTaxonomyPort: PathTaxonomyPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly filesystemPort: FilesystemPort;
  readonly payloadFilesystemPort?: FilesystemPort;
  readonly gitMetadataPort: GitMetadataPort;
  readonly tarballArchivePort: TarballArchivePort;
}

export interface LoadedClassBEntry {
  readonly content: string;
  readonly strategy: ClassBStrategy;
}

export interface LoadedValidatedPayload {
  readonly ok: true;
  readonly manifest: PaynlessManifest;
  readonly classAFiles: ReadonlyMap<string, string>;
  readonly classBFiles: ReadonlyMap<string, LoadedClassBEntry>;
}

export type LoadPayloadResult =
  | LoadedValidatedPayload
  | ConsumerLifecycleSchemaRefusalOutcome
  | ConsumerLifecycleRefusalError;

export function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortUnique(items: readonly string[]): readonly string[] {
  return Object.freeze([...new Set(items)].sort(compareCodeUnits));
}

export function normalizeLf(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

export function joinRelative(baseDir: string, relativePath: string): string {
  const cleanBase = baseDir.replace(/\\/g, "/").replace(/\/+$/g, "");
  const cleanRel = relativePath.replace(/\\/g, "/").replace(/^\/+/g, "");
  if (cleanBase === "" || cleanBase === ".") {
    return cleanRel;
  }
  return `${cleanBase}/${cleanRel}`;
}

export function parentDirectory(relativePath: string): string | null {
  const idx = relativePath.lastIndexOf("/");
  if (idx <= 0) {
    return null;
  }
  return relativePath.slice(0, idx);
}

export function buildLifecycleReport(
  operation: ConsumerLifecycleOperation,
  targetRoot: string,
  overrides?: Partial<ConsumerLifecycleReport>,
): ConsumerLifecycleReport {
  return Object.freeze({
    operation,
    targetRoot,
    writtenClassAFiles: Object.freeze([]),
    deletedClassAFiles: Object.freeze([]),
    prunedDirectories: Object.freeze([]),
    updatedLayeredBaselineFiles: Object.freeze([]),
    seededFiles: Object.freeze([]),
    preservedSeedFiles: Object.freeze([]),
    emittedSeedDiffFiles: Object.freeze([]),
    seedAdvisories: Object.freeze([]),
    gitignoreUpdated: false,
    paynlessConfigCreated: false,
    paynlessConfigUpdated: false,
    lockfileWritten: false,
    offendingPaths: Object.freeze([]),
    messages: Object.freeze([]),
    ...overrides,
  });
}

export function makeSchemaRefusalOutcome(
  operation: ConsumerLifecycleOperation,
  targetRoot: string,
  offendingPaths: readonly string[],
  messages: readonly string[],
): ConsumerLifecycleSchemaRefusalOutcome {
  return Object.freeze({
    status: "schema-refusal",
    exitCode: 3,
    report: buildLifecycleReport(operation, targetRoot, {
      offendingPaths: sortUnique(offendingPaths),
      messages: Object.freeze([...messages]),
    }),
  });
}

export function mapFilesystemFailure(
  path: string,
  failure: FilesystemFailure,
  postEffect: boolean,
): ConsumerLifecycleRefusalError {
  const disposition: FilesystemFailureDisposition = failure.disposition;
  switch (disposition) {
    case "path-escape":
    case "invalid-path":
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-target-root",
        path,
        message: failure.message,
        source: failure.source,
      });
    case "not-found":
    case "permission-denied":
    case "io-error":
      return Object.freeze({
        disposition: postEffect ? "postEffectFailure" : "preEffectFailure",
        detail: postEffect
          ? "filesystem-port-failure"
          : "unreadable-repository-root",
        path,
        message: failure.message,
        source: failure.source,
      });
  }
  const exhaustive: never = disposition;
  return exhaustive;
}

export function mapGitFailure(
  failure: GitMetadataFailure,
): ConsumerLifecycleRefusalError {
  return Object.freeze({
    disposition: "preEffectFailure",
    detail: "git-precondition-port-failure",
    path: ".git",
    message: failure.message,
    source: failure.source,
  });
}

export function mapTarballFailure(
  path: string,
  failure: TarballArchiveFailure,
): ConsumerLifecycleRefusalError {
  return Object.freeze({
    disposition:
      failure.disposition === "path-traversal" ||
      failure.disposition === "invalid-target-root"
        ? "valueRefusal"
        : "preEffectFailure",
    detail: "payload-archive-port-failure",
    path,
    message: failure.message,
    source: failure.source,
  });
}

export async function checkGitCleanlinessPrecondition(
  deps: SharedLifecycleDeps,
  operation: ConsumerLifecycleOperation,
  targetRoot: string,
  allowDirty: boolean,
): Promise<
  | ConsumerLifecyclePreconditionFailedOutcome
  | ConsumerLifecycleRefusalError
  | null
> {
  if (allowDirty) {
    return null;
  }
  const cleanliness = await deps.gitMetadataPort.checkWorktreeCleanliness({
    includeUntracked: true,
  });
  if (!cleanliness.ok) {
    return mapGitFailure(cleanliness);
  }
  if (!cleanliness.clean) {
    const dirtyPaths = sortUnique(cleanliness.dirtyPaths);
    return Object.freeze({
      status: "precondition-failed",
      exitCode: 1,
      report: buildLifecycleReport(operation, targetRoot, {
        offendingPaths: dirtyPaths,
        messages: Object.freeze([
          `Consumer Git worktree is dirty (${dirtyPaths.join(", ")}); commit or stash changes or pass allowDirty: true.`,
        ]),
      }),
    });
  }
  return null;
}

function isForbiddenSitePath(normalizedPath: string): boolean {
  const lower = normalizedPath.toLowerCase();
  return (
    lower.includes("site") ||
    lower === "apps/paynless-site" ||
    lower.startsWith("apps/paynless-site/")
  );
}

async function readManifestPayloadFile(
  payloadFs: FilesystemPort,
  baseDir: string,
  payloadSubdir: "payload/class-a" | "payload/class-b",
  normalizedPath: string,
) {
  if (payloadSubdir === "payload/class-b" && normalizedPath === ".gitignore") {
    const template = await payloadFs.readText({
      relativePath: joinRelative(
        baseDir,
        `${payloadSubdir}/gitignore.template`,
      ),
    });
    if (template.ok || template.disposition !== "not-found") {
      return template;
    }
  }
  const staged = await payloadFs.readText({
    relativePath: joinRelative(baseDir, `${payloadSubdir}/${normalizedPath}`),
  });
  if (staged.ok || staged.disposition !== "not-found") {
    return staged;
  }
  return payloadFs.readText({
    relativePath: joinRelative(baseDir, normalizedPath),
  });
}

export async function loadAndValidatePayload(
  deps: SharedLifecycleDeps,
  operation: ConsumerLifecycleOperation,
  targetRoot: string,
  payloadSource: ConsumerPayloadSource,
): Promise<LoadPayloadResult> {
  let baseDir: string;
  if (payloadSource.kind === "tarball") {
    const unpackOutcome =
      await deps.tarballArchivePort.unpackTarballToDirectory({
        archivePath: payloadSource.archivePath,
        destinationDirPath: payloadSource.stagingDirPath,
      });
    if (!unpackOutcome.ok) {
      return mapTarballFailure(payloadSource.archivePath, unpackOutcome);
    }
    baseDir = payloadSource.stagingDirPath;
  } else {
    baseDir = payloadSource.relativeDirPath;
  }

  const payloadFs = deps.payloadFilesystemPort ?? deps.filesystemPort;
  const manifestFullPath = joinRelative(baseDir, MANIFEST_PATH);
  const manifestRead = await payloadFs.readText({
    relativePath: manifestFullPath,
  });
  if (!manifestRead.ok) {
    if (manifestRead.disposition === "not-found") {
      return makeSchemaRefusalOutcome(
        operation,
        targetRoot,
        [MANIFEST_PATH],
        [`Required release manifest ${MANIFEST_PATH} is missing from payload.`],
      );
    }
    return mapFilesystemFailure(manifestFullPath, manifestRead, false);
  }

  const parsedManifest = deps.harnessSchemaGuardPort.parsePaynlessManifest(
    {},
    { rawJson: manifestRead.content },
  );
  if ("disposition" in parsedManifest) {
    return makeSchemaRefusalOutcome(
      operation,
      targetRoot,
      [parsedManifest.path ?? MANIFEST_PATH],
      [`${parsedManifest.detail}: ${parsedManifest.message}`],
    );
  }

  const offendingPaths: string[] = [];
  const messages: string[] = [];
  const classAFiles = new Map<string, string>();
  const classBFiles = new Map<string, LoadedClassBEntry>();

  const sortedClassA = Object.entries(parsedManifest.class_a).sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, expectedDigest] of sortedClassA) {
    const classification = deps.pathTaxonomyPort.classifyRepoPath(
      { evaluationContext: "paynless-staging" },
      { rawPath: entryPath },
    );
    if (
      "disposition" in classification ||
      classification.pathClass !== "class-a" ||
      isForbiddenSitePath(classification.normalizedPath)
    ) {
      offendingPaths.push(entryPath);
      messages.push(
        `Manifest class_a entry ${entryPath} is forbidden or outside Class A.`,
      );
      continue;
    }
    const readOutcome = await readManifestPayloadFile(
      payloadFs,
      baseDir,
      "payload/class-a",
      classification.normalizedPath,
    );
    if (!readOutcome.ok) {
      if (readOutcome.disposition === "not-found") {
        offendingPaths.push(classification.normalizedPath);
        messages.push(
          `Payload file ${classification.normalizedPath} declared in manifest class_a is missing.`,
        );
        continue;
      }
      return mapFilesystemFailure(
        classification.normalizedPath,
        readOutcome,
        false,
      );
    }
    const digest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: readOutcome.content },
    );
    if (digest.sha256Hex !== expectedDigest) {
      offendingPaths.push(classification.normalizedPath);
      messages.push(
        `Payload file ${classification.normalizedPath} digest mismatch against manifest class_a.`,
      );
      continue;
    }
    classAFiles.set(classification.normalizedPath, digest.normalizedContent);
  }

  const sortedClassB = Object.entries(parsedManifest.class_b).sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, expectedDigest] of sortedClassB) {
    const classification = deps.pathTaxonomyPort.classifyRepoPath(
      { evaluationContext: "paynless-staging" },
      { rawPath: entryPath },
    );
    if (
      "disposition" in classification ||
      classification.pathClass !== "class-b" ||
      isForbiddenSitePath(classification.normalizedPath)
    ) {
      offendingPaths.push(entryPath);
      messages.push(
        `Manifest class_b entry ${entryPath} is forbidden or outside Class B.`,
      );
      continue;
    }
    const readOutcome = await readManifestPayloadFile(
      payloadFs,
      baseDir,
      "payload/class-b",
      classification.normalizedPath,
    );
    if (!readOutcome.ok) {
      if (readOutcome.disposition === "not-found") {
        offendingPaths.push(classification.normalizedPath);
        messages.push(
          `Payload file ${classification.normalizedPath} declared in manifest class_b is missing.`,
        );
        continue;
      }
      return mapFilesystemFailure(
        classification.normalizedPath,
        readOutcome,
        false,
      );
    }
    const rawDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: readOutcome.content },
    );
    let digestMatches = rawDigest.sha256Hex === expectedDigest;
    if (!digestMatches && classification.strategy === "managed-block") {
      const validatedBlock = deps.digestAndFragmentPort.validateGitignoreBlock(
        {},
        { content: readOutcome.content },
      );
      if (validatedBlock.ok) {
        const innerDigest = deps.digestAndFragmentPort.computeLfSha256(
          {},
          { content: validatedBlock.value.managedBlock },
        ).sha256Hex;
        digestMatches = innerDigest === expectedDigest;
      }
    }
    if (!digestMatches) {
      offendingPaths.push(classification.normalizedPath);
      messages.push(
        `Payload file ${classification.normalizedPath} digest mismatch against manifest class_b.`,
      );
      continue;
    }
    classBFiles.set(classification.normalizedPath, {
      content: rawDigest.normalizedContent,
      strategy: classification.strategy,
    });
  }

  if (offendingPaths.length > 0) {
    return makeSchemaRefusalOutcome(
      operation,
      targetRoot,
      offendingPaths,
      messages,
    );
  }

  return {
    ok: true,
    manifest: parsedManifest,
    classAFiles,
    classBFiles,
  };
}

export async function spliceAndWriteGitignore(
  deps: SharedLifecycleDeps,
  payloadGitignoreContent: string,
  postEffect: boolean,
): Promise<
  | { readonly ok: true; readonly innerSha256: string }
  | ConsumerLifecycleRefusalError
> {
  const validatedPayload = deps.digestAndFragmentPort.validateGitignoreBlock(
    {},
    { content: payloadGitignoreContent },
  );
  const managedBlock = validatedPayload.ok
    ? validatedPayload.value.managedBlock
    : normalizeLf(payloadGitignoreContent).replace(/\n+$/g, "");

  const existingRead = await deps.filesystemPort.readText({
    relativePath: GITIGNORE_PATH,
  });
  let existingContent = "";
  if (!existingRead.ok) {
    if (existingRead.disposition !== "not-found") {
      return mapFilesystemFailure(GITIGNORE_PATH, existingRead, postEffect);
    }
  } else {
    existingContent = existingRead.content;
  }

  const spliced = deps.digestAndFragmentPort.spliceGitignoreBlock(
    {},
    { existingContent, managedBlock },
  );
  if (!spliced.ok) {
    return Object.freeze({
      disposition: postEffect ? "postEffectFailure" : "valueRefusal",
      detail: "gitignore-splice-refusal",
      path: GITIGNORE_PATH,
      message: spliced.error.message,
    });
  }

  const writeOutcome = await deps.filesystemPort.writeTextAtomic({
    relativePath: GITIGNORE_PATH,
    content: spliced.value.content,
    options: { chmodReadonly: false },
  });
  if (!writeOutcome.ok) {
    return mapFilesystemFailure(GITIGNORE_PATH, writeOutcome, true);
  }

  const verified = deps.digestAndFragmentPort.validateGitignoreBlock(
    {},
    { content: spliced.value.content },
  );
  const innerContent = verified.ok ? verified.value.managedBlock : managedBlock;
  const innerSha256 = deps.digestAndFragmentPort.computeLfSha256(
    {},
    { content: innerContent },
  ).sha256Hex;

  return { ok: true, innerSha256 };
}

export function serializeSortedRecord(
  entries: ReadonlyMap<string, string>,
): Record<string, string> {
  const sortedKeys = [...entries.keys()].sort(compareCodeUnits);
  const record: Record<string, string> = {};
  for (const key of sortedKeys) {
    const value = entries.get(key);
    if (value !== undefined) {
      record[key] = value;
    }
  }
  return record;
}

export function serializePaynlessLock(
  classADigests: ReadonlyMap<string, string>,
  classBDigests: ReadonlyMap<string, string>,
): string {
  const payload = {
    schema_version: 1,
    class_a: serializeSortedRecord(classADigests),
    class_b: serializeSortedRecord(classBDigests),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function serializeNewPaynlessConfig(version: string): string {
  const payload = {
    schema_version: 1,
    version,
    toolchains: {},
    chmodReadonly: false,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function serializeUpdatedPaynlessConfig(
  existingConfig: PaynlessConfig,
  newVersion: string,
): string {
  const payload: Record<string, unknown> = {
    schema_version: existingConfig.schema_version,
    version: newVersion,
    toolchains: existingConfig.toolchains,
    chmodReadonly: existingConfig.chmodReadonly,
  };
  const localKeys = Object.keys(existingConfig.localKeys).sort(
    compareCodeUnits,
  );
  for (const key of localKeys) {
    payload[key] = existingConfig.localKeys[key];
  }
  return `${JSON.stringify(payload, null, 2)}\n`;
}
