/**
 * @file    text-units.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The block of text that is compared. In plain words: a block with its page, its place and its section, and the way blocks are made alike (spaces and letter case) before they are compared.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/text-units.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';

export interface Unit { ref: string; page: number; index: number; text: string; bbox: BoundingBox; section: string | null }
export interface CompareOptions { ignoreWhitespace: boolean; ignoreCase: boolean }

/** The text of a block as it is compared: spaces collapsed, and the case folded when the caller asked to ignore it. */
export function keyOf(text: string, o: CompareOptions): string {
  const t = o.ignoreWhitespace ? text.replace(/\s+/g, ' ').trim() : text.trim();
  return o.ignoreCase ? t.toLowerCase() : t;
}
