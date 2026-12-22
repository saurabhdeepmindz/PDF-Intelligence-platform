/**
 * @file    table-detection.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Table detection. In plain words: finds tables in the laid pages, with or without borders (only the alignment of the text is used), joins a table that goes on over the next page, says where each table and cell is, reports merged cells and header rows, and flags a table it is unsure about for review.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/tables/table-detection.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';
import { columnsOf, gridOf, rowsOf, runsOf, unionOf } from './table-grid';
import type { Column, Grid, GridCell } from './table-grid';

export interface TableCell { row: number; column: number; rowSpan: number; columnSpan: number; text: string; header: boolean; page: number; bbox: BoundingBox | null; blockIds: string[]; merged: boolean }
export interface TablePart { page: number; bbox: BoundingBox; firstRow: number; lastRow: number }
export interface DetectedTable {
  id: string; page: number; pages: number[]; bbox: BoundingBox; parts: TablePart[]; rowCount: number; columnCount: number; headerRows: number;
  cells: TableCell[]; caption: string | null; confidence: number; needsReview: boolean; reason: string | null; continued: boolean; mergedCells: number;
}
export interface TableResult { tables: DetectedTable[]; flagBelow: number; flagged: number; note: string | null }

export const DEFAULT_FLAG_BELOW = 0.7;
export const NO_TABLES_NOTE = 'no table was found in the document';
const SKIP = new Set(['header', 'footer', 'title', 'caption']);
const NUMBER = /^[\s$€£₹+\-(]*\d[\d,.\s]*[%)]?$/;
const round2 = (n: number): number => Math.round(n * 100) / 100;
const MAX_CELL_CHARS = 60;     // a cell with more words than this is prose (two columns of text), not a table cell

interface Found { page: LaidPage; grid: Grid; box: BoundingBox; caption: string | null; first: boolean; last: boolean }

function captionOf(page: LaidPage, box: BoundingBox): string | null {
  const c = page.blocks.find((b) => b.type === 'caption' && (Math.abs(b.bbox.y + b.bbox.height - box.y) <= 30 || Math.abs(b.bbox.y - (box.y + box.height)) <= 30));
  return c ? c.text : null;
}

function prose(grid: Grid): boolean {
  const lengths = grid.cells.filter((c) => c.text).map((c) => c.text.length).sort((a, b) => a - b);
  return lengths.length === 0 || lengths[Math.floor(lengths.length / 2)] > MAX_CELL_CHARS;
}

function onPage(page: LaidPage): Found[] {
  const body = page.blocks.filter((b) => !SKIP.has(b.type));
  const out: Found[] = [];
  for (const run of runsOf(rowsOf(body))) {
    const cols = columnsOf(run);
    if (cols.length < 2) continue;
    const grid = gridOf(run, cols);
    if (prose(grid)) continue;
    const blocks = grid.cells.flatMap((c) => c.blocks);
    const box = unionOf(blocks.map((b) => b.bbox));
    out.push({ page, grid, box, caption: captionOf(page, box), first: !body.some((b) => b.bbox.y + b.bbox.height <= box.y && !blocks.includes(b)), last: !body.some((b) => b.bbox.y >= box.y + box.height && !blocks.includes(b)) });
  }
  return out;
}

const sameColumns = (a: readonly Column[], b: readonly Column[]): boolean => a.length === b.length && a.every((c, i) => Math.abs(c.from - b[i].from) <= 10 && Math.abs(c.to - b[i].to) <= 10);
const texts = (g: Grid, row: number): string => g.cells.filter((c) => c.row === row).map((c) => c.text).join('|');
const isNumber = (c: GridCell): boolean => NUMBER.test(c.text);

/** How many rows at the top are headings of the columns: bold text over plain rows, or text over columns of numbers; two when the first row has cells that span columns. */
export function headerRowsOf(g: Grid): number {
  const first = g.cells.filter((c) => c.row === 1 && c.text), rest = g.cells.filter((c) => c.row > 1 && c.text);
  if (!first.length || !rest.length) return 0;
  const bold = first.every((c) => c.blocks.every((b) => b.font.bold)) && !rest.every((c) => c.blocks.every((b) => b.font.bold));
  const words = first.every((c) => !isNumber(c)) && rest.some((c) => isNumber(c) && g.cells.some((f) => f.row === 1 && f.column === c.column && f.text && !isNumber(f)));
  if (!bold && !words) return 0;
  const second = g.cells.filter((c) => c.row === 2 && c.text);
  return first.some((c) => c.columnSpan > 1) && second.length > 0 && second.every((c) => !isNumber(c)) && g.rowCount > 2 ? 2 : 1;
}

function confidenceOf(g: Grid, headerRows: number): [number, string | null] {
  const slots = g.cells.filter((c) => c.rowSpan === 1 && c.columnSpan === 1).length + g.cells.filter((c) => c.columnSpan > 1 || c.rowSpan > 1).length;
  const fill = g.cells.filter((c) => c.text).length / Math.max(1, slots);
  let c = 0.45 + 0.35 * fill + (g.rowCount >= 3 ? 0.1 : 0) + (g.columnCount >= 3 ? 0.05 : 0) + (headerRows > 0 ? 0.05 : 0);
  const why: string[] = [];
  if (fill < 0.7) why.push('many cells are empty');
  if (g.guessed) { c -= 0.4; why.push('a merged cell was guessed from the layout'); }
  if (g.rowCount < 3) why.push('only two rows');
  return [round2(Math.min(0.95, Math.max(0.1, c))), why.length ? why.join('; ') : null];
}

function cellsOf(g: Grid, page: number, offset: number, headerRows: number): TableCell[] {
  return g.cells.map((c) => ({
    row: c.row + offset, column: c.column, rowSpan: c.rowSpan, columnSpan: c.columnSpan, text: c.text, header: c.row <= headerRows && offset === 0, page,
    bbox: c.blocks.length ? unionOf(c.blocks.map((b: LaidBlock) => b.bbox)) : null, blockIds: c.blocks.map((b) => b.id), merged: c.rowSpan > 1 || c.columnSpan > 1,
  }));
}

/** Finds the tables of a document. A table that reaches the foot of a page and goes on at the head of the next page, with the same columns, is one table (a repeated header row is not kept twice). */
export function detectTables(pages: readonly LaidPage[], flagBelow: number = DEFAULT_FLAG_BELOW): TableResult {
  const found = pages.flatMap(onPage);
  const groups: Found[][] = [];
  for (const f of found) {
    const prev = groups[groups.length - 1]?.[groups[groups.length - 1].length - 1];
    if (prev && prev.last && f.first && f.page.page === prev.page.page + 1 && sameColumns(prev.grid.columns, f.grid.columns)) groups[groups.length - 1].push(f); else groups.push([f]);
  }
  const tables = groups.map((g, i): DetectedTable => {
    const head = g[0], headerRows = headerRowsOf(head.grid);
    let offset = 0;
    const cells: TableCell[] = [], parts: TablePart[] = [];
    g.forEach((f, k) => {
      const repeated = k > 0 && headerRows > 0 && texts(f.grid, 1) === texts(head.grid, 1);
      const dropped = repeated ? f.grid.cells.filter((c) => c.row > headerRows) : f.grid.cells;
      const first = repeated ? headerRows : 0;
      const grid: Grid = { ...f.grid, cells: dropped.map((c) => ({ ...c, row: c.row - first })), rowCount: f.grid.rowCount - first };
      cells.push(...cellsOf(grid, f.page.page, offset, k === 0 ? headerRows : 0));
      parts.push({ page: f.page.page, bbox: f.box, firstRow: offset + 1, lastRow: offset + grid.rowCount });
      offset += grid.rowCount;
    });
    const [confidence, why] = confidenceOf(head.grid, headerRows);
    return { id: `t${i + 1}`, page: head.page.page, pages: g.map((f) => f.page.page), bbox: head.box, parts, rowCount: offset, columnCount: head.grid.columnCount, headerRows, cells, caption: head.caption, confidence, needsReview: confidence < flagBelow, reason: confidence < flagBelow ? why ?? 'the layout is not clear' : null, continued: g.length > 1, mergedCells: cells.filter((c) => c.merged).length };
  });
  return { tables, flagBelow, flagged: tables.filter((t) => t.needsReview).length, note: tables.length ? null : NO_TABLES_NOTE };
}
