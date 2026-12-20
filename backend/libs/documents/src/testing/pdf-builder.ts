/**
 * @file    pdf-builder.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Builds small PDFs for tests. In plain words: makes a PDF with the given text at the given places, optionally compressed, with a second font kind or marked as protected, so the reader can be tested without real files.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { deflateSync } from 'node:zlib';

export interface Item { x: number; y: number; text: string; size?: number; font?: string; op?: 'Tj' | 'TJ'; color?: [number, number, number]; angle?: number }
export interface PageSpec { items: Item[]; box?: [number, number, number, number] }
export interface BuildOptions { flate?: boolean; type0?: boolean; encrypt?: boolean; objstm?: boolean }

const esc = (t: string): string => t.replace(/[\\()]/g, (c) => `\\${c}`);

/** A PDF with the given pages. Each item is one text instruction: where it starts (from the bottom left), its size and its text. */
export function buildPdf(pages: PageSpec[], o: BuildOptions = {}): Buffer {
  const objs: string[] = [];
  const first = 4;
  const kids = pages.map((_, i) => `${first + 2 * i} 0 R`).join(' ');
  objs.push('<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>`,
    o.type0 ? '<< /Type /Font /Subtype /Type0 /BaseFont /Unknown /Encoding /Identity-H /DescendantFonts [] >>' : '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const streams = new Map<number, Buffer>();
  pages.forEach((p, i) => {
    const body = p.items.map((it) => `${it.color ? `${it.color.join(' ')} rg ` : ''}BT /${it.font ?? 'F1'} ${it.size ?? 12} Tf ${it.angle ? `${Math.cos((it.angle * Math.PI) / 180).toFixed(4)} ${Math.sin((it.angle * Math.PI) / 180).toFixed(4)} ${(-Math.sin((it.angle * Math.PI) / 180)).toFixed(4)} ${Math.cos((it.angle * Math.PI) / 180).toFixed(4)} ${it.x} ${it.y} Tm` : `${it.x} ${it.y} Td`} ${it.op === 'TJ' ? `[(${esc(it.text)})] TJ` : `(${esc(it.text)}) Tj`} ET`).join('\n');
    const data = o.flate ? deflateSync(Buffer.from(body, 'latin1')) : Buffer.from(body, 'latin1');
    const box = p.box ?? [0, 0, 612, 792];
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [${box.join(' ')}] /Resources << /Font << /F1 3 0 R /F2 ${first + 2 * pages.length} 0 R /F3 ${first + 2 * pages.length + 1} 0 R /F4 ${first + 2 * pages.length + 2} 0 R >> >> /Contents ${first + 2 * i + 1} 0 R >>`);
    objs.push(`<< /Length ${data.length}${o.flate ? ' /Filter /FlateDecode' : ''} >>`);
    streams.set(first + 2 * i + 1, data);
  });
  const extra = first + 2 * pages.length;
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>',
    `<< /Type /Font /Subtype /TrueType /BaseFont /ABCDEF+Arial#20Black /Encoding /WinAnsiEncoding /FontDescriptor ${extra + 3} 0 R >>`, '<< /Type /FontDescriptor /FontName /Arial /Flags 262176 /ItalicAngle 0 >>');
  const parts: Buffer[] = [Buffer.from('%PDF-1.7\n', 'latin1')];
  objs.forEach((d, i) => {
    const n = i + 1;
    const s = streams.get(n);
    parts.push(Buffer.from(`${n} 0 obj\n${d}\n`, 'latin1'));
    if (s) parts.push(Buffer.from('stream\n', 'latin1'), s, Buffer.from('\nendstream\n', 'latin1'));
    parts.push(Buffer.from('endobj\n', 'latin1'));
  });
  parts.push(Buffer.from(`trailer\n<< /Root 1 0 R /Size ${objs.length + 1}${o.encrypt ? ' /Encrypt 99 0 R' : ''} >>\n%%EOF\n`, 'latin1'));
  return Buffer.concat(parts);
}
