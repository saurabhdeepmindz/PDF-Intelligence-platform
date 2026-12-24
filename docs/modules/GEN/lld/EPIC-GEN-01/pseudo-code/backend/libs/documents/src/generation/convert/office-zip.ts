/**
 * @file    office-zip.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Reads named parts out of an Office file. In plain words: DOCX, XLSX and PPTX files are ZIP containers; this takes out only the parts asked for, with limits on count and size so a crafted file cannot swamp the server.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/office-zip.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import { inflateRawSync } from 'node:zlib';

export interface OfficeLimits { maxEntries: number; maxBytes: number }
export const OFFICE_LIMITS: OfficeLimits = { maxEntries: 5000, maxBytes: 40 * 1024 * 1024 };
const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const END = 0x06054b50;

interface Entry { name: string; flags: number; method: number; csize: number; usize: number; offset: number }

/** The entries of the central directory, or an Error('ZIP_INVALID'). */
export function zipEntries(zip: Buffer, limits: OfficeLimits = OFFICE_LIMITS): Entry[] {
  const endAt = zip.length < 22 ? -1 : zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]), zip.length - 22);
  if (endAt < 0 || zip.readUInt32LE(endAt) !== END) throw new Error('ZIP_INVALID');
  const count = zip.readUInt16LE(endAt + 10);
  let at = zip.readUInt32LE(endAt + 16);
  if (count > limits.maxEntries) throw new Error('ZIP_TOO_MANY');
  const out: Entry[] = [];
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > zip.length || zip.readUInt32LE(at) !== CENTRAL) throw new Error('ZIP_INVALID');
    const nameLen = zip.readUInt16LE(at + 28);
    if (at + 46 + nameLen > zip.length) throw new Error('ZIP_INVALID');
    out.push({ flags: zip.readUInt16LE(at + 8), method: zip.readUInt16LE(at + 10), csize: zip.readUInt32LE(at + 20), usize: zip.readUInt32LE(at + 24), offset: zip.readUInt32LE(at + 42), name: zip.subarray(at + 46, at + 46 + nameLen).toString('utf8') });
    at += 46 + nameLen + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return out;
}

/** The parts whose name `want` accepts, by full name; the sum of their sizes may not pass the limit. */
export function readParts(zip: Buffer, want: (name: string) => boolean, limits: OfficeLimits = OFFICE_LIMITS): Map<string, Buffer> {
  const parts = new Map<string, Buffer>();
  let total = 0;
  for (const e of zipEntries(zip, limits)) {
    if (!want(e.name) || e.name.endsWith('/')) continue;
    if (e.flags & 1 || (e.method !== 0 && e.method !== 8)) throw new Error('ZIP_INVALID');
    total += e.usize;
    if (total > limits.maxBytes) throw new Error('ZIP_TOO_LARGE');
    if (e.offset + 30 > zip.length || zip.readUInt32LE(e.offset) !== LOCAL) throw new Error('ZIP_INVALID');
    const start = e.offset + 30 + zip.readUInt16LE(e.offset + 26) + zip.readUInt16LE(e.offset + 28);
    if (start + e.csize > zip.length) throw new Error('ZIP_INVALID');
    const raw = zip.subarray(start, start + e.csize);
    let bytes: Buffer;
    try { bytes = e.method === 0 ? raw : inflateRawSync(raw, { maxOutputLength: Math.max(e.usize, 1) }); } catch { throw new Error('ZIP_INVALID'); }
    if (bytes.length !== e.usize) throw new Error('ZIP_INVALID');
    parts.set(e.name, bytes);
  }
  return parts;
}

/** True when the file has the part (used to tell a DOCX from an XLSX from a PPTX without trusting the name). */
export function hasPart(zip: Buffer, name: string): boolean {
  try { return zipEntries(zip).some((e) => e.name === name); } catch { return false; }
}
