/**
 * @file    contract.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Contract of the health records. In plain words: the questions the health view asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/libs/admin-console-api/src/repositories/health-status-view/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-03
 */


import type { HealthAlert, WorkCounts } from '../../health-rules';

export interface Snapshot extends WorkCounts { id: string; takenAt: Date; tenantId?: string; alerts: HealthAlert[] }
export type NewSnapshot = Omit<Snapshot, 'id'>;

export interface HealthStatusViewRepository {
  /** Counts of jobs for the whole platform, or for one tenant. */
  counts(o: { tenantId?: string; now: Date }): Promise<WorkCounts>;
  /** The tenants that have waiting or running jobs. */
  tenantsWithWork(): Promise<string[]>;
  /** True when the database answers. */
  ping(): Promise<boolean>;
  saveSnapshot(s: NewSnapshot): Promise<void>;
  /** Newest first; `tenantId` empty means the platform rows. */
  history(o: { tenantId?: string; limit: number }): Promise<Snapshot[]>;
  /** Removes the rows taken before `before`; returns how many. */
  purge(before: Date): Promise<number>;
}
