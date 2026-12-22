/**
 * @file    binarize.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Black and white. In plain words: turns a grey or colour picture into dark and light squares, with the dividing grey level worked out from the picture itself (Otsu); a large picture is looked at every few pixels so that the readers stay fast.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/binarize.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-01
 */


import type { Raw } from '../images/png';
import type { Bits } from './qr-decoder';

export const MAX_SIDE = 2400;

/** The dark (1) and light (0) squares of a picture; the dividing level is the one that best separates two groups of grey levels. */
export function binarize(img: Raw, step = 1): Bits {
  const { width: fullW, height: fullH, channels, pixels } = img;
  const width = Math.floor(fullW / step), height = Math.floor(fullH / step);   // a large picture is looked at every `step` pixels
  const grey = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * step) * fullW + x * step;
    grey[y * width + x] = channels === 3 ? Math.round(0.299 * pixels[i * 3] + 0.587 * pixels[i * 3 + 1] + 0.114 * pixels[i * 3 + 2]) : pixels[i];
  }
  const hist = new Array<number>(256).fill(0);
  for (const g of grey) hist[g]++;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let wB = 0, sB = 0, best = -1, level = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = grey.length - wB;
    if (!wF) break;
    sB += t * hist[t];
    const between = wB * wF * (sB / wB - (sum - sB) / wF) ** 2;
    if (between > best) { best = between; level = t; }
  }
  return { width, height, at: (x, y) => (grey[y * width + x] <= level ? 1 : 0) };
}
