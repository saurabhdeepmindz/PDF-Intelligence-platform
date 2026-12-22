/**
 * @file    feedback-analytics.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the feedback analytics (US-INS01-009): the mood of each comment, the themes with counts and examples, the link back to the part of the document, only the caller's own tenant, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-INS01-009
 * @ac       AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-13
 * @subtask  ST-INS01-009-BE-02
 */


import type { FeedbackModelPort } from '../insights/feedback-model';
import { StandInFeedbackModel } from '../insights/feedback-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { FeedbackAnalyticsService } from './feedback-analytics.service';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';

const PAGES = [{ items: [body(720, 'The supplier shall deliver the goods within thirty days of the order date.'), body(700, 'Payment is due within forty five days of the invoice.')] }];
async function setup(model: FeedbackModelPort = new StandInFeedbackModel()) {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const blocks = (await structure.getContentStructure(TA, { document_id: s.id }, {})).document.sections.flatMap((x) => x.blocks);
  return { s, written, blocks, svc: new FeedbackAnalyticsService(model, s.layout, structure, audit) };
}
const run = (t: Awaited<ReturnType<typeof setup>>, input: unknown) => t.svc.analyseFeedback(TA, { document_id: t.s.id }, input);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));
const COMMENTS = [
  { id: 'c1', text: 'The payment terms are clear and helpful.' },
  { id: 'c2', text: 'The payment schedule is confusing and unclear.' },
  { id: 'c3', text: 'Payment deadline is not clear to me.' },
  { id: 'c4', text: 'The delivery period is good.' },
  { id: 'c5', text: 'Nothing else.' },
];

describe('FeedbackAnalyticsService (US-INS01-009)', () => {
  it('gives the mood of the feedback in total and for each comment (AC-INS-36, AC-INS-37)', async () => {
    const r = await run(await setup(), { comments: COMMENTS });
    expect(r).toMatchObject({ total: 5, generatedBy: 'ai', model: 'stand-in-feedback-1', note: null });
    expect(r.comments.map((c) => [c.id, c.mood])).toEqual([['c1', 'positive'], ['c2', 'negative'], ['c3', 'negative'], ['c4', 'positive'], ['c5', 'neutral']]);
    expect(r.sentiment.counts).toEqual({ positive: 2, neutral: 1, negative: 2 });
    expect(r.summary).toMatch(/^5 comments: 2 positive, 1 neutral and 2 negative/);
  });
  it('groups the comments into themes with their number, mood and a few examples (AC-INS-37, AC-INS-38)', async () => {
    const r = await run(await setup(), { comments: COMMENTS, examples: 2 });
    const pay = r.themes.find((x) => x.label === 'payment')!;
    expect(pay).toMatchObject({ count: 3, commentIds: ['c1', 'c2', 'c3'], moods: { positive: 1, neutral: 0, negative: 2 } });
    expect(pay.examples).toEqual([{ id: 'c1', text: COMMENTS[0].text }, { id: 'c2', text: COMMENTS[1].text }]);
    expect(r.themes.at(-1)!.label).toBe('other');
    expect(r.themes.reduce((a, x) => a + x.count, 0)).toBe(5);
    expect(r.summary).toMatch(/most common theme is "payment" with 3 comments/);
  });
  it('limits the themes asked for (AC-INS-38)', async () => {
    const many = ['alpha beta', 'alpha beta', 'gamma delta', 'gamma delta', 'omega sigma', 'omega sigma'].map((text, i) => ({ id: `m${i}`, text }));
    const r = await run(await setup(), { comments: many, max_themes: 2 });
    expect(r.themes.filter((x) => x.label !== 'other')).toHaveLength(2);
  });
  it('links each comment and theme back to the part of the document it refers to (AC-INS-39)', async () => {
    const t = await setup();
    const b = t.blocks[0];
    const r = await run(t, { comments: [{ id: 'a', text: 'The payment terms are clear.', block_id: b.blockId }, { id: 'b', text: 'The payment terms are vague.', page: 1 }, { id: 'c', text: 'Nothing.' }] });
    expect(r.comments[0]).toMatchObject({ page: b.page, blockId: b.blockId, bbox: b.bbox });
    expect('sectionId' in r.comments[0]).toBe(true);
    expect(r.comments[1]).toMatchObject({ page: 1, blockId: null, bbox: null });
    expect(r.comments[2]).toMatchObject({ page: null, blockId: null });
    const pay = r.themes.find((x) => x.label === 'payment')!;
    expect(pay.refersTo).toHaveLength(2);
    expect(pay.refersTo[0].blockId).toBe(b.blockId);
  });
  it('refuses a block that is not part of the document (AC-INS-39)', async () => {
    expect(await fieldsOf(run(await setup(), { comments: [{ id: 'a', text: 'ok fine', block_id: 'nope' }] }))).toEqual(['comments[0].block_id: this block is not part of the document']);
  });
  it('covers only the document of the tenant of the caller (AC-INS-40, AC-SEC-INS-01)', async () => {
    const t = await setup();
    expect(await code(t.svc.analyseFeedback(OTHER, { document_id: t.s.id }, { comments: COMMENTS }))).toBe('NOT_FOUND');
    expect(await code(t.svc.analyseFeedback(TA, { document_id: 'nope' }, { comments: COMMENTS }))).not.toBe('');
  });
  it('drops what the model invents and says so, and says so when it fails (AC-INS-38)', async () => {
    const liar: FeedbackModelPort = { id: 'liar', analyse: async () => ({ moods: [{ id: 'c1', mood: 'positive', score: 3 }, { id: 'zz', mood: 'negative', score: -1 }], themes: [{ label: 'x', commentIds: ['c1', 'zz', 'c1'] }, { label: 'y', commentIds: ['zz'] }] }) };
    const r = await run(await setup(liar), { comments: COMMENTS });
    expect(r.themes).toHaveLength(1);
    expect(r.themes[0]).toMatchObject({ label: 'x', commentIds: ['c1'] });
    expect(r.comments[0].score).toBe(1);
    expect(r.grounding.dropped).toBeGreaterThan(0);
    expect(r.note).toBe('some comments were not placed in a theme by the model');
    const down = await run(await setup({ id: 'broken', analyse: async () => { throw new Error('the provider is not available'); } }), { comments: COMMENTS });
    expect(down).toMatchObject({ themes: [], comments: [], note: 'the model could not analyse the feedback: the provider is not available' });
  });
  it('records the analysis for audit as counts, never as text (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await run(t, { comments: COMMENTS });
    expect(t.written.at(-1)).toMatchObject({ action: 'document.feedback_analysed', actorId: TA.userId, tenantId: TA.tenantId, result: 'success', detail: { operation: 'feedback', model: 'stand-in-feedback-1', comments: 5, negative: 2 } });
    expect(JSON.stringify(t.written)).not.toMatch(/payment|clear|confusing/);
  });
  it('refuses a body outside the contract with the field named (AC-SEC-INS-02)', async () => {
    const t = await setup();
    expect(await fieldsOf(run(t, null))).toEqual(['body: send an object with comments']);
    expect(await fieldsOf(run(t, {}))).toEqual(['comments: give 1 to 500 comments']);
    expect(await fieldsOf(run(t, { comments: [] }))).toEqual(['comments: give 1 to 500 comments']);
    expect(await fieldsOf(run(t, { comments: Array.from({ length: 501 }, (_, i) => ({ id: `i${i}`, text: 'x' })) }))).toEqual(['comments: give 1 to 500 comments']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a b', text: 'x' }] }))).toEqual(['comments[0].id: give an identifier of 1 to 64 letters, digits or . _ : -']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x' }, { id: 'a', text: 'y' }] }))).toEqual(['comments[1].id: this identifier is used twice']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: '  ' }] }))).toEqual(['comments[0].text: give a comment of 1 to 2000 characters']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x', page: 0 }] }))).toEqual(['comments[0].page: give a page number from 1']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x', who: 'me' }] }))).toEqual(['comments[0].who: this field is not part of the contract']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x' }], max_themes: 21 }))).toEqual(['max_themes: give a whole number from 1 to 20']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x' }], examples: 0 }))).toEqual(['examples: give a whole number from 1 to 5']);
    expect(await fieldsOf(run(t, { comments: [{ id: 'a', text: 'x' }], top: 3 }))).toEqual(['top: this field is not part of the contract']);
    expect(t.written.some((e) => (e as { action?: string }).action === 'document.refused')).toBe(true);
  });
});
