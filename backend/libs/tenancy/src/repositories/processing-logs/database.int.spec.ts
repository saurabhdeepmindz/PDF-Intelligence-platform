/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database test of the log records. In plain words: lines are added and read in order with their filters and pages, removed after the keeping time for one tenant only, and the database refuses a wrong event or result.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @tc       TC-PIP01-012-D01
 * @subtask  ST-PIP01-012-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE } from '../../pipeline-rules';
import { PrismaPredefinedPipelinesRepository } from '../predefined-pipelines';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaProcessingLogsRepository } from './database';

describeWithDatabase('PrismaProcessingLogsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaProcessingLogsRepository;
  let t1: string;
  let jobId: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c0';

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Logs ${Math.random()}`, shortCode: `L${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaProcessingLogsRepository(db);
    const maker = new PrismaPredefinedPipelinesRepository(db);
    const pipeline = (await maker.find(READY_MADE[0].id)) as NonNullable<Awaited<ReturnType<typeof maker.find>>>;
    jobId = (await maker.inTransaction((tx) => maker.createJobs(tx, { tenantId: t1, pipeline, documentIds: ['00000000-0000-4000-8000-00000b000001'], actorId: actor })))[0].id;
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('adds lines and reads them oldest first with step, times, result and error', async () => {
    const at = new Date('2026-12-14T09:00:00Z');
    await repo.add({ jobId, tenantId: t1, position: 0, step: 'validate', event: 'step.finished', result: 'ok', startedAt: at, finishedAt: new Date(at.getTime() + 1000) });
    await repo.add({ jobId, tenantId: t1, position: 1, step: 'extract', event: 'step.failed', result: 'failed', errorCode: 'STEP_ERROR', attempt: 1 });
    const page = await repo.list({ jobId, limit: 10 });
    expect(page.items.map((l) => [l.step, l.result, l.errorCode, l.attempt])).toEqual([['validate', 'ok', undefined, undefined], ['extract', 'failed', 'STEP_ERROR', 1]]);
    expect(page.items[0]).toMatchObject({ startedAt: at, finishedAt: new Date('2026-12-14T09:00:01Z') });
  });

  it('filters by step and result and pages with a cursor; a wrong cursor is refused', async () => {
    expect((await repo.list({ jobId, step: 'extract', limit: 10 })).items).toHaveLength(1);
    expect((await repo.list({ jobId, result: 'ok', limit: 10 })).items).toHaveLength(1);
    const a = await repo.list({ jobId, limit: 1 });
    const b = await repo.list({ jobId, limit: 1, cursor: a.nextCursor });
    expect(a.items[0].step).toBe('validate');
    expect(b.items[0].step).toBe('extract');
    expect(b.nextCursor).toBeUndefined();
    await expect(repo.list({ jobId, limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });

  it('removes only the lines of the tenant that are older than the moment given', async () => {
    expect(await repo.purge({ tenantId: '00000000-0000-4000-8000-00000000ffff', before: new Date(Date.now() + 60_000) })).toBe(0);
    expect(await repo.purge({ tenantId: t1, before: new Date(Date.now() - 3600_000) })).toBe(0);
    expect(await repo.purge({ tenantId: t1, before: new Date(Date.now() + 60_000) })).toBe(2);
    expect((await repo.list({ jobId, limit: 10 })).items).toEqual([]);
  });

  it('the database refuses an unknown event, an unknown result and an attempt below 1; the lines go with the job', async () => {
    const base = { jobId, tenantId: t1, event: 'step.finished', result: 'ok' };
    await expect(db.jobLog.create({ data: { ...base, event: 'job.exploded' } })).rejects.toThrow();
    await expect(db.jobLog.create({ data: { ...base, result: 'maybe' } })).rejects.toThrow();
    await expect(db.jobLog.create({ data: { ...base, attempt: 0 } })).rejects.toThrow();
    await repo.add({ jobId, tenantId: t1, event: 'job.queued', result: 'info' });
    await db.job.delete({ where: { id: jobId } });
    expect(await db.jobLog.count({ where: { jobId } })).toBe(0);
  });
});
