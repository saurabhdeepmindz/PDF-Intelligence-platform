/**
 * @file    pptx-writer.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The PowerPoint file of the content. In plain words: a title slide, then the sections as slides (long text goes on following slides) and each table on a slide of its own with its cells; written with the standard library only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/pptx-writer.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-002
 * @ac       AC-GEN-06, AC-GEN-07, AC-GEN-08, AC-GEN-09, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-002-BE-02
 */


import type { DetectedTable } from '../tables/table-detection';
import { matrixOf } from '../tables/table-export';
import type { ExportContent } from './export-model';
import { XML, x } from './docx-writer';
import { tablesBefore } from './office-tables';
import { zipStore } from './zip-store';

const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
const R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';
const CT = 'application/vnd.openxmlformats-officedocument.presentationml';
const LINES = 12;
const COLS = 90;
const ROWS = 10;
const MAX_SLIDES = 500;
const GROUP = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const FILL3 = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3);
const THEME = `${XML}<a:theme ${A} name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>${FILL3}</a:fillStyleLst><a:lnStyleLst>${'<a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>'.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${FILL3}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
const MASTER = `${XML}<p:sldMaster ${A} ${R} ${P}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>${GROUP}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`;
const LAYOUT = `${XML}<p:sldLayout ${A} ${R} ${P} type="blank"><p:cSld name="Blank"><p:spTree>${GROUP}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
const rels = (items: Array<[string, string, string]>): string => `${XML}<Relationships xmlns="${PKG}">${items.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

const run = (text: string, size: number, bold = false): string => `<a:r><a:rPr lang="en-US" sz="${size}"${bold ? ' b="1"' : ''}/><a:t>${x(text)}</a:t></a:r>`;
const box = (id: number, name: string, y: number, h: number, paragraphs: string[], size: number, bold = false): string =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="457200" y="${y}"/><a:ext cx="8229600" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${paragraphs.map((p) => `<a:p>${run(p, size, bold)}</a:p>`).join('') || '<a:p><a:endParaRPr lang="en-US"/></a:p>'}</p:txBody></p:sp>`;
const slide = (shapes: string): string => `${XML}<p:sld ${A} ${R} ${P}><p:cSld><p:spTree>${GROUP}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
const edge = (tag: string): string => `<a:${tag} w="6350"><a:solidFill><a:srgbClr val="808080"/></a:solidFill></a:${tag}>`;

function wrapped(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    let rest = line.trimEnd();
    while (rest.length > COLS) { const cut = rest.lastIndexOf(' ', COLS) > COLS / 3 ? rest.lastIndexOf(' ', COLS) : COLS; out.push(rest.slice(0, cut).trimEnd()); rest = rest.slice(cut).trimStart(); }
    out.push(rest);
  }
  return out.filter((l, i, all) => l.length > 0 || (i > 0 && all[i - 1].length > 0));
}

function tableSlide(title: string, rows: string[][], headerRows: number): string {
  const cols = Math.max(1, ...rows.map((r) => r.length));
  const w = Math.floor(8229600 / cols);
  const cell = (text: string, head: boolean): string => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p>${text ? run(text, 1200, head) : '<a:endParaRPr lang="en-US"/>'}</a:p></a:txBody><a:tcPr>${edge('lnL')}${edge('lnR')}${edge('lnT')}${edge('lnB')}</a:tcPr></a:tc>`;
  const trs = rows.map((r, i) => `<a:tr h="370840">${Array.from({ length: cols }, (_, j) => cell(r[j] ?? '', i < headerRows)).join('')}</a:tr>`).join('');
  const frame = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="3" name="Table"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="457200" y="1280160"/><a:ext cx="${w * cols}" cy="${370840 * rows.length}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${Array.from({ length: cols }, () => `<a:gridCol w="${w}"/>`).join('')}</a:tblGrid>${trs}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
  return slide(box(2, 'Title', 274320, 914400, [title], 2400, true) + frame);
}

function slides(c: ExportContent): string[] {
  const out: string[] = [slide(box(2, 'Title', 2286000, 1143000, [c.title.replace(/\r?\n/g, ' ')], 3600, true) + box(3, 'Version', 3429000, 685800, [`Document ${c.documentId}, version ${c.version}${c.revision !== null ? `, review revision ${c.revision}` : ''}`], 1600))];
  const placed = new Set<string>();
  for (const n of c.nodes) {
    for (const t of tablesBefore(c.tables ?? [], n.page, placed)) out.push(...tableSlides(t));
    const title = [n.number, n.title].filter((v) => v && v.length > 0).join(' ').replace(/\r?\n/g, ' ') || c.title.replace(/\r?\n/g, ' ');
    const lines = wrapped(n.text);
    for (let i = 0; i === 0 || i < lines.length; i += LINES) out.push(slide(box(2, 'Title', 274320, 914400, [i === 0 ? title : `${title} (continued)`], 2800, true) + box(3, 'Text', 1280160, 4800600, lines.slice(i, i + LINES), 1800)));
  }
  for (const t of (c.tables ?? []).filter((q) => !placed.has(q.id))) out.push(...tableSlides(t));
  return out.slice(0, MAX_SLIDES);
}

function tableSlides(t: DetectedTable): string[] {
  const rows = matrixOf(t);
  const head = rows.slice(0, t.headerRows);
  const body = rows.slice(t.headerRows);
  const title = `Table ${t.id}, page ${t.page}${t.caption ? `: ${t.caption}` : ''}`;
  const out: string[] = [];
  for (let i = 0; i === 0 || i < body.length; i += ROWS) out.push(tableSlide(i === 0 ? title : `${title} (continued)`, [...head, ...body.slice(i, i + ROWS)], head.length));
  return out;
}

/** The PowerPoint file of the content. */
export function pptxOf(c: ExportContent, at: Date): Buffer {
  const all = slides(c);
  const n = all.length;
  const ids = Array.from({ length: n }, (_, i) => i + 1);
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="${CT}.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${CT}.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${CT}.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${ids.map((i) => `<Override PartName="/ppt/slides/slide${i}.xml" ContentType="${CT}.slide+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml']])],
    ['ppt/presentation.xml', `${XML}<p:presentation ${A} ${R} ${P}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${ids.map((i) => `<p:sldId id="${255 + i}" r:id="rId${i + 1}"/>`).join('')}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`],
    ['ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ...ids.map((i): [string, string, string] => [`rId${i + 1}`, 'slide', `slides/slide${i}.xml`]), [`rId${n + 2}`, 'theme', 'theme/theme1.xml']])],
    ['ppt/slideMasters/slideMaster1.xml', MASTER],
    ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
    ['ppt/slideLayouts/slideLayout1.xml', LAYOUT],
    ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
    ['ppt/theme/theme1.xml', THEME],
    ...all.flatMap((s, i): Array<[string, string]> => [[`ppt/slides/slide${i + 1}.xml`, s], [`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']])]]),
  ];
  return zipStore(files.map(([name, data]) => ({ name, data: Buffer.from(data, 'utf8') })), at);
}
