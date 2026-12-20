/**
 * @file    in-memory-retention.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * A stand-in for the retention store in tests. In plain words: it keeps holds in memory and behaves like the database version, including the removal of a purged document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-008-BE-03
 */


import type { DueDocument, HoldRow, RetentionLegalHoldRepository } from '../repositories/retention-legal-hold';
import type { InMemoryDocuments } from './in-memory-documents';

export interface HoldFact { by: string; reason?: string; at: Date }

export class InMemoryRetention implements RetentionLegalHoldRepository {
  /** Shared with the lifecycle stand-in so that a delete sees the hold. */
  constructor(private readonly docs: InMemoryDocuments, readonly holds: Map<string, HoldFact> = new Map()) {}

  private live(tenantId: string, id: string) {
    return this.docs.rows.find((x) => x.id === id && x.tenantId === tenantId && !this.docs.removed.has(id));
  }
  private row(id: string): HoldRow {
    const h = this.holds.get(id);
    return { documentId: id, held: !!h, ...(h?.reason ? { reason: h.reason } : {}), ...(h ? { by: h.by, at: h.at } : {}) };
  }

  async place(tenantId: string, documentId: string, by: string, reason: string | undefined, at: Date) {
    if (!this.live(tenantId, documentId)) return undefined;
    const changed = !this.holds.has(documentId);
    if (changed) this.holds.set(documentId, { by, reason, at });
    return { row: this.row(documentId), changed };
  }

  async release(tenantId: string, documentId: string) {
    if (!this.live(tenantId, documentId)) return undefined;
    const changed = this.holds.delete(documentId);
    return { row: this.row(documentId), changed };
  }

  async due(tenantId: string, storedOnOrBefore: Date, limit: number): Promise<DueDocument[]> {
    return this.docs.rows
      .filter((x) => x.tenantId === tenantId && x.createdAt <= storedOnOrBefore && !this.holds.has(x.id))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)).slice(0, limit)
      .map((x) => ({ id: x.id, title: x.title, createdAt: x.createdAt, storageKeys: [x.storageKey, ...(x.repairedStorageKey ? [x.repairedStorageKey] : [])] }));
  }

  async purge(tenantId: string, documentId: string): Promise<boolean> {
    const i = this.docs.rows.findIndex((x) => x.id === documentId && x.tenantId === tenantId);
    if (i < 0 || this.holds.has(documentId)) return false;
    this.docs.rows.splice(i, 1);
    return true;
  }
}
