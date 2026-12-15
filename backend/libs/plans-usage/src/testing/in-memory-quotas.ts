/**
 * @file    in-memory-quotas.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test stand-in of the quota records. In plain words: the same questions answered from a map in memory.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-03
 */


import type { QuotaRecord, QuotasLimitsRepository, QuotasTx } from '../repositories/quotas-limits';
import type { Overrides } from '../quota-rules';

export class InMemoryQuotas implements QuotasLimitsRepository {
  tenants = new Set<string>();
  rows = new Map<string, QuotaRecord>();
  now: () => Date = () => new Date();
  failSave = false;
  async inTransaction<T>(work: (tx: QuotasTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'quotas-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async tenantExists(tenantId: string): Promise<boolean> { return this.tenants.has(tenantId); }
  async find(tenantId: string): Promise<QuotaRecord | undefined> { return this.rows.get(tenantId); }
  async save(_tx: QuotasTx, o: { tenantId: string; overrides: Overrides }): Promise<QuotaRecord> {
    if (this.failSave) throw new Error('DISK_FULL');
    const row = { tenantId: o.tenantId, overrides: o.overrides, updatedAt: this.now() };
    this.rows.set(o.tenantId, row);
    return row;
  }
}
