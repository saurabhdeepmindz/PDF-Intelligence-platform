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


import type { PrismaClient } from '@pdf/db';
import type { JobCounts } from '../../processing-analytics-rules';
import type { DayFigures, ProcessingAnalyticsRepository, StepFigures, Window } from './contract';

const EMPTY = (): JobCounts => ({ queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 0 });
const BATCH = 5000;
const STATES = new Set(Object.keys(EMPTY()));

/**
 * PrismaProcessingAnalyticsRepository
 * In plain words: nothing is written here; counts are worked out by the database and the averages are added up in batches, so no query is built from text.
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
    const where = { state: 'succeeded', startedAt: { not: null }, finishedAt: { not: null }, createdAt: { gte: w.from, lt: w.to }, ...(w.tenantId ? { tenantId: w.tenantId } : {}) };
    let sum = 0;
    let n = 0;
    let after: string | undefined;
    for (;;) {
      const rows = await this.db.job.findMany({ where, select: { id: true, startedAt: true, finishedAt: true }, orderBy: { id: 'asc' }, take: BATCH, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
      for (const r of rows) { sum += (r.finishedAt as Date).getTime() - (r.startedAt as Date).getTime(); n += 1; }
      if (rows.length < BATCH) break;
      after = rows[rows.length - 1].id;
    }
    return n > 0 ? sum / n / 1000 : null;
  }

  async stepFigures(w: Window): Promise<StepFigures[]> {
    const job = { createdAt: { gte: w.from, lt: w.to }, ...(w.tenantId ? { tenantId: w.tenantId } : {}) };
    const seen = await this.db.jobStep.groupBy({ by: ['step', 'state'], where: { job }, _count: { _all: true }, _min: { position: true } });
    const steps = new Map<string, { runs: number; failed: number; position: number; sum: number; done: number }>();
    for (const r of seen) {
      const f = steps.get(r.step) ?? { runs: 0, failed: 0, position: Number.MAX_SAFE_INTEGER, sum: 0, done: 0 };
      f.runs += r._count._all;
      if (r.state === 'failed') f.failed += r._count._all;
      f.position = Math.min(f.position, r._min.position ?? f.position);
      steps.set(r.step, f);
    }
    let after: string | undefined;
    for (;;) {
      const rows = await this.db.jobStep.findMany({ where: { state: 'succeeded', startedAt: { not: null }, finishedAt: { not: null }, job }, select: { id: true, step: true, startedAt: true, finishedAt: true }, orderBy: { id: 'asc' }, take: BATCH, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
      for (const r of rows) { const f = steps.get(r.step); if (f) { f.sum += (r.finishedAt as Date).getTime() - (r.startedAt as Date).getTime(); f.done += 1; } }
      if (rows.length < BATCH) break;
      after = rows[rows.length - 1].id;
    }
    return [...steps].sort((x, y) => x[1].position - y[1].position || x[0].localeCompare(y[0])).map(([step, f]) => ({ step, runs: f.runs, failed: f.failed, avgSeconds: f.done > 0 ? f.sum / f.done / 1000 : null }));
  }

  async dayFigures(w: Window): Promise<DayFigures[]> {
    const rows = await this.db.job.groupBy({ by: ['createdAt', 'state'], where: { createdAt: { gte: w.from, lt: w.to }, ...(w.tenantId ? { tenantId: w.tenantId } : {}) }, _count: { _all: true } });
    const days = new Map<string, JobCounts>();
    for (const r of rows) {
      const day = r.createdAt.toISOString().slice(0, 10);
      const c = days.get(day) ?? EMPTY();
      if (STATES.has(r.state)) c[r.state as keyof JobCounts] += r._count._all;
      days.set(day, c);
    }
    return [...days].sort((x, y) => x[0].localeCompare(y[0])).map(([day, counts]) => ({ day, counts }));
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }
}
