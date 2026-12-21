/**
 * @file    hybrid-structure.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the hybrid rule and AI approach. In plain words: rules first; the model only for doubtful blocks and within the limit; each heading records its origin; a failing or absent model leaves the rules result; the model is replaceable.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-004
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 * @contract API-CNT-06
 * @subtask  ST-STR01-004-BE-02
 */


import { laid } from '../testing/laid-pages';
import { detectHeadings } from './heading-hierarchy';
import { StandInStructureModel, applyVerdicts, doubtsOf, refine } from './hybrid-structure';
import type { Doubt, StructureModelPort, Verdict } from './hybrid-structure';

const PAGES = [laid(1, [['1 Scope', 'heading', 0.9], ['Overview', 'heading', 0.62], ['Some long sentence of the text.', 'paragraph', 0.9], ['Key Terms', 'paragraph', 0.45], ['A sentence that ends here.', 'paragraph', 0.45], ['Detail', 'heading', 0.5]])];
const rules = () => detectHeadings(PAGES);
const fixed = (v: Verdict[]): StructureModelPort => ({ id: 'fake', judge: async () => v });

describe('hybrid structure (US-STR01-004)', () => {
  it('uses the rules first and records that every heading came from them (AC-STR-13, AC-STR-15)', () => {
    expect(rules().headings.map((h) => [h.text, h.origin])).toEqual([['1 Scope', 'rules'], ['Overview', 'rules'], ['Detail', 'rules']]);
  });
  it('puts only doubtful blocks to the model: weak style-only headings and short unsure paragraphs (AC-STR-14)', () => {
    expect(doubtsOf(PAGES, rules()).map((d) => [d.text, d.role])).toEqual([['Overview', 'heading'], ['Key Terms', 'content'], ['Detail', 'heading']]);
  });
  it('lets the model promote a paragraph and reject a heading, and records the origin of each node', async () => {
    const r = await refine(PAGES, rules(), fixed([{ id: 'p1-b2', heading: false }, { id: 'p1-b4', heading: true, level: 5 }, { id: 'p1-b6', heading: true, level: 3 }]), 10);
    expect(r.found.headings.map((h) => [h.text, h.level, h.origin])).toEqual([['1 Scope', 1, 'rules'], ['Key Terms', 2, 'ai'], ['Detail', 3, 'ai']]);
    expect(r.ai).toEqual({ model: 'fake', asked: 3, changed: 2, skipped: 0, limit: 10, failed: null });
  });
  it('asks no more than the limit, the most doubtful first, and counts what it skipped (AC-STR-16)', async () => {
    const asked: Doubt[][] = [];
    const spy: StructureModelPort = { id: 'spy', judge: async (d) => { asked.push([...d]); return []; } };
    const r = await refine(PAGES, rules(), spy, 2);
    expect(asked[0].map((d) => d.text)).toEqual(['Key Terms', 'Detail']);
    expect(r.ai).toMatchObject({ asked: 2, skipped: 1, limit: 2 });
    const none = await refine(PAGES, rules(), spy, 0);
    expect(none.ai).toMatchObject({ asked: 0, skipped: 3 });
    expect(asked).toHaveLength(1);
  });
  it('keeps the rules result when there is no model, when nothing is doubtful, or when the model fails', async () => {
    const base = rules();
    expect((await refine(PAGES, base, null, 5)).found).toBe(base);
    const sure = detectHeadings([laid(1, [['1 A', 'heading', 0.9]])]);
    expect((await refine([laid(1, [['1 A', 'heading', 0.9]])], sure, fixed([]), 5)).ai.asked).toBe(0);
    const bad: StructureModelPort = { id: 'bad', judge: async () => { throw new Error('gateway down'); } };
    const r = await refine(PAGES, base, bad, 5);
    expect(r.found).toBe(base);
    expect(r.ai).toMatchObject({ failed: 'gateway down', changed: 0, asked: 3 });
  });
  it('ignores answers about blocks it did not ask about', async () => {
    const r = await refine(PAGES, rules(), fixed([{ id: 'p1-b3', heading: true }]), 5);
    expect(r.found.headings.map((h) => h.text)).toEqual(['1 Scope', 'Overview', 'Detail']);
  });
  it('turns a document back into one section when the model rejects every heading', () => {
    const only = [laid(1, [['Maybe', 'heading', 0.5], ['text here.', 'paragraph']])];
    const r = applyVerdicts(only, detectHeadings(only), [{ id: 'p1-b1', heading: false }]);
    expect(r).toMatchObject({ headings: [], single: true });
    expect(r.note).toMatch(/one section/);
  });
  it('has a stand-in model that can be replaced by any other that answers the same questions', async () => {
    const m = new StandInStructureModel();
    const v = await m.judge([{ id: 'a', text: 'Key Terms', page: 1, role: 'content', size: 11, confidence: 0.4 }, { id: 'b', text: 'it ends here.', page: 1, role: 'content', size: 11, confidence: 0.4 }, { id: 'c', text: 'lowercase start', page: 1, role: 'content', size: 11, confidence: 0.4 }]);
    expect(m.id).toBe('stand-in-structure-1');
    expect(v.map((x) => x.heading)).toEqual([true, false, false]);
  });
});
