/**
 * @module lockfileDigestAndExtraFileVerifier
 * Package-internal (omitted from package `exports`) pure read-only
 * deterministic verifier of `.paynless.lock.json` and `.paynless.json`
 * `"schema_version": 1` fail-closed schema validation, LF-normalized lowercase
 * 64-hex SHA-256 lockfile digests (without relying on OS `readonly` file
 * bits), and dedicated Class A directory scanning (`docs/agents/**`,
 * `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`,
 * `.github/skills/**`) for deleted managed files and extra unlisted files over
 * {@link consumerVerifyTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Folder dependencies:
 * {@link consumerVerifyTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M4-CVC-01`
 * - `REQ-M4-CVC-02`
 * - `REQ-M4-CVC-03`
 *
 * Branches (`verifyLockfileDigestAndExtraFiles`):
 * - `BRANCH-LDV-INVALID-INPUT`: Condition: caller supplies non-fieldless or
 *   malformed `params` or `payload`.
 *   Decision: entry type guards reject malformed inputs before reading disk.
 *   Dependency: none.
 *   Outcome: returns `ConsumerVerifyRefusalError` (`valueRefusal`,
 *   `invalid-input`).
 * - `BRANCH-LDV-SCHEMA-REFUSAL`: Condition: `.paynless.lock.json` or
 *   `.paynless.json` is missing (`not-found`), contains corrupt JSON, omits
 *   `"schema_version"`, or declares an unsupported `schema_version`.
 *   Decision: fails closed via `HarnessSchemaGuardPort.parsePaynlessLock` and
 *   `HarnessSchemaGuardPort.parsePaynlessConfig` and stops before digest or
 *   directory scanning.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parsePaynlessLock`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns `LockfileDigestAndExtraFileVerifySuccess` carrying one or
 *   more `schemaRefusalFindings` and empty `driftFindings`.
 * - `BRANCH-LDV-DIGEST-AND-MISSING-DRIFT`: Condition: any managed entry in
 *   `lock.class_a` or non-`.gitignore` `lock.class_b` is missing on disk or has
 *   an LF-normalized lowercase 64-hex SHA-256 digest differing from the
 *   lockfile entry (evaluated without inspecting OS `readonly` bits).
 *   Decision: reads each entry via `FilesystemPort.readText`, hashes via
 *   `DigestAndFragmentPort.computeLfSha256`, and records `missing-managed-file`
 *   or `modified-managed-file` findings naming every offending path.
 *   Dependency: `FilesystemPort.readText`,
 *   `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: appends deterministic drift findings for every missing or
 *   modified managed file.
 * - `BRANCH-LDV-EXTRA-CLASS-A-FILE`: Condition: scanning dedicated Class A
 *   directories (`docs/agents`, `docs/templates`, `.cursor/commands`,
 *   `.cursor/rules`, `.github/skills`) via
 *   `FilesystemPort.listDirectoryRecursive` and `FilesystemPort.stat` finds a
 *   file confirmed by `PathTaxonomyPort.isDedicatedClassADir` that is absent
 *   from `.paynless.lock.json` (treating `not-found` on an absent optional
 *   directory cleanly as empty).
 *   Decision: records `extra-unlisted-file` drift findings naming every extra
 *   unlisted file path.
 *   Dependency: `FilesystemPort.listDirectoryRecursive`,
 *   `FilesystemPort.stat`, `PathTaxonomyPort.isDedicatedClassADir`.
 *   Outcome: appends deterministic `extra-unlisted-file` drift findings.
 * - `BRANCH-LDV-PORT-FAILURE`: Condition: any `FilesystemPort` call fails with
 *   `path-escape`, `invalid-path`, `permission-denied`, or `io-error`, or
 *   `PathTaxonomyPort.isDedicatedClassADir` returns a `PathTaxonomyError`.
 *   Decision: aborts read-only verification fail-closed without mutating disk.
 *   Dependency: `FilesystemPort`, `PathTaxonomyPort`.
 *   Outcome: returns `ConsumerVerifyRefusalError` (`valueRefusal` or
 *   `preEffectFailure`) preserving the offending path and opaque `Error`
 *   source.
 * - `BRANCH-LDV-CONFORMANT`: Condition: both `.paynless.lock.json` and
 *   `.paynless.json` pass `"schema_version": 1` validation, every managed
 *   entry matches its LF-normalized SHA-256 digest, and dedicated Class A
 *   directories contain zero extra unlisted files.
 *   Decision: returns empty `schemaRefusalFindings` and empty `driftFindings`
 *   along with optional `expectedGitignoreSha256` from `lock.class_b`.
 *   Dependency: `FilesystemPort`, `HarnessSchemaGuardPort`,
 *   `DigestAndFragmentPort`, `PathTaxonomyPort`.
 *   Outcome: returns conformant `LockfileDigestAndExtraFileVerifySuccess`.
 */

import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import type { PaynlessLock } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { DEDICATED_CLASS_A_DIRECTORIES } from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";
import type {
  ConsumerVerifyFinding,
  ConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";
import {
  isLockfileDigestAndExtraFileVerifierParams,
  isLockfileDigestAndExtraFileVerifierPayload,
} from "./lockfileDigestAndExtraFileVerifier.guard.ts";
import type {
  LockfileDigestAndExtraFileVerifierDeps,
  LockfileDigestAndExtraFileVerifyReturn,
  VerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.interface.ts";

export type {
  LockfileDigestAndExtraFileVerifierDeps,
  LockfileDigestAndExtraFileVerifierParams,
  LockfileDigestAndExtraFileVerifierPayload,
  LockfileDigestAndExtraFileVerifyReturn,
  LockfileDigestAndExtraFileVerifySuccess,
  VerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.interface.ts";

export {
  isLockfileDigestAndExtraFileVerifierDeps,
  isLockfileDigestAndExtraFileVerifierParams,
  isLockfileDigestAndExtraFileVerifierPayload,
  isLockfileDigestAndExtraFileVerifyReturn,
  isLockfileDigestAndExtraFileVerifySuccess,
  isVerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.guard.ts";

const LOCKFILE_PATH = ".paynless.lock.json";
const CONFIG_PATH = ".paynless.json";
const GITIGNORE_PATH = ".gitignore";

function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareFindings(
  a: ConsumerVerifyFinding,
  b: ConsumerVerifyFinding,
): number {
  return (
    compareCodeUnits(a.path, b.path) ||
    compareCodeUnits(a.kind, b.kind) ||
    compareCodeUnits(a.message, b.message)
  );
}

function mapFilesystemFailure(
  path: string,
  failure: FilesystemFailure,
): ConsumerVerifyRefusalError {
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
        disposition: "preEffectFailure",
        detail: "injected-port-pre-effect-failure",
        path,
        message: failure.message,
        source: failure.source,
      });
  }
  const exhaustive: never = disposition;
  return exhaustive;
}

async function verifyManagedEntries(
  deps: LockfileDigestAndExtraFileVerifierDeps,
  entries: ReadonlyArray<readonly [string, string]>,
  skipGitignore: boolean,
  expectedPaths: Set<string>,
  driftFindings: ConsumerVerifyFinding[],
): Promise<ConsumerVerifyRefusalError | null> {
  const sortedEntries = [...entries].sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, expectedSha256] of sortedEntries) {
    expectedPaths.add(entryPath);
    if (skipGitignore && entryPath === GITIGNORE_PATH) {
      continue;
    }
    const readOutcome = await deps.filesystemPort.readText({
      relativePath: entryPath,
    });
    if (!readOutcome.ok) {
      if (readOutcome.disposition === "not-found") {
        driftFindings.push(
          Object.freeze({
            kind: "missing-managed-file",
            path: entryPath,
            message: `Managed file ${entryPath} declared in ${LOCKFILE_PATH} is missing.`,
          }),
        );
        continue;
      }
      return mapFilesystemFailure(entryPath, readOutcome);
    }
    const actualSha256 = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: readOutcome.content },
    ).sha256Hex;
    if (actualSha256 !== expectedSha256) {
      driftFindings.push(
        Object.freeze({
          kind: "modified-managed-file",
          path: entryPath,
          message: `Managed file ${entryPath} does not match expected LF-normalized SHA-256 digest.`,
          expectedSha256,
          actualSha256,
        }),
      );
    }
  }
  return null;
}

/**
 * Pure read-only verifier validating `.paynless.lock.json` and
 * `.paynless.json` `"schema_version": 1`, LF-normalized SHA-256 lockfile
 * digests without relying on OS `readonly` bits, and dedicated Class A
 * directories for missing or extra unlisted files (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-02`, `REQ-M4-CVC-03`).
 */
export const verifyLockfileDigestAndExtraFiles: VerifyLockfileDigestAndExtraFilesFn =
  async (
    deps: LockfileDigestAndExtraFileVerifierDeps,
    params: unknown,
    payload: unknown,
  ): Promise<LockfileDigestAndExtraFileVerifyReturn> => {
    if (!isLockfileDigestAndExtraFileVerifierParams(params)) {
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-input",
        path: "params",
        message:
          "Invalid lockfile verifier parameters: params must be a fieldless plain object.",
      });
    }
    if (!isLockfileDigestAndExtraFileVerifierPayload(payload)) {
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-input",
        path: "payload",
        message:
          "Invalid lockfile verifier payload: payload must be a fieldless plain object.",
      });
    }

    const schemaRefusalFindings: ConsumerVerifyFinding[] = [];
    let parsedLock: PaynlessLock | null = null;

    const lockRead = await deps.filesystemPort.readText({
      relativePath: LOCKFILE_PATH,
    });
    if (!lockRead.ok) {
      if (lockRead.disposition === "not-found") {
        schemaRefusalFindings.push(
          Object.freeze({
            kind: "missing-lockfile",
            path: LOCKFILE_PATH,
            message: `Required consumer lockfile ${LOCKFILE_PATH} is missing.`,
          }),
        );
      } else {
        return mapFilesystemFailure(LOCKFILE_PATH, lockRead);
      }
    } else {
      const lockResult = deps.harnessSchemaGuardPort.parsePaynlessLock(
        {},
        { rawJson: lockRead.content },
      );
      if ("disposition" in lockResult) {
        schemaRefusalFindings.push(
          Object.freeze({
            kind: "invalid-lockfile-schema",
            path: LOCKFILE_PATH,
            message: `${lockResult.detail}: ${lockResult.message}`,
          }),
        );
      } else {
        parsedLock = lockResult;
      }
    }

    const configRead = await deps.filesystemPort.readText({
      relativePath: CONFIG_PATH,
    });
    if (!configRead.ok) {
      if (configRead.disposition === "not-found") {
        schemaRefusalFindings.push(
          Object.freeze({
            kind: "missing-paynless-config",
            path: CONFIG_PATH,
            message: `Required consumer config ${CONFIG_PATH} is missing.`,
          }),
        );
      } else {
        return mapFilesystemFailure(CONFIG_PATH, configRead);
      }
    } else {
      const configResult = deps.harnessSchemaGuardPort.parsePaynlessConfig(
        {},
        { rawJson: configRead.content },
      );
      if ("disposition" in configResult) {
        schemaRefusalFindings.push(
          Object.freeze({
            kind: "invalid-paynless-config-schema",
            path: CONFIG_PATH,
            message: `${configResult.detail}: ${configResult.message}`,
          }),
        );
      }
    }

    if (schemaRefusalFindings.length > 0 || parsedLock === null) {
      schemaRefusalFindings.sort(compareFindings);
      return Object.freeze({
        schemaRefusalFindings: Object.freeze(schemaRefusalFindings),
        driftFindings: Object.freeze([]),
      });
    }

    const expectedPaths = new Set<string>();
    const driftFindings: ConsumerVerifyFinding[] = [];

    const classAFailure = await verifyManagedEntries(
      deps,
      Object.entries(parsedLock.class_a),
      false,
      expectedPaths,
      driftFindings,
    );
    if (classAFailure !== null) {
      return classAFailure;
    }

    const classBFailure = await verifyManagedEntries(
      deps,
      Object.entries(parsedLock.class_b),
      true,
      expectedPaths,
      driftFindings,
    );
    if (classBFailure !== null) {
      return classBFailure;
    }

    for (const dedicatedDir of DEDICATED_CLASS_A_DIRECTORIES) {
      const listOutcome = await deps.filesystemPort.listDirectoryRecursive({
        relativePath: dedicatedDir,
      });
      if (!listOutcome.ok) {
        if (listOutcome.disposition === "not-found") {
          continue;
        }
        return mapFilesystemFailure(dedicatedDir, listOutcome);
      }
      for (const entryPath of listOutcome.entries) {
        const statOutcome = await deps.filesystemPort.stat({
          relativePath: entryPath,
        });
        if (!statOutcome.ok) {
          if (statOutcome.disposition === "not-found") {
            continue;
          }
          return mapFilesystemFailure(entryPath, statOutcome);
        }
        if (statOutcome.kind !== "file") {
          continue;
        }
        const taxonomyResult = deps.pathTaxonomyPort.isDedicatedClassADir(
          {},
          { rawPath: entryPath },
        );
        if ("disposition" in taxonomyResult) {
          return Object.freeze({
            disposition: "valueRefusal",
            detail: "invalid-or-escaping-target-root",
            path: entryPath,
            message: taxonomyResult.detail,
          });
        }
        if (
          taxonomyResult.inDedicatedClassADir &&
          !expectedPaths.has(taxonomyResult.normalizedPath)
        ) {
          driftFindings.push(
            Object.freeze({
              kind: "extra-unlisted-file",
              path: taxonomyResult.normalizedPath,
              message: `Extra unlisted file ${taxonomyResult.normalizedPath} found in dedicated Class A directory ${dedicatedDir}.`,
            }),
          );
        }
      }
    }

    driftFindings.sort(compareFindings);
    const expectedGitignoreSha256 = parsedLock.class_b[GITIGNORE_PATH];

    return Object.freeze({
      schemaRefusalFindings: Object.freeze([]),
      driftFindings: Object.freeze(driftFindings),
      ...(expectedGitignoreSha256 !== undefined
        ? { expectedGitignoreSha256 }
        : {}),
    });
  };
