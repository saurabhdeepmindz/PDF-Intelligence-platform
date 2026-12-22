/**
 * @file    search-collections.service.spec.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Tests of the collections (US-SRC01-004): create, rename, delete, add and remove documents, only the tenant's own, nothing deleted with a collection, and the search limited to collections.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
 * @contract API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 * @subtask  ST-SRC01-004-BE-02
 */


import type { CollectionRow, CollectionsRepository, Member } from '../repositories/search-collections';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { FullTextSearchService } from './full-text-search.service';
import { MAX_COLLECTIONS, MAX_DOCUMENTS, SearchCollectionsService } from './search-collections.service';

const D1 = '11111111-1111-4111-8111-111111111111';
const D2 = '22222222-2222-4222-8222-222222222222';
const NOPE = '99999999-9999-4999-8999-999999999999';
const uuid = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** A store in memory with the rules of the database one. */
export class MemoryCollections implements CollectionsRepository {
  rows: CollectionRow[] = [];
  links: Array<{ c: string; t: string; m: Member }> = [];
  private n = 0;
  async create(t: string, i: { name: string; description: string | null; createdBy: string }): Promise<CollectionRow> {
    if (this.rows.some((r) => r.tenantId === t && r.name.toLowerCase() === i.name.toLowerCase())) throw new Error('COLLECTION_NAME_TAKEN');
    const r = { id: uuid(++this.n), tenantId: t, name: i.name, description: i.description, documentCount: 0, createdBy: i.createdBy, createdAt: new Date(), updatedAt: new Date() };
    this.rows.push(r);
    return { ...r };
  }
  private view(r: CollectionRow): CollectionRow { return { ...r, documentCount: this.links.filter((l) => l.c === r.id).length }; }
  async list(t: string, limit: number, after?: { name: string; id: string }): Promise<CollectionRow[]> {
    return this.rows.filter((r) => r.tenantId === t).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.id.localeCompare(b.id))
      .filter((r) => !after || r.name.toLowerCase() > after.name.toLowerCase() || (r.name.toLowerCase() === after.name.toLowerCase() && r.id > after.id)).slice(0, limit).map((r) => this.view(r));
  }
  async count(t: string): Promise<number> { return this.rows.filter((r) => r.tenantId === t).length; }
  async find(t: string, id: string): Promise<CollectionRow | undefined> { const r = this.rows.find((x) => x.id === id && x.tenantId === t); return r ? this.view(r) : undefined; }
  async update(t: string, id: string, c: { name?: string; description?: string | null }): Promise<CollectionRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === t);
    if (!r) return undefined;
    if (c.name !== undefined && this.rows.some((x) => x !== r && x.tenantId === t && x.name.toLowerCase() === c.name!.toLowerCase())) throw new Error('COLLECTION_NAME_TAKEN');
    if (c.name !== undefined) r.name = c.name;
    if (c.description !== undefined) r.description = c.description;
    return this.view(r);
  }
  async remove(t: string, id: string): Promise<boolean> { const n = this.rows.length; this.rows = this.rows.filter((x) => !(x.id === id && x.tenantId === t)); this.links = this.links.filter((l) => l.c !== id || this.rows.some((x) => x.id === id)); return this.rows.length < n; }
  async addDocument(t: string, id: string, d: string, by: string): Promise<{ added: boolean; member: Member } | undefined> {
    if (!this.rows.some((x) => x.id === id && x.tenantId === t)) return undefined;
    const k = this.links.find((l) => l.c === id && l.m.documentId === d);
    if (k) return { added: false, member: k.m };
    const m = { documentId: d, addedBy: by, addedAt: new Date() };
    this.links.push({ c: id, t, m });
    return { added: true, member: m };
  }
  async removeDocument(t: string, id: string, d: string): Promise<boolean | undefined> {
    if (!this.rows.some((x) => x.id === id && x.tenantId === t)) return undefined;
    const n = this.links.length; this.links = this.links.filter((l) => !(l.c === id && l.m.documentId === d)); return this.links.length < n;
  }
  async members(t: string, id: string, limit: number): Promise<Member[]> { return this.links.filter((l) => l.c === id && l.t === t).slice(0, limit).map((l) => l.m); }
  async documentsOf(t: string, ids: readonly string[]): Promise<{ found: string[]; documentIds: string[] }> {
    const found = this.rows.filter((r) => r.tenantId === t && ids.includes(r.id)).map((r) => r.id);
    return { found, documentIds: [...new Set(this.links.filter((l) => found.includes(l.c)).map((l) => l.m.documentId))] };
  }
}
const doc = (id: string, tenantId = TA.tenantId, status = 'Completed') => ({ id, tenantId, status, title: id });
function setup() {
  const repo = new MemoryCollections();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const docs = new Map([[D1, doc(D1)], [D2, doc(D2, OTHER.tenantId)]]);
  const svc = new SearchCollectionsService(repo, { find: async (t, id) => (docs.get(id)?.tenantId === t ? (docs.get(id) as never) : undefined) }, audit);
  return { repo, written, svc, docs };
}
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('SearchCollectionsService (US-SRC01-004)', () => {
  it('creates, reads, renames and lists collections of the tenant (AC-SRC-15)', async () => {
    const { svc } = setup();
    const a = await svc.createCollection(TA, { name: ' Contracts ', description: 'All contracts' });
    expect(a).toMatchObject({ name: 'Contracts', description: 'All contracts', documentCount: 0, tenantId: TA.tenantId, createdBy: TA.userId });
    await svc.createCollection(TA, { name: 'Invoices' });
    expect((await svc.getCollection(TA, { collection_id: a.id })).documents).toEqual([]);
    expect(await svc.updateCollection(TA, { collection_id: a.id }, { name: 'Agreements', description: null })).toMatchObject({ name: 'Agreements', description: null });
    const page = await svc.listCollections(TA, {});
    expect(page.items.map((x) => x.name)).toEqual(['Agreements', 'Invoices']);
    expect(page.nextCursor).toBeNull();
  });
  it('lists in pages (AC-SRC-15)', async () => {
    const { svc } = setup();
    for (const n of ['a', 'b', 'c']) await svc.createCollection(TA, { name: n });
    const p1 = await svc.listCollections(TA, { limit: '2' });
    expect(p1.items.map((x) => x.name)).toEqual(['a', 'b']);
    expect(p1.nextCursor).not.toBeNull();
    const p2 = await svc.listCollections(TA, { limit: '2', cursor: p1.nextCursor! });
    expect(p2.items.map((x) => x.name)).toEqual(['c']);
    expect(p2.nextCursor).toBeNull();
    expect(await code(svc.listCollections(TA, { cursor: 'not-a-cursor' }))).toBe('CURSOR_INVALID');
  });
  it('refuses a name already used in any letter case and a name taken by a rename (AC-SRC-15)', async () => {
    const { svc } = setup();
    const a = await svc.createCollection(TA, { name: 'Contracts' });
    await svc.createCollection(TA, { name: 'Invoices' });
    expect(await code(svc.createCollection(TA, { name: 'CONTRACTS' }))).toBe('COLLECTION_NAME_TAKEN');
    expect(await code(svc.updateCollection(TA, { collection_id: a.id }, { name: 'invoices' }))).toBe('COLLECTION_NAME_TAKEN');
    await svc.createCollection(OTHER, { name: 'Contracts' });   // the same name in another tenant is fine
  });
  it('puts documents in and takes them out without changing the documents (AC-SRC-16)', async () => {
    const { svc, docs } = setup();
    const c = await svc.createCollection(TA, { name: 'Contracts' });
    const first = await svc.addDocument(TA, { collection_id: c.id, document_id: D1 });
    expect(first).toMatchObject({ collectionId: c.id, documentId: D1, added: true, addedBy: TA.userId });
    expect((await svc.addDocument(TA, { collection_id: c.id, document_id: D1 })).added).toBe(false);
    expect((await svc.getCollection(TA, { collection_id: c.id })).documentCount).toBe(1);
    expect((await svc.getCollection(TA, { collection_id: c.id })).documents!.map((m) => m.documentId)).toEqual([D1]);
    await svc.removeDocument(TA, { collection_id: c.id, document_id: D1 });
    expect((await svc.getCollection(TA, { collection_id: c.id })).documentCount).toBe(0);
    expect(await code(svc.removeDocument(TA, { collection_id: c.id, document_id: D1 }))).toBe('DOCUMENT_NOT_FOUND');
    expect(docs.get(D1)).toBeDefined();
  });
  it('deleting a collection never deletes the documents in it (AC-SRC-19)', async () => {
    const { svc, repo, docs } = setup();
    const c = await svc.createCollection(TA, { name: 'Contracts' });
    await svc.addDocument(TA, { collection_id: c.id, document_id: D1 });
    await svc.deleteCollection(TA, { collection_id: c.id });
    expect(repo.rows).toEqual([]);
    expect(repo.links).toEqual([]);
    expect(docs.get(D1)).toBeDefined();
    expect(await code(svc.getCollection(TA, { collection_id: c.id }))).toBe('COLLECTION_NOT_FOUND');
  });
  it('holds only documents of its own tenant (AC-SRC-17, AC-SEC-SRC-01)', async () => {
    const { svc } = setup();
    const c = await svc.createCollection(TA, { name: 'Contracts' });
    expect(await code(svc.addDocument(TA, { collection_id: c.id, document_id: D2 }))).toBe('DOCUMENT_NOT_FOUND');
    expect(await code(svc.addDocument(TA, { collection_id: c.id, document_id: NOPE }))).toBe('DOCUMENT_NOT_FOUND');
    expect(await code(svc.addDocument(TA, { collection_id: c.id, document_id: 'x' }))).toBe('DOCUMENT_NOT_FOUND');
  });
  it('never gives, changes or deletes the collection of another tenant, and any other identifier is not found (AC-SRC-18, AC-SEC-SRC-01)', async () => {
    const { svc } = setup();
    const c = await svc.createCollection(TA, { name: 'Contracts' });
    for (const call of [svc.getCollection(OTHER, { collection_id: c.id }), svc.updateCollection(OTHER, { collection_id: c.id }, { name: 'x' }), svc.deleteCollection(OTHER, { collection_id: c.id }), svc.addDocument(OTHER, { collection_id: c.id, document_id: D2 }), svc.removeDocument(OTHER, { collection_id: c.id, document_id: D2 })]) expect(await code(call)).toBe('COLLECTION_NOT_FOUND');
    for (const bad of ['x', '', NOPE, "x' OR '1'='1", '../../x']) expect(await code(svc.getCollection(TA, { collection_id: bad }))).toBe('COLLECTION_NOT_FOUND');
    expect((await svc.listCollections(OTHER, {})).items).toEqual([]);
  });
  it('limits the number of collections and of documents in one (AC-SRC-15)', async () => {
    const { svc, repo } = setup();
    for (let i = 0; i < MAX_COLLECTIONS; i += 1) await repo.create(TA.tenantId, { name: `c${i}`, description: null, createdBy: 'u' });
    expect(await code(svc.createCollection(TA, { name: 'one more' }))).toBe('COLLECTION_LIMIT_REACHED');
    const full = repo.rows[0];
    for (let i = 0; i < MAX_DOCUMENTS; i += 1) await repo.addDocument(TA.tenantId, full.id, uuid(1000 + i), 'u');
    expect(await code(svc.addDocument(TA, { collection_id: full.id, document_id: D1 }))).toBe('COLLECTION_FULL');
  });
  it('records every change as ids and counts and never as a name (AC-SEC-SRC-04)', async () => {
    const { svc, written } = setup();
    const c = await svc.createCollection(TA, { name: 'Secret Merger Plans' });
    await svc.addDocument(TA, { collection_id: c.id, document_id: D1 });
    await svc.removeDocument(TA, { collection_id: c.id, document_id: D1 });
    await svc.updateCollection(TA, { collection_id: c.id }, { name: 'Other Secret Name' });
    await svc.deleteCollection(TA, { collection_id: c.id });
    expect(written.map((e) => e.action)).toEqual(['collection.created', 'collection.document_added', 'collection.document_removed', 'collection.updated', 'collection.deleted']);
    expect(written.every((e) => e.tenantId === TA.tenantId && e.actorId === TA.userId && e.result === 'success')).toBe(true);
    expect(JSON.stringify(written)).not.toMatch(/Secret|Merger|Plans/);
  });
  it('records a refusal with the code and the operation only (AC-SEC-SRC-04)', async () => {
    const { svc, written } = setup();
    await code(svc.getCollection(TA, { collection_id: NOPE }));
    await code(svc.createCollection(TA, { name: '' }));
    expect(written).toEqual([
      expect.objectContaining({ action: 'collection.refused', result: 'refused', detail: { code: 'COLLECTION_NOT_FOUND', operation: 'get' } }),
      expect.objectContaining({ action: 'collection.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'create' } }),
    ]);
  });
  it('refuses a body outside the contract with the field named (AC-SEC-SRC-02)', async () => {
    const { svc } = setup();
    const c = await svc.createCollection(TA, { name: 'A' });
    expect(await fieldsOf(svc.createCollection(TA, null))).toEqual(['body: send an object with a name']);
    expect(await fieldsOf(svc.createCollection(TA, {}))).toEqual(['name: give a name of 1 to 100 characters']);
    expect(await fieldsOf(svc.createCollection(TA, { name: 'x'.repeat(101) }))).toEqual(['name: give a name of 1 to 100 characters']);
    expect(await fieldsOf(svc.createCollection(TA, { name: 'a\u0000b' }))).toEqual(['name: give a name of 1 to 100 characters']);
    expect(await fieldsOf(svc.createCollection(TA, { name: 5 }))).toEqual(['name: give a name of 1 to 100 characters']);
    expect(await fieldsOf(svc.createCollection(TA, { name: 'B', description: 'x'.repeat(501) }))).toEqual(['description: give a description of at most 500 characters']);
    expect(await fieldsOf(svc.createCollection(TA, { name: 'B', owner: 'me' }))).toEqual(['owner: this field is not part of the contract']);
    expect(await fieldsOf(svc.updateCollection(TA, { collection_id: c.id }, {}))).toEqual(['body: send a name or a description to change']);
    expect(await fieldsOf(svc.updateCollection(TA, { collection_id: c.id }, { tenant_id: 'x' }))).toEqual(['tenant_id: this field is not part of the contract']);
    expect(await fieldsOf(svc.listCollections(TA, { limit: '0' }))).toEqual(['limit: give a whole number from 1 to 100']);
    expect(await fieldsOf(svc.listCollections(TA, { limit: '101' }))).toEqual(['limit: give a whole number from 1 to 100']);
    expect(await fieldsOf(svc.listCollections(TA, { sort: 'x' }))).toEqual(['sort: this field is not part of the contract']);
  });
});

describe('search limited to collections (US-SRC01-004)', () => {
  const sec = (id: string, text: string) => ({ sectionId: `s${id}`, number: null, title: null, heading: null, blocks: [{ blockId: `b${id}`, type: 'paragraph', page: 1, text, bbox: { x: 0, y: 0, width: 1, height: 1 } }] });
  function rig() {
    const { repo, svc, docs } = setup();
    const rows = new Map(['1', '2', '3'].map((n) => { const id = `${n.repeat(8)}-${n.repeat(4)}-4${n.repeat(3)}-8${n.repeat(3)}-${n.repeat(12)}`; return [id, { id, tenantId: TA.tenantId, title: `Doc ${n}`, tags: [], status: 'Completed', version: 1, contentHash: id, createdAt: new Date(`2026-12-0${n}T10:00:00Z`) }] as const; }));
    const ids = [...rows.keys()];
    const search = new FullTextSearchService({ list: async () => ({ items: [...rows.values()] }), find: async (t: string, id: string) => (rows.get(id)?.tenantId === t ? rows.get(id) : undefined) } as never,
      { getContentStructure: async (_c: unknown, p: { document_id: string }) => ({ document: { sections: [sec(p.document_id.slice(0, 1), 'The payment is due soon.')] } }) } as never, { write: async () => undefined } as never, undefined, undefined, repo);
    void svc; void docs;
    return { repo, search, ids };
  }
  it('searches only the documents of one collection or of several together (AC-SRC-18)', async () => {
    const { repo, search, ids } = rig();
    const a = await repo.create(TA.tenantId, { name: 'A', description: null, createdBy: 'u' });
    const b = await repo.create(TA.tenantId, { name: 'B', description: null, createdBy: 'u' });
    await repo.addDocument(TA.tenantId, a.id, ids[0], 'u');
    await repo.addDocument(TA.tenantId, b.id, ids[1], 'u');
    const ofDocs = async (body: Record<string, unknown>) => [...new Set((await search.searchDocuments(TA, { query: 'payment', ...body })).results.map((r) => r.documentId))].sort();
    expect(await ofDocs({})).toEqual([...ids].sort());
    expect(await ofDocs({ collection_ids: [a.id] })).toEqual([ids[0]]);
    expect(await ofDocs({ collection_ids: [a.id, b.id] })).toEqual([ids[0], ids[1]].sort());
    expect(await ofDocs({ collection_ids: [a.id], document_id: ids[1] })).toEqual([]);
    expect(await ofDocs({ collection_ids: [a.id], document_id: ids[0] })).toEqual([ids[0]]);
  });
  it('does not find a collection of another tenant or one that is not there, and refuses a wrong list (AC-SRC-18, AC-SEC-SRC-01)', async () => {
    const { repo, search } = rig();
    const o = await repo.create(OTHER.tenantId, { name: 'A', description: null, createdBy: 'u' });
    expect(await code(search.searchDocuments(TA, { query: 'payment', collection_ids: [o.id] }))).toBe('COLLECTION_NOT_FOUND');
    expect(await code(search.searchDocuments(TA, { query: 'payment', collection_ids: [NOPE] }))).toBe('COLLECTION_NOT_FOUND');
    expect(await fieldsOf(search.searchDocuments(TA, { query: 'payment', collection_ids: [] }))).toEqual(['collection_ids: give 1 to 10 identifiers of collections']);
    expect(await fieldsOf(search.searchDocuments(TA, { query: 'payment', collection_ids: ['x'] }))).toEqual(['collection_ids: give 1 to 10 identifiers of collections']);
  });
  it('an empty collection gives no results (AC-SRC-18)', async () => {
    const { repo, search } = rig();
    const a = await repo.create(TA.tenantId, { name: 'A', description: null, createdBy: 'u' });
    const r = await search.searchDocuments(TA, { query: 'payment', collection_ids: [a.id] });
    expect(r.results).toEqual([]);
    expect(r.hint).toMatch(/nothing matched/);
  });
});
