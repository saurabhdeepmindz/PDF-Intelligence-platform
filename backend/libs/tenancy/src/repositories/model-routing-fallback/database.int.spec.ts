/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the routing records. In plain words: these tests prove the platform row and a tenant row are saved and changed field by field, and that the database refuses a bad time limit or a mismatched scope.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-006-S04
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaModelRoutingFallbackRepository } from './database';

describeWithDatabase('PrismaModelRoutingFallbackRepository', () => {
  let db: PrismaClient;
  let repo: PrismaModelRoutingFallbackRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b4';
  const P1 = '00000000-0000-4000-9000-000000000001';

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Route ${Math.random()}`, shortCode: `R${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaModelRoutingFallbackRepository(db);
    await db.aiRouting.deleteMany({ where: { scopeKey: 'platform' } });
  });
  afterAll(async () => {
    await db.aiRouting.deleteMany({ where: { updatedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('makes the platform row on the first change and then changes only the fields named', async () => {
    expect(await repo.find('platform')).toBeUndefined();
    const rules = [{ task: 'extract' as const, costTier: 'standard' as const, chain: [{ providerId: P1, model: 'm' }] }];
    const a = await repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', rules, timeoutSeconds: 20, actorId: actor }));
    expect(a).toMatchObject({ rules, timeoutSeconds: 20, forbiddenProviderIds: [] });
    const b = await repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', timeoutSeconds: 40, actorId: actor }));
    expect(b).toMatchObject({ rules, timeoutSeconds: 40 });
    expect((await repo.find('platform'))?.timeoutSeconds).toBe(40);
  });

  it('keeps one row per tenant with its forbidden providers', async () => {
    const a = await repo.inTransaction((tx) => repo.save(tx, { scopeKey: t1, tenantId: t1, forbiddenProviderIds: [P1], actorId: actor }));
    expect(a).toMatchObject({ scopeKey: t1, forbiddenProviderIds: [P1], rules: [], timeoutSeconds: 30 });
    await repo.inTransaction((tx) => repo.save(tx, { scopeKey: t1, tenantId: t1, forbiddenProviderIds: [], actorId: actor }));
    expect((await repo.find(t1))?.forbiddenProviderIds).toEqual([]);
    expect(await db.aiRouting.count({ where: { scopeKey: t1 } })).toBe(1);
  });

  it('the database refuses a time limit out of range, a tenant row for an unknown tenant and a row whose scope does not match its tenant', async () => {
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', timeoutSeconds: 500, actorId: actor }))).rejects.toThrow();
    const ghost = '00000000-0000-4000-8000-0000000009dd';
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: ghost, tenantId: ghost, forbiddenProviderIds: [], actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'someone', tenantId: t1, forbiddenProviderIds: [], actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: t1.replace(/.$/, '0'), forbiddenProviderIds: [], actorId: actor }))).rejects.toThrow();
  });
});
