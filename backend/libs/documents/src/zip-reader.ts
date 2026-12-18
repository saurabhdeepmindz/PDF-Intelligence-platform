/**
 * @file    zip-reader.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * A small, strict ZIP reader. In plain words: opens a ZIP file sent as a batch and returns the PDF files in it; it refuses a ZIP that holds too many files or would unpack to more than the batch limit, so a small file cannot grow into a huge one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-01
 */


import { inflateRawSync } from 'node:zlib';

export interface ZipFile { name: string; bytes: Buffer }
export interface ZipSkipped { name: string; reason: string }
export interface ZipContent { files: ZipFile[]; skipped: ZipSkipped[] }
export interface ZipLimits { maxEntries: number; maxTotalBytes: number }

const fail = (code: 'ZIP_INVALID' | 'ZIP_TOO_MANY' | 'ZIP_TOO_LARGE'): never => { throw new Error(code); };
const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const END = 0x06054b50;

/** Only the file name at the end of the path is kept: a name from a ZIP is never used as a path. */
const baseName = (n: string): string => n.split(/[\\/]/).filter(Boolean).pop() ?? '';

/**
 * Reads the PDF files of a ZIP. Stored and deflated entries only; encrypted entries, ZIP64 and other methods are skipped or refused.
 * The declared sizes are checked before anything is unpacked and the unpacking itself is capped, so the sizes cannot be understated.
 */
export function readZip(zip: Buffer, limits: ZipLimits): ZipContent {
  const endAt = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]), zip.length - 22);
  if (zip.length < 22 || endAt < 0 || zip.readUInt32LE(endAt) !== END) return fail('ZIP_INVALID');
  const count = zip.readUInt16LE(endAt + 10);
  const centralAt = zip.readUInt32LE(endAt + 16);
  if (count === 0xffff || centralAt === 0xffffffff) return fail('ZIP_INVALID');
  if (count > limits.maxEntries) return fail('ZIP_TOO_MANY');
  const entries: { name: string; flags: number; method: number; csize: number; usize: number; offset: number }[] = [];
  let at = centralAt;
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > zip.length || zip.readUInt32LE(at) !== CENTRAL) return fail('ZIP_INVALID');
    const nameLen = zip.readUInt16LE(at + 28);
    const extraLen = zip.readUInt16LE(at + 30);
    const commentLen = zip.readUInt16LE(at + 32);
    if (at + 46 + nameLen > zip.length) return fail('ZIP_INVALID');
    entries.push({ flags: zip.readUInt16LE(at + 8), method: zip.readUInt16LE(at + 10), csize: zip.readUInt32LE(at + 20), usize: zip.readUInt32LE(at + 24), offset: zip.readUInt32LE(at + 42), name: zip.subarray(at + 46, at + 46 + nameLen).toString('utf8') });
    at += 46 + nameLen + extraLen + commentLen;
  }
  const files: ZipFile[] = [];
  const skipped: ZipSkipped[] = [];
  let total = 0;
  for (const e of entries) {
    const name = baseName(e.name);
    if (e.name.endsWith('/') || e.name.startsWith('__MACOSX/') || name.startsWith('.')) continue;
    if (!/\.pdf$/i.test(name)) { skipped.push({ name, reason: 'is not a PDF file' }); continue; }
    if (e.flags & 1) { skipped.push({ name, reason: 'is encrypted' }); continue; }
    if (e.method !== 0 && e.method !== 8) { skipped.push({ name, reason: 'uses a ZIP method that is not supported' }); continue; }
    if (e.csize === 0xffffffff || e.usize === 0xffffffff || e.offset === 0xffffffff) return fail('ZIP_INVALID');
    total += e.usize;
    if (total > limits.maxTotalBytes) return fail('ZIP_TOO_LARGE');
    if (e.offset + 30 > zip.length || zip.readUInt32LE(e.offset) !== LOCAL) return fail('ZIP_INVALID');
    const start = e.offset + 30 + zip.readUInt16LE(e.offset + 26) + zip.readUInt16LE(e.offset + 28);
    if (start + e.csize > zip.length) return fail('ZIP_INVALID');
    const raw = zip.subarray(start, start + e.csize);
    let bytes: Buffer;
    try { bytes = e.method === 0 ? raw : inflateRawSync(raw, { maxOutputLength: Math.max(e.usize, 1) }); } catch { return fail('ZIP_INVALID'); }
    if (bytes.length !== e.usize) return fail('ZIP_INVALID');
    files.push({ name, bytes });
  }
  return { files, skipped };
}
