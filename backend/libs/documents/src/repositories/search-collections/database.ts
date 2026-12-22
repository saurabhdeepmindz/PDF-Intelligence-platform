/**
 * @file    database.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The database side of the collections. In plain words: the only code that touches PostgreSQL for collections, always with the tenant in the question.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/repositories/search-collections/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19
 * @contract none
 * @subtask  ST-SRC01-004-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { CollectionAfter, CollectionRow, CollectionsRepository, Member } from './contract';

type Data = { id: string; tenantId: string; name: string; description: string | null; createdBy: string; createdAt: Date; updatedAt: Date; _count?: { documents: number } };
const rowOf = (r: Data): CollectionRow => ({ id: r.id, tenantId: r.tenantId, name: r.name, description: r.description, documentCount: r._count?.documents ?? 0, createdBy: r.createdBy, createdAt: r.createdAt, updatedAt: r.updatedAt });
const memberOf = (m: { documentId: string; addedBy: string; addedAt: Date }): Member => ({ documentId: m.documentId, addedBy: m.addedBy, addedAt: m.addedAt });
const key = (name: string): string => name.trim().toLowerCase();
const taken = (e: unknown): boolean => e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
const WITH_COUNT = { _count: { select: { documents: true } } } as const;

export class PrismaCollectionsRepository implements CollectionsRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(tenantId: string, input: { name: string; description: string | null; createdBy: string }): Promise<CollectionRow> {
    try {
      return rowOf(await this.db.searchCollection.create({ data: { tenantId, name: input.name, nameKey: key(input.name), description: input.description, createdBy: input.createdBy }, include: WITH_COUNT }));
    } catch (e) {
      if (taken(e)) throw new Error('COLLECTION_NAME_TAKEN');
      throw e;
    }
  }

  async list(tenantId: string, limit: number, after?: CollectionAfter): Promise<CollectionRow[]> {
    const rows = await this.db.searchCollection.findMany({
      where: { tenantId, ...(after ? { OR: [{ nameKey: { gt: key(after.name) } }, { nameKey: key(after.name), id: { gt: after.id } }] } : {}) },
      orderBy: [{ nameKey: 'asc' }, { id: 'asc' }], take: limit, include: WITH_COUNT,
    });
    return rows.map(rowOf);
  }

  count(tenantId: string): Promise<number> { return this.db.searchCollection.count({ where: { tenantId } }); }

  async find(tenantId: string, id: string): Promise<CollectionRow | undefined> {
    const r = await this.db.searchCollection.findFirst({ where: { id, tenantId }, include: WITH_COUNT });
    return r ? rowOf(r) : undefined;
  }

  async update(tenantId: string, id: string, change: { name?: string; description?: string | null }): Promise<CollectionRow | undefined> {
    try {
      const done = await this.db.searchCollection.updateMany({ where: { id, tenantId }, data: { ...(change.name !== undefined ? { name: change.name, nameKey: key(change.name) } : {}), ...(change.description !== undefined ? { description: change.description } : {}), updatedAt: new Date() } });
      return done.count === 0 ? undefined : this.find(tenantId, id);
    } catch (e) {
      if (taken(e)) throw new Error('COLLECTION_NAME_TAKEN');
      throw e;
    }
  }

  async remove(tenantId: string, id: string): Promise<boolean> { return (await this.db.searchCollection.deleteMany({ where: { id, tenantId } })).count > 0; }

  async addDocument(tenantId: string, id: string, documentId: string, addedBy: string): Promise<{ added: boolean; member: Member } | undefined> {
    return this.db.$transaction(async (tx) => {
      if (!(await tx.searchCollection.findFirst({ where: { id, tenantId }, select: { id: true } }))) return undefined;
      const known = await tx.searchCollectionDocument.findUnique({ where: { collectionId_documentId: { collectionId: id, documentId } } });
      if (known) return { added: false, member: memberOf(known) };
      return { added: true, member: memberOf(await tx.searchCollectionDocument.create({ data: { collectionId: id, documentId, tenantId, addedBy } })) };
    });
  }

  async removeDocument(tenantId: string, id: string, documentId: string): Promise<boolean | undefined> {
    if (!(await this.db.searchCollection.findFirst({ where: { id, tenantId }, select: { id: true } }))) return undefined;
    return (await this.db.searchCollectionDocument.deleteMany({ where: { collectionId: id, documentId, tenantId } })).count > 0;
  }

  async members(tenantId: string, id: string, limit: number): Promise<Member[]> {
    return (await this.db.searchCollectionDocument.findMany({ where: { collectionId: id, tenantId }, orderBy: [{ addedAt: 'asc' }, { documentId: 'asc' }], take: limit })).map(memberOf);
  }

  async documentsOf(tenantId: string, ids: readonly string[]): Promise<{ found: string[]; documentIds: string[] }> {
    const found = await this.db.searchCollection.findMany({ where: { tenantId, id: { in: [...ids] } }, select: { id: true } });
    const docs = await this.db.searchCollectionDocument.findMany({ where: { tenantId, collectionId: { in: found.map((f) => f.id) } }, select: { documentId: true }, distinct: ['documentId'] });
    return { found: found.map((f) => f.id), documentIds: docs.map((d) => d.documentId) };
  }
}
