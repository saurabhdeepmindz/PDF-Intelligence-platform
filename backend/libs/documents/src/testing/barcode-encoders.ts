/**
 * @file    barcode-encoders.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Bar code and QR code writers, for tests. In plain words: builds the squares of a QR code (version 1 to 10, byte, numeric or letters mode, any level and mask), the bars of Code 128 and EAN-13, and turns them into grey pictures or into drawn rectangles for a PDF page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @subtask  ST-RCH01-006-BE-05
 */


import { CODE128, EAN_G, EAN_L, EAN_PARITY, EAN_R } from '../barcodes/linear-decoder';
import { rsEncode } from '../barcodes/gf-rs';
import { ALIGNMENT, MASKS, MAX_VERSION, blockSizes, dataCodewords, dataPlaces, formatBits, formatPlaces, sizeOf } from '../barcodes/qr-layout';
import type { Level } from '../barcodes/qr-layout';

export interface QrOptions { level?: Level; mask?: number; mode?: 'byte' | 'numeric' | 'alnum'; version?: number }
const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

function dataBits(text: string, mode: NonNullable<QrOptions['mode']>, version: number): string {
  const bin = (v: number, n: number): string => v.toString(2).padStart(n, '0');
  const big = version >= 10 ? 1 : 0;
  if (mode === 'numeric') {
    let s = `0001${bin(text.length, 10 + 2 * big)}`;
    for (let i = 0; i < text.length; i += 3) { const g = text.slice(i, i + 3); s += bin(Number(g), g.length * 3 + 1); }
    return s;
  }
  if (mode === 'alnum') {
    let s = `0010${bin(text.length, 9 + 2 * big)}`;
    for (let i = 0; i < text.length; i += 2) s += i + 1 < text.length ? bin(ALNUM.indexOf(text[i]) * 45 + ALNUM.indexOf(text[i + 1]), 11) : bin(ALNUM.indexOf(text[i]), 6);
    return s;
  }
  const bytes = Buffer.from(text, 'utf8');
  return `0100${bin(bytes.length, 8 + 8 * big)}${[...bytes].map((b) => bin(b, 8)).join('')}`;
}

/** The squares of a QR code, row by row, true for dark. */
export function qrEncode(text: string, o: QrOptions = {}): boolean[][] {
  const level = o.level ?? 'M', mask = o.mask ?? 0, mode = o.mode ?? 'byte';
  let version = o.version ?? 0;
  if (!version) for (version = 1; version <= MAX_VERSION; version++) if (dataBits(text, mode, version).length + 4 <= dataCodewords(version, level) * 8) break;
  if (version > MAX_VERSION) throw new Error('the text is too long for version 10');
  let bits = dataBits(text, mode, version);
  const capacity = dataCodewords(version, level) * 8;
  bits += '0'.repeat(Math.min(4, capacity - bits.length));
  bits += '0'.repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g)?.map((b) => parseInt(b, 2)) ?? [];
  for (let pad = 0; data.length < capacity / 8; pad++) data.push(pad % 2 ? 17 : 236);
  const { data: sizes, ec } = blockSizes(version, level);
  let at = 0;
  const blocks = sizes.map((n) => { const d = data.slice(at, at + n); at += n; return { d, e: rsEncode(d, ec) }; });
  const words: number[] = [];
  for (let i = 0; i < Math.max(...sizes); i++) for (const b of blocks) if (i < b.d.length) words.push(b.d[i]);
  for (let i = 0; i < ec; i++) for (const b of blocks) words.push(b.e[i]);
  const n = sizeOf(version);
  const m = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const stream = words.map((w) => w.toString(2).padStart(8, '0')).join('');
  dataPlaces(version).forEach(([x, y], i) => { m[y][x] = (stream[i] === '1') !== MASKS[mask](x, y); });
  const finder = (cx: number, cy: number): void => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) m[cy + dy][cx + dx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 2; };
  finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
  for (let i = 8; i < n - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  const centres = ALIGNMENT[version];
  for (const cy of centres) for (const cx of centres) {
    if ((cx === 6 && cy === 6) || (cx === 6 && cy === centres[centres.length - 1]) || (cx === centres[centres.length - 1] && cy === 6)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) m[cy + dy][cx + dx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
  }
  m[n - 8][8] = true;
  const f = formatBits(level, mask);
  formatPlaces(n).forEach((places) => places.forEach(([x, y], i) => { m[y][x] = ((f >> (14 - i)) & 1) === 1; }));
  return m;
}

/** The bars of a Code 128 symbol as a string of 1 (bar) and 0 (space) modules: set C for digits in pairs, else set B. */
export function code128Encode(text: string): string {
  const digits = /^\d+$/.test(text) && text.length % 2 === 0;
  const values: number[] = [digits ? 105 : 104];
  if (digits) for (let i = 0; i < text.length; i += 2) values.push(Number(text.slice(i, i + 2)));
  else for (const ch of text) values.push(ch.charCodeAt(0) - 32);
  const check = values.reduce((a, v, i) => a + v * (i === 0 ? 1 : i), 0) % 103;
  return [...values, check, 106].map((v) => [...CODE128[v]].map((w, i) => (i % 2 === 0 ? '1' : '0').repeat(Number(w))).join('')).join('');
}

/** The bars of an EAN-13 symbol from 12 digits (the check digit is added) or from 13. */
export function ean13Encode(digits: string): string {
  const d = digits.slice(0, 12);
  const check = (10 - (d.split('').reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0) % 10)) % 10;
  const all = `${d}${check}`;
  const parity = EAN_PARITY[Number(all[0])];
  const left = [...parity].map((p, i) => (p === 'L' ? EAN_L : EAN_G)[Number(all[1 + i])]).join('');
  const right = [...all.slice(7)].map((c) => EAN_R[Number(c)]).join('');
  return `101${left}01010${right}101`;
}

export interface Gray { width: number; height: number; pixels: Buffer }
/** A grey picture (0 dark, 255 light) of a QR code: each square `scale` pixels wide, with a light border of `quiet` squares. */
export function qrGray(m: boolean[][], scale = 4, quiet = 4): Gray {
  const n = m.length, side = (n + 2 * quiet) * scale;
  const pixels = Buffer.alloc(side * side, 255);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) for (let j = 0; j < scale; j++) for (let i = 0; i < scale; i++) pixels[((y + quiet) * scale + j) * side + (x + quiet) * scale + i] = 0;
  return { width: side, height: side, pixels };
}
/** A grey picture of bars: each module `scale` pixels wide, `height` pixels high, with a light border. */
export function barsGray(modules: string, scale = 3, height = 60, quiet = 10): Gray {
  const width = (modules.length + 2 * quiet) * scale, h = height + 20;
  const pixels = Buffer.alloc(width * h, 255);
  for (let y = 10; y < 10 + height; y++) for (let x = 0; x < modules.length; x++) if (modules[x] === '1') for (let i = 0; i < scale; i++) pixels[y * width + (x + quiet) * scale + i] = 0;
  return { width, height: h, pixels };
}
/** The turned copy of a grey picture (a quarter turn each time). */
export function turned(g: Gray, quarters = 1): Gray {
  let cur = g;
  for (let q = 0; q < quarters % 4; q++) {
    const next = Buffer.alloc(cur.width * cur.height);
    for (let y = 0; y < cur.height; y++) for (let x = 0; x < cur.width; x++) next[x * cur.height + (cur.height - 1 - y)] = cur.pixels[y * cur.width + x];
    cur = { width: cur.height, height: cur.width, pixels: next };
  }
  return cur;
}

/** Drawing operations for a PDF page: the dark squares of a QR code as filled rectangles of `size` points, the top left corner at (x, y) counted from the bottom left. */
export function qrOps(m: boolean[][], x: number, y: number, size = 2): string[] {
  const ops: string[] = ['0 g'];
  m.forEach((row, r) => row.forEach((dark, c) => { if (dark) ops.push(`${x + c * size} ${y - (r + 1) * size} ${size} ${size} re f`); }));
  return ops;
}
/** Drawing operations for the bars of a one-line code: bar width `unit` points, `height` points high, from (x, y) counted from the bottom left. */
export function barsOps(modules: string, x: number, y: number, unit = 0.8, height = 40): string[] {
  const ops: string[] = ['0 g'];
  [...modules].forEach((ch, i) => { if (ch === '1') ops.push(`${(x + i * unit).toFixed(2)} ${y} ${unit} ${height} re f`); });
  return ops;
}
