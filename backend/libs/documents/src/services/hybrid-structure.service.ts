/**
 * @file    hybrid-structure.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The hybrid rule and AI rule for one document. In plain words: reads the layout of the caller's own document, finds the headings by rules, then lets the model settle only the doubtful ones within the limit the tenant has set for AI use per document. It has no route of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/hybrid-structure.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-004
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 * @contract API-CNT-06
 * @subtask  ST-STR01-004-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { detectHeadings } from '../structuring/heading-hierarchy';
import type { HeadingResult } from '../structuring/heading-hierarchy';
import { refine } from '../structuring/hybrid-structure';
import type { AiUse, StructureModelPort } from '../structuring/hybrid-structure';
import type { LayoutAnalysisService } from './layout-analysis.service';

export interface StructureAiSettings { /** How many doubtful blocks may be put to the model for one document; 0 turns AI off. */ aiLimit(tenantId: string): Promise<number> }
export const DEFAULT_AI_LIMIT = 20;
export interface HybridView { documentId: string; version: number; found: HeadingResult; ai: AiUse }

/**
 * HybridStructureService
 * Holds the business rules of the story.
 * In plain words: rules first, the model only for what the rules cannot settle.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-004; contracts API-CNT-06
 * @story    US-STR01-004
 * @contract API-CNT-06
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 */
export class HybridStructureService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly model: StructureModelPort | null,
    private readonly settings: StructureAiSettings = { aiLimit: async () => DEFAULT_AI_LIMIT },
  ) {}

  /** @ac AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16 */
  async headings(caller: Caller, params: unknown): Promise<HybridView> {
    const l = await this.layout.getContentLayout(caller, params, {});
    const limit = await this.settings.aiLimit(caller.tenantId);
    const r = await refine(l.pages, detectHeadings(l.pages, l.outline), this.model, limit);
    return { documentId: l.documentId, version: l.version, ...r };
  }
}
