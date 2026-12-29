/**
 * @module nodeGitMetadataAdapter
 * Exported `NodeGitMetadataAdapterPort` entry implementing `GitMetadataPort`
 * over {@link nodeGitSettings}, {@link confineGitTarget},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-types}, and
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port}.
 *
 * Surface:
 * - Adapter factory (`createNodeGitMetadataAdapter`) admitting settings through
 *   `admitNodeGitSettings` (`targetRoot`, positive bounded `timeoutMs`,
 *   positive bounded `maxOutputBytes`, optional `gitExecutable`) and returning
 *   either a pre-run `NodeGitSettingsConfigurationError` refusal or an
 *   immutable `NodeGitMetadataAdapterPort` instance implementing
 *   `GitMetadataPort` on Node.js `>= 22.18.0` ESM (`node:child_process`
 *   `execFile` with fixed argument vectors and zero shell interpolation,
 *   `node:fs/promises`, `node:path`) with zero runtime third-party npm
 *   dependencies and all Node/OS and `git` subprocess primitives kept private
 *   behind the adapter.
 * - Opaque adapter member error (`NodeGitMetadataMemberError`) attached as the
 *   opaque member error `source` on every `GitMetadataFailure` outcome so
 *   concrete Node/OS and `git` subprocess details remain recoverable by callers
 *   naming this adapter without leaking vendor, OS, or subprocess error types
 *   across the port boundary.
 * - Optional structural telemetry observer interface
 *   (`NodeGitMetadataTelemetryObserver`, structurally compatible with
 *   `AdapterTelemetryObserver` from `devDependencies`-only
 *   `@paynless/telemetry-capture`) defaulting to a production no-op observer;
 *   production code never imports `@paynless/telemetry-capture`, while
 *   `node --test` contract suites prove behavioral parity and adapter
 *   instrumentation via `runGitMetadataPortContractSuite` and
 *   `InMemoryTelemetryCapture`.
 *
 * Instrumentation:
 * - Every `GitMetadataPort` operation (`checkWorktreeCleanliness`,
 *   `getHeadCommitAndTags`, `listSpecTags`) executes inside a timestamped span
 *   carrying the operation identifier, port identifier
 *   (`NodeGitMetadataAdapterPort`), and admitted `targetRoot` identifier.
 * - Every outcome emits a timestamped structured event inside that span:
 *   success events carry the operation identifier and `ok` outcome; error
 *   events carry the typed `GitMetadataFailureDisposition` (`git-unavailable`,
 *   `not-a-git-repo`, `invalid-target-root`, `timeout`,
 *   `output-bound-exceeded`, `io-failure`) and refusal detail rendered as
 *   identifiers; reached subprocess bounds emit a structured event naming
 *   `timeoutMs` or `maxOutputBytes` as the governing setting.
 *
 * Requirements:
 * - `REQ-M3-NGA-01`
 * - `REQ-M3-NGA-02`
 * - `REQ-M3-NGA-03`
 * - `REQ-M3-NGA-04`
 * - `REQ-M3-NGA-05`
 *
 * Branches (`createNodeGitMetadataAdapter`):
 * - `BRANCH-ADAPTER-SETTINGS-REFUSED`: Condition: `rawSettings` fails pre-fold
 *   settings admission in `admitNodeGitSettings` (malformed document, invalid
 *   `targetRoot`, out-of-bounds `timeoutMs` or `maxOutputBytes`, or invalid
 *   `gitExecutable`). Decision: refuses adapter construction before touching
 *   any OS, filesystem, or subprocess primitive. Dependency:
 *   `nodeGitSettings.admitNodeGitSettings`. Outcome: returns
 *   `{ ok: false, error }` carrying `NodeGitSettingsConfigurationError`.
 * - `BRANCH-ADAPTER-CREATED`: Condition: `rawSettings` passes
 *   `admitNodeGitSettings` and optional telemetry observer is omitted or
 *   structurally valid. Decision: binds admitted `NodeGitSettings`, private
 *   `node:child_process.execFile` / `node:fs/promises` / `node:path`
 *   primitives, and the telemetry observer (no-op when omitted) into an
 *   immutable `NodeGitMetadataAdapterPort` implementing `GitMetadataPort`.
 *   Dependency: `nodeGitSettings.admitNodeGitSettings`. Outcome: returns
 *   `{ ok: true, value }` carrying `NodeGitMetadataAdapterPort`.
 *
 * Branches (`checkWorktreeCleanliness`):
 * - `BRANCH-CLEANLINESS-CONFINEMENT-REFUSED`: Condition: `confineGitTarget`
 *   rejects `targetRoot` as missing, non-directory, escaping, or lacking local
 *   Git repository metadata. Decision: maps `invalidTargetRoot` to
 *   `invalid-target-root` and `notAGitRepo` to `not-a-git-repo`, wrapping the
 *   cause in `NodeGitMetadataMemberError` and emitting the error outcome event
 *   in the operation span without invoking `git`. Dependency:
 *   `confineGitTarget.confineGitTarget`. Outcome: returns typed
 *   `GitMetadataFailure` with mapped disposition and opaque
 *   `NodeGitMetadataMemberError` source.
 * - `BRANCH-CLEANLINESS-GIT-UNAVAILABLE`: Condition: target confinement
 *   succeeds and shell-free `execFile` fails to spawn `gitExecutable` (`ENOENT`,
 *   `EACCES`, or `EPERM`). Decision: maps missing or unexecutable `git`
 *   fail-closed to `git-unavailable`, wraps the cause in
 *   `NodeGitMetadataMemberError`, and emits the error outcome event in the
 *   operation span. Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure` with
 *   `git-unavailable` disposition.
 * - `BRANCH-CLEANLINESS-BOUND-EXCEEDED`: Condition: target confinement
 *   succeeds and `execFile` terminates due to `timeoutMs` or exceeds
 *   `maxOutputBytes`. Decision: maps timeout to `timeout` (naming `timeoutMs`)
 *   and output overflow to `output-bound-exceeded` (naming `maxOutputBytes`),
 *   emitting both the bound-reached structured event naming the governing
 *   setting and the error outcome event in the operation span. Dependency:
 *   `confineGitTarget.confineGitTarget`, private `node:child_process.execFile`.
 *   Outcome: returns `GitMetadataFailure` with `timeout` or
 *   `output-bound-exceeded` disposition.
 * - `BRANCH-CLEANLINESS-SUBPROCESS-FAILURE`: Condition: `execFile` exits
 *   non-zero for a repository or I/O failure outside spawn/bound failures.
 *   Decision: maps Git non-repository diagnostics to `not-a-git-repo` and
 *   other non-zero exits to `io-failure`, wrapping the cause in
 *   `NodeGitMetadataMemberError` and emitting the error outcome event in the
 *   operation span. Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure` with
 *   `not-a-git-repo` or `io-failure` disposition.
 * - `BRANCH-CLEANLINESS-SUCCESS`: Condition: target confinement succeeds and
 *   shell-free `git status --porcelain=v1 -z` (with `-uall` or `-uno` per
 *   `includeUntracked`) exits `0` within `timeoutMs` and `maxOutputBytes`.
 *   Decision: parses NUL-delimited porcelain entries into deterministically
 *   sorted normalized dirty paths (`clean: dirtyPaths.length === 0`) and emits
 *   the `ok` outcome event in the operation span. Dependency:
 *   `confineGitTarget.confineGitTarget`, private `node:child_process.execFile`.
 *   Outcome: returns `{ ok: true, clean, dirtyPaths }`.
 *
 * Branches (`getHeadCommitAndTags`):
 * - `BRANCH-HEAD-CONFINEMENT-REFUSED`: Condition: `confineGitTarget` rejects
 *   `targetRoot` as invalid or not a Git repository. Decision: maps to
 *   `invalid-target-root` or `not-a-git-repo`, wraps in
 *   `NodeGitMetadataMemberError`, and emits the error outcome event in the
 *   operation span without invoking `git`. Dependency:
 *   `confineGitTarget.confineGitTarget`. Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-HEAD-GIT-UNAVAILABLE`: Condition: target confinement succeeds and
 *   `execFile` cannot spawn `gitExecutable`. Decision: maps fail-closed to
 *   `git-unavailable` and emits the error outcome event in the operation span.
 *   Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure` with
 *   `git-unavailable` disposition.
 * - `BRANCH-HEAD-BOUND-EXCEEDED`: Condition: `execFile` exceeds `timeoutMs` or
 *   `maxOutputBytes`. Decision: maps to `timeout` or `output-bound-exceeded`,
 *   emitting the bound-reached structured event naming `timeoutMs` or
 *   `maxOutputBytes` and the error outcome event in the operation span.
 *   Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-HEAD-SUBPROCESS-FAILURE`: Condition: `git rev-parse --verify HEAD`
 *   or `git tag --points-at HEAD` exits non-zero or produces a non-40-hex
 *   commit SHA. Decision: maps non-repo failures to `not-a-git-repo` and
 *   missing-HEAD / I/O failures to `io-failure`, emitting the error outcome
 *   event in the operation span. Dependency:
 *   `confineGitTarget.confineGitTarget`, private `node:child_process.execFile`.
 *   Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-HEAD-SUCCESS`: Condition: both read-only `git` queries exit `0`
 *   within bounds and return a valid 40-character lowercase commit SHA.
 *   Decision: filters exact tags by optional `tagPrefix`, sorts tags
 *   deterministically, and emits the `ok` outcome event in the operation span.
 *   Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns
 *   `{ ok: true, commitSha, exactTags }`.
 *
 * Branches (`listSpecTags`):
 * - `BRANCH-SPEC-TAGS-CONFINEMENT-REFUSED`: Condition: `confineGitTarget`
 *   rejects `targetRoot` as invalid or not a Git repository. Decision: maps to
 *   `invalid-target-root` or `not-a-git-repo`, wraps in
 *   `NodeGitMetadataMemberError`, and emits the error outcome event in the
 *   operation span without invoking `git`. Dependency:
 *   `confineGitTarget.confineGitTarget`. Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-SPEC-TAGS-GIT-UNAVAILABLE`: Condition: target confinement succeeds
 *   and `execFile` cannot spawn `gitExecutable`. Decision: maps fail-closed to
 *   `git-unavailable` and emits the error outcome event in the operation span.
 *   Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure` with
 *   `git-unavailable` disposition.
 * - `BRANCH-SPEC-TAGS-BOUND-EXCEEDED`: Condition: `execFile` exceeds
 *   `timeoutMs` or `maxOutputBytes`. Decision: maps to `timeout` or
 *   `output-bound-exceeded`, emitting the bound-reached structured event naming
 *   `timeoutMs` or `maxOutputBytes` and the error outcome event in the
 *   operation span. Dependency: `confineGitTarget.confineGitTarget`, private
 *   `node:child_process.execFile`. Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-SPEC-TAGS-SUBPROCESS-FAILURE`: Condition: read-only
 *   `git for-each-ref` query exits non-zero. Decision: maps non-repo failures
 *   to `not-a-git-repo` and other failures to `io-failure`, emitting the error
 *   outcome event in the operation span. Dependency:
 *   `confineGitTarget.confineGitTarget`, private `node:child_process.execFile`.
 *   Outcome: returns `GitMetadataFailure`.
 * - `BRANCH-SPEC-TAGS-SUCCESS`: Condition: read-only `git for-each-ref` query
 *   exits `0` within bounds. Decision: parses only strictly matching
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags (dereferencing annotated
 *   tags to their 40-character lowercase commit SHA), applies any optional
 *   `specId` filter, sorts deterministically by `(tagName, commitSha)`,
 *   and emits the `ok` outcome event in the operation span. Dependency:
 *   `confineGitTarget.confineGitTarget`, private `node:child_process.execFile`.
 *   Outcome: returns `{ ok: true, tags }`.
 */

export {
  NODE_GIT_GOVERNING_SETTINGS,
  NODE_GIT_TELEMETRY_LEVELS,
} from "./nodeGitMetadataAdapter.interface.ts";

export type {
  CreateNodeGitMetadataAdapterFailure,
  CreateNodeGitMetadataAdapterFn,
  CreateNodeGitMetadataAdapterOptions,
  CreateNodeGitMetadataAdapterResult,
  CreateNodeGitMetadataAdapterSuccess,
  NodeGitGoverningSetting,
  NodeGitMetadataAdapterPort,
  NodeGitMetadataMemberErrorParams,
  NodeGitMetadataTelemetryObserver,
  NodeGitTelemetryActiveSpanHandle,
  NodeGitTelemetryEndSpanFn,
  NodeGitTelemetryEventInput,
  NodeGitTelemetryFields,
  NodeGitTelemetryFieldValue,
  NodeGitTelemetryInertSpanHandle,
  NodeGitTelemetryLevel,
  NodeGitTelemetryRecordEventFn,
  NodeGitTelemetrySpanHandle,
  NodeGitTelemetrySpanStartInput,
  NodeGitTelemetryStartSpanFn,
} from "./nodeGitMetadataAdapter.interface.ts";

export {
  isCreateNodeGitMetadataAdapterFailure,
  isCreateNodeGitMetadataAdapterFn,
  isCreateNodeGitMetadataAdapterOptions,
  isCreateNodeGitMetadataAdapterResult,
  isCreateNodeGitMetadataAdapterSuccess,
  isNodeGitGoverningSetting,
  isNodeGitMetadataAdapterPort,
  isNodeGitMetadataMemberErrorParams,
  isNodeGitMetadataTelemetryObserver,
  isNodeGitTelemetryActiveSpanHandle,
  isNodeGitTelemetryEndSpanFn,
  isNodeGitTelemetryEventInput,
  isNodeGitTelemetryFields,
  isNodeGitTelemetryFieldValue,
  isNodeGitTelemetryInertSpanHandle,
  isNodeGitTelemetryLevel,
  isNodeGitTelemetryRecordEventFn,
  isNodeGitTelemetrySpanHandle,
  isNodeGitTelemetrySpanStartInput,
  isNodeGitTelemetryStartSpanFn,
} from "./nodeGitMetadataAdapter.guard.ts";

export {
  NODE_GIT_PORT_IDENTIFIER,
  NODE_GIT_TELEMETRY_TARGET,
  NOOP_GIT_TELEMETRY_OBSERVER,
  NodeGitMetadataMemberError,
} from "./nodeGitMetadataAdapterHelpers.ts";

import {
  isGitCheckWorktreeCleanlinessInput,
  isGitCommitSha,
  isGitGetHeadCommitAndTagsInput,
  isGitListSpecTagsInput,
} from "@paynless/git-metadata-boundary-port/git-metadata-types";
import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
} from "@paynless/git-metadata-boundary-port/git-metadata-types";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { confineGitTarget } from "../confineGitTarget/confineGitTarget.ts";
import { admitNodeGitSettings } from "../nodeGitSettings/nodeGitSettings.ts";
import type { NodeGitSettings } from "../nodeGitSettings/nodeGitSettings.interface.ts";
import { isCreateNodeGitMetadataAdapterOptions } from "./nodeGitMetadataAdapter.guard.ts";
import type {
  CreateNodeGitMetadataAdapterOptions,
  CreateNodeGitMetadataAdapterResult,
  NodeGitMetadataAdapterPort,
  NodeGitMetadataTelemetryObserver,
} from "./nodeGitMetadataAdapter.interface.ts";
import {
  compareCodeUnits,
  emitOkEvent,
  failOperation,
  mapConfineError,
  mapSubprocessError,
  NODE_CONFINE_GIT_TARGET_DEPS,
  NOOP_GIT_TELEMETRY_OBSERVER,
  parsePorcelainV1Z,
  parseSpecTags,
  runGitSubprocess,
  withOperationSpan,
} from "./nodeGitMetadataAdapterHelpers.ts";

function buildPortOperations(
  settings: NodeGitSettings,
  observer: NodeGitMetadataTelemetryObserver,
  evaluationContext?: PathEvaluationContext,
): Pick<
  NodeGitMetadataAdapterPort,
  "checkWorktreeCleanliness" | "getHeadCommitAndTags" | "listSpecTags"
> {
  const confineRequest = Object.freeze({
    settings,
    ...(evaluationContext !== undefined ? { evaluationContext } : {}),
  });

  return {
    checkWorktreeCleanliness: async (
      input: GitCheckWorktreeCleanlinessInput,
    ): Promise<GitCheckWorktreeCleanlinessOutcome> =>
      withOperationSpan(
        observer,
        settings,
        "checkWorktreeCleanliness",
        async (span) => {
          if (!isGitCheckWorktreeCleanlinessInput(input)) {
            return failOperation(
              observer,
              span,
              {
                operation: "checkWorktreeCleanliness",
                disposition: "invalid-target-root",
                message: "Invalid GitCheckWorktreeCleanlinessInput.",
              },
              "invalid-input",
            );
          }

          const confined = await confineGitTarget(
            NODE_CONFINE_GIT_TARGET_DEPS,
            confineRequest,
          );
          if (!confined.ok) {
            return mapConfineError(
              observer,
              span,
              "checkWorktreeCleanliness",
              confined.error,
            );
          }

          const includeUntracked = input.includeUntracked ?? true;
          const args = [
            "status",
            "--porcelain=v1",
            "-z",
            includeUntracked ? "-uall" : "-uno",
          ] as const;
          const run = await runGitSubprocess(settings, confined.value, args);
          if (!run.ok) {
            return mapSubprocessError(
              observer,
              span,
              settings,
              "checkWorktreeCleanliness",
              run.error,
              run.stderr,
            );
          }

          const dirtyPaths = parsePorcelainV1Z(run.stdout);
          emitOkEvent(observer, span, "checkWorktreeCleanliness");
          return Object.freeze({
            ok: true as const,
            clean: dirtyPaths.length === 0,
            dirtyPaths,
          });
        },
      ),

    getHeadCommitAndTags: async (
      input: GitGetHeadCommitAndTagsInput,
    ): Promise<GitGetHeadCommitAndTagsOutcome> =>
      withOperationSpan(
        observer,
        settings,
        "getHeadCommitAndTags",
        async (span) => {
          if (!isGitGetHeadCommitAndTagsInput(input)) {
            return failOperation(
              observer,
              span,
              {
                operation: "getHeadCommitAndTags",
                disposition: "invalid-target-root",
                message: "Invalid GitGetHeadCommitAndTagsInput.",
              },
              "invalid-input",
            );
          }

          const confined = await confineGitTarget(
            NODE_CONFINE_GIT_TARGET_DEPS,
            confineRequest,
          );
          if (!confined.ok) {
            return mapConfineError(
              observer,
              span,
              "getHeadCommitAndTags",
              confined.error,
            );
          }

          const revParse = await runGitSubprocess(settings, confined.value, [
            "rev-parse",
            "--verify",
            "HEAD",
          ]);
          if (!revParse.ok) {
            return mapSubprocessError(
              observer,
              span,
              settings,
              "getHeadCommitAndTags",
              revParse.error,
              revParse.stderr,
            );
          }

          const commitSha = revParse.stdout.trim();
          if (!isGitCommitSha(commitSha)) {
            return failOperation(
              observer,
              span,
              {
                operation: "getHeadCommitAndTags",
                disposition: "io-failure",
                message: `git rev-parse --verify HEAD returned invalid commit SHA '${commitSha}'.`,
              },
              "invalid-commit-sha",
            );
          }

          const tagQuery = await runGitSubprocess(settings, confined.value, [
            "tag",
            "--points-at",
            "HEAD",
          ]);
          if (!tagQuery.ok) {
            return mapSubprocessError(
              observer,
              span,
              settings,
              "getHeadCommitAndTags",
              tagQuery.error,
              tagQuery.stderr,
            );
          }

          const prefix = input.tagPrefix;
          const exactTags = Object.freeze(
            tagQuery.stdout
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(
                (tag) =>
                  tag.length > 0 &&
                  (prefix === undefined || tag.startsWith(prefix)),
              )
              .sort(compareCodeUnits),
          );

          emitOkEvent(observer, span, "getHeadCommitAndTags");
          return Object.freeze({
            ok: true as const,
            commitSha,
            exactTags,
          });
        },
      ),

    listSpecTags: async (
      input: GitListSpecTagsInput,
    ): Promise<GitListSpecTagsOutcome> =>
      withOperationSpan(observer, settings, "listSpecTags", async (span) => {
        if (!isGitListSpecTagsInput(input)) {
          return failOperation(
            observer,
            span,
            {
              operation: "listSpecTags",
              disposition: "invalid-target-root",
              message: "Invalid GitListSpecTagsInput.",
            },
            "invalid-input",
          );
        }

        const confined = await confineGitTarget(
          NODE_CONFINE_GIT_TARGET_DEPS,
          confineRequest,
        );
        if (!confined.ok) {
          return mapConfineError(
            observer,
            span,
            "listSpecTags",
            confined.error,
          );
        }

        const refQuery = await runGitSubprocess(settings, confined.value, [
          "for-each-ref",
          "--format=%(refname:short)%09%(*objectname)%09%(objectname)",
          "refs/tags/spec/",
        ]);
        if (!refQuery.ok) {
          return mapSubprocessError(
            observer,
            span,
            settings,
            "listSpecTags",
            refQuery.error,
            refQuery.stderr,
          );
        }

        const tags = parseSpecTags(refQuery.stdout, input.specId);
        emitOkEvent(observer, span, "listSpecTags");
        return Object.freeze({
          ok: true as const,
          tags,
        });
      }),
  };
}

/**
 * Admits raw settings via `admitNodeGitSettings` and constructs an immutable
 * {@link NodeGitMetadataAdapterPort} implementing `GitMetadataPort` over
 * shell-free `node:child_process.execFile` and `node:fs/promises` primitives
 * with optional structural telemetry observation (defaulting to a no-op
 * observer).
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-NGA-01, REQ-M3-NGA-02, REQ-M3-NGA-03, REQ-M3-NGA-04, REQ-M3-NGA-05, BRANCH-ADAPTER-CREATED
 * import { createNodeGitMetadataAdapter } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter";
 *
 * const created = createNodeGitMetadataAdapter({
 *   targetRoot: "/workspace/target-repo",
 * });
 * if (created.ok) {
 *   // created.value.timeoutMs === 5_000
 *   // created.value.maxOutputBytes === 1_048_576
 * }
 * ```
 */
export function createNodeGitMetadataAdapter(
  rawSettings: unknown,
  options?: CreateNodeGitMetadataAdapterOptions,
): CreateNodeGitMetadataAdapterResult {
  const admitted = admitNodeGitSettings(rawSettings);
  if (!admitted.ok) {
    return {
      ok: false,
      error: admitted.error,
    };
  }

  if (
    options !== undefined &&
    !isCreateNodeGitMetadataAdapterOptions(options)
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
  const observer = options?.telemetryObserver ?? NOOP_GIT_TELEMETRY_OBSERVER;
  const operations = buildPortOperations(
    settings,
    observer,
    options?.evaluationContext,
  );

  const port: NodeGitMetadataAdapterPort = Object.freeze({
    settings,
    targetRoot: settings.targetRoot,
    timeoutMs: settings.timeoutMs,
    maxOutputBytes: settings.maxOutputBytes,
    ...(options?.evaluationContext !== undefined
      ? { evaluationContext: options.evaluationContext }
      : {}),
    ...operations,
  });

  return {
    ok: true,
    value: port,
  };
}
