/**
 * @file    laid-at.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Laid pages with blocks at given places, for tests of tables and other layout rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';

/** [text, x, y, width, bold, type]: a block at a place (points, from the top left). Width defaults to about 5.5 points a character. */
export type At = [text: string, x: number, y: number, width?: number, bold?: boolean, type?: string];

export const laidAt = (no: number, items: At[]): LaidPage => ({
  page: no, width: 612, height: 792, bodySize: 11, columns: 1,
  blocks: items.map(([text, x, y, width, bold, type], i) => ({ id: `p${no}-b${i + 1}`, type: type ?? 'paragraph', confidence: 0.9, column: 1, review: false, text, size: 11, bbox: { x, y, width: width ?? Math.max(10, text.length * 5.5), height: 12 }, font: { typeface: 'F', bold: bold ?? false, italic: false, color: '#000000' }, cues: {} })),
} as unknown as LaidPage);

/** A table as rows of cells: column x places, the first row at y, and a row pitch. */
export function tableItems(rows: string[][], xs: number[], y = 200, pitch = 18, boldFirst = false): At[] {
  return rows.flatMap((r, i) => r.map((t, j): At | null => (t === '' ? null : [t, xs[j], y + i * pitch, undefined, boldFirst && i === 0])).filter((x): x is At => x !== null));
}
