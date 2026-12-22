/**
 * @file    table-grid.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Rows, columns and cells of a table. In plain words: the text blocks of a page are put into rows by their height; the gaps that stay empty down a run of rows are the gutters between columns; a block that crosses a gutter is a cell that spans columns, and a first-column cell with empty cells under it spans rows.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/tables/table-grid.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock } from '../extraction/layout-analysis.policy';

export interface Row { y: number; blocks: LaidBlock[] }
export interface Column { from: number; to: number }
export interface GridCell { row: number; column: number; rowSpan: number; columnSpan: number; text: string; blocks: LaidBlock[]; guessed: boolean }
export interface Grid { rowCount: number; columnCount: number; cells: GridCell[]; columns: Column[]; guessed: boolean }

const mid = (b: LaidBlock): number => b.bbox.y + b.bbox.height / 2;
const GUTTER = 3;           // narrowest gap between two columns, in points
const SPARSE = 0.15;        // a place crossed by this share of the rows or fewer is a gutter
const MAX_GAP = 3;          // rows further apart than this many line heights are not one table

/** The blocks of a page in rows from the top down, each row from left to right. */
export function rowsOf(blocks: readonly LaidBlock[]): Row[] {
  const rows: Row[] = [];
  for (const b of [...blocks].sort((p, q) => mid(p) - mid(q) || p.bbox.x - q.bbox.x)) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(mid(b) - last.y) <= Math.max(2, 0.5 * b.bbox.height)) { last.blocks.push(b); last.y = last.blocks.reduce((s, x) => s + mid(x), 0) / last.blocks.length; } else rows.push({ y: mid(b), blocks: [b] });
  }
  for (const r of rows) r.blocks.sort((p, q) => p.bbox.x - q.bbox.x);
  return rows;
}

const height = (r: Row): number => Math.max(...r.blocks.map((b) => b.bbox.height));
/** Runs of rows that can be one table: rows with two or more blocks, and single-block rows between them, no row far from the one before. */
export function runsOf(rows: readonly Row[]): Row[][] {
  const runs: Row[][] = [];
  let run: Row[] = [];
  const close = (): void => { while (run.length && run[run.length - 1].blocks.length < 2) run.pop(); if (run.length >= 2) runs.push(run); run = []; };
  rows.forEach((r, i) => {
    const prev = run[run.length - 1];
    if (prev && r.y - prev.y > MAX_GAP * height(prev)) close();
    const nextMultiple = (rows[i + 1]?.blocks.length ?? 0) >= 2;
    const banner = run.length === 0 && r.blocks.length === 1 && r.blocks[0].font.bold && nextMultiple;   // a bold line right over a table spans its columns
    if (r.blocks.length >= 2 || banner || (run.length > 0 && nextMultiple)) run.push(r); else close();
  });
  close();
  return runs;
}

/** The columns of a run: the stretches of the page width that the rows fill, apart from the gutters that stay (almost) empty. */
export function columnsOf(run: readonly Row[]): Column[] {
  const rows = run.filter((r) => r.blocks.length >= 2);
  const limit = Math.floor(SPARSE * rows.length);
  const edges = [...new Set(rows.flatMap((r) => r.blocks.flatMap((b) => [b.bbox.x, b.bbox.x + b.bbox.width])))].sort((a, b) => a - b);
  const columns: Column[] = [];
  let open: Column | null = null;
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, z] = [edges[i], edges[i + 1]], m = (a + z) / 2;
    const used = rows.filter((r) => r.blocks.some((b) => b.bbox.x <= m && m <= b.bbox.x + b.bbox.width)).length;
    if (used > limit) { if (open) open.to = z; else { open = { from: a, to: z }; columns.push(open); } } else if (open && z - a >= GUTTER) open = null;
    else if (open && used > 0) open.to = z;
  }
  return columns;
}

const overlap = (b: LaidBlock, c: Column): number => Math.min(c.to, b.bbox.x + b.bbox.width) - Math.max(c.from, b.bbox.x);
function span(b: LaidBlock, cols: readonly Column[]): [number, number] {
  const hit = cols.map((c, i) => [i, overlap(b, c)] as const).filter(([, o]) => o >= Math.min(3, 0.3 * b.bbox.width));
  if (hit.length) return [hit[0][0], hit[hit.length - 1][0]];
  const centre = b.bbox.x + b.bbox.width / 2, near = cols.reduce((best, c, i) => (Math.abs((c.from + c.to) / 2 - centre) < Math.abs((cols[best].from + cols[best].to) / 2 - centre) ? i : best), 0);
  return [near, near];
}

/** The cells of a run of rows. A first-column cell with empty first-column cells under it (and text beside them) is taken to span those rows, and that guess is marked. */
export function gridOf(run: readonly Row[], columns: readonly Column[]): Grid {
  const cells: GridCell[] = [];
  run.forEach((r, ri) => {
    for (const b of r.blocks) {
      const [c0, c1] = span(b, columns);
      const same = cells.find((x) => x.row === ri + 1 && x.column === c0 + 1);
      if (same) { same.text = `${same.text} ${b.text}`.trim(); same.blocks.push(b); continue; }
      cells.push({ row: ri + 1, column: c0 + 1, rowSpan: 1, columnSpan: c1 - c0 + 1, text: b.text.replace(/\s+/g, ' ').trim(), blocks: [b], guessed: false });
    }
  });
  const at = (row: number, column: number): GridCell | undefined => cells.find((x) => x.row === row && x.column === column);
  const filled = (row: number): boolean => cells.some((x) => x.row === row && x.column > 1);
  let guessed = false;
  for (const top of cells.filter((x) => x.column === 1)) {
    let k = 0;
    while (top.row + k + 1 <= run.length && !at(top.row + k + 1, 1) && filled(top.row + k + 1)) k += 1;
    if (k > 0 && top.row > 1) { top.rowSpan += k; top.guessed = true; guessed = true; }
  }
  const covered = (row: number, column: number): boolean => cells.some((x) => x.row < row && x.row + x.rowSpan > row && x.column === column);
  for (let r = 1; r <= run.length; r++) for (let c = 1; c <= columns.length; c++) {
    if (at(r, c) || covered(r, c) || cells.some((x) => x.row === r && x.column < c && x.column + x.columnSpan > c)) continue;
    cells.push({ row: r, column: c, rowSpan: 1, columnSpan: 1, text: '', blocks: [], guessed: false });
  }
  return { rowCount: run.length, columnCount: columns.length, cells: cells.sort((p, q) => p.row - q.row || p.column - q.column), columns: [...columns], guessed };
}

export const unionOf = (boxes: readonly BoundingBox[]): BoundingBox => {
  const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
  return { x, y, width: Math.max(...boxes.map((b) => b.x + b.width)) - x, height: Math.max(...boxes.map((b) => b.y + b.height)) - y };
};
