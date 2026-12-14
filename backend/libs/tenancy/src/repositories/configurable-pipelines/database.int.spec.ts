/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database tests of the tenant pipelines. In plain words: these tests prove a copy is made for its tenant, a name counts without capital letters, a change succeeds only at the version that was read, and a ready-made pipeline cannot be changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @tc       TC-PIP01-006-S04
 * @subtask  ST-PIP01-006-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { READY_MADE, plain } from '../../pipeline-rules';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaConfigurablePipelinesRepository } from './database';

describeWithDatabase('PrismaConfigurablePipelinesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaConfigurablePipelinesRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000bb';
  const base = (name: string) => ({ tenantId: t1, name, description: 'A copy.', steps: plain(['validate', 'extract']), copyOf: READY_MADE[0].id, actorId: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Cfg ${Math.random()}`, shortCode: `C${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaConfigurablePipelinesRepository(db);
  });
  afterAll(async () => {
    await db.pipeline.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('makes a copy for its tenant at version 1 that remembers its source', async () => {
    const made = await repo.inTransaction((tx) => repo.create(tx, base('copy-one')));
    expect(made).toMatchObject({ scopeKey: t1, name: 'copy-one', version: 1, predefined: false, copyOf: READY_MADE[0].id, steps: plain(['validate', 'extract']) });
    expect((await repo.find(made.id))?.name).toBe('copy-one');
    expect(await repo.countOwn(t1)).toBeGreaterThanOrEqual(1);
  });

  it('knows a name is used without regard to capital letters, and not against itself', async () => {
    const made = await repo.inTransaction((tx) => repo.create(tx, base('Copy-Two')));
    expect(await repo.nameTaken(t1, 'copy-two')).toBe(true);
    expect(await repo.nameTaken(t1, 'copy-two', made.id)).toBe(false);
    expect(await repo.nameTaken(t1, 'copy-three')).toBe(false);
  });

  it('changes a pipeline only at the version that was read', async () => {
    const made = await repo.inTransaction((tx) => repo.create(tx, base('copy-four')));
    const steps = plain(['validate', 'ocr', 'extract']);
    const a = await repo.inTransaction((tx) => repo.update(tx, made.id, 1, { steps, version: 2, actorId: actor }));
    expect(a).toMatchObject({ version: 2, steps });
    const late = await repo.inTransaction((tx) => repo.update(tx, made.id, 1, { name: 'late', version: 2, actorId: actor }));
    expect(late).toBeUndefined();
    expect((await repo.find(made.id))?.name).toBe('copy-four');
    const b = await repo.inTransaction((tx) => repo.update(tx, made.id, 2, { name: 'copy-four-renamed', version: 2, actorId: actor }));
    expect(b).toMatchObject({ name: 'copy-four-renamed', version: 2, steps });
  });

  it('never changes a ready-made pipeline', async () => {
    const r = await repo.inTransaction((tx) => repo.update(tx, READY_MADE[0].id, 1, { name: 'hacked', version: 2, actorId: actor }));
    expect(r).toBeUndefined();
    expect((await repo.find(READY_MADE[0].id))?.name).toBe('standard');
  });

  it('undoes a copy when a later step of the transaction fails; the database refuses a repeated name', async () => {
    await expect(repo.inTransaction(async (tx) => { await repo.create(tx, base('copy-five')); throw new Error('LATER_STEP_FAILED'); })).rejects.toThrow('LATER_STEP_FAILED');
    expect(await repo.nameTaken(t1, 'copy-five')).toBe(false);
    await repo.inTransaction((tx) => repo.create(tx, base('copy-six')));
    await expect(repo.inTransaction((tx) => repo.create(tx, base('copy-six')))).rejects.toThrow();
  });
});
