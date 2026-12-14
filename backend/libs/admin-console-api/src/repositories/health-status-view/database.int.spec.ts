/**
 * @file    database.int.spec.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Tests of the health records on a real database. In plain words: counts come from the jobs table, points are saved, read newest first and removed when old.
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


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { READY_MADE } from '../../../../tenancy/src/pipeline-rules';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaPredefinedPipelinesRepository } from '../../../../tenancy/src/repositories/predefined-pipelines';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaHealthStatusViewRepository } from './database';

describeWithDatabase('PrismaHealthStatusViewRepository', () => {
  let db: PrismaClient;
  let repo: PrismaHealthStatusViewRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c1';
  const now = new Date('2026-12-14T10:00:00Z');

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Health ${Math.random()}`, shortCode: `H${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaHealthStatusViewRepository(db);
    const maker = new PrismaPredefinedPipelinesRepository(db);
    const pipeline = (await maker.find(READY_MADE[0].id)) as NonNullable<Awaited<ReturnType<typeof maker.find>>>;
    const ids = (await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: ['00000000-0000-4000-8000-00000c000001', '00000000-0000-4000-8000-00000c000002', '00000000-0000-4000-8000-00000c000003'], actorId: actor }))).map((j) => j.id);
    await db.job.update({ where: { id: ids[0] }, data: { createdAt: new Date(now.getTime() - 120_000) } });
    await db.job.update({ where: { id: ids[1] }, data: { state: 'succeeded', finishedAt: new Date(now.getTime() - 600_000) } });
    await db.job.update({ where: { id: ids[2] }, data: { state: 'failed', finishedAt: new Date(now.getTime() - 7_200_000) } });
  });
  afterAll(async () => {
    await db.healthSnapshot.deleteMany({ where: { tenantId: t1 } });
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('counts the jobs of one tenant: waiting with the oldest wait, finished and failed in the last hour only', async () => {
    expect(await repo.counts({ tenantId: t1, now })).toEqual({ queued: 1, running: 0, completed1h: 1, failed1h: 0, oldestWaitSeconds: 120 });
  });
  it('lists the tenants that have work and answers a ping', async () => {
    expect(await repo.tenantsWithWork()).toContain(t1);
    expect(await repo.ping()).toBe(true);
  });
  it('saves points, reads them newest first and removes the old ones', async () => {
    const at = (m: number) => new Date(now.getTime() - m * 60_000);
    const point = { queued: 1, running: 0, completed1h: 0, failed1h: 0, oldestWaitSeconds: 0, tenantId: t1, alerts: [{ code: 'QUEUE_DEEP', severity: 'warning' as const, message: 'x' }] };
    await repo.saveSnapshot({ ...point, takenAt: at(10) });
    await repo.saveSnapshot({ ...point, takenAt: at(5), alerts: [] });
    await repo.saveSnapshot({ ...point, takenAt: at(60 * 24 * 9) });
    const h = await repo.history({ tenantId: t1, limit: 10 });
    expect(h.map((p) => p.takenAt.getTime())).toEqual([at(5).getTime(), at(10).getTime(), at(60 * 24 * 9).getTime()]);
    expect(h[1].alerts[0].code).toBe('QUEUE_DEEP');
    expect(await repo.purge(new Date(now.getTime() - 7 * 86_400_000))).toBeGreaterThanOrEqual(1);
    expect((await repo.history({ tenantId: t1, limit: 10 }))).toHaveLength(2);
  });
});
