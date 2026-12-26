/**
 * @file    ai-masking.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the masking of data for an external AI model. In plain words: a model outside the platform never sees a value, the answer gets the values back and its sources still tie to the document, and the record has numbers only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/ai-masking.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-005
 * @ac       AC-RDX-20, AC-RDX-21, AC-RDX-22, AC-RDX-23, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract none
 * @subtask  ST-RDX01-005-BE-01
 */


import type { QuestionInput, QuestionModelPort } from '../insights/question-model';
import { StandInQuestionModel } from '../insights/question-model';
import { InMemoryRedactionTypes } from '../testing/in-memory-redactions';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { TA, body, build } from '../testing/structure-fixture';
import { AiMaskingService } from './ai-masking.service';
import { LargeDocumentService } from './large-document.service';
import { QuestionAnsweringService } from './question-answering.service';
import { StructuredOutputService } from './structured-output.service';

const EMAIL = 'asha.kumar@school.example.org';
const PAGES = [{ items: [body(720, `The registrar is reachable at ${EMAIL} for every admission query.`), body(700, 'Fees are due within thirty days of admission.')] }];

/** A model outside the platform that keeps everything it is sent and answers with the first sentence that shares words with the question. */
class SpyModel implements QuestionModelPort {
  readonly id = 'spy-external';
  readonly external = true;
  seen: QuestionInput[] = [];
  private readonly inner = new StandInQuestionModel();
  async answer(input: QuestionInput) { this.seen.push(input); return this.inner.answer(input); }
}

async function setup(model: QuestionModelPort) {
  const s = await build(PAGES as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Array<Record<string, unknown>> = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const types = new InMemoryRedactionTypes();
  const masking = new AiMaskingService(types, audit);
  return { s, written, types, svc: new QuestionAnsweringService(model, s.layout, structure, audit, masking) };
}

describe('AiMaskingService (US-RDX01-005)', () => {
  it('lets an external model see placeholders, never a value, and gives the values back in the answer and sources (AC-RDX-20, AC-RDX-21)', async () => {
    const spy = new SpyModel();
    const t = await setup(spy);
    const r = await t.svc.askDocument(TA, { document_id: t.s.id }, { question: 'Where is the registrar reachable for admission queries?' });
    expect(JSON.stringify(spy.seen)).not.toContain(EMAIL);
    expect(JSON.stringify(spy.seen)).toContain('[EMAIL_1]');
    expect(r.answered).toBe(true);
    expect(r.answer).toContain(EMAIL);
    expect(r.sources[0].text).toContain(EMAIL);
    expect(r.sources[0].end - r.sources[0].start).toBe(r.sources[0].text.length);
  });
  it('masks a value in the question too, with the same placeholder as in the document', async () => {
    const spy = new SpyModel();
    const t = await setup(spy);
    await t.svc.askDocument(TA, { document_id: t.s.id }, { question: `Is ${EMAIL} the registrar address for admission queries?` });
    expect(spy.seen[0].question).toContain('[EMAIL_1]');
    expect(spy.seen[0].question).not.toContain(EMAIL);
  });
  it('masks the data types the tenant added (AC-RDX-22)', async () => {
    const spy = new SpyModel();
    const t = await setup(spy);
    await t.types.save({ id: '66666666-6666-4666-8666-666666666666', tenantId: TA.tenantId, name: 'fee_term', label: 'Fee term', mask: 'thirty', createdBy: 'u', createdAt: new Date() });
    await t.svc.askDocument(TA, { document_id: t.s.id }, { question: 'When are fees due after admission?' });
    expect(JSON.stringify(spy.seen)).toContain('[FEE_TERM_1]');
    expect(JSON.stringify(spy.seen)).not.toContain('thirty');
  });
  it('records each request with numbers only, never a value (AC-RDX-23, AC-SEC-RDX-04)', async () => {
    const t = await setup(new SpyModel());
    await t.svc.askDocument(TA, { document_id: t.s.id }, { question: 'Where is the registrar reachable for admission queries?' });
    const entry = t.written.find((w) => w.action === 'ai.masked');
    expect(entry).toMatchObject({ tenantId: TA.tenantId, result: 'success', detail: { operation: 'ask_document', model: 'spy-external', passages: expect.any(Number), masked: 1, distinct: 1, by_type: { email: 1 } } });
    expect(JSON.stringify(t.written)).not.toContain(EMAIL);
  });
  it('leaves a model that runs inside the platform alone and writes no masking record', async () => {
    const inside = new StandInQuestionModel();
    expect(new AiMaskingService(new InMemoryRedactionTypes(), { write: async () => undefined } as never).guard(inside, TA, 'ask_document')).toBe(inside);
    const t = await setup(inside);
    const r = await t.svc.askDocument(TA, { document_id: t.s.id }, { question: 'Where is the registrar reachable for admission queries?' });
    expect(r.answer).toContain(EMAIL);
    expect(t.written.some((w) => w.action === 'ai.masked')).toBe(false);
  });
});
