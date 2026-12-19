/**
 * @file    render-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of page pictures. In plain words: the caller asks for one page, a range of pages or the whole document as a PNG, JPEG or WebP picture, at a resolution of the caller's choice or as a small thumbnail; every part is checked against the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/render-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-009
 * @ac       AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-17
 * @subtask  ST-OPS01-009-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { fail } from './merge-split-rules';

export const RENDER_FORMATS = ['png', 'jpeg', 'webp'] as const;
export type RenderFormat = (typeof RENDER_FORMATS)[number];
export const THUMBNAIL_WIDTH = 256;
export interface RenderRequest { first: number; last: number; pages: number; format: RenderFormat; dpi?: number; width?: number; key: string }
const SPEC = /^(\d{1,6})(?:-(\d{1,6}))?$/;
const DPI = /^\d{2,3}$/;

/** Checks the page text of the path (a number, a range such as 2-5, or all) and the query (format, dpi, thumbnail). The key names the same picture request so that it can be reused. */
export function checkRender(pageText: string, query: Record<string, string> | undefined, pageCount: number | undefined): RenderRequest {
  const q = query ?? {};
  const p: FieldProblem[] = Object.keys(q).filter((k) => !['format', 'dpi', 'thumbnail'].includes(k)).map((k) => ({ field: k, problem: 'is not a field of this request' }));
  const format = (q.format ?? 'png') as RenderFormat;
  if (!RENDER_FORMATS.includes(format)) p.push({ field: 'format', problem: `must be one of ${RENDER_FORMATS.join(', ')}` });
  if (q.thumbnail !== undefined && q.thumbnail !== 'true' && q.thumbnail !== 'false') p.push({ field: 'thumbnail', problem: 'must be true or false' });
  const thumb = q.thumbnail === 'true';
  let dpi: number | undefined;
  if (q.dpi !== undefined) {
    dpi = DPI.test(q.dpi) ? Number(q.dpi) : NaN;
    if (!(dpi >= 36 && dpi <= 300)) p.push({ field: 'dpi', problem: 'must be a whole number from 36 to 300' });
    else if (thumb) p.push({ field: 'dpi', problem: 'is not used with thumbnail' });
  }
  let first = 0;
  let last = 0;
  const m = SPEC.exec(pageText);
  if (pageText === 'all') {
    if (pageCount === undefined) p.push({ field: 'page_number', problem: 'cannot be checked yet: the page count of the document is not known' });
    else { first = 1; last = pageCount; }
  } else if (!m) p.push({ field: 'page_number', problem: 'must be a page number, a range such as 2-5, or all' });
  else {
    first = Number(m[1]);
    last = m[2] === undefined ? first : Number(m[2]);
    if (first < 1 || last < first) p.push({ field: 'page_number', problem: 'must start at 1 and not end before it starts' });
    else if (pageCount === undefined) p.push({ field: 'page_number', problem: 'cannot be checked yet: the page count of the document is not known' });
    else if (last > pageCount) p.push({ field: 'page_number', problem: `is outside the document (${pageCount} pages)` });
  }
  if (p.length) fail(p);
  const out: RenderRequest = { first, last, pages: last - first + 1, format, key: '' };
  if (thumb) out.width = THUMBNAIL_WIDTH; else out.dpi = dpi ?? 150;
  out.key = [first, last, format, out.width ? `w${out.width}` : `d${out.dpi}`].join(':');
  return out;
}
