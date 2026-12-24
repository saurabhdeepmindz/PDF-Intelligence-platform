/**
 * @file    office-text.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Takes the text out of DOCX, XLSX and PPTX files. In plain words: paragraphs of a Word file, the rows of every sheet of a workbook (one section per sheet) and the text of every slide (one section per slide).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/office-text.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import { readParts } from './office-zip';
import { ConvertProblem, decodeEntities } from './text-model';
import type { Sections } from './text-model';

const MAX_ROWS = 50000;
const numeric = (a: string, b: string): number => (parseInt(a.replace(/\D+/g, ''), 10) || 0) - (parseInt(b.replace(/\D+/g, ''), 10) || 0);
const attr = (tag: string, name: string): string | undefined => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
const read = (zip: Buffer, want: (n: string) => boolean): Map<string, Buffer> => {
  try { return readParts(zip, want); } catch { throw new ConvertProblem('is damaged or too large to open'); }
};
/** The text of the runs `<tag ...>text</tag>` of a paragraph, joined. */
const runs = (xml: string, tag: string): string => Array.from(xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, 'g')), (m) => decodeEntities(m[1])).join('');

export function docxText(zip: Buffer): Sections {
  const xml = read(zip, (n) => n === 'word/document.xml').get('word/document.xml')?.toString('utf8');
  if (xml === undefined) throw new ConvertProblem('is not a Word document (word/document.xml is missing)');
  const lines = xml.split(/<\/w:p>/).slice(0, -1).map((p) => runs(p.replace(/<w:tab\s*\/>/g, '<w:t>\t</w:t>').replace(/<w:br\s*\/>/g, '<w:t> </w:t>'), 'w:t'));
  return [lines];
}

function sharedStrings(xml: string | undefined): string[] {
  if (!xml) return [];
  return xml.split(/<\/si>/).slice(0, -1).map((si) => runs(si, 't'));
}

const column = (ref: string): number => Array.from(/^[A-Z]+/.exec(ref)?.[0] ?? 'A').reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

export function xlsxText(zip: Buffer): Sections {
  const parts = read(zip, (n) => n === 'xl/workbook.xml' || n === 'xl/_rels/workbook.xml.rels' || n === 'xl/sharedStrings.xml' || /^xl\/worksheets\/[^/]+\.xml$/.test(n));
  const book = parts.get('xl/workbook.xml')?.toString('utf8');
  if (book === undefined) throw new ConvertProblem('is not a workbook (xl/workbook.xml is missing)');
  const strings = sharedStrings(parts.get('xl/sharedStrings.xml')?.toString('utf8'));
  const rels = new Map(Array.from((parts.get('xl/_rels/workbook.xml.rels')?.toString('utf8') ?? '').matchAll(/<Relationship\b[^>]*>/g), (m) => [attr(m[0], 'Id') ?? '', attr(m[0], 'Target') ?? ''] as const));
  const sheets = Array.from(book.matchAll(/<sheet\b[^>]*>/g), (m) => ({ name: decodeEntities(attr(m[0], 'name') ?? 'Sheet'), file: (rels.get(attr(m[0], 'r:id') ?? '') ?? '').replace(/^\/?(xl\/)?/, 'xl/') }));
  const out: Sections = [];
  let rows = 0;
  for (const s of sheets.length ? sheets : Array.from(parts.keys()).filter((k) => k.startsWith('xl/worksheets/')).sort(numeric).map((file, i) => ({ name: `Sheet${i + 1}`, file }))) {
    const xml = parts.get(s.file)?.toString('utf8');
    if (xml === undefined) continue;
    const lines = [s.name, ''];
    for (const row of xml.split(/<\/row>/).slice(0, -1)) {
      rows += 1;
      if (rows > MAX_ROWS) throw new ConvertProblem(`has more than ${MAX_ROWS} rows`);
      const cells: string[] = [];
      for (const c of row.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = attr(c[1], 'r') ?? '';
        const kind = attr(c[1], 't');
        const inner = c[2] ?? '';
        const v = /<v>([^<]*)<\/v>/.exec(inner)?.[1];
        const text = kind === 's' ? strings[Number(v)] ?? '' : kind === 'inlineStr' ? runs(inner, 't') : kind === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : decodeEntities(v ?? '');
        const at = ref ? column(ref) : cells.length;
        while (cells.length < at && cells.length < 16384) cells.push('');
        cells[at] = text;
      }
      lines.push(cells.join('\t').replace(/\t+$/, ''));
    }
    out.push(lines);
  }
  return out.length ? out : [['']];
}

export function pptxText(zip: Buffer): Sections {
  const parts = read(zip, (n) => /^ppt\/slides\/slide[0-9]+\.xml$/.test(n));
  const names = Array.from(parts.keys()).sort(numeric);
  if (!names.length) throw new ConvertProblem('is not a presentation (it has no slides)');
  return names.map((n, i) => [`Slide ${i + 1}`, '', ...(parts.get(n)?.toString('utf8') ?? '').split(/<\/a:p>/).slice(0, -1).map((p) => runs(p, 'a:t'))]);
}
