/**
 * @file    database.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Database implementation of the usage records. In plain words: a record for a source that was already counted is skipped by the database itself; the totals are added up by the database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/usage-metering/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { METRICS, PEAK_METRICS } from '../../metering-rules';
import type { Metric, SourceType, Totals } from '../../metering-rules';
import type { UsageEntry, UsageMeteringRepository } from './contract';

/**
 * PrismaUsageMeteringRepository
 * In plain words: only counts and source names are kept; no document text, no file names.
 *
 * @story    US-USG01-004
 * @subtask  ST-USG01-004-BE-03
 */
export class PrismaUsageMeteringRepository implements UsageMeteringRepository {
  constructor(private readonly db: PrismaClient) {}

  async add(e: UsageEntry): Promise<boolean> {
    const made = await this.db.usageRecord.createMany({ data: [{ tenantId: e.tenantId, metric: e.metric, quantity: e.quantity, sourceType: e.sourceType, sourceId: e.sourceId, occurredAt: e.occurredAt }], skipDuplicates: true });
    return made.count === 1;
  }

  async totals(o: { tenantId?: string; from: Date; to: Date }): Promise<Totals> {
    // One row for each tenant and measure, so that the platform total of a level (storage) is the sum of the peaks of the tenants.
    const rows = await this.db.usageRecord.groupBy({ by: ['tenantId', 'metric'], where: { ...(o.tenantId ? { tenantId: o.tenantId } : {}), occurredAt: { gte: o.from, lt: o.to } }, _sum: { quantity: true }, _max: { quantity: true } });
    const out: Totals = {};
    for (const r of rows) {
      const m = r.metric as Metric;
      if (METRICS.includes(m)) out[m] = (out[m] ?? 0) + ((PEAK_METRICS.includes(m) ? r._max.quantity : r._sum.quantity) ?? 0);
    }
    return out;
  }

  async breakdown(o: { tenantId: string; from: Date; to: Date }): Promise<Partial<Record<Metric, Partial<Record<SourceType, number>>>>> {
    const rows = await this.db.usageRecord.groupBy({ by: ['metric', 'sourceType'], where: { tenantId: o.tenantId, occurredAt: { gte: o.from, lt: o.to } }, _sum: { quantity: true } });
    const out: Partial<Record<Metric, Partial<Record<SourceType, number>>>> = {};
    for (const r of rows) {
      const m = r.metric as Metric;
      if (METRICS.includes(m) && !PEAK_METRICS.includes(m)) out[m] = { ...(out[m] ?? {}), [r.sourceType as SourceType]: r._sum.quantity ?? 0 };
    }
    return out;
  }

  async tenantsWithRecords(o: { from: Date; to: Date }): Promise<string[]> {
    return (await this.db.usageRecord.findMany({ where: { occurredAt: { gte: o.from, lt: o.to } }, distinct: ['tenantId'], select: { tenantId: true }, orderBy: { tenantId: 'asc' } })).map((r) => r.tenantId);
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }

  async countRecords(o: { tenantId: string; from: Date; to: Date }): Promise<number> {
    return this.db.usageRecord.count({ where: { tenantId: o.tenantId, occurredAt: { gte: o.from, lt: o.to } } });
  }
}
