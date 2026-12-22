/**
 * @file    entity-extraction.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of entity extraction (US-INS01-003): the kinds, their place and confidence, the choice of kinds, grouping of the same entity, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-003
 * @ac       AC-INS-10, AC-INS-11, AC-INS-12, AC-INS-13, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-003-BE-01
 */


import { groupEntities } from '../insights/entity-grouping';
import { StandInEntityExtractor } from '../insights/entity-model';
import type { EntityModelPort } from '../insights/entity-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { DocumentClassificationService } from './document-classification.service';
import { DocumentInsightsService } from './document-insights.service';
import { DocumentSummarisationService } from './document-summarisation.service';
import { EntityExtractionService } from './entity-extraction.service';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';
import { StandInClassifier } from '../insights/classification-model';
import { StandInSummariser } from '../insights/summary-model';

const PAGES = [
  { items: [
    body(720, 'Agreement dated 12 March 2025 between Mr Asha Rao and Northwind Traders Pvt Ltd for the supply of goods.'),
    body(700, 'Invoice No: INV-2025-0042 for Rs. 1,25,000 payable by 2025-04-30. Contact: asha@example.com, PAN ABCDE1234F.'),
    body(680, 'Office at 14 Station Road, Pune 411001. Signed by A. Rao and countersigned by Asha Rao of Northwind Traders Limited.'),
    body(660, '5.1 The supplier shall deliver the goods on time and hereby agrees to indemnify the buyer against any loss.'),
  ] },
];
async function setup(pages = PAGES, model: EntityModelPort = new StandInEntityExtractor()) {
  const s = await build(pages as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  return { s, svc: new EntityExtractionService(model, structure), structure };
}
const KINDS = ['person', 'organisation', 'date', 'amount', 'address', 'identifier', 'clause'] as const;
const run = async (t: Awaited<ReturnType<typeof setup>>, kinds: readonly string[] = KINDS) => t.svc.extract(TA, { document_id: t.s.id }, { kinds: [...kinds] as never, flagBelow: 0.6 });
const texts = (r: Awaited<ReturnType<typeof run>>, kind: string) => r.entities.filter((e) => e.kind === kind).map((e) => e.text);

describe('EntityExtractionService (US-INS01-003)', () => {
  it('finds people, organisations, dates, amounts, addresses, identifiers and clauses (AC-INS-10)', async () => {
    const r = await run(await setup());
    expect(texts(r, 'date')).toEqual(expect.arrayContaining(['12 March 2025', '2025-04-30']));
    expect(texts(r, 'amount')).toEqual(['Rs. 1,25,000']);
    expect(texts(r, 'organisation')).toEqual(expect.arrayContaining(['Northwind Traders Pvt Ltd', 'Northwind Traders Limited']));
    expect(texts(r, 'person')).toEqual(expect.arrayContaining(['Asha Rao']));
    expect(texts(r, 'identifier')).toEqual(expect.arrayContaining(['INV-2025-0042', 'asha@example.com', 'ABCDE1234F']));
    expect(texts(r, 'address').join(' ')).toMatch(/Station Road/);
    expect(texts(r, 'clause')).toHaveLength(1);
    expect(r).toMatchObject({ generatedBy: 'ai', model: 'stand-in-entities-1', truncated: false, note: null });
  });
  it('gives each entity its kind, text, page, block, place and confidence, and a normal form (AC-INS-11)', async () => {
    const r = await run(await setup());
    const d = r.entities.find((e) => e.text === '12 March 2025')!;
    expect(d).toMatchObject({ kind: 'date', normalized: '2025-03-12', page: 1, needsReview: false });
    expect(d.blockId).toMatch(/\S/); expect(d.bbox.width).toBeGreaterThan(0); expect(d.confidence).toBeGreaterThan(0.6);
    const block = r.entities.filter((e) => e.blockId === d.blockId);
    expect(block.every((e) => e.end > e.start)).toBe(true);
    expect(r.entities.find((e) => e.kind === 'amount')!.normalized).toBe('INR 125000');
    expect(r.entities.every((e) => e.confidence >= 0 && e.confidence <= 1 && e.id.startsWith('e') && e.groupId.startsWith('g'))).toBe(true);
  });
  it('gives only the kinds asked for (AC-INS-12)', async () => {
    const r = await run(await setup(), ['date', 'amount']);
    expect([...new Set(r.entities.map((e) => e.kind))].sort()).toEqual(['amount', 'date']);
    expect(r.kinds).toEqual(['date', 'amount']);
  });
  it('groups the same entity written in different ways only when it is certain (AC-INS-13)', async () => {
    const r = await run(await setup(), ['person', 'organisation']);
    const org = r.groups.find((g) => g.kind === 'organisation')!;
    expect(org.variants.sort()).toEqual(['Northwind Traders Limited', 'Northwind Traders Pvt Ltd']);
    const g = (id: string, text: string, n = text) => ({ id, kind: 'person' as const, text, normalized: n });
    expect(groupEntities([g('a', 'Asha Rao'), g('b', 'A. Rao')]).map((x) => x.entityIds)).toEqual([['a', 'b']]);
    expect(groupEntities([g('a', 'Asha Rao'), g('b', 'Anil Rao'), g('c', 'A. Rao')]).map((x) => x.entityIds)).toEqual([['a'], ['b'], ['c']]);
    expect(groupEntities([g('a', 'Asha Rao'), g('b', 'A. Rao'), g('c', 'Anil Rao')]).map((x) => x.entityIds)).toEqual([['a', 'b'], ['c']]);
    expect(groupEntities([g('a', 'Asha Rao'), g('b', 'Asha Rai')]).length).toBe(2);
    const dates = [{ id: 'a', kind: 'date' as const, text: '12 March 2025', normalized: '2025-03-12' }, { id: 'b', kind: 'date' as const, text: '12/03/2025', normalized: '2025-03-12' }];
    expect(groupEntities(dates)[0].entityIds).toEqual(['a', 'b']);
  });
  it('flags the doubtful entities for review and says so when nothing is found or the model fails (AC-INS-11)', async () => {
    const strict = await setup();
    const r = await strict.svc.extract(TA, { document_id: strict.s.id }, { kinds: ['date'], flagBelow: 0.95 });
    expect(r.flagged).toBeGreaterThan(0);
    expect(r.entities.every((e) => e.needsReview === e.confidence < 0.95)).toBe(true);
    const none = await setup([{ items: [body(700, 'Nothing of interest is written on this page at all.')] }] as never);
    expect((await run(none)).note).toBe('no entity of these kinds was found in the document');
    const down = await setup(PAGES, { id: 'broken', extract: async () => { throw new Error('the provider is not available'); } });
    expect(await run(down)).toMatchObject({ entities: [], note: 'the model could not answer: the provider is not available' });
    expect((await run(await setup([{ items: [] }] as never))).note).toBe('there is no readable text to read entities from');
  });
  it('does not take an impossible date and reads day first (AC-INS-10)', async () => {
    const t = await setup([{ items: [body(700, 'Dated 31/02/2025 and also 05/03/2025 and 2025-13-40.')] }] as never);
    const r = await run(t, ['date']);
    expect(r.entities.map((e) => e.normalized)).toEqual(['2025-03-05']);
  });
});

describe('entities on the insights route (US-INS01-003)', () => {
  async function route() {
    const t = await setup();
    const written: Record<string, unknown>[] = [];
    const ops = new InMemoryOperations();
    const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
    const svc = new DocumentInsightsService(t.s.layout, new DocumentClassificationService(new StandInClassifier(), audit), new DocumentSummarisationService(new StandInSummariser(), t.structure), t.svc, ops, t.s.docs as never, { statusOf: async () => 'active' }, audit, { intercept: async (_a: string, _b: string, r: () => Promise<unknown>) => r() } as never);
    return { t, svc, ops, written };
  }
  const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));
  it('gives the entities of the kinds asked for with the flag limit, and no text is audited (AC-INS-12, AC-SEC-INS-04)', async () => {
    const r = await route();
    const a = await r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'entities', kinds: 'date,amount', flag_below: '95' });
    expect(a).toMatchObject({ tasks: ['entities'], classification: null, summary: null });
    expect(a.entities!.kinds).toEqual(['date', 'amount']);
    expect(a.entities!.flagBelow).toBe(0.95);
    expect(JSON.stringify(r.written)).not.toMatch(/Rao|Northwind|1,25,000/);
  });
  it('refuses a wrong kind or limit, another tenant and no task options with the field named (AC-SEC-INS-02)', async () => {
    const r = await route();
    const ask = (q: Record<string, string>) => fieldsOf(r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'entities', ...q }));
    expect(await ask({ kinds: 'colour' })).toEqual(['kinds: give kinds from: person, organisation, date, amount, address, identifier, clause']);
    expect(await code(r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'entities', flag_below: '101' }))).toBe('VALIDATION_FAILED');
    expect(await code(r.svc.getContentInsights(OTHER, { document_id: r.t.s.id }, { tasks: 'entities' }))).toBe('NOT_FOUND');
  });
  it('queues an entity request with its kinds and refuses options that do not go with the tasks (AC-INS-12)', async () => {
    const r = await route();
    const j = await r.svc.createInsightRequest(TA, r.t.s.id, { tasks: ['entities'], kinds: ['person', 'date'], flag_below: 70 });
    expect(r.ops.rows[0]).toMatchObject({ id: j.jobId, params: { tasks: ['entities'], entities: { kinds: ['person', 'date'], flagBelow: 0.7 } } });
    expect(r.written.at(-1)).toMatchObject({ detail: { tasks: ['entities'], kinds: ['person', 'date'] } });
    const ask = (b: unknown) => fieldsOf(r.svc.createInsightRequest(TA, r.t.s.id, b));
    expect(await ask({ tasks: ['entities'], kinds: ['colour'] })).toEqual(['kinds[0]: give kinds from: person, organisation, date, amount, address, identifier, clause']);
    expect(await ask({ tasks: ['summary'], kinds: ['person'] })).toEqual(['kinds: goes with the task entities']);
    expect(await ask({ tasks: ['entities'], flag_below: 'x' })).toEqual(['flag_below: give a whole number from 0 to 100 (percent)']);
  });
});
