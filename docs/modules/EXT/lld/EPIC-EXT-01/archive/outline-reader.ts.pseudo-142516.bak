/**
 * @file    outline-reader.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Reads the bookmarks and the tagged headings of a PDF. In plain words: follows the bookmark tree of the file (title, level and the page each leads to), and when there are none looks at the headings of the tagged structure; it says plainly when the file has neither, so that the next step knows to detect the structure instead.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/outline-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-005
 * @ac       AC-EXT-18, AC-EXT-19, AC-EXT-20, AC-EXT-21
 * @contract API-CNT-02
 * @subtask  ST-EXT01-005-BE-02
 */


import type { OutlineInfo, OutlineItem, TagHeading } from './content-model';
import { catalogOf, decodeText, refs, stringValue, value } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

const MAX_ITEMS = 5000;
const MAX_DEPTH = 24;
const HEADING = /\/S\s*\/(Title|H[1-6]?)(?![A-Za-z0-9])/;

/** The destinations by name: the /Dests dictionary of the catalog and the name tree under /Names. */
function named(objects: Map<number, PdfObject>, catalog: string): Map<string, string> {
  const found = new Map<string, string>();
  const dict = (v: string | undefined): string => { const r = v && /^(\d+)\s+\d+\s+R$/.exec(v.trim()); return r ? objects.get(Number(r[1]))?.dict ?? '' : v ?? ''; };
  for (const m of dict(value(catalog, 'Dests')).matchAll(/\/([^\s/<>[\]()]+)\s*(\[[^\]]*\]|<<[^>]*>>)/g)) found.set(m[1], m[2]);
  const walk = (num: number, depth: number): void => {
    const d = objects.get(num)?.dict;
    if (!d || depth > 8) return;
    const names = value(d, 'Names');
    if (names) for (const m of names.matchAll(/\(([^)]*)\)\s*(\[[^\]]*\]|<<[^>]*>>|\d+\s+\d+\s+R)/g)) found.set(m[1], m[2]);
    for (const k of refs(value(d, 'Kids'))) walk(k, depth + 1);
  };
  for (const n of refs(value(dict(value(catalog, 'Names')), 'Dests'))) walk(n, 0);
  return found;
}

function bookmarks(objects: Map<number, PdfObject>, catalog: string, pageNums: number[]): OutlineItem[] {
  const root = refs(value(catalog, 'Outlines'))[0];
  const first = root === undefined ? undefined : refs(value(objects.get(root)?.dict ?? '', 'First'))[0];
  if (first === undefined) return [];
  const names = named(objects, catalog);
  const pageOf = (dest: string | undefined): number => {
    let d = dest ?? '';
    if (/^\(/.test(d) || /^\/[^\s]/.test(d)) { const key = d.replace(/^[(/]/, '').replace(/\)$/, ''); d = names.get(key) ?? ''; }
    const r = /^(\d+)\s+\d+\s+R$/.exec(d.trim());
    if (r) d = objects.get(Number(r[1]))?.dict ?? d;
    return Math.max(0, pageNums.indexOf(refs(/\[[^\]]*\]/.exec(d)?.[0] ?? d)[0]) + 1);
  };
  const items: OutlineItem[] = [], seen = new Set<number>();
  const walk = (start: number | undefined, level: number): void => {
    let num = start;
    while (num !== undefined && !seen.has(num) && items.length < MAX_ITEMS && level <= MAX_DEPTH) {
      seen.add(num);
      const d = objects.get(num)?.dict ?? '';
      const goto = value(d, 'A') ?? '';
      const dest = value(d, 'Dest') ?? value(goto, 'D') ?? (/\/D\s*\(([^)]*)\)/.exec(goto)?.[0] && `(${/\/D\s*\(([^)]*)\)/.exec(goto)?.[1]})`);
      items.push({ title: decodeText(stringValue(d, 'Title') ?? '').trim(), level, page: pageOf(dest) });
      walk(refs(value(d, 'First'))[0], level + 1);
      num = refs(value(d, 'Next'))[0];
    }
  };
  walk(first, 1);
  return items.filter((i) => i.title);
}

function tagged(objects: Map<number, PdfObject>, catalog: string, pageNums: number[]): { marked: boolean; headings: TagHeading[] } {
  const marked = /\/Marked\s+true/.test(value(catalog, 'MarkInfo') ?? '') && value(catalog, 'StructTreeRoot') !== undefined;
  const headings: TagHeading[] = [];
  if (marked) {
    for (const o of [...objects.values()].sort((a, b) => a.num - b.num)) {
      const role = HEADING.exec(o.dict)?.[1];
      if (!role || headings.length >= MAX_ITEMS) continue;
      const pg = refs(value(o.dict, 'Pg'))[0];
      const title = decodeText(stringValue(o.dict, 'ActualText') ?? stringValue(o.dict, 'T') ?? '').trim();
      headings.push({ role, level: role === 'Title' ? 1 : Number(role.slice(1)) || 1, page: Math.max(0, pageNums.indexOf(pg) + 1), ...(title ? { title } : {}) });
    }
    headings.sort((a, b) => a.page - b.page);
  }
  return { marked, headings };
}

/** The structure the file itself carries: bookmarks first, then the headings of the tagged structure, else none. */
export function readOutline(objects: Map<number, PdfObject>, text: string, pageNums: number[]): OutlineInfo {
  const catalog = catalogOf(objects, text)?.dict;
  if (!catalog) return { source: 'none', items: [], tagged: false, tagHeadings: [] };
  const items = bookmarks(objects, catalog, pageNums);
  const tags = tagged(objects, catalog, pageNums);
  return { source: items.length ? 'bookmarks' : tags.headings.length ? 'tags' : 'none', items, tagged: tags.marked, tagHeadings: tags.headings };
}
