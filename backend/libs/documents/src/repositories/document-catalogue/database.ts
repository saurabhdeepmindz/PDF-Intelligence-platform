/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The catalogue store on the database. In plain words: every read names the tenant, removed documents are left out, the search looks in title, file name, description, reference and owner, and the page continues from the last row seen.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/document-catalogue/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import { SORTS, encodeCursor } from '../../catalogue-rules';
import type { CatalogueQuery } from '../../catalogue-rules';
import { documentRow } from '../single-file-upload/database';
import type { CataloguePage, DocumentCatalogueRepository } from './contract';

export class PrismaDocumentCatalogueRepository implements DocumentCatalogueRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(tenantId: string, q: CatalogueQuery): Promise<CataloguePage> {
    const { field, dir } = SORTS[q.sort];
    const op = dir === 'desc' ? 'lt' : 'gt';
    const search = q.q ? { OR: (['title', 'originalName', 'description', 'externalRef', 'owner'] as const).map((f) => ({ [f]: { contains: q.q, mode: 'insensitive' as const } })) } : {};
    const after = q.cursor ? { OR: [{ [field]: { [op]: field === 'createdAt' ? new Date(q.cursor.v as string) : q.cursor.v } }, { [field]: field === 'createdAt' ? new Date(q.cursor.v as string) : q.cursor.v, id: { [op]: q.cursor.id } }] } : {};
    const where = { tenantId, deletedAt: null, ...(q.status ? { status: q.status } : {}), ...(q.tag ? { tags: { has: q.tag } } : {}), AND: [search, after] } as Prisma.DocumentWhereInput;
    const rows = await this.db.document.findMany({ where, orderBy: [{ [field]: dir }, { id: dir }] as Prisma.DocumentOrderByWithRelationInput[], take: q.limit + 1 });
    const items = rows.slice(0, q.limit).map(documentRow);
    const last = items[items.length - 1];
    const v = last ? (field === 'createdAt' ? last.createdAt.toISOString() : (last[field] as string | number)) : undefined;
    return { items, nextCursor: rows.length > q.limit && last && v !== undefined ? encodeCursor(q.sort, v, last.id) : undefined };
  }
}
