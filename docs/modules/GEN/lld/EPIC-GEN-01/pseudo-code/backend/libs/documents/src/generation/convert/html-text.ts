/**
 * @file    html-text.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Takes the readable text out of an HTML page. In plain words: scripts, styles and tags are dropped, block elements become lines, list items get a dash, and entities are decoded last so that escaped tags stay as text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/html-text.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import { decodeEntities } from './text-model';
import type { Sections } from './text-model';

const BLOCK = /<\/?(?:p|div|h[1-6]|li|tr|table|ul|ol|section|article|header|footer|pre|blockquote|form|br|hr)\b[^>]*>/gi;

export function htmlText(html: string): Sections {
  const body = html.replace(/^\uFEFF/, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|head)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/t[dh]\s*>/gi, '\t')
    .replace(BLOCK, '\n')
    .replace(/<[^>]*>/g, '');
  const lines = decodeEntities(body).split(/\r?\n/).map((l) => l.replace(/ +/g, ' ').replace(/^ +| +$|\t+$/g, '')).filter((l, i, all) => l !== '' || (i > 0 && all[i - 1] !== ''));
  return [lines];
}
