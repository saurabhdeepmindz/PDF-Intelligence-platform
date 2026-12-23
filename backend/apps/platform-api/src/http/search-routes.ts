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
 * @contract API-SRC-01, API-SRC-02, API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 */


export type SearchTarget = 'searchDocuments' | 'askCollection' | 'listCollections' | 'createCollection' | 'getCollection' | 'updateCollection' | 'deleteCollection' | 'addToCollection' | 'removeFromCollection';
const ID = '([^/]+)';
export const SEARCH_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: SearchTarget; param?: string; param2?: string }> = [
  { method: 'POST', pattern: /^\/api\/v1\/search\/query$/, target: 'searchDocuments' },
  { method: 'POST', pattern: /^\/api\/v1\/search\/ask$/, target: 'askCollection' },
  { method: 'GET', pattern: /^\/api\/v1\/search\/collections$/, target: 'listCollections' },
  { method: 'POST', pattern: /^\/api\/v1\/search\/collections$/, target: 'createCollection' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/search/collections/${ID}$`), target: 'getCollection', param: 'collection_id' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/search/collections/${ID}$`), target: 'updateCollection', param: 'collection_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/search/collections/${ID}$`), target: 'deleteCollection', param: 'collection_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/search/collections/${ID}/documents/${ID}$`), target: 'addToCollection', param: 'collection_id', param2: 'document_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/search/collections/${ID}/documents/${ID}$`), target: 'removeFromCollection', param: 'collection_id', param2: 'document_id' },
];
