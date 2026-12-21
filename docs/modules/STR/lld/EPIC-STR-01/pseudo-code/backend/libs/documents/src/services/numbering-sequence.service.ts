/**
 * @file    numbering-sequence.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The rule of numbering and sequence preservation for one document. In plain words: reads the layout of the caller's own document, finds the headings and gives each its printed number as written, its internal section id and its place in the original order, with the gaps and repeats found. It has no route of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/numbering-sequence.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-003
 * @ac       AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12
 * @contract API-CNT-06
 * @subtask  ST-STR01-003-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { detectHeadings } from '../structuring/heading-hierarchy';
import { numberingOf } from '../structuring/numbering';
import type { Numbered, Observation } from '../structuring/numbering';
import { associate } from '../structuring/section-association';
import type { LayoutAnalysisService } from './layout-analysis.service';

export interface NumberedSection extends Numbered { sectionId: string | null; level: number; page: number }
export interface NumberingView { documentId: string; version: number; sections: NumberedSection[]; observations: Observation[] }

/**
 * NumberingSequenceService
 * Holds the business rules of the story.
 * In plain words: keeps the printed numbers of the headings and their order as found.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-003; contracts API-CNT-06
 * @story    US-STR01-003
 * @contract API-CNT-06
 * @ac       AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12
 */
export class NumberingSequenceService {
  constructor(private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>) {}

  /** @ac AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12 */
  async read(caller: Caller, params: unknown): Promise<NumberingView> {
    const l = await this.layout.getContentLayout(caller, params, {});
    const found = detectHeadings(l.pages, l.outline);
    const ids = new Map(associate(l.pages, found).sections.filter((s) => s.heading).map((s) => [s.heading!.id, s.id]));
    const n = numberingOf(found.headings);
    const sections = n.entries.map((e, i) => ({ ...e, sectionId: ids.get(e.headingId) ?? null, level: found.headings[i].level, page: found.headings[i].page }));
    return { documentId: l.documentId, version: l.version, sections, observations: n.observations };
  }
}
