/**
 * @file    in-memory-bin.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * A stand-in for the recycle-bin store in tests. In plain words: it reads the deleted documents from the lifecycle stand-in and brings them back like the database version does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-009-BE-03
 */


import type { LifecycleState } from '../policies/document-lifecycle-states.policy';
import type { LifecycleEvent } from '../repositories/document-lifecycle-states';
import type { DueDocument } from '../repositories/retention-legal-hold';
import type { BinnedDocument, SoftDeleteRestoreRepository } from '../repositories/soft-delete-restore';
import type { InMemoryDocuments } from './in-memory-documents';
import type { InMemoryLifecycle } from './in-memory-lifecycle';

export class InMemoryBin implements SoftDeleteRestoreRepository {
  constructor(private readonly docs: InMemoryDocuments, private readonly life: InMemoryLifecycle, private readonly holds: Map<string, unknown> = new Map()) {}

  private all(tenantId: string): BinnedDocument[] {
    return this.docs.rows.filter((x) => x.tenantId === tenantId && this.docs.removed.has(x.id)).map((x) => {
      const e = [...this.life.events].reverse().find((v) => v.documentId === x.id && v.to === 'Deleted');
      return { id: x.id, title: x.title, deletedAt: e?.at ?? x.updatedAt, before: e?.from };
    }).sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
  }

  async binned(tenantId: string, limit: number): Promise<BinnedDocument[]> { return this.all(tenantId).slice(0, limit); }
  async find(tenantId: string, documentId: string): Promise<BinnedDocument | undefined> { return this.all(tenantId).find((x) => x.id === documentId); }

  async restore(tenantId: string, documentId: string, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined> {
    if (!this.all(tenantId).some((x) => x.id === documentId)) return undefined;
    this.docs.removed.delete(documentId);
    this.life.states.set(documentId, to);
    const event: LifecycleEvent = { documentId, tenantId, from: 'Deleted', to, comment: comment ?? 'Restored from the recycle bin', actorId, at: new Date() };
    this.life.events.push(event);
    return event;
  }

  async expired(tenantId: string, deletedOnOrBefore: Date, limit: number): Promise<DueDocument[]> {
    return this.all(tenantId).filter((x) => x.deletedAt <= deletedOnOrBefore && !this.holds.has(x.id)).slice(0, limit).map((x) => {
      const r = this.docs.rows.find((d) => d.id === x.id)!;
      return { id: x.id, title: x.title, createdAt: r.createdAt, storageKeys: [r.storageKey] };
    });
  }
}
