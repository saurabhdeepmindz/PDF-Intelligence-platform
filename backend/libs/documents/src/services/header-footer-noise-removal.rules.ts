/**
 * @file    header-footer-noise-removal.rules.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The removal of noise from the body. In plain words: takes the running headers, footers, page numbers and watermarks out of the body of every page and keeps them in a separate list with their page and place; the caller can switch the removal off.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/services/header-footer-noise-removal.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-004
 * @ac       AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17
 * @contract API-CNT-01
 * @subtask  ST-EXT01-004-BE-01
 */


import type { CuedPage } from '../extraction/font-style-signals.policy';
import { noiseOf } from '../extraction/header-footer-noise-removal.policy';
import type { RemovedItem } from '../extraction/header-footer-noise-removal.policy';

export type { RemovedItem };

/**
 * HeaderFooterNoiseRemovalRules
 * In plain words: running headers and footers, page numbers and watermarks are found, taken out of the body and listed apart; when removal is off, the body keeps everything and the list is empty.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-004
 * @story    US-EXT01-004
 * @ac       AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17
 */
export class HeaderFooterNoiseRemovalRules {
  /** @ac AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17 */
  apply(pages: CuedPage[], remove: boolean): { pages: CuedPage[]; removed: RemovedItem[] } {
    if (!remove) return { pages, removed: [] };
    const noise = noiseOf(pages);
    const removed: RemovedItem[] = [];
    const kept = pages.map((p) => {
      for (const b of p.blocks) { const kind = noise.get(b); if (kind) removed.push({ page: p.page, kind, text: b.text, bbox: b.bbox }); }
      return { ...p, blocks: p.blocks.filter((b) => !noise.has(b)) };
    });
    return { pages: kept, removed };
  }
}
