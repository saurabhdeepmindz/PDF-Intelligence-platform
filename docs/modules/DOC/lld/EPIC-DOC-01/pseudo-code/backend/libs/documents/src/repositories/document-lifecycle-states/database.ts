/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The lifecycle store on the database. In plain words: every read names the tenant; a move changes the state and writes its record in one transaction or not at all; moving to Deleted marks the document removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/document-lifecycle-states/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-007-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { LifecycleState } from '../../policies/document-lifecycle-states.policy';
import type { DocumentLifecycleStatesRepository, LifecycleEvent } from './contract';

type EventRecord = { documentId: string; tenantId: string; fromState: string; toState: string; comment: string | null; actorId: string; at: Date };
const eventOf = (r: EventRecord): LifecycleEvent => ({ documentId: r.documentId, tenantId: r.tenantId, from: r.fromState as LifecycleState, to: r.toState as LifecycleState, ...(r.comment ? { comment: r.comment } : {}), actorId: r.actorId, at: r.at });

export class PrismaDocumentLifecycleStatesRepository implements DocumentLifecycleStatesRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<{ state: LifecycleState } | undefined> {
    const d = await this.db.document.findFirst({ where: { id: documentId, tenantId, deletedAt: null }, select: { lifecycleState: true } });
    return d ? { state: d.lifecycleState as LifecycleState } : undefined;
  }

  async move(tenantId: string, documentId: string, from: LifecycleState, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined> {
    return this.db.$transaction(async (tx) => {
      const now = new Date();
      const moved = await tx.document.updateMany({ where: { id: documentId, tenantId, deletedAt: null, lifecycleState: from, ...(to === 'Deleted' ? { legalHoldAt: null } : {}) }, data: { lifecycleState: to, updatedAt: now, ...(to === 'Deleted' ? { deletedAt: now } : {}) } });
      if (moved.count === 0) {
        const now = await tx.document.findFirst({ where: { id: documentId, tenantId, deletedAt: null }, select: { legalHoldAt: true } });
        if (!now) return undefined;
        throw new Error(to === 'Deleted' && now.legalHoldAt ? 'LEGAL_HOLD' : 'CONFLICT');
      }
      return eventOf(await tx.documentLifecycleEvent.create({ data: { tenantId, documentId, fromState: from, toState: to, comment: comment ?? null, actorId, at: now } }));
    });
  }

  async history(tenantId: string, documentId: string): Promise<LifecycleEvent[] | undefined> {
    if (!(await this.find(tenantId, documentId))) return undefined;
    return (await this.db.documentLifecycleEvent.findMany({ where: { tenantId, documentId }, orderBy: [{ at: 'asc' }, { id: 'asc' }] })).map(eventOf);
  }
}
