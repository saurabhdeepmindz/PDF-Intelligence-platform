/**
 * @file    destinations.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Finds the page a destination leads to. In plain words: a bookmark or a link names its target either as an array that holds the page object or by a name; this turns both into a page number of the file, or 0 when the target is not a page of the file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/destinations.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-006
 * @ac       AC-EXT-22, AC-EXT-23, AC-EXT-24, AC-EXT-25
 * @contract API-CNT-02
 * @subtask  ST-EXT01-006-BE-02
 */


import { refs, value } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

export type DestinationResolver = (dest: string | undefined) => number;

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


/** Gives the page number (from 1) a destination leads to; 0 when it leads nowhere in this file. */
export function destinationResolver(objects: Map<number, PdfObject>, catalog: string, pageNums: number[]): DestinationResolver {
  const names = named(objects, catalog);
  return (dest) => {
    let d = dest ?? '';
    if (/^\(/.test(d) || /^\/[^\s]/.test(d)) { const key = d.replace(/^[(/]/, '').replace(/\)$/, ''); d = names.get(key) ?? ''; }
    const r = /^(\d+)\s+\d+\s+R$/.exec(d.trim());
    if (r) d = objects.get(Number(r[1]))?.dict ?? d;
    return Math.max(0, pageNums.indexOf(refs(/\[[^\]]*\]/.exec(d)?.[0] ?? d)[0]) + 1);
  };
}
