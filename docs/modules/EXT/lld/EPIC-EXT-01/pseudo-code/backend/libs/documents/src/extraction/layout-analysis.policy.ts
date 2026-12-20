/**
 * @file    layout-analysis.policy.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The decisions of layout analysis. In plain words: tells for each block whether it is a title, heading, paragraph, list item, header, footer, footnote or caption, with a confidence between 0 and 1 so that doubtful blocks can go to a person; no file or database is touched.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/layout-analysis.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-02
 */


import type { BoundingBox } from './content-model';
import type { CuedBlock, CuedPage } from './font-style-signals.policy';
import { readingOrder } from './reading-order';

export const BLOCK_TYPES = ['title', 'heading', 'paragraph', 'list', 'header', 'footer', 'footnote', 'caption'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
/** A block with a confidence under this value is marked for review. */
export const REVIEW_BELOW = 0.7;

export interface LaidBlock extends CuedBlock { id: string; type: BlockType; confidence: number; column: number; review: boolean }
export interface LaidPage extends Omit<CuedPage, 'blocks'> { columns: number; blocks: LaidBlock[] }
export interface StyleUse { typeface: string; size: number; bold: boolean; italic: boolean; color: string; characters: number }

const ZONE = 0.06;
const PAGE_NUMBER = /^((page|p\.)\s*)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?$|^[-–]\s*\d{1,4}\s*[-–]$/i;
const CAPTION = /^(figure|fig\.?|table|chart|exhibit|image|photo|plate)\s*[\dIVX]+[.:)\s-]/i;
const BULLET = /^([•●▪◦‣\-–*])\s+\S/;
const NUMBERED = /^(\(?\d{1,3}[.)]|\(?[a-z][.)]|\(?[ivx]{1,5}[.)])\s+\S/i;
const SECTION = /^\d+(\.\d+)*\.?\s+\p{L}/u;
const MARKER = /^[\d*†‡§]+[\s.)]/;
const cap = (n: number): number => Math.round(Math.min(0.95, n) * 100) / 100;
const keyOf = (t: string): string => t.toLowerCase().replace(/\d+/g, '#').trim();
const inTop = (b: { bbox: BoundingBox }, h: number): boolean => b.bbox.y < ZONE * h;
const inBottom = (b: { bbox: BoundingBox }, h: number): boolean => b.bbox.y + b.bbox.height > (1 - ZONE) * h;

/** The texts that stand in the top or bottom strip of at least half of the pages (at least two): running headers and footers. */
function repeated(pages: CuedPage[]): Set<string> {
  const seen = new Map<string, Set<number>>();
  for (const p of pages) for (const b of p.blocks) if (inTop(b, p.height) || inBottom(b, p.height)) { const k = keyOf(b.text); seen.set(k, (seen.get(k) ?? new Set()).add(p.page)); }
  return new Set([...seen.entries()].filter(([, s]) => s.size >= Math.max(2, Math.ceil(pages.length / 2))).map(([k]) => k));
}

function kindOf(b: CuedBlock, page: CuedPage, again: Set<string>, title: CuedBlock | undefined): [BlockType, number] {
  const t = b.text, rel = b.cues.relativeSize, words = t.split(/\s+/).length;
  const fixed = again.has(keyOf(t)) || PAGE_NUMBER.test(t);
  if (inTop(b, page.height)) return ['header', fixed ? 0.95 : 0.6];
  if (inBottom(b, page.height)) return ['footer', fixed ? 0.95 : 0.6];
  if (CAPTION.test(t) && t.length <= 200) return ['caption', 0.9];
  if (b.bbox.y > 0.72 * page.height && rel <= 0.92) return ['footnote', MARKER.test(t) ? 0.85 : 0.6];
  if (b === title) return ['title', 0.85];
  const numbered = SECTION.test(t) && t.length <= 100;
  if ((b.cues.larger && t.length <= 150) || (b.cues.emphasised && t.length <= 80 && !/[.;,]$/.test(t) && words <= 14)) {
    return ['heading', cap(0.6 + (b.cues.larger ? Math.min(0.3, (rel - 1) * 0.6) : 0) + (b.cues.emphasised ? 0.1 : 0) + (numbered ? 0.05 : 0))];
  }
  if (BULLET.test(t)) return ['list', 0.85];
  if (NUMBERED.test(t) && !numbered) return ['list', 0.75];
  return ['paragraph', rel >= 0.9 && rel <= 1.1 ? 0.9 : 0.7];
}

/** The blocks of every page with their type, confidence, column and reading order; headers come first and footers last. */
export function layoutOf(pages: CuedPage[]): LaidPage[] {
  const again = repeated(pages);
  return pages.map((p, index) => {
    const zone = (b: CuedBlock): 'top' | 'bottom' | 'body' => (inTop(b, p.height) ? 'top' : inBottom(b, p.height) ? 'bottom' : 'body');
    const body = p.blocks.filter((b) => zone(b) === 'body');
    const { ordered, columns } = readingOrder(body);
    const heads = p.blocks.filter((b) => zone(b) === 'top').sort((a, b) => a.bbox.y - b.bbox.y || a.bbox.x - b.bbox.x);
    const feet = p.blocks.filter((b) => zone(b) === 'bottom').sort((a, b) => a.bbox.y - b.bbox.y || a.bbox.x - b.bbox.x);
    const biggest = index === 0 ? ordered.map((o) => o.block).filter((b) => b.cues.relativeSize >= 1.5 && b.text.split(/\s+/).length <= 25).sort((a, b) => b.size - a.size || a.bbox.y - b.bbox.y)[0] : undefined;
    const flow: Array<{ block: CuedBlock; column: number }> = [...heads.map((block) => ({ block, column: 0 })), ...ordered, ...feet.map((block) => ({ block, column: 0 }))];
    const blocks = flow.map(({ block, column }, n): LaidBlock => {
      const [type, confidence] = kindOf(block, p, again, biggest);
      return { ...block, id: `p${p.page}-b${n + 1}`, type, confidence, column, review: confidence < REVIEW_BELOW };
    });
    return { ...p, columns, blocks };
  });
}

/** The looks used in the document, the most used first, with the number of characters in each. */
export function stylesOf(pages: CuedPage[], limit = 20): StyleUse[] {
  const uses = new Map<string, StyleUse>();
  for (const p of pages) for (const b of p.blocks) {
    const key = `${b.font.typeface}|${b.size}|${b.font.bold}|${b.font.italic}|${b.font.color}`;
    const u = uses.get(key) ?? { typeface: b.font.typeface, size: b.size, bold: b.font.bold, italic: b.font.italic, color: b.font.color, characters: 0 };
    u.characters += b.text.length;
    uses.set(key, u);
  }
  return [...uses.values()].sort((a, b) => b.characters - a.characters || a.size - b.size).slice(0, limit);
}
