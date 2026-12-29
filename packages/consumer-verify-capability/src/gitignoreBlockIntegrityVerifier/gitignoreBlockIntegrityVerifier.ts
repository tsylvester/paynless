/**
 * @module gitignoreBlockIntegrityVerifier
 * Package-internal (omitted from package `exports`) pure read-only
 * deterministic verifier of `.gitignore` `# >>> paynless managed` ...
 * `# <<< paynless managed` marker and inner block integrity (ignoring custom
 * lines outside the managed markers) over {@link consumerVerifyTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * and {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Folder dependencies:
 * {@link consumerVerifyTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M4-CVC-04`
 *
 * Branches (`verifyGitignoreBlockIntegrity`):
 * - `BRANCH-GBV-INVALID-INPUT`: Condition: caller supplies malformed `params`
 *   or `payload` (non-object, extra keys, or invalid SHA-256 hex digest).
 *   Decision: entry type guards reject invalid inputs before reading disk.
 *   Dependency: none.
 *   Outcome: returns `ConsumerVerifyRefusalError` (`valueRefusal`,
 *   `invalid-input`).
 * - `BRANCH-GBV-GITIGNORE-MISSING`: Condition: `FilesystemPort.readText` for
 *   `.gitignore` returns `not-found`.
 *   Decision: records a `gitignore-missing` drift finding naming `.gitignore`.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns `GitignoreBlockIntegrityVerifySuccess` containing one
 *   `gitignore-missing` finding.
 * - `BRANCH-GBV-PORT-FAILURE`: Condition: `FilesystemPort.readText` for
 *   `.gitignore` fails with `path-escape`, `invalid-path`,
 *   `permission-denied`, or `io-error`.
 *   Decision: aborts read-only verification fail-closed without mutating disk.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns `ConsumerVerifyRefusalError` preserving `.gitignore` and
 *   opaque member `Error` source.
 * - `BRANCH-GBV-MALFORMED-BLOCK`: Condition:
 *   `DigestAndFragmentPort.validateGitignoreBlock` rejects `.gitignore` due to
 *   missing, malformed, duplicate, unclosed, or inverted
 *   `# >>> paynless managed` ... `# <<< paynless managed` markers.
 *   Decision: records a `gitignore-malformed-block` drift finding naming
 *   `.gitignore`.
 *   Dependency: `DigestAndFragmentPort.validateGitignoreBlock`.
 *   Outcome: returns `GitignoreBlockIntegrityVerifySuccess` containing one
 *   `gitignore-malformed-block` finding.
 * - `BRANCH-GBV-INNER-BLOCK-DRIFT`: Condition: markers are well-formed,
 *   `expectedManagedBlockSha256` is supplied, and the LF-normalized SHA-256
 *   digest of the extracted inner managed block differs from
 *   `expectedManagedBlockSha256` (while custom lines outside markers are
 *   ignored).
 *   Decision: records a `gitignore-block-drift` drift finding naming
 *   `.gitignore` along with expected and actual SHA-256 digests.
 *   Dependency: `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: returns `GitignoreBlockIntegrityVerifySuccess` containing one
 *   `gitignore-block-drift` finding.
 * - `BRANCH-GBV-CONFORMANT`: Condition: `.gitignore` exists with a single
 *   well-formed `# >>> paynless managed` ... `# <<< paynless managed` pair and
 *   its inner managed block matches `expectedManagedBlockSha256` (when
 *   supplied), regardless of any custom lines outside the managed markers.
 *   Decision: returns zero findings.
 *   Dependency: `FilesystemPort.readText`,
 *   `DigestAndFragmentPort.validateGitignoreBlock`,
 *   `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: returns `GitignoreBlockIntegrityVerifySuccess` with empty
 *   `findings`.
 */

import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import type { ConsumerVerifyRefusalError } from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";
import {
  isGitignoreBlockIntegrityVerifierParams,
  isGitignoreBlockIntegrityVerifierPayload,
} from "./gitignoreBlockIntegrityVerifier.guard.ts";
import type {
  GitignoreBlockIntegrityVerifierDeps,
  GitignoreBlockIntegrityVerifyReturn,
  VerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.interface.ts";

export type {
  GitignoreBlockIntegrityVerifierDeps,
  GitignoreBlockIntegrityVerifierParams,
  GitignoreBlockIntegrityVerifierPayload,
  GitignoreBlockIntegrityVerifyReturn,
  GitignoreBlockIntegrityVerifySuccess,
  VerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.interface.ts";

export {
  isGitignoreBlockIntegrityVerifierDeps,
  isGitignoreBlockIntegrityVerifierParams,
  isGitignoreBlockIntegrityVerifierPayload,
  isGitignoreBlockIntegrityVerifyReturn,
  isGitignoreBlockIntegrityVerifySuccess,
  isVerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.guard.ts";

const GITIGNORE_PATH = ".gitignore";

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

/**
 * Pure read-only verifier validating `.gitignore` `# >>> paynless managed` ...
 * `# <<< paynless managed` markers and inner managed block LF-normalized
 * SHA-256 integrity while ignoring custom lines outside the managed markers
 * (`REQ-M4-CVC-04`).
 */
export const verifyGitignoreBlockIntegrity: VerifyGitignoreBlockIntegrityFn =
  async (
    deps: GitignoreBlockIntegrityVerifierDeps,
    params: unknown,
    payload: unknown,
  ): Promise<GitignoreBlockIntegrityVerifyReturn> => {
    if (!isGitignoreBlockIntegrityVerifierParams(params)) {
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-input",
        path: "params",
        message:
          "Invalid gitignore verifier parameters: params must be a fieldless plain object.",
      });
    }
    if (!isGitignoreBlockIntegrityVerifierPayload(payload)) {
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-input",
        path: "payload",
        message:
          "Invalid gitignore verifier payload: payload must be a plain object with optional lowercase 64-hex expectedManagedBlockSha256.",
      });
    }

    const readOutcome = await deps.filesystemPort.readText({
      relativePath: GITIGNORE_PATH,
    });
    if (!readOutcome.ok) {
      if (readOutcome.disposition === "not-found") {
        return Object.freeze({
          findings: Object.freeze([
            Object.freeze({
              kind: "gitignore-missing",
              path: GITIGNORE_PATH,
              message: `Required ${GITIGNORE_PATH} file is missing from consumer repository.`,
            }),
          ]),
        });
      }
      return mapFilesystemFailure(GITIGNORE_PATH, readOutcome);
    }

    const validation = deps.digestAndFragmentPort.validateGitignoreBlock(
      {},
      { content: readOutcome.content },
    );
    if (!validation.ok) {
      return Object.freeze({
        findings: Object.freeze([
          Object.freeze({
            kind: "gitignore-malformed-block",
            path: GITIGNORE_PATH,
            message: `Managed ${GITIGNORE_PATH} block validation failed (${validation.error.reason}): ${validation.error.message}`,
          }),
        ]),
      });
    }

    if (payload.expectedManagedBlockSha256 !== undefined) {
      const actualSha256 = deps.digestAndFragmentPort.computeLfSha256(
        {},
        { content: validation.value.managedBlock },
      ).sha256Hex;
      if (actualSha256 !== payload.expectedManagedBlockSha256) {
        return Object.freeze({
          findings: Object.freeze([
            Object.freeze({
              kind: "gitignore-block-drift",
              path: GITIGNORE_PATH,
              message: `Managed ${GITIGNORE_PATH} block inner content does not match expected lockfile SHA-256 digest.`,
              expectedSha256: payload.expectedManagedBlockSha256,
              actualSha256,
            }),
          ]),
        });
      }
    }

    return Object.freeze({
      findings: Object.freeze([]),
    });
  };
