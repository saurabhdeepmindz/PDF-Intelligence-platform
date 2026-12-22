/**
 * @file    rewrite.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the plain-language rewrite (US-INS01-008): a simpler version of a section or pages, labelled as a rewrite and linked to the original, the original never changed, the reading level asked for, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-INS01-008
 * @ac       AC-INS-32, AC-INS-33, AC-INS-34, AC-INS-35, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-008-BE-01
 */


import { StandInClassifier } from '../insights/classification-model';
import { StandInEntityExtractor } from '../insights/entity-model';
import { StandInRewriter } from '../insights/rewrite-model';
import type { RewriteModelPort } from '../insights/rewrite-model';
import { StandInSummariser } from '../insights/summary-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { DocumentClassificationService } from './document-classification.service';
import { DocumentInsightsService } from './document-insights.service';
import { DocumentSummarisationService } from './document-summarisation.service';
import { EntityExtractionService } from './entity-extraction.service';
import { LargeDocumentService } from './large-document.service';
import { RewriteService } from './rewrite.service';
import { StructuredOutputService } from './structured-output.service';

const H = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' });
const LONG = 'The purchaser shall remunerate the supplier prior to the commencement of delivery, and the supplier shall utilise the requisite materials in accordance with the specification herein; the aforementioned obligations shall continue until the agreement ends.';
const PAGES = [
  { items: [{ x: 72, y: 740, text: 'Supply Agreement', size: 24, font: 'F2' }, H(700, '1 Terms'), body(670, LONG), body(640, '1.1 In the event that the buyer is late, the supplier may terminate.'), H(600, '2 Notice'), body(570, 'Either party may end this agreement with written notice.')] },
  { items: [H(740, '3 Customer'), body(710, 'The customer pays the total amount.')] },
];
const OPTS = { scope: 'document' as const, pages: null, sectionId: null, level: 'simple' as const };
async function setup(model: RewriteModelPort = new StandInRewriter()) {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  return { s, structure, written, audit, svc: new RewriteService(model, structure, audit) };
}
const run = (t: Awaited<ReturnType<typeof setup>>, o: Record<string, unknown> = {}) => t.svc.rewrite(TA, { document_id: t.s.id }, { ...OPTS, ...o } as never);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('RewriteService (US-INS01-008)', () => {
  it('writes a simpler version of the text (AC-INS-32)', async () => {
    const r = await run(await setup());
    const b = r.sections.flatMap((s) => s.blocks).find((x) => x.sourceText.startsWith('The purchaser'))!;
    expect(b.text).toBe('The buyer must pay the supplier before the start of delivery, and the supplier must use the needed materials following the specification in this document. The earlier duties must continue until the agreement ends.');
    expect(b.text).not.toMatch(/purchaser|remunerate|herein|aforementioned/i);
    expect(r).toMatchObject({ level: 'simple', model: 'stand-in-rewriter-1', generatedBy: 'ai' });
    expect(r.readability!.after).toBeLessThan(r.readability!.before);
  });
  it('rewrites a section or pages only, and refuses a page outside the document or an unknown section (AC-INS-32)', async () => {
    const t = await setup();
    const p2 = await run(t, { scope: 'pages', pages: '2' });
    expect(p2.sections.flatMap((s) => s.blocks).map((b) => b.sourceText)).toEqual(['The customer pays the total amount.']);
    expect(await fieldsOf(run(t, { scope: 'pages', pages: '9' }))).toEqual(['pages: the document has 2 page(s)']);
    expect(await code(run(t, { scope: 'section', sectionId: 'snope' }))).toBe('NOT_FOUND');
    const sec = (await t.structure.getContentStructure(TA, { document_id: t.s.id }, {})).document.sections.find((s) => s.title === 'Notice')!;
    const one = await run(t, { scope: 'section', sectionId: sec.sectionId });
    expect(one.sections.map((x) => x.sourceTitle)).toEqual(['Notice']);
    expect(one.sections.flatMap((s) => s.blocks).map((b) => b.sourceText)[0]).toBe('Either party may end this agreement with written notice.');
    expect(one.sections.flatMap((s) => s.blocks).length).toBeLessThan(3);
    expect(one.scope).toBe('section');
  });
  it('labels the rewrite and links it to the original section (AC-INS-33)', async () => {
    const t = await setup();
    const r = await run(t);
    expect(r.rewrite).toBe(true);
    expect(r.original).toMatchObject({ documentId: t.s.id, version: 1 });
    expect(r.original.sectionIds.length).toBe(r.sections.length);
    expect(r.sections.every((s) => s.sectionId && 'number' in s && 'sourceTitle' in s)).toBe(true);
    expect(r.sections.flatMap((s) => s.blocks).every((b) => b.blockId && b.sourceText.length > 0 && b.page >= 1 && b.bbox.width > 0)).toBe(true);
    const numbered = r.sections.flatMap((s) => s.blocks).find((b) => b.sourceText.startsWith('1.1'))!;
    expect(numbered.text.startsWith('1.1 ')).toBe(true);
  });
  it('never changes the original (AC-INS-34)', async () => {
    const t = await setup();
    const before = JSON.stringify((await t.structure.getContentStructure(TA, { document_id: t.s.id }, {})).document);
    const r = await run(t);
    expect(r.originalUnchanged).toBe(true);
    expect(JSON.stringify((await t.structure.getContentStructure(TA, { document_id: t.s.id }, {})).document)).toBe(before);
    expect(r.sections.flatMap((s) => s.blocks).some((b) => b.text !== b.sourceText)).toBe(true);
    expect(await t.s.docs.find(TA.tenantId, t.s.id)).toMatchObject({ id: t.s.id });
  });
  it('takes the reading level asked for and says so when the model does not write at it (AC-INS-35)', async () => {
    const t = await setup();
    const std = await run(t, { level: 'standard' });
    const b = std.sections.flatMap((s) => s.blocks).find((x) => x.sourceText.startsWith('The purchaser'))!;
    expect(b.text).toContain('buyer must pay the supplier before the start of delivery, and');
    expect(b.text.split('. ').length).toBe(1);
    expect(await run(t, { level: 'professional' })).toMatchObject({ sections: [], needsReview: true, note: 'the model does not write at the level professional; it offers: simple, standard' });
  });
  it('says so when the text is already plain, the model fails or gives no text (AC-INS-32)', async () => {
    const t = await setup();
    expect((await run(t, { scope: 'pages', pages: '2' })).note).toBe('the text is already plain; nothing needed changing');
    const down = await setup({ id: 'broken', levels: ['simple'], rewrite: async () => { throw new Error('the provider is not available'); } });
    expect((await run(down)).note).toBe('the model could not answer: the provider is not available');
    const empty = await setup({ id: 'empty', levels: ['simple'], rewrite: async () => ({ confidence: 0.8, units: [] }) });
    expect((await run(empty)).note).toMatch(/gave no text for \d+ piece/);
  });
  it('writes who, what and the result in the audit trail without any text (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await run(t);
    expect(t.written.at(-1)).toMatchObject({ action: 'document.rewritten', result: 'success', detail: { operation: 'insights', model: 'stand-in-rewriter-1', level: 'simple', scope: 'document' } });
    expect(JSON.stringify(t.written)).not.toMatch(/purchaser|supplier|Notice/);
  });
});

describe('rewrite on the insights route (US-INS01-008)', () => {
  async function route() {
    const t = await setup();
    const ops = new InMemoryOperations();
    const svc = new DocumentInsightsService(t.s.layout, new DocumentClassificationService(new StandInClassifier(), t.audit), new DocumentSummarisationService(new StandInSummariser(), t.structure), new EntityExtractionService(new StandInEntityExtractor(), t.structure), ops, t.s.docs as never, { statusOf: async () => 'active' } as never, t.audit, { intercept: async (_a: string, _b: string, r: () => Promise<unknown>) => r() } as never, { rewrite: t.svc });
    return { t, svc, ops };
  }
  it('gives the rewrite of the pages asked for at the level asked for (AC-INS-32, AC-INS-35)', async () => {
    const r = await route();
    const a = await r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'rewrite', scope: 'pages', pages: '2', level: 'standard' });
    expect(a).toMatchObject({ tasks: ['rewrite'], classification: null, summary: null, translation: null, keyPoints: null });
    expect(a.rewrite).toMatchObject({ level: 'standard', scope: 'pages', pages: '2' });
  });
  it('refuses a wrong level, another tenant and a level without the task with the field named (AC-SEC-INS-02)', async () => {
    const r = await route();
    const ask = (q: Record<string, string>) => fieldsOf(r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'rewrite', ...q }));
    expect(await ask({ level: 'child' })).toEqual(['level: give the reading level: simple, standard, professional']);
    expect(await ask({ scope: 'section' })).toEqual(['section_id: give the section to rewrite']);
    expect(await code(r.svc.getContentInsights(OTHER, { document_id: r.t.s.id }, { tasks: 'rewrite' }))).toBe('NOT_FOUND');
  });
  it('queues a rewrite with its level and refuses a level that does not go with the tasks (AC-INS-35)', async () => {
    const r = await route();
    const j = await r.svc.createInsightRequest(TA, r.t.s.id, { tasks: ['rewrite'], level: 'standard', scope: 'pages', pages: '1' });
    expect(r.ops.rows[0]).toMatchObject({ id: j.jobId, params: { tasks: ['rewrite'], rewrite: { level: 'standard', scope: 'pages', pages: '1' } } });
    expect(r.t.written.at(-1)).toMatchObject({ detail: { tasks: ['rewrite'], level: 'standard' } });
    const ask = (b: unknown) => fieldsOf(r.svc.createInsightRequest(TA, r.t.s.id, b));
    expect(await ask({ tasks: ['rewrite'], level: 5 })).toEqual(['level: give the reading level: simple, standard, professional']);
    expect(await ask({ tasks: ['entities'], level: 'simple' })).toEqual(['level: goes with the task rewrite']);
  });
});
