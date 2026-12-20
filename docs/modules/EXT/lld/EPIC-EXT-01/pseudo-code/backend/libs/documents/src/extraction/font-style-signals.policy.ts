/**
 * @file    font-style-signals.policy.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The decisions about font signals. In plain words: finds the body size of a page (the size most characters have) and, for each block, how much larger than the body it is and whether it is bold or italic, so that later steps can tell a heading from a paragraph; no file or database is touched.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/font-style-signals.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-003
 * @ac       AC-EXT-10, AC-EXT-11, AC-EXT-12, AC-EXT-13
 * @contract API-CNT-01
 * @subtask  ST-EXT01-003-BE-02
 */


import type { PageContent, TextBlock } from './content-model';

export interface FontCue { relativeSize: number; larger: boolean; emphasised: boolean }
export interface CuedBlock extends TextBlock { cues: FontCue }
export interface CuedPage extends Omit<PageContent, 'blocks'> { bodySize: number; blocks: CuedBlock[] }
/** A block at least this many times the body size counts as larger. */
export const LARGER_FROM = 1.15;

/** The size that most characters of the blocks have, in points; 0 when there is no text. */
export function bodySize(blocks: TextBlock[]): number {
  const by = new Map<number, number>();
  for (const b of blocks) by.set(b.size, (by.get(b.size) ?? 0) + b.text.length);
  return [...by.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 0;
}

/** The cues of one block against the body size: its relative size, whether it is larger than the body, and whether it is bold or italic. */
export function cueOf(b: TextBlock, body: number): FontCue {
  const relativeSize = body > 0 ? Math.round((b.size / body) * 100) / 100 : 1;
  return { relativeSize, larger: relativeSize >= LARGER_FROM, emphasised: b.font.bold || b.font.italic };
}
