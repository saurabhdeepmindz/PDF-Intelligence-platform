/**
 * @file    database.int.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the quota records on a real database. In plain words: one row per tenant, saved and replaced, removed with the tenant, and refused when it is not an object.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaQuotasLimitsRepository } from './database';

describeWithDatabase('PrismaQuotasLimitsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaQuotasLimitsRepository;
  let t1: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c3';

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Quota ${Math.random()}`, shortCode: `Q${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaQuotasLimitsRepository(db);
  });
  afterAll(async () => {
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('knows whether a tenant exists', async () => {
    expect(await repo.tenantExists(t1)).toBe(true);
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
  it('saves the limits of a tenant and replaces them as a whole', async () => {
    expect(await repo.find(t1)).toBeUndefined();
    await repo.inTransaction((tx) => repo.save(tx, { tenantId: t1, overrides: { storage_gb: { soft: 5, hard: 10 } }, actorId: actor }));
    expect((await repo.find(t1))?.overrides).toEqual({ storage_gb: { soft: 5, hard: 10 } });
    await repo.inTransaction((tx) => repo.save(tx, { tenantId: t1, overrides: { pages_per_month: { hard: 900 } }, actorId: actor }));
    expect((await repo.find(t1))?.overrides).toEqual({ pages_per_month: { hard: 900 } });
  });
  it('rolls back with the transaction and refuses a row for a tenant that does not exist', async () => {
    await expect(repo.inTransaction(async (tx) => { await repo.save(tx, { tenantId: t1, overrides: {}, actorId: actor }); throw new Error('stop'); })).rejects.toThrow('stop');
    expect((await repo.find(t1))?.overrides).toEqual({ pages_per_month: { hard: 900 } });
    await expect(repo.inTransaction((tx) => repo.save(tx, { tenantId: '00000000-0000-4000-8000-0000000000ff', overrides: {}, actorId: actor }))).rejects.toThrow();
  });
  it('refuses overrides that are not an object', async () => {
    await expect(db.$executeRawUnsafe(`UPDATE tenant_quotas SET overrides = '[]'::jsonb WHERE tenant_id = '${t1}'`)).rejects.toThrow();
  });
});
