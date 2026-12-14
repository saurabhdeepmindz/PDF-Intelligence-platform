/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database test of the retry records. In plain words: tries are counted, a step and its job are failed together, and only a failed job is put back in the queue, keeping finished steps.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @tc       TC-PIP01-008-D01
 * @subtask  ST-PIP01-008-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE } from '../../pipeline-rules';
import { PrismaPredefinedPipelinesRepository } from '../predefined-pipelines';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaErrorHandlingRetryRepository } from './database';

describeWithDatabase('PrismaErrorHandlingRetryRepository', () => {
  let db: PrismaClient;
  let repo: PrismaErrorHandlingRetryRepository;
  let jobId: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000bd';
  const doc = (n: number): string => `00000000-0000-4000-8000-0000000f${String(n).padStart(4, '0')}`;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Retry ${Math.random()}`, shortCode: `Y${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaErrorHandlingRetryRepository(db);
    const maker = new PrismaPredefinedPipelinesRepository(db);
    const pipeline = (await maker.find(READY_MADE[1].id)) as NonNullable<Awaited<ReturnType<typeof maker.find>>>;
    jobId = (await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(1)], actorId: actor })))[0].id;
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('counts the tries of a step and keeps the error code; an unknown step has no count', async () => {
    expect(await repo.bumpAttempt({ jobId, position: 1, errorCode: 'STEP_TIMEOUT' })).toBe(1);
    expect(await repo.bumpAttempt({ jobId, position: 1, errorCode: 'STEP_ERROR' })).toBe(2);
    expect(await repo.bumpAttempt({ jobId, position: 99, errorCode: 'STEP_ERROR' })).toBeUndefined();
    expect((await repo.find(jobId))?.steps[1]).toMatchObject({ attempts: 2, errorCode: 'STEP_ERROR' });
  });

  it('a retry puts the step back in the queue and leaves the job as it is', async () => {
    await repo.settle({ jobId, position: 1, outcome: 'retry' });
    expect((await repo.find(jobId))?.steps[1].state).toBe('queued');
    expect((await repo.find(jobId))?.state).toBe('queued');
  });

  it('a final failure fails the step and the job together, with a finish time', async () => {
    await db.jobStep.updateMany({ where: { jobId, position: 0 }, data: { state: 'succeeded', attempts: 1 } });
    await repo.settle({ jobId, position: 1, outcome: 'failed' });
    const j = await repo.find(jobId);
    expect(j).toMatchObject({ state: 'failed' });
    expect(j?.finishedAt).toBeInstanceOf(Date);
    expect(j?.steps.map((s) => s.state)).toEqual(['succeeded', 'failed', 'queued', 'queued']);
  });

  it('puts a failed job back from the failed step: finished steps stay, tries and error codes are cleared; a second reset finds no failed job', async () => {
    const again = await repo.resetForRerun(jobId);
    expect(again).toMatchObject({ state: 'queued', finishedAt: undefined });
    expect(again?.steps.map((s) => [s.state, s.attempts, s.errorCode])).toEqual([['succeeded', 1, undefined], ['queued', 0, undefined], ['queued', 0, undefined], ['queued', 0, undefined]]);
    expect(await repo.resetForRerun(jobId)).toBeUndefined();
    expect(await repo.resetForRerun('00000000-0000-4000-8000-00000000ffff')).toBeUndefined();
  });
});
