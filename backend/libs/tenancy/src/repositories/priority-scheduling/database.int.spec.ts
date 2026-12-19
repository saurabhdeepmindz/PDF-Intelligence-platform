/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database test of the scheduling records. In plain words: a job is cancelled with its open steps in one write, a finished job is untouched, and a scheduled job is not ready before its time; the database refuses a wrong lane.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @tc       TC-PIP01-009-D01
 * @subtask  ST-PIP01-009-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE } from '../../pipeline-rules';
import { PrismaPredefinedPipelinesRepository } from '../predefined-pipelines';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaPrioritySchedulingRepository } from './database';

describeWithDatabase('PrismaPrioritySchedulingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPrioritySchedulingRepository;
  let ids: string[] = [];
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000be';
  const doc = (n: number): string => `00000000-0000-4000-8000-00000a${String(n).padStart(6, '0')}`;
  const later = new Date(Date.now() + 3600_000);

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Sched ${Math.random()}`, shortCode: `S${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaPrioritySchedulingRepository(db);
    const maker = new PrismaPredefinedPipelinesRepository(db);
    const pipeline = (await maker.find(READY_MADE[0].id)) as NonNullable<Awaited<ReturnType<typeof maker.find>>>;
    const now = await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(1), doc(2)], actorId: actor, priority: 'high' }));
    const sched = await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(3)], actorId: actor, priority: 'low', runAfter: later }));
    ids = [...now, ...sched].map((j) => j.id);
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('keeps the lane and the start time of a job', async () => {
    expect(await repo.find(ids[0])).toMatchObject({ priority: 'high', runAfter: undefined });
    expect(await repo.find(ids[2])).toMatchObject({ priority: 'low', runAfter: later });
  });

  it('a scheduled job is not ready before its time and is ready after it', async () => {
    const mine = (js: { id: string }[]) => js.map((j) => j.id).filter((i) => ids.includes(i));
    expect(mine(await repo.ready(new Date(), 100000))).toEqual([ids[0], ids[1]]);
    expect(mine(await repo.ready(new Date(later.getTime() + 1000), 100000))).toEqual(ids);
  }, 60_000);

  it('cancels a queued job with its open steps in one write and leaves a finished step as it was', async () => {
    await db.jobStep.updateMany({ where: { jobId: ids[0], position: 0 }, data: { state: 'succeeded' } });
    const done = await repo.cancel(ids[0]);
    expect(done).toMatchObject({ state: 'cancelled' });
    expect(done?.finishedAt).toBeInstanceOf(Date);
    expect(done?.steps.map((s) => s.state)).toEqual(['succeeded', 'cancelled', 'cancelled']);
    expect((await repo.ready(new Date(), 100000)).map((j) => j.id)).not.toContain(ids[0]);
  }, 60_000);

  it('a cancelled or unknown job cannot be cancelled again', async () => {
    expect(await repo.cancel(ids[0])).toBeUndefined();
    expect(await repo.cancel('00000000-0000-4000-8000-00000000ffff')).toBeUndefined();
  });

  it('the database refuses a lane that does not exist', async () => {
    await expect(db.job.update({ where: { id: ids[1] }, data: { priority: 'urgent' } })).rejects.toThrow();
  });
});
