/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the reused-result records. In plain words: these tests prove an entry belongs to one tenant, a new save restarts it, hits are counted, expired entries are removed and bad rows are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-010-S04
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaCachingRepository } from './database';

describeWithDatabase('PrismaCachingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaCachingRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b7';
  const KEY = 'a'.repeat(64);
  const later = (ms: number) => new Date(Date.now() + ms);

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const mk = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Cache ${Math.random()}`, shortCode: `H${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await mk();
    t2 = await mk();
    repo = new PrismaCachingRepository(db);
  });
  afterAll(async () => {
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('keeps one entry per tenant and key, and another tenant cannot reach it', async () => {
    await repo.save({ tenantId: t1, cacheKey: KEY, task: 'extract', result: { a: 1 }, expiresAt: later(60_000) });
    expect((await repo.find(t1, KEY))?.result).toEqual({ a: 1 });
    expect(await repo.find(t2, KEY)).toBeUndefined();
    await repo.save({ tenantId: t2, cacheKey: KEY, task: 'extract', result: { a: 2 }, expiresAt: later(60_000) });
    expect([(await repo.find(t1, KEY))?.result, (await repo.find(t2, KEY))?.result]).toEqual([{ a: 1 }, { a: 2 }]);
  });
  it('counts hits, and a new save of the same key restarts the entry', async () => {
    await repo.recordHit(t1, KEY);
    await repo.recordHit(t1, KEY);
    expect((await repo.find(t1, KEY))?.hits).toBe(2);
    await repo.save({ tenantId: t1, cacheKey: KEY, task: 'extract', result: { a: 3 }, expiresAt: later(120_000) });
    expect(await repo.find(t1, KEY)).toMatchObject({ result: { a: 3 }, hits: 0 });
    expect(await db.aiCache.count({ where: { tenantId: t1 } })).toBe(1);
  });
  it('removes one entry, and removes the entries whose life has ended', async () => {
    await repo.save({ tenantId: t1, cacheKey: 'b'.repeat(64), task: 'classify', result: { x: 1 }, expiresAt: later(-1000) });
    await repo.save({ tenantId: t2, cacheKey: 'c'.repeat(64), task: 'classify', result: { x: 1 }, expiresAt: later(-1000) });
    expect(await repo.removeExpired(new Date())).toBeGreaterThanOrEqual(2);
    expect(await repo.find(t1, 'b'.repeat(64))).toBeUndefined();
    expect(await repo.find(t1, KEY)).toBeDefined();
    await repo.remove(t1, KEY);
    expect(await repo.find(t1, KEY)).toBeUndefined();
  });
  it('the database refuses a key of the wrong length, a negative hit count and an unknown tenant, and removes the entries of a tenant with the tenant', async () => {
    await expect(repo.save({ tenantId: t1, cacheKey: 'short', task: 'extract', result: {}, expiresAt: later(1000) })).rejects.toThrow();
    await expect(db.aiCache.update({ where: { tenantId_cacheKey: { tenantId: t2, cacheKey: KEY } }, data: { hits: -1 } })).rejects.toThrow();
    await expect(repo.save({ tenantId: '00000000-0000-4000-8000-0000000009dd', cacheKey: KEY, task: 'extract', result: {}, expiresAt: later(1000) })).rejects.toThrow();
    await db.tenant.delete({ where: { id: t2 } });
    expect(await db.aiCache.count({ where: { tenantId: t2 } })).toBe(0);
  });
});
