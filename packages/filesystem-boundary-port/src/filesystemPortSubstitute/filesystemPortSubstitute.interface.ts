import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  FilesystemPort,
  FilesystemPortOperationName,
} from "../filesystemPort/filesystemPort.interface.ts";
import type { FilesystemFailure } from "../filesystemTypes/filesystemTypes.interface.ts";

/**
 * Closed canonical ordered tuple of seed entry kinds supported by the
 * stateful in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export const IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS = [
  "text-file",
  "binary-file",
  "directory",
  "symlink",
] as const;

/**
 * Closed-set seed entry kind for {@link InMemoryFilesystemSeedEntry}.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type InMemoryFilesystemSeedEntryKind =
  (typeof IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS)[number];

/**
 * Closed canonical ordered tuple of outer-edge failure dispositions that can be
 * configured on the in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export const FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS = [
  "permission-denied",
  "io-error",
] as const;

/**
 * Closed-set outer-edge refusal disposition for
 * {@link InMemoryFilesystemOuterEdgeRefusal}.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type FilesystemOuterEdgeRefusalDisposition =
  (typeof FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS)[number];

/**
 * Seeded UTF-8 text file entry for the in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemSeedTextFileEntry {
  readonly kind: "text-file";
  readonly relativePath: string;
  readonly content: string;
  readonly readonly?: boolean;
}

/**
 * Seeded raw binary file entry for the in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemSeedBinaryFileEntry {
  readonly kind: "binary-file";
  readonly relativePath: string;
  readonly bytes: Uint8Array;
  readonly readonly?: boolean;
}

/**
 * Seeded directory entry for the in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemSeedDirectoryEntry {
  readonly kind: "directory";
  readonly relativePath: string;
}

/**
 * Seeded symbolic-link entry for the in-memory `FilesystemPort` substitute.
 * `relativePath` must be confined beneath `targetRoot`, while `linkTarget` may
 * point either inside or outside `targetRoot` to exercise symlink confinement.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemSeedSymlinkEntry {
  readonly kind: "symlink";
  readonly relativePath: string;
  readonly linkTarget: string;
}

/**
 * Discriminated union of all seeded filesystem entries accepted when
 * constructing the stateful in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type InMemoryFilesystemSeedEntry =
  | InMemoryFilesystemSeedTextFileEntry
  | InMemoryFilesystemSeedBinaryFileEntry
  | InMemoryFilesystemSeedDirectoryEntry
  | InMemoryFilesystemSeedSymlinkEntry;

/**
 * Declarative outer-edge refusal configuration (`permission-denied` or
 * `io-error`) applied by the in-memory `FilesystemPort` substitute after
 * target-root confinement checks and before payload access or mutation.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemOuterEdgeRefusal {
  readonly disposition: FilesystemOuterEdgeRefusalDisposition;
  readonly operation?: FilesystemPortOperationName;
  readonly relativePath?: string;
  readonly message?: string;
}

/**
 * Initial configuration for constructing a deterministic, stateful in-memory
 * `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemPortSubstituteConfig {
  readonly targetRoot: string;
  readonly maxFileBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly entries?: readonly InMemoryFilesystemSeedEntry[];
  readonly outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[];
}

/**
 * Success arm returned when the in-memory `FilesystemPort` substitute is
 * initialized with a valid confined configuration.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface InMemoryFilesystemPortSubstituteOutput {
  readonly ok: true;
  readonly port: FilesystemPort;
}

/**
 * Two-arm outcome returned by {@link CreateInMemoryFilesystemPortSubstituteFn}.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type InMemoryFilesystemPortSubstituteOutcome =
  InMemoryFilesystemPortSubstituteOutput | FilesystemFailure;

/**
 * Signature for constructing a stateful in-memory `FilesystemPort` substitute.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type CreateInMemoryFilesystemPortSubstituteFn = (
  config: InMemoryFilesystemPortSubstituteConfig,
) => InMemoryFilesystemPortSubstituteOutcome;

/**
 * Optional teardown hook invoked after each contract-suite subtest finishes.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type FilesystemPortContractFixtureCleanupFn = () => Promise<void> | void;

/**
 * Isolated per-subtest fixture supplied to the reusable `FilesystemPort`
 * contract suite.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface FilesystemPortContractFixture {
  readonly port: FilesystemPort;
  readonly symlinkEscapePath?: string;
  readonly oversizedFilePath?: string;
  readonly cleanup?: FilesystemPortContractFixtureCleanupFn;
}

/**
 * Factory producing an isolated {@link FilesystemPortContractFixture} for a
 * single contract-suite subtest.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type FilesystemPortContractFixtureFactoryFn = () =>
  Promise<FilesystemPortContractFixture> | FilesystemPortContractFixture;

/**
 * Input configuration for {@link RunFilesystemPortContractSuiteFn}.
 *
 * Covers: `REQ-M1-FS-04`
 */
export interface FilesystemPortContractSuiteInput {
  readonly suiteName: string;
  readonly createPort: FilesystemPortContractFixtureFactoryFn;
  readonly createPermissionDeniedPort?: FilesystemPortContractFixtureFactoryFn;
  readonly createIoErrorPort?: FilesystemPortContractFixtureFactoryFn;
}

/**
 * Signature for registering the reusable `node --test` contract suite over any
 * `FilesystemPort` substitute or concrete adapter.
 *
 * Covers: `REQ-M1-FS-04`
 */
export type RunFilesystemPortContractSuiteFn = (
  input: FilesystemPortContractSuiteInput,
) => void;
