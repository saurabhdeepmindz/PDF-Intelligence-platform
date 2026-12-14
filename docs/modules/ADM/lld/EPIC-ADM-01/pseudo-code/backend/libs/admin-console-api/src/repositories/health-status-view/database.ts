/**
 * @file    database.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Database implementation of the health records. In plain words: counts jobs with plain queries, keeps the recent points and removes the old ones.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/libs/admin-console-api/src/repositories/health-status-view/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { HealthAlert, WorkCounts } from '../../health-rules';
import type { HealthStatusViewRepository, NewSnapshot, Snapshot } from './contract';

/**
 * PrismaHealthStatusViewRepository
 * In plain words: only counts and dates are read; no document text and no names of people.
 *
 * @story    US-ADM01-009
 * @subtask  ST-ADM01-009-BE-03
 */
export class PrismaHealthStatusViewRepository implements HealthStatusViewRepository {
  constructor(private readonly db: PrismaClient) {}

  async counts(o: { tenantId?: string; now: Date }): Promise<WorkCounts> {
    const where = o.tenantId ? { tenantId: o.tenantId } : {};
    const hourAgo = new Date(o.now.getTime() - 3_600_000);
    const [queued, running, completed1h, failed1h, oldest] = await Promise.all([
      this.db.job.count({ where: { ...where, state: 'queued' } }),
      this.db.job.count({ where: { ...where, state: 'running' } }),
      this.db.job.count({ where: { ...where, state: 'succeeded', finishedAt: { gte: hourAgo } } }),
      this.db.job.count({ where: { ...where, state: 'failed', finishedAt: { gte: hourAgo } } }),
      this.db.job.findFirst({ where: { ...where, state: 'queued' }, orderBy: { createdAt: 'asc' }, select: { createdAt: true } }),
    ]);
    return { queued, running, completed1h, failed1h, oldestWaitSeconds: oldest ? Math.max(0, Math.floor((o.now.getTime() - oldest.createdAt.getTime()) / 1000)) : 0 };
  }

  async tenantsWithWork(): Promise<string[]> {
    const rows = await this.db.job.findMany({ where: { state: { in: ['queued', 'running'] } }, distinct: ['tenantId'], select: { tenantId: true } });
    return rows.map((r) => r.tenantId);
  }

  async ping(): Promise<boolean> {
    try { await this.db.$queryRaw`SELECT 1`; return true; } catch { return false; }
  }

  async saveSnapshot(s: NewSnapshot): Promise<void> {
    await this.db.healthSnapshot.create({ data: { takenAt: s.takenAt, tenantId: s.tenantId ?? null, queued: s.queued, running: s.running, completed1h: s.completed1h, failed1h: s.failed1h, oldestWaitSeconds: s.oldestWaitSeconds, alerts: s.alerts as unknown as object } });
  }

  async history(o: { tenantId?: string; limit: number }): Promise<Snapshot[]> {
    const rows = await this.db.healthSnapshot.findMany({ where: { tenantId: o.tenantId ?? null }, orderBy: [{ takenAt: 'desc' }, { id: 'desc' }], take: o.limit });
    return rows.map((r) => ({ id: r.id, takenAt: r.takenAt, tenantId: r.tenantId ?? undefined, queued: r.queued, running: r.running, completed1h: r.completed1h, failed1h: r.failed1h, oldestWaitSeconds: r.oldestWaitSeconds, alerts: r.alerts as unknown as HealthAlert[] }));
  }

  async purge(before: Date): Promise<number> {
    return (await this.db.healthSnapshot.deleteMany({ where: { takenAt: { lt: before } } })).count;
  }
}
