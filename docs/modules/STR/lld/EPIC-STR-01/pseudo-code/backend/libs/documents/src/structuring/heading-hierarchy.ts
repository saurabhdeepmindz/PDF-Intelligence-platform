/**
 * @file    heading-hierarchy.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Heading and hierarchy detection. In plain words: from the typed blocks of the layout the platform picks the headings and gives each a level (1 is the top). The level comes from the bookmarks or tags of the file when they name the heading, else from its number (1.2.3 is level 3), else from how big and bold it is compared with the other headings; a level never skips a step. Each heading keeps its page and box. A document with no headings is one section with a note, not refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/heading-hierarchy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-001
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { OutlineInfo } from '../extraction/content-model';
import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';

export type HeadingSource = 'bookmark' | 'tag' | 'numbering' | 'style' | 'profile' | 'learned';
export type Origin = 'rules' | 'ai';
export interface Heading { id: string; text: string; level: number; page: number; bbox: BoundingBox; source: HeadingSource; number: string | null; confidence: number; origin?: Origin }
export interface DocumentTitle { id: string; text: string; page: number; bbox: BoundingBox }
export interface HeadingResult { title: DocumentTitle | null; headings: Heading[]; single: boolean; note: string | null }

const NUMBER = /^(\d+(?:\.\d+)*)\.?\s+\p{L}/u;
const norm = (t: string): string => t.toLowerCase().replace(/\s+/g, ' ').trim();
const round2 = (n: number): number => Math.round(n * 100) / 100;
export const NO_HEADINGS_NOTE = 'no recognisable headings were found; the document is returned as one section';

interface Known { level: number; page: number; source: 'bookmark' | 'tag' }

/** What the file itself says: bookmarks, or failing that tagged headings, keyed by the text of the heading. */
function knownHeadings(outline: OutlineInfo | undefined): Map<string, Known[]> {
  const out = new Map<string, Known[]>();
  const add = (title: string | undefined, k: Known): void => { if (!title) return; const key = norm(title); out.set(key, [...(out.get(key) ?? []), k]); };
  if (outline?.source === 'bookmarks') for (const i of outline.items) add(i.title, { level: i.level, page: i.page, source: 'bookmark' });
  if (outline?.source === 'tags') for (const t of outline.tagHeadings) add(t.title, { level: t.level, page: t.page, source: 'tag' });
  return out;
}

const styleKey = (b: LaidBlock): string => `${Math.round(b.size * 2) / 2}|${b.font.bold ? 1 : 0}`;

/** The headings of a document with their levels. `pages` are the laid pages of the layout (blocks typed, in reading order). */
export function detectHeadings(pages: readonly LaidPage[], outline?: OutlineInfo): HeadingResult {
  const blocks = pages.flatMap((p) => p.blocks.filter((b) => b.type === 'title' || b.type === 'heading').map((b) => ({ b, page: p.page })));
  const titleAt = blocks.find((x) => x.b.type === 'title');
  const title: DocumentTitle | null = titleAt ? { id: titleAt.b.id, text: titleAt.b.text, page: titleAt.page, bbox: titleAt.b.bbox } : null;
  const cand = blocks.filter((x) => x.b.type === 'heading');
  if (!cand.length) return { title, headings: [], single: true, note: NO_HEADINGS_NOTE };
  const known = knownHeadings(outline);
  // the looks of the headings, the biggest (then bold) first, give the level when nothing else does
  const looks = [...new Set(cand.map((x) => styleKey(x.b)))].sort((a, c) => { const [sa, ba] = a.split('|').map(Number), [sc, bc] = c.split('|').map(Number); return sc - sa || bc - ba; });
  let previous = 0;
  const headings = cand.map(({ b, page }): Heading => {
    const hit = (known.get(norm(b.text)) ?? []).find((k) => k.page === page || k.page === 0);
    const num = NUMBER.exec(b.text);
    let level: number, source: HeadingSource, confidence: number;
    if (hit) { level = hit.level; source = hit.source; confidence = 0.95; }
    else if (num) { level = num[1].split('.').length; source = 'numbering'; confidence = Math.min(0.95, b.confidence + 0.05); }
    else { level = looks.indexOf(styleKey(b)) + 1; source = 'style'; confidence = b.confidence; }
    level = Math.max(1, Math.min(level, previous + 1));   // a level never skips a step
    previous = level;
    return { id: b.id, text: b.text, level, page, bbox: b.bbox, source, number: num ? num[1] : null, confidence: round2(confidence), origin: 'rules' };
  });
  return { title, headings, single: false, note: null };
}
