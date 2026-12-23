/**
 * @file    change-summary.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the summary of the changes: every statement points at real changes or sections, the summary is marked machine-written, statements nothing supports are left out, and a model that fails does not stop the comparison.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-CMP01-003
 * @ac       AC-CMP-10, AC-CMP-11, AC-CMP-12, AC-CMP-13
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-003-BE-03
 */

import type { Change } from './compare-units';
import { briefOf, summarised, supported } from './change-summary';
import type { SectionPair } from './match-sections';
import { StandInChangeSummaryModel } from './summary-model';
import type { ChangeSummaryModelPort } from './summary-model';

const BOX = { x: 0, y: 0, width: 1, height: 1 };
const place = (text: string, page = 1, section: string | null = 'Fees') => ({ ref: `p${page}b1`, page, section, bbox: BOX, text });
const added: Change = { kind: 'added', from: null, to: place('Late fee is five percent.'), similarity: null, segments: [] };
const deleted: Change = { kind: 'deleted', from: place('Warranty is twelve months.', 2, 'Warranty'), to: null, similarity: null, segments: [] };
const changed: Change = { kind: 'changed', from: place('Notice is thirty days.', 3, 'Terms'), to: place('Notice is sixty days.', 3, 'Terms'), similarity: 0.8, segments: [] };
const ref = (id: string, title: string, number: string | null = null) => ({ id, number, title, level: 1, page: 1 });
const pair = (status: SectionPair['status'], title: string, changes: Change[], extra: Partial<SectionPair> = {}): SectionPair =>
  ({ status, from: status === 'added' ? null : ref('a', title, '1'), to: status === 'removed' ? null : ref('b', title, '1'), score: 1, needsReview: false, moved: false, renumbered: false, retitled: false, changes, ...extra });
const NOW = new Date('2026-12-23T10:00:00Z');

describe('change summary (US-CMP01-003)', () => {
  it('the stand-in model writes statements that each point at real changes or sections (AC-CMP-10)', async () => {
    const sections = [pair('changed', 'Terms', [changed]), pair('removed', 'Warranty', [deleted]), pair('added', 'Fees', [added])];
    const s = await summarised(new StandInChangeSummaryModel(), [added, deleted, changed], sections, null, NOW);
    expect(s!.statements.length).toBeGreaterThanOrEqual(3);
    expect(s!.statements[0].text).toMatch(/3 changes were found: 1 added, 1 deleted, 1 changed/);
    expect(s!.statements.some((x) => /Warranty.*removed/.test(x.text))).toBe(true);
    for (const x of s!.statements) expect(x.changeIds.length + x.sectionIds.length).toBeGreaterThan(0);
    expect(s!.dropped).toBe(0);
  });
  it('marks the summary machine-written until a person approves it (AC-CMP-12)', async () => {
    const s = await summarised(new StandInChangeSummaryModel(), [added], [], null, NOW);
    expect(s).toMatchObject({ status: 'machine_written', approvedBy: null, approvedAt: null, model: 'stand-in-change-summary-1', generatedAt: NOW.toISOString() });
    expect(s!.note).toMatch(/not yet checked by a person/);
    expect(s!.statements[1].text).toMatch(/On page 1/);
  });
  it('leaves out statements nothing supports and counts them (AC-CMP-11)', () => {
    const r = supported([
      { text: 'Fine.', changeIds: [0], sectionIds: [] },
      { text: 'Points nowhere.', changeIds: [], sectionIds: [] },
      { text: 'Change that is not there.', changeIds: [5], sectionIds: [] },
      { text: 'Section that is not there.', changeIds: [0], sectionIds: [2] },
      { text: '   ', changeIds: [0], sectionIds: [] },
      { text: 'Bad number.', changeIds: [-1], sectionIds: [] },
    ], 2, 2);
    expect(r.kept.map((x) => x.text)).toEqual(['Fine.']);
    expect(r.dropped).toBe(5);
  });
  it('gives no summary when there is no change, no model, or the model fails (AC-CMP-13)', async () => {
    expect(await summarised(new StandInChangeSummaryModel(), [], [], null, NOW)).toBeNull();
    expect(await summarised(undefined, [added], [], null, NOW)).toBeNull();
    const broken: ChangeSummaryModelPort = { id: 'x', summarize: async () => { throw new Error('down'); } };
    expect(await summarised(broken, [added], [], null, NOW)).toBeNull();
  });
  it('keeps the model to twelve statements and cuts long text', async () => {
    const many: ChangeSummaryModelPort = { id: 'x', summarize: async () => ({ statements: Array.from({ length: 20 }, () => ({ text: 'y'.repeat(900), changeIds: [0], sectionIds: [] })) }) };
    const s = await summarised(many, [added], [], null, NOW);
    expect(s!.statements).toHaveLength(12);
    expect(s!.statements[0].text).toHaveLength(400);
  });
  it('numbers the changes and sections for the model and links each section to its changes', () => {
    const b = briefOf([added, changed], [pair('changed', 'Terms', [changed])]);
    expect(b.changes.map((c) => c.id)).toEqual([0, 1]);
    expect(b.sections[0]).toMatchObject({ id: 0, status: 'changed', title: 'Terms', changeIds: [1] });
  });
  it('mentions a moved or renumbered section even when its text did not change', async () => {
    const s = await summarised(new StandInChangeSummaryModel(), [added], [pair('unchanged', 'Fees', [], { moved: true, renumbered: true })], null, NOW);
    expect(s!.statements.some((x) => /moved and was renumbered/.test(x.text))).toBe(true);
  });
});
