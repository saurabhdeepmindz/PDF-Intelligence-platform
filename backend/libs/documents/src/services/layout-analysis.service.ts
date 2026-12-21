/**
 * @file    layout-analysis.service.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The business rules of the layout route. In plain words: a caller asks for the layout of one of its documents; the text is read or fetched as for the text route, then every block gets its type and confidence, the columns are put in reading order, and the looks used in the document are listed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/services/layout-analysis.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-02
 */


import type { FieldRule } from '@pdf/security';
import type { Caller } from '@pdf/tenancy';
import { POSITION_ORIGIN, POSITION_UNIT } from '../extraction/content-model';
import type { DocumentProperties, FormulaItem, LinkItem, OutlineInfo } from '../extraction/content-model';
import { layoutOf, stylesOf } from '../extraction/layout-analysis.policy';
import type { LaidPage, StyleUse } from '../extraction/layout-analysis.policy';
import { FontStyleSignalsRules } from './font-style-signals.rules';
import type { TextExtractionService } from './text-extraction.service';

const NO_OUTLINE: OutlineInfo = { source: 'none', items: [], tagged: false, tagHeadings: [] };
export interface LayoutView { documentId: string; version: number; engine: string; unit: string; origin: string; pageCount: number; extractedAt: Date; pages: LaidPage[]; styles: StyleUse[]; outline: OutlineInfo; links: LinkItem[]; properties: DocumentProperties | null; formulae: FormulaItem[] }

/**
 * LayoutAnalysisService
 * Holds the business rules of the story.
 * In plain words: the block types, the confidence of each type, the reading order of columns and the list of styles of a native PDF.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-002; contracts API-CNT-02
 * @story    US-EXT01-002
 * @contract API-CNT-02
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @owasp   A01 AC-SEC-EXT-01
 * @owasp   A03 AC-SEC-EXT-02
 * @owasp   A04 AC-SEC-EXT-03
 * @owasp   A09 AC-SEC-EXT-04
 */
export class LayoutAnalysisService {
  private readonly fonts = new FontStyleSignalsRules();

  constructor(private readonly text: Pick<TextExtractionService, 'read'>) {}

  /** @contract API-CNT-02 @ac AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09 */
  async getContentLayout(caller: Caller, params: unknown, query: unknown, extra: Readonly<Record<string, FieldRule>> = {}): Promise<LayoutView> {
    const r = await this.text.read(caller, params, query, extra);
    const cued = r.pages.map((p) => this.fonts.withCues(p));
    return { documentId: r.documentId, version: r.version, engine: r.engine, unit: POSITION_UNIT, origin: POSITION_ORIGIN, pageCount: r.pageCount, extractedAt: r.extractedAt, pages: layoutOf(cued), styles: stylesOf(cued), outline: r.extras.outline ?? NO_OUTLINE, links: r.extras.links ?? [], properties: r.extras.properties ?? null, formulae: r.extras.formulae ?? [] };
  }
}
