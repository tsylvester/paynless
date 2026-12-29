import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
} from "../tarballArchiveTypes/tarballArchiveTypes.interface.ts";

/**
 * Closed canonical ordered tuple of operation names exposed by
 * {@link TarballArchivePort}.
 *
 * Covers: `REQ-M4-TA-01`
 */
export const TARBALL_ARCHIVE_PORT_OPERATIONS = [
  "packDirectoryToTarball",
  "unpackTarballToDirectory",
  "listTarballEntries",
] as const;

/**
 * Closed-set operation name on {@link TarballArchivePort}.
 *
 * Covers: `REQ-M4-TA-01`
 */
export type TarballArchivePortOperationName =
  (typeof TARBALL_ARCHIVE_PORT_OPERATIONS)[number];

/**
 * Target-root-confined, bounded `.tgz` directory packing operation.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`, `REQ-M4-TA-03`
 */
export type TarballArchivePortPackDirectoryToTarballFn = (
  input: TarballPackDirectoryInput,
) => Promise<TarballPackDirectoryOutcome>;

/**
 * Target-root-confined, bounded `.tgz` archive extraction operation.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`, `REQ-M4-TA-03`
 */
export type TarballArchivePortUnpackTarballToDirectoryFn = (
  input: TarballUnpackToDirectoryInput,
) => Promise<TarballUnpackToDirectoryOutcome>;

/**
 * Target-root-confined, bounded, read-only `.tgz` archive entry listing
 * operation.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`, `REQ-M4-TA-03`
 */
export type TarballArchivePortListTarballEntriesFn = (
  input: TarballListEntriesInput,
) => Promise<TarballListEntriesOutcome>;

/**
 * Dynamically dispatchable, declarative `.tgz` archive family port interface
 * declaring all target-root-confined, bounded archive operations in the
 * application's own terms, keeping host OS, Node, `node:zlib`, and tar codec
 * primitives private to adapters.
 *
 * Every operation enforces declared `targetRoot` confinement and declared
 * positive archive bounds (`maxArchiveBytes`, `maxEntryBytes`, `maxEntryCount`,
 * `maxTotalUncompressedBytes`), failing closed with typed dispositions from
 * `tarballArchiveTypes` on missing/malformed archives, path traversal,
 * symlinks/hardlinks/special entries, or bound violations.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`, `REQ-M4-TA-03`
 */
export interface TarballArchivePort {
  readonly targetRoot: string;
  readonly maxArchiveBytes: number;
  readonly maxEntryBytes: number;
  readonly maxEntryCount: number;
  readonly maxTotalUncompressedBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly packDirectoryToTarball: TarballArchivePortPackDirectoryToTarballFn;
  readonly unpackTarballToDirectory: TarballArchivePortUnpackTarballToDirectoryFn;
  readonly listTarballEntries: TarballArchivePortListTarballEntriesFn;
}
