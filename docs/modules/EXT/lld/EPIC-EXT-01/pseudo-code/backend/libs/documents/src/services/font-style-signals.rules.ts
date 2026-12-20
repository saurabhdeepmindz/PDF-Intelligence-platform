/**
 * @file    font-style-signals.rules.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The font signals of a page. In plain words: gives each block of a page its font signals and its cues (relative size, larger, emphasised) together with the body size of the page, so that no second reading of the file is needed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/services/font-style-signals.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-003
 * @ac       AC-EXT-10, AC-EXT-11, AC-EXT-12, AC-EXT-13
 * @contract API-CNT-01
 * @subtask  ST-EXT01-003-BE-01
 */


import type { PageContent, TextBlock } from '../extraction/content-model';
import { bodySize, cueOf } from '../extraction/font-style-signals.policy';
import type { FontCue } from '../extraction/font-style-signals.policy';

export interface CuedBlock extends TextBlock { cues: FontCue }
export interface CuedPage extends Omit<PageContent, 'blocks'> { bodySize: number; blocks: CuedBlock[] }

/**
 * FontStyleSignalsRules
 * In plain words: the size, weight, style, typeface and colour of each piece of text are captured when the file is read; this adds the cues that heading detection uses.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-003
 * @story    US-EXT01-003
 * @ac       AC-EXT-10, AC-EXT-11, AC-EXT-12, AC-EXT-13
 */
export class FontStyleSignalsRules {
  /** @ac AC-EXT-10, AC-EXT-11, AC-EXT-12, AC-EXT-13 */
  withCues(page: PageContent): CuedPage {
    const body = bodySize(page.blocks);
    return { ...page, bodySize: body, blocks: page.blocks.map((b) => ({ ...b, cues: cueOf(b, body) })) };
  }
}
