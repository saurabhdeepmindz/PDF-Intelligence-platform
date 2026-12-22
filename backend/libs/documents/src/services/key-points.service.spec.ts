/**
 * @file    key-points.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the key points, obligations and risks (US-INS01-007): the kinds found, the page and clause of each item, deadlines as dates with the text they were read from, the statement that it is a reading and not legal advice, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-007
 * @ac       AC-INS-28, AC-INS-29, AC-INS-30, AC-INS-31, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-007-BE-01
 */


import { StandInClassifier } from '../insights/classification-model';
import { StandInEntityExtractor } from '../insights/entity-model';
import { StandInKeyPointsModel } from '../insights/key-points-model';
import type { KeyPointsModelPort } from '../insights/key-points-model';
import { ITEM_KINDS } from '../insights/key-points-options';
import { StandInSummariser } from '../insights/summary-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { DocumentClassificationService } from './document-classification.service';
import { DocumentInsightsService } from './document-insights.service';
import { DocumentSummarisationService } from './document-summarisation.service';
import { EntityExtractionService } from './entity-extraction.service';
import { KeyPointsService } from './key-points.service';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';

const H = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' });
const PAGES = [
  { items: [{ x: 72, y: 740, text: 'Service Contract', size: 24, font: 'F2' }, H(700, '1 Services'), body(670, 'The supplier shall provide the services described in Annex A. Late delivery attracts a penalty of two percent.'), H(620, '2 Payment'), body(590, '2.1 The customer must pay each invoice by 30 April 2027. Interest is charged on late payment.'), body(570, 'Please submit the signed copy within 15 days of receipt.')] },
  { items: [H(740, '3 Notices'), body(710, 'A notice must reach the other party before 31/02/2027 to count.')] },
];
const OPTS = { scope: 'document' as const, pages: null, sectionId: null, items: [...ITEM_KINDS], flagBelow: 0.6 };
async function setup(model: KeyPointsModelPort = new StandInKeyPointsModel()) {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  return { s, structure, written, audit, svc: new KeyPointsService(model, structure, audit) };
}
const run = (t: Awaited<ReturnType<typeof setup>>, o: Record<string, unknown> = {}) => t.svc.read(TA, { document_id: t.s.id }, { ...OPTS, ...o } as never);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('KeyPointsService (US-INS01-007)', () => {
  it('finds obligations, deadlines, risks, action items and key points (AC-INS-28)', async () => {
    const r = await run(await setup());
    const of = (k: string) => r.items.filter((i) => i.kind === k).map((i) => i.text);
    expect(of('obligation')).toEqual(expect.arrayContaining(['The supplier shall provide the services described in Annex A.', '2.1 The customer must pay each invoice by 30 April 2027.']));
    expect(of('risk')).toEqual(expect.arrayContaining(['Late delivery attracts a penalty of two percent.', 'Interest is charged on late payment.']));
    expect(of('action_item')).toEqual(['Please submit the signed copy within 15 days of receipt.']);
    expect(of('deadline')).toHaveLength(2);
    expect(of('key_point').length).toBeGreaterThanOrEqual(2);
    expect(r.counts.obligation).toBe(of('obligation').length);
    expect(r).toMatchObject({ generatedBy: 'ai', model: 'stand-in-key-points-1', note: null, truncated: false });
  });
  it('links each item to the page and the clause it comes from (AC-INS-29)', async () => {
    const r = await run(await setup());
    const pay = r.items.find((i) => i.kind === 'obligation' && i.text.includes('customer must pay'))!;
    expect(pay).toMatchObject({ page: 1, clause: '2.1' });
    const sup = r.items.find((i) => i.kind === 'obligation' && i.text.includes('supplier'))!;
    expect(sup.clause).toMatch(/^1\b.*Services/);
    expect(r.items.every((i) => i.page >= 1 && i.blockId && i.sectionId && i.bbox.width > 0 && i.end > i.start && i.id.startsWith('k'))).toBe(true);
  });
  it('gives a deadline as a date other systems can use with the text it was read from, and a period in days (AC-INS-30)', async () => {
    const r = await run(await setup());
    const dl = r.items.filter((i) => i.kind === 'deadline');
    expect(dl.find((i) => i.date)).toMatchObject({ date: '2027-04-30', dateText: '30 April 2027', periodDays: null });
    expect(dl.find((i) => i.periodDays)).toMatchObject({ date: null, dateText: 'within 15 days', periodDays: 15 });
    expect(r.items.some((i) => i.date === '2027-02-31' || (i.text.includes('31/02/2027') && i.kind === 'deadline'))).toBe(false);
  });
  it('states that it is a reading of the text and not legal advice, also when nothing is found (AC-INS-31)', async () => {
    const t = await setup();
    expect((await run(t)).disclaimer).toBe('this is a reading of the text of the document and is not legal advice');
    expect((await run(t, { items: ['deadline'], scope: 'pages', pages: '2' }))).toMatchObject({ items: [], note: 'no item of these kinds was found in the text', disclaimer: expect.stringContaining('not legal advice') });
    const down = await setup({ id: 'broken', read: async () => { throw new Error('the provider is not available'); } });
    expect(await run(down)).toMatchObject({ items: [], note: 'the model could not answer: the provider is not available', disclaimer: expect.stringContaining('not legal advice') });
  });
  it('gives only the kinds asked for, the pages asked for, flags the doubtful and drops items outside the text (AC-INS-28)', async () => {
    const t = await setup();
    expect([...new Set((await run(t, { items: ['risk'] })).items.map((i) => i.kind))]).toEqual(['risk']);
    const p2 = await run(t, { scope: 'pages', pages: '2' });
    expect(p2.items.every((i) => i.page === 2)).toBe(true);
    const strict = await run(t, { flagBelow: 0.7 });
    expect(strict.items.every((i) => i.needsReview === i.confidence < 0.7)).toBe(true);
    expect(strict.flagged).toBe(strict.items.filter((i) => i.needsReview).length);
    const odd = await setup({ id: 'odd', read: async () => ({ items: [{ kind: 'risk', text: 'x', passageId: 'nope', start: 0, end: 1, confidence: 1, date: null, dateText: null, periodDays: null }] }) });
    expect((await run(odd)).items).toEqual([]);
    expect(await fieldsOf(run(t, { scope: 'pages', pages: '9' }))).toEqual(['pages: the document has 2 page(s)']);
  });
  it('writes who, what and the result in the audit trail without any text (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await run(t);
    expect(t.written.at(-1)).toMatchObject({ action: 'document.key_points_read', result: 'success', detail: { operation: 'insights', model: 'stand-in-key-points-1', scope: 'document' } });
    expect(JSON.stringify(t.written)).not.toMatch(/supplier|penalty|invoice/);
  });
});

describe('key points on the insights route (US-INS01-007)', () => {
  async function route() {
    const t = await setup();
    const ops = new InMemoryOperations();
    const svc = new DocumentInsightsService(t.s.layout, new DocumentClassificationService(new StandInClassifier(), t.audit), new DocumentSummarisationService(new StandInSummariser(), t.structure), new EntityExtractionService(new StandInEntityExtractor(), t.structure), ops, t.s.docs as never, { statusOf: async () => 'active' } as never, t.audit, { intercept: async (_a: string, _b: string, r: () => Promise<unknown>) => r() } as never, { keyPoints: t.svc });
    return { t, svc, ops };
  }
  it('gives the items asked for next to the other tasks (AC-INS-28)', async () => {
    const r = await route();
    const a = await r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'key_points', items: 'obligation,deadline', flag_below: '80' });
    expect(a).toMatchObject({ tasks: ['key_points'], classification: null, entities: null, translation: null });
    expect(a.keyPoints!.kinds).toEqual(['obligation', 'deadline']);
    expect(a.keyPoints!.flagBelow).toBe(0.8);
  });
  it('refuses a wrong item, a limit out of range, another tenant and options of other tasks with the field named (AC-SEC-INS-02)', async () => {
    const r = await route();
    const ask = (q: Record<string, string>) => fieldsOf(r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'key_points', ...q }));
    expect(await ask({ items: 'colour' })).toEqual(['items: give items from: key_point, obligation, deadline, risk, action_item']);
    expect(await ask({ scope: 'section' })).toEqual(['section_id: give the section to read']);
    expect(await code(r.svc.getContentInsights(OTHER, { document_id: r.t.s.id }, { tasks: 'key_points' }))).toBe('NOT_FOUND');
  });
  it('queues a request with its items and refuses fields that do not go with the tasks (AC-INS-28)', async () => {
    const r = await route();
    const j = await r.svc.createInsightRequest(TA, r.t.s.id, { tasks: ['key_points'], items: ['risk', 'deadline'], flag_below: 70, scope: 'pages', pages: '1' });
    expect(r.ops.rows[0]).toMatchObject({ id: j.jobId, params: { tasks: ['key_points'], key_points: { items: ['risk', 'deadline'], flagBelow: 0.7, scope: 'pages', pages: '1' } } });
    expect(r.t.written.at(-1)).toMatchObject({ detail: { tasks: ['key_points'], items: ['risk', 'deadline'] } });
    const ask = (b: unknown) => fieldsOf(r.svc.createInsightRequest(TA, r.t.s.id, b));
    expect(await ask({ tasks: ['key_points'], items: ['colour'] })).toEqual(['items[0]: give items from: key_point, obligation, deadline, risk, action_item']);
    expect(await ask({ tasks: ['entities'], items: ['risk'] })).toEqual(['items: goes with the task key_points']);
    expect(await ask({ tasks: ['summary'], flag_below: 50 })).toEqual(['flag_below: goes with the tasks entities and key_points']);
    expect(await ask({ tasks: ['classification'], types: [{ name: 'a' }], scope: 'pages' })).toEqual(['scope: goes with the tasks summary, translation, key_points and rewrite']);
  });
});
