/**
 * @file    database.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Database implementation of the quota records. In plain words: one row per tenant; saving replaces it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/quotas-limits/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { Overrides } from '../../quota-rules';
import type { QuotaRecord, QuotasLimitsRepository, QuotasTx } from './contract';

interface Handle extends QuotasTx { client: Prisma.TransactionClient }

/**
 * PrismaQuotasLimitsRepository
 * In plain words: the tenant of the row is always named by the caller of the service, never taken from the body.
 *
 * @story    US-USG01-005
 * @subtask  ST-USG01-005-BE-03
 */
export class PrismaQuotasLimitsRepository implements QuotasLimitsRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: QuotasTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'quotas-tx', client } as Handle));
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }

  async find(tenantId: string, tx?: QuotasTx): Promise<QuotaRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).tenantQuota.findUnique({ where: { tenantId } });
    return row ? { tenantId: row.tenantId, overrides: row.overrides as Overrides, updatedAt: row.updatedAt } : undefined;
  }

  async save(tx: QuotasTx, o: { tenantId: string; overrides: Overrides; actorId: string }): Promise<QuotaRecord> {
    const row = await (tx as Handle).client.tenantQuota.upsert({ where: { tenantId: o.tenantId }, create: { tenantId: o.tenantId, overrides: o.overrides as object, updatedBy: o.actorId }, update: { overrides: o.overrides as object, updatedBy: o.actorId, updatedAt: new Date() } });
    return { tenantId: row.tenantId, overrides: row.overrides as Overrides, updatedAt: row.updatedAt };
  }
}
