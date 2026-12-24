/**
 * @file    pdf-writer.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Writes a PDF. In plain words: text sections become A4 pages in Helvetica (long lines wrapped), and a picture (JPEG or PNG) becomes one page that fits it; the file has a proper cross-reference table.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/pdf-writer.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import { inflateSync } from 'node:zlib';
import { ConvertProblem } from './text-model';
import type { Sections } from './text-model';

export const MAX_PAGES = 2000;
const W = 595;
const H = 842;
const MARGIN = 56;
const SIZE = 10;
const LEADING = 13;
const COLUMNS = 92;
const PER_PAGE = Math.floor((H - 2 * MARGIN) / LEADING);
const CP1252: Record<number, number> = { 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2026: 0x85, 0x20ac: 0x80 };

/** The bytes a line is written with (WinAnsi); what the font cannot show becomes ?. */
function ansi(line: string): Buffer {
  const out: number[] = [];
  for (const ch of line.replace(/\t/g, '    ')) {
    const c = ch.codePointAt(0) ?? 63;
    const b = CP1252[c] ?? (c >= 32 && c <= 126 ? c : c >= 160 && c <= 255 ? c : c < 32 ? 32 : 63);
    if (b === 0x5c || b === 0x28 || b === 0x29) out.push(0x5c);
    out.push(b);
  }
  return Buffer.from(out);
}

/** A line cut at spaces to at most COLUMNS characters (a longer word is cut where it stands). */
export function wrap(line: string): string[] {
  const out: string[] = [];
  let rest = line.replace(/\s+$/, '');
  while (rest.length > COLUMNS) {
    let cut = rest.lastIndexOf(' ', COLUMNS);
    if (cut < COLUMNS / 3) cut = COLUMNS;
    out.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  out.push(rest);
  return out;
}

class Pdf {
  private readonly objs: Buffer[] = [];
  add(body: Buffer | string, stream?: Buffer, extra = ''): number {
    const head = Buffer.from(typeof body === 'string' ? body : '');
    this.objs.push(stream ? Buffer.concat([Buffer.from(`<< ${extra}/Length ${stream.length} >>\nstream\n`), stream, Buffer.from('\nendstream')]) : Buffer.isBuffer(body) ? body : head);
    return this.objs.length;
  }
  set(no: number, body: string): void { this.objs[no - 1] = Buffer.from(body); }
  bytes(): Buffer {
    const parts: Buffer[] = [Buffer.from('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
    const at: number[] = [];
    let size = parts[0].length;
    this.objs.forEach((o, i) => {
      at.push(size);
      const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), o, Buffer.from('\nendobj\n')]);
      parts.push(b);
      size += b.length;
    });
    const xref = `xref\n0 ${this.objs.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${this.objs.length + 1} /Root 1 0 R /Info 2 0 R >>\nstartxref\n${size}\n%%EOF\n`;
    parts.push(Buffer.from(xref));
    return Buffer.concat(parts);
  }
}

function start(): { pdf: Pdf; kids: number[]; font: number } {
  const pdf = new Pdf();
  pdf.add('<< /Type /Catalog /Pages 3 0 R >>');
  pdf.add('<< /Producer (PDF Intelligence stand-in converter) >>');
  pdf.add('');
  return { pdf, kids: [], font: pdf.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>') };
}

function finish(s: { pdf: Pdf; kids: number[] }): { bytes: Buffer; pages: number } {
  s.pdf.set(3, `<< /Type /Pages /Count ${s.kids.length} /Kids [${s.kids.map((k) => `${k} 0 R`).join(' ')}] >>`);
  return { bytes: s.pdf.bytes(), pages: s.kids.length };
}

export function textPdf(sections: Sections): { bytes: Buffer; pages: number } {
  const s = start();
  const pages: string[][] = [];
  for (const lines of sections) {
    const wrapped = lines.flatMap(wrap);
    for (let i = 0; i < Math.max(wrapped.length, 1); i += PER_PAGE) pages.push(wrapped.slice(i, i + PER_PAGE));
    if (pages.length > MAX_PAGES) throw new ConvertProblem(`would make more than ${MAX_PAGES} pages`);
  }
  for (const lines of pages.length ? pages : [[]]) {
    const body = Buffer.concat([Buffer.from(`BT /F1 ${SIZE} Tf ${LEADING} TL ${MARGIN} ${H - MARGIN - SIZE} Td\n`), ...lines.flatMap((l) => [Buffer.from('('), ansi(l), Buffer.from(') Tj T*\n')]), Buffer.from('ET')]);
    const content = s.pdf.add('', body);
    s.kids.push(s.pdf.add(`<< /Type /Page /Parent 3 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${s.font} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  return finish(s);
}

export interface Picture { width: number; height: number; space: string; data: Buffer; extra: string }
const MAX_PIXELS = 50_000_000;

/** Reads a JPEG: the size and the colour space from its frame header; the data goes into the PDF unchanged. */
export function jpegPicture(b: Buffer): Picture {
  let at = 2;
  while (at + 9 < b.length) {
    if (b[at] !== 0xff) { at += 1; continue; }
    const m = b[at + 1];
    if (m === 0xff) { at += 1; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (m !== 0xc0 && m !== 0xc1 && m !== 0xc2) throw new ConvertProblem('is a JPEG of a kind that is not supported (not baseline or progressive)');
      const [precision, height, width, comps] = [b[at + 4], b.readUInt16BE(at + 5), b.readUInt16BE(at + 7), b[at + 9]];
      if (precision !== 8 || (comps !== 1 && comps !== 3)) throw new ConvertProblem('is a JPEG that is not 8-bit grey or colour');
      if (!width || !height || width * height > MAX_PIXELS) throw new ConvertProblem('is a picture that is too large');
      return { width, height, space: comps === 1 ? '/DeviceGray' : '/DeviceRGB', data: b, extra: '/Filter /DCTDecode ' };
    }
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { at += 2; continue; }
    at += 2 + b.readUInt16BE(at + 2);
  }
  throw new ConvertProblem('is a damaged JPEG');
}

/** Reads a PNG (8-bit grey, colour or palette, not interlaced): the compressed data goes into the PDF as it is, with the PNG predictor. */
export function pngPicture(b: Buffer): Picture {
  let at = 8;
  let head: { width: number; height: number; depth: number; type: number; interlace: number } | undefined;
  let palette: Buffer | undefined;
  const idat: Buffer[] = [];
  while (at + 12 <= b.length) {
    const len = b.readUInt32BE(at);
    const kind = b.toString('latin1', at + 4, at + 8);
    if (at + 12 + len > b.length) break;
    const data = b.subarray(at + 8, at + 8 + len);
    if (kind === 'IHDR' && len >= 13) head = { width: data.readUInt32BE(0), height: data.readUInt32BE(4), depth: data[8], type: data[9], interlace: data[12] };
    else if (kind === 'PLTE') palette = data;
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    at += 12 + len;
  }
  if (!head || !idat.length) throw new ConvertProblem('is a damaged PNG');
  if (head.depth !== 8 || head.interlace !== 0 || ![0, 2, 3].includes(head.type)) throw new ConvertProblem('is a PNG of a kind that is not supported (only 8-bit grey, colour or palette, without transparency or interlacing)');
  if (!head.width || !head.height || head.width * head.height > MAX_PIXELS) throw new ConvertProblem('is a picture that is too large');
  const colours = head.type === 2 ? 3 : 1;
  const data = Buffer.concat(idat);
  try { inflateSync(data, { maxOutputLength: (head.width * colours + 1) * head.height }); } catch { throw new ConvertProblem('is a damaged PNG'); }
  if (head.type === 3 && (!palette || palette.length === 0 || palette.length % 3 !== 0)) throw new ConvertProblem('is a damaged PNG');
  const space = head.type === 3 ? `[/Indexed /DeviceRGB ${(palette?.length ?? 3) / 3 - 1} <${palette?.toString('hex')}>]` : head.type === 2 ? '/DeviceRGB' : '/DeviceGray';
  return { width: head.width, height: head.height, space, data, extra: `/Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors ${colours} /BitsPerComponent 8 /Columns ${head.width} >> ` };
}

/** One page with the picture at 96 dpi, scaled down to fit the page and centred. */
export function picturePdf(p: Picture): { bytes: Buffer; pages: number } {
  const s = start();
  const scale = Math.min(1, (W - 56) / (p.width * 0.75), (H - 56) / (p.height * 0.75));
  const [w, h] = [p.width * 0.75 * scale, p.height * 0.75 * scale];
  const image = s.pdf.add('', p.data, `/Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace ${p.space} /BitsPerComponent 8 ${p.extra}`);
  const content = s.pdf.add('', Buffer.from(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((W - w) / 2).toFixed(2)} ${((H - h) / 2).toFixed(2)} cm /Im1 Do Q`));
  s.kids.push(s.pdf.add(`<< /Type /Page /Parent 3 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im1 ${image} 0 R >> >> /Contents ${content} 0 R >>`));
  return finish(s);
}
