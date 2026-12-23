/**
 * @file    collection-chat.service.spec.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Tests of the questions across collections (US-SRC01-005): answers with sources from the collections only, follow-up questions, no answer when nothing is found, the tenant wall and the audit record.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-005
 * @ac       AC-SRC-20, AC-SRC-21, AC-SRC-22, AC-SRC-23, AC-SRC-24, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
 * @contract API-SRC-02
 * @subtask  ST-SRC01-005-BE-03
 */


import { StandInQuestionModel } from '../insights/question-model';
import type { QuestionModelPort } from '../insights/question-model';
import { MemoryCollections } from '../testing/memory-collections';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { CollectionChatService, NOT_THERE } from './collection-chat.service';
import { FullTextSearchService } from './full-text-search.service';

const NOPE = '99999999-9999-4999-8999-999999999999';
const TEXTS: Record<string, string> = {
  '1': 'The late payment fee is five percent of the invoice. Termination needs thirty days notice.',
  '2': 'The warranty period is twelve months from delivery.',
  '3': 'The tenant of the building pays the rent every month.',
};
const sec = (n: string) => ({ sectionId: `s${n}`, number: '1', title: 'Terms', heading: null, blocks: [{ blockId: `b${n}`, type: 'paragraph', page: 2, text: TEXTS[n], bbox: { x: 0, y: 0, width: 1, height: 1 } }] });

function rig(model: QuestionModelPort = new StandInQuestionModel()) {
  const repo = new MemoryCollections();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const ids = ['1', '2', '3'].map((n) => `${n.repeat(8)}-${n.repeat(4)}-4${n.repeat(3)}-8${n.repeat(3)}-${n.repeat(12)}`);
  const rows = new Map(ids.map((id, i) => [id, { id, tenantId: TA.tenantId, title: `Doc ${i + 1}`, tags: [], status: 'Completed', version: 1, contentHash: id, createdAt: new Date(`2026-12-0${i + 1}T10:00:00Z`) }]));
  const search = new FullTextSearchService({ list: async () => ({ items: [...rows.values()] }), find: async (t: string, id: string) => (rows.get(id)?.tenantId === t ? rows.get(id) : undefined) } as never,
    { getContentStructure: async (_c: unknown, p: { document_id: string }) => ({ document: { sections: [sec(p.document_id.slice(0, 1))] } }) } as never, audit, undefined, undefined, repo);
  return { repo, written, ids, svc: new CollectionChatService(search, model, audit) };
}
async function collect(r: ReturnType<typeof rig>, docs: number[]) {
  const c = await r.repo.create(TA.tenantId, { name: `c${Math.random()}`, description: null, createdBy: 'u' });
  for (const i of docs) await r.repo.addDocument(TA.tenantId, c.id, r.ids[i], 'u');
  return c.id;
}
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('CollectionChatService (US-SRC01-005)', () => {
  it('answers from the collection with the document, page and sentence as source (AC-SRC-20, AC-SRC-21)', async () => {
    const r = rig();
    const c = await collect(r, [0, 1]);
    const a = await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    expect(a.answered).toBe(true);
    expect(a.answer).toMatch(/five percent/);
    expect(a.sources[0]).toMatchObject({ documentId: r.ids[0], title: 'Doc 1', page: 2, blockId: 'b1' });
    expect(a.sources[0].text).toMatch(/five percent/);
    expect(a.model).toBe('stand-in-questions-1');
    expect(a.grounding.dropped).toBe(0);
  });
  it('answers only from documents of the chosen collections (AC-SRC-20)', async () => {
    const r = rig();
    const c = await collect(r, [1]);
    const a = await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    expect(a).toMatchObject({ answered: false, answer: null, reason: NOT_THERE, sources: [] });
  });
  it('says so when nothing answers and never invents an answer (AC-SRC-22)', async () => {
    const r = rig();
    const c = await collect(r, [0, 1, 2]);
    const a = await r.svc.askCollection(TA, { question: 'Which elephants live in Kerala forests?', collection_ids: [c] });
    expect(a).toMatchObject({ answered: false, answer: null, needsReview: true, confidence: 0 });
  });
  it('drops an answer with no source that ties to the text (AC-SRC-22)', async () => {
    const liar: QuestionModelPort = { id: 'liar', answer: async (i) => ({ answered: true, answer: 'Ten percent.', confidence: 0.9, evidence: [{ passageId: i.passages[0].id, text: 'Ten percent is due.', start: 0, end: 19 }] }) };
    const r = rig(liar);
    const c = await collect(r, [0]);
    const a = await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    expect(a).toMatchObject({ answered: false, answer: null, sources: [] });
    expect(a.grounding.dropped).toBe(1);
  });
  it('says the model failed instead of failing the call (AC-SRC-22)', async () => {
    const r = rig({ id: 'down', answer: async () => { throw new Error('gateway down'); } });
    const c = await collect(r, [0]);
    const a = await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    expect(a.answered).toBe(false);
    expect(a.note).toMatch(/gateway down/);
  });
  it('flags a low confidence answer for review (AC-SRC-21)', async () => {
    const low: QuestionModelPort = { id: 'low', answer: async (i) => ({ answered: true, answer: i.passages[0].text.slice(0, 20), confidence: 0.3, evidence: [{ passageId: i.passages[0].id, text: i.passages[0].text.slice(0, 20), start: 0, end: 20 }] }) };
    const r = rig(low);
    const c = await collect(r, [0]);
    expect((await r.svc.askCollection(TA, { question: 'late payment fee invoice', collection_ids: [c] })).needsReview).toBe(true);
  });
  it('reads a follow-up question together with the one before (AC-SRC-23)', async () => {
    const r = rig();
    const c = await collect(r, [0, 1]);
    const first = await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    const next = await r.svc.askCollection(TA, { question: 'and the termination notice?', collection_ids: [c], history: [{ question: 'What is the late payment fee?', answer: first.answer }] });
    expect(next.followUp).toBe(true);
    expect(next.searchedAs).toMatch(/late payment fee.*termination/);
    const alone = await r.svc.askCollection(TA, { question: 'What is the warranty period of delivery?', collection_ids: [c], history: [{ question: 'x', answer: null }] });
    expect(alone.followUp).toBe(false);
    expect(alone.searchedAs).toBe('What is the warranty period of delivery?');
  });
  it('does not find a collection of another tenant or one not there (AC-SEC-SRC-01)', async () => {
    const r = rig();
    const o = await r.repo.create(OTHER.tenantId, { name: 'A', description: null, createdBy: 'u' });
    expect(await code(r.svc.askCollection(TA, { question: 'late payment fee', collection_ids: [o.id] }))).toBe('COLLECTION_NOT_FOUND');
    expect(await code(r.svc.askCollection(TA, { question: 'late payment fee', collection_ids: [NOPE] }))).toBe('COLLECTION_NOT_FOUND');
  });
  it('refuses a body outside the contract with the field named (AC-SEC-SRC-02)', async () => {
    const r = rig();
    const c = await collect(r, [0]);
    expect((await fieldsOf(r.svc.askCollection(TA, null))).length).toBe(1);
    expect(await fieldsOf(r.svc.askCollection(TA, { collection_ids: [c] }))).toEqual([expect.stringMatching(/^question:/)]);
    expect(await fieldsOf(r.svc.askCollection(TA, { question: 'late fee', collection_ids: [] }))).toEqual([expect.stringMatching(/^collection_ids:/)]);
    expect(await fieldsOf(r.svc.askCollection(TA, { question: 'late fee', collection_ids: [c], extra: 1 }))).toEqual(['extra: this field is not part of the contract']);
    expect(await fieldsOf(r.svc.askCollection(TA, { question: 'late fee', collection_ids: [c], history: Array.from({ length: 11 }, () => ({ question: 'a', answer: null })) }))).toEqual([expect.stringMatching(/^history:/)]);
    expect((await fieldsOf(r.svc.askCollection(TA, { question: 'the of and', collection_ids: [c] }))).length).toBe(1);
  });
  it('records digests and counts and never the question or the answer (AC-SEC-SRC-04)', async () => {
    const r = rig();
    const c = await collect(r, [0]);
    await r.svc.askCollection(TA, { question: 'What is the late payment fee?', collection_ids: [c] });
    const e = r.written.find((w) => w.action === 'search.asked')!;
    expect(e).toMatchObject({ tenantId: TA.tenantId, actorId: TA.userId, result: 'success' });
    expect(JSON.stringify(r.written)).not.toMatch(/late payment|five percent/i);
    await code(r.svc.askCollection(TA, { collection_ids: [c] }));
    expect(r.written.at(-1)).toMatchObject({ result: 'refused', detail: { code: 'VALIDATION_FAILED' } });
  });
});
