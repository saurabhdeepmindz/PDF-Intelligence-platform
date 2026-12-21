/**
 * @file    engine-adapters.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The engines the platform can really call. In plain words: an adapter ties the code of an engine to the program that reads with it and to a check of the connection; an engine with no adapter is listed but its connector is not built. The built-in stand-in engine is checked by reading a small sample page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/engine-adapters.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-02
 */


import { GLYPHS, GLYPH_HEIGHT, GLYPH_PITCH, GLYPH_WIDTH } from './bitmap-font';
import type { EngineKind } from './engine-rules';
import type { GrayImage, OcrEnginePort } from './ocr-model';

/** What the platform needs of an engine it can call. `check` is the connection test of the engines screen. */
export interface EngineAdapter {
  readonly code: string;
  readonly kind: EngineKind;
  readonly port: OcrEnginePort;
  check(settings: Record<string, unknown>, secret: string | undefined): Promise<{ ok: boolean; message: string }>;
}

const SAMPLE = 'COLD 042';
/** A small page in the test typeface, the same for every check. */
export function samplePage(text: string = SAMPLE, scale = 3): GrayImage {
  const width = (text.length * GLYPH_PITCH + 4) * scale, height = (GLYPH_HEIGHT + 4) * scale;
  const pixels = new Uint8Array(width * height).fill(255);
  [...text].forEach((ch, k) => {
    const g = GLYPHS[ch];
    if (!g) return;
    for (let r = 0; r < GLYPH_HEIGHT; r += 1) for (let c = 0; c < GLYPH_WIDTH; c += 1) {
      if (g[r][c] !== '1') continue;
      for (let j = 0; j < scale; j += 1) for (let i = 0; i < scale; i += 1) pixels[(2 * scale + r * scale + j) * width + (2 * scale + (k * GLYPH_PITCH + c) * scale + i)] = 0;
    }
  });
  return { width, height, pixels };
}

/** The adapter of an offline engine that reads the test typeface: it is checked by reading the sample page and finding the sample text. */
export function offlineAdapter(port: OcrEnginePort): EngineAdapter {
  return {
    code: port.id, kind: 'offline', port,
    async check() {
      const words = await port.recognise(samplePage(), port.languages.slice(0, 1));
      const text = words.map((w) => w.text).join(' ');
      return text === SAMPLE ? { ok: true, message: `The engine read the sample page correctly (${words.length} words).` } : { ok: false, message: 'The engine did not read the sample page correctly.' };
    },
  };
}
