/**
 * @file    scan-images.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the scan reader. In plain words: the picture of each page is found with the page size; a compressed picture opens; a picture in a format the stand-in does not open gives a plain reason; a page without a picture has none.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-05
 */


import { buildScanPdf } from '../testing/scan-builder';
import { scanPages } from './scan-images';

describe('scanPages (AC-OCR-01, AC-OCR-04)', () => {
  it('gives each page its size in points and its picture in pixels', () => {
    const pages = scanPages(buildScanPdf([{ lines: [{ x: 10, y: 10, text: 'A' }] }, { text: 'Typed' }, {}]));
    expect(pages.map((p) => [p.page, p.width, p.height, !!p.image])).toEqual([[1, 595, 842, true], [2, 595, 842, false], [3, 595, 842, false]]);
    expect(pages[0].image).toMatchObject({ width: 600, height: 800 });
  });
  it('opens a compressed picture', () => {
    const p = scanPages(buildScanPdf([{ lines: [{ x: 10, y: 10, text: 'A' }], flate: true }]))[0];
    expect(p.image?.pixels.length).toBe(600 * 800);
    expect(p.image?.pixels.some((v) => v === 0)).toBe(true);
  });
  it('says in plain words why a picture cannot be opened', () => {
    const p = scanPages(buildScanPdf([{ jpeg: true }]))[0];
    expect(p.image).toBeUndefined();
    expect(p.problem).toMatch(/format that the stand-in engine does not open/);
  });
  it('gives no pages for a file that is not a PDF', () => {
    expect(scanPages(Buffer.from('not a pdf'))).toEqual([]);
  });
});
