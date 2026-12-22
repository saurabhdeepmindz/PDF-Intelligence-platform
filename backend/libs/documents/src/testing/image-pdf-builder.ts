/**
 * @file    image-pdf-builder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * A PDF with pictures placed on its pages, for tests. In plain words: each page has text lines and pictures (grey, colour, JPEG or one the reader cannot open) at places given in points from the bottom left corner.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-02
 */


import { deflateSync } from 'zlib';

export interface PicSpec { x: number; y: number; w: number; h: number; kind?: 'gray' | 'rgb' | 'jpeg' | 'cmyk' | 'bits1' | 'fax'; px?: [number, number]; flate?: boolean; seed?: number; name?: string; pixels?: Buffer }
export interface ImagePage { texts?: Array<{ x: number; y: number; text: string; size?: number }>; pics?: PicSpec[]; ops?: string[] }

export const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]);
/** The pixels a picture of this kind holds (a gradient, so that shrinking is visible). */
export function pixelsOf(p: PicSpec): Buffer {
  if (p.pixels) return p.pixels;
  const [w, h] = p.px ?? [8, 8];
  const comps = p.kind === 'rgb' ? 3 : p.kind === 'cmyk' ? 4 : 1;
  if (p.kind === 'bits1') { const row = Math.ceil(w / 8); return Buffer.from(Array.from({ length: row * h }, (_, i) => (i % 2 ? 0xaa : 0x55))); }
  return Buffer.from(Array.from({ length: w * h * comps }, (_, i) => ((i * 7) + (p.seed ?? 0)) % 256));
}

export function buildImagePdf(pages: ImagePage[]): Buffer {
  const objs: string[] = [];
  const streams = new Map<number, Buffer>();
  const add = (d: string, s?: Buffer): number => { objs.push(d); if (s) streams.set(objs.length, s); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('');
  const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const kids: number[] = [];
  for (const page of pages) {
    const pageNo = objs.length + 1, contentNo = pageNo + 1;
    const names: string[] = [];
    const ops: string[] = (page.texts ?? []).map((t) => `BT /F1 ${t.size ?? 12} Tf ${t.x} ${t.y} Td (${t.text.replace(/[\\()]/g, (c) => `\\${c}`)}) Tj ET`);
    ops.push(...(page.ops ?? []));
    const picNos: number[] = [];
    add('<< >>'); add('<< >>');
    (page.pics ?? []).forEach((p, i) => {
      const [w, h] = p.px ?? [8, 8];
      const raw = p.kind === 'jpeg' ? JPEG : p.kind === 'fax' ? Buffer.from([0, 0, 0, 0]) : pixelsOf(p);
      const data = p.flate && p.kind !== 'jpeg' && p.kind !== 'fax' ? deflateSync(raw) : raw;
      const space = p.kind === 'rgb' ? '/DeviceRGB' : p.kind === 'cmyk' ? '/DeviceCMYK' : '/DeviceGray';
      const filter = p.kind === 'jpeg' ? ' /Filter /DCTDecode' : p.kind === 'fax' ? ' /Filter /CCITTFaxDecode' : p.flate ? ' /Filter /FlateDecode' : '';
      picNos.push(add(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace ${space} /BitsPerComponent ${p.kind === 'bits1' ? 1 : 8}${filter} /Length ${data.length} >>`, data));
      names.push(`Im${i + 1}`);
      ops.push(`q ${p.w} 0 0 ${p.h} ${p.x} ${p.y} cm /Im${i + 1} Do Q`);
    });
    const body = Buffer.from(ops.join('\n'), 'latin1');
    objs[pageNo - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${font} 0 R >>${names.length ? ` /XObject << ${names.map((n, i) => `/${n} ${picNos[i]} 0 R`).join(' ')} >>` : ''} >> /Contents ${contentNo} 0 R >>`;
    objs[contentNo - 1] = `<< /Length ${body.length} >>`;
    streams.set(contentNo, body);
    kids.push(pageNo);
  }
  objs[1] = `<< /Type /Pages /Count ${pages.length} /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] >>`;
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
