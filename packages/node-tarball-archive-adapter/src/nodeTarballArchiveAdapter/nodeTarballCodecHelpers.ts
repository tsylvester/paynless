import { gunzipSync, gzipSync } from "node:zlib";
import type {
  TarballArchiveBounds,
  TarballArchiveFailureDisposition,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import { validateTarballEntryPath } from "../confineTarballTarget/confineTarballTarget.ts";
import type { NodeTarballGoverningSetting } from "./nodeTarballArchiveAdapter.interface.ts";

const TAR_BLOCK_SIZE = 512;
const MAX_USTAR_NAME_BYTES = 100;
const MAX_USTAR_PREFIX_BYTES = 155;
const MAX_USTAR_OCTAL_SIZE = 0o77777777777;
const MAX_PAX_HEADER_BYTES = 65_536;
const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: false });

export interface TarballRegularFileEntry {
  readonly relativePath: string;
  readonly content: Uint8Array;
}

export interface DecodedTarballEntry {
  readonly relativePath: string;
  readonly byteLength: number;
  readonly content?: Uint8Array;
}

export interface CodecFailure {
  readonly ok: false;
  readonly disposition: TarballArchiveFailureDisposition;
  readonly message: string;
  readonly governingSetting?: NodeTarballGoverningSetting;
  readonly cause?: unknown;
}

export interface EncodeTgzSuccess {
  readonly ok: true;
  readonly compressedBytes: Uint8Array;
}

export type EncodeTgzResult = EncodeTgzSuccess | CodecFailure;

export interface DecodeTgzSuccess {
  readonly ok: true;
  readonly entries: readonly DecodedTarballEntry[];
  readonly totalUncompressedBytes: number;
}

export type DecodeTgzResult = DecodeTgzSuccess | CodecFailure;

function failCodec(
  disposition: TarballArchiveFailureDisposition,
  message: string,
  governingSetting?: NodeTarballGoverningSetting,
  cause?: unknown,
): CodecFailure {
  return {
    ok: false,
    disposition,
    message,
    ...(governingSetting !== undefined ? { governingSetting } : {}),
    ...(cause !== undefined ? { cause } : {}),
  };
}

export function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function writeAsciiString(
  block: Uint8Array,
  offset: number,
  maxLength: number,
  value: string,
): void {
  const bytes = TEXT_ENCODER.encode(value);
  block.set(bytes.subarray(0, Math.min(bytes.byteLength, maxLength)), offset);
}

function writeOctalField(
  block: Uint8Array,
  offset: number,
  length: number,
  value: number,
): void {
  const digits = Math.max(0, Math.trunc(value))
    .toString(8)
    .padStart(length - 1, "0");
  writeAsciiString(block, offset, length - 1, digits.slice(-(length - 1)));
  block[offset + length - 1] = 0;
}

function computeHeaderChecksum(block: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < TAR_BLOCK_SIZE; i += 1) {
    sum += i >= 148 && i < 156 ? 0x20 : (block[i] ?? 0);
  }
  return sum;
}

function readNulTerminatedUtf8(
  block: Uint8Array,
  offset: number,
  length: number,
): string {
  let end = offset;
  const limit = offset + length;
  while (end < limit && block[end] !== 0) end += 1;
  return TEXT_DECODER.decode(block.subarray(offset, end));
}

function parseOctalField(
  block: Uint8Array,
  offset: number,
  length: number,
): number | null {
  const firstByte = block[offset];
  if (firstByte !== undefined && (firstByte & 0x80) !== 0) {
    let value = firstByte & 0x7f;
    for (let i = 1; i < length; i += 1) {
      value = value * 256 + (block[offset + i] ?? 0);
      if (!Number.isSafeInteger(value)) return null;
    }
    return value;
  }
  const raw = readNulTerminatedUtf8(block, offset, length).trim();
  if (raw.length === 0) return 0;
  if (!/^[0-7]+$/.test(raw)) return null;
  const parsed = Number.parseInt(raw, 8);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function isZeroBlock(block: Uint8Array): boolean {
  for (let i = 0; i < TAR_BLOCK_SIZE; i += 1) {
    if (block[i] !== 0) return false;
  }
  return true;
}

function splitUstarPath(
  relativePath: string,
): { readonly prefix: string; readonly name: string } | null {
  if (TEXT_ENCODER.encode(relativePath).byteLength <= MAX_USTAR_NAME_BYTES) {
    return { prefix: "", name: relativePath };
  }
  let splitIndex = relativePath.indexOf("/");
  while (splitIndex !== -1) {
    const prefix = relativePath.slice(0, splitIndex);
    const name = relativePath.slice(splitIndex + 1);
    if (
      TEXT_ENCODER.encode(prefix).byteLength <= MAX_USTAR_PREFIX_BYTES &&
      TEXT_ENCODER.encode(name).byteLength <= MAX_USTAR_NAME_BYTES &&
      name.length > 0
    ) {
      return { prefix, name };
    }
    splitIndex = relativePath.indexOf("/", splitIndex + 1);
  }
  return null;
}

function formatPaxRecord(key: string, value: string): Uint8Array {
  const body = ` ${key}=${value}\n`;
  const bodyBytes = TEXT_ENCODER.encode(body).byteLength;
  let totalLen = bodyBytes + String(bodyBytes).length;
  while (String(totalLen).length + bodyBytes !== totalLen) {
    totalLen = String(totalLen).length + bodyBytes;
  }
  return TEXT_ENCODER.encode(`${totalLen}${body}`);
}

/**
 * Builds a single 512-byte ustar header block (exported for package-internal
 * test fixture construction).
 */
export function buildUstarHeaderBlock(params: {
  readonly name: string;
  readonly prefix?: string;
  readonly size: number;
  readonly typeflag: string;
  readonly linkname?: string;
  readonly mode?: number;
}): Uint8Array {
  const header = new Uint8Array(TAR_BLOCK_SIZE);
  writeAsciiString(header, 0, MAX_USTAR_NAME_BYTES, params.name);
  writeOctalField(header, 100, 8, params.mode ?? 0o644);
  writeOctalField(header, 108, 8, 0);
  writeOctalField(header, 116, 8, 0);
  writeOctalField(header, 124, 12, Math.min(params.size, MAX_USTAR_OCTAL_SIZE));
  writeOctalField(header, 136, 12, 0);
  header[156] = params.typeflag.charCodeAt(0);
  if (params.linkname !== undefined) {
    writeAsciiString(header, 157, 100, params.linkname);
  }
  writeAsciiString(header, 257, 6, "ustar\0");
  writeAsciiString(header, 263, 2, "00");
  if (params.prefix !== undefined && params.prefix.length > 0) {
    writeAsciiString(header, 345, MAX_USTAR_PREFIX_BYTES, params.prefix);
  }
  const octal = computeHeaderChecksum(header)
    .toString(8)
    .padStart(6, "0")
    .slice(-6);
  writeAsciiString(header, 148, 6, octal);
  header[154] = 0;
  header[155] = 0x20;
  return header;
}

function padBlockPayload(payload: Uint8Array): Uint8Array {
  const remainder = payload.byteLength % TAR_BLOCK_SIZE;
  if (remainder === 0) return payload;
  const padded = new Uint8Array(
    payload.byteLength + (TAR_BLOCK_SIZE - remainder),
  );
  padded.set(payload, 0);
  return padded;
}

function concatChunks(chunks: readonly Uint8Array[]): Uint8Array {
  let total = 0;
  for (const chunk of chunks) total += chunk.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

function parsePaxRecords(
  paxBytes: Uint8Array,
): { readonly path?: string; readonly size?: number } | null {
  let offset = 0;
  let pathValue: string | undefined;
  let sizeValue: number | undefined;

  while (offset < paxBytes.byteLength) {
    let spaceIdx = offset;
    while (spaceIdx < paxBytes.byteLength && paxBytes[spaceIdx] !== 0x20) {
      spaceIdx += 1;
    }
    if (spaceIdx === offset || spaceIdx >= paxBytes.byteLength) return null;
    const lenText = TEXT_DECODER.decode(paxBytes.subarray(offset, spaceIdx));
    if (!/^\d+$/.test(lenText)) return null;
    const recordLen = Number.parseInt(lenText, 10);
    if (
      !Number.isSafeInteger(recordLen) ||
      recordLen <= spaceIdx - offset + 1 ||
      offset + recordLen > paxBytes.byteLength
    ) {
      return null;
    }
    const recordEnd = offset + recordLen;
    if (paxBytes[recordEnd - 1] !== 0x0a) return null;
    const kv = TEXT_DECODER.decode(
      paxBytes.subarray(spaceIdx + 1, recordEnd - 1),
    );
    const eqIdx = kv.indexOf("=");
    if (eqIdx <= 0) return null;
    const key = kv.slice(0, eqIdx);
    const value = kv.slice(eqIdx + 1);
    if (key === "path") {
      pathValue = value;
    } else if (key === "size") {
      if (!/^\d+$/.test(value)) return null;
      const parsedSize = Number.parseInt(value, 10);
      if (!Number.isSafeInteger(parsedSize) || parsedSize < 0) return null;
      sizeValue = parsedSize;
    }
    offset = recordEnd;
  }

  return {
    ...(pathValue !== undefined ? { path: pathValue } : {}),
    ...(sizeValue !== undefined ? { size: sizeValue } : {}),
  };
}

/**
 * Encodes deterministically sorted regular-file entries into a POSIX ustar/PAX
 * `.tgz` buffer using `node:zlib.gzipSync`, enforcing `maxArchiveBytes`.
 */
export function encodeTgzArchive(
  entries: readonly TarballRegularFileEntry[],
  bounds: TarballArchiveBounds,
): EncodeTgzResult {
  const sorted = [...entries].sort((a, b) =>
    compareCodeUnits(a.relativePath, b.relativePath),
  );
  const chunks: Uint8Array[] = [];

  for (const entry of sorted) {
    const split = splitUstarPath(entry.relativePath);
    if (split === null || entry.content.byteLength > MAX_USTAR_OCTAL_SIZE) {
      const paxParts: Uint8Array[] = [
        formatPaxRecord("path", entry.relativePath),
      ];
      if (entry.content.byteLength > MAX_USTAR_OCTAL_SIZE) {
        paxParts.push(
          formatPaxRecord("size", String(entry.content.byteLength)),
        );
      }
      const paxPayload = concatChunks(paxParts);
      chunks.push(
        buildUstarHeaderBlock({
          name: "PaxHeader",
          size: paxPayload.byteLength,
          typeflag: "x",
        }),
        padBlockPayload(paxPayload),
      );
    }

    chunks.push(
      buildUstarHeaderBlock({
        name: split !== null ? split.name : entry.relativePath.slice(0, 100),
        prefix: split !== null ? split.prefix : "",
        size: entry.content.byteLength,
        typeflag: "0",
      }),
    );
    if (entry.content.byteLength > 0) {
      chunks.push(padBlockPayload(entry.content));
    }
  }

  chunks.push(new Uint8Array(TAR_BLOCK_SIZE * 2));
  const tarBytes = concatChunks(chunks);

  let compressedBytes: Uint8Array;
  try {
    compressedBytes = gzipSync(tarBytes, { level: 6 });
  } catch (err: unknown) {
    return failCodec(
      "io-failure",
      "Failed to gzip tar archive stream.",
      undefined,
      err,
    );
  }

  if (compressedBytes.byteLength > bounds.maxArchiveBytes) {
    return failCodec(
      "archive-size-exceeded",
      `Compressed archive byte length (${compressedBytes.byteLength}) exceeds maxArchiveBytes (${bounds.maxArchiveBytes}).`,
      "maxArchiveBytes",
    );
  }
  return { ok: true, compressedBytes };
}

/**
 * Decodes a `.tgz` buffer using bounded `node:zlib.gunzipSync`
 * (`maxOutputLength`) and pure TypeScript ustar/PAX tar parsing, enforcing
 * path traversal, symlink/hardlink/special-entry rejection, and archive/entry
 * bounds fail-closed before buffering entry payloads.
 */
export function decodeTgzArchive(
  compressedBytes: Uint8Array,
  bounds: TarballArchiveBounds,
  includeContent: boolean,
): DecodeTgzResult {
  if (compressedBytes.byteLength === 0) {
    return failCodec("invalid-archive", "Archive payload is empty.");
  }
  if (compressedBytes.byteLength > bounds.maxArchiveBytes) {
    return failCodec(
      "archive-size-exceeded",
      `Archive byte length (${compressedBytes.byteLength}) exceeds maxArchiveBytes (${bounds.maxArchiveBytes}).`,
      "maxArchiveBytes",
    );
  }

  const maxOutputLength = Math.min(
    Number.MAX_SAFE_INTEGER,
    bounds.maxTotalUncompressedBytes +
      (bounds.maxEntryCount + 16) * 4096 +
      8192,
  );

  let tarBytes: Uint8Array;
  try {
    tarBytes = gunzipSync(compressedBytes, { maxOutputLength });
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null
        ? Reflect.get(err, "code")
        : undefined;
    if (code === "ERR_BUFFER_TOO_LARGE" || err instanceof RangeError) {
      return failCodec(
        "archive-size-exceeded",
        `Decompressed archive exceeds maxTotalUncompressedBytes (${bounds.maxTotalUncompressedBytes}) safety bound.`,
        "maxTotalUncompressedBytes",
        err,
      );
    }
    return failCodec(
      "invalid-archive",
      "Archive payload is not a valid gzip stream.",
      undefined,
      err,
    );
  }

  if (
    tarBytes.byteLength < TAR_BLOCK_SIZE ||
    tarBytes.byteLength % TAR_BLOCK_SIZE !== 0
  ) {
    return failCodec(
      "invalid-archive",
      "Decompressed tar stream is not a valid 512-byte block sequence.",
    );
  }

  const entries: DecodedTarballEntry[] = [];
  const seenPaths = new Set<string>();
  let totalUncompressedBytes = 0;
  let offset = 0;
  let pendingPax: { readonly path?: string; readonly size?: number } | null =
    null;

  while (offset + TAR_BLOCK_SIZE <= tarBytes.byteLength) {
    const header = tarBytes.subarray(offset, offset + TAR_BLOCK_SIZE);
    if (isZeroBlock(header)) break;

    const storedChecksum = parseOctalField(header, 148, 8);
    if (
      storedChecksum === null ||
      storedChecksum !== computeHeaderChecksum(header)
    ) {
      return failCodec(
        "invalid-archive",
        "Tar header checksum verification failed.",
      );
    }

    const headerSize = parseOctalField(header, 124, 12);
    if (headerSize === null) {
      return failCodec(
        "invalid-archive",
        "Tar header contains an invalid octal size field.",
      );
    }

    const typeByte = header[156] ?? 0;
    const typeflag = typeByte === 0 ? "0" : String.fromCharCode(typeByte);
    const effectiveSize =
      typeflag === "0" && pendingPax?.size !== undefined
        ? pendingPax.size
        : headerSize;
    const dataStart = offset + TAR_BLOCK_SIZE;
    const nextOffset =
      dataStart + Math.ceil(effectiveSize / TAR_BLOCK_SIZE) * TAR_BLOCK_SIZE;
    if (nextOffset > tarBytes.byteLength) {
      return failCodec("invalid-archive", "Tar entry payload is truncated.");
    }

    if (typeflag === "x") {
      if (headerSize > MAX_PAX_HEADER_BYTES) {
        return failCodec(
          "archive-size-exceeded",
          "PAX extended header exceeds safety limit.",
          "maxArchiveBytes",
        );
      }
      const parsedPax = parsePaxRecords(
        tarBytes.subarray(dataStart, dataStart + headerSize),
      );
      if (parsedPax === null) {
        return failCodec(
          "invalid-archive",
          "Malformed PAX extended header record.",
        );
      }
      pendingPax = parsedPax;
      offset = nextOffset;
      continue;
    }

    if (typeflag === "g") {
      offset = nextOffset;
      continue;
    }

    const rawName = readNulTerminatedUtf8(header, 0, MAX_USTAR_NAME_BYTES);
    const rawPrefix = readNulTerminatedUtf8(
      header,
      345,
      MAX_USTAR_PREFIX_BYTES,
    );
    const fullPath =
      pendingPax?.path ??
      (rawPrefix.length > 0 ? `${rawPrefix}/${rawName}` : rawName);
    pendingPax = null;

    if (typeflag === "5") {
      if (fullPath !== "." && fullPath !== "./") {
        const dirValidation = validateTarballEntryPath(fullPath);
        if (!dirValidation.ok) {
          return failCodec("path-traversal", dirValidation.error.message);
        }
      }
      offset = nextOffset;
      continue;
    }

    if (typeflag !== "0") {
      return failCodec(
        "symlink-rejected",
        `Non-regular tar entry type '${typeflag}' rejected for '${fullPath}'.`,
      );
    }

    const pathValidation = validateTarballEntryPath(fullPath);
    if (!pathValidation.ok) {
      return failCodec("path-traversal", pathValidation.error.message);
    }

    if (entries.length + 1 > bounds.maxEntryCount) {
      return failCodec(
        "entry-count-exceeded",
        `Archive entry count exceeds maxEntryCount (${bounds.maxEntryCount}).`,
        "maxEntryCount",
      );
    }
    if (effectiveSize > bounds.maxEntryBytes) {
      return failCodec(
        "archive-size-exceeded",
        `Archive entry '${pathValidation.value}' size (${effectiveSize}) exceeds maxEntryBytes (${bounds.maxEntryBytes}).`,
        "maxEntryBytes",
      );
    }
    if (
      totalUncompressedBytes + effectiveSize >
      bounds.maxTotalUncompressedBytes
    ) {
      return failCodec(
        "archive-size-exceeded",
        `Archive total uncompressed bytes exceed maxTotalUncompressedBytes (${bounds.maxTotalUncompressedBytes}).`,
        "maxTotalUncompressedBytes",
      );
    }
    if (seenPaths.has(pathValidation.value)) {
      return failCodec(
        "invalid-archive",
        `Duplicate archive entry path '${pathValidation.value}'.`,
      );
    }

    seenPaths.add(pathValidation.value);
    totalUncompressedBytes += effectiveSize;
    entries.push(
      Object.freeze({
        relativePath: pathValidation.value,
        byteLength: effectiveSize,
        ...(includeContent
          ? {
              content: new Uint8Array(
                tarBytes.subarray(dataStart, dataStart + effectiveSize),
              ),
            }
          : {}),
      }),
    );
    offset = nextOffset;
  }

  entries.sort((a, b) => compareCodeUnits(a.relativePath, b.relativePath));
  return {
    ok: true,
    entries: Object.freeze(entries),
    totalUncompressedBytes,
  };
}
