/**
 * @file    office-files.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the Word, Excel and PowerPoint files of the content. In plain words: the tables become tables with their cells, the sections are kept in order, the parts that cannot be held are listed, and the files are well formed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/office-files.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-002
 * @ac       AC-GEN-06, AC-GEN-07, AC-GEN-08, AC-GEN-09, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-002-BE-05
 */


import { readParts, zipEntries } from './convert/office-zip';
import type { ExportContent } from './export-model';
import { tablesBefore, unconvertedOf } from './office-tables';
import { writeExport } from './export-writers';
import type { DetectedTable } from '../tables/table-detection';
import { xlsxText, pptxText, docxText } from './convert/office-text';

const AT = new Date('2026-12-25T10:00:00Z');
const table = (id: string, page: number, over: Partial<DetectedTable> = {}): DetectedTable => ({
  id, page, pages: [page], bbox: { x: 0, y: 0, width: 1, height: 1 }, parts: [], rowCount: 3, columnCount: 2, headerRows: 1, caption: 'Fruit <sales>', confidence: 0.9, needsReview: false, reason: null, continued: false, mergedCells: 0,
  cells: [['Item', 'Qty'], ['Apples', '12'], ['Pears & plums', '7']].flatMap((r, i) => r.map((text, j) => ({ row: i + 1, column: j + 1, rowSpan: 1, columnSpan: 1, text, header: i === 0, page, bbox: null, blockIds: [], merged: false }))),
  ...over,
}) as unknown as DetectedTable;
const C: ExportContent = {
  documentId: '11111111-1111-4111-8111-111111111111', title: 'Fees & rules', version: 2, revision: 4, source: 'review', approved: true,
  nodes: [{ id: 'n1', parentId: null, level: 1, order: 1, number: '1.', title: 'Intro', text: 'First text.', page: 1 }, { id: 'n2', parentId: null, level: 1, order: 2, number: '2.', title: 'Prices', text: 'Second text.\nMore.', page: 3 }],
  tables: [table('t1', 2), table('t2', 5)],
};
const names = (b: Buffer): string[] => zipEntries(b).map((e) => e.name);
const part = (b: Buffer, name: string): string => readParts(b, (n) => n === name).get(name)?.toString('utf8') ?? '';

describe('tablesBefore and unconvertedOf (US-GEN01-002)', () => {
  it('places a table before the first section on a later page, once, and none for a section without a page (AC-GEN-07)', () => {
    const placed = new Set<string>();
    const all = [table('t1', 2), table('t2', 5)];
    expect(tablesBefore(all, null, placed)).toEqual([]);
    expect(tablesBefore(all, 1, placed)).toEqual([]);
    expect(tablesBefore(all, 3, placed).map((t) => t.id)).toEqual(['t1']);
    expect(tablesBefore(all, 9, placed).map((t) => t.id)).toEqual(['t2']);
    expect(tablesBefore(all, 9, placed)).toEqual([]);
  });
  it('names pictures, charts, tables of low confidence and merged cells, each with its page (AC-GEN-08)', () => {
    const r = unconvertedOf('docx', [table('t1', 2, { needsReview: true, reason: 'ragged columns' }), table('t2', 4, { mergedCells: 2 })], [{ kind: 'picture', page: 1 }, { kind: 'chart', page: 3 }], true, true);
    expect(r.map((x) => `${x.part}${x.id ? ` ${x.id}` : ''} p${x.page}`)).toEqual(['picture p1', 'chart p3', 'table t1 p2', 'table t2 p4']);
    expect(r[2].reason).toContain('ragged columns');
    expect(r[3].reason).toContain('2 merged cells');
  });
  it('keeps merged cells in Excel and says what could not be read', () => {
    expect(unconvertedOf('xlsx', [table('t2', 4, { mergedCells: 2 })], [], true, true)).toEqual([]);
    expect(unconvertedOf('docx', [], [], false, false).map((x) => x.part)).toEqual(['tables', 'pictures']);
  });
  it('lists at most one hundred parts', () => {
    expect(unconvertedOf('docx', [], Array.from({ length: 150 }, () => ({ kind: 'picture' as const, page: 1 })), true, true)).toHaveLength(100);
  });
});

describe('Word file with tables (AC-GEN-06, AC-GEN-07)', () => {
  const doc = writeExport('docx', C, AT);
  it('holds a real table with the cell texts, escaped, and the header row in bold', () => {
    const xml = part(doc.bytes, 'word/document.xml');
    expect((xml.match(/<w:tbl>/g) ?? []).length).toBe(2);
    expect(xml).toContain('Pears &amp; plums');
    expect(xml).toContain('Fruit &lt;sales&gt;');
    expect(xml).toMatch(/<w:rPr><w:b\/><\/w:rPr><w:t xml:space="preserve">Item</);
  });
  it('puts each table between the sections by page, the last one at the end', () => {
    const t = docxText(doc.bytes).flat().join('\n');
    expect(t.indexOf('Intro')).toBeLessThan(t.indexOf('Table t1'));
    expect(t.indexOf('Table t1')).toBeLessThan(t.indexOf('Prices'));
    expect(t.indexOf('Prices')).toBeLessThan(t.indexOf('Table t2'));
  });
  it('is the same file as before when the content has no tables', () => {
    const { tables, ...plain } = C;
    expect(tables).toHaveLength(2);
    expect(part(writeExport('docx', plain, AT).bytes, 'word/document.xml')).not.toContain('<w:tbl>');
  });
});

describe('Excel file (AC-GEN-06, AC-GEN-07)', () => {
  const x = writeExport('xlsx', C, AT);
  it('has the right type, a sheet Content and a sheet for each table', () => {
    expect(x.extension).toBe('xlsx');
    expect(x.contentType).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const book = part(x.bytes, 'xl/workbook.xml');
    expect([...book.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1])).toEqual(['Content', 't1', 't2']);
    expect(names(x.bytes)).toEqual(expect.arrayContaining(['xl/worksheets/sheet1.xml', 'xl/worksheets/sheet3.xml', 'xl/styles.xml']));
  });
  it('keeps the cells of the tables and the text of the sections', () => {
    const rows = xlsxText(x.bytes).flat();
    for (const part of ['Intro', 'Second text.', 'Apples', 'Pears & plums', '12']) expect(rows.join('\n')).toContain(part);
  });
  it('is a workbook with one sheet when there are no tables', () => {
    const { tables, ...plain } = C;
    expect(tables).toHaveLength(2);
    const book = part(writeExport('xlsx', plain, AT).bytes, 'xl/workbook.xml');
    expect((book.match(/<sheet /g) ?? []).length).toBe(1);
  });
});

describe('PowerPoint file (AC-GEN-06, AC-GEN-07)', () => {
  const p = writeExport('pptx', C, AT);
  it('has the parts of a presentation and a slide for the title, each section and each table', () => {
    expect(p.contentType).toBe('application/vnd.openxmlformats-officedocument.presentationml.presentation');
    const n = names(p.bytes);
    for (const part of ['[Content_Types].xml', '_rels/.rels', 'ppt/presentation.xml', 'ppt/slideMasters/slideMaster1.xml', 'ppt/slideLayouts/slideLayout1.xml', 'ppt/theme/theme1.xml']) expect(n).toContain(part);
    expect(n.filter((x) => /^ppt\/slides\/slide\d+\.xml$/.test(x))).toHaveLength(5);
  });
  it('writes the text, the escaped table cells and the tables in page order', () => {
    const slides = pptxText(p.bytes).map((s) => s.join('\n'));
    expect(slides[0]).toContain('Fees & rules');
    expect(slides[1]).toContain('1. Intro');
    expect(slides[2]).toContain('Table t1');
    expect(slides[2]).toContain('Pears & plums');
    expect(slides[3]).toContain('2. Prices');
    expect(slides[4]).toContain('Table t2');
  });
  it('continues a long text and a long table on following slides', () => {
    const long: ExportContent = { ...C, nodes: [{ ...C.nodes[0], text: Array.from({ length: 30 }, (_, i) => `line ${i}`).join('\n') }], tables: [table('t9', 1, { rowCount: 25, cells: Array.from({ length: 25 }, (_, i) => ({ row: i + 1, column: 1, rowSpan: 1, columnSpan: 1, text: `r${i}`, header: i === 0, page: 1, bbox: null, blockIds: [] as string[], merged: false })), columnCount: 1 })] };
    const slides = pptxText(writeExport('pptx', long, AT).bytes).map((s) => s.join('\n'));
    expect(slides.filter((s) => s.includes('(continued)')).length).toBeGreaterThanOrEqual(3);
  });
});
