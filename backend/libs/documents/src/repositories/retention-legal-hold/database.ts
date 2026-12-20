/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The retention store on the database. In plain words: every read names the tenant; a hold is placed or released in one statement; a purge removes a document only while no hold stands, in the same statement.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/retention-legal-hold/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-008-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { DueDocument, HoldRow, RetentionLegalHoldRepository } from './contract';

type HoldRecord = { id: string; legalHoldAt: Date | null; legalHoldBy: string | null; legalHoldReason: string | null };
const rowOf = (d: HoldRecord): HoldRow => ({ documentId: d.id, held: d.legalHoldAt !== null, ...(d.legalHoldReason ? { reason: d.legalHoldReason } : {}), ...(d.legalHoldBy ? { by: d.legalHoldBy } : {}), ...(d.legalHoldAt ? { at: d.legalHoldAt } : {}) });
const SHOWN = { id: true, legalHoldAt: true, legalHoldBy: true, legalHoldReason: true } as const;

export class PrismaRetentionLegalHoldRepository implements RetentionLegalHoldRepository {
  constructor(private readonly db: PrismaClient) {}

  private read(tenantId: string, id: string): Promise<HoldRecord | null> {
    return this.db.document.findFirst({ where: { id, tenantId, deletedAt: null }, select: SHOWN });
  }

  async place(tenantId: string, documentId: string, by: string, reason: string | undefined, at: Date): Promise<{ row: HoldRow; changed: boolean } | undefined> {
    const done = await this.db.document.updateMany({ where: { id: documentId, tenantId, deletedAt: null, legalHoldAt: null }, data: { legalHoldAt: at, legalHoldBy: by, legalHoldReason: reason ?? null } });
    const now = await this.read(tenantId, documentId);
    return now ? { row: rowOf(now), changed: done.count === 1 } : undefined;
  }

  async release(tenantId: string, documentId: string): Promise<{ row: HoldRow; changed: boolean } | undefined> {
    const done = await this.db.document.updateMany({ where: { id: documentId, tenantId, deletedAt: null, legalHoldAt: { not: null } }, data: { legalHoldAt: null, legalHoldBy: null, legalHoldReason: null } });
    const now = await this.read(tenantId, documentId);
    return now ? { row: rowOf(now), changed: done.count === 1 } : undefined;
  }

  async due(tenantId: string, storedOnOrBefore: Date, limit: number): Promise<DueDocument[]> {
    const rows = await this.db.document.findMany({
      where: { tenantId, createdAt: { lte: storedOnOrBefore }, legalHoldAt: null }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: limit,
      select: { id: true, title: true, createdAt: true, storageKey: true, repairedStorageKey: true, versions: { select: { storageKey: true, repairedStorageKey: true } } },
    });
    return rows.map((r) => ({ id: r.id, title: r.title, createdAt: r.createdAt, storageKeys: [...new Set([r.storageKey, r.repairedStorageKey, ...r.versions.flatMap((v) => [v.storageKey, v.repairedStorageKey])].filter((k): k is string => !!k))] }));
  }

  async purge(tenantId: string, documentId: string): Promise<boolean> {
    return (await this.db.document.deleteMany({ where: { id: documentId, tenantId, legalHoldAt: null } })).count === 1;
  }
}
