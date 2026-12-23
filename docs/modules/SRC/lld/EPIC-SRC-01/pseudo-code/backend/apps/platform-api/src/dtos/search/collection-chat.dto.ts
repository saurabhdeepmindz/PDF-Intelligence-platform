/**
 * @file    collection-chat.dto.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The shape of the answer across collections. In plain words: the answer and its sources in the words of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/dtos/search/collection-chat.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-005
 * @ac       AC-SRC-20, AC-SRC-21
 * @contract API-SRC-02
 * @subtask  ST-SRC01-005-BE-04
 */


import type { CollectionAnswer } from '@pdf/documents';

export const CollectionChatDto = {
  toAnswer(a: CollectionAnswer): Record<string, unknown> {
    return {
      question: a.question, searched_as: a.searchedAs, follow_up: a.followUp, collection_ids: [...a.collectionIds], answered: a.answered, answer: a.answer, reason: a.reason, language: a.language,
      confidence: a.confidence, needs_review: a.needsReview, note: a.note, grounding: { ...a.grounding }, passages_read: a.passagesRead, documents_searched: a.documentsSearched,
      sources: a.sources.map((s) => ({ document: { id: s.documentId, title: s.title }, page: s.page, section: { id: s.sectionId, number: s.sectionNumber, title: s.sectionTitle }, block_id: s.blockId, bbox: s.bbox ? { ...s.bbox } : null, start: s.start, end: s.end, text: s.text })),
      generated_by: a.generatedBy, model: a.model, generated_at: a.generatedAt.toISOString(),
    };
  },
};
