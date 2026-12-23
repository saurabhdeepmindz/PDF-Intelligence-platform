/**
 * @file    extraction-correction.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the correction of a table, a form field and a pair: cells, rows, columns, locked values, and that the value given in is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-05
 */



import { correctTable, correctValue } from './extraction-correction';
import type { FieldValue, TableValue } from './extraction-correction';

const cell = (row: number, column: number, text: string, extra: Partial<TableValue['cells'][number]> = {}) => ({ row, column, rowSpan: 1, columnSpan: 1, text, header: row === 1, ...extra });
const TABLE: TableValue = { kind: 'table', rowCount: 3, columnCount: 3, headerRows: 1, caption: null, cells: [cell(1, 1, 'Item'), cell(1, 2, 'Qty'), cell(1, 3, 'Price'), cell(2, 1, 'Apples'), cell(2, 2, '12'), cell(2, 3, '3.50'), cell(3, 1, 'Pears'), cell(3, 2, '7'), cell(3, 3, '4.25')] };
const texts = (t: TableValue) => t.cells.map((c) => `${c.row}.${c.column}:${c.text}`);

describe('correctTable', () => {
  it('changes the text of cells and leaves the value it was given as it was', () => {
    const before = JSON.stringify(TABLE);
    const t = correctTable(TABLE, { baseRevision: 1, cells: [{ row: 2, column: 2, text: '13' }] });
    expect(t.cells.find((c) => c.row === 2 && c.column === 2)!.text).toBe('13');
    expect(JSON.stringify(TABLE)).toBe(before);
  });
  it('deletes a row and the rows below move up', () => {
    const t = correctTable(TABLE, { baseRevision: 1, deleteRows: [2] });
    expect([t.rowCount, t.columnCount]).toEqual([2, 3]);
    expect(texts(t).slice(3)).toEqual(['2.1:Pears', '2.2:7', '2.3:4.25']);
  });
  it('deletes a column and the columns to its right move left; deleting the header row lowers the header count', () => {
    const t = correctTable(TABLE, { baseRevision: 1, deleteColumns: [2], deleteRows: [1] });
    expect([t.rowCount, t.columnCount, t.headerRows]).toEqual([2, 2, 0]);
    expect(texts(t)).toEqual(['1.1:Apples', '1.2:3.50', '2.1:Pears', '2.2:4.25']);
  });
  it('changes cells on the numbers the reviewer saw, before it deletes', () => {
    const t = correctTable(TABLE, { baseRevision: 1, cells: [{ row: 3, column: 1, text: 'Plums' }], deleteRows: [2] });
    expect(texts(t).slice(3)).toEqual(['2.1:Plums', '2.2:7', '2.3:4.25']);
  });
  it('refuses a cell that is not there, a row or column outside the table, a merged cell and the last row', () => {
    const merged: TableValue = { ...TABLE, cells: [cell(1, 1, 'Wide', { columnSpan: 2 }), cell(1, 3, 'x'), cell(2, 1, 'a'), cell(2, 2, 'b'), cell(2, 3, 'c'), cell(3, 1, 'd'), cell(3, 2, 'e'), cell(3, 3, 'f')] };
    const fail = (f: () => unknown): string => { try { f(); return 'ok'; } catch (e) { return (e as { fields: { field: string }[] }).fields[0].field; } };
    expect(fail(() => correctTable(TABLE, { baseRevision: 1, cells: [{ row: 9, column: 1, text: 'x' }] }))).toBe('cells');
    expect(fail(() => correctTable(TABLE, { baseRevision: 1, deleteRows: [4] }))).toBe('delete_rows');
    expect(fail(() => correctTable(TABLE, { baseRevision: 1, deleteColumns: [1, 2, 3] }))).toBe('delete_columns');
    expect(fail(() => correctTable(merged, { baseRevision: 1, deleteColumns: [2] }))).toBe('delete_columns');
    expect(fail(() => correctTable(merged, { baseRevision: 1, deleteColumns: [1] }))).toBe('delete_columns');
  });
});
describe('correctValue', () => {
  const F: FieldValue = { kind: 'field', label: 'full_name', value: 'Asha Rao', locked: false };
  it('changes the label and the value', () => {
    expect(correctValue(F, { baseRevision: 1, label: 'Name', value: 'Asha R. Rao' })).toEqual({ kind: 'field', label: 'Name', value: 'Asha R. Rao', locked: false });
    expect(correctValue(F, { baseRevision: 1, value: null }).value).toBeNull();
    expect(F.value).toBe('Asha Rao');
  });
  it('does not change the value of a locked field, but may change its label', () => {
    const L = { ...F, locked: true, value: null };
    expect(() => correctValue(L, { baseRevision: 1, value: 'x' })).toThrow('VALIDATION_FAILED');
    expect(correctValue(L, { baseRevision: 1, label: 'PIN' }).label).toBe('PIN');
  });
});
