import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  TarballArchivePort,
  TarballArchivePortOperationName,
} from "../tarballArchivePort/tarballArchivePort.interface.ts";
import type {
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
} from "../tarballArchiveTypes/tarballArchiveTypes.interface.ts";

/**
 * Closed canonical ordered tuple of outer-edge failure dispositions that can be
 * configured on the in-memory `TarballArchivePort` substitute.
 *
 * Covers: `REQ-M4-TA-04`
 */
export const TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS = [
  "io-failure",
  "invalid-archive",
] as const;

/**
 * Closed-set outer-edge refusal disposition for
 * {@link InMemoryTarballArchiveOuterEdgeRefusal}.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type TarballArchiveOuterEdgeRefusalDisposition =
  (typeof TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS)[number];

/**
 * Closed canonical ordered tuple of seeded entry kinds supported by the
 * in-memory `TarballArchivePort` substitute for exercising fail-closed symlink,
 * hardlink, and special-entry rejection.
 *
 * Covers: `REQ-M4-TA-04`
 */
export const TARBALL_ARCHIVE_SEED_ENTRY_KINDS = [
  "regular-file",
  "symlink",
  "hardlink",
  "special",
] as const;

/**
 * Closed-set entry kind for {@link InMemoryTarballSeedEntry}.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type TarballArchiveSeedEntryKind =
  (typeof TARBALL_ARCHIVE_SEED_ENTRY_KINDS)[number];

/**
 * Declarative outer-edge refusal configuration applied by the in-memory
 * `TarballArchivePort` substitute before reading or mutating archive state.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballArchiveOuterEdgeRefusal {
  readonly disposition: TarballArchiveOuterEdgeRefusalDisposition;
  readonly operation?: TarballArchivePortOperationName;
  readonly message?: string;
}

/**
 * Seeded file or special entry inside a directory or `.tgz` archive in the
 * in-memory `TarballArchivePort` substitute.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballSeedEntry {
  readonly relativePath: string;
  readonly kind?: TarballArchiveSeedEntryKind;
  readonly content?: Uint8Array;
}

/**
 * Seeded confined directory inside the in-memory `TarballArchivePort`
 * substitute.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballSeedDirectory {
  readonly dirPath: string;
  readonly entries: readonly InMemoryTarballSeedEntry[];
}

/**
 * Seeded confined `.tgz` archive inside the in-memory `TarballArchivePort`
 * substitute, supporting valid regular-file archives as well as malformed,
 * traversal, symlink/hardlink, and oversized test fixtures.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballSeedArchive {
  readonly archivePath: string;
  readonly malformed?: boolean;
  readonly archiveByteLength?: number;
  readonly entries?: readonly InMemoryTarballSeedEntry[];
}

/**
 * Initial configuration for constructing a deterministic, stateful in-memory
 * `TarballArchivePort` substitute.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballArchivePortSubstituteConfig {
  readonly targetRoot: string;
  readonly maxArchiveBytes: number;
  readonly maxEntryBytes: number;
  readonly maxEntryCount: number;
  readonly maxTotalUncompressedBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly directories?: readonly InMemoryTarballSeedDirectory[];
  readonly archives?: readonly InMemoryTarballSeedArchive[];
  readonly outerEdgeRefusals?: readonly InMemoryTarballArchiveOuterEdgeRefusal[];
}

/**
 * Success arm returned when the in-memory `TarballArchivePort` substitute is
 * initialized with a valid confined configuration.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface InMemoryTarballArchivePortSubstituteOutput {
  readonly ok: true;
  readonly port: TarballArchivePort;
}

/**
 * Two-arm outcome returned by {@link CreateInMemoryTarballArchivePortSubstituteFn}.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type InMemoryTarballArchivePortSubstituteOutcome =
  InMemoryTarballArchivePortSubstituteOutput | TarballArchiveFailure;

/**
 * Signature for constructing a stateful in-memory `TarballArchivePort`
 * substitute.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type CreateInMemoryTarballArchivePortSubstituteFn = (
  config: InMemoryTarballArchivePortSubstituteConfig,
) => InMemoryTarballArchivePortSubstituteOutcome;

/**
 * Optional teardown hook invoked after each contract-suite subtest finishes.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type TarballArchivePortContractFixtureCleanupFn =
  () => Promise<void> | void;

/**
 * Optional unpacked-file reader hook supplied by a contract-suite fixture to
 * verify extracted file bytes or zero destination mutations.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type TarballArchivePortContractReadUnpackedFileFn = (
  relativePath: string,
) => Promise<Uint8Array | undefined> | Uint8Array | undefined;

/**
 * Isolated per-subtest fixture supplied to the reusable `TarballArchivePort`
 * contract suite.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface TarballArchivePortContractFixture {
  readonly port: TarballArchivePort;
  readonly sourceDirPath?: string;
  readonly archivePath?: string;
  readonly destinationDirPath?: string;
  readonly expectedEntries?: readonly TarballArchiveEntryDescriptor[];
  readonly readUnpackedFile?: TarballArchivePortContractReadUnpackedFileFn;
  readonly cleanup?: TarballArchivePortContractFixtureCleanupFn;
}

/**
 * Factory producing an isolated {@link TarballArchivePortContractFixture} for a
 * single contract-suite subtest.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type TarballArchivePortContractFixtureFactoryFn = () =>
  | Promise<TarballArchivePortContractFixture>
  | TarballArchivePortContractFixture;

/**
 * Input configuration for {@link RunTarballArchivePortContractSuiteFn}. Accepts
 * fresh fixture factories with optional `cleanup` teardown covering round-trip
 * pack/list/unpack and every fail-closed refusal disposition so both the
 * in-memory substitute and concrete `.tgz` adapters share the exact same
 * contract runner.
 *
 * Covers: `REQ-M4-TA-04`
 */
export interface TarballArchivePortContractSuiteInput {
  readonly suiteName: string;
  readonly createRoundTripFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createMissingArchiveFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createInvalidArchiveFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createPathTraversalFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createSymlinkRejectedFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createEntryCountExceededFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createArchiveSizeExceededFixture: TarballArchivePortContractFixtureFactoryFn;
  readonly createInvalidTargetRootFixture?: TarballArchivePortContractFixtureFactoryFn;
  readonly createIoFailureFixture?: TarballArchivePortContractFixtureFactoryFn;
}

/**
 * Signature for registering the reusable `node --test` contract suite over any
 * `TarballArchivePort` substitute or concrete adapter.
 *
 * Covers: `REQ-M4-TA-04`
 */
export type RunTarballArchivePortContractSuiteFn = (
  input: TarballArchivePortContractSuiteInput,
) => void;
