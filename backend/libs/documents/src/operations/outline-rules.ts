/**
 * @file    outline-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of bookmarks and outline. In plain words: the caller sends the list of bookmarks (title, page, level) to set, or asks the platform to generate them from the structure it detects; every field is checked, the levels must nest properly and each page must exist in the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/outline-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-006
 * @ac       AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-25
 * @subtask  ST-OPS01-006-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { fail } from './merge-split-rules';

export const OUTLINE_MODES = ['set', 'generate'] as const;
export type OutlineMode = (typeof OUTLINE_MODES)[number];
export const MAX_BOOKMARKS = 500;
export const MAX_LEVEL = 6;
export interface Bookmark { title: string; page: number; level: number; generated: boolean }
export interface OutlineRequest { mode: OutlineMode; bookmarks: Bookmark[]; maxLevel: number }

const KEYS: Readonly<Record<OutlineMode, readonly string[]>> = { set: ['mode', 'bookmarks'], generate: ['mode', 'max_level'] };
const HIDDEN = /[\u0000-\u001f\u007f]/;
const whole = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

function one(v: unknown, i: number, p: FieldProblem[]): Bookmark | undefined {
  const at = `bookmarks[${i}]`;
  if (!v || typeof v !== 'object' || Array.isArray(v)) { p.push({ field: at, problem: 'must be an object with title, page and level' }); return undefined; }
  const b = v as Record<string, unknown>;
  for (const k of Object.keys(b)) if (!['title', 'page', 'level'].includes(k)) p.push({ field: `${at}.${k}`, problem: 'is not a bookmark field' });
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  if (!title || title.length > 200 || HIDDEN.test(title)) p.push({ field: `${at}.title`, problem: 'must be 1 to 200 characters without control characters' });
  if (!whole(b.page, 1, 999999)) p.push({ field: `${at}.page`, problem: 'must be a whole page number from 1' });
  const level = b.level === undefined ? 1 : b.level;
  if (!whole(level, 1, MAX_LEVEL)) p.push({ field: `${at}.level`, problem: `must be a whole number from 1 to ${MAX_LEVEL}` });
  return { title, page: b.page as number, level: level as number, generated: false };
}

/** Checks the body. Supplied bookmarks are marked as written by the author (generated false). */
export function checkOutline(input: unknown): OutlineRequest {
  const b = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const mode = (b.mode === undefined ? 'set' : b.mode) as OutlineMode;
  if (!OUTLINE_MODES.includes(mode)) return fail([{ field: 'mode', problem: `must be one of ${OUTLINE_MODES.join(', ')}` }]);
  const p: FieldProblem[] = Object.keys(b).filter((k) => !KEYS[mode].includes(k)).map((k) => ({ field: k, problem: `is not used by ${mode}` }));
  const out: OutlineRequest = { mode, bookmarks: [], maxLevel: 3 };
  if (mode === 'generate') {
    if (b.max_level !== undefined) { if (whole(b.max_level, 1, MAX_LEVEL)) out.maxLevel = b.max_level; else p.push({ field: 'max_level', problem: `must be a whole number from 1 to ${MAX_LEVEL}` }); }
  } else if (!Array.isArray(b.bookmarks) || b.bookmarks.length > MAX_BOOKMARKS) {
    p.push({ field: 'bookmarks', problem: `is needed as a list of at most ${MAX_BOOKMARKS} bookmarks (an empty list removes them all)` });
  } else {
    let previous = 0;
    b.bookmarks.forEach((v, i) => {
      const m = one(v, i, p);
      if (!m) return;
      if (m.level > previous + 1 && !p.some((x) => x.field.startsWith(`bookmarks[${i}].level`))) p.push({ field: `bookmarks[${i}].level`, problem: previous === 0 ? 'the first bookmark must be level 1' : `cannot be deeper than level ${previous + 1} after level ${previous}` });
      previous = m.level;
      out.bookmarks.push(m);
    });
  }
  if (p.length) fail(p);
  return out;
}

/** Every page named by a bookmark must exist in the document. */
export function checkOutlinePages(bookmarks: readonly Bookmark[], pageCount: number | undefined): void {
  if (!bookmarks.length) return;
  if (pageCount === undefined) fail([{ field: 'bookmarks', problem: 'cannot be checked yet: the page count of the document is not known' }]);
  const p = bookmarks.flatMap((m, i) => (m.page > (pageCount as number) ? [{ field: `bookmarks[${i}].page`, problem: `is outside the document (${pageCount} pages)` }] : []));
  if (p.length) fail(p);
}
