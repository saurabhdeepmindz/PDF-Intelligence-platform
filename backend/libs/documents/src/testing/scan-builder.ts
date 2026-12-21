/**
 * @file    scan-builder.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Builds small scanned PDFs for tests. In plain words: each page is either a picture of lines set in the project's test typeface (with optional noise) or an ordinary text page or an empty page; the pictures are grey, 8 bits, optionally compressed or given in a format the stand-in engine does not open.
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


import { deflateSync } from 'node:zlib';
import { GLYPHS, GLYPH_HEIGHT, GLYPH_PITCH, GLYPH_WIDTH } from '../ocr/bitmap-font';
import { rotate, turn } from '../ocr/image-ops';
import { shift } from '../ocr/handwriting';
import type { GrayImage } from '../ocr/ocr-model';

/** `lean` writes the line slanted, like handwriting: each pixel row moves sideways by this many pixels per row, the base of the line staying put. */
export interface ScanLine { x: number; y: number; text: string; scale?: number; lean?: number }
/** A scribble like a signature: a zigzag stroke inside the box, in pixels. */
export interface Scribble { x: number; y: number; width: number; height: number }
/** A page: a picture of lines (`lines`), a picture in a format the stand-in does not open (`jpeg`), a page with real text (`text`), or empty. */
export interface ScanPageSpec { lines?: ScanLine[]; text?: string; jpeg?: boolean; width?: number; height?: number; flate?: boolean; flip?: Array<[number, number]>; damage?: Damage; scribbles?: Scribble[] }
/** What a poor scan looks like: a tilt in degrees, quarter turns clockwise, a number of black specks (placed the same way every time) and a dim picture (the greys squeezed into 70 to 190). */
export interface Damage { tilt?: number; turns?: number; specks?: number; dim?: boolean }

/** Makes a clean picture look like a poor scan. */
export function damage(px: Buffer, width: number, height: number, d: Damage): Buffer {
  const out = Buffer.from(px);
  let seed = 12345;
  for (let i = 0; i < (d.specks ?? 0); i += 1) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; out[seed % out.length] = 0; }
  let img: GrayImage = { width, height, pixels: new Uint8Array(out) };
  if (d.tilt) img = rotate(img, d.tilt);
  if (d.turns) img = turn(img, d.turns);
  const res = Buffer.from(img.pixels);
  if (d.dim) for (let i = 0; i < res.length; i += 1) res[i] = res[i] < 128 ? 70 : 190;
  return res;
}

/** Grey levels (0 black, 255 white) of lines set in the test typeface; x and y are in pixels from the top left corner. `flip` turns single pixels (noise). */
export function drawLines(width: number, height: number, lines: ScanLine[], flip: Array<[number, number]> = [], scribbles: Scribble[] = []): Buffer {
  const px = Buffer.alloc(width * height, 255);
  for (const l of lines) {
    const s = l.scale ?? 3;
    [...l.text].forEach((ch, k) => {
      const g = GLYPHS[ch];
      if (!g) { if (ch === ' ') return; throw new Error(`no glyph for ${ch}`); }
      for (let r = 0; r < GLYPH_HEIGHT; r += 1) for (let c = 0; c < GLYPH_WIDTH; c += 1) {
        if (g[r][c] !== '1') continue;
        for (let j = 0; j < s; j += 1) for (let i = 0; i < s; i += 1) { const y = l.y + r * s + j, x = l.x + (k * GLYPH_PITCH + c) * s + i - (l.lean ? shift(l.lean, height, y) - shift(l.lean, height, l.y + GLYPH_HEIGHT * s - 1) : 0); if (x >= 0 && x < width && y < height) px[y * width + x] = 0; }
      }
    });
  }
  for (const b of scribbles) {
    for (let i = 0; i <= 40; i += 1) {   // a zigzag with thick strokes
      const x0 = b.x + Math.round((b.width * i) / 40), y0 = b.y + (i % 2 ? b.height - 3 : 0);
      const x1 = b.x + Math.round((b.width * (i + 1)) / 40), y1 = b.y + ((i + 1) % 2 ? b.height - 3 : 0);
      for (let t = 0; t <= 20; t += 1) { const x = Math.round(x0 + ((x1 - x0) * t) / 20), y = Math.round(y0 + ((y1 - y0) * t) / 20); for (let j = 0; j < 3; j += 1) for (let k = 0; k < 3; k += 1) if (x + k < width && y + j < height) px[(y + j) * width + x + k] = 0; }
    }
  }
  for (const [x, y] of flip) if (x < width && y < height) px[y * width + x] = px[y * width + x] ? 0 : 255;
  return px;
}

/** A PDF whose pages are given by `pages`; every page is 595 by 842 points. */
export function buildScanPdf(pages: ScanPageSpec[]): Buffer {
  const objs: string[] = [];
  const streams = new Map<number, Buffer>();
  const first = 3;
  const slot = (i: number): number => first + 3 * i;
  objs.push('<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${slot(i)} 0 R`).join(' ')}] >>`);
  pages.forEach((p, i) => {
    const bw = p.width ?? 600, bh = p.height ?? 800;
    const odd = (p.damage?.turns ?? 0) % 2 === 1;
    const w = odd ? bh : bw, h = odd ? bw : bh;
    const picture = !!p.lines || !!p.jpeg || !!p.scribbles;
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >>${picture ? ` /XObject << /Im0 ${slot(i) + 2} 0 R >>` : ''} >> /Contents ${slot(i) + 1} 0 R >>`);
    const content = p.text !== undefined ? `BT /F1 12 Tf 72 700 Td (${p.text.replace(/[\\()]/g, (c) => `\\${c}`)}) Tj ET` : picture ? 'q 595 0 0 842 0 0 cm /Im0 Do Q' : '';
    objs.push(`<< /Length ${content.length} >>`);
    streams.set(slot(i) + 1, Buffer.from(content, 'latin1'));
    if (picture) {
      const clean = p.jpeg ? Buffer.from([0xff, 0xd8, 0xff, 0xd9]) : drawLines(bw, bh, p.lines ?? [], p.flip, p.scribbles);
      const raw = p.damage && !p.jpeg ? damage(clean, bw, bh, p.damage) : clean;
      const data = p.flate && !p.jpeg ? deflateSync(raw) : raw;
      objs.push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceGray /BitsPerComponent 8${p.jpeg ? ' /Filter /DCTDecode' : p.flate ? ' /Filter /FlateDecode' : ''} /Length ${data.length} >>`);
      streams.set(slot(i) + 2, data);
    } else objs.push('<< /Type /Placeholder >>');
  });
  const parts: Buffer[] = [Buffer.from('%PDF-1.7\n', 'latin1')];
  objs.forEach((d, i) => {
    const s = streams.get(i + 1);
    parts.push(Buffer.from(`${i + 1} 0 obj\n${d}\n`, 'latin1'));
    if (s) parts.push(Buffer.from('stream\n', 'latin1'), s, Buffer.from('\nendstream\n', 'latin1'));
    parts.push(Buffer.from('endobj\n', 'latin1'));
  });
  parts.push(Buffer.from(`trailer\n<< /Root 1 0 R /Size ${objs.length + 1} >>\n%%EOF\n`, 'latin1'));
  return Buffer.concat(parts);
}
