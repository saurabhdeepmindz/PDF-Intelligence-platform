/**
 * @file    extraction-correction-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the body of a correction of an extraction. In plain words: for a table the cells to change and the rows and columns to delete; for a form field or a pair the label and the value; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/extraction-correction-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36, AC-SEC-REV-02
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-02
 */



import type { Problem } from '../insights/type-definitions';

export interface CellEdit { row: number; column: number; text: string }
export interface Correction { baseRevision: number; cells?: CellEdit[]; deleteRows?: number[]; deleteColumns?: number[]; label?: string; value?: string | null }
export const MAX_CELL_EDITS = 500;
export const MAX_DELETES = 100;
export const MAX_VALUE = 10000;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const place = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 10000;
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max && !CONTROL.test(v);

/** The body of a correction. A table: base_revision and cells [{row, column, text}] (up to 500; rows and columns count from 1), delete_rows and delete_columns (up to 100 numbers each). A form field or a pair: base_revision and label (1 to 200 characters) and/or value (up to 10000 characters, null for none on a field). */
export function correctionRequest(input: unknown, kind: 'table' | 'field' | 'pair'): Correction | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with base_revision and the correction');
  const o = input as Record<string, unknown>;
  const allowed = kind === 'table' ? ['cells', 'delete_rows', 'delete_columns'] : ['label', 'value'];
  const extra = Object.keys(o).find((k) => k !== 'base_revision' && !allowed.includes(k));
  if (extra) return bad(extra, `this field is not part of a correction of a ${kind}`);
  const rev = o.base_revision;
  if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 1 || rev > 1000000) return bad('base_revision', 'give the revision of the review you read (a whole number from 1)');
  const out: Correction = { baseRevision: rev };
  if (o.cells !== undefined) {
    if (!Array.isArray(o.cells) || o.cells.length === 0 || o.cells.length > MAX_CELL_EDITS) return bad('cells', `give 1 to ${MAX_CELL_EDITS} cells`);
    const cells: CellEdit[] = [];
    for (const c of o.cells as unknown[]) {
      const x = c as Record<string, unknown>;
      if (typeof c !== 'object' || c === null || Array.isArray(c) || Object.keys(x).some((k) => !['row', 'column', 'text'].includes(k)) || !place(x.row) || !place(x.column) || !text(x.text, MAX_VALUE)) return bad('cells', 'each cell needs row and column (whole numbers from 1) and text (up to 10000 characters)');
      cells.push({ row: x.row, column: x.column, text: x.text });
    }
    out.cells = cells;
  }
  for (const [key, name] of [['delete_rows', 'deleteRows'], ['delete_columns', 'deleteColumns']] as const) {
    const v = o[key];
    if (v === undefined) continue;
    if (!Array.isArray(v) || v.length === 0 || v.length > MAX_DELETES || !v.every(place)) return bad(key, `give 1 to ${MAX_DELETES} whole numbers from 1`);
    out[name] = [...new Set(v as number[])].sort((a, b) => a - b);
  }
  if (o.label !== undefined) { if (typeof o.label !== 'string' || o.label.trim().length === 0 || o.label.length > 200 || CONTROL.test(o.label)) return bad('label', 'give a label of 1 to 200 characters'); out.label = o.label.trim(); }
  if (o.value !== undefined) { if (o.value !== null && !text(o.value, MAX_VALUE)) return bad('value', `give a value of up to ${MAX_VALUE} characters, or null`); if (o.value === null && kind === 'pair') return bad('value', 'a pair needs a value; use an empty text to clear it'); out.value = o.value as string | null; }
  if (out.cells === undefined && out.deleteRows === undefined && out.deleteColumns === undefined && out.label === undefined && out.value === undefined) return bad('body', 'send at least one correction');
  return out;
}
