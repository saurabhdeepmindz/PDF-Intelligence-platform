/**
 * @file    convert-to-pdf.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the conversion to PDF. In plain words: every format is told by its content, becomes a PDF with a valid cross-reference table and the right number of pages, and what cannot be converted is refused with the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/convert-to-pdf.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-05
 */


import { docx, jpeg, png, pptx, xlsx } from '../../testing/office-fixtures';
import { convertToPdf, detect, SOURCE_FORMATS } from './convert-to-pdf';
import { picturePdf, pngPicture, textPdf, wrap } from './pdf-writer';
import { ConvertProblem } from './text-model';

const text = (b: Buffer): string => b.toString('latin1');
const pagesOf = (b: Buffer): number => (text(b).match(/\/Type \/Page /g) ?? []).length;

/** The cross-reference table must point at every object. */
function xrefOk(b: Buffer): boolean {
  const t = text(b);
  const start = Number(/startxref\n(\d+)\n%%EOF/.exec(t)?.[1]);
  if (t.slice(start, start + 4) !== 'xref') return false;
  const lines = t.slice(start).split('\n');
  const n = Number(lines[1].split(' ')[1]);
  for (let i = 1; i < n; i += 1) {
    const off = Number(lines[2 + i].slice(0, 10));
    if (!t.slice(off).startsWith(`${i} 0 obj`)) return false;
  }
  return true;
}
const why = (f: () => unknown): string => { try { f(); } catch (e) { return (e as ConvertProblem).problem; } return ''; };

describe('detect', () => {
  it('tells every supported format by its content', () => {
    expect(detect('a.bin', docx(['x']))).toBe('DOCX');
    expect(detect('a.bin', xlsx({ S: [['x']] }))).toBe('XLSX');
    expect(detect('a.bin', pptx([['x']]))).toBe('PPTX');
    expect(detect('a.bin', png(2, 2))).toBe('PNG');
    expect(detect('a.bin', jpeg(2, 2))).toBe('JPEG');
    expect(detect('page.HTM', Buffer.from('<p>x</p>'))).toBe('HTML');
    expect(SOURCE_FORMATS).toHaveLength(6);
  });
  it('refuses the rest and names the format and the formats that are supported', () => {
    expect(why(() => detect('notes.txt', Buffer.from('plain')))).toMatch(/format TXT, which is not supported; the formats that are supported are DOCX, XLSX, PPTX, HTML, PNG, JPEG/);
    expect(why(() => detect('x.html', Buffer.from([60, 0, 62])))).toMatch(/not supported/);
    expect(why(() => detect('old.doc', Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 1, 2])))).toMatch(/old binary Office file \(DOC\)/);
    expect(why(() => detect('a.pdf', Buffer.from('%PDF-1.7\n')))).toMatch(/already a PDF/);
    expect(why(() => detect('a.zip', Buffer.from([0x50, 0x4b, 3, 4, 0, 0, 0, 0])))).toMatch(/ZIP file that is not a DOCX/);
    expect(why(() => detect('noext', Buffer.from('zzz')))).toMatch(/format unknown/);
  });
});

describe('convertToPdf', () => {
  it('makes a valid PDF of text, one page per slide and per sheet', () => {
    const p = convertToPdf('deck.pptx', pptx([['One'], ['Two'], ['Three']]));
    expect(p.format).toBe('PPTX');
    expect(p.pages).toBe(3);
    expect(pagesOf(p.pdf)).toBe(3);
    expect(text(p.pdf).startsWith('%PDF-1.7')).toBe(true);
    expect(xrefOk(p.pdf)).toBe(true);
    expect(convertToPdf('b.xlsx', xlsx({ A: [['x']], B: [['y']] })).pages).toBe(2);
  });
  it('breaks a long document into pages and wraps long lines', () => {
    const many = convertToPdf('long.docx', docx(Array.from({ length: 120 }, (_, i) => `Line ${i}`)));
    expect(many.pages).toBe(3);
    const lines = wrap(`${'word '.repeat(60)}${'x'.repeat(300)}`);
    expect(lines.every((l) => l.length <= 92)).toBe(true);
    expect(lines.join('').replace(/\s/g, '').length).toBe(60 * 4 + 300);
  });
  it('writes the text with escapes and WinAnsi letters, and ? for what the font lacks', () => {
    const p = convertToPdf('e.docx', docx(['a (b) \\ c — “q” é 日本']));
    const t = text(p.pdf);
    expect(t).toContain('(a \\(b\\) \\\\ c \x97 \x93q\x94 \xe9 ??) Tj');
    expect(xrefOk(p.pdf)).toBe(true);
  });
  it('gives an empty document one page', () => { expect(convertToPdf('e.html', Buffer.from('')).pages).toBe(1); });
  it('refuses a document of more than 2000 pages', () => { expect(why(() => convertToPdf('big.docx', docx(Array.from({ length: 120000 }, (_, i) => `l${i}`))))).toMatch(/more than 2000 pages/); });
  it('makes a one-page PDF of a picture, scaled to fit', () => {
    const j = convertToPdf('p.jpg', jpeg(2000, 1000));
    expect(j.pages).toBe(1);
    expect(text(j.pdf)).toContain('/Filter /DCTDecode');
    expect(xrefOk(j.pdf)).toBe(true);
    const g = convertToPdf('p.png', png(20, 10, 0));
    expect(text(g.pdf)).toMatch(/\/ColorSpace \/DeviceGray .*\/Predictor 15 \/Colors 1/);
    expect(text(convertToPdf('p.png', png(4, 4, 2)).pdf)).toContain('/DeviceRGB');
    expect(text(convertToPdf('p.png', png(4, 4, 3)).pdf)).toContain('/Indexed /DeviceRGB 1 <ff000000ff00>');
  });
  it('refuses pictures it cannot place, with the reason', () => {
    expect(why(() => convertToPdf('a.png', png(4, 4, 6)))).toMatch(/not supported \(only 8-bit/);
    expect(why(() => convertToPdf('a.png', png(4, 4, 2, { interlace: true })))).toMatch(/not supported/);
    expect(why(() => convertToPdf('a.png', png(4, 4, 2, { damaged: true })))).toMatch(/damaged PNG/);
    expect(why(() => convertToPdf('a.png', png(10000, 10000, 0)))).toMatch(/too large/);
    expect(why(() => convertToPdf('a.jpg', jpeg(4, 4, 4)))).toMatch(/8-bit grey or colour/);
    expect(why(() => convertToPdf('a.jpg', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0])))).toMatch(/damaged JPEG/);
    expect(why(() => pngPicture(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(4)])))).toMatch(/damaged PNG/);
  });
  it('writes the pages of a text section list and a picture directly', () => {
    expect(textPdf([['a'], ['b']]).pages).toBe(2);
    expect(picturePdf({ width: 1, height: 1, space: '/DeviceGray', data: Buffer.from([0]), extra: '' }).pages).toBe(1);
  });
});
