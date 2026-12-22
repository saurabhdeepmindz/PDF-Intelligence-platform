/**
 * @file    annotation-pdf-builder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * A PDF with annotations, for tests. In plain words: pages with a line of text each and notes, highlights, comments, replies, links, form widgets and attachments on them, with author, date and places.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-007
 * @ac       AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29
 * @subtask  ST-RCH01-007-BE-05
 */


export interface AnnotSpec {
  subtype: string; page?: number; rect?: [number, number, number, number]; quad?: [number, number, number, number]; contents?: string; author?: string; subject?: string;
  date?: string; replyTo?: number; flags?: number; hex?: boolean; extra?: string;
}
export interface AnnotPdfOptions { pages?: Array<Array<{ x: number; y: number; text: string }>>; annots?: AnnotSpec[]; noAnnots?: boolean }

const esc = (t: string): string => t.replace(/[\\()]/g, (c) => `\\${c}`);
const str = (t: string, hex?: boolean): string => (hex ? `<${[...Buffer.from(`\ufeff${t}`, 'utf16le').swap16()].map((b) => b.toString(16).padStart(2, '0')).join('')}>` : `(${esc(t)})`);

/** `replyTo` is the 1-based place of another annotation in the list. */
export function buildAnnotPdf(o: AnnotPdfOptions = {}): Buffer {
  const pages = o.pages ?? [[{ x: 72, y: 700, text: 'Payment is due in thirty days.' }]];
  const annots = o.noAnnots ? [] : o.annots ?? [];
  const first = 4 + 2 * pages.length;
  const objs: string[] = ['', `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  const streams = new Map<number, string>();
  pages.forEach((items, i) => {
    const mine = annots.map((a, k) => [a, k] as const).filter(([a]) => (a.page ?? 1) === i + 1).map(([, k]) => `${first + k} 0 R`);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R${mine.length ? ` /Annots [${mine.join(' ')}]` : ''} >>`);
    const body = items.map((t) => `BT /F1 12 Tf ${t.x} ${t.y} Td (${esc(t.text)}) Tj ET`).join('\n');
    objs.push(`<< /Length ${body.length} >>`);
    streams.set(5 + 2 * i, body);
  });
  annots.forEach((a) => {
    const r = a.rect ?? [72, 700, 270, 712];
    const q = a.quad ?? r;
    const parts = [`/Type /Annot /Subtype /${a.subtype} /Rect [${r.join(' ')}]`];
    if (a.quad || ['Highlight', 'Underline', 'StrikeOut', 'Squiggly'].includes(a.subtype)) parts.push(`/QuadPoints [${q[0]} ${q[3]} ${q[2]} ${q[3]} ${q[0]} ${q[1]} ${q[2]} ${q[1]}]`);
    if (a.contents !== undefined) parts.push(`/Contents ${str(a.contents, a.hex)}`);
    if (a.author !== undefined) parts.push(`/T ${str(a.author, a.hex)}`);
    if (a.subject !== undefined) parts.push(`/Subj ${str(a.subject)}`);
    if (a.date !== undefined) parts.push(`/M (${a.date})`);
    if (a.replyTo !== undefined) parts.push(`/IRT ${first + a.replyTo - 1} 0 R`);
    if (a.flags !== undefined) parts.push(`/F ${a.flags}`);
    if (a.extra) parts.push(a.extra);
    objs.push(`<< ${parts.join(' ')} >>`);
  });
  objs[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  let out = '%PDF-1.7\n';
  objs.forEach((d, i) => {
    out += `${i + 1} 0 obj\n${d}\n`;
    const s = streams.get(i + 1);
    if (s !== undefined) out += `stream\n${s}\nendstream\n`;
    out += 'endobj\n';
  });
  return Buffer.from(`${out}trailer\n<< /Root 1 0 R /Size ${objs.length + 1} >>\n%%EOF\n`, 'latin1');
}
