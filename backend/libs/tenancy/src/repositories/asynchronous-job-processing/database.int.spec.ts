/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database test of the job records. In plain words: jobs are read newest first with their steps, one tenant or all, filtered and paged; the database refuses a negative try count.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @tc       TC-PIP01-007-D01
 * @subtask  ST-PIP01-007-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE } from '../../pipeline-rules';
import { PrismaPredefinedPipelinesRepository } from '../predefined-pipelines';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaAsynchronousJobProcessingRepository } from './database';

describeWithDatabase('PrismaAsynchronousJobProcessingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaAsynchronousJobProcessingRepository;
  let t1: string;
  let t2: string;
  let ids: string[] = [];
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000bc';
  const doc = (n: number): string => `00000000-0000-4000-8000-0000000e${String(n).padStart(4, '0')}`;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Jobs ${Math.random()}`, shortCode: `J${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t2 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Jobs ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaAsynchronousJobProcessingRepository(db);
    const maker = new PrismaPredefinedPipelinesRepository(db);
    const pipeline = (await maker.find(READY_MADE[1].id)) as NonNullable<Awaited<ReturnType<typeof maker.find>>>;
    const a = await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(1), doc(2), doc(3)], actorId: actor }));
    const b = await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t2, pipeline, documentIds: [doc(4)], actorId: actor }));
    ids = [...a, ...b].map((j) => j.id);
    await db.job.update({ where: { id: a[0].id }, data: { state: 'failed' } });
    await db.jobStep.updateMany({ where: { jobId: a[0].id, position: 0 }, data: { state: 'succeeded', attempts: 1 } });
    await db.jobStep.updateMany({ where: { jobId: a[0].id, position: 1 }, data: { state: 'failed', attempts: 3, errorCode: 'STEP_TIMEOUT' } });
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('reads one tenant only, or all tenants when no tenant is named', async () => {
    expect((await repo.list({ filter: { tenantId: t1 }, limit: 50 })).items).toHaveLength(3);
    expect((await repo.list({ filter: { tenantId: t2 }, limit: 50 })).items).toHaveLength(1);
    const all = (await repo.list({ filter: {}, limit: 100 })).items.map((j) => j.id);
    expect(ids.every((i) => all.includes(i))).toBe(true);
  });

  it('shows steps in order with attempts and the error code, and the pipeline name', async () => {
    const failed = (await repo.list({ filter: { tenantId: t1, state: 'failed' }, limit: 5 })).items;
    expect(failed).toHaveLength(1);
    expect(failed[0]).toMatchObject({ pipelineName: 'scanned', pipelineVersion: 1, state: 'failed' });
    expect(failed[0].steps.map((s) => [s.step, s.state, s.attempts, s.errorCode])).toEqual([['validate', 'succeeded', 1, undefined], ['ocr', 'failed', 3, 'STEP_TIMEOUT'], ['extract', 'queued', 0, undefined], ['structure', 'queued', 0, undefined]]);
    expect((await repo.find(failed[0].id))?.steps).toHaveLength(4);
    expect(await repo.find('00000000-0000-4000-8000-00000000ffff')).toBeUndefined();
  });

  it('filters by document and pages with a cursor', async () => {
    expect((await repo.list({ filter: { tenantId: t1, documentId: doc(2) }, limit: 5 })).items).toHaveLength(1);
    const a = await repo.list({ filter: { tenantId: t1 }, limit: 2 });
    const b = await repo.list({ filter: { tenantId: t1 }, limit: 2, cursor: a.nextCursor });
    expect(a.items).toHaveLength(2);
    expect(b.items).toHaveLength(1);
    expect(b.nextCursor).toBeUndefined();
    expect(new Set([...a.items, ...b.items].map((j) => j.id)).size).toBe(3);
    await expect(repo.list({ filter: {}, limit: 3, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });

  it('the database refuses a negative number of tries', async () => {
    await expect(db.jobStep.updateMany({ where: { jobId: ids[0] }, data: { attempts: -1 } })).rejects.toThrow();
  });
});
