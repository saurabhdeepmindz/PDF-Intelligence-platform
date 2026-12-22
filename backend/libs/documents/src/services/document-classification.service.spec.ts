/**
 * @file    document-classification.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of document classification (US-INS01-001): the type with a confidence, unclassified with a flag for review, the tenant's own types, wrong input, and the queued request.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-02
 */


import { StandInClassifier } from '../insights/classification-model';
import type { ClassifierPort } from '../insights/classification-model';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { ADMIN, OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { DocumentClassificationService } from './document-classification.service';

const INVOICE = [{ items: [{ x: 72, y: 715, text: 'Tax Invoice', size: 22, font: 'F2' }, body(680, 'Invoice number 4471 for the supply of goods. Amount due on this invoice is 1200.'), body(660, 'Please pay the invoice total by the due date. Bill to: Asha Rao.'), body(640, 'Payment terms: invoice payable within 30 days.')] }];
const TYPES = 'invoice:finance,contract:legal,resume:hr';
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

async function setup(pages = INVOICE, model: ClassifierPort = new StandInClassifier()) {
  const s = await build(pages as never);
  const written: Record<string, unknown>[] = [];
  const ops = new InMemoryOperations();
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const svc = new DocumentClassificationService(s.layout, model, ops, s.docs as never, { statusOf: async () => 'active' }, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, idempotency as never);
  return { s, svc, ops, written };
}

describe('DocumentClassificationService (US-INS01-001)', () => {
  it('chooses the type of the document from the tenant\'s types with a confidence and the others as alternatives (AC-INS-01, AC-INS-02)', async () => {
    const t = await setup();
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    expect(r).toMatchObject({ documentId: t.s.id, model: 'stand-in-classifier-1', minConfidence: 0.6 });
    expect(r.classification).toMatchObject({ status: 'classified', type: 'invoice', category: 'finance', needsReview: false, reason: null, generatedBy: 'ai' });
    expect(r.classification.confidence).toBeGreaterThanOrEqual(0.6);
    expect(r.classification.confidence).toBeLessThanOrEqual(0.95);
    expect(r.classification.generatedAt).toBeInstanceOf(Date);
  });
  it('writes who, what and the result in the audit trail, with no text of the document (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    const e = t.written.find((x) => x.action === 'document.classified');
    expect(e).toMatchObject({ result: 'success', tenantId: TA.tenantId, targetId: t.s.id, detail: { operation: 'insights', status: 'classified', types: 3 } });
    expect(JSON.stringify(e)).not.toMatch(/Asha|Payment terms/);
  });
  it('calls a document that fits none of the types unclassified and flags it for review (AC-INS-03)', async () => {
    const t = await setup([{ items: [body(700, 'The weather was mild and the garden was green all week.')] }] as never);
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    expect(r.classification).toMatchObject({ status: 'unclassified', type: null, category: null, confidence: 0, needsReview: true, reason: 'the document fits none of the defined types' });
  });
  it('calls a document below the limit unclassified, gives the best types, and the limit can be set (AC-INS-03)', async () => {
    const t = await setup([{ items: [body(700, 'This invoice is also a contract for the supply of goods; the contract is signed.'), body(680, 'The contract and the invoice are attached.')] }] as never);
    const strict = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES, min_confidence: '95' });
    expect(strict.classification.status).toBe('unclassified');
    expect(strict.classification).toMatchObject({ needsReview: true });
    expect(strict.classification.reason).toMatch(/below the limit of 95%/);
    expect(strict.classification.alternatives.length).toBeGreaterThanOrEqual(2);
    const loose = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES, min_confidence: '0' });
    expect(loose.classification.status).toBe('classified');
  });
  it('uses the words the tenant gives for a type, not only its name (AC-INS-01)', async () => {
    const t = await setup([{ items: [body(700, 'Bill of supply with quantity, rate and total payable.')] }] as never);
    const none = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: 'receipt' });
    expect(none.classification.status).toBe('unclassified');
    const model = new StandInClassifier();
    const r = await model.classify({ types: [{ name: 'receipt', category: null, keywords: ['bill of supply'] }], text: 'Bill of supply with total payable.', firstLines: [] });
    expect(r.scores[0]).toMatchObject({ type: 'receipt' });
    expect(r.scores[0].confidence).toBeGreaterThan(0);
  });
  it('says so when the model fails or the document has no text, and never stops the answer (AC-INS-03)', async () => {
    const down: ClassifierPort = { id: 'broken', classify: async () => { throw new Error('the provider is not available'); } };
    const t = await setup(INVOICE, down);
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    expect(r.classification).toMatchObject({ status: 'unclassified', needsReview: true, reason: 'the model could not answer: the provider is not available' });
    const empty = await setup([{ items: [] }] as never);
    const e = await empty.svc.getContentInsights(TA, { document_id: empty.s.id }, { types: TYPES });
    expect(e.classification).toMatchObject({ status: 'unclassified', reason: 'the document has no readable text to classify' });
  });
  it('refuses missing, repeated or wrong types and a wrong limit with the field named, and records the refusal (AC-SEC-INS-02)', async () => {
    const t = await setup();
    const ask = (q: Record<string, string>) => fieldsOf(t.svc.getContentInsights(TA, { document_id: t.s.id }, q));
    expect(await ask({})).toEqual(['types: name the types of documents to choose from, for example types=invoice:finance,contract']);
    expect(await ask({ types: 'invoice,Invoice' })).toEqual(['types: the type "Invoice" is named twice']);
    expect(await ask({ types: 'a<b' })).toEqual(['types[0].name: give a name of 1 to 48 letters, digits, spaces or - _ / & .']);
    expect(await ask({ types: Array.from({ length: 21 }, (_, i) => `t${i}`).join(',') })).toEqual(['types: name at most 20 types']);
    expect(await code(t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: 'invoice', min_confidence: '101' }))).toBe('VALIDATION_FAILED');
    expect(await code(t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: 'invoice', extra: '1' }))).toBe('VALIDATION_FAILED');
    expect(t.written.filter((x) => x.action === 'document.refused').length).toBeGreaterThanOrEqual(3);
  });
  it('gives another tenant\'s document and a caller without the role the standard refusal (AC-SEC-INS-01)', async () => {
    const t = await setup();
    expect(await code(t.svc.getContentInsights(OTHER, { document_id: t.s.id }, { types: TYPES }))).toBe('NOT_FOUND');
    expect(await code(t.svc.getContentInsights({ ...TA, role: 'A9' }, { document_id: t.s.id }, { types: TYPES }))).toBe('FORBIDDEN');
    expect(await code(t.svc.getContentInsights(ADMIN, { document_id: t.s.id }, { types: TYPES }))).not.toBe('OK');
  });
  it('queues a request with the tenant\'s types and keeps no text (API-CNT-10, AC-INS-04, AC-SEC-INS-04)', async () => {
    const t = await setup();
    const r = await t.svc.createInsightRequest(TA, t.s.id, { tasks: ['classification', 'classification'], types: [{ name: 'invoice', category: 'finance', keywords: ['bill'] }, { name: 'contract' }], min_confidence: 70 });
    expect(r.tasks).toEqual(['classification']);
    expect(t.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'insight', sourceIds: [t.s.id], state: 'queued', tenantId: TA.tenantId, params: { tasks: ['classification'], min_confidence: 70 } });
    expect(t.ops.rows[0].params.types).toEqual([{ name: 'invoice', category: 'finance', keywords: ['bill'] }, { name: 'contract', category: null, keywords: [] }]);
    expect(t.written.at(-1)).toMatchObject({ action: 'document.insight_requested', result: 'success', detail: { tasks: ['classification'], types: 2 } });
  });
  it('gives the first answer to a repeat with the same key (AC-INS-04)', async () => {
    const t = await setup();
    const body1 = { tasks: ['classification'], types: [{ name: 'invoice' }] };
    const a = await t.svc.createInsightRequest(TA, t.s.id, body1, 'k1');
    const b = await t.svc.createInsightRequest(TA, t.s.id, body1, 'k1');
    expect(b.jobId).toBe(a.jobId);
    expect(t.ops.rows).toHaveLength(1);
  });
  it('refuses a request with a wrong body, another tenant\'s document or no right, and queues nothing (AC-SEC-INS-01, AC-SEC-INS-02)', async () => {
    const t = await setup();
    const ask = (b: unknown) => fieldsOf(t.svc.createInsightRequest(TA, t.s.id, b));
    expect(await ask({ types: [{ name: 'a' }] })).toEqual(['tasks: give a list of tasks; available now: classification']);
    expect(await ask({ tasks: ['summary'], types: [{ name: 'a' }] })).toEqual(['tasks[0]: this task is not available yet; available now: classification']);
    expect(await ask({ tasks: ['classification'] })).toEqual(['types: name the types of documents to choose from (a list of {name, category, keywords})']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a', color: 'x' }] })).toEqual(['types[0].color: this field is not part of the contract']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], min_confidence: 120 })).toEqual(['min_confidence: give a whole number from 0 to 100 (percent)']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], other: 1 })).toEqual(['other: this field is not part of the contract']);
    expect(await ask('text')).toEqual(['body: send an object with tasks and types']);
    expect(await code(t.svc.createInsightRequest(OTHER, t.s.id, { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('NOT_FOUND');
    expect(await code(t.svc.createInsightRequest({ ...TA, role: 'A9' }, t.s.id, { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('FORBIDDEN');
    expect(await code(t.svc.createInsightRequest(TA, 'not-an-id', { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('NOT_FOUND');
    expect(t.ops.rows).toHaveLength(0);
    expect(t.written.filter((x) => x.action === 'document.refused').length).toBe(10);
  });
});
