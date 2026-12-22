/**
 * @file    search-collections.dto.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The shapes of the collections answers. In plain words: a collection, a page of collections and a membership in the words of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/dtos/search/search-collections.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16
 * @contract API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 * @subtask  ST-SRC01-004-BE-04
 */


import type { CollectionPage, CollectionView, Membership } from '@pdf/documents';

export const SearchCollectionsDto = {
  toCollection(c: CollectionView): Record<string, unknown> {
    return {
      id: c.id, name: c.name, description: c.description, document_count: c.documentCount, created_by: c.createdBy, created_at: c.createdAt.toISOString(), updated_at: c.updatedAt.toISOString(),
      ...(c.documents ? { documents: c.documents.map((m) => ({ document_id: m.documentId, added_by: m.addedBy, added_at: m.addedAt.toISOString() })) } : {}),
    };
  },
  toPage(p: CollectionPage): Record<string, unknown> {
    return { data: p.items.map((c) => SearchCollectionsDto.toCollection(c)), next_cursor: p.nextCursor };
  },
  toMembership(m: Membership): Record<string, unknown> {
    return { collection_id: m.collectionId, document_id: m.documentId, added_by: m.addedBy, added_at: m.addedAt.toISOString(), added: m.added };
  },
};
