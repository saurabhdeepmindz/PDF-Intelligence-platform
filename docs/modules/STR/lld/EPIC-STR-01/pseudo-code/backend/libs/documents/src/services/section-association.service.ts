/**
 * @file    section-association.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The rule of content-to-section association for one document. In plain words: reads the layout of the caller's own document (same sign-in, tenant, right and readable-file checks as the layout route), finds the headings, and puts every piece of content in its section. It has no route of its own; the structured output route builds on it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/section-association.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-002
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 * @contract API-CNT-06
 * @subtask  ST-STR01-002-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { detectHeadings } from '../structuring/heading-hierarchy';
import type { DocumentTitle } from '../structuring/heading-hierarchy';
import { associate } from '../structuring/section-association';
import type { Association } from '../structuring/section-association';
import type { LayoutAnalysisService } from './layout-analysis.service';

export interface SectionView extends Association { documentId: string; version: number; title: DocumentTitle | null; note: string | null }

/**
 * SectionAssociationService
 * Holds the business rules of the story.
 * In plain words: puts the content of a document under the right headings.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-002; contracts API-CNT-06
 * @story    US-STR01-002
 * @contract API-CNT-06
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 */
export class SectionAssociationService {
  constructor(private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>) {}

  /** @ac AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08 */
  async associate(caller: Caller, params: unknown): Promise<SectionView> {
    const l = await this.layout.getContentLayout(caller, params, {});
    const found = detectHeadings(l.pages, l.outline);
    return { documentId: l.documentId, version: l.version, title: found.title, note: found.note, ...associate(l.pages, found) };
  }
}
