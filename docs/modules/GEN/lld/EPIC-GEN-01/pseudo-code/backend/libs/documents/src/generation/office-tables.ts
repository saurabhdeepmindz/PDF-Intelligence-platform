/**
 * @file    office-tables.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tables and unconverted parts for the Office files. In plain words: a table of the document becomes rows of text with its place, and the parts that cannot be written faithfully (pictures, charts, tables read with low confidence, merged cells) are listed by name and page so that the caller is told.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/office-tables.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-002
 * @ac       AC-GEN-06, AC-GEN-07, AC-GEN-08, AC-GEN-09, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26
 * @subtask  ST-GEN01-002-BE-02
 */


import type { DetectedTable } from '../tables/table-detection';
import type { ExportFormat } from './export-request';
import type { Unconverted } from './export-model';

export const OFFICE_FORMATS: readonly ExportFormat[] = ['docx', 'xlsx', 'pptx'];
const MAX_NOTES = 100;
export interface Picture { kind: 'picture' | 'chart'; page: number }

/** The parts of the document that the file cannot hold faithfully, each with its place and the reason. */
export function unconvertedOf(format: ExportFormat, tables: readonly DetectedTable[], pictures: readonly Picture[], tablesRead: boolean, picturesRead: boolean): Unconverted[] {
  const out: Unconverted[] = [];
  if (!tablesRead) out.push({ part: 'tables', id: null, page: null, reason: 'could not be read from the document, so no table is in the file' });
  if (!picturesRead) out.push({ part: 'pictures', id: null, page: null, reason: 'could not be looked for in the document' });
  for (const p of pictures) out.push({ part: p.kind, id: null, page: p.page, reason: 'is not placed in the file (the file holds text and tables only)' });
  for (const t of tables) {
    if (t.needsReview) out.push({ part: 'table', id: t.id, page: t.page, reason: `was read with low confidence${t.reason ? ` (${t.reason})` : ''}; check its cells` });
    if (t.mergedCells > 0 && format !== 'xlsx') out.push({ part: 'table', id: t.id, page: t.page, reason: `has ${t.mergedCells} merged cell${t.mergedCells === 1 ? '' : 's'}; they are written as single cells` });
  }
  return out.slice(0, MAX_NOTES);
}

/** Where each table goes among the sections: before the first section on a later page; the rest at the end. */
export function tablesBefore(tables: readonly DetectedTable[], page: number | null, placed: Set<string>): DetectedTable[] {
  if (page === null) return [];
  const due = tables.filter((t) => !placed.has(t.id) && t.page < page);
  for (const t of due) placed.add(t.id);
  return due;
}
