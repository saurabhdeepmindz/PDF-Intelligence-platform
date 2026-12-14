/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the golden set records. In plain words: these tests prove sets belong to their owner, names are unique per owner, a finished run and the summary on its set are saved together, and bad rows are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-011-S04
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaEvaluationQualityBenchmarksRepository } from './database';

describeWithDatabase('PrismaEvaluationQualityBenchmarksRepository', () => {
  let db: PrismaClient;
  let repo: PrismaEvaluationQualityBenchmarksRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b8';
  const P1 = '00000000-0000-4000-a000-0000000000b8';
  const items = [{ name: 'doc-1', text: 'Invoice 42 total 100 rupees.', expected: { total: 100 } }];
  const make = (scopeKey: string, name: string) => repo.inTransaction((tx) => repo.createSet(tx, { scopeKey, tenantId: scopeKey === 'platform' ? undefined : scopeKey, name, documentType: 'invoice', items, actorId: actor }));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Golden ${Math.random()}`, shortCode: `G${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaEvaluationQualityBenchmarksRepository(db);
  });
  afterAll(async () => {
    await db.goldenSet.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('keeps sets per owner, unique by name per owner ignoring case, and lists them in pages', async () => {
    const a = await make('platform', `Plat ${t1}`);
    const b = await make(t1, 'Own A');
    await make(t1, 'Own B');
    expect(a.scopeKey).toBe('platform');
    expect(await repo.nameTaken(t1, 'own a')).toBe(true);
    expect(await repo.nameTaken('platform', 'own a')).toBe(false);
    await expect(make(t1, 'Own A')).rejects.toThrow('GOLDEN_NAME_TAKEN');
    expect(await repo.countSets(t1)).toBe(2);
    const first = await repo.listSets({ scopeKey: t1, limit: 1 });
    expect(first.items).toHaveLength(1);
    expect((await repo.listSets({ scopeKey: t1, limit: 1, cursor: first.nextCursor })).items).toHaveLength(1);
    expect((await repo.findSet(b.id))?.items).toEqual(items);
  });
  it('saves a finished run and the summary on its set together, and finds the last finished run', async () => {
    const set = await make(t1, 'Own C');
    const run = await repo.inTransaction((tx) => repo.createRun(tx, { goldenSetId: set.id, scopeKey: t1, promptId: P1, requestedBy: actor }));
    expect((await repo.openRun(set.id))?.id).toBe(run.id);
    expect(await repo.lastCompletedRun(set.id)).toBeUndefined();
    const at = new Date('2026-12-14T10:00:00Z');
    await repo.inTransaction((tx) => repo.completeRun(tx, run.id, { accuracyPermille: 875, worseCount: 1, results: [{ name: 'doc-1', scorePermille: 875, answered: true, change: 'new' }], completedAt: at }));
    expect(await repo.openRun(set.id)).toBeUndefined();
    expect(await repo.lastCompletedRun(set.id)).toMatchObject({ id: run.id, accuracyPermille: 875, state: 'completed' });
    expect((await repo.findSet(set.id))?.lastRun).toEqual({ runId: run.id, accuracyPermille: 875, worseCount: 1, completedAt: at.toISOString() });
  });
  it('rolls the run back with its set summary when the transaction fails, and can fail a run', async () => {
    const set = await make(t1, 'Own D');
    const run = await repo.inTransaction((tx) => repo.createRun(tx, { goldenSetId: set.id, scopeKey: t1, model: 'm-1', providerId: P1, requestedBy: actor }));
    await expect(repo.inTransaction(async (tx) => { await repo.completeRun(tx, run.id, { accuracyPermille: 1, worseCount: 0, results: [], completedAt: new Date() }); throw new Error('stop'); })).rejects.toThrow('stop');
    expect([(await repo.findRun(run.id))?.state, (await repo.findSet(set.id))?.lastRun]).toEqual(['queued', undefined]);
    expect((await repo.inTransaction((tx) => repo.failRun(tx, run.id))).state).toBe('failed');
  });
  it('the database refuses a scope that does not match its tenant, a run with no target, a wrong state or accuracy, and removes runs with their set', async () => {
    await expect(repo.inTransaction((tx) => repo.createSet(tx, { scopeKey: 'someone', tenantId: t1, name: 'Bad', documentType: 'invoice', items, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.createSet(tx, { scopeKey: t1, name: 'Bad2', documentType: 'invoice', items, actorId: actor }))).rejects.toThrow();
    const set = await make(t1, 'Own E');
    await expect(repo.inTransaction((tx) => repo.createRun(tx, { goldenSetId: set.id, scopeKey: t1, requestedBy: actor }))).rejects.toThrow();
    const run = await repo.inTransaction((tx) => repo.createRun(tx, { goldenSetId: set.id, scopeKey: t1, model: 'm', requestedBy: actor }));
    await expect(db.goldenRun.update({ where: { id: run.id }, data: { state: 'done' } })).rejects.toThrow();
    await expect(db.goldenRun.update({ where: { id: run.id }, data: { accuracyPermille: 1001 } })).rejects.toThrow();
    await db.goldenSet.delete({ where: { id: set.id } });
    expect(await repo.findRun(run.id)).toBeUndefined();
  });
});
