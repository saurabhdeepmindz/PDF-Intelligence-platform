/**
 * @file    structure.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The sections of a version. In plain words: cuts the blocks of a version into sections at its headings, each with its number, title, level and page, and lists every block with the section it stands in.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/structure.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-002
 * @ac       AC-CMP-06, AC-CMP-07
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-002-BE-01
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { HeadingResult } from '../structuring/heading-hierarchy';
import type { Unit } from './text-units';

export interface Section { index: number; id: string; number: string | null; title: string | null; level: number; page: number; label: string; units: Unit[]; body: string }
export interface Structure { units: Unit[]; sections: Section[]; structured: boolean }
export const MAX_SECTIONS = 500;
export const WHOLE = 'whole document';

/** The blocks of the pages in reading order, each in the section it stands in. A section starts at a heading and holds the blocks up to the next heading; text before the first heading is a section of its own. A document without headings is one section and is not "structured". */
export function structureOf(pages: readonly LaidPage[], found: HeadingResult): Structure {
  const heads = new Map(found.headings.map((h) => [h.id, h] as const));
  const units: Unit[] = [];
  const sections: Section[] = [];
  let current: Section | undefined;
  const open = (number: string | null, title: string | null, level: number, page: number): Section => {
    const s: Section = { index: sections.length, id: `s${sections.length + 1}`, number, title, level, page, label: [number, title].filter(Boolean).join(' ') || WHOLE, units: [], body: '' };
    sections.push(s);
    return s;
  };
  for (const p of [...pages].sort((x, y) => x.page - y.page)) {
    p.blocks.forEach((b, i) => {
      const text = b.text.trim();
      if (!text) return;
      const h = heads.get(b.id);
      if (h) { const n = h.number ?? null; current = open(n, n && text.startsWith(n) ? text.slice(n.length).replace(/^[\s.:)–-]+/, '') || text : text, h.level, p.page); }
      current ??= open(null, null, 0, p.page);
      const u: Unit = { ref: `p${p.page}b${i + 1}`, page: p.page, index: i + 1, text, bbox: b.bbox, section: current.label };
      current.units.push(u);
      units.push(u);
      if (!h) current.body += `${current.body ? '\n' : ''}${text}`;
    });
  }
  return { units, sections, structured: found.headings.length > 0 };
}
