/**
 * @file    barcode-finder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Code finder. In plain words: looks at every picture and every drawn group of rectangles, reads the QR code or the bar code in it, and lists each code with its type, its text, its page and place; a code that is found but cannot be read is listed with the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/barcode-finder.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-03
 */


import type { BoundingBox } from '../extraction/content-model';
import type { Raw } from '../images/png';
import { binarize, MAX_SIDE } from './binarize';
import { readBars } from './linear-decoder';
import type { LinearType } from './linear-decoder';
import { decodeQr } from './qr-decoder';

export type CodeType = 'qr' | LinearType | 'linear';
export interface Source { page: number; bbox: BoundingBox | null; raw: Raw; source: 'image' | 'vector'; imageId: string | null }
export interface CodeItem {
  id: string; type: CodeType; text: string | null; decoded: boolean; page: number; bbox: BoundingBox | null; source: 'image' | 'vector'; imageId: string | null;
  reason: string | null; version: number | null; repaired: number;
}
export const MAX_CODES = 200;
const NOT_READ = 'bars were seen but could not be read (too small, damaged, or a kind that is not read: Code 128 and EAN-13 are read)';

/** The codes of one picture: a QR code first; when there is none, the bar codes. */
export function codesOf(s: Source): Array<Omit<CodeItem, 'id'>> {
  const base = { page: s.page, bbox: s.bbox, source: s.source, imageId: s.imageId };
  const step = Math.max(1, Math.ceil(Math.max(s.raw.width, s.raw.height) / MAX_SIDE));
  const bits = binarize(s.raw, step);
  const qr = decodeQr(bits);
  if (qr.ok) return [{ ...base, type: 'qr', text: qr.text, decoded: true, reason: null, version: qr.version, repaired: qr.fixed }];
  if (qr.finders >= 3) return [{ ...base, type: 'qr', text: null, decoded: false, reason: qr.reason, version: null, repaired: 0 }];
  const bars = readBars(bits);
  if (bars.found.length) return bars.found.map((b) => ({ ...base, type: b.type, text: b.text, decoded: true, reason: null, version: null, repaired: 0 }));
  return bars.looksLikeBars ? [{ ...base, type: 'linear', text: null, decoded: false, reason: NOT_READ, version: null, repaired: 0 }] : [];
}

/** All the codes of the given pictures, in reading order (page, then top to bottom, then left to right), at most MAX_CODES. */
export function findCodes(sources: readonly Source[]): { codes: CodeItem[]; truncated: boolean } {
  const ordered = sources.slice().sort((a, b) => a.page - b.page || (a.bbox?.y ?? 0) - (b.bbox?.y ?? 0) || (a.bbox?.x ?? 0) - (b.bbox?.x ?? 0));
  const codes: CodeItem[] = [];
  let truncated = false;
  for (const s of ordered) for (const c of codesOf(s)) {
    if (codes.length >= MAX_CODES) { truncated = true; break; }
    codes.push({ ...c, id: `b${codes.length + 1}` });
  }
  return { codes, truncated };
}
