/**
 * @file    searchable-pdf.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the invisible text layer. In plain words: the original bytes are kept as they were, every recognised word can be read back from the new file at its recorded place, the layer is invisible, a page that was not read stays a picture and is listed, and a file that cannot be extended is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-006
 * @ac       AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-006-BE-01
 */


import { NativePdfReader } from '../extraction/native-pdf-reader';
import { buildScanPdf } from '../testing/scan-builder';
import { StandInBitmapEngine } from './bitmap-engine';
import type { OcrPage } from './ocr-model';
import { scanPages } from './scan-images';
import { makeSearchable } from './searchable-pdf';

const engine = new StandInBitmapEngine();
async function recognised(bytes: Buffer): Promise<OcrPage[]> {
  const pages: OcrPage[] = [];
  for (const s of scanPages(bytes)) {
    const words = s.image ? (await engine.recognise(s.image)).map((w) => ({ ...w, bbox: { x: w.bbox.x * 595 / 600, y: w.bbox.y * 842 / 800, width: w.bbox.width * 595 / 600, height: w.bbox.height * 842 / 800 } })) : [];
    pages.push({ page: s.page, width: 595, height: 842, status: words.length ? 'recognised' : s.problem ? 'unreadable' : 'blank', source: words.length ? 'recognition' : null, cleanup: [], languages: [], reason: s.problem ?? null, engine: engine.id, settings: {}, meanConfidence: 1, words });
  }
  return pages;
}

describe('makeSearchable (AC-OCR-19 to AC-OCR-22)', () => {
  const original = () => buildScanPdf([{ lines: [{ x: 30, y: 40, text: 'HELLO WORLD' }, { x: 30, y: 200, text: 'INVOICE 2022' }] }, { jpeg: true }, { lines: [{ x: 60, y: 300, text: 'PAGE THREE' }] }]);

  it('keeps every byte of the original and only adds an update at its end (AC-OCR-20, AC-OCR-21)', async () => {
    const bytes = original();
    const r = makeSearchable(bytes, await recognised(bytes));
    expect(r.bytes.length).toBeGreaterThan(bytes.length);
    expect(Buffer.compare(r.bytes.subarray(0, bytes.length), bytes)).toBe(0);
    expect(r.bytes.toString('latin1').slice(bytes.length)).toMatch(/xref[\s\S]*trailer[\s\S]*\/Root 1 0 R[\s\S]*startxref/);
  });
  it('makes each recognised word readable from the new file at the place it was read (AC-OCR-19, AC-OCR-22)', async () => {
    const bytes = original();
    const pages = await recognised(bytes);
    const r = makeSearchable(bytes, pages);
    expect(r.made).toEqual([1, 3]);
    const read = await new NativePdfReader().extract(r.bytes);
    expect(read.pages[0].blocks.map((b) => b.text).join(' ')).toBe('HELLO WORLD INVOICE 2022');
    expect(read.pages[2].blocks.map((b) => b.text).join(' ')).toBe('PAGE THREE');
    const first = read.pages[0].blocks[0].bbox, word = pages[0].words[0].bbox;
    expect(Math.abs(first.x - word.x)).toBeLessThan(1);
    expect(Math.abs(first.y - word.y)).toBeLessThan(word.height);
  });
  it('writes the text invisibly and leaves the picture of the page as it was (AC-OCR-20)', async () => {
    const bytes = original();
    const r = makeSearchable(bytes, await recognised(bytes));
    expect(r.bytes.toString('latin1')).toMatch(/BT\n3 Tr/);
    const before = scanPages(bytes), after = scanPages(r.bytes);
    expect(after.map((p) => p.image?.pixels.length)).toEqual(before.map((p) => p.image?.pixels.length));
    expect(Buffer.compare(Buffer.from(after[0].image?.pixels ?? []), Buffer.from(before[0].image?.pixels ?? []))).toBe(0);
  });
  it('leaves a page that could not be read as a picture and lists it with the reason (AC-OCR-22)', async () => {
    const bytes = original();
    const r = makeSearchable(bytes, await recognised(bytes));
    expect(r.left).toEqual([{ page: 2, reason: expect.stringMatching(/does not open/) }]);
    const read = await new NativePdfReader().extract(r.bytes);
    expect(read.pages[1].blocks).toEqual([]);
  });
  it('gives the file back unchanged when no page was recognised', async () => {
    const bytes = buildScanPdf([{ jpeg: true }]);
    const r = makeSearchable(bytes, await recognised(bytes));
    expect(r.made).toEqual([]);
    expect(r.bytes).toBe(bytes);
  });
  it('can be applied again: a file that already has the layer takes a second one', async () => {
    const bytes = original();
    const once = makeSearchable(bytes, await recognised(bytes)).bytes;
    const twice = makeSearchable(once, await recognised(once));
    expect(twice.made).toEqual([1, 3]);
    expect(Buffer.compare(twice.bytes.subarray(0, once.length), once)).toBe(0);
  });
  it('refuses a file that cannot be extended', async () => {
    const bytes = Buffer.concat([original(), Buffer.from('\n9 0 obj\n<< /Type /XRef >>\nendobj\n')]);
    expect(() => makeSearchable(bytes, [])).toThrow(/cannot be extended/);
    expect(() => makeSearchable(Buffer.from('%PDF-1.4\n%%EOF'), [])).toThrow(/no catalogue/);
  });
});
