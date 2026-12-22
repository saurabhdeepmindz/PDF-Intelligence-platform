/**
 * @file    schema-extraction.service.spec.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Tests of the data extraction to a schema (US-INS01-004): values with their source, empty values with a reason, confidence and review flags, the check against the schema, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-INS01-004
 * @ac       AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-02
 */


import { StandInExtractionModel } from '../insights/extraction-model';
import type { ExtractionModelPort } from '../insights/extraction-model';
import { checkValue, extractionRequest } from '../insights/extraction-schema';
import type { FieldSpec } from '../insights/extraction-schema';
import { StandInStructureModel } from '../structuring/hybrid-structure';
import { OTHER, TA, body, build, code } from '../testing/structure-fixture';
import { LargeDocumentService } from './large-document.service';
import { SchemaExtractionService } from './schema-extraction.service';
import { StructuredOutputService } from './structured-output.service';

const PAGES = [
  { items: [
    body(720, 'Invoice No: INV-2025-0042'),
    body(700, 'Customer: Northwind Traders Pvt Ltd'),
    body(680, 'Invoice Date: 12 March 2025'),
    body(660, 'Total Amount: Rs. 1,25,000'),
    body(640, 'Status: Paid'),
    body(620, 'Quantity: 12.5 units'),
  ] },
];
const SCHEMA = { schema: { properties: {
  invoice_number: { type: 'string', description: 'the invoice number' },
  customer: { type: 'string' },
  invoice_date: { type: 'date' },
  total_amount: { type: 'number', minimum: 0 },
  status: { type: 'string', enum: ['Paid', 'Unpaid'] },
  purchase_order: { type: 'string' },
}, required: ['invoice_number', 'purchase_order'] } };
async function setup(pages = PAGES, model: ExtractionModelPort = new StandInExtractionModel()) {
  const s = await build(pages as never);
  const structure = new StructuredOutputService(s.layout, new LargeDocumentService(s.layout, new StandInStructureModel()));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  return { s, written, svc: new SchemaExtractionService(model, s.layout, structure, audit) };
}
const run = (t: Awaited<ReturnType<typeof setup>>, input: unknown = SCHEMA) => t.svc.createSchemaExtraction(TA, { document_id: t.s.id }, input);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));
const spec = (o: Partial<FieldSpec>): FieldSpec => ({ name: 'x', type: 'string', description: '', enum: null, minLength: null, maxLength: null, minimum: null, maximum: null, ...o });

describe('SchemaExtractionService (US-INS01-004)', () => {
  it('fills the values asked for, typed, each with its source (AC-INS-14, AC-INS-15)', async () => {
    const r = await run(await setup());
    const by = Object.fromEntries(r.fields.map((f) => [f.name, f]));
    expect(by.invoice_number).toMatchObject({ value: 'INV-2025-0042', status: 'found', type: 'string' });
    expect(by.customer.value).toBe('Northwind Traders Pvt Ltd');
    expect(by.invoice_date.value).toBe('2025-03-12');
    expect(by.total_amount.value).toBe(125000);
    expect(by.status.value).toBe('Paid');
    expect(by.invoice_number.citation).toMatchObject({ page: 1, text: 'INV-2025-0042' });
    expect(by.invoice_number.citation!.blockId).toMatch(/\S/);
    expect(by.invoice_number.citation!.bbox.width).toBeGreaterThan(0);
    expect(by.invoice_number.citation!.end - by.invoice_number.citation!.start).toBe('INV-2025-0042'.length);
    expect(r).toMatchObject({ generatedBy: 'ai', model: 'stand-in-extraction-1', flagBelow: 0.6, note: null });
  });
  it('returns a value that is not in the document empty with a reason, and never invents it (AC-INS-16)', async () => {
    const r = await run(await setup());
    const po = r.fields.find((f) => f.name === 'purchase_order')!;
    expect(po).toMatchObject({ value: null, status: 'not_found', reason: 'the document does not contain this value', confidence: 0, needsReview: true, citation: null });
    expect(r.missingRequired).toEqual(['purchase_order']);
    expect(r.valid).toBe(false);
  });
  it('gives each value a confidence and flags the low ones for review (AC-INS-17)', async () => {
    const t = await setup();
    const strict = await run(t, { schema: SCHEMA.schema, flag_below: 90 });
    expect(strict.fields.every((f) => f.confidence >= 0 && f.confidence <= 1)).toBe(true);
    const found = strict.fields.filter((f) => f.status === 'found');
    expect(found.every((f) => f.needsReview === f.confidence < 0.9)).toBe(true);
    expect(strict.flagged).toBe(strict.fields.filter((f) => f.needsReview).length);
    expect(strict.flagged).toBeGreaterThan(1);
  });
  it('checks every value against the schema and refuses the one that does not fit, with the reason (AC-INS-18)', async () => {
    const loose: ExtractionModelPort = { id: 'loose', extract: async ({ passages, fields }) => ({ values: fields.flatMap((f) => passages.flatMap((p) => { const m = new RegExp(`${f.name.split('_')[0]}[^:]*:\\s*(.+)`, 'i').exec(p.text); return m ? [{ field: f.name, raw: m[1], passageId: p.id, start: p.text.indexOf(m[1]), end: p.text.indexOf(m[1]) + m[1].length, confidence: 0.9 }] : []; })) }) };
    const r = await run(await setup(PAGES, loose), { schema: { properties: { customer: { type: 'number' }, status: { type: 'string', enum: ['Open', 'Closed'] }, total_amount: { type: 'number', maximum: 1000 }, quantity: { type: 'integer' }, invoice_date: { type: 'boolean' } } } });
    const by = Object.fromEntries(r.fields.map((f) => [f.name, f]));
    expect(by.customer).toMatchObject({ value: null, status: 'rejected', needsReview: true });
    expect(by.customer.reason).toBe('found "Northwind Traders Pvt Ltd", but "Northwind Traders Pvt Ltd" is not a number');
    expect(by.status.reason).toBe('found "Paid", but "Paid" is not one of the values allowed: Open, Closed');
    expect(by.total_amount.reason).toBe('found "Rs. 1,25,000", but 125000 is above the maximum of 1000');
    expect(by.quantity.reason).toBe('found "12.5 units", but 12.5 is not a whole number');
    expect(by.invoice_date.status).toBe('rejected');
    expect(by.customer.citation).not.toBeNull();
    expect(r.valid).toBe(true);
  });
  it('types dates, numbers, yes and no, and keeps the limits of a text (AC-INS-18)', () => {
    expect(checkValue(spec({ type: 'date' }), '5 March 2025')).toEqual({ value: '2025-03-05' });
    expect(checkValue(spec({ type: 'date' }), '05/03/2025')).toEqual({ value: '2025-03-05' });
    expect(checkValue(spec({ type: 'date' }), 'March 5, 2025')).toEqual({ value: '2025-03-05' });
    expect(checkValue(spec({ type: 'date' }), '31/02/2025')).toEqual({ reason: '"31/02/2025" is not a date that exists' });
    expect(checkValue(spec({ type: 'number' }), '$1,200.50')).toEqual({ value: 1200.5 });
    expect(checkValue(spec({ type: 'boolean' }), 'Yes')).toEqual({ value: true });
    expect(checkValue(spec({ type: 'boolean' }), 'maybe')).toEqual({ reason: '"maybe" is not yes or no' });
    expect(checkValue(spec({ enum: ['Paid'] }), 'paid')).toEqual({ value: 'Paid' });
    expect(checkValue(spec({ maxLength: 3 }), 'abcd')).toEqual({ reason: 'the text is longer than 3 characters' });
    expect(checkValue(spec({ minLength: 5 }), 'abcd')).toEqual({ reason: 'the text is shorter than 5 characters' });
    expect(checkValue(spec({ type: 'number', minimum: 10 }), '5')).toEqual({ reason: '5 is below the minimum of 10' });
  });
  it('drops what the model returns outside the schema and says so when the model fails or the page is empty (AC-INS-16)', async () => {
    const odd: ExtractionModelPort = { id: 'odd', extract: async () => ({ values: [{ field: 'other', raw: 'x', passageId: 'nope', start: 0, end: 1, confidence: 1 }, { field: 'customer', raw: 'x', passageId: 'nope', start: 0, end: 1, confidence: 1 }] }) };
    expect((await run(await setup(PAGES, odd))).fields.every((f) => f.value === null && f.status === 'not_found')).toBe(true);
    const down = await setup(PAGES, { id: 'broken', extract: async () => { throw new Error('the provider is not available'); } });
    const r = await run(down);
    expect(r.note).toBe('the model could not answer: the provider is not available');
    expect(r.fields.every((f) => f.value === null && f.reason === r.note)).toBe(true);
    expect((await run(await setup([{ items: [] }] as never))).note).toBe('there is no readable text to read values from');
  });
  it('audits the extraction without any value or text (AC-SEC-INS-04)', async () => {
    const t = await setup();
    await run(t);
    expect(t.written.at(-1)).toMatchObject({ action: 'document.extracted', result: 'success', detail: { operation: 'extraction', model: 'stand-in-extraction-1', fields: 6, found: 5, valid: false } });
    expect(JSON.stringify(t.written)).not.toMatch(/INV-2025|Northwind|1,25,000/);
  });
  it('refuses another tenant and an unknown document (AC-SEC-INS-01)', async () => {
    const t = await setup();
    expect(await code(t.svc.createSchemaExtraction(OTHER, { document_id: t.s.id }, SCHEMA))).toBe('NOT_FOUND');
    expect(await code(t.svc.createSchemaExtraction(TA, { document_id: 'nope' }, SCHEMA))).not.toBe('');
  });
  it('refuses a body outside the contract with the field named and audits the refusal (AC-SEC-INS-02)', async () => {
    const t = await setup();
    const ask = (b: unknown) => fieldsOf(run(t, b));
    const p = (o: unknown, extra: Record<string, unknown> = {}) => ({ schema: { properties: { a: o }, ...extra } });
    expect(await ask(null)).toEqual(['body: send an object with a schema']);
    expect(await ask({})).toEqual(['schema: give an object with properties']);
    expect(await ask({ schema: { properties: {} } })).toEqual(['schema.properties: name 1 to 50 values']);
    expect(await ask({ schema: { properties: { a: { type: 'string' } }, other: 1 } })).toEqual(['schema.other: this field is not part of the contract']);
    expect(await ask({ schema: { properties: { '1bad': { type: 'string' } } } })).toEqual(['schema.properties.1bad: a name starts with a letter and has letters, digits and underscores only (up to 48)']);
    expect(await ask(p({ type: 'object' }))).toEqual(['schema.properties.a.type: give one of: string, number, integer, boolean, date']);
    expect(await ask(p({ type: 'string', pattern: '.*' }))).toEqual(['schema.properties.a.pattern: this field is not part of the contract']);
    expect(await ask(p({ type: 'number', enum: ['x'] }))).toEqual(['schema.properties.a.enum: a list of values goes with the type string']);
    expect(await ask(p({ type: 'string', minimum: 1 }))).toEqual(['schema.properties.a.minimum: goes with the type number or integer']);
    expect(await ask(p({ type: 'string' }, { required: ['b'] }))).toEqual(['schema.required: give a list of names that are in properties']);
    expect(await ask({ schema: SCHEMA.schema, flag_below: 101 })).toEqual(['flag_below: give a whole number from 0 to 100 (percent)']);
    expect(await ask({ ...SCHEMA, extra: 1 })).toEqual(['extra: this field is not part of the contract']);
    expect(extractionRequest({ schema: { properties: Object.fromEntries(Array.from({ length: 51 }, (_, i) => [`f${i}`, { type: 'string' }])) } })).toEqual([{ field: 'schema.properties', problem: 'name 1 to 50 values' }]);
    expect(t.written.some((e) => (e as { action?: string }).action === 'document.refused')).toBe(true);
  });
});
