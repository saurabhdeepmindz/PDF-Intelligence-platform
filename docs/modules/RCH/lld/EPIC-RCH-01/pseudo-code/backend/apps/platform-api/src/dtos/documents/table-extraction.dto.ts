/**
 * @file    table-extraction.dto.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The shape of the tables answer. In plain words: every table with its page, place, cells, merged cells, header rows, confidence and review flag, and the exported files when CSV or Excel was asked for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/table-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-04
 */


import type { TableAnswer } from '@pdf/documents';

const point = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x, y: b.y, width: b.width, height: b.height });

export const TableExtractionDto = {
  toTables(a: TableAnswer): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, engine: a.engine, format: a.format, flag_below: a.flagBelow, table_count: a.tables.length, flagged: a.flagged, note: a.note,
      tables: a.tables.map((t) => ({
        table_id: t.id, page: t.page, pages: t.pages, bbox: point(t.bbox), parts: t.parts.map((p) => ({ page: p.page, bbox: point(p.bbox), first_row: p.firstRow, last_row: p.lastRow })),
        row_count: t.rowCount, column_count: t.columnCount, header_rows: t.headerRows, continued: t.continued, merged_cells: t.mergedCells, caption: t.caption,
        confidence: t.confidence, needs_review: t.needsReview, reason: t.reason,
        cells: t.cells.map((c) => ({ row: c.row, column: c.column, row_span: c.rowSpan, column_span: c.columnSpan, text: c.text, header: c.header, merged: c.merged, page: c.page, bbox: c.bbox ? point(c.bbox) : null, block_ids: c.blockIds })),
      })),
      files: a.files.map((f) => ({ table_id: f.tableId, file_name: f.fileName, media_type: f.mediaType, encoding: f.encoding, content: f.content })),
    };
  },
};
