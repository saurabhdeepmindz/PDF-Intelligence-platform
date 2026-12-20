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
export interface PageSpec { items: Item[]; box?: [number, number, number, number]; rules?: Array<[number, number, number]> }
export interface BookmarkSpec { title: string; level: number; page: number }
export interface TagSpec { role: string; page: number; title?: string }
export interface LinkSpec { page: number; rect: [number, number, number, number]; uri?: string; toPage?: number }
export interface BuildOptions { info?: Record<string, string>; lang?: string; links?: LinkSpec[]; flate?: boolean; type0?: boolean; encrypt?: boolean; objstm?: boolean; outline?: BookmarkSpec[]; tags?: TagSpec[]; named?: boolean }

const esc = (t: string): string => t.replace(/[\\()]/g, (c) => `\\${c}`);

/** A PDF with the given pages. Each item is one text instruction: where it starts (from the bottom left), its size and its text. */
export function buildPdf(pages: PageSpec[], o: BuildOptions = {}): Buffer {
  const objs: string[] = [];
  const first = 4;
  const kids = pages.map((_, i) => `${first + 2 * i} 0 R`).join(' ');
  objs.push('<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Count ${pages.length} /Kids [${kids}] >>`,
    o.type0 ? '<< /Type /Font /Subtype /Type0 /BaseFont /Unknown /Encoding /Identity-H /DescendantFonts [] >>' : '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const streams = new Map<number, Buffer>();
  const annotNum = (k: number): number => first + 2 * pages.length + 4 + k;
  const annots = (page: number): string => { const on = (o.links ?? []).map((l, k) => [l, k] as const).filter(([l]) => l.page === page).map(([, k]) => `${annotNum(k)} 0 R`); return on.length ? ` /Annots [${on.join(' ')}]` : ''; };
  const uniChars = [...new Set(pages.flatMap((p) => p.items.filter((it) => it.font === 'F5').flatMap((it) => [...it.text])))];
  const f5 = first + 2 * pages.length + 4 + (o.links?.length ?? 0);
  const hex = (t: string): string => `<${[...t].map((c) => (uniChars.indexOf(c) + 1).toString(16).padStart(4, '0')).join('')}>`;
  pages.forEach((p, i) => {
    const body = (p.rules ?? []).map(([a, b, y]) => `${a} ${y} m ${b} ${y} l S`).join('\n') + (p.rules?.length ? '\n' : '') + p.items.map((it) => `${it.color ? `${it.color.join(' ')} rg ` : ''}BT /${it.font ?? 'F1'} ${it.size ?? 12} Tf ${it.angle ? `${Math.cos((it.angle * Math.PI) / 180).toFixed(4)} ${Math.sin((it.angle * Math.PI) / 180).toFixed(4)} ${(-Math.sin((it.angle * Math.PI) / 180)).toFixed(4)} ${Math.cos((it.angle * Math.PI) / 180).toFixed(4)} ${it.x} ${it.y} Tm` : `${it.x} ${it.y} Td`} ${it.font === 'F5' ? `${hex(it.text)} Tj` : it.op === 'TJ' ? `[(${esc(it.text)})] TJ` : `(${esc(it.text)}) Tj`} ET`).join('\n');
    const data = o.flate ? deflateSync(Buffer.from(body, 'latin1')) : Buffer.from(body, 'latin1');
    const box = p.box ?? [0, 0, 612, 792];
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [${box.join(' ')}] /Resources << /Font << /F1 3 0 R /F2 ${first + 2 * pages.length} 0 R /F3 ${first + 2 * pages.length + 1} 0 R /F4 ${first + 2 * pages.length + 2} 0 R${uniChars.length ? ` /F5 ${f5} 0 R` : ''} >> >> /Contents ${first + 2 * i + 1} 0 R${annots(i + 1)} >>`);
    objs.push(`<< /Length ${data.length}${o.flate ? ' /Filter /FlateDecode' : ''} >>`);
    streams.set(first + 2 * i + 1, data);
  });
  const extra = first + 2 * pages.length;
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>',
    `<< /Type /Font /Subtype /TrueType /BaseFont /ABCDEF+Arial#20Black /Encoding /WinAnsiEncoding /FontDescriptor ${extra + 3} 0 R >>`, '<< /Type /FontDescriptor /FontName /Arial /Flags 262176 /ItalicAngle 0 >>');
  const pageObj = (page: number): number => first + 2 * (page - 1);
  for (const l of o.links ?? []) objs.push(`<< /Type /Annot /Subtype /Link /Rect [${l.rect.join(' ')}] ${l.uri !== undefined ? `/A << /S /URI /URI (${esc(l.uri)}) >>` : `/Dest [${pageObj(l.toPage ?? 1)} 0 R /Fit]`} >>`);
  if (uniChars.length) {
    const cmap = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange ${uniChars.length} beginbfchar ${uniChars.map((c, k) => `<${(k + 1).toString(16).padStart(4, '0')}> <${[...Buffer.from(c, 'utf16le').swap16()].map((b) => b.toString(16).padStart(2, '0')).join('')}>`).join(' ')} endbfchar endcmap end end`;
    objs.push(`<< /Type /Font /Subtype /Type0 /BaseFont /Noto /Encoding /Identity-H /DescendantFonts [] /ToUnicode ${f5 + 1} 0 R >>`, `<< /Length ${cmap.length} >>`);
    streams.set(f5 + 1, Buffer.from(cmap, 'latin1'));
  }
  const rest = extra + 4 + (o.links?.length ?? 0) + (uniChars.length ? 2 : 0);
  let catalog = '<< /Type /Catalog /Pages 2 0 R';
  if (o.outline?.length) {
    const nodes = o.outline.map((it, i) => ({ it, n: rest + 1 + i, parent: rest, kids: [] as number[] }));
    const stack: Array<{ level: number; n: number }> = [];
    const top: number[] = [];
    nodes.forEach((nd) => {
      while (stack.length && stack[stack.length - 1].level >= nd.it.level) stack.pop();
      const up = stack[stack.length - 1];
      if (up) { nd.parent = up.n; nodes[up.n - rest - 1].kids.push(nd.n); } else top.push(nd.n);
      stack.push({ level: nd.it.level, n: nd.n });
    });
    const sibs = (n: number): number[] => { const p = nodes[n - rest - 1].parent; return p === rest ? top : nodes[p - rest - 1].kids; };
    objs.push(`<< /Type /Outlines /First ${top[0]} 0 R /Last ${top[top.length - 1]} 0 R /Count ${nodes.length} >>`);
    for (const nd of nodes) {
      const s = sibs(nd.n), at = s.indexOf(nd.n);
      objs.push(`<< /Title (${esc(nd.it.title)}) /Parent ${nd.parent} 0 R${at > 0 ? ` /Prev ${s[at - 1]} 0 R` : ''}${at < s.length - 1 ? ` /Next ${s[at + 1]} 0 R` : ''}${nd.kids.length ? ` /First ${nd.kids[0]} 0 R /Last ${nd.kids[nd.kids.length - 1]} 0 R /Count ${nd.kids.length}` : ''} ${o.named ? `/Dest (d${nd.n})` : `/Dest [${pageObj(nd.it.page)} 0 R /XYZ 0 792 0]`} >>`);
    }
    catalog += ` /Outlines ${rest} 0 R`;
    if (o.named) catalog += ` /Dests << ${nodes.map((nd) => `/d${nd.n} [${pageObj(nd.it.page)} 0 R /XYZ 0 792 0]`).join(' ')} >>`;
  }
  if (o.tags?.length) {
    const at = objs.length + 1;
    objs.push(`<< /Type /StructTreeRoot /K [${o.tags.map((_, i) => `${at + 1 + i} 0 R`).join(' ')}] >>`);
    o.tags.forEach((t) => objs.push(`<< /Type /StructElem /S /${t.role} /P ${at} 0 R /Pg ${pageObj(t.page)} 0 R${t.title ? ` /T (${esc(t.title)})` : ''} >>`));
    catalog += ` /MarkInfo << /Marked true >> /StructTreeRoot ${at} 0 R`;
  }
  let infoRef = '';
  if (o.info) { objs.push(`<< ${Object.entries(o.info).map(([k, v]) => `/${k} (${esc(v)})`).join(' ')} >>`); infoRef = ` /Info ${objs.length} 0 R`; }
  if (o.lang) catalog += ` /Lang (${esc(o.lang)})`;
  objs[0] = `${catalog} >>`;
  const parts: Buffer[] = [Buffer.from('%PDF-1.7\n', 'latin1')];
  objs.forEach((d, i) => {
    const n = i + 1;
    const s = streams.get(n);
    parts.push(Buffer.from(`${n} 0 obj\n${d}\n`, 'latin1'));
    if (s) parts.push(Buffer.from('stream\n', 'latin1'), s, Buffer.from('\nendstream\n', 'latin1'));
    parts.push(Buffer.from('endobj\n', 'latin1'));
  });
  parts.push(Buffer.from(`trailer\n<< /Root 1 0 R${infoRef} /Size ${objs.length + 1}${o.encrypt ? ' /Encrypt 99 0 R' : ''} >>\n%%EOF\n`, 'latin1'));
  return Buffer.concat(parts);
}
