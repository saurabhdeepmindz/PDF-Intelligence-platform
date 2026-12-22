/**
 * @file    form-field-extraction.service.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the form fields of a document. In plain words: a real PDF with a form gives its fields with empty ones listed; type, page and empty narrow the answer; a document with no form says so; wrong input is refused naming the field; another tenant finds nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-01
 */


import { buildFormPdf } from '../testing/form-pdf-builder';
import { ADMIN, OTHER, TA, buildFrom, code } from '../testing/structure-fixture';
import { FormFieldExtractionService } from './form-field-extraction.service';

const FIELDS = [{ name: 'full_name', value: 'Asha Rao', required: true }, { name: 'email' }, { name: 'agree', type: 'checkbox' as const, checked: true }, { name: 'city', type: 'choice' as const, options: ['Pune', 'Delhi'], page: 2 }];
async function setup(o = { fields: FIELDS, pages: 2 }) {
  const s = await buildFrom(buildFormPdf(o));
  return { s, svc: new FormFieldExtractionService(s.layout, s.docs, s.storage) };
}

describe('FormFieldExtractionService (US-RCH01-003)', () => {
  it('lists every field, empty ones included, with the form summary (AC-RCH-10, AC-RCH-11, AC-RCH-12)', async () => {
    const t = await setup();
    const r = await t.svc.getContentFields(TA, { document_id: t.s.id }, {});
    expect(r.form).toEqual({ type: 'acroform', fieldCount: 4, emptyCount: 2, requiredCount: 1 });
    expect(r.fields.map((f) => [f.name, f.type, f.value, f.empty, f.page])).toEqual([['full_name', 'text', 'Asha Rao', false, 1], ['email', 'text', null, true, 1], ['agree', 'checkbox', 'Yes', false, 1], ['city', 'choice', null, true, 2]]);
    expect(r.note).toBeNull();
  });
  it('narrows the answer by type, by page and by empty (AC-RCH-12)', async () => {
    const t = await setup();
    const ask = async (q: Record<string, string>) => (await t.svc.getContentFields(TA, { document_id: t.s.id }, q)).fields.map((f) => f.name);
    expect(await ask({ type: 'text' })).toEqual(['full_name', 'email']);
    expect(await ask({ empty: 'true' })).toEqual(['email', 'city']);
    expect(await ask({ empty: 'false' })).toEqual(['full_name', 'agree']);
    expect(await ask({ pages: '2' })).toEqual(['city']);
  });
  it('says so when the document has no form fields, instead of an empty answer without a reason (AC-RCH-13)', async () => {
    const none = await setup({ fields: [], pages: 1 });
    expect(await none.svc.getContentFields(TA, { document_id: none.s.id }, {})).toMatchObject({ fields: [], form: { type: 'acroform', fieldCount: 0 }, note: 'the document has no form fields' });
    const plain = await buildFrom(buildFormPdf({ fields: [{ name: 'x' }], noForm: true }));
    expect(await new FormFieldExtractionService(plain.layout, plain.docs, plain.storage).getContentFields(TA, { document_id: plain.id }, {})).toMatchObject({ form: { type: 'none' }, note: 'the document has no form fields' });
  });
  it('refuses wrong input naming the field', async () => {
    const t = await setup();
    for (const q of [{ type: 'dial' }, { empty: 'maybe' }, { pages: '9' }, { pages: 'a' }, { extra: '1' }]) expect(await code(t.svc.getContentFields(TA, { document_id: t.s.id }, q))).toBe('VALIDATION_FAILED');
  });
  it('is refused for another tenant, the platform administrator and an unknown document', async () => {
    const t = await setup();
    expect(await code(t.svc.getContentFields(OTHER, { document_id: t.s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(t.svc.getContentFields(ADMIN, { document_id: t.s.id }, {}))).not.toBe('OK');
    expect(await code(t.svc.getContentFields(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }, {}))).toBe('NOT_FOUND');
  });
});
