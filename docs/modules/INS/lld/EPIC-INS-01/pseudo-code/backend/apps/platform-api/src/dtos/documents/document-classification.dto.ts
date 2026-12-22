/**
 * @file    document-classification.dto.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The answer shapes of the insights routes. In plain words: one response shape per contract, with the names of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/document-classification.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-02, AC-INS-03
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-04
 */


import type { InsightRequestAccepted, InsightsAnswer } from '@pdf/documents';

export const DocumentClassificationDto = {
  toInsights(a: InsightsAnswer): Record<string, unknown> {
    const k = a.classification, m = a.summary;
    return {
      document_id: a.documentId, version: a.version, tasks: a.tasks,
      classification: k ? { model: k.model, min_confidence: Math.round(k.minConfidence * 100), status: k.classification.status, type: k.classification.type, category: k.classification.category, confidence: k.classification.confidence, needs_review: k.classification.needsReview, reason: k.classification.reason, alternatives: k.classification.alternatives.map((s) => ({ type: s.type, category: s.category, confidence: s.confidence })), generated_by: k.classification.generatedBy, generated_at: k.classification.generatedAt.toISOString() } : null,
      summary: m ? { scope: m.scope, pages: m.pages, section_id: m.sectionId, length: m.length, audience: m.audience, text: m.text, sentences: m.sentences.map((s) => ({ text: s.text, page: s.page, block_id: s.blockId, section_id: s.sectionId, bbox: { ...s.bbox } })), sections: m.sections, confidence: m.confidence, needs_review: m.needsReview, note: m.note, generated_by: m.generatedBy, model: m.model, generated_at: m.generatedAt.toISOString() } : null,
    };
  },
  toAccepted(r: InsightRequestAccepted): Record<string, unknown> {
    return { job_id: r.jobId, tasks: r.tasks };
  },
};
