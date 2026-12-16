/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database tests of the pipeline and job records. In plain words: these tests prove the six ready-made pipelines exist, that a tenant sees them and its own only, that a run makes jobs and steps together or not at all, and that the database refuses a bad state or a ready-made pipeline of a tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @tc       TC-PIP01-005-S04
 * @subtask  ST-PIP01-005-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE, plain } from '../../pipeline-rules';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaPredefinedPipelinesRepository } from './database';

describeWithDatabase('PrismaPredefinedPipelinesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPredefinedPipelinesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ba';
  const doc = (n: number): string => `00000000-0000-4000-8000-0000000d${String(n).padStart(4, '0')}`;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Pipe ${Math.random()}`, shortCode: `P${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t2 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Pipe ${Math.random()}`, shortCode: `Q${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaPredefinedPipelinesRepository(db);
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { requestedBy: actor } });
    await db.pipeline.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('the six ready-made pipelines are in the database as the rules file says', async () => {
    const rows = await db.pipeline.findMany({ where: { predefined: true }, orderBy: { name: 'asc' } });
    expect(rows.map((r) => ({ id: r.id, name: r.name, steps: r.steps, scope: r.scopeKey }))).toEqual([...READY_MADE].sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({ id: p.id, name: p.name, steps: plain(p.steps), scope: 'platform' })));
  });

  it('lists the ready-made pipelines first and then the tenant own, and nobody else\'s', async () => {
    const mine = await db.pipeline.create({ data: { scopeKey: t1, tenantId: t1, name: 'mine', description: 'A copy.', steps: plain(['validate', 'extract']) as never, createdBy: actor } });
    await db.pipeline.create({ data: { scopeKey: t2, tenantId: t2, name: 'theirs', description: 'A copy.', steps: plain(['validate', 'extract']) as never, createdBy: actor } });
    const page = await repo.list({ tenantId: t1, limit: 100 });
    const names = page.items.map((p) => p.name);
    expect(names.slice(0, 6)).toEqual(['extract-only', 'reviewed', 'scanned', 'scanned-extract-only', 'scanned-reviewed', 'standard']);
    expect(names).toContain('mine');
    expect(names).not.toContain('theirs');
    expect((await repo.list({ limit: 100 })).items.map((p) => p.name)).not.toContain('mine');
    expect((await repo.find(mine.id))?.scopeKey).toBe(t1);
  });

  it('pages with a cursor', async () => {
    const a = await repo.list({ tenantId: t1, limit: 3 });
    const b = await repo.list({ tenantId: t1, limit: 3, cursor: a.nextCursor });
    expect(a.items).toHaveLength(3);
    expect(b.items[0].name).not.toBe(a.items[0].name);
    await expect(repo.list({ limit: 3, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });

  it('makes one job with its steps for each document in one transaction', async () => {
    const pipeline = (await repo.find(READY_MADE[1].id)) as NonNullable<Awaited<ReturnType<typeof repo.find>>>;
    const jobs = await repo.inTransaction((tx) => repo.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(1), doc(2)], actorId: actor }));
    expect(jobs).toHaveLength(2);
    expect(jobs[0]).toMatchObject({ tenantId: t1, pipelineVersion: 1, state: 'queued', steps: [{ position: 0, step: 'validate' }, { position: 1, step: 'ocr' }, { position: 2, step: 'extract' }, { position: 3, step: 'structure' }] });
    expect(await db.jobStep.count({ where: { jobId: { in: jobs.map((j) => j.id) } } })).toBe(8);
  });

  it('undoes every job and step when a later step of the transaction fails', async () => {
    const before = await db.job.count({ where: { requestedBy: actor } });
    const pipeline = (await repo.find(READY_MADE[0].id)) as NonNullable<Awaited<ReturnType<typeof repo.find>>>;
    await expect(repo.inTransaction(async (tx) => { await repo.createJobs(tx, { tenantId: t1, pipeline, documentIds: [doc(3), doc(4)], actorId: actor }); throw new Error('LATER_STEP_FAILED'); })).rejects.toThrow('LATER_STEP_FAILED');
    expect(await db.job.count({ where: { requestedBy: actor } })).toBe(before);
  });

  it('the database refuses a ready-made pipeline of a tenant, a scope that does not match its tenant, an empty chain, a bad job state and a repeated pipeline name', async () => {
    const base = { description: 'x', steps: plain(['validate']) as never };
    await expect(db.pipeline.create({ data: { ...base, scopeKey: t1, tenantId: t1, name: 'fake-ready', predefined: true } })).rejects.toThrow();
    await expect(db.pipeline.create({ data: { ...base, scopeKey: 'someone', tenantId: t1, name: 'odd' } })).rejects.toThrow();
    await expect(db.pipeline.create({ data: { ...base, steps: [], scopeKey: t1, tenantId: t1, name: 'empty' } })).rejects.toThrow();
    await expect(db.pipeline.create({ data: { ...base, scopeKey: t1, tenantId: t1, name: 'mine' } })).rejects.toThrow();
    const job = await db.job.findFirstOrThrow({ where: { requestedBy: actor } });
    await expect(db.job.update({ where: { id: job.id }, data: { state: 'paused' } })).rejects.toThrow();
  });
});
