/**
 * @file    table-detection.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of table detection. In plain words: a table without borders is found by its alignment; each table and cell carries its page and place; merged cells and header rows are reported; a table over two pages is one table; prose in columns is not a table; a doubtful table is flagged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-02
 */


import { laidAt, tableItems } from '../testing/laid-at';
import type { At } from '../testing/laid-at';
import { detectTables, headerRowsOf } from './table-detection';
import { columnsOf, gridOf, rowsOf, runsOf } from './table-grid';

const XS = [72, 220, 340];
const SALES = [['Item', 'Qty', 'Price'], ['Apples', '12', '3.50'], ['Pears', '7', '4.25'], ['Plums', '30', '1.10']];
const page = (extra: At[] = [], rows = SALES, bold = true) => laidAt(1, [['Annual report', 72, 60, 200, true, 'title'], ...tableItems(rows, XS, 200, 18, bold), ...extra]);

describe('detectTables (US-RCH01-001)', () => {
  it('finds a table without borders by the alignment of its text (AC-RCH-01)', () => {
    const r = detectTables([page()]);
    expect(r.tables).toHaveLength(1);
    const t = r.tables[0];
    expect([t.id, t.rowCount, t.columnCount, t.page, t.pages]).toEqual(['t1', 4, 3, 1, [1]]);
    expect(t.cells.filter((c) => c.row === 2).map((c) => c.text)).toEqual(['Apples', '12', '3.50']);
    expect(r.note).toBeNull();
  });
  it('says so when there is no table, and does not take text in one column or prose in two columns for one (AC-RCH-01)', () => {
    expect(detectTables([laidAt(1, [['One', 72, 100], ['Two', 72, 118], ['Three', 72, 136]])])).toMatchObject({ tables: [], note: 'no table was found in the document' });
    const left = 'This is a long line of ordinary prose that goes on for quite a while in the left column';
    const right = 'This is another long line of ordinary prose in the right hand column of the page text';
    const prose = laidAt(1, [0, 1, 2, 3].flatMap((i): At[] => [[left, 72, 100 + 15 * i, 220], [right, 330, 100 + 15 * i, 220]]));
    expect(detectTables([prose]).tables).toEqual([]);
  });
  it('gives the page and the place of the table and of every cell (AC-RCH-03)', () => {
    const t = detectTables([page()]).tables[0];
    expect(t.bbox.x).toBe(72);
    expect(t.bbox.y).toBe(200);
    expect(t.parts).toEqual([{ page: 1, bbox: t.bbox, firstRow: 1, lastRow: 4 }]);
    const c = t.cells.find((x) => x.text === 'Pears');
    expect(c).toMatchObject({ page: 1, row: 3, column: 1, blockIds: ['p1-b8'] });
    expect(c?.bbox).toMatchObject({ x: 72, y: 236 });
    expect(t.cells.find((x) => x.text === 'Price')).toMatchObject({ row: 1, column: 3, header: true });
  });
  it('reports a bold first row as a header row, and text over numbers as one too (AC-RCH-04)', () => {
    expect(detectTables([page()]).tables[0]).toMatchObject({ headerRows: 1 });
    expect(detectTables([page([], SALES, false)]).tables[0].headerRows).toBe(1);
    expect(detectTables([page([], [['A', 'B', 'C'], ['D', 'E', 'F']], false)]).tables[0].headerRows).toBe(0);
    expect(detectTables([page()]).tables[0].cells.filter((c) => c.header).map((c) => c.text)).toEqual(['Item', 'Qty', 'Price']);
  });
  it('reports a cell that spans columns, and a first-column cell that spans rows as a guess (AC-RCH-04)', () => {
    const spans: At[] = [['Fruit sales this year', 72, 200, 250, true], ...tableItems(SALES.slice(1), XS, 218)];
    const t = detectTables([laidAt(1, [...spans])]).tables[0];
    expect(t.cells.find((c) => c.text.startsWith('Fruit'))).toMatchObject({ row: 1, column: 1, columnSpan: 2, merged: true });
    const rows = [['Group', 'Item', 'Qty'], ['Fruit', 'Apples', '12'], ['', 'Pears', '7'], ['Nuts', 'Pecan', '3'], ['', 'Walnut', '9']];
    const g = detectTables([page([], rows)]).tables[0];
    expect(g.cells.find((c) => c.text === 'Fruit')).toMatchObject({ rowSpan: 2, merged: true });
    expect(g.mergedCells).toBe(2);
    expect(g).toMatchObject({ needsReview: true, reason: expect.stringContaining('merged cell was guessed') });
  });
  it('joins a table that goes on over the next page, dropping a repeated header (AC-RCH-01, AC-RCH-03)', () => {
    const first = laidAt(1, tableItems(SALES, XS, 600, 18, true));
    const second = laidAt(2, tableItems([SALES[0], ['Figs', '5', '9.99'], ['Dates', '8', '2.20']], XS, 60, 18, true));
    const t = detectTables([first, second]).tables;
    expect(t).toHaveLength(1);
    expect(t[0]).toMatchObject({ continued: true, pages: [1, 2], rowCount: 6, headerRows: 1 });
    expect(t[0].parts.map((p) => [p.page, p.firstRow, p.lastRow])).toEqual([[1, 1, 4], [2, 5, 6]]);
    expect(t[0].cells.filter((c) => c.row === 5).map((c) => [c.text, c.page])).toEqual([['Figs', 2], ['5', 2], ['9.99', 2]]);
  });
  it('keeps two tables apart when the second does not start at the head of the next page, or has other columns', () => {
    const a = laidAt(1, tableItems(SALES, XS, 600));
    expect(detectTables([a, laidAt(2, [['Some text', 72, 60], ...tableItems(SALES, XS, 300)])]).tables).toHaveLength(2);
    expect(detectTables([a, laidAt(2, tableItems(SALES, [72, 260, 480], 60))]).tables).toHaveLength(2);
  });
  it('flags a table the layout makes doubtful, with the reason, and not a clear one (AC-RCH-05)', () => {
    const sparse = [['A', 'B', 'C', 'D'], ['E', 'F', '', ''], ['G', '', 'H', ''], ['', 'I', '', 'J'], ['K', '', 'L', '']];
    const r = detectTables([laidAt(1, tableItems(sparse, [72, 180, 290, 400]))], 0.9);
    expect(r.tables[0]).toMatchObject({ needsReview: true, reason: expect.stringContaining('many cells are empty') });
    expect(r.flagged).toBe(1);
    expect(detectTables([page()]).tables[0]).toMatchObject({ needsReview: false, reason: null });
    expect(detectTables([page()], 0.99).tables[0].needsReview).toBe(true);
  });
  it('names a caption next to the table', () => {
    expect(detectTables([page([['Table 1. Sales of fruit', 72, 170, 200, false, 'caption']])]).tables[0].caption).toBe('Table 1. Sales of fruit');
  });
});

describe('table grid', () => {
  it('puts blocks in rows by height, runs of rows apart by distance, and finds columns without borders', () => {
    const rows = rowsOf(page().blocks);
    expect(rows.map((r) => r.blocks.length)).toEqual([1, 3, 3, 3, 3]);
    expect(runsOf(rows)).toHaveLength(1);
    expect(columnsOf(runsOf(rows)[0])).toHaveLength(3);
    expect(runsOf(rowsOf(laidAt(1, [...tableItems(SALES, XS, 100), ...tableItems(SALES, XS, 400)]).blocks))).toHaveLength(2);
  });
  it('knows headings from a grid', () => {
    const g = gridOf(runsOf(rowsOf(page().blocks))[0], columnsOf(runsOf(rowsOf(page().blocks))[0]));
    expect(headerRowsOf(g)).toBe(1);
  });
});
