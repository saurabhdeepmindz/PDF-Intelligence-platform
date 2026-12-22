/**
 * @file    table-extraction.service.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The tables of one document. In plain words: reads the layout of the caller's own document, finds its tables, and gives them as JSON, as CSV or as an Excel workbook, for all pages or some, one table or all, with the confidence below which a table is flagged for review.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/table-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { refusing } from './content-refusal';
import { parsePages } from '../structuring/regeneration';
import { DEFAULT_FLAG_BELOW, detectTables } from '../tables/table-detection';
import type { DetectedTable } from '../tables/table-detection';
import { EXPORT_FORMATS, XLSX_TYPE, toCsv, toXlsx } from '../tables/table-export';
import type { ExportFormat } from '../tables/table-export';
import type { LayoutAnalysisService } from './layout-analysis.service';

export const TABLE_QUERY: Readonly<Record<string, FieldRule>> = {
  format: { type: 'string', min: 1, max: 6, pattern: /^(json|csv|xlsx)$/, optional: true },
  table_id: { type: 'string', min: 2, max: 5, pattern: /^t[1-9]\d{0,3}$/, optional: true },
  pages: { type: 'string', min: 1, max: 12, optional: true },
  flag_below: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true },
};
/** One file of an export: a CSV text for each table, or one workbook (base64) for all of them. */
export interface TableFile { tableId: string | null; fileName: string; mediaType: string; encoding: 'utf-8' | 'base64'; content: string }
export interface TableAnswer { documentId: string; version: number; engine: string; format: ExportFormat; tables: DetectedTable[]; flagBelow: number; flagged: number; note: string | null; files: TableFile[] }

/**
 * TableExtractionService
 * Holds the business rules of the story.
 * In plain words: finds the tables of a document and exports them.
 *
 * @rtm      epic EPIC-RCH-01; stories US-RCH01-001; contracts API-CNT-03
 * @story    US-RCH01-001
 * @contract API-CNT-03
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 */
export class TableExtractionService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly audit?: Pick<AuditPort, 'write'>,
  ) {}

  /** @contract API-CNT-03 @ac AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05 */
  async getContentTables(caller: Caller, params: unknown, query: unknown): Promise<TableAnswer> {
    const q = (query ?? {}) as { format?: string; table_id?: string; pages?: string; flag_below?: string };
    const l = await this.layout.getContentLayout(caller, params, q, TABLE_QUERY);   // access, tenant, validation and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const format = (EXPORT_FORMATS as readonly string[]).includes(q.format ?? '') ? (q.format as ExportFormat) : 'json';
      const range = q.pages === undefined ? null : parsePages(q.pages, l.pageCount);
      if (typeof range === 'string') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'pages', problem: range }] });
      const flagBelow = q.flag_below === undefined ? DEFAULT_FLAG_BELOW : Number(q.flag_below) / 100;
      const all = detectTables(l.pages, flagBelow).tables;
      const inRange = range ? all.filter((t) => t.pages.some((p) => p >= range[0] && p <= range[1])) : all;
      const tables = q.table_id ? inRange.filter((t) => t.id === q.table_id) : inRange;
      if (q.table_id && tables.length === 0) throw new Error('NOT_FOUND');
      return { documentId: l.documentId, version: l.version, engine: l.engine, format, tables, flagBelow, flagged: tables.filter((t) => t.needsReview).length, note: all.length === 0 ? 'no table was found in the document' : tables.length === 0 ? 'no table was found on these pages' : null, files: filesOf(format, l.documentId, tables) };
    });
  }
}

function filesOf(format: ExportFormat, documentId: string, tables: readonly DetectedTable[]): TableFile[] {
  if (format === 'csv') return tables.map((t) => ({ tableId: t.id, fileName: `table-${t.id}.csv`, mediaType: 'text/csv', encoding: 'utf-8', content: toCsv(t) }));
  if (format === 'xlsx' && tables.length) return [{ tableId: null, fileName: `tables-${documentId}.xlsx`, mediaType: XLSX_TYPE, encoding: 'base64', content: toXlsx(tables).toString('base64') }];
  return [];
}
