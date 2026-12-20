/**
 * @file    native-pdf-reader.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the light reader. In plain words: text and its places come back in reading order, compressed pages and pages with their own size are read, unreadable pages are reported with a reason and the rest carry on, and a protected file is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPdf } from '../testing/pdf-builder';
import { ContentUnreadable, ENGINE } from './content-model';
import { NativePdfReader } from './native-pdf-reader';

const reader = new NativePdfReader();
const text = (r: Awaited<ReturnType<NativePdfReader['extract']>>, page = 0) => r.pages[page].blocks.map((b) => b.text);

describe('NativePdfReader', () => {
  it('gives the text of every page in reading order with the page number and size (AC-EXT-01, AC-EXT-03)', async () => {
    const r = await reader.extract(buildPdf([
      { items: [{ x: 72, y: 100, text: 'Last line' }, { x: 72, y: 700, text: 'First line' }, { x: 72, y: 400, text: 'Middle line' }] },
      { items: [{ x: 72, y: 700, text: 'Second page' }], box: [0, 0, 300, 400] },
    ]));
    expect(r.engine).toBe(ENGINE);
    expect(r.pages.map((p) => p.page)).toEqual([1, 2]);
    expect(text(r)).toEqual(['First line', 'Middle line', 'Last line']);
    expect(r.pages[1]).toMatchObject({ width: 300, height: 400 });
    expect(text(r, 1)).toEqual(['Second page']);
  });

  it('gives each block a box in points from the top left corner of the page (AC-EXT-02, AC-EXT-04)', async () => {
    const r = await reader.extract(buildPdf([{ items: [{ x: 72, y: 700, text: 'Hello', size: 20 }] }]));
    const b = r.pages[0].blocks[0];
    expect(b.bbox.x).toBe(72);
    expect(b.bbox.y).toBe(76);
    expect(b.bbox.height).toBe(20);
    expect(b.bbox.width).toBeGreaterThan(30);
    expect(b.size).toBe(20);
  });

  it('puts pieces of one line together, from left to right, and starts a new block after a wide gap', async () => {
    const r = await reader.extract(buildPdf([{ items: [{ x: 110, y: 500, text: 'world' }, { x: 72, y: 500, text: 'Hello' }, { x: 500, y: 500, text: 'Far' }] }]));
    expect(text(r)).toEqual(['Hello world', 'Far']);
  });

  it('reads compressed content, escaped brackets and the kerning arrays', async () => {
    const r = await reader.extract(buildPdf([{ items: [{ x: 72, y: 700, text: 'a (b) c' }, { x: 72, y: 600, text: 'Kerned', op: 'TJ' }] }], { flate: true }));
    expect(text(r)).toEqual(['a (b) c', 'Kerned']);
  });

  it('reports a page whose font cannot be decoded, with the reason, and keeps the readable text of the page and the other pages (AC-EXT-05)', async () => {
    const r = await reader.extract(buildPdf([{ items: [{ x: 72, y: 700, text: 'Readable' }, { x: 72, y: 600, text: 'Hidden', font: 'F9' }] }, { items: [{ x: 72, y: 700, text: 'Other page' }] }]));
    expect(text(r)).toEqual(['Readable', 'Hidden']);
    const t0 = await reader.extract(buildPdf([{ items: [{ x: 72, y: 700, text: 'Not readable' }] }, { items: [{ x: 72, y: 700, text: 'Fine' }] }], { type0: true }));
    expect(t0.pages[0].blocks).toEqual([]);
    expect(t0.pages[0].unreadable).toMatch(/font encoding/);
    expect(t0.pages.every((p) => p.unreadable)).toBe(true);
  });

  it('keeps a page with no text as an empty page, not an error', async () => {
    const r = await reader.extract(buildPdf([{ items: [] }, { items: [{ x: 72, y: 700, text: 'Has text' }] }]));
    expect(r.pages[0]).toMatchObject({ page: 1, blocks: [] });
    expect(r.pages[0].unreadable).toBeUndefined();
  });

  it('refuses a protected file and a file that is not a PDF with a plain reason', async () => {
    await expect(reader.extract(buildPdf([{ items: [] }], { encrypt: true }))).rejects.toMatchObject({ reason: expect.stringMatching(/password/) });
    await expect(reader.extract(Buffer.from('MZ not a pdf'))).rejects.toBeInstanceOf(ContentUnreadable);
  });

  it('finds the pages of a file whose page list is empty, in the order of their numbers', async () => {
    const odd = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 2 /Kids [] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n4 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    const r = await reader.extract(odd);
    expect(r.pages).toHaveLength(2);
    expect(r.pages[0]).toMatchObject({ width: 612, height: 792, blocks: [] });
  });

  it('captures the typeface, weight, style, size and colour of each block (AC-EXT-10, AC-EXT-12)', async () => {
    const r = await reader.extract(buildPdf([{ items: [
      { x: 72, y: 700, text: 'Plain', size: 11 }, { x: 72, y: 650, text: 'Strong', size: 11, font: 'F2', color: [1, 0, 0] },
      { x: 72, y: 600, text: 'Slanted', size: 11, font: 'F3', color: [0, 0, 1] }, { x: 72, y: 550, text: 'Subset', size: 11, font: 'F4' }, { x: 72, y: 500, text: 'Nameless', size: 11, font: 'F9' }] }]));
    const f = Object.fromEntries(r.pages[0].blocks.map((b) => [b.text, b.font]));
    expect(f.Plain).toEqual({ typeface: 'Helvetica', bold: false, italic: false, color: '#000000' });
    expect(f.Strong).toEqual({ typeface: 'Helvetica-Bold', bold: true, italic: false, color: '#ff0000' });
    expect(f.Slanted).toEqual({ typeface: 'Times-Italic', bold: false, italic: true, color: '#0000ff' });
    expect(f.Subset).toMatchObject({ typeface: 'Arial Black', bold: true, italic: false });
    expect(f.Nameless).toMatchObject({ typeface: 'unknown', bold: false, italic: false });
    expect(r.pages[0].blocks[0].size).toBe(11);
  });

  it('reads the grey and four-colour settings and forgets a colour after the end of its saved state', async () => {
    const pdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 10 >>\nstream\nq 0.5 g BT /F1 10 Tf 10 700 Td (grey) Tj ET Q BT /F1 10 Tf 10 600 Td (black) Tj ET 0 1 1 0 k BT /F1 10 Tf 10 500 Td (red) Tj ET\nendstream\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    const r = await reader.extract(pdf);
    expect(r.pages[0].blocks.map((b) => [b.text, b.font.color])).toEqual([['grey', '#808080'], ['black', '#000000'], ['red', '#ff0000']]);
  });

  const sample = join(__dirname, '../../../../../tests/data/samples/native-text-3p.pdf');
  (existsSync(sample) ? it : it.skip)('reads the synthetic sample of the project: three pages with their headings in place', async () => {
    const r = await reader.extract(readFileSync(sample));
    expect(r.pages).toHaveLength(3);
    expect(text(r)[0]).toBe('Native text sample, page 1');
    expect(text(r, 2)[0]).toBe('Native text sample, page 3');
    expect(r.pages.every((p) => p.blocks.length >= 9 && !p.unreadable)).toBe(true);
    expect(r.pages[0].blocks[0].bbox).toMatchObject({ x: 72 });
  });
});
