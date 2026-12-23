/**
 * @file    summary-model.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The model that writes the summary of the changes. In plain words: the shape of what the model is given (the changes and the sections, with numbers) and what it gives back (short statements, each linked to the changes or sections it rests on), and a stand-in that writes plain sentences from the numbers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/summary-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-003
 * @ac       AC-CMP-10, AC-CMP-11, AC-CMP-13
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-003-BE-01
 */


export interface ChangeBrief { id: number; type: 'added' | 'deleted' | 'changed'; page: number; section: string | null; removed: string; inserted: string }
export interface SectionBrief { id: number; status: 'unchanged' | 'changed' | 'added' | 'removed'; title: string | null; number: string | null; wasNumber: string | null; moved: boolean; renumbered: boolean; retitled: boolean; changeIds: number[] }
export interface SummaryInput { changes: readonly ChangeBrief[]; sections: readonly SectionBrief[]; language: string | null }
/** A statement of the summary and what it rests on: the numbers of the changes and of the sections (as they are numbered in the answer). */
export interface Statement { text: string; changeIds: number[]; sectionIds: number[] }
/** The model behind the gateway. Anything that writes statements about the changes can stand in, including a model installed offline. */
export interface ChangeSummaryModelPort { readonly id: string; summarize(input: SummaryInput): Promise<{ statements: Statement[] }> }

export const MAX_STATEMENTS = 12;
const cut = (t: string, n = 70): string => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);
const name = (s: SectionBrief): string => `section ${s.number ? `${s.number} ` : ''}"${s.title ?? 'untitled'}"`.replace('  ', ' ');
const how = (c: ChangeBrief): string => (c.type === 'added' ? `"${cut(c.inserted)}" was added` : c.type === 'deleted' ? `"${cut(c.removed)}" was deleted` : c.removed && c.inserted ? `"${cut(c.removed)}" became "${cut(c.inserted)}"` : c.inserted ? `"${cut(c.inserted)}" was added` : `"${cut(c.removed)}" was deleted`);

/** A stand-in for the model of the gateway: plain sentences made from the numbers of the comparison, the most important first (a total, the sections that were added or removed, the sections that changed or moved), and no statement without a change or a section behind it. */
export class StandInChangeSummaryModel implements ChangeSummaryModelPort {
  readonly id = 'stand-in-change-summary-1';
  async summarize(input: SummaryInput): Promise<{ statements: Statement[] }> {
    const { changes, sections } = input;
    if (changes.length === 0 && !sections.some((s) => s.moved || s.renumbered)) return { statements: [] };
    const out: Statement[] = [];
    const count = (t: string): number => changes.filter((c) => c.type === t).length;
    const parts = [['added', count('added')], ['deleted', count('deleted')], ['changed', count('changed')]].filter(([, n]) => (n as number) > 0).map(([t, n]) => `${n} ${t}`);
    if (changes.length > 0) out.push({ text: `${changes.length} ${changes.length === 1 ? 'change was' : 'changes were'} found: ${parts.join(', ')}.`, changeIds: changes.map((c) => c.id), sectionIds: [] });
    if (sections.length > 0) {
      for (const s of sections.filter((x) => x.status === 'added' || x.status === 'removed')) out.push({ text: `The ${name(s)} was ${s.status}.`, changeIds: s.changeIds, sectionIds: [s.id] });
      for (const s of sections.filter((x) => x.status === 'changed' || x.status === 'unchanged')) {
        const first = changes.find((c) => s.changeIds.includes(c.id));
        const extra = [s.moved ? 'moved' : '', s.renumbered ? `was renumbered from ${s.wasNumber ?? 'no number'} to ${s.number ?? 'no number'}` : '', s.retitled ? 'has a new title' : ''].filter(Boolean);
        if (!first && extra.length === 0) continue;
        const said = first ? `in the ${name(s)}, ${how(first)}${s.changeIds.length > 1 ? ` (and ${s.changeIds.length - 1} more)` : ''}` : '';
        out.push({ text: `${said ? `${said.charAt(0).toUpperCase()}${said.slice(1)}${extra.length ? '; the section ' : '.'}` : `The ${name(s)} `}${extra.length ? `${extra.join(' and ')}.` : ''}`.replace(/\s+\./g, '.'), changeIds: s.changeIds.slice(0, 1), sectionIds: [s.id] });
      }
    } else {
      for (const c of changes.slice(0, MAX_STATEMENTS)) out.push({ text: `On page ${c.page}, ${how(c)}.`, changeIds: [c.id], sectionIds: [] });
    }
    return { statements: out.slice(0, MAX_STATEMENTS) };
  }
}
