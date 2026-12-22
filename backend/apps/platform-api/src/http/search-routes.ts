/**
 * @file    search-routes.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The routes of search and the knowledge base. In plain words: the addresses under /api/v1/search and the call each one reaches.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01
 * @contract API-SRC-01
 */


export type SearchTarget = 'searchDocuments';
export const SEARCH_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: SearchTarget; param?: string; param2?: string }> = [
  { method: 'POST', pattern: /^\/api\/v1\/search\/query$/, target: 'searchDocuments' },
];
