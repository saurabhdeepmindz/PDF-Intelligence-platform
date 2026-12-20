/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The recycle-bin store on the database. In plain words: every read names the tenant; a deleted document keeps its row, so a restore only clears the delete mark and writes its record, both in one transaction or not at all.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/soft-delete-restore/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-009-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { LifecycleState } from '../../policies/document-lifecycle-states.policy';
import { LIFECYCLE_STATES } from '../../policies/document-lifecycle-states.policy';
import type { LifecycleEvent } from '../document-lifecycle-states';
import type { BinnedDocument, SoftDeleteRestoreRepository } from './contract';
import type { DueDocument } from '../retention-legal-hold';

const known = (s: string | undefined): LifecycleState | undefined => LIFECYCLE_STATES.find((x) => x === s);

export class PrismaSoftDeleteRestoreRepository implements SoftDeleteRestoreRepository {
  constructor(private readonly db: PrismaClient) {}

  /** The state a document had when it was deleted: the `from` of its latest move to Deleted. */
  private async before(tenantId: string, documentId: string): Promise<LifecycleState | undefined> {
    const e = await this.db.documentLifecycleEvent.findFirst({ where: { tenantId, documentId, toState: 'Deleted' }, orderBy: [{ at: 'desc' }, { id: 'desc' }], select: { fromState: true } });
    return known(e?.fromState);
  }

  async binned(tenantId: string, limit: number): Promise<BinnedDocument[]> {
    const rows = await this.db.document.findMany({ where: { tenantId, deletedAt: { not: null } }, orderBy: [{ deletedAt: 'desc' }, { id: 'asc' }], take: limit, select: { id: true, title: true, deletedAt: true } });
    return Promise.all(rows.map(async (r) => ({ id: r.id, title: r.title, deletedAt: r.deletedAt as Date, before: await this.before(tenantId, r.id) })));
  }

  async find(tenantId: string, documentId: string): Promise<BinnedDocument | undefined> {
    const r = await this.db.document.findFirst({ where: { id: documentId, tenantId, deletedAt: { not: null } }, select: { id: true, title: true, deletedAt: true } });
    return r ? { id: r.id, title: r.title, deletedAt: r.deletedAt as Date, before: await this.before(tenantId, r.id) } : undefined;
  }

  async restore(tenantId: string, documentId: string, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined> {
    return this.db.$transaction(async (tx) => {
      const now = new Date();
      const done = await tx.document.updateMany({ where: { id: documentId, tenantId, deletedAt: { not: null } }, data: { deletedAt: null, lifecycleState: to, updatedAt: now } });
      if (done.count === 0) return undefined;
      const e = await tx.documentLifecycleEvent.create({ data: { tenantId, documentId, fromState: 'Deleted', toState: to, comment: comment ?? 'Restored from the recycle bin', actorId, at: now } });
      return { documentId, tenantId, from: 'Deleted' as const, to, comment: e.comment ?? undefined, actorId, at: e.at };
    });
  }

  async expired(tenantId: string, deletedOnOrBefore: Date, limit: number): Promise<DueDocument[]> {
    const rows = await this.db.document.findMany({
      where: { tenantId, deletedAt: { not: null, lte: deletedOnOrBefore }, legalHoldAt: null }, orderBy: [{ deletedAt: 'asc' }, { id: 'asc' }], take: limit,
      select: { id: true, title: true, createdAt: true, storageKey: true, repairedStorageKey: true, versions: { select: { storageKey: true, repairedStorageKey: true } } },
    });
    return rows.map((r) => ({ id: r.id, title: r.title, createdAt: r.createdAt, storageKeys: [...new Set([r.storageKey, r.repairedStorageKey, ...r.versions.flatMap((v) => [v.storageKey, v.repairedStorageKey])].filter((k): k is string => !!k))] }));
  }
}
