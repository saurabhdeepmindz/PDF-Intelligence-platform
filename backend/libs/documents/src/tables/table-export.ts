/**
 * @file    table-export.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Table export. In plain words: a table is written as CSV (a file of text) or as an Excel workbook, one sheet per table with merged cells kept. A cell that starts like a formula is made safe, so that opening the file never runs anything.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/tables/table-export.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-02
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-03
 */


import { zipOf } from './zip-store';
import type { DetectedTable } from './table-detection';

export const EXPORT_FORMATS = ['json', 'csv', 'xlsx'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];
export const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const PLAIN_NUMBER = /^[+-]?\d+(\.\d+)?$/;
/** The rows of a table as plain text; a position covered by a merged cell is empty. */
export function matrixOf(t: DetectedTable): string[][] {
  const m = Array.from({ length: t.rowCount }, () => Array.from({ length: t.columnCount }, () => ''));
  for (const c of t.cells) if (c.row >= 1 && c.row <= t.rowCount && c.column <= t.columnCount) m[c.row - 1][c.column - 1] = c.text;
  return m;
}

/** A cell that a spreadsheet could read as a formula (it starts with = + - @ or a tab or return) gets a leading quote, unless it is only a number. */
export const safe = (text: string): string => (/^[=+\-@\t\r]/.test(text) && !PLAIN_NUMBER.test(text) ? `'${text}` : text);

const field = (s: string): string => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
/** The table as CSV (comma separated, lines end with CR LF, text in quotes where needed). */
export function toCsv(t: DetectedTable): string {
  return matrixOf(t).map((r) => r.map((c) => field(safe(c))).join(',')).join('\r\n') + '\r\n';
}

const xml = (s: string): string => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const letters = (n: number): string => { let s = ''; for (let i = n; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };

function sheetOf(t: DetectedTable): string {
  const m = matrixOf(t);
  const rows = m.map((r, i) => `<row r="${i + 1}">${r.map((text, j) => {
    const ref = `${letters(j + 1)}${i + 1}`, head = i < t.headerRows ? ' s="1"' : '';
    if (text === '') return '';
    return PLAIN_NUMBER.test(text) ? `<c r="${ref}"${head}><v>${text}</v></c>` : `<c r="${ref}"${head} t="inlineStr"><is><t xml:space="preserve">${xml(text)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const merged = t.cells.filter((c) => c.rowSpan > 1 || c.columnSpan > 1).map((c) => `<mergeCell ref="${letters(c.column)}${c.row}:${letters(c.column + c.columnSpan - 1)}${c.row + c.rowSpan - 1}"/>`);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData>${merged.length ? `<mergeCells count="${merged.length}">${merged.join('')}</mergeCells>` : ''}</worksheet>`;
}

const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>';
const NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const RT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

/** An Excel workbook with one sheet per table (named by the table id); header rows are bold and merged cells stay merged. */
export function toXlsx(tables: readonly DetectedTable[]): Buffer {
  const n = tables.length;
  const sheets = tables.map((_, i) => i + 1);
  return zipOf([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}"><Relationship Id="rId1" Type="${RT}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${RT}"><sheets>${tables.map((t, i) => `<sheet name="${xml(t.id)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}">${sheets.map((i) => `<Relationship Id="rId${i}" Type="${RT}/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')}<Relationship Id="rId${n + 1}" Type="${RT}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', STYLES],
    ...tables.map((t, i): [string, string] => [`xl/worksheets/sheet${i + 1}.xml`, sheetOf(t)]),
  ]);
}
