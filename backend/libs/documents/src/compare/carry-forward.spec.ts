/**
 * @file    carry-forward.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the carry-forward of feedback: feedback follows its section to the matched section of the new version, the unmatched is flagged for a person and never dropped, and every item says it came from the earlier version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-CMP01-004
 * @ac       AC-CMP-14, AC-CMP-15, AC-CMP-16, AC-CMP-17
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-004-BE-02
 */

import { carryForward } from './carry-forward';
import type { SectionPair, SectionRef } from './match-sections';

const ref = (id: string, title: string, number: string | null): SectionRef => ({ id, number, title, level: 1, page: 1 });
const pair = (from: SectionRef | null, to: SectionRef | null, extra: Partial<SectionPair> = {}): SectionPair =>
  ({ status: !from ? 'added' : !to ? 'removed' : 'unchanged', from, to, score: 1, needsReview: false, moved: false, renumbered: false, retitled: false, changes: [], ...extra });
const F = (id: string, sectionId: string | null) => ({ id, sectionId, text: `note ${id}` });

describe('carryForward (US-CMP01-004)', () => {
  const pairs = [
    pair(ref('s1', 'Fees', '1'), ref('s2', 'Fees', '2'), { status: 'changed', moved: true, renumbered: true }),
    pair(ref('s2', 'Warranty', '2'), null),
    pair(ref('s3', 'Terms', '3'), ref('s1', 'Terms', '1'), { needsReview: true, score: 0.6, status: 'changed' }),
    pair(null, ref('s3', 'New', '3')),
  ];
  it('moves feedback to the section that was matched by content, whatever its number or place now (AC-CMP-14, AC-CMP-17)', () => {
    const [c] = carryForward([F('a', 's1')], pairs, 1, 2);
    expect(c).toMatchObject({ status: 'carried', feedbackId: 'a', text: 'note a', toSection: { id: 's2', number: '2' }, fromSection: { id: 's1', number: '1' }, sectionChanged: true, confirm: false });
    expect(c.reason).toMatch(/matched by its content \(moved, renumbered\)/);
  });
  it('flags feedback of a removed or unknown section or of no section for a person, and never drops it (AC-CMP-15)', () => {
    const r = carryForward([F('a', 's2'), F('b', 'zz'), F('c', null)], pairs, 1, 2);
    expect(r).toHaveLength(3);
    expect(r.map((x) => x.status)).toEqual(['needs_decision', 'needs_decision', 'needs_decision']);
    expect(r[0]).toMatchObject({ toSection: null, fromSection: { title: 'Warranty' } });
    expect(r.map((x) => x.reason)).toEqual([expect.stringMatching(/removed/), expect.stringMatching(/not a section of the earlier version/), expect.stringMatching(/not tied to a section/)]);
  });
  it('shows on every item that it came from the earlier version (AC-CMP-16)', () => {
    for (const c of carryForward([F('a', 's1'), F('b', 's2'), F('c', null)], pairs, 3, 5)) expect(c).toMatchObject({ cameFromVersion: 3, carriedToVersion: 5 });
  });
  it('carries a doubtful match but asks a person to confirm it', () => {
    const [c] = carryForward([F('a', 's3')], pairs, 1, 2);
    expect(c).toMatchObject({ status: 'carried', confirm: true });
    expect(c.reason).toMatch(/doubtful/);
  });
  it('flags everything when the versions have no headings, and gives nothing for no feedback', () => {
    expect(carryForward([F('a', 's1')], [], 1, 2)[0]).toMatchObject({ status: 'needs_decision', reason: expect.stringMatching(/no headings/) });
    expect(carryForward([], pairs, 1, 2)).toEqual([]);
  });
  it('does not mark an unchanged section as changed', () => {
    const [c] = carryForward([F('a', 's1')], [pair(ref('s1', 'Fees', '1'), ref('s1', 'Fees', '1'))], 1, 2);
    expect(c).toMatchObject({ status: 'carried', sectionChanged: false, confirm: false });
  });
});
