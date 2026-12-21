/**
 * @file    handwriting.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Handwriting and signatures. In plain words: after the printed words are read, what is left on the page is searched for handwritten words, which are marked as handwritten, and for signatures, of which only the place is reported (never whose it is). The stand-in reads the project test typeface written with a lean, and takes a mass of connected strokes that is not text for a signature.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/handwriting.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-007
 * @ac       AC-OCR-24, AC-OCR-25, AC-OCR-26, AC-OCR-27, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-007-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { BoundingBox } from '../extraction/content-model';
import type { GrayImage, OcrEnginePort, OcrSettings, OcrWord, Signature } from './ocr-model';

/** The query of the recognition route for handwriting: off unless asked for. */
export const HANDWRITING_QUERY: Readonly<Record<string, FieldRule>> = { handwriting: { type: 'enum', values: ['on', 'off'], optional: true } };
export const wantsHandwriting = (query: unknown): boolean => ((query ?? {}) as { handwriting?: string }).handwriting === 'on';

/** The engine that reads what the printed-text engine could not: handwritten words and signatures. */
export interface HandwritingEnginePort {
  readonly id: string;
  readonly settings: OcrSettings;
  /** `printed` are the words already read as print; the engine looks at the rest of the picture. Boxes are in picture pixels. */
  read(image: GrayImage, printed: readonly OcrWord[], languages: readonly string[]): Promise<{ words: OcrWord[]; signatures: Signature[] }>;
}

/** A word is taken as print when every letter is sure. */
export const isPrinted = (w: OcrWord): boolean => w.confidence >= 0.9 && !w.text.includes('?');

export const STAND_IN_HANDWRITING = 'stand-in-handwriting-1';
const LEANS = [0.15, 0.25, 0.35, -0.15, -0.25, -0.35];
const MIN_WORD = 0.85;
const MIN_STROKE = 30, MIN_SIGNATURE_INK = 150, MIN_SIGNATURE_WIDTH = 40, MIN_SIGNATURE_HEIGHT = 12, JOIN_GAP = 15;

/** How far row `y` of a picture `h` rows high is moved sideways to undo a lean. */
export const shift = (lean: number, h: number, y: number): number => Math.round(lean * (y - h / 2));

function straighten(img: GrayImage, lean: number): { image: GrayImage; back: (b: BoundingBox) => BoundingBox } {
  const pad = Math.ceil(Math.abs(lean) * img.height / 2) + 1;
  const width = img.width + 2 * pad;
  const pixels = new Uint8Array(width * img.height).fill(255);
  for (let y = 0; y < img.height; y += 1) {
    const t = shift(lean, img.height, y) + pad;
    for (let x = 0; x < img.width; x += 1) { const nx = x + t; if (nx >= 0 && nx < width) pixels[y * width + nx] = img.pixels[y * img.width + x]; }
  }
  const back = (b: BoundingBox): BoundingBox => {
    const t0 = shift(lean, img.height, Math.floor(b.y)) + pad, t1 = shift(lean, img.height, Math.ceil(b.y + b.height) - 1) + pad;
    const left = Math.max(0, b.x - Math.max(t0, t1)), right = Math.min(img.width, b.x + b.width - Math.min(t0, t1));
    return { x: left, y: b.y, width: right - left, height: b.height };
  };
  return { image: { width, height: img.height, pixels }, back };
}

/** A copy of the picture with the given boxes painted as paper. */
function blank(img: GrayImage, boxes: readonly BoundingBox[]): GrayImage {
  const pixels = img.pixels.slice();
  for (const b of boxes) {
    for (let y = Math.max(0, Math.floor(b.y) - 1); y < Math.min(img.height, Math.ceil(b.y + b.height) + 1); y += 1) {
      for (let x = Math.max(0, Math.floor(b.x) - 1); x < Math.min(img.width, Math.ceil(b.x + b.width) + 1); x += 1) pixels[y * img.width + x] = 255;
    }
  }
  return { width: img.width, height: img.height, pixels };
}

/** Groups of connected ink that are big enough to be a signature: where they sit, and nothing else. */
function signaturesIn(img: GrayImage): Signature[] {
  const { width: w, height: h, pixels } = img;
  const seen = new Uint8Array(w * h);
  const strokes: Array<{ x0: number; y0: number; x1: number; y1: number; n: number }> = [];
  for (let start = 0; start < w * h; start += 1) {
    if (seen[start] || pixels[start] >= 128) continue;
    const stack = [start];
    seen[start] = 1;
    const c = { x0: w, y0: h, x1: 0, y1: 0, n: 0 };
    while (stack.length) {
      const p = stack.pop() as number;
      const x = p % w, y = (p - x) / w;
      c.n += 1; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y);
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (!seen[q] && pixels[q] < 128) { seen[q] = 1; stack.push(q); }
      }
    }
    if (c.n >= MIN_STROKE) strokes.push(c);
  }
  const groups = strokes.map((s) => ({ ...s }));
  for (let merged = true; merged;) {
    merged = false;
    for (let i = 0; i < groups.length && !merged; i += 1) for (let j = i + 1; j < groups.length && !merged; j += 1) {
      const a = groups[i], b = groups[j];
      if (a.x0 - JOIN_GAP <= b.x1 && b.x0 - JOIN_GAP <= a.x1 && a.y0 - JOIN_GAP <= b.y1 && b.y0 - JOIN_GAP <= a.y1) {
        groups[i] = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), n: a.n + b.n };
        groups.splice(j, 1);
        merged = true;
      }
    }
  }
  return groups.filter((g) => g.n >= MIN_SIGNATURE_INK && g.x1 - g.x0 + 1 >= MIN_SIGNATURE_WIDTH && g.y1 - g.y0 + 1 >= MIN_SIGNATURE_HEIGHT).map((g) => ({ bbox: { x: g.x0, y: g.y0, width: g.x1 - g.x0 + 1, height: g.y1 - g.y0 + 1 } }));
}

export class StandInHandwriting implements HandwritingEnginePort {
  readonly id = STAND_IN_HANDWRITING;
  readonly settings: OcrSettings = { handwriting: 'project test typeface 5x7 written with a lean', signatures: 'a mass of connected strokes that is not text', minimum_word_confidence: MIN_WORD };
  constructor(private readonly reader: OcrEnginePort) {}

  async read(image: GrayImage, printed: readonly OcrWord[], languages: readonly string[]): Promise<{ words: OcrWord[]; signatures: Signature[] }> {
    const rest = blank(image, printed.map((w) => w.bbox));
    let best: { words: OcrWord[]; total: number } = { words: [], total: 0 };
    for (const lean of LEANS) {
      const s = straighten(rest, lean);
      const words = (await this.reader.recognise(s.image, languages)).filter((w) => w.confidence >= MIN_WORD && !w.text.includes('?')).map((w) => ({ ...w, bbox: s.back(w.bbox) }));
      const total = words.reduce((n, w) => n + w.confidence * w.text.length, 0);
      if (total > best.total) best = { words, total };
    }
    return { words: best.words, signatures: signaturesIn(blank(rest, best.words.map((w) => w.bbox))) };
  }
}
