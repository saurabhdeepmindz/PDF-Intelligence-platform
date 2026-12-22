/**
 * @file    linear-decoder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Bar code decoder. In plain words: reads one-line bar codes (Code 128 and EAN-13 or UPC-A) from the lines of a black and white picture, across or down, either way round, and checks their check digit; also tells when a picture holds bars that could not be read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/linear-decoder.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-02
 */


import type { Bits } from './qr-decoder';

export type LinearType = 'code128' | 'ean13';
export interface Linear { type: LinearType; text: string }

/** Widths of the bars and spaces of the 107 symbols of Code 128 (the last one, the stop, has seven elements). */
export const CODE128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
export const EAN_L = L;
export const EAN_G = R.map((s) => [...s].reverse().join(''));
export const EAN_R = R;
export const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Run lengths of a line, starting with the first dark run. */
function runs(get: (i: number) => number, length: number): number[] {
  const out: number[] = [];
  let dark = false, count = 0;
  for (let i = 0; i < length; i++) {
    const v = get(i) === 1;
    if (count === 0 && !v) continue;
    if (count && v === dark) count++; else { if (count) out.push(count); dark = v; count = 1; }
  }
  if (count) out.push(count);
  return out;
}

const unitOf = (w: readonly number[], modules: number): number => w.reduce((x, y) => x + y, 0) / modules;
function symbolAt(r: readonly number[], i: number): number {
  const six = r.slice(i, i + 6);
  const u = six.length < 6 ? 0 : unitOf(six, 11);
  return u >= 1 ? CODE128.indexOf(six.map((w) => Math.round(w / u)).join('')) : -1;
}
function stopAt(r: readonly number[], i: number): boolean {
  const s = r.slice(i, i + 7);
  const u = s.length < 7 ? 0 : unitOf(s, 13);
  return u >= 1 && s.map((w) => Math.round(w / u)).join('') === CODE128[106];
}

/** The text of one symbol in a character set (null: it carries no text), or the set to change to. */
function symbolText(v: number, set: 'A' | 'B' | 'C'): { text?: string; to?: 'A' | 'B' | 'C'; shift?: boolean } {
  if (set === 'C') return v < 100 ? { text: String(v).padStart(2, '0') } : v === 100 ? { to: 'B' } : v === 101 ? { to: 'A' } : {};
  if (v === 99) return { to: 'C' };
  if (v === 98) return { shift: true };
  if (set === 'A') return v < 64 ? { text: String.fromCharCode(v + 32) } : v < 96 ? { text: String.fromCharCode(v - 64) } : v === 100 ? { to: 'B' } : {};
  return v < 96 ? { text: String.fromCharCode(v + 32) } : v === 101 ? { to: 'A' } : {};
}

function code128(r: readonly number[], at: number): string | null {
  const start = symbolAt(r, at);
  if (start < 103 || start > 105) return null;
  let set: 'A' | 'B' | 'C' = start === 103 ? 'A' : start === 104 ? 'B' : 'C';
  let sum: number = start, text = '', shifted = false;
  for (let i = at + 6, pos = 1; i + 6 <= r.length; i += 6, pos++) {
    const v = symbolAt(r, i);
    if (v < 0 || v >= 106) return null;
    if (stopAt(r, i + 6)) return text && sum % 103 === v ? text : null;   // this symbol is the check symbol
    sum += v * pos;
    const s = symbolText(v, shifted ? (set === 'A' ? 'B' : 'A') : set);
    shifted = false;
    if (s.text !== undefined) text += s.text; else if (s.to) set = s.to; else if (s.shift) shifted = true;
  }
  return null;
}

function ean13(r: readonly number[], at: number): string | null {
  if (r.length < at + 59) return null;
  const take = r.slice(at, at + 59);
  const unit = take.reduce((a, b) => a + b, 0) / 95;
  if (unit < 1) return null;
  let bits = '';
  take.forEach((w, i) => { bits += (i % 2 === 0 ? '1' : '0').repeat(Math.max(1, Math.round(w / unit))); });
  if (bits.length !== 95 || !bits.startsWith('101') || bits.slice(45, 50) !== '01010' || !bits.endsWith('101')) return null;
  const left = Array.from({ length: 6 }, (_, i) => bits.slice(3 + 7 * i, 10 + 7 * i)), right = Array.from({ length: 6 }, (_, i) => bits.slice(50 + 7 * i, 57 + 7 * i));
  let parity = '', digits = '';
  for (const g of left) {
    const l = EAN_L.indexOf(g), x = EAN_G.indexOf(g);
    if (l >= 0) { parity += 'L'; digits += l; } else if (x >= 0) { parity += 'G'; digits += x; } else return null;
  }
  const first = EAN_PARITY.indexOf(parity);
  if (first < 0) return null;
  for (const g of right) { const d = EAN_R.indexOf(g); if (d < 0) return null; digits += d; }
  const all = `${first}${digits}`;
  const check = (10 - (all.slice(0, 12).split('').reduce((a, d, i) => a + Number(d) * (i % 2 ? 3 : 1), 0) % 10)) % 10;
  return check === Number(all[12]) ? all : null;
}

const flip = <T>(a: readonly T[]): T[] => a.slice().reverse();

/** Bar codes read along one line of the picture: either way round, from every dark run. */
export function readLine(get: (i: number) => number, length: number): Linear[] {
  const r = runs(get, length);
  const out: Linear[] = [];
  for (const rr of [r, flip(r.length % 2 === 0 ? r.slice(0, -1) : r)]) {   // turned round, the first run must be a dark one again
    for (let i = 0; i < rr.length; i += 2) {
      const a = code128(rr, i); if (a) out.push({ type: 'code128', text: a });
      const b = ean13(rr, i); if (b) out.push({ type: 'ean13', text: b });
    }
  }
  return out;
}

/** Lines of bars: many runs, nearly all of them one to four times the narrowest width (a photograph has widths of every size). */
function barLike(r: readonly number[]): boolean {
  if (r.length < 20) return false;
  const unit = [...r].sort((a, b) => a - b)[Math.floor(r.length * 0.2)];
  const fit = r.filter((w) => { const k = Math.round(w / unit); return k >= 1 && k <= 4 && Math.abs(w - k * unit) <= 0.25 * unit; }).length;
  return unit >= 2 && fit >= 0.9 * r.length;   // bars of a code are at least two pixels wide; one-pixel runs are noise
}

export interface BarsRead { found: Linear[]; looksLikeBars: boolean }
const LINES = 15;
/** Reads the bar codes of a picture along some lines across and some down. `looksLikeBars` tells that lines of many narrow bars were seen even if nothing could be read. */
export function readBars(b: Bits): BarsRead {
  const found: Linear[] = [];
  const add = (l: Linear): void => { if (!found.some((f) => f.type === l.type && f.text === l.text)) found.push(l); };
  let barLines = 0;
  for (const across of [true, false]) {
    const lines = across ? b.height : b.width, length = across ? b.width : b.height;
    for (let k = 0; k < Math.min(LINES, lines); k++) {
      const at = Math.floor(((k + 0.5) * lines) / Math.min(LINES, lines));
      const get = across ? (i: number): number => b.at(i, at) : (i: number): number => b.at(at, i);
      readLine(get, length).forEach(add);
      const r = runs(get, length).slice(0, -1);   // the light border after the last bar is not a bar
      if (barLike(r)) barLines++;
    }
  }
  return { found, looksLikeBars: barLines >= 3 };
}
