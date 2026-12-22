/**
 * @file    key-value-pairs.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Key-value pair finder. In plain words: finds label and value pairs in the text of semi-structured pages ("Name: Asha Rao", a label with its value beside it, or a label with its value below it), says the page and place of each value, gives each a confidence, flags the doubtful ones for review, and marks the pairs whose label the tenant asked for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/pairs/key-value-pairs.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-004
 * @ac       AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17
 * @contract API-CNT-05
 * @subtask  ST-RCH01-004-BE-01
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';

export type PairPattern = 'inline' | 'beside' | 'below';
export interface KeyValuePair {
  id: string; label: string; value: string; page: number; pattern: PairPattern; bbox: BoundingBox; labelBbox: BoundingBox;
  confidence: number; needsReview: boolean; reason: string | null; wanted: boolean;
}
export const DEFAULT_PAIR_FLAG = 0.7;
export const MAX_PAIRS = 500;
export const MAX_LABELS = 20;
export const MAX_LABEL_CHARS = 48;
const MAX_WORDS = 6;
const MAX_VALUE = 500;
const SKIP = new Set(['header', 'footer', 'title', 'caption', 'footnote']);
const INLINE = /^\s*([^:：\r\n]{1,48}?)\s*[:：]\s*(\S.*)$/;

/** A label as compared: lower case, one space between words, no closing colon. */
export const normalLabel = (s: string): string => s.toLowerCase().replace(/[:：]\s*$/, '').replace(/\s+/g, ' ').trim();
const isLabel = (s: string): boolean => /^\p{L}/u.test(s) && s.length <= MAX_LABEL_CHARS && s.split(/\s+/).length <= MAX_WORDS;
const clean = (s: string): string => s.replace(/\s+/g, ' ').trim();
const endsWithColon = (s: string): boolean => /[:：]\s*$/.test(s.trim());

interface Raw { label: string; value: string; pattern: PairPattern; block: LaidBlock; valueBlock: LaidBlock; confidence: number; reason: string | null }

/** Pairs of one page, in reading order (top to bottom, left to right). */
function pairsOfPage(page: LaidPage): Raw[] {
  const blocks = page.blocks.filter((b) => !SKIP.has(b.type)).slice().sort((a, b) => a.bbox.y - b.bbox.y || a.bbox.x - b.bbox.x);
  const out: Raw[] = [];
  for (const b of blocks) {
    const lines = b.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const m = INLINE.exec(line);
      if (m && isLabel(m[1]) && !m[2].startsWith('//')) {
        const long = m[2].length > 200;
        out.push({ label: clean(m[1]), value: clean(m[2]).slice(0, MAX_VALUE), pattern: 'inline', block: b, valueBlock: b, confidence: long ? 0.55 : 0.9, reason: long ? 'the value is very long, it may be a sentence' : null });
      } else if (i === lines.length - 1 && endsWithColon(line) && isLabel(clean(line.replace(/[:：]\s*$/, '')))) {
        const v = valueFor(b, blocks);
        if (v) out.push({ label: clean(line.replace(/[:：]\s*$/, '')), value: clean(v.block.text).slice(0, MAX_VALUE), pattern: v.pattern, block: b, valueBlock: v.block, confidence: v.confidence, reason: v.reason });
      }
    });
  }
  return out;
}

/** The block that holds the value of a label that stands alone: beside it on the same line first, else just below it. */
function valueFor(label: LaidBlock, blocks: readonly LaidBlock[]): { block: LaidBlock; pattern: PairPattern; confidence: number; reason: string | null } | null {
  const l = label.bbox;
  const free = (c: LaidBlock): boolean => c !== label && c.text.trim() !== '' && !endsWithColon(c.text) && !INLINE.test(c.text.trim());
  const overlap = (c: LaidBlock): number => Math.min(l.y + l.height, c.bbox.y + c.bbox.height) - Math.max(l.y, c.bbox.y);
  const beside = blocks.filter((c) => free(c) && overlap(c) >= 0.5 * Math.min(l.height, c.bbox.height) && c.bbox.x >= l.x + l.width - 1).sort((a, c) => a.bbox.x - c.bbox.x)[0];
  if (beside) {
    const gap = beside.bbox.x - (l.x + l.width);
    return gap > 150 ? { block: beside, pattern: 'beside', confidence: 0.6, reason: 'the value is far from its label' } : { block: beside, pattern: 'beside', confidence: gap > 80 ? 0.7 : 0.8, reason: null };
  }
  const below = blocks.filter((c) => free(c) && c.bbox.y >= l.y + l.height - 1 && c.bbox.y - (l.y + l.height) <= 1.5 * l.height && Math.abs(c.bbox.x - l.x) <= 12).sort((a, c) => a.bbox.y - c.bbox.y)[0];
  return below ? { block: below, pattern: 'below', confidence: 0.65, reason: 'the value was read from the line below the label' } : null;
}

/** All pairs of the pages. `wanted` names the labels the tenant cares about (compared as normal labels). */
export function findPairs(pages: readonly LaidPage[], flagBelow: number = DEFAULT_PAIR_FLAG, wanted: readonly string[] = []): { pairs: KeyValuePair[]; truncated: boolean } {
  const want = new Set(wanted.map(normalLabel));
  const pairs: KeyValuePair[] = [];
  let truncated = false;
  for (const p of pages) {
    for (const r of pairsOfPage(p)) {
      if (pairs.length >= MAX_PAIRS) { truncated = true; break; }
      const confidence = Math.round(r.confidence * 100) / 100;
      pairs.push({ id: `k${pairs.length + 1}`, label: r.label, value: r.value, page: p.page, pattern: r.pattern, bbox: { ...r.valueBlock.bbox }, labelBbox: { ...r.block.bbox }, confidence, needsReview: confidence < flagBelow, reason: confidence < flagBelow ? r.reason ?? 'the pair is doubtful' : null, wanted: want.has(normalLabel(r.label)) });
    }
  }
  return { pairs, truncated };
}
