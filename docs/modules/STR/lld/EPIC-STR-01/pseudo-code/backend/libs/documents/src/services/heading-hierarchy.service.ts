/**
 * @file    heading-hierarchy.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The rule of heading and hierarchy detection for one document. In plain words: reads the layout of the caller's own document (so the sign-in, tenant, right and readable-file checks are those of the layout route) and gives the title and the headings with level, page and place. It has no route of its own; the structured output route builds on it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/heading-hierarchy.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-001
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { detectHeadings } from '../structuring/heading-hierarchy';
import type { HeadingResult } from '../structuring/heading-hierarchy';
import type { LayoutAnalysisService } from './layout-analysis.service';

export interface HeadingView extends HeadingResult { documentId: string; version: number }

/**
 * HeadingHierarchyService
 * Holds the business rules of the story.
 * In plain words: finds the headings of a document and their levels.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-001; contracts API-CNT-06
 * @story    US-STR01-001
 * @contract API-CNT-06
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 */
export class HeadingHierarchyService {
  constructor(private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>) {}

  /** @ac AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04 */
  async detect(caller: Caller, params: unknown): Promise<HeadingView> {
    const l = await this.layout.getContentLayout(caller, params, {});
    return { documentId: l.documentId, version: l.version, ...detectHeadings(l.pages, l.outline) };
  }
}
