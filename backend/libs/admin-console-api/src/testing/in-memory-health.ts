/**
 * @file    in-memory-health.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Test stand-in of the health records. In plain words: the same questions answered from lists in memory, so the rules can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-03
 */


import type { WorkCounts } from '../health-rules';
import type { HealthStatusViewRepository, NewSnapshot, Snapshot } from '../repositories/health-status-view';

const ZERO: WorkCounts = { queued: 0, running: 0, completed1h: 0, failed1h: 0, oldestWaitSeconds: 0 };
export class InMemoryHealth implements HealthStatusViewRepository {
  platform: WorkCounts = { ...ZERO };
  byTenant: Record<string, WorkCounts> = {};
  up = true;
  snapshots: Snapshot[] = [];
  private n = 0;
  async counts(o: { tenantId?: string }): Promise<WorkCounts> { return o.tenantId ? (this.byTenant[o.tenantId] ?? { ...ZERO }) : this.platform; }
  async tenantsWithWork(): Promise<string[]> { return Object.entries(this.byTenant).filter(([, c]) => c.queued + c.running > 0).map(([id]) => id); }
  async ping(): Promise<boolean> { return this.up; }
  async saveSnapshot(s: NewSnapshot): Promise<void> { this.snapshots.push({ ...s, id: `00000000-0000-4000-9300-${String(++this.n).padStart(12, '0')}` }); }
  async history(o: { tenantId?: string; limit: number }): Promise<Snapshot[]> {
    return this.snapshots.filter((s) => s.tenantId === o.tenantId).sort((a, b) => b.takenAt.getTime() - a.takenAt.getTime()).slice(0, o.limit);
  }
  async purge(before: Date): Promise<number> {
    const keep = this.snapshots.filter((s) => s.takenAt.getTime() >= before.getTime());
    const gone = this.snapshots.length - keep.length;
    this.snapshots = keep;
    return gone;
  }
}
