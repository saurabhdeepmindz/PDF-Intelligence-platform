/**
 * @file    database.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Database implementation of the processing analytics. In plain words: reads only; counts and averages are worked out by the database; the tenant filter is always a bound value.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/processing-analytics/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { JobCounts } from '../../processing-analytics-rules';
import type { DayFigures, ProcessingAnalyticsRepository, StepFigures, Window } from './contract';

const EMPTY = (): JobCounts => ({ queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 0 });
const STATES = new Set(Object.keys(EMPTY()));

/**
 * PrismaProcessingAnalyticsRepository
 * In plain words: nothing is written here; every value in a query is a bound parameter.
 *
 * @story    US-AUD01-005
 * @subtask  ST-AUD01-005-BE-03
 */
export class PrismaProcessingAnalyticsRepository implements ProcessingAnalyticsRepository {
  constructor(private readonly db: PrismaClient) {}

  async jobCounts(w: Window): Promise<JobCounts> {
    const rows = await this.db.job.groupBy({ by: ['state'], where: { createdAt: { gte: w.from, lt: w.to }, ...(w.tenantId ? { tenantId: w.tenantId } : {}) }, _count: { _all: true } });
    const out = EMPTY();
    for (const r of rows) if (STATES.has(r.state)) out[r.state as keyof JobCounts] = r._count._all;
    return out;
  }

  async avgJobSeconds(w: Window): Promise<number | null> {
    const rows = await this.db.$queryRaw<{ avg: number | null }[]>(Prisma.sql`
      SELECT AVG(EXTRACT(EPOCH FROM (finished_at - started_at)))::float8 AS avg FROM jobs
      WHERE state = 'succeeded' AND started_at IS NOT NULL AND finished_at IS NOT NULL AND created_at >= ${w.from} AND created_at < ${w.to} ${this.tenant(w, false)}`);
    return rows[0]?.avg ?? null;
  }

  async stepFigures(w: Window): Promise<StepFigures[]> {
    const rows = await this.db.$queryRaw<{ step: string; runs: number; failed: number; avg: number | null }[]>(Prisma.sql`
      SELECT s.step AS step, COUNT(*)::int AS runs, (COUNT(*) FILTER (WHERE s.state = 'failed'))::int AS failed,
             (AVG(EXTRACT(EPOCH FROM (s.finished_at - s.started_at))) FILTER (WHERE s.state = 'succeeded' AND s.started_at IS NOT NULL AND s.finished_at IS NOT NULL))::float8 AS avg
      FROM job_steps s JOIN jobs j ON j.id = s.job_id
      WHERE j.created_at >= ${w.from} AND j.created_at < ${w.to} ${this.tenant(w, true)}
      GROUP BY s.step ORDER BY MIN(s.position), s.step`);
    return rows.map((r) => ({ step: r.step, runs: r.runs, failed: r.failed, avgSeconds: r.avg }));
  }

  async dayFigures(w: Window): Promise<DayFigures[]> {
    const rows = await this.db.$queryRaw<{ day: string; state: string; n: number }[]>(Prisma.sql`
      SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, state, COUNT(*)::int AS n FROM jobs
      WHERE created_at >= ${w.from} AND created_at < ${w.to} ${this.tenant(w, false)}
      GROUP BY 1, 2 ORDER BY 1`);
    const days = new Map<string, JobCounts>();
    for (const r of rows) {
      const c = days.get(r.day) ?? EMPTY();
      if (STATES.has(r.state)) c[r.state as keyof JobCounts] = r.n;
      days.set(r.day, c);
    }
    return [...days].map(([day, counts]) => ({ day, counts }));
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }

  private tenant(w: Window, joined: boolean): Prisma.Sql {
    if (!w.tenantId) return Prisma.empty;
    return joined ? Prisma.sql`AND j.tenant_id = ${w.tenantId}::uuid` : Prisma.sql`AND tenant_id = ${w.tenantId}::uuid`;
  }
}
