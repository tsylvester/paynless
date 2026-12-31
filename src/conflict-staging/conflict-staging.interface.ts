export interface StageConflictDeps {
  readonly mkdir: (dirPath: string) => Promise<void>;
  readonly writeFile: (filePath: string, data: Buffer) => Promise<void>;
}

export interface StageConflictParams {
  readonly repoRoot: string;
}

export interface StageConflictPayload {
  readonly relativePath: string;
  readonly incomingBytes: Buffer;
  readonly sourceCommand: string;
  readonly packageVersion: string;
}

export type StageConflictErrorCode =
  | "invalidInput"
  | "pathEscape"
  | "stageWriteFailed"
  | "ledgerWriteFailed";

export interface StageConflictSuccess {
  readonly ok: true;
  readonly targetPath: string;
  readonly incomingPath: string;
  readonly conflictItemPath: string;
  readonly conflictItemSha256: string;
}

export interface StageConflictError {
  readonly ok: false;
  readonly code: StageConflictErrorCode;
  readonly message: string;
  readonly cause?: Error;
}

export type StageConflictReturn = StageConflictSuccess | StageConflictError;

export type StageConflictFn = (
  deps: StageConflictDeps,
  params: StageConflictParams,
  payload: unknown,
) => Promise<StageConflictReturn>;

export interface RecordedConflictItem {
  readonly path: string;
  readonly sha256: string;
}

export interface CleanupConflictsDeps {
  readonly removeDir: (dirPath: string) => Promise<void>;
  readonly readFile: (filePath: string) => Promise<Buffer>;
  readonly removeFile: (filePath: string) => Promise<void>;
}

export interface CleanupConflictsParams {
  readonly repoRoot: string;
}

export interface CleanupConflictsPayload {
  readonly conflictItems: readonly RecordedConflictItem[];
}

export type CleanupConflictsErrorCode =
  | "invalidInput"
  | "pathEscape"
  | "incomingRemoveFailed"
  | "conflictItemIoFailed";

export interface CleanupConflictsSuccess {
  readonly ok: true;
  readonly incomingRemoved: boolean;
  readonly removedConflictItems: readonly string[];
  readonly preservedConflictItems: readonly string[];
  readonly missingConflictItems: readonly string[];
}

export interface CleanupConflictsError {
  readonly ok: false;
  readonly code: CleanupConflictsErrorCode;
  readonly message: string;
  readonly cause?: Error;
}

export type CleanupConflictsReturn =
  | CleanupConflictsSuccess
  | CleanupConflictsError;

export type CleanupConflictsFn = (
  deps: CleanupConflictsDeps,
  params: CleanupConflictsParams,
  payload: unknown,
) => Promise<CleanupConflictsReturn>;
