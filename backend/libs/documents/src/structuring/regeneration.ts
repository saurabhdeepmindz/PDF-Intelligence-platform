/**
 * @file    regeneration.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Re-generation. In plain words: the structure can be built again for the whole document, a page range or one section. Only the headings inside the range are taken from the new build; the headings outside it stay exactly as the last build had them. A section is turned into the pages it covers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/regeneration.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-02
 */


import type { CanonicalDocument } from './canonical-output';
import type { Heading, HeadingResult, HeadingSource } from './heading-hierarchy';

export interface Scope { kind: 'all' | 'pages' | 'section'; fromPage: number | null; toPage: number | null; sectionId: string | null }
export const WHOLE: Scope = { kind: 'all', fromPage: null, toPage: null, sectionId: null };
export type Range = readonly [from: number, to: number];

/** Pages as written in a request: `4` or `3-5`. Returns the range, or the problem in plain words. */
export function parsePages(text: string, pageCount: number): Range | string {
  const m = /^(\d{1,5})(?:-(\d{1,5}))?$/.exec(text.trim());
  if (!m) return 'give a page (4) or a range of pages (3-5)';
  const from = Number(m[1]), to = Number(m[2] ?? m[1]);
  if (from < 1 || to < from) return 'the range must go from a page to the same or a later page';
  if (to > pageCount) return `the document has ${pageCount} page(s)`;
  return [from, to];
}

/** The pages a section covers in the last build: from its heading to the page of the next heading of the same or a higher level (that page is shared). */
export function pagesOfSection(d: CanonicalDocument, sectionId: string): Range | undefined {
  const i = d.sections.findIndex((s) => s.sectionId === sectionId);
  if (i < 0) return undefined;
  const s = d.sections[i];
  const next = d.sections.slice(i + 1).find((x) => x.level <= Math.max(s.level, 1) && x.heading);
  return [s.heading?.page ?? 1, next?.heading?.page ?? Math.max(1, d.document.pageCount)];
}

const place = (h: Heading): [number, number] => [h.page, Number(/-b(\d+)$/.exec(h.id)?.[1] ?? 0)];
const inside = (page: number, r: Range): boolean => page >= r[0] && page <= r[1];

/** The headings of the last build outside the range, and the headings of the new build inside it; levels never skip a step. Without a range or a last build the new build stands. */
export function combine(previous: CanonicalDocument | null, fresh: HeadingResult, range: Range | null): HeadingResult {
  if (!range || !previous) return fresh;
  const kept = previous.sections.filter((s) => s.heading && !inside(s.heading.page, range)).map((s): Heading => ({ id: s.heading!.blockId, text: s.heading!.text, level: s.level, page: s.heading!.page, bbox: s.heading!.bbox, source: s.heading!.source as HeadingSource, number: s.number?.label ?? null, confidence: s.heading!.confidence, origin: s.heading!.origin }));
  const headings = [...kept, ...fresh.headings.filter((h) => inside(h.page, range))].sort((a, b) => { const [pa, ba] = place(a), [pb, bb] = place(b); return pa - pb || ba - bb; });
  let before = 0;
  for (const h of headings) { h.level = Math.max(1, Math.min(h.level, before + 1)); before = h.level; }
  return { ...fresh, headings, single: !headings.length, note: headings.length ? null : fresh.note };
}
