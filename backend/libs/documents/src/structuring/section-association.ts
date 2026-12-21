/**
 * @file    section-association.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Content-to-section association. In plain words: every paragraph, list, caption and footnote goes into the section of the heading above it, in the original order. Content before the first heading goes into an opening section, so nothing is left without a section. Content the platform is not sure about is flagged for a person to look at. Page headers and footers are noise and are not content.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/section-association.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-002
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 * @contract API-CNT-06
 * @subtask  ST-STR01-002-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';
import type { Heading, HeadingResult } from './heading-hierarchy';

export type ContentKind = 'paragraph' | 'list' | 'caption' | 'footnote';
export interface SectionItem { id: string; kind: ContentKind; text: string; page: number; bbox: BoundingBox; order: number; confidence: number; review: boolean; reason: string | null }
export interface Section { id: string; heading: Heading | null; level: number; parentId: string | null; items: SectionItem[] }
export interface Association { sections: Section[]; itemCount: number; flagged: number }

export const DOUBTFUL_BELOW = 0.6;
const KINDS: ReadonlySet<string> = new Set(['paragraph', 'list', 'caption', 'footnote']);

function reasonOf(b: LaidBlock, below: number): string | null {
  if (b.review) return 'the layout rules marked this block for review';
  if (b.confidence < below) return `the type of the block is doubtful (confidence ${b.confidence})`;
  return null;
}

/** Puts the content blocks of the laid pages into sections. `found` is the result of the heading detection on the same pages. */
export function associate(pages: readonly LaidPage[], found: HeadingResult, below: number = DOUBTFUL_BELOW): Association {
  const byId = new Map(found.headings.map((h) => [h.id, h]));
  const sections: Section[] = [];
  const open: Section[] = [];               // the chain of sections that are still open, by level
  let current: Section | null = null;
  let count = 0, flagged = 0;
  const begin = (heading: Heading | null): Section => {
    const level = heading?.level ?? 0;
    while (open.length && open[open.length - 1].level >= Math.max(level, 1)) open.pop();
    const s: Section = { id: `s${sections.length}`, heading, level, parentId: heading ? open[open.length - 1]?.id ?? null : null, items: [] };
    sections.push(s);
    if (heading) open.push(s);
    return s;
  };
  for (const p of pages) {
    for (const b of p.blocks) {
      const heading = byId.get(b.id);
      if (heading) { current = begin(heading); continue; }
      const type = b.type === 'heading' ? 'paragraph' : b.type;   // a heading block the structure does not use is plain text
      if (!KINDS.has(type)) continue;         // title, headers and footers are not content
      if (!current) current = begin(null);    // content before the first heading: the opening section
      const reason = reasonOf(b, below);
      count += 1;
      if (reason) flagged += 1;
      current.items.push({ id: b.id, kind: type as ContentKind, text: b.text, page: p.page, bbox: b.bbox, order: count, confidence: b.confidence, review: reason !== null, reason });
    }
  }
  if (!sections.length) begin(null);          // a document without content is still one section
  return { sections, itemCount: count, flagged };
}
