/**
 * @file    translation.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the translation (US-INS01-006): the language asked for, the structure, numbering and order kept, the machine-produced label and the link to the original, the request for human review, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-006
 * @ac       AC-INS-24, AC-INS-25, AC-INS-26, AC-INS-27, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-006-BE-01
 */


import { StandInClassifier } from '../insights/classification-model';
import { StandInEntityExtractor } from '../insights/entity-model';
import { StandInSummariser } from '../insights/summary-model';
import { StandInTranslator } from '../insights/translation-model';
import type { TranslationModelPort } from '../insights/translation-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { DocumentClassificationService } from './document-classification.service';
import { DocumentInsightsService } from './document-insights.service';
import { DocumentSummarisationService } from './document-summarisation.service';
import { EntityExtractionService } from './entity-extraction.service';
import { LargeDocumentService } from './large-document.service';
import { StructuredOutputService } from './structured-output.service';
import { TranslationService } from './translation.service';

const H = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' });
const PAGES = [
  { items: [{ x: 72, y: 740, text: 'Supply Agreement', size: 24, font: 'F2' }, H(700, '1 Terms'), body(670, 'The supplier shall deliver the goods within thirty days.'), body(650, '1.1 Payment is due within forty days of the invoice.'), H(610, '2 Notice'), body(580, 'Either party may terminate this agreement with written notice.')] },
  { items: [H(740, '3 Customer'), body(710, 'The customer shall pay the total amount.')] },
];
const OPTS = { scope: 'document' as const, pages: null, sectionId: null, targetLanguage: 'es', forReview: false };
async function setup(model: TranslationModelPort = new StandInTranslator()) {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  return { s, structure, written, audit, svc: new TranslationService(model, structure, audit) };
}
const run = (t: Awaited<ReturnType<typeof setup>>, o: Record<string, unknown> = {}) => t.svc.translate(TA, { document_id: t.s.id }, { ...OPTS, ...o } as never);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('TranslationService (US-INS01-006)', () => {
  it('translates the document into the language asked for (AC-INS-24)', async () => {
    const r = await run(await setup());
    expect(r).toMatchObject({ targetLanguage: 'es', model: 'stand-in-translator-1', generatedBy: 'ai', note: null, truncated: false });
    const all = r.sections.flatMap((s) => s.blocks);
    expect(all.find((b) => b.sourceText.startsWith('Either'))!.text).toBe('Cualquiera parte puede terminar this acuerdo con escrito aviso.');
    expect(r.sections.find((s) => s.sourceTitle === 'Terms')!.title).toBe('Términos');
    expect(r.confidence).toBeGreaterThan(0.2);
  });
  it('keeps the structure, the numbering and the order of the original (AC-INS-25)', async () => {
    const t = await setup();
    const source = (await t.structure.getContentStructure(TA, { document_id: t.s.id }, {})).document.sections;
    const r = await run(t);
    expect(r.sections.map((s) => [s.sectionId, s.parentId, s.level, s.number])).toEqual(source.filter((s) => s.heading || s.blocks.length).map((s) => [s.sectionId, s.parentId, s.level, s.number?.printed ?? null]));
    expect(r.sections.flatMap((s) => s.blocks.map((b) => b.blockId))).toEqual(source.flatMap((s) => s.blocks.map((b) => b.blockId)));
    const numbered = r.sections.flatMap((s) => s.blocks).find((b) => b.sourceText.startsWith('1.1'))!;
    expect(numbered.text.startsWith('1.1 ')).toBe(true);
    expect(r.structurePreserved).toBe(true);
    const orders = r.sections.flatMap((s) => s.blocks.map((b) => b.order));
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });
  it('puts back the numbering a model changes, drops or adds (AC-INS-25)', async () => {
    const odd: TranslationModelPort = { id: 'odd', languages: ['es'], translate: async ({ units }) => ({ confidence: 0.9, units: units.map((u) => ({ id: u.id, text: u.text.startsWith('1.1') ? u.text.replace('1.1 ', '') : u.text.startsWith('The supplier') ? `9. ${u.text}` : u.text.startsWith('Either') ? u.text.toUpperCase() : u.text })) }) };
    const all = (await run(await setup(odd))).sections.flatMap((s) => s.blocks);
    expect(all.find((b) => b.sourceText.startsWith('1.1'))!.text).toBe('1.1 Payment is due within forty days of the invoice.');
    expect(all.find((b) => b.sourceText.startsWith('The supplier'))!.text).toBe('The supplier shall deliver the goods within thirty days.');
  });
  it('marks the translation as machine-produced and links it to the original (AC-INS-26)', async () => {
    const t = await setup();
    const r = await run(t);
    expect(r).toMatchObject({ machineProduced: true, status: 'machine_draft' });
    expect(r.needsReview).toBe(r.confidence < 0.6);
    expect(r.original).toMatchObject({ documentId: t.s.id, version: 1 });
    expect(r.original.sectionIds.length).toBe(r.sections.length);
    expect(r.sections.flatMap((s) => s.blocks).every((b) => b.sourceText.length > 0 && b.bbox.width > 0 && b.page >= 1)).toBe(true);
  });
  it('takes a page range or a section and refuses a page outside the document or an unknown section (AC-INS-24)', async () => {
    const t = await setup();
    const p2 = await run(t, { scope: 'pages', pages: '2' });
    expect(p2.sections.flatMap((s) => s.blocks).map((b) => b.sourceText)).toEqual(['The customer shall pay the total amount.']);
    expect(p2.pages).toBe('2');
    expect(await fieldsOf(run(t, { scope: 'pages', pages: '9' }))).toEqual(['pages: the document has 2 page(s)']);
    expect(await code(run(t, { scope: 'section', sectionId: 'snope' }))).toBe('NOT_FOUND');
  });
  it('says so when the model does not offer the language, fails, gives no text or there is no text (AC-INS-24)', async () => {
    const t = await setup();
    expect(await run(t, { targetLanguage: 'hi' })).toMatchObject({ sections: [], needsReview: true, note: 'the model does not translate into hi; it offers: es, fr, de' });
    const down = await setup({ id: 'broken', languages: ['es'], translate: async () => { throw new Error('the provider is not available'); } });
    expect((await run(down)).note).toBe('the model could not answer: the provider is not available');
    const empty = await setup({ id: 'empty', languages: ['es'], translate: async () => ({ confidence: 0.8, units: [] }) });
    const r = await run(empty);
    expect(r.structurePreserved).toBe(false);
    expect(r.note).toMatch(/gave no text for \d+ piece/);
  });
  it('writes who, what and the result in the audit trail without any text (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await run(t);
    expect(t.written.at(-1)).toMatchObject({ action: 'document.translated', result: 'success', detail: { operation: 'insights', model: 'stand-in-translator-1', target: 'es', scope: 'document' } });
    expect(JSON.stringify(t.written)).not.toMatch(/supplier|Payment|Notice/);
  });
});

describe('translation on the insights route (US-INS01-006)', () => {
  async function route() {
    const t = await setup();
    const ops = new InMemoryOperations();
    const svc = new DocumentInsightsService(t.s.layout, new DocumentClassificationService(new StandInClassifier(), t.audit), new DocumentSummarisationService(new StandInSummariser(), t.structure), new EntityExtractionService(new StandInEntityExtractor(), t.structure), ops, t.s.docs as never, { statusOf: async () => 'active' } as never, t.audit, { intercept: async (_a: string, _b: string, r: () => Promise<unknown>) => r() } as never, { translation: t.svc });
    return { t, svc, ops };
  }
  it('gives the translation of the pages asked for next to the other tasks (AC-INS-24)', async () => {
    const r = await route();
    const a = await r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'translation', target_language: 'fr', scope: 'pages', pages: '2' });
    expect(a).toMatchObject({ tasks: ['translation'], classification: null, summary: null, entities: null });
    expect(a.translation).toMatchObject({ targetLanguage: 'fr', scope: 'pages', pages: '2' });
  });
  it('refuses a missing or wrong language, another tenant and a field of another task with the field named (AC-SEC-INS-02)', async () => {
    const r = await route();
    const ask = (q: Record<string, string>) => fieldsOf(r.svc.getContentInsights(TA, { document_id: r.t.s.id }, { tasks: 'translation', ...q }));
    expect(await ask({})).toEqual(['target_language: give the language to translate into, as a code such as hi or es']);
    expect(await ask({ target_language: 'Spanish' })).toEqual(['target_language: give the language to translate into, as a code such as hi or es']);
    expect(await ask({ target_language: 'es', scope: 'pages' })).toEqual(['pages: give the pages to translate']);
    expect(await code(r.svc.getContentInsights(OTHER, { document_id: r.t.s.id }, { tasks: 'translation', target_language: 'es' }))).toBe('NOT_FOUND');
  });
  it('queues a translation with its language and the request for human review (AC-INS-27)', async () => {
    const r = await route();
    const j = await r.svc.createInsightRequest(TA, r.t.s.id, { tasks: ['translation'], target_language: 'de', scope: 'section', section_id: 's1', for_review: true });
    expect(r.ops.rows[0]).toMatchObject({ id: j.jobId, params: { tasks: ['translation'], translation: { targetLanguage: 'de', forReview: true, scope: 'section', sectionId: 's1' } } });
    expect(r.t.written.at(-1)).toMatchObject({ detail: { tasks: ['translation'], target: 'de', for_review: true } });
    const ask = (b: unknown) => fieldsOf(r.svc.createInsightRequest(TA, r.t.s.id, b));
    expect(await ask({ tasks: ['translation'], target_language: 'de', for_review: 'yes' })).toEqual(['for_review: give true or false']);
    expect(await ask({ tasks: ['entities'], target_language: 'de' })).toEqual(['target_language: goes with the task translation']);
    expect(await ask({ tasks: ['entities'], scope: 'pages' })).toEqual(['scope: goes with the tasks summary, translation, key_points and rewrite']);
    expect(await ask({ tasks: ['translation'] })).toEqual(['target_language: give the language to translate into, as a code such as hi or es']);
  });
});
