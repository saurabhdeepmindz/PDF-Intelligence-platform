/**
 * @file    feedback-analytics.dto.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The shape of the feedback analysis. In plain words: the analysis of the service in the words of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/feedback-analytics.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-009
 * @ac       AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39
 * @contract API-CNT-13
 * @subtask  ST-INS01-009-BE-01
 */


import type { FeedbackAnalysis, Where } from '@pdf/documents';

const where = (w: Where): Record<string, unknown> => ({ page: w.page, section_id: w.sectionId, block_id: w.blockId, bbox: w.bbox ? { ...w.bbox } : null });

export const FeedbackAnalyticsDto = {
  toAnalysis(a: FeedbackAnalysis): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, total: a.total, summary: a.summary,
      sentiment: { counts: { ...a.sentiment.counts }, overall: a.sentiment.overall, average: a.sentiment.average },
      themes: a.themes.map((t) => ({ label: t.label, count: t.count, sentiment: { ...t.moods }, examples: t.examples.map((e) => ({ id: e.id, text: e.text })), comment_ids: [...t.commentIds], refers_to: t.refersTo.map(where) })),
      comments: a.comments.map((c) => ({ id: c.id, sentiment: c.mood, score: c.score, ...where(c) })),
      note: a.note, grounding: { ...a.grounding }, generated_by: a.generatedBy, model: a.model, generated_at: a.generatedAt.toISOString(),
    };
  },
};
