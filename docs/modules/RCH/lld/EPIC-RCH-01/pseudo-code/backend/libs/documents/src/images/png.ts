/**
 * @file    png.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * PNG writing and shrinking. In plain words: raw picture data (grey or colour) is written as a PNG file, which keeps every pixel, and a picture can be shrunk to a small preview by averaging blocks of pixels.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/images/png.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-02
 */


import { deflateSync } from 'zlib';
import { crc32 } from '../tables/zip-store';

const u32 = (n: number): Buffer => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
function chunk(type: string, data: Buffer): Buffer {
  const t = Buffer.from(type, 'latin1');
  return Buffer.concat([u32(data.length), t, data, u32(crc32(Buffer.concat([t, data])))]);
}

/** A PNG of raw pixels: 1 channel (grey) or 3 (red, green, blue), 8 bits each, rows from the top. */
export function encodePng(width: number, height: number, channels: 1 | 3, pixels: Uint8Array): Buffer {
  const row = width * channels;
  const raw = Buffer.alloc((row + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (row + 1)] = 0; Buffer.from(pixels.buffer, pixels.byteOffset + y * row, row).copy(raw, y * (row + 1) + 1); }
  const head = Buffer.concat([u32(width), u32(height), Buffer.from([8, channels === 1 ? 0 : 2, 0, 0, 0])]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

export interface Raw { width: number; height: number; channels: 1 | 3; pixels: Uint8Array }
/** The picture shrunk so that its longer side is at most `side` points of pixels (a picture already that small is kept as it is). */
export function shrink(p: Raw, side: number): Raw {
  const scale = Math.max(p.width, p.height) / side;
  if (scale <= 1) return p;
  const w = Math.max(1, Math.round(p.width / scale)), h = Math.max(1, Math.round(p.height / scale));
  const out = new Uint8Array(w * h * p.channels);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [x0, x1, y0, y1] = [Math.floor((x * p.width) / w), Math.max(Math.floor(((x + 1) * p.width) / w), Math.floor((x * p.width) / w) + 1), Math.floor((y * p.height) / h), Math.max(Math.floor(((y + 1) * p.height) / h), Math.floor((y * p.height) / h) + 1)];
    for (let c = 0; c < p.channels; c++) {
      let sum = 0, n = 0;
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { sum += p.pixels[(j * p.width + i) * p.channels + c]; n += 1; }
      out[(y * w + x) * p.channels + c] = Math.round(sum / n);
    }
  }
  return { width: w, height: h, channels: p.channels, pixels: out };
}
