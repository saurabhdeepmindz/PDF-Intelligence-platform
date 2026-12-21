/**
 * @file    bitmap-engine.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the stand-in engine. In plain words: lines set in the test typeface are read back as words with their places and a confidence; a damaged letter lowers the confidence; an empty or foreign picture gives no words.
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


import { drawLines } from '../testing/scan-builder';
import { StandInBitmapEngine } from './bitmap-engine';

const engine = new StandInBitmapEngine();
const read = (lines: Array<{ x: number; y: number; text: string; scale?: number }>, flip: Array<[number, number]> = []) => engine.recognise({ width: 600, height: 800, pixels: new Uint8Array(drawLines(600, 800, lines, flip)) });

describe('StandInBitmapEngine (AC-OCR-01, AC-OCR-02)', () => {
  it('reads each line as words, in order from the top, with their boxes', async () => {
    const words = await read([{ x: 30, y: 40, text: 'INVOICE 2026-12' }, { x: 30, y: 120, text: 'TOTAL: 4500.00' }]);
    expect(words.map((w) => w.text)).toEqual(['INVOICE', '2026-12', 'TOTAL:', '4500.00']);
    expect(words[0].bbox.x).toBe(33); // the letter I starts one cell into its square
    expect(words[0].bbox.y).toBe(40);
    expect(words[0].bbox.height).toBe(21);
    expect(words[2].bbox.y).toBe(120);
  });

  it('gives full confidence to a clean page and a lower one to a damaged letter', async () => {
    const clean = await read([{ x: 30, y: 40, text: 'HELLO' }]);
    expect(clean[0].confidence).toBe(1);
    const damaged = await read([{ x: 30, y: 40, text: 'HELLO' }], [...[33, 34, 35].flatMap((x): Array<[number, number]> => [43, 44, 45].map((y): [number, number] => [x, y]))]);
    expect(damaged[0].text).toBe('HELLO');
    expect(damaged[0].confidence).toBeLessThan(1);
    expect(damaged[0].confidence).toBeGreaterThan(0.9);
  });

  it('reads another size of the same typeface', async () => {
    const words = await read([{ x: 20, y: 20, text: 'SMALL', scale: 2 }, { x: 20, y: 100, text: 'LARGE', scale: 5 }]);
    expect(words.map((w) => w.text)).toEqual(['SMALL', 'LARGE']);
  });

  it('gives no words for an empty picture and a low confidence for a mark that is not in the typeface', async () => {
    expect(await read([])).toEqual([]);
    const blob = new Uint8Array(600 * 800).fill(255);
    for (let y = 100; y < 121; y += 1) for (let x = 100; x < 115; x += 1) if ((Math.floor((y - 100) / 3) + Math.floor((x - 100) / 3)) % 2 === 0) blob[y * 600 + x] = 0;
    const words = await engine.recognise({ width: 600, height: 800, pixels: blob });
    expect(words).toHaveLength(1);
    expect(words[0].confidence).toBeLessThan(0.8);
  });
});
