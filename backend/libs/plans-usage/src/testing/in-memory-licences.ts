/**
 * @file    in-memory-licences.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test stand-in of the licence records. In plain words: the same questions answered from a map in memory.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-03
 */


import type { LicenceManagementRepository, LicencePage, LicenceRecord, LicenceToSave, LicencesTx } from '../repositories/licence-management-on-premise';

export class InMemoryLicences implements LicenceManagementRepository {
  rows = new Map<string, LicenceRecord>();
  now: () => Date = () => new Date();
  async inTransaction<T>(work: (tx: LicencesTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'licences-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(id: string): Promise<LicenceRecord | undefined> { return this.rows.get(id); }
  async digestUsedElsewhere(keyDigest: string, exceptId: string): Promise<boolean> { return [...this.rows.values()].some((r) => r.keyDigest === keyDigest && r.id !== exceptId); }
  async save(_tx: LicencesTx, l: LicenceToSave): Promise<LicenceRecord> {
    const cur = this.rows.get(l.id);
    const row: LicenceRecord = { id: l.id, keyDigest: l.keyDigest, customer: l.customer, features: l.features, limits: l.limits, issuedAt: l.issuedAt, expiresAt: l.expiresAt, activatedAt: this.now(), version: (cur?.version ?? 0) + 1 };
    this.rows.set(l.id, row);
    return row;
  }
  async list(o: { limit: number; cursor?: string }): Promise<LicencePage> {
    const all = await this.all();
    const start = o.cursor ? all.findIndex((r) => r.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async all(): Promise<LicenceRecord[]> { return [...this.rows.values()].sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime() || a.id.localeCompare(b.id)); }
}
