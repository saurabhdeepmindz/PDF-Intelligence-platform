/**
 * @file    database.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The store of comparisons in PostgreSQL. In plain words: the only code that touches the table of comparisons; the tenant is on every row and in every question.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/repositories/document-comparisons/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-04
 * @contract none
 * @subtask  ST-CMP01-001-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { ComparisonRow, ComparisonsRepository, NewComparison } from './contract';

type Data = { id: string; tenantId: string; documentId: string; fromVersion: number; toVersion: number; options: unknown; stats: unknown; changes: unknown; sections: unknown; summary: unknown; carried: unknown; visual: unknown; createdBy: string; createdAt: Date };
const rowOf = (r: Data): ComparisonRow => ({ id: r.id, tenantId: r.tenantId, documentId: r.documentId, fromVersion: r.fromVersion, toVersion: r.toVersion, options: r.options as ComparisonRow['options'], stats: r.stats as ComparisonRow['stats'], changes: r.changes as ComparisonRow['changes'], sections: r.sections as ComparisonRow['sections'], summary: (r.summary as ComparisonRow['summary']) ?? null, carried: (r.carried as ComparisonRow['carried']) ?? [], visual: (r.visual as ComparisonRow['visual']) ?? null, createdBy: r.createdBy, createdAt: r.createdAt });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class PrismaComparisonsRepository implements ComparisonsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: NewComparison): Promise<ComparisonRow> {
    return rowOf(await this.db.documentComparison.create({ data: { tenantId: row.tenantId, documentId: row.documentId, fromVersion: row.fromVersion, toVersion: row.toVersion, options: row.options as Prisma.InputJsonValue, stats: row.stats as unknown as Prisma.InputJsonValue, changes: row.changes as unknown as Prisma.InputJsonValue, sections: row.sections as unknown as Prisma.InputJsonValue, carried: row.carried as unknown as Prisma.InputJsonValue, ...(row.visual ? { visual: row.visual as unknown as Prisma.InputJsonValue } : {}), ...(row.summary ? { summary: row.summary as unknown as Prisma.InputJsonValue } : {}), createdBy: row.createdBy } }));
  }

  async find(tenantId: string, documentId: string, id: string): Promise<ComparisonRow | undefined> {
    if (!UUID.test(id) || !UUID.test(documentId)) return undefined;
    const r = await this.db.documentComparison.findFirst({ where: { id, tenantId, documentId } });
    return r ? rowOf(r) : undefined;
  }
}
