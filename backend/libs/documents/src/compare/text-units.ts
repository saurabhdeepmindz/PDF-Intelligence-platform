/**
 * @file    text-units.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The blocks of text that are compared. In plain words: turns the pages of a version into a list of blocks in reading order, each with its page, its place and, where the outline of the document knows it, its section.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/text-units.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import type { BoundingBox, OutlineItem, PageContent } from '../extraction/content-model';

export interface Unit { ref: string; page: number; index: number; text: string; bbox: BoundingBox; section: string | null }
export interface CompareOptions { ignoreWhitespace: boolean; ignoreCase: boolean }

/** The text of a block as it is compared: spaces collapsed, and the case folded when the caller asked to ignore it. */
export function keyOf(text: string, o: CompareOptions): string {
  const t = o.ignoreWhitespace ? text.replace(/\s+/g, ' ').trim() : text.trim();
  return o.ignoreCase ? t.toLowerCase() : t;
}

/** The blocks of the pages in reading order. A block is named by its page and its place on the page (p2b3), and takes the title of the last outline entry that begins on or before its page. */
export function unitsOf(pages: readonly PageContent[], outline: readonly OutlineItem[]): Unit[] {
  const titles = [...outline].sort((x, y) => x.page - y.page);
  const out: Unit[] = [];
  for (const p of [...pages].sort((x, y) => x.page - y.page)) {
    const section = [...titles].reverse().find((o) => o.page <= p.page)?.title ?? null;
    p.blocks.forEach((b, i) => { if (b.text.trim()) out.push({ ref: `p${p.page}b${i + 1}`, page: p.page, index: i + 1, text: b.text.trim(), bbox: b.bbox, section }); });
  }
  return out;
}
