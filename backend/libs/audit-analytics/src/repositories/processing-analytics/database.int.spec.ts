/**
 * @file    database.int.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the processing analytics on a real database. In plain words: jobs and steps are counted for the month and tenant asked for, and the averages come out right.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaProcessingAnalyticsRepository } from './database';

describeWithDatabase('PrismaProcessingAnalyticsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaProcessingAnalyticsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c7';
  const pipelineId = '00000000-0000-4000-8100-000000000001';
  const D = (day: number, h = 10, min = 0, sec = 0) => new Date(Date.UTC(2026, 10, day, h, min, sec));
  const window = { from: new Date('2026-11-01T00:00:00Z'), to: new Date('2026-12-01T00:00:00Z') };

  async function job(tenantId: string, state: string, createdAt: Date, took?: number, steps: [string, string, number?][] = []) {
    const startedAt = took === undefined ? null : createdAt;
    const finishedAt = took === undefined ? null : new Date(createdAt.getTime() + took * 1000);
    const j = await db.job.create({ data: { tenantId, pipelineId, pipelineVersion: 1, documentId: crypto.randomUUID(), state, requestedBy: actor, createdAt, startedAt, finishedAt } });
    for (const [i, [step, st, secs]] of steps.entries()) {
      await db.jobStep.create({ data: { jobId: j.id, position: i + 1, step, state: st, startedAt: secs === undefined ? null : createdAt, finishedAt: secs === undefined ? null : new Date(createdAt.getTime() + secs * 1000) } });
    }
  }

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Proc ${n} ${Math.random()}`, shortCode: `P${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaProcessingAnalyticsRepository(db);
    await job(t1, 'succeeded', D(1), 10, [['validate', 'succeeded', 2], ['extract', 'succeeded', 8]]);
    await job(t1, 'succeeded', D(1, 12), 20, [['validate', 'succeeded', 4], ['extract', 'succeeded', 16]]);
    await job(t1, 'failed', D(2), 5, [['validate', 'succeeded', 1], ['extract', 'failed', 4]]);
    await job(t1, 'queued', D(3), undefined, [['validate', 'queued'], ['extract', 'queued']]);
    await job(t1, 'succeeded', new Date('2026-10-31T23:59:59Z'), 100);   // outside the month
    await job(t1, 'succeeded', new Date('2026-12-01T00:00:00Z'), 100);   // outside the month
    await job(t2, 'cancelled', D(1));
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('counts the jobs of the month by state, for one tenant or for all', async () => {
    expect(await repo.jobCounts({ ...window, tenantId: t1 })).toEqual({ queued: 1, running: 0, succeeded: 2, failed: 1, cancelled: 0 });
    expect(await repo.jobCounts({ ...window, tenantId: t2 })).toEqual({ queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 1 });
    const all = await repo.jobCounts(window);
    expect(all.succeeded).toBeGreaterThanOrEqual(2);
  });
  it('averages the time of the jobs that succeeded, and gives none when there are none', async () => {
    expect(await repo.avgJobSeconds({ ...window, tenantId: t1 })).toBeCloseTo(15, 5);
    expect(await repo.avgJobSeconds({ ...window, tenantId: t2 })).toBeNull();
  });
  it('gives the figures of each step in pipeline order', async () => {
    expect(await repo.stepFigures({ ...window, tenantId: t1 })).toEqual([
      { step: 'validate', runs: 4, failed: 0, avgSeconds: expect.closeTo(7 / 3, 5) },
      { step: 'extract', runs: 4, failed: 1, avgSeconds: expect.closeTo(12, 5) },
    ]);
    expect(await repo.stepFigures({ ...window, tenantId: t2 })).toEqual([]);
  });
  it('gives the figures of each day, oldest first', async () => {
    const days = await repo.dayFigures({ ...window, tenantId: t1 });
    expect(days.map((d) => d.day)).toEqual(['2026-11-01', '2026-11-02', '2026-11-03']);
    expect(days[0].counts.succeeded).toBe(2);
    expect(days[1].counts.failed).toBe(1);
    expect(days[2].counts.queued).toBe(1);
  });
  it('treats a tenant identifier as a value, never as part of the query', async () => {
    await expect(repo.jobCounts({ ...window, tenantId: "x'; DROP TABLE jobs;--" })).rejects.toThrow();
    expect(await db.job.count()).toBeGreaterThan(0);
  });
  it('knows whether a tenant exists', async () => {
    expect(await repo.tenantExists(t1)).toBe(true);
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
});
