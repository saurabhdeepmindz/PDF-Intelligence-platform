/**
 * @file    laid-pages.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Shared setup of the structuring tests that do not need a PDF file. In plain words: builds laid pages from short descriptions of blocks.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-004
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 * @contract API-CNT-06
 * @subtask  ST-STR01-004-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';

export type Spec = [text: string, type: string, confidence?: number, size?: number, bold?: boolean];
/** A laid page whose blocks have the ids p<page>-b<n>. */
export const laid = (no: number, blocks: Spec[]): LaidPage => ({ page: no, width: 612, height: 792, bodySize: 11, columns: 1, blocks: blocks.map(([text, type, confidence, size, bold], i) => ({ id: `p${no}-b${i + 1}`, type, confidence: confidence ?? 0.9, column: 1, review: false, text, size: size ?? (type === 'heading' ? 16 : 11), bbox: { x: 72, y: 100 + 30 * i, width: 200, height: 12 }, font: { typeface: 'F', bold: bold ?? type === 'heading', italic: false, color: '#000000' }, cues: {} })) } as unknown as LaidPage);
