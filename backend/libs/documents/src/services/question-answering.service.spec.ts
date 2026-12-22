/**
 * @file    question-answering.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the question answering (US-INS01-005): answers only from the document with their sources, the plain "not in the document" answer, the language, the audit without text, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-005
 * @ac       AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-12
 * @subtask  ST-INS01-005-BE-02
 */


import type { QuestionModelPort } from '../insights/question-model';
import { StandInQuestionModel } from '../insights/question-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { LargeDocumentService } from './large-document.service';
import { QuestionAnsweringService } from './question-answering.service';
import { StructuredOutputService } from './structured-output.service';

const PAGES = [
  { items: [
    body(720, 'The supplier shall deliver the goods within thirty days of the order date.'),
    body(700, 'Payment is due within forty five days of the invoice. Late payment carries interest at two percent.'),
    body(680, 'Either party may terminate this agreement with ninety days written notice.'),
  ] },
];
async function setup(model: QuestionModelPort = new StandInQuestionModel(), pages = PAGES) {
  const s = await build(pages as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  return { s, written, svc: new QuestionAnsweringService(model, s.layout, structure, audit) };
}
const ask = (t: Awaited<ReturnType<typeof setup>>, input: unknown) => t.svc.askDocument(TA, { document_id: t.s.id }, input);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('QuestionAnsweringService (US-INS01-005)', () => {
  it('answers a question in words from the document (AC-INS-19)', async () => {
    const r = await ask(await setup(), { question: 'Within how many days must the supplier deliver the goods?' });
    expect(r).toMatchObject({ answered: true, reason: null, generatedBy: 'ai', model: 'stand-in-questions-1', question: 'Within how many days must the supplier deliver the goods?' });
    expect(r.answer).toBe('The supplier shall deliver the goods within thirty days of the order date.');
    expect(r.confidence).toBeGreaterThan(0.6);
  });
  it('cites the page and the section each answer rests on (AC-INS-20)', async () => {
    const r = await ask(await setup(), { question: 'When may either party terminate the agreement?' });
    expect(r.answer).toMatch(/ninety days/);
    expect(r.sources).toHaveLength(1);
    expect(r.sources[0]).toMatchObject({ page: 1, text: r.answer });
    expect(r.sources[0].blockId).toMatch(/\S/);
    expect(r.sources[0].bbox.width).toBeGreaterThan(0);
    expect(r.sources[0].end - r.sources[0].start).toBe(r.answer!.length);
    expect('sectionId' in r.sources[0]).toBe(true);
  });
  it('says plainly that the answer is not there and never guesses (AC-INS-21)', async () => {
    const r = await ask(await setup(), { question: 'What is the colour of the moon?' });
    expect(r).toMatchObject({ answered: false, answer: null, reason: 'the document does not contain the answer to this question', confidence: 0, needsReview: true, sources: [] });
    expect((await ask(await setup(), { question: 'What is it?' })).answered).toBe(false);
  });
  it('gives no answer when the model answers without a source, drops sources outside the document, and says so when it fails (AC-INS-21)', async () => {
    const free: QuestionModelPort = { id: 'free', answer: async () => ({ answered: true, answer: 'Probably yes.', evidence: [], confidence: 0.9 }) };
    expect((await ask(await setup(free), { question: 'Is it so?' })).answered).toBe(false);
    const off: QuestionModelPort = { id: 'off', answer: async () => ({ answered: true, answer: 'x', evidence: [{ passageId: 'nope', text: 'x', start: 0, end: 1 }], confidence: 0.9 }) };
    expect((await ask(await setup(off), { question: 'Is it so?' })).sources).toEqual([]);
    const down = await ask(await setup({ id: 'broken', answer: async () => { throw new Error('the provider is not available'); } }), { question: 'Is it so?' });
    expect(down).toMatchObject({ answered: false, note: 'the model could not answer: the provider is not available' });
    expect((await ask(await setup(undefined, [{ items: [] }] as never), { question: 'Is it so?' })).note).toBe('there is no readable text in the document');
  });
  it('flags a weak answer for review and takes the language asked for (AC-INS-22)', async () => {
    const weak: QuestionModelPort = { id: 'weak', answer: async ({ passages }) => ({ answered: true, answer: 'a', evidence: [{ passageId: passages[0].id, text: passages[0].text.slice(0, 5), start: 0, end: 5 }], confidence: 0.4 }) };
    expect(await ask(await setup(weak), { question: 'Is it so?' })).toMatchObject({ answered: true, needsReview: true, confidence: 0.4 });
    const r = await ask(await setup(), { question: 'When may either party terminate the agreement?', language: 'hi' });
    expect(r).toMatchObject({ language: 'hi', note: 'the stand-in model answers in the language of the document' });
    expect((await ask(await setup(), { question: 'When may either party terminate the agreement?' })).language).toBeNull();
  });
  it('records the question and the answer for audit with the user and model, as digests and never as text (AC-INS-23, AC-SEC-INS-04)', async () => {
    const t = await setup();
    await ask(t, { question: 'When may either party terminate the agreement?' });
    const e = t.written.at(-1)!;
    expect(e).toMatchObject({ action: 'document.question_asked', actorId: TA.userId, tenantId: TA.tenantId, result: 'success', detail: { operation: 'question', model: 'stand-in-questions-1', answered: true, sources: 1, question_length: 46 } });
    expect((e.detail as Record<string, string>).question_digest).toMatch(/^[0-9a-f]{16}$/);
    expect((e.detail as Record<string, string>).answer_digest).toMatch(/^[0-9a-f]{16}$/);
    expect(JSON.stringify(t.written)).not.toMatch(/terminate|ninety|supplier/);
  });
  it('refuses another tenant and an unknown document (AC-SEC-INS-01)', async () => {
    const t = await setup();
    expect(await code(t.svc.askDocument(OTHER, { document_id: t.s.id }, { question: 'Is it so?' }))).toBe('NOT_FOUND');
    expect(await code(t.svc.askDocument(TA, { document_id: 'nope' }, { question: 'Is it so?' }))).not.toBe('');
  });
  it('refuses a body outside the contract with the field named (AC-SEC-INS-02)', async () => {
    const t = await setup();
    expect(await fieldsOf(ask(t, null))).toEqual(['body: send an object with a question']);
    expect(await fieldsOf(ask(t, {}))).toEqual(['question: give a question of 1 to 1000 characters']);
    expect(await fieldsOf(ask(t, { question: '   ' }))).toEqual(['question: give a question of 1 to 1000 characters']);
    expect(await fieldsOf(ask(t, { question: 'x'.repeat(1001) }))).toEqual(['question: give a question of 1 to 1000 characters']);
    expect(await fieldsOf(ask(t, { question: 'Is it so?', language: 'English' }))).toEqual(['language: give a language code such as en or hi']);
    expect(await fieldsOf(ask(t, { question: 'Is it so?', top: 3 }))).toEqual(['top: this field is not part of the contract']);
    expect(t.written.some((e) => (e as { action?: string }).action === 'document.refused')).toBe(true);
  });
});
