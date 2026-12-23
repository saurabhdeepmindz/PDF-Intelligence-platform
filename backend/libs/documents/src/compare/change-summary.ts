/**
 * @file    change-summary.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Writes the summary of the changes. In plain words: gives the model the changes and the sections with numbers, keeps only the statements that point at real changes or sections, marks the summary as machine-written until a person approves it, and gives nothing when the model cannot be reached.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/change-summary.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-003
 * @ac       AC-CMP-10, AC-CMP-11, AC-CMP-12, AC-CMP-13
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-003-BE-02
 */


import type { StoredSummary } from '../repositories/document-comparisons/contract';
import type { Change } from './compare-units';
import type { SectionPair } from './match-sections';
import { MAX_STATEMENTS } from './summary-model';
import type { ChangeBrief, ChangeSummaryModelPort, SectionBrief, Statement } from './summary-model';

const NOTE = 'Written by a model and not yet checked by a person. Check each statement against the changes it points to.';
const text = (c: Change['from']): string => c?.text ?? '';

/** The numbers: a change is its place in the list of changes, a section is its place in the list of sections. */
export function briefOf(changes: readonly Change[], sections: readonly SectionPair[]): { changes: ChangeBrief[]; sections: SectionBrief[] } {
  const index = new Map<Change, number>(changes.map((c, i) => [c, i]));
  return {
    changes: changes.map((c, i) => ({ id: i, type: c.kind, page: (c.to ?? c.from)?.page ?? 0, section: (c.to ?? c.from)?.section ?? null, removed: text(c.from), inserted: text(c.to) })),
    sections: sections.map((s, i) => ({ id: i, status: s.status, title: (s.to ?? s.from)?.title ?? null, number: s.to?.number ?? s.from?.number ?? null, wasNumber: s.from?.number ?? null, moved: s.moved, renumbered: s.renumbered, retitled: s.retitled, changeIds: s.changes.map((c) => index.get(c)).filter((n): n is number => n !== undefined) })),
  };
}

const whole = (n: unknown, below: number): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < below;

/** A statement stays when it has words and every number it points at is a real change or section, and it points at least at one. */
export function supported(statements: readonly Statement[], changes: number, sections: number): { kept: Statement[]; dropped: number } {
  const kept = statements.filter((s) => typeof s?.text === 'string' && s.text.trim().length > 0 && Array.isArray(s.changeIds) && Array.isArray(s.sectionIds)
    && s.changeIds.every((n) => whole(n, changes)) && s.sectionIds.every((n) => whole(n, sections)) && s.changeIds.length + s.sectionIds.length > 0)
    .slice(0, MAX_STATEMENTS)
    .map((s) => ({ text: s.text.trim().slice(0, 400), changeIds: [...new Set(s.changeIds)], sectionIds: [...new Set(s.sectionIds)] }));
  return { kept, dropped: statements.length - kept.length };
}

/** The summary of one comparison, or null when there is nothing to say or the model cannot be reached (the comparison itself still stands). */
export async function summarised(model: ChangeSummaryModelPort | undefined, changes: readonly Change[], sections: readonly SectionPair[], language: string | null, now: Date): Promise<StoredSummary | null> {
  if (!model || changes.length === 0) return null;
  const brief = briefOf(changes, sections);
  try {
    const made = await model.summarize({ ...brief, language });
    const { kept, dropped } = supported(made.statements, changes.length, sections.length);
    return { status: 'machine_written', model: model.id, generatedAt: now.toISOString(), approvedBy: null, approvedAt: null, statements: kept, dropped, note: NOTE };
  } catch {
    return null;
  }
}
