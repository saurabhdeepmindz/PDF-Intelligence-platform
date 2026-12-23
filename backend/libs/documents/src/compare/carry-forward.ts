/**
 * @file    carry-forward.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Carries feedback to the new version. In plain words: takes the feedback that was given on sections of the earlier version and, using the sections that were matched by their content, gives it a place in the new version; feedback whose section cannot be matched is flagged for a person to decide and is never dropped, and every carried item says it came from the earlier version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/carry-forward.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-004
 * @ac       AC-CMP-14, AC-CMP-15, AC-CMP-16, AC-CMP-17
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-004-BE-01
 */


import type { SectionPair, SectionRef } from './match-sections';

/** A piece of feedback given on the earlier version: its identifier, the section it was given on (the section_id of the earlier version) and its text. */
export interface FeedbackItem { id: string; sectionId: string | null; text: string }
export type CarryStatus = 'carried' | 'needs_decision';
export interface CarriedFeedback {
  feedbackId: string; text: string; status: CarryStatus; reason: string;
  /** Always the earlier version: carried feedback shows where it came from. */
  cameFromVersion: number; carriedToVersion: number;
  fromSection: SectionRef | null; toSection: SectionRef | null;
  /** The match of the section was doubtful, so a person should confirm it. */
  confirm: boolean;
  /** The text of the section changed between the versions, so a person may want to check that the feedback still applies. */
  sectionChanged: boolean;
}
export const MAX_FEEDBACK = 200;

/**
 * The mapping uses the section matching of the structure-aware comparison: feedback follows its section to the place the section has in the new version, whatever its number or position now. A section that was removed, a section that is unknown, feedback without a section, and versions without headings give needs_decision with the reason; nothing is dropped.
 */
export function carryForward(items: readonly FeedbackItem[], pairs: readonly SectionPair[], fromVersion: number, toVersion: number): CarriedFeedback[] {
  const byFrom = new Map(pairs.filter((p) => p.from).map((p) => [p.from!.id, p]));
  const base = { cameFromVersion: fromVersion, carriedToVersion: toVersion };
  return items.map((f): CarriedFeedback => {
    const open = (reason: string, fromSection: SectionRef | null = null): CarriedFeedback => ({ ...base, feedbackId: f.id, text: f.text, status: 'needs_decision', reason, fromSection, toSection: null, confirm: false, sectionChanged: false });
    if (pairs.length === 0) return open('the versions have no headings, so the section of the feedback cannot be matched');
    if (f.sectionId === null) return open('the feedback is not tied to a section');
    const p = byFrom.get(f.sectionId);
    if (!p) return open('the section of the feedback is not a section of the earlier version');
    if (!p.to) return open('the section of the feedback was removed in the new version', p.from);
    const how = [p.moved ? 'moved' : '', p.renumbered ? 'renumbered' : '', p.retitled ? 'retitled' : ''].filter(Boolean);
    return { ...base, feedbackId: f.id, text: f.text, status: 'carried', fromSection: p.from, toSection: p.to, confirm: p.needsReview, sectionChanged: p.status === 'changed',
      reason: `the section was matched by its content${how.length ? ` (${how.join(', ')})` : ''}${p.needsReview ? '; the match is doubtful and needs a person to confirm it' : ''}` };
  });
}
