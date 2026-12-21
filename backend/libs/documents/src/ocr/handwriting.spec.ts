/**
 * @file    handwriting.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of handwriting and signatures. In plain words: leaned words are read and marked, printed words are left to the printed reader, a scribble is reported as a place only, and nothing is reported on a clean printed page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-007
 * @ac       AC-OCR-24, AC-OCR-25, AC-OCR-26, AC-OCR-27, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-007-BE-01
 */


import { drawLines } from '../testing/scan-builder';
import type { ScanLine, Scribble } from '../testing/scan-builder';
import { StandInBitmapEngine } from './bitmap-engine';
import { StandInHandwriting, isPrinted, wantsHandwriting } from './handwriting';
import type { GrayImage } from './ocr-model';

const W = 600, H = 800;
const picture = (lines: ScanLine[], scribbles: Scribble[] = []): GrayImage => ({ width: W, height: H, pixels: new Uint8Array(drawLines(W, H, lines, [], scribbles)) });
const engine = new StandInBitmapEngine();
const hand = new StandInHandwriting(engine);
const PRINT: ScanLine = { x: 40, y: 40, text: 'COLD DOWN' };
const read = async (img: GrayImage) => hand.read(img, (await engine.recognise(img)).filter(isPrinted), ['en']);

describe('handwriting (US-OCR01-007)', () => {
  it('reads a leaned line as words with places and confidence (AC-OCR-24)', async () => {
    const r = await read(picture([PRINT, { x: 200, y: 300, text: 'COLD', lean: 0.25 }]));
    expect(r.words.map((w) => w.text)).toEqual(['COLD']);
    expect(r.words[0].confidence).toBeGreaterThanOrEqual(0.85);
    expect(r.words[0].bbox.x).toBeGreaterThan(150);
    expect(r.words[0].bbox.y).toBeGreaterThanOrEqual(295);
    expect(r.words[0].bbox.y).toBeLessThan(330);
  });
  it('reads a line leaned the other way too', async () => {
    const r = await read(picture([{ x: 200, y: 300, text: 'DOWN', lean: -0.35 }]));
    expect(r.words.map((w) => w.text)).toEqual(['DOWN']);
  });
  it('finds where a signature sits and gives no name or owner (AC-OCR-25, AC-OCR-27)', async () => {
    const r = await read(picture([PRINT], [{ x: 300, y: 600, width: 180, height: 50 }]));
    expect(r.signatures).toHaveLength(1);
    const b = r.signatures[0].bbox;
    expect(b.x).toBeGreaterThanOrEqual(295); expect(b.x + b.width).toBeLessThanOrEqual(490);
    expect(b.y).toBeGreaterThanOrEqual(595); expect(b.y + b.height).toBeLessThanOrEqual(660);
    expect(Object.keys(r.signatures[0])).toEqual(['bbox']);
    expect(r.words).toEqual([]);
  });
  it('reports nothing on a page of clean print, and no printed word becomes handwriting', async () => {
    const r = await read(picture([PRINT, { x: 40, y: 120, text: 'LOW 042' }]));
    expect(r).toEqual({ words: [], signatures: [] });
  });
  it('ignores specks that are too small to be a signature', async () => {
    const img = picture([]);
    for (const [x, y] of [[10, 10], [200, 400], [201, 400], [300, 500]]) img.pixels[y * W + x] = 0;
    expect((await read(img)).signatures).toEqual([]);
  });
  it('takes a word as print only when every letter is sure', () => {
    expect(isPrinted({ text: 'COLD', confidence: 0.97, bbox: { x: 0, y: 0, width: 1, height: 1 } })).toBe(true);
    expect(isPrinted({ text: 'CO?D', confidence: 0.97, bbox: { x: 0, y: 0, width: 1, height: 1 } })).toBe(false);
    expect(isPrinted({ text: 'COLD', confidence: 0.8, bbox: { x: 0, y: 0, width: 1, height: 1 } })).toBe(false);
  });
  it('is off unless the request says on', () => {
    expect([undefined, {}, { handwriting: 'off' }, { handwriting: 'on' }].map(wantsHandwriting)).toEqual([false, false, false, true]);
  });
});
