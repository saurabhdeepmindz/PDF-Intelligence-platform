/**
 * @file    large-document.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The large document rule for one document. In plain words: reads the layout of the caller's own document, finds the headings by rules, then works through the document in overlapping chunks (size and overlap are settings per profile), lets the model settle doubtful headings chunk by chunk within the document limit, retries a failing chunk and reports it, and joins the result. It has no route of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/large-document.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-005
 * @ac       AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20
 * @contract API-CNT-06
 * @subtask  ST-STR01-005-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { DEFAULT_CHUNKS, safe, structureInChunks } from '../structuring/chunking';
import type { ChunkReport, ChunkSettings } from '../structuring/chunking';
import { detectHeadings } from '../structuring/heading-hierarchy';
import type { HeadingResult } from '../structuring/heading-hierarchy';
import { refine } from '../structuring/hybrid-structure';
import type { AiUse, StructureModelPort } from '../structuring/hybrid-structure';
import { DEFAULT_AI_LIMIT } from './hybrid-structure.service';
import type { StructureAiSettings } from './hybrid-structure.service';
import type { LayoutAnalysisService, LayoutView } from './layout-analysis.service';

/** Chunk size, overlap and retries of a tenant and a processing profile. */
export interface ChunkSettingsPort { of(tenantId: string, profile?: string): Promise<Partial<ChunkSettings>> }
export interface LargeView { documentId: string; version: number; found: HeadingResult; ai: AiUse; chunks: ChunkReport; settings: ChunkSettings }

/**
 * LargeDocumentService
 * Holds the business rules of the story.
 * In plain words: structures a very large document in overlapping chunks and joins the result.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-005; contracts API-CNT-06
 * @story    US-STR01-005
 * @contract API-CNT-06
 * @ac       AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20
 */
export class LargeDocumentService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly model: StructureModelPort | null,
    private readonly chunks: ChunkSettingsPort = { of: async () => DEFAULT_CHUNKS },
    private readonly ai: StructureAiSettings = { aiLimit: async () => DEFAULT_AI_LIMIT },
  ) {}

  /** @ac AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20 */
  async headings(caller: Caller, params: unknown, profile?: string): Promise<LargeView> {
    const l = await this.layout.getContentLayout(caller, params, {});
    return this.fromLayout(l, await this.ai.aiLimit(caller.tenantId), safe(await this.chunks.of(caller.tenantId, profile)));
  }

  /** The same, for a layout that has been read already, with the limit and the chunk settings given. */
  async fromLayout(l: LayoutView, limit: number, settings: ChunkSettings): Promise<LargeView> {
    let left = limit;
    const use: AiUse = { model: this.model?.id ?? null, asked: 0, changed: 0, skipped: 0, limit, failed: null };
    const r = await structureInChunks(l.pages, detectHeadings(l.pages, l.outline), settings, async (chunk, base) => {
      const out = await refine(chunk.pages, base, this.model, left);
      if (out.ai.failed) throw new Error(out.ai.failed);
      left = Math.max(0, left - out.ai.asked);
      use.asked += out.ai.asked; use.changed += out.ai.changed; use.skipped += out.ai.skipped;
      return out.found;
    });
    if (r.report.failures.length) use.failed = r.report.failures.map((f) => f.reason)[0];
    return { documentId: l.documentId, version: l.version, found: r.found, ai: use, chunks: r.report, settings };
  }
}
