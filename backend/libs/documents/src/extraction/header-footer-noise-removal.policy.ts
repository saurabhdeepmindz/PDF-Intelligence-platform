/**
 * @file    header-footer-noise-removal.policy.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The decisions about noise on a page. In plain words: a running header or footer is a text that stands in the top or bottom strip of at least half of the pages; a page number is a bare number in those strips; a watermark is turned text, or large light text that repeats on the pages. Nothing here touches a file or a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/header-footer-noise-removal.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-004
 * @ac       AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17
 * @contract API-CNT-01
 * @subtask  ST-EXT01-004-BE-02
 */


import type { BoundingBox } from './content-model';
import type { CuedBlock, CuedPage } from './font-style-signals.policy';

/** The share of the page height, at the top and at the bottom, where running headers and footers stand. */
export const ZONE = 0.06;
export const PAGE_NUMBER = /^((page|p\.)\s*)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?$|^[-–]\s*\d{1,4}\s*[-–]$/i;
export type NoiseKind = 'header' | 'footer' | 'page_number' | 'watermark';
export interface RemovedItem { page: number; kind: NoiseKind; text: string; bbox: BoundingBox }

export const keyOf = (t: string): string => t.toLowerCase().replace(/\d+/g, '#').trim();
export const inTop = (b: { bbox: BoundingBox }, h: number): boolean => b.bbox.y < ZONE * h;
export const inBottom = (b: { bbox: BoundingBox }, h: number): boolean => b.bbox.y + b.bbox.height > (1 - ZONE) * h;

function onPages(pages: CuedPage[], pick: (b: CuedBlock, p: CuedPage) => boolean): Set<string> {
  const seen = new Map<string, Set<number>>();
  for (const p of pages) for (const b of p.blocks) if (pick(b, p)) { const k = keyOf(b.text); seen.set(k, (seen.get(k) ?? new Set()).add(p.page)); }
  return new Set([...seen.entries()].filter(([, s]) => s.size >= Math.max(2, Math.ceil(pages.length / 2))).map(([k]) => k));
}

/** The texts that stand in the top or bottom strip of at least half of the pages (at least two): running headers and footers. */
export const repeatedKeys = (pages: CuedPage[]): Set<string> => onPages(pages, (b, p) => inTop(b, p.height) || inBottom(b, p.height));

const light = (hex: string): boolean => [1, 3, 5].every((i) => parseInt(hex.slice(i, i + 2), 16) >= 0xb0);

/** The blocks that are noise, with the kind of each. A text in the strip that does not repeat is kept: it may be a real title. */
export function noiseOf(pages: CuedPage[]): Map<CuedBlock, NoiseKind> {
  const strips = repeatedKeys(pages);
  const everywhere = onPages(pages, () => true);
  const found = new Map<CuedBlock, NoiseKind>();
  for (const p of pages) for (const b of p.blocks) {
    const angle = b.angle ?? 0;
    const top = inTop(b, p.height), bottom = inBottom(b, p.height);
    if (angle % 90 !== 0 || (light(b.font.color) && p.bodySize > 0 && b.size >= 2 * p.bodySize && everywhere.has(keyOf(b.text)))) found.set(b, 'watermark');
    else if ((top || bottom) && PAGE_NUMBER.test(b.text)) found.set(b, 'page_number');
    else if (top && strips.has(keyOf(b.text))) found.set(b, 'header');
    else if (bottom && strips.has(keyOf(b.text))) found.set(b, 'footer');
  }
  return found;
}
