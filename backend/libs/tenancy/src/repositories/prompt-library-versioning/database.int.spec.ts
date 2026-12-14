/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the prompt records. In plain words: these tests prove versions count up per slot, only one version per slot is active, and the database refuses a second active version or a mismatched scope.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-007-S04
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaPromptLibraryVersioningRepository } from './database';

describeWithDatabase('PrismaPromptLibraryVersioningRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPromptLibraryVersioningRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b5';
  const TEXT = 'Extract every field of the document.';
  const make = (scopeKey: string, task = 'extract', documentType?: string) =>
    repo.inTransaction((tx) => repo.create(tx, { scopeKey, tenantId: scopeKey === 'platform' ? undefined : scopeKey, task, documentType, text: TEXT, actorId: actor }));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Prompt ${Math.random()}`, shortCode: `P${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaPromptLibraryVersioningRepository(db);
    await db.prompt.deleteMany({ where: { scopeKey: 'platform', createdBy: actor } });
  });
  afterAll(async () => {
    await db.prompt.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('numbers versions per slot and keeps every one', async () => {
    const a = await make('platform', 'summarise');
    const b = await make('platform', 'summarise');
    const c = await make('platform', 'summarise', 'invoice');
    expect([a.version, b.version, c.version, a.state]).toEqual([1, 2, 1, 'draft']);
    expect(await repo.count('platform')).toBeGreaterThanOrEqual(3);
  });
  it('activating retires the version that was active, and switching back is activating the earlier one', async () => {
    const a = await make('platform', 'classify');
    const b = await make('platform', 'classify');
    await repo.inTransaction((tx) => repo.activate(tx, a.id, actor));
    expect((await repo.findActive('platform', 'classify'))?.id).toBe(a.id);
    await repo.inTransaction((tx) => repo.activate(tx, b.id, actor));
    expect([(await repo.find(a.id))?.state, (await repo.find(b.id))?.state]).toEqual(['retired', 'active']);
    await repo.inTransaction((tx) => repo.activate(tx, a.id, actor));
    expect((await repo.findActive('platform', 'classify'))).toMatchObject({ id: a.id, approvedBy: actor });
    expect(await db.prompt.count({ where: { slot: 'classify', scopeKey: 'platform', state: 'active' } })).toBe(1);
  });
  it('keeps the platform and a tenant apart and lists them with their scope rules', async () => {
    const mine = await make(t1, 'answer');
    await repo.inTransaction((tx) => repo.activate(tx, mine.id, actor));
    expect((await repo.findActive(t1, 'answer'))?.id).toBe(mine.id);
    expect(await repo.findActive('platform', 'answer')).toBeUndefined();
    const page = await repo.list({ scopes: [{ scopeKey: t1, onlyActive: false }, { scopeKey: 'platform', onlyActive: true }], task: 'answer', limit: 10 });
    expect(page.items.map((p) => p.id)).toEqual([mine.id]);
  });
  it('rolls a failed change back with the whole transaction', async () => {
    const a = await make('platform', 'structure');
    await expect(repo.inTransaction(async (tx) => { await repo.activate(tx, a.id, actor); throw new Error('stop'); })).rejects.toThrow('stop');
    expect((await repo.find(a.id))?.state).toBe('draft');
  });
  it('the database refuses a second active version, a bad state, a short text and a scope that does not match its tenant', async () => {
    const a = await make('platform', 'extract', 'refuse');
    const b = await make('platform', 'extract', 'refuse');
    await repo.inTransaction((tx) => repo.activate(tx, a.id, actor));
    await expect(db.prompt.update({ where: { id: b.id }, data: { state: 'active', activeSlot: 'platform|extract:refuse' } })).rejects.toThrow();
    await expect(db.prompt.update({ where: { id: b.id }, data: { state: 'live' } })).rejects.toThrow();
    await expect(db.prompt.update({ where: { id: b.id }, data: { state: 'active' } })).rejects.toThrow();
    await expect(db.prompt.update({ where: { id: b.id }, data: { text: 'short' } })).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.create(tx, { scopeKey: 'someone', tenantId: t1, task: 'extract', text: TEXT, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.create(tx, { scopeKey: t1, task: 'extract', text: TEXT, actorId: actor }))).rejects.toThrow();
  });
});
