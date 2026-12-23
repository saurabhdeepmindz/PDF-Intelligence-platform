/**
 * @file    extraction-correction.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Applies a correction to an extracted table, form field or pair. In plain words: changes the text of cells, deletes whole rows and columns (not through a merged cell), changes the label and value of a field; the extraction is given back as a new value and the old one is not touched.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/extraction-correction.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36, AC-SEC-REV-02
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-02
 */



import type { FormField } from '../forms/form-model';
import type { KeyValuePair } from '../pairs/key-value-pairs';
import type { DetectedTable } from '../tables/table-detection';
import type { Correction } from './extraction-correction-request';

export interface TableCellValue { row: number; column: number; rowSpan: number; columnSpan: number; text: string; header: boolean }
export interface TableValue { kind: 'table'; rowCount: number; columnCount: number; headerRows: number; caption: string | null; cells: TableCellValue[] }
export interface FieldValue { kind: 'field' | 'pair'; label: string; value: string | null; locked: boolean }
export type ExtractionValue = TableValue | FieldValue;
const refuse = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };

/** What the review keeps of a table the machine found: the grid and the text of its cells. */
export const tableValue = (t: DetectedTable): TableValue => ({ kind: 'table', rowCount: t.rowCount, columnCount: t.columnCount, headerRows: t.headerRows, caption: t.caption, cells: t.cells.map((c) => ({ row: c.row, column: c.column, rowSpan: c.rowSpan, columnSpan: c.columnSpan, text: c.text, header: c.header })) });
/** A form field: its name is the label; a protected (password) field and a signature are locked (their value is never given or changed). */
export const fieldValue = (f: FormField): FieldValue => ({ kind: 'field', label: f.name, value: f.value, locked: f.protectedValue || f.type === 'signature' });
export const pairValue = (p: KeyValuePair): FieldValue => ({ kind: 'pair', label: p.label, value: p.value, locked: false });

/** The table with the cells changed and the rows and columns deleted (cells are changed first, on the numbers the reviewer saw). A row or column that a merged cell runs through cannot be deleted. */
export function correctTable(cur: TableValue, c: Correction): TableValue {
  let cells = cur.cells.map((x) => ({ ...x }));
  for (const e of c.cells ?? []) {
    const hit = cells.find((x) => x.row === e.row && x.column === e.column);
    if (!hit) refuse('cells', `there is no cell at row ${e.row}, column ${e.column}`);
    else hit.text = e.text;
  }
  const cut = (axis: 'row' | 'column', list: number[] | undefined, count: number): number => {
    if (!list) return count;
    const span = axis === 'row' ? 'rowSpan' : 'columnSpan';
    for (const n of list) {
      if (n > count) refuse(axis === 'row' ? 'delete_rows' : 'delete_columns', `the table has ${count} ${axis}s`);
      if (cells.some((x) => x[axis] <= n && n < x[axis] + x[span] && x[span] > 1)) refuse(axis === 'row' ? 'delete_rows' : 'delete_columns', `${axis} ${n} is part of a merged cell`);
    }
    if (list.length >= count) refuse(axis === 'row' ? 'delete_rows' : 'delete_columns', `a table keeps at least one ${axis}`);
    cells = cells.filter((x) => !list.includes(x[axis])).map((x) => ({ ...x, [axis]: x[axis] - list.filter((n) => n < x[axis]).length }));
    return count - list.length;
  };
  const rowCount = cut('row', c.deleteRows, cur.rowCount);
  const columnCount = cut('column', c.deleteColumns, cur.columnCount);
  const headerRows = Math.max(0, cur.headerRows - (c.deleteRows ?? []).filter((n) => n <= cur.headerRows).length);
  return { ...cur, rowCount, columnCount, headerRows, cells };
}

/** The label and value of a field or pair, changed; a locked field keeps its value. */
export function correctValue(cur: FieldValue, c: Correction): FieldValue {
  if (c.value !== undefined && cur.locked) refuse('value', 'the value of a password field or a signature is not given and cannot be changed');
  return { ...cur, ...(c.label !== undefined ? { label: c.label } : {}), ...(c.value !== undefined ? { value: c.value } : {}) };
}
