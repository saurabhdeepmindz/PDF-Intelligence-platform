/**
 * @file    table-extraction.service.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the tables of a document. In plain words: a real PDF with a table gives its table with place and header; CSV and Excel exports, pages and one table can be asked for; wrong input is refused naming the field; another tenant finds nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-01
 */


import { ADMIN, OTHER, TA, build, code } from '../testing/structure-fixture';
import { TableExtractionService } from './table-extraction.service';

const row = (y: number, a: string, b: string, c: string, bold = false) => [{ x: 72, y, text: a, size: 11, font: bold ? 'F2' : 'F1' }, { x: 220, y, text: b, size: 11, font: bold ? 'F2' : 'F1' }, { x: 340, y, text: c, size: 11, font: bold ? 'F2' : 'F1' }];
const PAGES = [
  { items: [{ x: 72, y: 715, text: 'Fruit sales', size: 18, font: 'F2' }, ...row(650, 'Item', 'Qty', 'Price', true), ...row(632, 'Apples', '12', '3.50'), ...row(614, 'Pears', '7', '4.25')] },
  { items: [{ x: 72, y: 700, text: 'A closing page with one line of words and no table at all.', size: 11 }] },
];
async function setup(pages = PAGES) {
  const s = await build(pages as never);
  return { s, svc: new TableExtractionService(s.layout) };
}

describe('TableExtractionService (US-RCH01-001)', () => {
  it('gives the table of a real PDF with its page, place, cells and header (AC-RCH-01, AC-RCH-03, AC-RCH-04)', async () => {
    const t = await setup();
    const r = await t.svc.getContentTables(TA, { document_id: t.s.id }, {});
    expect(r).toMatchObject({ documentId: t.s.id, format: 'json', flagged: 0, note: null, files: [] });
    expect(r.tables).toHaveLength(1);
    const x = r.tables[0];
    expect([x.id, x.page, x.rowCount, x.columnCount, x.headerRows]).toEqual(['t1', 1, 3, 3, 1]);
    expect(x.cells.filter((c) => c.row === 2).map((c) => c.text)).toEqual(['Apples', '12', '3.50']);
    expect(x.cells.every((c) => c.page === 1)).toBe(true);
  });
  it('gives each table as CSV, or all of them as one Excel workbook, when asked (AC-RCH-02)', async () => {
    const t = await setup();
    const csv = await t.svc.getContentTables(TA, { document_id: t.s.id }, { format: 'csv' });
    expect(csv.files).toEqual([{ tableId: 't1', fileName: 'table-t1.csv', mediaType: 'text/csv', encoding: 'utf-8', content: 'Item,Qty,Price\r\nApples,12,3.50\r\nPears,7,4.25\r\n' }]);
    const x = await t.svc.getContentTables(TA, { document_id: t.s.id }, { format: 'xlsx' });
    expect(x.files).toHaveLength(1);
    expect(x.files[0]).toMatchObject({ tableId: null, encoding: 'base64', fileName: `tables-${t.s.id}.xlsx` });
    expect(Buffer.from(x.files[0].content, 'base64').subarray(0, 2).toString()).toBe('PK');
  });
  it('limits the answer to some pages or one table, and flags below the level given (AC-RCH-05)', async () => {
    const t = await setup();
    expect((await t.svc.getContentTables(TA, { document_id: t.s.id }, { pages: '2' })).note).toBe('no table was found on these pages');
    expect((await t.svc.getContentTables(TA, { document_id: t.s.id }, { pages: '1-2', table_id: 't1' })).tables).toHaveLength(1);
    expect(await code(t.svc.getContentTables(TA, { document_id: t.s.id }, { table_id: 't9' }))).toBe('NOT_FOUND');
    const strict = await t.svc.getContentTables(TA, { document_id: t.s.id }, { flag_below: '100' });
    expect(strict).toMatchObject({ flagBelow: 1, flagged: 1 });
    expect(strict.tables[0]).toMatchObject({ needsReview: true });
  });
  it('says so when the document has no table, instead of an empty answer without a word', async () => {
    const t = await setup([PAGES[1]]);
    expect(await t.svc.getContentTables(TA, { document_id: t.s.id }, {})).toMatchObject({ tables: [], note: 'no table was found in the document' });
  });
  it('refuses wrong input, naming the field', async () => {
    const t = await setup();
    for (const q of [{ format: 'docx' }, { table_id: 'x1' }, { flag_below: '101' }, { flag_below: '-1' }, { extra: '1' }, { pages: 'a' }, { pages: '9' }, { pages: '3-1' }]) expect(await code(t.svc.getContentTables(TA, { document_id: t.s.id }, q))).toBe('VALIDATION_FAILED');
    const e = await t.svc.getContentTables(TA, { document_id: t.s.id }, { pages: '9' }).catch((x: Error & { fields: Array<{ field: string }> }) => x) as Error & { fields: Array<{ field: string }> };
    expect(e.fields.map((f) => f.field)).toEqual(['pages']);
  });
  it('is refused for another tenant, the platform administrator and an unknown document', async () => {
    const t = await setup();
    expect(await code(t.svc.getContentTables(OTHER, { document_id: t.s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(t.svc.getContentTables(ADMIN, { document_id: t.s.id }, {}))).not.toBe('OK');
    expect(await code(t.svc.getContentTables(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }, {}))).toBe('NOT_FOUND');
  });
});

describe('refusals are recorded (US-RCH01-008)', () => {
  it('writes a refusal for a wrong page range, with the code and operation and no document text (AC-SEC-RCH-04)', async () => {
    const t = await setup();
    const written: Array<Record<string, unknown>> = [];
    const svc = new TableExtractionService(t.s.layout, { write: async (e: object) => { written.push(e as Record<string, unknown>); } });
    await expect(svc.getContentTables(TA, { document_id: t.s.id }, { pages: '9' })).rejects.toThrow('VALIDATION_FAILED');
    expect(written).toEqual([{ actorId: TA.userId, action: 'document.refused', tenantId: TA.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'content' } }]);
    await svc.getContentTables(TA, { document_id: t.s.id }, { table_id: 't99' }).catch(() => undefined);
    expect(written.at(-1)).toMatchObject({ tenantId: TA.tenantId, result: 'refused', detail: { code: 'NOT_FOUND', operation: 'content' } });
    expect(JSON.stringify(written)).not.toContain('Fruit');
  });
});
