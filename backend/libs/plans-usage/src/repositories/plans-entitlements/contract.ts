/**
 * @file    contract.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Contract of the plan records. In plain words: the questions the plan service asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/plans-entitlements/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-03
 */


import type { Limits, PlanSettings } from '../../plan-rules';

export interface PlansTx { readonly kind: 'plans-tx' }
export interface PlanRecord { id: string; code: string; name: string; features: string[]; limits: Limits; status: string; pending?: Partial<PlanSettings>; pendingFrom?: Date; createdAt: Date; updatedAt: Date }
export interface PlanToCreate { code: string; name: string; features: string[]; limits: Limits; actorId: string }
export interface PlanUpdate { name?: string; features?: string[]; limits?: Limits; status?: string; pending?: Partial<PlanSettings> | null; pendingFrom?: Date | null; actorId: string }
export interface PlanPage { items: PlanRecord[]; nextCursor?: string }

export interface PlansEntitlementsRepository {
  inTransaction<T>(work: (tx: PlansTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: PlansTx): Promise<PlanRecord | undefined>;
  list(o: { limit: number; cursor?: string }): Promise<PlanPage>;
  /** Every active plan (for finding the plan a feature needs). */
  allActive(): Promise<PlanRecord[]>;
  codeTaken(code: string, tx?: PlansTx): Promise<boolean>;
  count(tx?: PlansTx): Promise<number>;
  create(tx: PlansTx, input: PlanToCreate): Promise<PlanRecord>;
  update(tx: PlansTx, id: string, change: PlanUpdate): Promise<PlanRecord | undefined>;
  /** How many tenants stand on each plan. */
  tenantCounts(planIds: string[]): Promise<Record<string, number>>;
  /** The plan of a tenant. */
  planOf(tenantId: string): Promise<string | undefined>;
}
