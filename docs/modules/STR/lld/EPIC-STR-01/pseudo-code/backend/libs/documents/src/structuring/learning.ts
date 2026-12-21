/**
 * @file    learning.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Learning from corrections. In plain words: when a reviewer says a block is a heading (and its level) or is not a heading, the platform keeps what it learned as the shape of that text (digits stand for any number) and applies it to later documents of the same tenant, and of the same kind of document when it was taught for one. It says which lessons shaped a result. What is learned never leaves the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/learning.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { Heading, HeadingResult } from './heading-hierarchy';

export interface Lesson { id: string; docType: string; key: string; verdict: 'heading' | 'content'; level: number }
export interface Influence { lessonId: string; blockId: string; verdict: 'heading' | 'content'; level: number }

const MAX_KEY = 120;
/** The shape of a text: lower case, white space joined, every number written as #, a closing sign removed (`Article 5.` and `ARTICLE 12` give `article #`). */
export function keyOf(text: string): string {
  return text.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').replace(/[\s.:;,)-]+$/, '').trim().slice(0, MAX_KEY);
}

/**
 * Applies what the tenant's reviewers taught. A lesson taught for the kind of document of this build beats a general one.
 * A block taught as a heading becomes one of the level taught (source learned); a heading taught as not one becomes plain text.
 */
export function applyLessons(pages: readonly LaidPage[], found: HeadingResult, lessons: readonly Lesson[], docType: string | null): { found: HeadingResult; influences: Influence[] } {
  if (!lessons.length) return { found, influences: [] };
  const taught = new Map<string, Lesson>();
  for (const l of lessons) { const known = taught.get(l.key); if (!known || (l.docType !== '' && l.docType === docType)) taught.set(l.key, l); }
  const old = new Map(found.headings.map((h) => [h.id, h]));
  const headings: Heading[] = [];
  const influences: Influence[] = [];
  for (const p of pages) for (const b of p.blocks) {
    if (b.type === 'header' || b.type === 'footer' || b.type === 'title') continue;
    const l = taught.get(keyOf(b.text)), h = old.get(b.id);
    if (l && (l.docType === '' || l.docType === docType)) {
      influences.push({ lessonId: l.id, blockId: b.id, verdict: l.verdict, level: l.level });
      if (l.verdict === 'heading') headings.push({ id: b.id, text: b.text, level: l.level || h?.level || 1, page: p.page, bbox: b.bbox, source: 'learned', number: h?.number ?? null, confidence: 0.9, origin: 'rules' });
    } else if (h) headings.push(h);
  }
  let before = 0;
  for (const h of headings) { h.level = Math.max(1, Math.min(h.level, before + 1)); before = h.level; }
  return { found: headings.length ? { ...found, headings, single: false, note: null } : { ...found, headings: [], single: true, note: found.note ?? 'no recognisable headings were found; the document is returned as one section' }, influences };
}
