/**
 * @file    database.int.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the usage records on a real database. In plain words: a source counted twice is stored once, the totals are added up (the peak for storage), only the asked period and tenant count, and the database refuses a wrong measure or quantity.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaUsageMeteringRepository } from './database';

describeWithDatabase('PrismaUsageMeteringRepository', () => {
  let db: PrismaClient;
  let repo: PrismaUsageMeteringRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c4';
  const from = new Date('2026-12-01T00:00:00Z');
  const to = new Date('2027-01-01T00:00:00Z');
  const at = new Date('2026-12-10T10:00:00Z');

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Usage ${n} ${Math.random()}`, shortCode: `U${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one');
    t2 = await make('two');
    repo = new PrismaUsageMeteringRepository(db);
  });
  afterAll(async () => {
    await db.usageRecord.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('stores a record once: the same source and measure of a tenant is skipped', async () => {
    const e = { tenantId: t1, metric: 'documents' as const, quantity: 1, sourceType: 'job' as const, sourceId: 'job-1', occurredAt: at };
    expect(await repo.add(e)).toBe(true);
    expect(await repo.add({ ...e, quantity: 9 })).toBe(false);
    expect(await repo.add({ ...e, metric: 'pages', quantity: 3 })).toBe(true);
    expect(await repo.add({ ...e, tenantId: t2 })).toBe(true);
    expect(await repo.countRecords({ tenantId: t1, from, to })).toBe(2);
  });
  it('adds up one tenant, and the platform, for the period only; storage is the peak', async () => {
    await repo.add({ tenantId: t1, metric: 'documents', quantity: 4, sourceType: 'job', sourceId: 'job-2', occurredAt: at });
    await repo.add({ tenantId: t1, metric: 'documents', quantity: 50, sourceType: 'job', sourceId: 'old', occurredAt: new Date('2026-11-30T23:59:59Z') });
    for (const [n, mb] of [[1, 100], [2, 300], [3, 200]] as const) await repo.add({ tenantId: t1, metric: 'storage_mb', quantity: mb, sourceType: 'storage_reading', sourceId: `r${n}`, occurredAt: at });
    await repo.add({ tenantId: t2, metric: 'storage_mb', quantity: 50, sourceType: 'storage_reading', sourceId: 'r1', occurredAt: at });
    expect(await repo.totals({ tenantId: t1, from, to })).toEqual({ documents: 5, pages: 3, storage_mb: 300 });
    const platform = await repo.totals({ from, to });
    expect(platform.storage_mb).toBeGreaterThanOrEqual(350);
    expect(platform.documents).toBeGreaterThanOrEqual(6);
  });
  it('knows whether a tenant exists', async () => {
    expect(await repo.tenantExists(t1)).toBe(true);
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
  it('refuses a wrong measure, a zero quantity and a tenant that does not exist', async () => {
    await expect(db.usageRecord.create({ data: { tenantId: t1, metric: 'bogus', quantity: 1, sourceType: 'job', sourceId: 'x', occurredAt: at } })).rejects.toThrow();
    await expect(db.usageRecord.create({ data: { tenantId: t1, metric: 'documents', quantity: 0, sourceType: 'job', sourceId: 'y', occurredAt: at } })).rejects.toThrow();
    await expect(repo.add({ tenantId: '00000000-0000-4000-8000-0000000000ff', metric: 'documents', quantity: 1, sourceType: 'job', sourceId: 'z', occurredAt: at })).rejects.toThrow();
  });
});
