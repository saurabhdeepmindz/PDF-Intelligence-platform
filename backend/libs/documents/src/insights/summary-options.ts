/**
 * @file    summary-options.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The options of a summary. In plain words: reads the scope (whole document, pages or a section), the length and the audience from a query or a body and says in plain words what is wrong.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/summary-options.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-002
 * @ac       AC-INS-05, AC-INS-06, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-002-BE-03
 */


import { AUDIENCES, LENGTHS } from './summary-model';
import type { Audience, Length } from './summary-model';
import type { Problem } from './type-definitions';

export interface SummaryOptions { scope: 'document' | 'pages' | 'section'; pages: string | null; sectionId: string | null; length: Length; audience: Audience; save: boolean }
export const DEFAULT_SUMMARY: SummaryOptions = { scope: 'document', pages: null, sectionId: null, length: 'medium', audience: 'general', save: false };
const SECTION = /^s[A-Za-z0-9_-]{0,38}$/;
const PAGES = /^\d{1,5}(-\d{1,5})?$/;
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);

/** Reads the options (the same names in a query and in a body); returns the options or the problems in plain words. */
export function summaryOptions(o: Record<string, unknown>, fieldOf: (n: string) => string = (n) => n): SummaryOptions | Problem[] {
  const out: Problem[] = [];
  const scope = o.scope === undefined ? 'document' : o.scope;
  if (!oneOf(scope, ['document', 'pages', 'section'] as const)) out.push({ field: fieldOf('scope'), problem: 'give document, pages or section' });
  const length = o.length === undefined ? 'medium' : o.length;
  if (!oneOf(length, Object.keys(LENGTHS) as Length[])) out.push({ field: fieldOf('length'), problem: 'give short, medium or long' });
  const audience = o.audience === undefined ? 'general' : o.audience;
  if (!oneOf(audience, AUDIENCES)) out.push({ field: fieldOf('audience'), problem: 'give general, executive or technical' });
  const pages = o.pages === undefined ? null : o.pages;
  if (pages !== null && !(typeof pages === 'string' && PAGES.test(pages))) out.push({ field: fieldOf('pages'), problem: 'give a page (4) or a range of pages (3-5)' });
  const sectionId = o.section_id === undefined ? null : o.section_id;
  if (sectionId !== null && !(typeof sectionId === 'string' && SECTION.test(sectionId))) out.push({ field: fieldOf('section_id'), problem: 'give the identifier of a section of the structure' });
  if (scope === 'pages' && pages === null) out.push({ field: fieldOf('pages'), problem: 'give the pages to summarise' });
  if (scope === 'section' && sectionId === null) out.push({ field: fieldOf('section_id'), problem: 'give the section to summarise' });
  if (scope !== 'pages' && pages !== null && scope === 'document') out.push({ field: fieldOf('pages'), problem: 'pages go with the scope pages' });
  if (scope !== 'section' && sectionId !== null && scope === 'document') out.push({ field: fieldOf('section_id'), problem: 'section_id goes with the scope section' });
  const save = o.save === undefined ? false : o.save;
  if (typeof save !== 'boolean') out.push({ field: fieldOf('save'), problem: 'give true or false' });
  if (out.length) return out;
  return { scope: scope as SummaryOptions['scope'], pages: pages as string | null, sectionId: sectionId as string | null, length: length as Length, audience: audience as Audience, save: save as boolean };
}
