/**
 * @file    search-collections.service.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The collections of documents (knowledge spaces). In plain words: a tenant names collections, puts documents in and takes them out, and deletes a collection without touching the documents.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/services/search-collections.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
 * @contract API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 * @subtask  ST-SRC01-004-BE-02
 */


import { createHash } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { CollectionRow, CollectionsRepository, Member } from '../repositories/search-collections';
import type { DocumentRow } from '../repositories/single-file-upload';

export const MAX_COLLECTIONS = 100;
export const MAX_DOCUMENTS = 1000;
export const PAGE = 20;
export const MAX_PAGE = 100;
const SHOWN = 100;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const GONE = new Set(['deleting', 'removed']);
export interface CollectionView extends CollectionRow { documents?: Member[] }
export interface CollectionPage { items: CollectionRow[]; nextCursor: string | null }
export interface Membership { collectionId: string; documentId: string; addedBy: string; addedAt: Date; added: boolean }
type Problem = { field: string; problem: string };
const invalid = (...fields: Problem[]): Error => Object.assign(new Error('VALIDATION_FAILED'), { fields });
const digest = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 16);

function text(o: Record<string, unknown>, allowed: string[]): void {
  const extra = Object.keys(o).find((k) => !allowed.includes(k));
  if (extra) throw invalid({ field: extra, problem: 'this field is not part of the contract' });
}
function nameOf(v: unknown): string {
  if (typeof v !== 'string' || v.trim().length < 1 || v.trim().length > 100 || /[\u0000-\u001f]/.test(v)) throw invalid({ field: 'name', problem: 'give a name of 1 to 100 characters' });
  return v.trim();
}
function descriptionOf(v: unknown): string | null {
  if (v === null) return null;
  if (typeof v !== 'string' || v.length > 500 || /[\u0000-\u0008\u000b-\u001f]/.test(v)) throw invalid({ field: 'description', problem: 'give a description of at most 500 characters' });
  return v.trim() === '' ? null : v.trim();
}

/**
 * SearchCollectionsService
 * Holds the business rules of the story.
 * In plain words: collections of the tenant's own documents; a collection holds references only, so deleting it, or taking a document out, never deletes a document.
 *
 * @rtm      epic EPIC-SRC-01; stories US-SRC01-004; contracts API-SRC-03 to API-SRC-09
 * @story    US-SRC01-004
 * @contract API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19
 * @owasp   A01 AC-SEC-SRC-01
 * @owasp   A03 AC-SEC-SRC-02
 * @owasp   A09 AC-SEC-SRC-04
 */
export class SearchCollectionsService {
  constructor(private readonly repo: CollectionsRepository, private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> }, private readonly audit: AuditPort) {}

  /** @contract API-SRC-03 @ac AC-SRC-15 */
  async listCollections(caller: Caller, query: unknown): Promise<CollectionPage> {
    return this.run(caller, 'list', async () => {
      const q = (query ?? {}) as Record<string, string>;
      text(q, ['limit', 'cursor']);
      const limit = q.limit === undefined ? PAGE : Number(q.limit);
      if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE) throw invalid({ field: 'limit', problem: `give a whole number from 1 to ${MAX_PAGE}` });
      let after: { name: string; id: string } | undefined;
      if (q.cursor !== undefined) {
        try { const c = JSON.parse(Buffer.from(q.cursor, 'base64url').toString('utf8')) as { n: unknown; i: unknown }; if (typeof c.n !== 'string' || typeof c.i !== 'string' || !UUID.test(c.i)) throw new Error('x'); after = { name: c.n, id: c.i }; } catch { throw new Error('CURSOR_INVALID'); }
      }
      const rows = await this.repo.list(caller.tenantId, limit + 1, after);
      const items = rows.slice(0, limit);
      const last = items.at(-1);
      return { items, nextCursor: rows.length > limit && last ? Buffer.from(JSON.stringify({ n: last.name, i: last.id })).toString('base64url') : null };
    });
  }

  /** @contract API-SRC-04 @ac AC-SRC-15 */
  async createCollection(caller: Caller, body: unknown): Promise<CollectionRow> {
    return this.run(caller, 'create', async () => {
      if (typeof body !== 'object' || body === null || Array.isArray(body)) throw invalid({ field: 'body', problem: 'send an object with a name' });
      const o = body as Record<string, unknown>;
      text(o, ['name', 'description']);
      const name = nameOf(o.name);
      const description = o.description === undefined ? null : descriptionOf(o.description);
      if ((await this.repo.count(caller.tenantId)) >= MAX_COLLECTIONS) throw new Error('COLLECTION_LIMIT_REACHED');
      const made = await this.repo.create(caller.tenantId, { name, description, createdBy: caller.userId });
      await this.write(caller, 'collection.created', made.id, { name_length: name.length, name_digest: digest(name) });
      return made;
    });
  }

  /** @contract API-SRC-05 @ac AC-SRC-15, AC-SRC-18 */
  async getCollection(caller: Caller, params: unknown): Promise<CollectionView> {
    return this.run(caller, 'get', async () => {
      const c = await this.mine(caller, params);
      return { ...c, documents: await this.repo.members(caller.tenantId, c.id, SHOWN) };
    });
  }

  /** @contract API-SRC-06 @ac AC-SRC-15 */
  async updateCollection(caller: Caller, params: unknown, body: unknown): Promise<CollectionRow> {
    return this.run(caller, 'update', async () => {
      const c = await this.mine(caller, params);
      if (typeof body !== 'object' || body === null || Array.isArray(body)) throw invalid({ field: 'body', problem: 'send an object with a name or a description' });
      const o = body as Record<string, unknown>;
      text(o, ['name', 'description']);
      if (o.name === undefined && o.description === undefined) throw invalid({ field: 'body', problem: 'send a name or a description to change' });
      const change = { ...(o.name !== undefined ? { name: nameOf(o.name) } : {}), ...(o.description !== undefined ? { description: descriptionOf(o.description) } : {}) };
      const done = await this.repo.update(caller.tenantId, c.id, change);
      if (!done) throw new Error('COLLECTION_NOT_FOUND');
      await this.write(caller, 'collection.updated', c.id, { renamed: change.name !== undefined });
      return done;
    });
  }

  /** @contract API-SRC-07 @ac AC-SRC-16, AC-SRC-19 */
  async deleteCollection(caller: Caller, params: unknown): Promise<void> {
    return this.run(caller, 'delete', async () => {
      const c = await this.mine(caller, params);
      if (!(await this.repo.remove(caller.tenantId, c.id))) throw new Error('COLLECTION_NOT_FOUND');
      await this.write(caller, 'collection.deleted', c.id, { documents: c.documentCount });
    });
  }

  /** @contract API-SRC-08 @ac AC-SRC-16, AC-SRC-17 */
  async addDocument(caller: Caller, params: unknown): Promise<Membership> {
    return this.run(caller, 'add_document', async () => {
      const c = await this.mine(caller, params);
      const d = await this.document(caller, params);
      if (c.documentCount >= MAX_DOCUMENTS) throw new Error('COLLECTION_FULL');
      const m = await this.repo.addDocument(caller.tenantId, c.id, d.id, caller.userId);
      if (!m) throw new Error('COLLECTION_NOT_FOUND');
      if (m.added) await this.write(caller, 'collection.document_added', c.id, { document_id: d.id });
      return { collectionId: c.id, ...m.member, added: m.added };
    });
  }

  /** @contract API-SRC-09 @ac AC-SRC-16, AC-SRC-19 */
  async removeDocument(caller: Caller, params: unknown): Promise<void> {
    return this.run(caller, 'remove_document', async () => {
      const c = await this.mine(caller, params);
      const id = this.ids(params).document;
      if (!id) throw new Error('DOCUMENT_NOT_FOUND');   // an identifier that is not one is never sent to the store
      const gone = await this.repo.removeDocument(caller.tenantId, c.id, id);
      if (gone === undefined) throw new Error('COLLECTION_NOT_FOUND');
      if (!gone) throw new Error('DOCUMENT_NOT_FOUND');
      await this.write(caller, 'collection.document_removed', c.id, { document_id: id });
    });
  }

  private ids(params: unknown): { collection: string; document: string } {
    const p = (params ?? {}) as Record<string, unknown>;
    return { collection: typeof p.collection_id === 'string' && UUID.test(p.collection_id) ? p.collection_id.toLowerCase() : '', document: typeof p.document_id === 'string' && UUID.test(p.document_id) ? p.document_id.toLowerCase() : '' };
  }

  /** The collection of the path when it is the tenant's own; any other value is not found. */
  private async mine(caller: Caller, params: unknown): Promise<CollectionRow> {
    const id = this.ids(params).collection;
    const c = id ? await this.repo.find(caller.tenantId, id) : undefined;
    if (!c || c.tenantId !== caller.tenantId) throw new Error('COLLECTION_NOT_FOUND');
    return c;
  }

  private async document(caller: Caller, params: unknown): Promise<DocumentRow> {
    const id = this.ids(params).document;
    const d = id ? await this.documents.find(caller.tenantId, id) : undefined;
    if (!d || d.tenantId !== caller.tenantId || GONE.has(String(d.status))) throw new Error('DOCUMENT_NOT_FOUND');
    return d;
  }

  private write(caller: Caller, action: string, id: string, detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, result: 'success', targetId: id, detail: { operation: 'collection', ...detail } }) as Promise<void>;
  }

  /** Runs one operation; a refusal is recorded with its code and the operation, never a name or a word. */
  private async run<T>(caller: Caller, operation: string, work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (e) {
      const code = (e as Error).message;
      if (/^[A-Z_]+$/.test(code)) await this.audit.write({ actorId: caller.userId, action: 'collection.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation } });
      throw e;
    }
  }
}
