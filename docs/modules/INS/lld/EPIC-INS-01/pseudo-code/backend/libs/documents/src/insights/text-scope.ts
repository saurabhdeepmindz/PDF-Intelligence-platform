/**
 * @file    text-scope.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The part of a document a task works on. In plain words: reads the scope asked for (the whole document, some pages or one section) and gives the sections and blocks inside it, in reading order; shared by the tasks that read or rewrite the text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/text-scope.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-006
 * @ac       AC-INS-24, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-006-BE-02
 */


import type { CanonicalBlock, CanonicalDocument, CanonicalSection } from '../structuring/canonical-output';
import { pagesOfSection, parsePages } from '../structuring/regeneration';
import type { Problem } from './type-definitions';

export interface ScopeOptions { scope: 'document' | 'pages' | 'section'; pages: string | null; sectionId: string | null }
/** A section of the scope: its place in the structure, its printed number and title, and the blocks of the scope. */
export interface ScopedSection { sectionId: string; parentId: string | null; level: number; number: string | null; title: string | null; headingBlockId: string | null; headingPage: number | null; blocks: CanonicalBlock[] }
/** The numbering in front of a text (5.1, (a), iv.). */
export const NUMBERING = /^\s*(?:\(?\d+(?:\.\d+)*[.)]?|\(?[a-zA-Z][.)]|\(?[ivxlcdm]{1,6}[.)])(?=\s)/i;
const SECTION = /^s[A-Za-z0-9_-]{0,38}$/;
const PAGES = /^\d{1,5}(-\d{1,5})?$/;

/** Reads the scope (the same names in a query and in a body); `what` says in plain words what is done with it. */
export function scopeOptions(o: Record<string, unknown>, what: string, fieldOf: (n: string) => string = (n) => n): ScopeOptions | Problem[] {
  const out: Problem[] = [];
  const scope = o.scope === undefined ? 'document' : o.scope;
  if (scope !== 'document' && scope !== 'pages' && scope !== 'section') out.push({ field: fieldOf('scope'), problem: 'give document, pages or section' });
  const pages = o.pages === undefined ? null : o.pages;
  if (pages !== null && !(typeof pages === 'string' && PAGES.test(pages))) out.push({ field: fieldOf('pages'), problem: 'give a page (4) or a range of pages (3-5)' });
  const sectionId = o.section_id === undefined ? null : o.section_id;
  if (sectionId !== null && !(typeof sectionId === 'string' && SECTION.test(sectionId))) out.push({ field: fieldOf('section_id'), problem: 'give the identifier of a section of the structure' });
  if (scope === 'pages' && pages === null) out.push({ field: fieldOf('pages'), problem: `give the pages to ${what}` });
  if (scope === 'section' && sectionId === null) out.push({ field: fieldOf('section_id'), problem: `give the section to ${what}` });
  if (scope === 'document' && pages !== null) out.push({ field: fieldOf('pages'), problem: 'pages go with the scope pages' });
  if (scope === 'document' && sectionId !== null) out.push({ field: fieldOf('section_id'), problem: 'section_id goes with the scope section' });
  if (out.length) return out;
  return { scope: scope as ScopeOptions['scope'], pages: pages as string | null, sectionId: sectionId as string | null };
}

const walk = (d: CanonicalDocument, id: string): CanonicalSection[] => {
  const root = d.sections.find((s) => s.sectionId === id);
  const out: CanonicalSection[] = [];
  const go = (s: CanonicalSection): void => { out.push(s); s.children.forEach((c) => { const n = d.sections.find((x) => x.sectionId === c); if (n) go(n); }); };
  if (root) go(root);
  return out;
};

/** The sections of the scope with the blocks of the scope, in reading order. A page outside the document gives VALIDATION_FAILED naming pages; an unknown section gives NOT_FOUND. */
export function scopedSections(d: CanonicalDocument, o: ScopeOptions, types: ReadonlySet<string> | null = null): { sections: ScopedSection[]; range: [number, number] | null } {
  let range: [number, number] | null = null;
  if (o.scope === 'pages') {
    const r = parsePages(o.pages as string, d.document.pageCount);
    if (typeof r === 'string') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'pages', problem: r }] });
    range = [r[0], r[1]];
  } else if (o.scope === 'section') {
    const r = pagesOfSection(d, o.sectionId as string);
    if (!r) throw new Error('NOT_FOUND');
    range = [r[0], r[1]];
  }
  const mine = o.scope === 'section' ? walk(d, o.sectionId as string) : d.sections;
  const inside = (page: number): boolean => !range || (page >= range[0] && page <= range[1]);
  const sections = mine.map((s): ScopedSection => {
    const head = s.heading && inside(s.heading.page) ? s.heading : null;
    return { sectionId: s.sectionId, parentId: s.parentId, level: s.level, number: s.number?.printed ?? null, title: head ? s.title ?? head.text : null, headingBlockId: head?.blockId ?? null, headingPage: head?.page ?? null, blocks: s.blocks.filter((b) => inside(b.page) && (!types || types.has(b.type)) && b.text.trim()) };
  }).filter((s) => s.title !== null || s.blocks.length > 0);
  return { sections, range };
}

/** The numbering in front of a text is the original's: a model that changes it, drops it or adds one is corrected. */
export const keepNumbering = (source: string, translated: string): string => {
  const own = NUMBERING.exec(source)?.[0].trim(), got = NUMBERING.exec(translated)?.[0];
  if (own === got?.trim()) return translated;
  const rest = (got ? translated.slice(got.length) : translated).trimStart();
  return own ? `${own} ${rest}` : rest;
};
