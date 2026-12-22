/**
 * @file    full-text-search.dto.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The shape of the search answer. In plain words: the results of the service in the words of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/dtos/search/full-text-search.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SRC-03
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-04
 */


import type { SearchAnswer } from '@pdf/documents';

export const FullTextSearchDto = {
  toAnswer(a: SearchAnswer): Record<string, unknown> {
    return {
      query: a.query, mode: a.mode, model: a.model, weights: a.weights ? { ...a.weights } : null, total: a.total, limit: a.limit,
      results: a.results.map((r) => ({
        document: { id: r.documentId, title: r.title, version: r.version, document_type: r.documentType, tags: [...r.tags] },
        page: r.page, section: { id: r.sectionId, number: r.sectionNumber, title: r.sectionTitle }, block_id: r.blockId, bbox: r.bbox ? { ...r.bbox } : null, kind: r.kind,
        score: r.score, scoring: { words: r.scoring.words, meaning: r.scoring.meaning }, matched: [...r.matched], extract: r.extract, highlights: r.highlights.map((h) => ({ start: h.start, end: h.end })),
      })),
      documents_searched: a.documentsSearched, documents_skipped: a.documentsSkipped, truncated: a.truncated, hint: a.hint, engine: a.engine, generated_at: a.generatedAt.toISOString(),
    };
  },
};
