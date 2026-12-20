/**
 * @file    content-stream.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Reads the drawing instructions of one page. In plain words: follows the text instructions of a page (where the text starts, which font and size, the text itself) and gives back each piece of text with its place, size and font.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/content-stream.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { advanceOf } from './script-language';

export interface Run { text: string; x: number; y: number; width: number; size: number; font: string; color: string; angle: number }
/** A horizontal line or thin bar drawn on the page (a fraction bar, an underline, a table rule), in page units. */
export interface Rule { x0: number; x1: number; y: number }
export interface Interpreted { runs: Run[]; unread: Set<string>; rules: Rule[] }
/** Turns the bytes of a text string into characters; undefined when the font cannot be decoded. */
export type Decoder = (font: string, raw: string) => string | undefined;

type Matrix = [number, number, number, number, number, number];
type Item = number | string | { s: string } | Item[];
const ID: Matrix = [1, 0, 0, 1, 0, 0];
const MAX_RUNS = 200_000;
const mul = (a: Matrix, b: Matrix): Matrix => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const hex2 = (n: number): string => Math.round(Math.min(1, Math.max(0, n)) * 255).toString(16).padStart(2, '0');
const rgb = (r: number, g: number, b: number): string => `#${hex2(r)}${hex2(g)}${hex2(b)}`;
const grey = (g: number): string => rgb(g, g, g);
const cmyk = (c: number, m: number, y: number, k: number): string => rgb((1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k));
const NAME_END = /[\s/<>[\]()%]/;
const ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };

function literal(s: string, at: number): [string, number] {
  let depth = 1, i = at + 1, out = '';
  while (i < s.length && depth > 0) {
    const c = s[i];
    if (c === '\\') {
      const n = s[i + 1] ?? '';
      const oct = /^[0-7]{1,3}/.exec(s.slice(i + 1, i + 4));
      if (oct) { out += String.fromCharCode(parseInt(oct[0], 8) & 255); i += 1 + oct[0].length; continue; }
      if (n === '\r' || n === '\n') { i += n === '\r' && s[i + 2] === '\n' ? 3 : 2; continue; }
      out += ESCAPES[n] ?? n; i += 2; continue;
    }
    if (c === '(') depth += 1; else if (c === ')') { depth -= 1; if (depth === 0) break; }
    out += c; i += 1;
  }
  return [out, i + 1];
}

function array(s: string, at: number): [Item[], number] {
  const items: Item[] = [];
  let i = at + 1;
  while (i < s.length && s[i] !== ']') {
    const c = s[i];
    if (c === '(') { const [t, n] = literal(s, i); items.push({ s: t }); i = n; }
    else if (c === '<' && s[i + 1] !== '<') { const e = s.indexOf('>', i); const h = s.slice(i + 1, e < 0 ? s.length : e).replace(/\s/g, ''); items.push({ s: hex(h) }); i = e < 0 ? s.length : e + 1; }
    else if (/[-+.\d]/.test(c)) { const m = /^[-+]?(\d+\.?\d*|\.\d+)/.exec(s.slice(i, i + 40)); if (m) { items.push(Number(m[0])); i += m[0].length; } else i += 1; }
    else i += 1;
  }
  return [items, i + 1];
}

function hex(h: string): string {
  const even = h.length % 2 ? `${h}0` : h;
  let out = '';
  for (let i = 0; i < even.length; i += 2) out += String.fromCharCode(parseInt(even.slice(i, i + 2), 16) || 0);
  return out;
}

/** Follows the text instructions of a page content. Positions are in the units of the page, from its bottom left corner. */
export function interpret(content: string, decode: Decoder): Interpreted {
  const rules: Rule[] = [], pending: Rule[] = [];
  const runs: Run[] = [], unread = new Set<string>(), stack: Matrix[] = [], colours: string[] = [];
  let ctm: Matrix = ID, tm: Matrix = ID, tlm: Matrix = ID, font = '', size = 0, leading = 0, scale = 1, colour = '#000000';
  let ops: Item[] = [];
  let cur: Matrix | undefined;
  const num = (k: number): number => (typeof ops[k] === 'number' ? (ops[k] as number) : 0);
  const move = (tx: number, ty: number): void => { tlm = mul([1, 0, 0, 1, tx, ty], tlm); tm = tlm; };
  const show = (raw: string): void => {
    const text = decode(font, raw);
    if (text === undefined) unread.add(font);
    const adv = (text === undefined ? raw.length * 0.5 : advanceOf(text)) * size * scale;
    const at = mul(tm, ctm);
    if (text && text.trim() && runs.length < MAX_RUNS) runs.push({ text, x: at[4], y: at[5], width: adv * Math.hypot(at[0], at[1]), size: size * Math.hypot(at[2], at[3]), font, color: colour, angle: Math.round((Math.atan2(at[1], at[0]) * 180) / Math.PI) || 0 });
    tm = mul([1, 0, 0, 1, adv, 0], tm);
  };
  const nextLine = (): void => move(0, -leading);
  let i = 0;
  while (i < content.length) {
    const c = content[i];
    if (c <= ' ') { i += 1; continue; }
    if (c === '%') { const e = content.indexOf('\n', i); i = e < 0 ? content.length : e + 1; continue; }
    if (c === '(') { const [t, n] = literal(content, i); ops.push({ s: t }); i = n; continue; }
    if (c === '[') { const [a, n] = array(content, i); ops.push(a); i = n; continue; }
    if (c === '<') {
      if (content[i + 1] === '<') { let d = 0, j = i; for (; j < content.length; j += 1) { if (content.startsWith('<<', j)) { d += 1; j += 1; } else if (content.startsWith('>>', j)) { d -= 1; j += 1; if (d === 0) break; } } i = j + 1; ops.push(0); continue; }
      const e = content.indexOf('>', i); ops.push({ s: hex(content.slice(i + 1, e < 0 ? content.length : e).replace(/\s/g, '')) }); i = e < 0 ? content.length : e + 1; continue;
    }
    if (c === '/') { let j = i + 1; while (j < content.length && !NAME_END.test(content[j])) j += 1; ops.push(content.slice(i, j)); i = j; continue; }
    const n = /^[-+]?(\d+\.?\d*|\.\d+)/.exec(content.slice(i, i + 40));
    if (n) { ops.push(Number(n[0])); i += n[0].length; continue; }
    let j = i;
    while (j < content.length && !NAME_END.test(content[j])) j += 1;
    if (j === i) { i += 1; continue; }
    const op = content.slice(i, j);
    i = j;
    if (op === 'BI') { const e = /\sEI(?=\s|$)/.exec(content.slice(i)); i = e ? i + e.index + e[0].length : content.length; ops = []; continue; }
    if (op === 'q') { stack.push(ctm); colours.push(colour); }
    else if (op === 'Q') { ctm = stack.pop() ?? ctm; colour = colours.pop() ?? colour; }
    else if (op === 'g') colour = grey(num(0));
    else if (op === 'rg') colour = rgb(num(0), num(1), num(2));
    else if (op === 'k') colour = cmyk(num(0), num(1), num(2), num(3));
    else if ((op === 'sc' || op === 'scn') && ops.length > 0 && ops.every((v) => typeof v === 'number')) colour = ops.length === 1 ? grey(num(0)) : ops.length === 3 ? rgb(num(0), num(1), num(2)) : ops.length === 4 ? cmyk(num(0), num(1), num(2), num(3)) : colour;
    else if (op === 'cm' && ops.length >= 6) ctm = mul(ops.slice(-6).map((v) => (typeof v === 'number' ? v : 0)) as Matrix, ctm);
    else if (op === 're' && ops.length >= 4 && Math.abs(num(3)) <= 1.5 && Math.abs(num(2)) >= 5) { const p = [mul([1, 0, 0, 1, num(0), num(1)], ctm), mul([1, 0, 0, 1, num(0) + num(2), num(1)], ctm)]; pending.push({ x0: Math.min(p[0][4], p[1][4]), x1: Math.max(p[0][4], p[1][4]), y: p[0][5] + (num(3) * ctm[3]) / 2 }); }
    else if (op === 'm') { cur = mul([1, 0, 0, 1, num(0), num(1)], ctm); }
    else if (op === 'l' && cur) { const to = mul([1, 0, 0, 1, num(0), num(1)], ctm); if (Math.abs(to[5] - cur[5]) < 0.01 && Math.abs(to[4] - cur[4]) >= 5) pending.push({ x0: Math.min(cur[4], to[4]), x1: Math.max(cur[4], to[4]), y: to[5] }); cur = to; }
    else if (['S', 's', 'f', 'F', 'f*', 'B', 'b'].includes(op)) { rules.push(...pending.splice(0).slice(0, 2000 - rules.length)); }
    else if (op === 'n') pending.length = 0;
    else if (op === 'BT') { tm = ID; tlm = ID; }
    else if (op === 'Tf') { font = typeof ops[0] === 'string' ? ops[0].slice(1) : ''; size = num(1); }
    else if (op === 'TL') leading = num(0);
    else if (op === 'Tz') scale = num(0) / 100 || 1;
    else if (op === 'Td') move(num(0), num(1));
    else if (op === 'TD') { leading = -num(1); move(num(0), num(1)); }
    else if (op === 'Tm' && ops.length >= 6) { tm = ops.slice(-6).map((v) => (typeof v === 'number' ? v : 0)) as Matrix; tlm = tm; }
    else if (op === 'T*') nextLine();
    else if (op === 'Tj' && typeof ops[0] === 'object' && 's' in (ops[0] as object)) show((ops[0] as { s: string }).s);
    else if (op === "'" && ops[0] && typeof ops[0] === 'object') { nextLine(); show((ops[0] as { s: string }).s); }
    else if (op === '"' && ops[2] && typeof ops[2] === 'object') { nextLine(); show((ops[2] as { s: string }).s); }
    else if (op === 'TJ' && Array.isArray(ops[0])) {
      for (const it of ops[0]) {
        if (typeof it === 'number') { if (it <= -200) show(' '); tm = mul([1, 0, 0, 1, (-it / 1000) * size * scale, 0], tm); }
        else if (typeof it === 'object' && !Array.isArray(it) && 's' in it) show(it.s);
      }
    }
    ops = [];
  }
  return { runs, unread, rules };
}
