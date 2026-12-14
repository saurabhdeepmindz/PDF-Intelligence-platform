/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the guardrail settings. In plain words: these tests prove the platform row and a tenant row are saved and replaced, and that the database refuses a row whose scope does not match its tenant or a wrong action.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @tc       TC-AIG01-012-S04
 * @subtask  ST-AIG01-012-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaGuardrailsRepository } from './database';

describeWithDatabase('PrismaGuardrailsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaGuardrailsRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b9';
  const settings = { filterRules: [{ category: 'credentials' as const, action: 'block' as const }], maskingOn: true, maskedFields: ['email' as const, 'phone' as const], hiddenInstructionsAction: 'block' as const };

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Guard ${Math.random()}`, shortCode: `G${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaGuardrailsRepository(db);
    await db.guardrailSetting.deleteMany({ where: { scopeKey: 'platform' } });
  });
  afterAll(async () => {
    await db.guardrailSetting.deleteMany({ where: { updatedBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('makes the platform row on the first save and replaces its settings on the next', async () => {
    expect(await repo.find('platform')).toBeUndefined();
    const a = await repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', settings, actorId: actor }));
    expect(a).toMatchObject(settings);
    await repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', settings: { ...settings, maskingOn: false, maskedFields: [], filterRules: [] }, actorId: actor }));
    expect(await repo.find('platform')).toMatchObject({ maskingOn: false, maskedFields: [], filterRules: [], hiddenInstructionsAction: 'block' });
    expect(await db.guardrailSetting.count({ where: { scopeKey: 'platform' } })).toBe(1);
  });

  it('keeps one row per tenant', async () => {
    await repo.inTransaction((tx) => repo.save(tx, { scopeKey: t1, tenantId: t1, settings, actorId: actor }));
    await repo.inTransaction((tx) => repo.save(tx, { scopeKey: t1, tenantId: t1, settings: { ...settings, hiddenInstructionsAction: 'flag' }, actorId: actor }));
    expect((await repo.find(t1))?.hiddenInstructionsAction).toBe('flag');
    expect(await db.guardrailSetting.count({ where: { scopeKey: t1 } })).toBe(1);
  });

  it('undoes a save when the work in the same transaction fails', async () => {
    await expect(repo.inTransaction(async (tx) => { await repo.save(tx, { scopeKey: t1, tenantId: t1, settings: { ...settings, maskingOn: false }, actorId: actor }); throw new Error('LATER_STEP_FAILED'); })).rejects.toThrow('LATER_STEP_FAILED');
    expect((await repo.find(t1))?.hiddenInstructionsAction).toBe('flag');
    expect((await repo.find(t1))?.maskingOn).toBe(true);
  });

  it('the database refuses an unknown tenant, a scope that does not match its tenant and an action that is not flag or block', async () => {
    const ghost = '00000000-0000-4000-8000-0000000009dd';
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: ghost, tenantId: ghost, settings, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'someone', tenantId: t1, settings, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, { scopeKey: 'platform', settings: { ...settings, hiddenInstructionsAction: 'ignore' as never }, actorId: actor }))).rejects.toThrow();
  });
});
