/**
 * @file    schema-extraction.dto.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The answer shape of the data extraction. In plain words: one response shape with the names of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/schema-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-004
 * @ac       AC-INS-15, AC-INS-16, AC-INS-17
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-04
 */


import type { ExtractionResult } from '@pdf/documents';

export const SchemaExtractionDto = {
  toExtraction(r: ExtractionResult): Record<string, unknown> {
    return {
      document_id: r.documentId, version: r.version, model: r.model, flag_below: Math.round(r.flagBelow * 100),
      valid: r.valid, missing_required: r.missingRequired, flagged: r.flagged, note: r.note, grounding: { ...r.grounding },
      fields: r.fields.map((f) => ({ name: f.name, type: f.type, value: f.value, status: f.status, reason: f.reason, confidence: f.confidence, needs_review: f.needsReview, citation: f.citation ? { page: f.citation.page, block_id: f.citation.blockId, section_id: f.citation.sectionId, bbox: { ...f.citation.bbox }, start: f.citation.start, end: f.citation.end, text: f.citation.text } : null })),
      generated_by: r.generatedBy, generated_at: r.generatedAt.toISOString(),
    };
  },
};
