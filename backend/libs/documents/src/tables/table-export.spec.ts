/**
 * @file    table-export.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of table export. In plain words: CSV quotes what needs it and makes formula-like cells safe; the workbook is a real ZIP with one sheet per table, merged cells and bold headers; the same table always gives the same bytes.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-02
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-03
 */


import { laidAt, tableItems } from '../testing/laid-at';
import { detectTables } from './table-detection';
import { matrixOf, safe, toCsv, toXlsx } from './table-export';
import { crc32 } from './zip-store';

const XS = [72, 220, 340];
const tables = (rows: string[][]) => detectTables([laidAt(1, tableItems(rows, XS, 200, 18, true))]).tables;
const entries = (zip: Buffer): Record<string, string> => {
  const out: Record<string, string> = {};
  let at = zip.readUInt32LE(zip.length - 6);
  for (let i = 0; i < zip.readUInt16LE(zip.length - 12); i++) {
    const [size, nameLen, extra, comment, local] = [zip.readUInt32LE(at + 24), zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32), zip.readUInt32LE(at + 42)];
    const name = zip.subarray(at + 46, at + 46 + nameLen).toString();
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const data = zip.subarray(start, start + size);
    expect(zip.readUInt32LE(at + 16)).toBe(crc32(data));
    out[name] = data.toString();
    at += 46 + nameLen + extra + comment;
  }
  return out;
};

describe('table export (US-RCH01-001)', () => {
  const sales = tables([['Item', 'Qty', 'Price'], ['Apples, red', '12', '3.50'], ['Say "hi"', '7', '4.25']]);
  it('writes the rows as CSV, quoting commas and quotes, with CR LF line ends (AC-RCH-02)', () => {
    expect(toCsv(sales[0])).toBe('Item,Qty,Price\r\n"Apples, red",12,3.50\r\n"Say ""hi""",7,4.25\r\n');
    expect(matrixOf(sales[0])[1]).toEqual(['Apples, red', '12', '3.50']);
  });
  it('makes a cell that starts like a formula safe, but leaves numbers alone (AC-RCH-02)', () => {
    expect(safe('=SUM(A1:A9)')).toBe("'=SUM(A1:A9)");
    expect(['+1+1', '-cmd', '@x'].map(safe)).toEqual(["'+1+1", "'-cmd", "'@x"]);
    expect(['-5', '+2.5', '12', 'text'].map(safe)).toEqual(['-5', '+2.5', '12', 'text']);
    expect(toCsv(tables([['A', 'B', 'C'], ['=1+1', 'x', 'y'], ['p', 'q', 'r']])[0])).toContain("'=1+1");
  });
  it('writes a workbook that is a ZIP with one sheet per table, bold headers, numbers and text (AC-RCH-02)', () => {
    const files = entries(toXlsx(sales));
    expect(Object.keys(files)).toEqual(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml']);
    expect(files['xl/workbook.xml']).toContain('<sheet name="t1" sheetId="1" r:id="rId1"/>');
    const sheet = files['xl/worksheets/sheet1.xml'];
    expect(sheet).toContain('<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Item</t></is></c>');
    expect(sheet).toContain('<c r="B2"><v>12</v></c>');
    expect(sheet).toContain('<c r="C2"><v>3.50</v></c>');
    expect(sheet).toContain('Say &quot;hi&quot;');
  });
  it('keeps a merged cell merged, never writes a formula, and gives the same bytes for the same table', () => {
    const merged = detectTables([laidAt(1, [['Fruit sales this year', 72, 200, 250, true], ...tableItems([['Apples', '12', '3.50'], ['Pears', '7', '4.25']], XS, 218)])]).tables;
    const sheet = entries(toXlsx(merged))['xl/worksheets/sheet1.xml'];
    expect(sheet).toContain('<mergeCells count="1"><mergeCell ref="A1:B1"/></mergeCells>');
    const evil = entries(toXlsx(tables([['A', 'B', 'C'], ['=1+1', '@x', 'y'], ['p', 'q', 'r']])))['xl/worksheets/sheet1.xml'];
    expect(evil).not.toContain('<f>');
    expect(toXlsx(sales).equals(toXlsx(sales))).toBe(true);
  });
});
