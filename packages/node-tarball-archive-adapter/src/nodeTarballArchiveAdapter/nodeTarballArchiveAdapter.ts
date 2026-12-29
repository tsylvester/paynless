/**
 * @module nodeTarballArchiveAdapter
 * Exported `NodeTarballArchiveAdapterPort` entry implementing
 * `TarballArchivePort` over {@link nodeTarballSettings},
 * {@link confineTarballTarget},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-types}, and
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port}.
 *
 * Implements declarative `.tgz` pack, list, and unpack on Node.js `>= 22.18.0`
 * ESM using `node:zlib` (`gzipSync`/`gunzipSync` with `maxOutputLength`) and a
 * pure TypeScript ustar/PAX tar codec with zero runtime third-party npm
 * dependencies and zero shell or external `tar` subprocesses (`LIMIT-01`).
 * Exposes an optional structural `NodeTarballTelemetryObserver` defaulting to
 * no-op (production code never imports `devDependencies`-only
 * `@paynless/telemetry-capture`).
 *
 * Requirements:
 * - `REQ-M4-NTA-01`
 * - `REQ-M4-NTA-02`
 * - `REQ-M4-NTA-03`
 * - `REQ-M4-NTA-04`
 * - `REQ-M4-NTA-05`
 *
 * Branches (`createNodeTarballArchiveAdapter`):
 * - `BRANCH-ADAPTER-SETTINGS-REFUSED`: Condition: `rawSettings` fails
 *   `admitNodeTarballSettings` or `options` fails structural validation.
 *   Decision: refuses adapter construction before touching any OS or
 *   `node:zlib` primitive. Dependency: `nodeTarballSettings.admitNodeTarballSettings`.
 *   Outcome: returns `{ ok: false, error }`.
 * - `BRANCH-ADAPTER-CREATED`: Condition: `rawSettings` passes admission and
 *   optional `options` are structurally valid. Decision: returns an immutable
 *   `NodeTarballArchiveAdapterPort` bound to admitted settings and observer.
 *   Dependency: `nodeTarballSettings.admitNodeTarballSettings`. Outcome:
 *   returns `{ ok: true, value }`.
 *
 * Branches (`packDirectoryToTarball`, `listTarballEntries`, `unpackTarballToDirectory`):
 * - `BRANCH-OPERATION-CONFINEMENT-REFUSED`: Condition: malformed input,
 *   missing/non-directory `allowedRoot`, `..` traversal, out-of-root path, or
 *   symlink escape. Decision: fails closed via `confineTarballTarget` and
 *   `confineTarballMemberPath` before reading or writing archives. Dependency:
 *   `confineTarballTarget`. Outcome: returns typed `TarballArchiveFailure`.
 * - `BRANCH-OPERATION-ARCHIVE-OR-ENTRY-REFUSED`: Condition: archive is
 *   missing, malformed, contains unsafe entry paths or non-regular entries, or
 *   exceeds `maxArchiveBytes`, `maxEntryCount`, `maxEntryBytes`, or
 *   `maxTotalUncompressedBytes`. Decision: fails closed before buffering or
 *   extracting violating entries, emitting bound-reached telemetry naming the
 *   governing setting. Dependency: private `node:fs/promises` and
 *   `nodeTarballCodecHelpers`. Outcome: returns typed `TarballArchiveFailure`.
 * - `BRANCH-OPERATION-SUCCESS`: Condition: all confinement, entry, and bound
 *   checks pass. Decision: completes pack, list, or unpack and emits `ok`
 *   outcome telemetry. Dependency: private `node:fs/promises` and
 *   `nodeTarballCodecHelpers`. Outcome: returns typed success output with
 *   deterministically sorted entry descriptors.
 */

export {
  NODE_TARBALL_GOVERNING_SETTINGS,
  NODE_TARBALL_TELEMETRY_LEVELS,
} from "./nodeTarballArchiveAdapter.interface.ts";

export type {
  CreateNodeTarballArchiveAdapterFailure,
  CreateNodeTarballArchiveAdapterFn,
  CreateNodeTarballArchiveAdapterOptions,
  CreateNodeTarballArchiveAdapterResult,
  CreateNodeTarballArchiveAdapterSuccess,
  NodeTarballArchiveAdapterPort,
  NodeTarballArchiveMemberErrorParams,
  NodeTarballGoverningSetting,
  NodeTarballTelemetryActiveSpanHandle,
  NodeTarballTelemetryEndSpanFn,
  NodeTarballTelemetryEventInput,
  NodeTarballTelemetryFields,
  NodeTarballTelemetryFieldValue,
  NodeTarballTelemetryInertSpanHandle,
  NodeTarballTelemetryLevel,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetryRecordEventFn,
  NodeTarballTelemetrySpanHandle,
  NodeTarballTelemetrySpanStartInput,
  NodeTarballTelemetryStartSpanFn,
} from "./nodeTarballArchiveAdapter.interface.ts";

export {
  isCreateNodeTarballArchiveAdapterFailure,
  isCreateNodeTarballArchiveAdapterFn,
  isCreateNodeTarballArchiveAdapterOptions,
  isCreateNodeTarballArchiveAdapterResult,
  isCreateNodeTarballArchiveAdapterSuccess,
  isNodeTarballArchiveAdapterPort,
  isNodeTarballArchiveMemberErrorParams,
  isNodeTarballGoverningSetting,
  isNodeTarballTelemetryActiveSpanHandle,
  isNodeTarballTelemetryEndSpanFn,
  isNodeTarballTelemetryEventInput,
  isNodeTarballTelemetryFields,
  isNodeTarballTelemetryFieldValue,
  isNodeTarballTelemetryInertSpanHandle,
  isNodeTarballTelemetryLevel,
  isNodeTarballTelemetryObserver,
  isNodeTarballTelemetryRecordEventFn,
  isNodeTarballTelemetrySpanHandle,
  isNodeTarballTelemetrySpanStartInput,
  isNodeTarballTelemetryStartSpanFn,
} from "./nodeTarballArchiveAdapter.guard.ts";

export {
  NODE_TARBALL_PORT_IDENTIFIER,
  NODE_TARBALL_TELEMETRY_TARGET,
  NOOP_TARBALL_TELEMETRY_OBSERVER,
  NodeTarballArchiveMemberError,
} from "./nodeTarballArchiveAdapterHelpers.ts";

import { admitNodeTarballSettings } from "../nodeTarballSettings/nodeTarballSettings.ts";
import { isCreateNodeTarballArchiveAdapterOptions } from "./nodeTarballArchiveAdapter.guard.ts";
import type {
  CreateNodeTarballArchiveAdapterOptions,
  CreateNodeTarballArchiveAdapterResult,
  NodeTarballArchiveAdapterPort,
} from "./nodeTarballArchiveAdapter.interface.ts";
import { NOOP_TARBALL_TELEMETRY_OBSERVER } from "./nodeTarballArchiveAdapterHelpers.ts";
import { buildTarballPortOperations } from "./nodeTarballArchiveOperations.ts";

/**
 * Admits raw settings via `admitNodeTarballSettings` and constructs an
 * immutable {@link NodeTarballArchiveAdapterPort} implementing
 * `TarballArchivePort` over private `node:zlib` and pure TypeScript ustar/PAX
 * tar codec primitives with optional structural telemetry observation
 * (defaulting to a no-op observer).
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, REQ-M4-NTA-03, REQ-M4-NTA-04, REQ-M4-NTA-05, BRANCH-ADAPTER-CREATED
 * import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
 *
 * const created = createNodeTarballArchiveAdapter({
 *   allowedRoot: "/workspace/archives",
 * });
 * if (created.ok) {
 *   // created.value.targetRoot === "/workspace/archives"
 *   // created.value.maxArchiveBytes === 52_428_800
 *   // created.value.maxEntryCount === 10_000
 * }
 * ```
 */
export function createNodeTarballArchiveAdapter(
  rawSettings: unknown,
  options?: CreateNodeTarballArchiveAdapterOptions,
): CreateNodeTarballArchiveAdapterResult {
  const admitted = admitNodeTarballSettings(rawSettings);
  if (!admitted.ok) {
    return { ok: false, error: admitted.error };
  }

  if (
    options !== undefined &&
    !isCreateNodeTarballArchiveAdapterOptions(options)
  ) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidSettingsDocument",
        field: "settings",
        message:
          "options must be a plain object with optional structural telemetryObserver and optional PathEvaluationContext evaluationContext.",
      }),
    };
  }

  const settings = admitted.value;
  const observer =
    options?.telemetryObserver ?? NOOP_TARBALL_TELEMETRY_OBSERVER;
  const operations = buildTarballPortOperations(
    settings,
    observer,
    options?.evaluationContext,
  );

  const port: NodeTarballArchiveAdapterPort = Object.freeze({
    settings,
    targetRoot: settings.allowedRoot,
    maxArchiveBytes: settings.maxArchiveBytes,
    maxEntryBytes: settings.maxEntryBytes,
    maxEntryCount: settings.maxEntryCount,
    maxTotalUncompressedBytes: settings.maxTotalUncompressedBytes,
    ...(options?.evaluationContext !== undefined
      ? { evaluationContext: options.evaluationContext }
      : {}),
    ...operations,
  });

  return { ok: true, value: port };
}
