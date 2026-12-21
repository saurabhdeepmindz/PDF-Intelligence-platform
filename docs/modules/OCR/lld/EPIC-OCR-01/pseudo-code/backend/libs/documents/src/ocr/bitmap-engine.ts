/**
 * @file    bitmap-engine.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The stand-in text-recognition engine. In plain words: it reads only pages set in the project's own test typeface (capital letters, digits and a few marks on a 5 by 7 grid); it finds the lines, letters and words, matches each letter to the typeface and gives a confidence from how many cells differ. It cannot read real scans: those give no words. A real engine replaces it behind the same port once one is chosen.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/bitmap-engine.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-05
 */


import type { BoundingBox } from '../extraction/content-model';
import { GLYPHS, GLYPH_HEIGHT, GLYPH_PITCH, GLYPH_WIDTH } from './bitmap-font';
import type { GrayImage, OcrEnginePort, OcrSettings, OcrWord } from './ocr-model';

export const STAND_IN_ENGINE = 'stand-in-bitmap-1';
const INK_BELOW = 128;
const CELLS = GLYPH_WIDTH * GLYPH_HEIGHT;
const TEMPLATES = Object.entries(GLYPHS).map(([ch, rows]) => ({ ch, cells: rows.map((r) => [...r].map((c) => c === '1')) }));
const round = (n: number): number => Math.round(n * 100) / 100;

interface Cluster { left: number; right: number }

export class StandInBitmapEngine implements OcrEnginePort {
  readonly id = STAND_IN_ENGINE;
  readonly settings: OcrSettings = { alphabet: 'A-Z 0-9 . - : /', typeface: 'project test typeface 5x7', minimum_letter_confidence: 0.5 };

  readonly languages: readonly string[] = ['en'];

  async recognise(image: GrayImage, _languages: readonly string[] = ['en']): Promise<OcrWord[]> {
    const { width: w, height: h, pixels } = image;
    const ink = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && pixels[y * w + x] < INK_BELOW;
    const rows: boolean[] = Array.from({ length: h }, (_, y) => { for (let x = 0; x < w; x += 1) if (ink(x, y)) return true; return false; });
    const words: OcrWord[] = [];
    for (const [top, bottom] of this.bands(rows, Math.max(3, Math.round(h / 100)) * 2)) {
      const s = this.cell(image, top, bottom);
      if (!s) continue;
      const cols: boolean[] = Array.from({ length: w }, (_, x) => { for (let y = top; y <= bottom; y += 1) if (ink(x, y)) return true; return false; });
      const clusters = this.clusters(cols, s);
      const tall = Math.round((bottom - top + 1) / s) >= GLYPH_HEIGHT;
      const y0 = tall ? top : bottom + 1 - GLYPH_HEIGHT * s;
      let word: { text: string; conf: number[]; first: Cluster; last: Cluster } | undefined;
      const flush = (): void => {
        if (!word) return;
        const conf = word.conf.reduce((a, b) => a + b, 0) / word.conf.length;
        const bbox: BoundingBox = { x: word.first.left, y: top, width: word.last.right - word.first.left + 1, height: bottom - top + 1 };
        words.push({ text: word.text, bbox, confidence: round(conf) });
        word = undefined;
      };
      clusters.forEach((c, i) => {
        if (i > 0 && (c.left - clusters[i - 1].right - 1) / s >= GLYPH_PITCH - 0.5) flush();
        const g = this.letter(ink, c, y0, s);
        if (!word) word = { text: '', conf: [], first: c, last: c };
        word.text += g.ch; word.conf.push(g.conf); word.last = c;
      });
      flush();
    }
    return words;
  }

  /** The size of one cell of the grid in pixels: the shortest run of ink that is common on the page. */
  private cell(image: GrayImage, top: number, bottom: number): number {
    const { width: w, height: h, pixels } = image;
    const counts = new Map<number, number>();
    let total = 0;
    for (let y = top; y <= bottom; y += 1) {
      let run = 0;
      for (let x = 0; x <= w; x += 1) {
        if (x < w && pixels[y * w + x] < INK_BELOW) run += 1; else if (run) { counts.set(run, (counts.get(run) ?? 0) + 1); total += 1; run = 0; }
      }
    }
    return [...counts.keys()].sort((a, b) => a - b).find((len) => (counts.get(len) ?? 0) >= Math.max(3, total * 0.03)) ?? 0;
  }

  private bands(present: boolean[], join: number): Array<[number, number]> {
    const out: Array<[number, number]> = [];
    let start = -1, last = -1;
    present.forEach((on, i) => {
      if (!on) return;
      if (start >= 0 && i - last <= join) { last = i; return; }
      if (start >= 0) out.push([start, last]);
      start = i; last = i;
    });
    if (start >= 0) out.push([start, last]);
    return out;
  }

  private clusters(cols: boolean[], s: number): Cluster[] {
    return this.bands(cols, Math.max(0, s - 1)).map(([left, right]) => ({ left, right }));
  }

  private letter(ink: (x: number, y: number) => boolean, c: Cluster, y0: number, s: number): { ch: string; conf: number } {
    const cells = Math.max(1, Math.round((c.right - c.left + 1) / s));
    let best = { ch: '?', mismatch: CELLS };
    if (cells <= GLYPH_WIDTH) {
      for (let o = 0; o + cells <= GLYPH_WIDTH; o += 1) {
        const x0 = c.left - o * s;
        const grid = Array.from({ length: GLYPH_HEIGHT }, (_, r) => Array.from({ length: GLYPH_WIDTH }, (_, k) => this.dark(ink, x0 + k * s, y0 + r * s, s)));
        for (const t of TEMPLATES) {
          let m = 0;
          for (let r = 0; r < GLYPH_HEIGHT; r += 1) for (let k = 0; k < GLYPH_WIDTH; k += 1) if (grid[r][k] !== t.cells[r][k]) m += 1;
          if (m < best.mismatch) best = { ch: t.ch, mismatch: m };
        }
      }
    }
    const conf = round(1 - best.mismatch / CELLS);
    return { ch: conf >= (this.settings.minimum_letter_confidence as number) ? best.ch : '?', conf };
  }

  private dark(ink: (x: number, y: number) => boolean, x: number, y: number, s: number): boolean {
    let n = 0;
    for (let j = 0; j < s; j += 1) for (let i = 0; i < s; i += 1) if (ink(x + i, y + j)) n += 1;
    return n * 2 >= s * s;
  }
}
