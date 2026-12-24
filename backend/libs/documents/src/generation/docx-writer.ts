/**
 * @file    docx-writer.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Writes the DOCX format of an export. In plain words: builds a Word document (title, document number and version, one heading and its paragraphs for each section, the page it comes from) with only the standard library; all text is escaped for XML.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/docx-writer.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


import { matrixOf } from '../tables/table-export';
import type { DetectedTable } from '../tables/table-detection';
import type { ExportContent } from './export-model';
import { tablesBefore } from './office-tables';
import { zipStore } from './zip-store';

const BAD = /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu;
export const x = (s: string): string => s.replace(BAD, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
export const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

const para = (text: string, style?: string, italic = false): string =>
  `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r>${italic ? '<w:rPr><w:i/></w:rPr>' : ''}<w:t xml:space="preserve">${x(text)}</w:t></w:r></w:p>`;

const styles = (): string => {
  const heading = [1, 2, 3, 4, 5, 6].map((n) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${Math.max(24, 36 - n * 3)}"/></w:rPr></w:style>`).join('');
  return `${XML}<w:styles ${W}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:b/><w:sz w:val="44"/></w:rPr></w:style>${heading}</w:styles>`;
};

const LINE = '<w:top w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:left w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:right w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="808080"/>';

/** A table of the document as a Word table: the cells in their rows, the header rows in bold. */
function table(t: DetectedTable): string {
  const rows = matrixOf(t);
  const cols = Math.max(1, t.columnCount);
  const cell = (text: string, head: boolean): string => `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr><w:p><w:r>${head ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${x(text)}</w:t></w:r></w:p></w:tc>`;
  const caption = para(`Table ${t.id}, page ${t.page}${t.caption ? `: ${t.caption}` : ''}`, undefined, true);
  return `${caption}<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${LINE}</w:tblBorders></w:tblPr><w:tblGrid>${Array.from({ length: cols }, () => '<w:gridCol/>').join('')}</w:tblGrid>${rows.map((r, i) => `<w:tr>${Array.from({ length: cols }, (_, j) => cell(r[j] ?? '', i < t.headerRows)).join('')}</w:tr>`).join('')}</w:tbl>${para('')}`;
}

/** The DOCX file of the content. */
export function docxOf(c: ExportContent, at: Date): Buffer {
  const body: string[] = [para(c.title, 'Title'), para(`Document ${c.documentId}, version ${c.version}${c.revision !== null ? `, review revision ${c.revision}` : ''}`, undefined, true)];
  const placed = new Set<string>();
  for (const n of c.nodes) {
    for (const t of tablesBefore(c.tables ?? [], n.page, placed)) body.push(table(t));
    const label = [n.number, n.title].filter((v) => v && v.length > 0).join(' ');
    if (label) body.push(para(label.replace(/\r?\n/g, ' '), `Heading${Math.min(6, Math.max(1, n.level))}`));
    for (const p of n.text.split(/\r?\n/).filter((v) => v.length > 0)) body.push(para(p));
    if (n.page !== null) body.push(para(`Page ${n.page}`, undefined, true));
  }
  for (const t of (c.tables ?? []).filter((q) => !placed.has(q.id))) body.push(table(t));
  const files = [
    { name: '[Content_Types].xml', data: `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>` },
    { name: '_rels/.rels', data: `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>` },
    { name: 'word/_rels/document.xml.rels', data: `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: 'word/styles.xml', data: styles() },
    { name: 'word/document.xml', data: `${XML}<w:document ${W}><w:body>${body.join('')}</w:body></w:document>` },
  ].map((f) => ({ name: f.name, data: Buffer.from(f.data, 'utf8') }));
  return zipStore(files, at);
}
