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
import { DocumentInsightsService } from './document-insights.service';
import { DocumentSummarisationService } from './document-summarisation.service';
import { StandInSummariser } from '../insights/summary-model';
import { StandInEntityExtractor } from '../insights/entity-model';
import { EntityExtractionService } from './entity-extraction.service';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';

const INVOICE = [{ items: [{ x: 72, y: 715, text: 'Tax Invoice', size: 22, font: 'F2' }, body(680, 'Invoice number 4471 for the supply of goods. Amount due on this invoice is 1200.'), body(660, 'Please pay the invoice total by the due date. Bill to: Asha Rao.'), body(640, 'Payment terms: invoice payable within 30 days.')] }];
const TYPES = 'invoice:finance,contract:legal,resume:hr';
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

async function setup(pages = INVOICE, model: ClassifierPort = new StandInClassifier()) {
  const s = await build(pages as never);
  const written: Record<string, unknown>[] = [];
  const ops = new InMemoryOperations();
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const svc = new DocumentInsightsService(s.layout, new DocumentClassificationService(model, audit), new DocumentSummarisationService(new StandInSummariser(), new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()))), new EntityExtractionService(new StandInEntityExtractor(), new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()))), ops, s.docs as never, { statusOf: async () => 'active' }, audit, idempotency as never);
  return { s, svc, ops, written };
}

describe('DocumentInsightsService (US-INS01-001)', () => {
  it('chooses the type of the document from the tenant\'s types with a confidence and the others as alternatives (AC-INS-01, AC-INS-02)', async () => {
    const t = await setup();
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    expect(r).toMatchObject({ documentId: t.s.id, tasks: ['classification'], summary: null });
    expect(r.classification).toMatchObject({ model: 'stand-in-classifier-1', minConfidence: 0.6 });
    expect(r.classification!.classification).toMatchObject({ status: 'classified', type: 'invoice', category: 'finance', needsReview: false, reason: null, generatedBy: 'ai' });
    expect(r.classification!.classification.confidence).toBeGreaterThanOrEqual(0.6);
    expect(r.classification!.classification.confidence).toBeLessThanOrEqual(0.95);
    expect(r.classification!.classification.generatedAt).toBeInstanceOf(Date);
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
    expect(r.classification!.classification).toMatchObject({ status: 'unclassified', type: null, category: null, confidence: 0, needsReview: true, reason: 'the document fits none of the defined types' });
  });
  it('calls a document below the limit unclassified, gives the best types, and the limit can be set (AC-INS-03)', async () => {
    const t = await setup([{ items: [body(700, 'This invoice is also a contract for the supply of goods; the contract is signed.'), body(680, 'The contract and the invoice are attached.')] }] as never);
    const strict = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES, min_confidence: '95' });
    expect(strict.classification!.classification.status).toBe('unclassified');
    expect(strict.classification!.classification).toMatchObject({ needsReview: true });
    expect(strict.classification!.classification.reason).toMatch(/below the limit of 95%/);
    expect(strict.classification!.classification.alternatives.length).toBeGreaterThanOrEqual(2);
    const loose = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES, min_confidence: '0' });
    expect(loose.classification!.classification.status).toBe('classified');
  });
  it('uses the words the tenant gives for a type, not only its name (AC-INS-01)', async () => {
    const t = await setup([{ items: [body(700, 'Bill of supply with quantity, rate and total payable.')] }] as never);
    const none = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: 'receipt' });
    expect(none.classification!.classification.status).toBe('unclassified');
    const model = new StandInClassifier();
    const r = await model.classify({ types: [{ name: 'receipt', category: null, keywords: ['bill of supply'] }], text: 'Bill of supply with total payable.', firstLines: [] });
    expect(r.scores[0]).toMatchObject({ type: 'receipt' });
    expect(r.scores[0].confidence).toBeGreaterThan(0);
  });
  it('says so when the model fails or the document has no text, and never stops the answer (AC-INS-03)', async () => {
    const down: ClassifierPort = { id: 'broken', classify: async () => { throw new Error('the provider is not available'); } };
    const t = await setup(INVOICE, down);
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { types: TYPES });
    expect(r.classification!.classification).toMatchObject({ status: 'unclassified', needsReview: true, reason: 'the model could not answer: the provider is not available' });
    const empty = await setup([{ items: [] }] as never);
    const e = await empty.svc.getContentInsights(TA, { document_id: empty.s.id }, { types: TYPES });
    expect(e.classification!.classification).toMatchObject({ status: 'unclassified', reason: 'the document has no readable text to classify' });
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
    expect(await ask({ types: [{ name: 'a' }] })).toEqual(['tasks: give a list of tasks; available now: classification, summary, entities, translation, key_points, rewrite']);
    expect(await ask({ tasks: ['feedback'], types: [{ name: 'a' }] })).toEqual(['tasks[0]: this task is not available yet; available now: classification, summary, entities, translation, key_points, rewrite']);
    expect(await ask({ tasks: ['classification'] })).toEqual(['types: name the types of documents to choose from (a list of {name, category, keywords})']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a', color: 'x' }] })).toEqual(['types[0].color: this field is not part of the contract']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], min_confidence: 120 })).toEqual(['min_confidence: give a whole number from 0 to 100 (percent)']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], other: 1 })).toEqual(['other: this field is not part of the contract']);
    expect(await ask('text')).toEqual(['body: send an object with tasks']);
    expect(await code(t.svc.createInsightRequest(OTHER, t.s.id, { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('NOT_FOUND');
    expect(await code(t.svc.createInsightRequest({ ...TA, role: 'A9' }, t.s.id, { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('FORBIDDEN');
    expect(await code(t.svc.createInsightRequest(TA, 'not-an-id', { tasks: ['classification'], types: [{ name: 'a' }] }))).toBe('NOT_FOUND');
    expect(t.ops.rows).toHaveLength(0);
    expect(t.written.filter((x) => x.action === 'document.refused').length).toBe(10);
  });
});

const H = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' });
const REPORT = [
  { items: [{ x: 72, y: 740, text: 'Quarterly Review', size: 24, font: 'F2' }, H(700, '1 Introduction'), body(670, 'The platform processed many documents during the quarter. Documents were sorted by type and checked by reviewers.'), body(650, 'Reviewers corrected the headings of several documents. The corrections were kept for later documents.')] },
  { items: [H(700, '2 Results'), body(670, 'The total cost of the quarter was 4200 and the risk of delay was judged low. Documents were processed faster than planned.'), body(650, 'The system uses a queue for each tenant. The interface keeps the model version of each result.')] },
];
const summaryOf = async (t: Awaited<ReturnType<typeof setup>>, q: Record<string, string> = {}) => (await t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary', ...q })).summary!;

describe('summarisation on the insights route (US-INS01-002)', () => {
  it('summarises the document with sentences taken from it, each pointing back to its page and section, marked as written by AI (AC-INS-05, AC-INS-07, AC-INS-08)', async () => {
    const t = await setup(REPORT as never);
    const r = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary' });
    expect(r).toMatchObject({ tasks: ['summary'], classification: null });
    const m = r.summary!;
    expect(m).toMatchObject({ scope: 'document', length: 'medium', audience: 'general', generatedBy: 'ai', model: 'stand-in-summariser-1', note: null, pages: null });
    expect(m.sentences.length).toBeGreaterThanOrEqual(3);
    expect(m.text).toBe(m.sentences.map((x) => x.text).join(' '));
    for (const x of m.sentences) { expect([1, 2]).toContain(x.page); expect(x.blockId).toMatch(/\S/); expect(x.sectionId).toMatch(/^s\d+$/); expect(x.bbox.width).toBeGreaterThan(0); }
    expect(m.sections.length).toBeGreaterThanOrEqual(2);
    expect(m.generatedAt).toBeInstanceOf(Date);
    expect(m.needsReview).toBe(m.confidence < 0.6);
  });
  it('takes the length asked for (AC-INS-06)', async () => {
    const t = await setup(REPORT as never);
    const n = async (length: string) => (await summaryOf(t, { length })).sentences.length;
    const [short, medium, long] = [await n('short'), await n('medium'), await n('long')];
    expect(short).toBe(3);
    expect(medium).toBeGreaterThan(short);
    expect(long).toBeGreaterThanOrEqual(medium);
  });
  it('leans to the figures for an executive and to the technical words for a technical reader (AC-INS-06)', async () => {
    const t = await setup(REPORT as never);
    expect((await summaryOf(t, { length: 'short', audience: 'executive' })).text).toMatch(/4200/);
    expect((await summaryOf(t, { length: 'short', audience: 'technical' })).text).toMatch(/system|interface/);
  });
  it('summarises only some pages, or only one section, and says which (AC-INS-05)', async () => {
    const t = await setup(REPORT as never);
    const two = await summaryOf(t, { scope: 'pages', pages: '2' });
    expect(two.pages).toEqual([2, 2]);
    expect(two.sentences.every((x) => x.page === 2)).toBe(true);
    const one = (await summaryOf(t)).sentences.find((x) => x.page === 1)!.sectionId!;
    const sec = await summaryOf(t, { scope: 'section', section_id: one });
    expect(sec).toMatchObject({ scope: 'section', sectionId: one });
    expect(sec.sentences.every((x) => x.sectionId === one || sec.sections.includes(x.sectionId!))).toBe(true);
    expect(sec.sections).toContain(one);
    expect(await code(t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary', scope: 'section', section_id: 's99' }))).toBe('NOT_FOUND');
    expect(await fieldsOf(t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary', scope: 'pages', pages: '9' }))).toEqual(['pages: the document has 2 page(s)']);
  });
  it('says so when there is nothing to summarise or the model fails, and never stops the answer (AC-INS-07)', async () => {
    const empty = await setup([{ items: [] }] as never);
    expect((await summaryOf(empty))).toMatchObject({ sentences: [], text: '', needsReview: true, note: 'there is no readable text to summarise in this scope' });
    const s = await build(REPORT as never);
    const down = new DocumentSummarisationService({ id: 'broken', summarise: async () => { throw new Error('the provider is not available'); } }, new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel())));
    const svc = new DocumentInsightsService(s.layout, new DocumentClassificationService(new StandInClassifier(), { write: async () => undefined } as never), down, new EntityExtractionService(new StandInEntityExtractor(), new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()))), new InMemoryOperations(), s.docs as never, { statusOf: async () => 'active' }, { write: async () => undefined } as never, { intercept: async (_t: string, _k: string, run: () => Promise<unknown>) => run() } as never);
    const r = await svc.getContentInsights(TA, { document_id: s.id }, { tasks: 'summary' });
    expect(r.summary).toMatchObject({ sentences: [], needsReview: true, note: 'the model could not answer: the provider is not available' });
  });
  it('gives the classification and the summary together, and refuses a wrong task or option with the field named (AC-SEC-INS-02)', async () => {
    const t = await setup(REPORT as never);
    const both = await t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'classification,summary', types: 'review:reports' });
    expect(both.tasks).toEqual(['classification', 'summary']);
    expect(both.classification).not.toBeNull(); expect(both.summary).not.toBeNull();
    const ask = (q: Record<string, string>) => fieldsOf(t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary', ...q }));
    expect(await fieldsOf(t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'feedback' }))).toEqual(['tasks: give a list of tasks; available now: classification, summary, entities, translation, key_points, rewrite']);
    expect(await ask({ scope: 'pages' })).toEqual(['pages: give the pages to summarise']);
    expect(await ask({ scope: 'section' })).toEqual(['section_id: give the section to summarise']);
    expect(await ask({ length: 'huge', audience: 'kids', scope: 'all' })).toEqual(['scope: give document, pages or section', 'length: give short, medium or long', 'audience: give general, executive or technical']);
    expect(await ask({ pages: '2' })).toEqual(['pages: pages go with the scope pages']);
    expect(await code(t.svc.getContentInsights(TA, { document_id: t.s.id }, { tasks: 'summary', save: 'true' }))).toBe('VALIDATION_FAILED');
  });
  it('queues a summary request with its options, and the choice to keep it, and no text (AC-INS-08, AC-SEC-INS-04)', async () => {
    const t = await setup(REPORT as never);
    const r = await t.svc.createInsightRequest(TA, t.s.id, { tasks: ['summary'], scope: 'pages', pages: '1-2', length: 'short', audience: 'executive', save: true });
    expect(t.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'insight', params: { tasks: ['summary'], types: [], summary: { scope: 'pages', pages: '1-2', length: 'short', audience: 'executive', save: true } } });
    expect(t.written.at(-1)).toMatchObject({ action: 'document.insight_requested', detail: { tasks: ['summary'], scope: 'pages', length: 'short', save: true } });
    const ask = (b: unknown) => fieldsOf(t.svc.createInsightRequest(TA, t.s.id, b));
    expect(await ask({ tasks: ['summary'], save: 'yes' })).toEqual(['save: give true or false']);
    expect(await ask({ tasks: ['summary'], types: [{ name: 'a' }] })).toEqual(['types: goes with the task classification']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], length: 'short' })).toEqual(['length: goes with the task summary']);
  });
});
