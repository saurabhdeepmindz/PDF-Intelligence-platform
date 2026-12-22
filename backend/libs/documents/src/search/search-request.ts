/**
 * @file    search-request.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The request of a search. In plain words: reads the words asked for, the limits and the filters, and refuses what is outside the contract before any document is read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/search-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SRC-02, AC-SRC-05, AC-SEC-SRC-02
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-03
 */


import type { Problem } from '../insights/type-definitions';

export const MAX_QUERY = 200;
export const MAX_RESULTS = 50;
export const DEFAULT_RESULTS = 10;
export const MODES = ['words', 'meaning', 'both'] as const;
export type SearchMode = (typeof MODES)[number];
export interface SearchFilters { tags: string[]; status: string | null; documentType: string | null; createdFrom: string | null; createdTo: string | null }
export interface SearchRequest { query: string; mode: SearchMode; limit: number; documentId: string | null; collectionIds: string[]; filters: SearchFilters; weights: { words: number; meaning: number } | null }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ['Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed', 'Quarantined'];
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const day = (v: unknown): boolean => typeof v === 'string' && DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);

/** The body of a search: query (1 to 200 characters), mode (words, meaning or both), weights (with both: how much each carries), limit (1 to 50, default 10), document_id (one document), collection_ids (1 to 10 collections of the tenant) and filters {tags, status, document_type, created_from, created_to}. */
export function searchRequest(input: unknown): SearchRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with a query');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !['query', 'mode', 'limit', 'document_id', 'filters', 'weights', 'collection_ids'].includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (typeof o.query !== 'string' || o.query.trim().length === 0 || o.query.length > MAX_QUERY) return bad('query', `give words of 1 to ${MAX_QUERY} characters`);
  if (o.mode !== undefined && !(typeof o.mode === 'string' && (MODES as readonly string[]).includes(o.mode))) return bad('mode', `give ${MODES.join(' or ')}`);
  if (o.limit !== undefined && !(Number.isInteger(o.limit) && (o.limit as number) >= 1 && (o.limit as number) <= MAX_RESULTS)) return bad('limit', `give a whole number from 1 to ${MAX_RESULTS}`);
  if (o.document_id !== undefined && !(typeof o.document_id === 'string' && UUID.test(o.document_id))) return bad('document_id', 'give the identifier of a document');
  if (o.collection_ids !== undefined && !(Array.isArray(o.collection_ids) && o.collection_ids.length >= 1 && o.collection_ids.length <= 10 && o.collection_ids.every((c) => typeof c === 'string' && UUID.test(c)))) return bad('collection_ids', 'give 1 to 10 identifiers of collections');
  let weights: { words: number; meaning: number } | null = null;
  if (o.weights !== undefined) {
    const w = o.weights as Record<string, unknown>;
    if (o.mode !== 'both') return bad('weights', 'weights go with mode both');
    if (typeof w !== 'object' || w === null || Array.isArray(w)) return bad('weights', 'send an object with words and meaning');
    const more = Object.keys(w).find((k) => k !== 'words' && k !== 'meaning');
    if (more) return bad(`weights.${more}`, 'this field is not part of the contract');
    for (const k of ['words', 'meaning'] as const) if (typeof w[k] !== 'number' || !Number.isFinite(w[k]) || (w[k] as number) < 0 || (w[k] as number) > 1) return bad(`weights.${k}`, 'give a number from 0 to 1');
    if ((w.words as number) + (w.meaning as number) <= 0) return bad('weights', 'give a weight above 0 to words or to meaning');
    weights = { words: w.words as number, meaning: w.meaning as number };
  }
  const f = o.filters === undefined ? {} : o.filters;
  if (typeof f !== 'object' || f === null || Array.isArray(f)) return bad('filters', 'send an object');
  const r = f as Record<string, unknown>;
  const more = Object.keys(r).find((k) => !['tags', 'status', 'document_type', 'created_from', 'created_to'].includes(k));
  if (more) return bad(`filters.${more}`, 'this field is not part of the contract');
  if (r.tags !== undefined && !(Array.isArray(r.tags) && r.tags.length >= 1 && r.tags.length <= 10 && r.tags.every((t) => typeof t === 'string' && t.length >= 1 && t.length <= 50))) return bad('filters.tags', 'give 1 to 10 labels of 1 to 50 characters');
  if (r.status !== undefined && !(typeof r.status === 'string' && STATUSES.includes(r.status))) return bad('filters.status', `give one of ${STATUSES.join(', ')}`);
  if (r.document_type !== undefined && !(typeof r.document_type === 'string' && r.document_type.length >= 1 && r.document_type.length <= 50)) return bad('filters.document_type', 'give a type of 1 to 50 characters');
  for (const k of ['created_from', 'created_to'] as const) if (r[k] !== undefined && !day(r[k])) return bad(`filters.${k}`, 'give a day as YYYY-MM-DD');
  if (r.created_from !== undefined && r.created_to !== undefined && (r.created_from as string) > (r.created_to as string)) return bad('filters.created_from', 'must not be after created_to');
  return { query: o.query.trim(), mode: (o.mode as SearchMode | undefined) ?? 'words', limit: (o.limit as number | undefined) ?? DEFAULT_RESULTS, documentId: (o.document_id as string | undefined)?.toLowerCase() ?? null,
    collectionIds: [...new Set(((o.collection_ids as string[] | undefined) ?? []).map((c) => c.toLowerCase()))], weights, filters: { tags: (r.tags as string[] | undefined) ?? [], status: (r.status as string | undefined) ?? null, documentType: (r.document_type as string | undefined) ?? null, createdFrom: (r.created_from as string | undefined) ?? null, createdTo: (r.created_to as string | undefined) ?? null } };
}
