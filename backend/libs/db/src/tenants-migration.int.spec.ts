/**
 * @file    tenants-migration.int.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenants table against a real PostgreSQL (the throwaway test database). In plain words: these tests prove the table exists, its rules hold in the database itself and a failed write leaves nothing behind. Skipped when no test database is configured.
 *
 * @tc       TC-TEN01-004-S03 (supporting)
 * @story    US-TEN01-004
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-03
 * @contract API-TEN-01, API-TEN-02
 * @subtask  ST-TEN01-004-BE-03
 */
import { createDatabaseClient, PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from './test-database';

// Task 1 of sprint S03: the tenants table exists, its rules hold in the database itself, and a failed write leaves nothing behind.
describeWithDatabase('tenants table (migration)', () => {
  let db: PrismaClient;
  const planId = '00000000-0000-4000-8000-000000000001';
  const row = (over: Record<string, unknown> = {}) => ({
    name: `Tenant ${Math.random()}`, shortCode: `T${Math.floor(Math.random() * 1e8)}`, status: 'onboarding',
    isolationTier: 'shared', region: 'in-mumbai', planId, createdBy: planId, updatedBy: planId, ...over,
  });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.$connect();
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'test-plan', name: 'Test plan' } });
  });
  afterAll(async () => { await db.tenant.deleteMany({ where: { createdBy: planId } }); await db.$disconnect(); });

  it('saves and reads a tenant row', async () => {
    const saved = await db.tenant.create({ data: row() });
    const read = await db.tenant.findUnique({ where: { id: saved.id } });
    expect(read?.status).toBe('onboarding');
    expect(read?.createdAt).toBeInstanceOf(Date);
  });

  it('refuses a status outside the list (database check constraint)', async () => {
    await expect(db.tenant.create({ data: row({ status: 'frozen' }) })).rejects.toThrow();
  });

  it('refuses an isolation tier outside the list', async () => {
    await expect(db.tenant.create({ data: row({ isolationTier: 'private' }) })).rejects.toThrow();
  });

  it('refuses a second tenant with the same name or short code', async () => {
    const first = await db.tenant.create({ data: row() });
    await expect(db.tenant.create({ data: row({ name: first.name }) })).rejects.toThrow(/Unique/);
    await expect(db.tenant.create({ data: row({ shortCode: first.shortCode }) })).rejects.toThrow(/Unique/);
  });

  it('rollback test: a failure in the second write leaves the first write undone', async () => {
    const name = `Rolled back ${Math.random()}`;
    await expect(db.$transaction(async (tx) => {
      await tx.tenant.create({ data: row({ name }) });
      await tx.tenant.create({ data: row({ status: 'frozen' }) });
    })).rejects.toThrow();
    expect(await db.tenant.findFirst({ where: { name } })).toBeNull();
  });
});
