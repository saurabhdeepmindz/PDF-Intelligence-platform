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


import type { ClassificationAnswer, InsightRequestAccepted } from '@pdf/documents';

export const DocumentClassificationDto = {
  toInsights(a: ClassificationAnswer): Record<string, unknown> {
    const c = a.classification;
    return {
      document_id: a.documentId, version: a.version, model: a.model, min_confidence: Math.round(a.minConfidence * 100),
      classification: { status: c.status, type: c.type, category: c.category, confidence: c.confidence, needs_review: c.needsReview, reason: c.reason, alternatives: c.alternatives.map((s) => ({ type: s.type, category: s.category, confidence: s.confidence })), generated_by: c.generatedBy, generated_at: c.generatedAt.toISOString() },
    };
  },
  toAccepted(r: InsightRequestAccepted): Record<string, unknown> {
    return { job_id: r.jobId, tasks: r.tasks };
  },
};
