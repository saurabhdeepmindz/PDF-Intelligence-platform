/**
 * @file    question-answering.dto.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The answer shape of the question answering. In plain words: one response shape with the names of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/question-answering.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-005
 * @ac       AC-INS-20, AC-INS-21
 * @contract API-CNT-12
 * @subtask  ST-INS01-005-BE-04
 */


import type { Answer } from '@pdf/documents';

export const QuestionAnsweringDto = {
  toAnswer(a: Answer): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, question: a.question, answered: a.answered, answer: a.answer, reason: a.reason, language: a.language,
      confidence: a.confidence, needs_review: a.needsReview, note: a.note, grounding: { ...a.grounding },
      sources: a.sources.map((s) => ({ page: s.page, section_id: s.sectionId, block_id: s.blockId, bbox: { ...s.bbox }, start: s.start, end: s.end, text: s.text })),
      generated_by: a.generatedBy, model: a.model, generated_at: a.generatedAt.toISOString(),
    };
  },
};
