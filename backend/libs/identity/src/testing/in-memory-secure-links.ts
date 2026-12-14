/**
 * @file    in-memory-secure-links.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * An in-memory secure link record for tests. In plain words: behaves like the database repository, including rollback on failure.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-03
 */

import type { LinkTx, SecureLinkRecord, SecureLinkToSave, SecureLinksRepository } from '../repositories/secure-links';

export class InMemorySecureLinks implements SecureLinksRepository {
  rows = new Map<string, SecureLinkRecord>();
  private n = 0;
  async inTransaction<T>(work: (tx: LinkTx) => Promise<T>): Promise<T> {
    const before = new Map([...this.rows].map(([k, v]) => [k, { ...v }]));
    try { return await work({ kind: 'link-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async save(_tx: LinkTx, i: SecureLinkToSave): Promise<SecureLinkRecord> {
    this.n += 1;
    const r: SecureLinkRecord = { id: `00000000-0000-4000-8000-0000000003${String(this.n).padStart(2, '0')}`, ...i, useCount: 0, createdAt: new Date() };
    this.rows.set(r.id, r);
    return { ...r };
  }
  async find(tenantId: string, id: string): Promise<SecureLinkRecord | undefined> { const r = this.rows.get(id); return r && r.tenantId === tenantId ? { ...r } : undefined; }
  async noteUse(_tx: LinkTx, tenantId: string, id: string): Promise<void> { const r = this.rows.get(id); if (r && r.tenantId === tenantId) r.useCount += 1; }
  async cancel(_tx: LinkTx, tenantId: string, id: string, at: Date): Promise<boolean> {
    const r = this.rows.get(id);
    if (!r || r.tenantId !== tenantId || r.cancelledAt) return false;
    r.cancelledAt = at;
    return true;
  }
}
