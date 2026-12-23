/**
 * @file    full-text-search.service.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The word search over the documents of a tenant. In plain words: finds the passages that hold the words asked for, narrowed by the filters, and gives each with its document, page and section and a short extract with the matching words marked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/services/full-text-search.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-02
 */


import { createHash } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { decodeCursor } from '../catalogue-rules';
import type { CatalogueQuery } from '../catalogue-rules';
import type { BoundingBox } from '../extraction/content-model';
import type { CollectionsRepository } from '../repositories/search-collections';
import type { DocumentRow } from '../repositories/single-file-upload';
import { StandInEmbeddingModel, similarity } from '../search/embedding';
import type { EmbeddingModelPort } from '../search/embedding';
import { mark, queryTerms, rank } from '../search/fulltext';
import { DEFAULT_WEIGHTS, fuse } from '../search/hybrid';
import type { Scored, Weights } from '../search/hybrid';
import type { Hit, Passage } from '../search/fulltext';
import { TenantVisibility } from '../search/visibility';
import type { VisibilityPort } from '../search/visibility';
import { searchRequest } from '../search/search-request';
import type { SearchMode, SearchRequest } from '../search/search-request';
import { refusing } from './content-refusal';
import type { StructuredOutputService } from './structured-output.service';

export const MAX_DOCUMENTS = 200;
const PAGE = 100;
const CACHE = 500;
const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export const ENGINE = 'stand-in-fulltext-1';
export const MEANING_FLOOR = 0.2;
/** What the search needs of the catalogue of documents: the documents of one tenant, newest first, in pages. */
export interface SearchCatalogue {
  list(tenantId: string, q: CatalogueQuery): Promise<{ items: DocumentRow[]; nextCursor?: string }>;
  find(tenantId: string, id: string): Promise<DocumentRow | undefined>;
}
export interface SearchResult { documentId: string; title: string; version: number; documentType: string | null; tags: string[]; page: number; sectionId: string | null; sectionNumber: string | null; sectionTitle: string | null; blockId: string; bbox: BoundingBox | null; kind: 'heading' | 'text'; score: number; scoring: { words: number | null; meaning: number | null }; matched: string[]; extract: string; highlights: Array<{ start: number; end: number }> }
export interface SearchAnswer { query: string; mode: SearchMode; model: string | null; weights: Weights | null; results: SearchResult[]; total: number; limit: number; documentsSearched: number; documentsSkipped: number; truncated: boolean; hint: string | null; engine: string; generatedAt: Date }
export interface Indexed extends Passage { bbox: BoundingBox | null; sectionNumber: string | null; sectionTitle: string | null }
const digest = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 16);

/**
 * FullTextSearchService
 * Holds the business rules of the story.
 * In plain words: searches the text, the sections and the metadata of the documents of the caller's own tenant, and only that tenant.
 *
 * @rtm      epic EPIC-SRC-01; stories US-SRC01-001; contract API-SRC-01
 * @story    US-SRC01-001
 * @contract API-SRC-01
 * @ac       AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05
 * @owasp   A01 AC-SEC-SRC-01
 * @owasp   A03 AC-SEC-SRC-02
 * @owasp   A09 AC-SEC-SRC-04
 */
export class FullTextSearchService {
  private readonly cache = new Map<string, Map<string, { passages: Indexed[]; vectors: Map<string, number[][]> }>>();
  constructor(
    private readonly catalogue: SearchCatalogue,
    private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>,
    private readonly audit: AuditPort,
    private readonly embedder: EmbeddingModelPort = new StandInEmbeddingModel(),
    private readonly defaultWeights: Weights = DEFAULT_WEIGHTS,
    private readonly collections?: Pick<CollectionsRepository, 'documentsOf'>,
    private readonly visibility: VisibilityPort = new TenantVisibility(),
  ) {}

  /** Forgets what was read and the numbers made for the passages of a tenant (for instance when the meaning model is changed): they are made again at the next search. */
  rebuild(tenantId: string): void { this.cache.delete(tenantId); }

  /** @contract API-SRC-01 @ac AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05 */
  async searchDocuments(caller: Caller, input: unknown): Promise<SearchAnswer> {
    return refusing(this.audit, caller, async () => {
      const q = searchRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const terms = queryTerms(q.query);
      if (terms.length === 0) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'query', problem: 'give at least one word of two or more letters that is not a very common word' }] });
      const { hits, meta, weights, documentsSearched, skipped, truncated } = await this.retrieve(caller, q);
      const results = hits.slice(0, q.limit).map((h): SearchResult => {
        const p = h.passage as Indexed;
        const d = meta.get(p.documentId)!;
        const m = mark(p.text, terms, h.matched.length === 0);
        return { documentId: d.id, title: d.title, version: d.version, documentType: d.classification ?? null, tags: [...d.tags], page: p.page, sectionId: p.sectionId, sectionNumber: p.sectionNumber, sectionTitle: p.sectionTitle, blockId: p.blockId, bbox: p.bbox, kind: p.kind, score: h.score, scoring: { words: h.words, meaning: h.meaning }, matched: h.matched, extract: m.extract, highlights: m.highlights };
      });
      const out: SearchAnswer = { query: q.query, mode: q.mode, model: q.mode === 'words' ? null : this.embedder.id, weights, results, total: hits.length, limit: q.limit, documentsSearched, documentsSkipped: skipped, truncated, hint: hits.length === 0 ? 'nothing matched: try fewer or other words, or widen the filters' : null, engine: q.mode === 'meaning' ? this.embedder.id : q.mode === 'both' ? `hybrid(${ENGINE}+${this.embedder.id})` : ENGINE, generatedAt: new Date() };
      await this.audit.write({ actorId: caller.userId, action: 'search.performed', tenantId: caller.tenantId, result: 'success', detail: { operation: 'search', mode: q.mode, engine: q.mode === 'meaning' ? this.embedder.id : q.mode === 'both' ? 'hybrid' : ENGINE, ...(weights ? { weights } : {}), query_length: q.query.length, query_digest: digest(q.query), results: results.length, total: out.total, documents_searched: out.documentsSearched } });
      return out;
    });
  }

  /** The passages that match a request, best first, with the documents they come from: the same for a search and for a question. */
  async retrieve(caller: Caller, q: SearchRequest): Promise<{ hits: Scored[]; meta: Map<string, DocumentRow>; weights: Weights | null; documentsSearched: number; skipped: number; truncated: boolean }> {
    const terms = queryTerms(q.query);
    const { documents, truncated } = await this.candidates(caller, q);
    const passages: Indexed[] = [];
    const vectors: number[][] = [];
    let skipped = 0;
    for (const d of documents) {
      const e = await this.entryOf(caller, d);
      if (!e) { skipped += 1; continue; }
      passages.push(...e.passages);
      if (q.mode !== 'words') vectors.push(...await this.vectorsOf(e));
    }
    const weights = q.mode === 'both' ? (q.weights ?? this.defaultWeights) : null;
    const byWords = q.mode === 'meaning' ? [] : rank(passages, terms);
    const byMeaning = q.mode === 'words' ? [] : await this.byMeaning(q.query, passages, vectors);
    const hits: Scored[] = weights ? fuse(byWords, byMeaning, weights) : q.mode === 'words' ? byWords.map((h) => ({ ...h, words: h.score, meaning: null })) : byMeaning.map((h) => ({ ...h, words: null, meaning: h.score }));
    return { hits, meta: new Map(documents.map((d) => [d.id, d] as const)), weights, documentsSearched: documents.length - skipped, skipped, truncated };
  }

  private async candidates(caller: Caller, q: SearchRequest): Promise<{ documents: DocumentRow[]; truncated: boolean }> {
    const f = q.filters;
    const filtered = (d: DocumentRow): boolean => (!f.status || d.status === f.status) && f.tags.every((t) => d.tags.includes(t))
      && (!f.documentType || (d.classification ?? '').toLowerCase() === f.documentType.toLowerCase())
      && (!f.createdFrom || d.createdAt.toISOString().slice(0, 10) >= f.createdFrom) && (!f.createdTo || d.createdAt.toISOString().slice(0, 10) <= f.createdTo);
    const keep = async (d: DocumentRow): Promise<boolean> => filtered(d) && d.tenantId === caller.tenantId && await this.visibility.canSee(caller, d);   // asked on every request: a change of rights acts at once
    let inside: Set<string> | undefined;
    if (q.collectionIds.length > 0) {   // a collection of another tenant is not found; only the documents that are in at least one of the collections are searched
      const c = await this.collections?.documentsOf(caller.tenantId, q.collectionIds);
      if (!c || c.found.length !== q.collectionIds.length) throw new Error('COLLECTION_NOT_FOUND');
      inside = new Set(c.documentIds);
    }
    if (q.documentId) {
      const d = await this.catalogue.find(caller.tenantId, q.documentId);
      if (!d || d.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
      return { documents: await keep(d) && (!inside || inside.has(d.id)) ? [d] : [], truncated: false };
    }
    if (inside) {
      const found: DocumentRow[] = [];
      for (const id of [...inside].slice(0, MAX_DOCUMENTS)) { const d = await this.catalogue.find(caller.tenantId, id); if (d && d.tenantId === caller.tenantId && await keep(d)) found.push(d); }
      return { documents: found.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()), truncated: inside.size > MAX_DOCUMENTS };
    }
    const documents: DocumentRow[] = [];
    let cursor: string | undefined;
    let more = false;
    do {
      const page = await this.catalogue.list(caller.tenantId, { limit: PAGE, ...(cursor ? { cursor: decodeCursor(cursor, '-created_at') } : {}), ...(f.status ? { status: f.status } : {}), ...(f.tags[0] ? { tag: f.tags[0] } : {}), sort: '-created_at' });
      for (const d of page.items) if (await keep(d)) documents.push(d);
      cursor = page.nextCursor;
      more = Boolean(cursor);
    } while (cursor && documents.length < MAX_DOCUMENTS);
    return { documents: documents.slice(0, MAX_DOCUMENTS), truncated: documents.length > MAX_DOCUMENTS || (more && documents.length >= MAX_DOCUMENTS) };
  }

  /** The passages of the documents by how close their meaning is to the query, the closest first; a passage below the floor is not a match. */
  private async byMeaning(query: string, passages: Indexed[], vectors: number[][]): Promise<Hit[]> {
    if (passages.length === 0) return [];
    const [qv] = await this.embedder.embed([query]);
    return passages.map((p, i) => ({ passage: p as Passage, score: Math.round(similarity(qv, vectors[i]) * 10000) / 10000, matched: [] as string[] })).filter((h) => h.score >= MEANING_FLOOR)
      .sort((a, b) => b.score - a.score || a.passage.page - b.passage.page || a.passage.blockId.localeCompare(b.passage.blockId));
  }

  private async vectorsOf(e: { passages: Indexed[]; vectors: Map<string, number[][]> }): Promise<number[][]> {
    const known = e.vectors.get(this.embedder.id);
    if (known) return known;
    const made = await this.embedder.embed(e.passages.map((p) => p.text));
    e.vectors.set(this.embedder.id, made);
    return made;
  }

  /** The passages of one document version; read once and kept. A document that cannot be read (not processed yet, broken) gives none and is counted as skipped. */
  private async entryOf(caller: Caller, d: DocumentRow): Promise<{ passages: Indexed[]; vectors: Map<string, number[][]> } | undefined> {
    const mine = this.cache.get(caller.tenantId) ?? new Map<string, { passages: Indexed[]; vectors: Map<string, number[][]> }>();
    this.cache.set(caller.tenantId, mine);
    const key = `${d.id}:${d.version}:${d.contentHash}`;
    const known = mine.get(key);
    if (known) return known;
    try {
      const doc = (await this.structure.getContentStructure(caller, { document_id: d.id }, {})).document;
      const out: Indexed[] = [];
      for (const s of doc.sections) {
        const base = { documentId: d.id, sectionId: s.sectionId, sectionNumber: s.number?.printed ?? null, sectionTitle: s.title };
        if (s.heading && s.heading.text.trim()) out.push({ ...base, blockId: s.heading.blockId, page: s.heading.page, text: s.heading.text, kind: 'heading', bbox: s.heading.bbox });
        for (const b of s.blocks) if (TEXT_BLOCKS.has(b.type) && b.text.trim()) out.push({ ...base, blockId: b.blockId, page: b.page, text: b.text, kind: 'text', bbox: b.bbox });
      }
      if (mine.size >= CACHE) mine.delete(mine.keys().next().value as string);
      const entry = { passages: out, vectors: new Map<string, number[][]>() };
      mine.set(key, entry);
      return entry;
    } catch {
      return undefined;
    }
  }
}
