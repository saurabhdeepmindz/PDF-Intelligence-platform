/**
 * @file    xlsx-writer.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The Excel file of the content. In plain words: one sheet Content with the sections (number, title, text, page) and one sheet for each table of the document, with the cells kept and the merged cells merged; built with the workbook writer of the tables.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/xlsx-writer.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-002
 * @ac       AC-GEN-06, AC-GEN-07, AC-GEN-08, AC-GEN-09, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-002-BE-02
 */


import type { DetectedTable } from '../tables/table-detection';
import { toXlsx } from '../tables/table-export';
import type { ExportContent } from './export-model';

const CELL = 32000;   // a cell of a workbook holds at most 32767 characters

/** The sections as a table of its own, so that the workbook writer of the tables can write it. */
function contentSheet(c: ExportContent): DetectedTable {
  const rows: string[][] = [['Number', 'Title', 'Text', 'Page'], ...c.nodes.map((n) => [n.number ?? '', n.title ?? '', n.text, n.page === null ? '' : String(n.page)])];
  const cells = rows.flatMap((r, i) => r.map((text, j) => ({ row: i + 1, column: j + 1, rowSpan: 1, columnSpan: 1, text: text.slice(0, CELL), header: i === 0, page: 1, bbox: null, blockIds: [], merged: false })));
  return { id: 'Content', page: 1, pages: [1], bbox: { x: 0, y: 0, width: 0, height: 0 }, parts: [], rowCount: rows.length, columnCount: 4, headerRows: 1, cells, caption: null, confidence: 1, needsReview: false, reason: null, continued: false, mergedCells: 0 } as unknown as DetectedTable;
}

export function xlsxOf(c: ExportContent): Buffer {
  return toXlsx([contentSheet(c), ...(c.tables ?? [])]);
}
