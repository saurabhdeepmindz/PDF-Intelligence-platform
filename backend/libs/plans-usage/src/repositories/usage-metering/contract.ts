/**
 * @file    contract.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Contract of the usage records. In plain words: what the metering asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/usage-metering/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-03
 */


import type { Metric, SourceType, Totals } from '../../metering-rules';

export interface UsageEntry { tenantId: string; metric: Metric; quantity: number; sourceType: SourceType; sourceId: string; occurredAt: Date }

export interface UsageMeteringRepository {
  /** Stores a record; returns false when the same source was counted before for this tenant and measure. */
  add(entry: UsageEntry): Promise<boolean>;
  /** Added-up use of the period (the peak for storage), for one tenant or for the whole platform. */
  totals(o: { tenantId?: string; from: Date; to: Date }): Promise<Totals>;
  /** Added-up use of the period by the kind of its source (documents from jobs or from uploads, and so on); storage is a level and is not broken down. */
  breakdown(o: { tenantId: string; from: Date; to: Date }): Promise<Partial<Record<Metric, Partial<Record<SourceType, number>>>>>;
  /** The tenants that have at least one record in the period. */
  tenantsWithRecords(o: { from: Date; to: Date }): Promise<string[]>;
  tenantExists(tenantId: string): Promise<boolean>;
  /** How many records a tenant has in a period. */
  countRecords(o: { tenantId: string; from: Date; to: Date }): Promise<number>;
}
