/**
 * @file    memory-collections.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * A store of collections in memory for tests. In plain words: it keeps the rules of the database store (a name once per tenant in any letter case, a tenant sees only its own) so that services can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-18
 * @contract none
 * @subtask  ST-SRC01-004-BE-03
 */


import type { CollectionRow, CollectionsRepository, Member } from '../repositories/search-collections';

export const uuid = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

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
