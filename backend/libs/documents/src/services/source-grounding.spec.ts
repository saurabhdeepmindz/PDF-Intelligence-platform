/**
 * @file    source-grounding.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the source citations and grounding (US-INS01-010): every statement of a model is tied to the page, section and place of the text it comes from; a statement that cannot be tied is left out and counted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-INS01-010
 * @ac       AC-INS-41, AC-INS-42, AC-INS-43, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10, API-CNT-11, API-CNT-12
 * @subtask  ST-INS01-010-BE-01
 */


import { StandInEntityExtractor } from '../insights/entity-model';
import type { EntityModelPort } from '../insights/entity-model';
import { StandInExtractionModel } from '../insights/extraction-model';
import type { ExtractionModelPort } from '../insights/extraction-model';
import { NOT_TIED, locate, tally, tied } from '../insights/grounding';
import { StandInKeyPointsModel } from '../insights/key-points-model';
import type { KeyPointsModelPort } from '../insights/key-points-model';
import { ITEM_KINDS } from '../insights/key-points-options';
import { StandInQuestionModel } from '../insights/question-model';
import type { QuestionModelPort } from '../insights/question-model';
import { StandInSummariser } from '../insights/summary-model';
import type { SummariserPort } from '../insights/summary-model';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { TA, body, build } from '../testing/structure-fixture';
import { DocumentSummarisationService } from './document-summarisation.service';
import { EntityExtractionService } from './entity-extraction.service';
import { KeyPointsService } from './key-points.service';
import { LargeDocumentService } from './large-document.service';
import { QuestionAnsweringService } from './question-answering.service';
import { SchemaExtractionService } from './schema-extraction.service';
import { StructuredOutputService } from './structured-output.service';

const H = (y: number, text: string) => ({ x: 72, y, text, size: 16, font: 'F2' });
const PAGES = [
  { items: [{ x: 72, y: 740, text: 'Service Contract', size: 24, font: 'F2' }, H(700, '1 Services'), body(670, 'The supplier shall provide the services described in Annex A. Invoice No: INV-2025-0042 is due by 30 April 2027.'), H(620, '2 Payment'), body(590, 'The customer must pay each invoice within thirty days of receipt of the goods.')] },
];
async function setup() {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const doc = (await structure.getContentStructure(TA, { document_id: s.id }, {})).document;
  const blocks = doc.sections.flatMap((x) => x.blocks.map((b) => ({ b, section: x.sectionId })));
  const audit = { write: async () => undefined } as never;
  return { s, structure, doc, blocks, audit, params: { document_id: s.id } };
}
type T = Awaited<ReturnType<typeof setup>>;
const SUM = { scope: 'document' as const, pages: null, sectionId: null, length: 'medium' as const, audience: 'general' as const, save: false };

describe('grounding of a statement (US-INS01-010)', () => {
  it('ties a quote to the place it stands in whatever the spacing, and refuses one that does not stand there (AC-INS-43)', () => {
    expect(tied('The supplier  shall deliver.', 4, 27, 'supplier shall deliver')).toBe(true);
    expect(tied('The supplier  shall deliver.', 4, 26, 'supplier shall deliver')).toBe(false);
    expect(tied('abc', 0, 5, 'abc')).toBe(false);
    expect(tied('abc', 2, 1, 'b')).toBe(false);
    expect(tied('abc', 0, 3, '  ')).toBe(false);
    expect(tied('abc', 0.5, 2, 'b')).toBe(false);
    expect(locate('one two three', 'two')).toEqual([4, 7]);
    expect(locate('one two three', 'four')).toBeNull();
    expect(tally(5, 3)).toEqual({ checked: 5, dropped: 2 });
  });
});

describe('every answer links back to the page, section and place of its text (AC-INS-41, AC-INS-43)', () => {
  const at = (t: T, id: string) => t.blocks.find((x) => x.b.blockId === id)!;
  it('a summary, entities, key points, an answer and an extraction all point to text that stands there', async () => {
    const t = await setup();
    const sum = await new DocumentSummarisationService(new StandInSummariser(), t.structure).summarise(TA, t.params, SUM);
    expect(sum.sentences.length).toBeGreaterThan(0);
    for (const x of sum.sentences) { const p = at(t, x.blockId); expect(p.b.text.slice(x.start, x.end)).toBe(x.text); expect([x.page, x.sectionId]).toEqual([p.b.page, p.section]); }
    const ent = await new EntityExtractionService(new StandInEntityExtractor(), t.structure).extract(TA, t.params, { kinds: ['date', 'identifier', 'organisation'], flagBelow: 0.6 });
    expect(ent.entities.length).toBeGreaterThan(0);
    for (const x of ent.entities) { const p = at(t, x.blockId); expect(p.b.text.slice(x.start, x.end)).toBe(x.text); expect([x.page, x.sectionId]).toEqual([p.b.page, p.section]); }
    const kp = await new KeyPointsService(new StandInKeyPointsModel(), t.structure, t.audit).read(TA, t.params, { scope: 'document', pages: null, sectionId: null, items: [...ITEM_KINDS], flagBelow: 0.6 });
    expect(kp.items.length).toBeGreaterThan(0);
    for (const x of kp.items) { const p = at(t, x.blockId); expect(p.b.text.slice(x.start, x.end)).toBe(x.text); expect([x.page, x.sectionId]).toEqual([p.b.page, p.section]); }
    const qa = await new QuestionAnsweringService(new StandInQuestionModel(), t.s.layout, t.structure, t.audit).askDocument(TA, t.params, { question: 'When must the customer pay each invoice?' });
    expect(qa.answered).toBe(true);
    for (const x of qa.sources) { const p = at(t, x.blockId); expect(p.b.text.slice(x.start, x.end)).toBe(x.text); expect([x.page, x.sectionId]).toEqual([p.b.page, p.section]); }
    const ex = await new SchemaExtractionService(new StandInExtractionModel(), t.s.layout, t.structure, t.audit).createSchemaExtraction(TA, t.params, { schema: { properties: { invoice_no: { type: 'string' }, due: { type: 'date' } } } });
    const found = ex.fields.filter((f) => f.citation);
    expect(found.length).toBeGreaterThan(0);
    for (const f of found) { const c = f.citation!, p = at(t, c.blockId); expect(p.b.text.slice(c.start, c.end)).toBe(c.text); expect([c.page, c.sectionId]).toEqual([p.b.page, p.section]); }
    expect([sum.grounding, ent.grounding, kp.grounding, qa.grounding, ex.grounding].every((g) => g.dropped === 0 && g.checked > 0)).toBe(true);
  });
});

describe('a statement that cannot be tied to the text is left out and counted (AC-INS-42)', () => {
  it('a summary sentence that is not in its block', async () => {
    const t = await setup();
    const lie: SummariserPort = { id: 'lie', summarise: async ({ passages }) => ({ confidence: 0.9, sentences: [{ text: 'The supplier shall provide the services described in Annex A.', passageId: passages[0].id }, { text: 'Everything is free of charge.', passageId: passages[0].id }] }) };
    const r = await new DocumentSummarisationService(lie, t.structure).summarise(TA, t.params, SUM);
    expect(r.sentences.map((s) => s.text)).toEqual(['The supplier shall provide the services described in Annex A.']);
    expect(r).toMatchObject({ grounding: { checked: 2, dropped: 1 }, note: NOT_TIED });
    const all: SummariserPort = { id: 'all', summarise: async ({ passages }) => ({ confidence: 0.9, sentences: [{ text: 'Nothing like this.', passageId: passages[0].id }] }) };
    expect(await new DocumentSummarisationService(all, t.structure).summarise(TA, t.params, SUM)).toMatchObject({ sentences: [], note: NOT_TIED, needsReview: true, grounding: { checked: 1, dropped: 1 } });
  });
  it('an entity at a place that does not hold it', async () => {
    const t = await setup();
    const lie: EntityModelPort = { id: 'lie', extract: async ({ passages }) => ({ entities: [{ kind: 'date', text: '30 April 2027', passageId: passages[0].id, start: passages[0].text.indexOf('30 April 2027'), end: passages[0].text.indexOf('30 April 2027') + 13, normalized: '2027-04-30', confidence: 0.9 }, { kind: 'date', text: '1 January 1999', passageId: passages[0].id, start: 0, end: 14, normalized: '1999-01-01', confidence: 0.9 }] }) };
    const r = await new EntityExtractionService(lie, t.structure).extract(TA, t.params, { kinds: ['date'], flagBelow: 0.6 });
    expect(r.entities.map((e) => e.text)).toEqual(['30 April 2027']);
    expect(r).toMatchObject({ grounding: { checked: 2, dropped: 1 }, note: NOT_TIED });
  });
  it('a key point whose sentence is not at its place', async () => {
    const t = await setup();
    const lie: KeyPointsModelPort = { id: 'lie', read: async ({ passages }) => ({ items: [{ kind: 'risk', text: 'A penalty applies.', passageId: passages[0].id, start: 0, end: 18, confidence: 0.9, date: null, dateText: null, periodDays: null }] }) };
    const r = await new KeyPointsService(lie, t.structure, t.audit).read(TA, t.params, { scope: 'document', pages: null, sectionId: null, items: [...ITEM_KINDS], flagBelow: 0.6 });
    expect(r).toMatchObject({ items: [], grounding: { checked: 1, dropped: 1 }, note: NOT_TIED });
  });
  it('an answer whose sources are not in the text is not given, and a partly tied answer keeps what stands (AC-INS-42)', async () => {
    const t = await setup();
    const svc = (m: QuestionModelPort) => new QuestionAnsweringService(m, t.s.layout, t.structure, t.audit);
    const lie: QuestionModelPort = { id: 'lie', answer: async ({ passages }) => ({ answered: true, answer: 'Thirty days.', evidence: [{ passageId: passages[0].id, text: 'within ten days', start: 0, end: 15 }], confidence: 0.9 }) };
    expect(await svc(lie).askDocument(TA, t.params, { question: 'When?' })).toMatchObject({ answered: false, answer: null, sources: [], note: NOT_TIED, grounding: { checked: 1, dropped: 1 } });
    const half: QuestionModelPort = { id: 'half', answer: async ({ passages }) => ({ answered: true, answer: 'See the clause.', evidence: [{ passageId: passages[0].id, text: passages[0].text.slice(0, 10), start: 0, end: 10 }, { passageId: passages[0].id, text: 'invented words', start: 0, end: 14 }], confidence: 0.9 }) };
    expect(await svc(half).askDocument(TA, t.params, { question: 'When?' })).toMatchObject({ answered: true, note: NOT_TIED, grounding: { checked: 2, dropped: 1 } });
  });
  it('an extracted value whose citation does not stand in the text is returned empty with the reason (AC-INS-42)', async () => {
    const t = await setup();
    const lie: ExtractionModelPort = { id: 'lie', extract: async ({ passages }) => ({ values: [{ field: 'invoice_no', raw: 'INV-9999', passageId: passages[0].id, start: 0, end: 8, confidence: 0.9 }] }) };
    const r = await new SchemaExtractionService(lie, t.s.layout, t.structure, t.audit).createSchemaExtraction(TA, t.params, { schema: { properties: { invoice_no: { type: 'string' } }, required: ['invoice_no'] } });
    expect(r.fields[0]).toMatchObject({ value: null, status: 'not_found', reason: NOT_TIED, citation: null });
    expect(r).toMatchObject({ valid: false, missingRequired: ['invoice_no'], grounding: { checked: 1, dropped: 1 } });
  });
});
