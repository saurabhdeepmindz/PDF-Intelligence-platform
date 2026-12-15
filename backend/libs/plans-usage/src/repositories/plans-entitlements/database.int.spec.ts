/**
 * @file    database.int.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the plan records on a real database. In plain words: plans are created and changed, a used code is refused, a waiting change is kept, and tenants are counted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaPlansEntitlementsRepository } from './database';

describeWithDatabase('PrismaPlansEntitlementsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPlansEntitlementsRepository;
  const actor = '00000000-0000-4000-8000-0000000000c2';
  const suffix = `${Math.floor(Math.random() * 1e8)}`;
  let planId: string;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    repo = new PrismaPlansEntitlementsRepository(db);
  });
  afterAll(async () => {
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.plan.deleteMany({ where: { updatedBy: actor } });
    await db.$disconnect();
  });

  it('creates a plan and reads it back; a used code is refused', async () => {
    const made = await repo.inTransaction((tx) => repo.create(tx, { code: `usg-${suffix}`, name: 'Usage test', features: ['search'], limits: { documents_per_month: 10 }, actorId: actor }));
    planId = made.id;
    expect(await repo.find(planId)).toMatchObject({ code: `usg-${suffix}`, features: ['search'], limits: { documents_per_month: 10 }, status: 'active' });
    expect(await repo.codeTaken(`usg-${suffix}`)).toBe(true);
    await expect(repo.inTransaction((tx) => repo.create(tx, { code: `usg-${suffix}`, name: 'Twice', features: [], limits: {}, actorId: actor }))).rejects.toThrow('PLAN_CODE_TAKEN');
  });

  it('changes a plan, keeps a waiting change and clears it', async () => {
    const from = new Date('2027-01-01T00:00:00Z');
    await repo.inTransaction((tx) => repo.update(tx, planId, { pending: { name: 'Later', features: ['search', 'review'] }, pendingFrom: from, actorId: actor }));
    expect(await repo.find(planId)).toMatchObject({ name: 'Usage test', pending: { name: 'Later' }, pendingFrom: from });
    await repo.inTransaction((tx) => repo.update(tx, planId, { name: 'Now', pending: null, pendingFrom: null, actorId: actor }));
    const cur = await repo.find(planId);
    expect(cur).toMatchObject({ name: 'Now' });
    expect(cur?.pending).toBeUndefined();
    expect(await repo.inTransaction((tx) => repo.update(tx, '00000000-0000-4000-8000-0000000000ff', { name: 'x', actorId: actor }))).toBeUndefined();
  });

  it('refuses a status or a limits value the database does not allow', async () => {
    await expect(db.plan.update({ where: { id: planId }, data: { status: 'gone' } })).rejects.toThrow();
    await expect(db.$executeRawUnsafe(`UPDATE plans SET limits = '[]'::jsonb WHERE id = '${planId}'`)).rejects.toThrow();
  });

  it('counts the tenants on a plan, finds the plan of a tenant and lists active plans in pages', async () => {
    const tenants = new PrismaTenantOnboardingRepository(db);
    const t = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Plans ${Math.random()}`, shortCode: `P${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    expect(await repo.tenantCounts([planId])).toEqual({ [planId]: 1 });
    expect(await repo.planOf(t)).toBe(planId);
    expect((await repo.allActive()).map((p) => p.id)).toContain(planId);
    const a = await repo.list({ limit: 1 });
    expect(a.items).toHaveLength(1);
    if (a.nextCursor) expect((await repo.list({ limit: 1, cursor: a.nextCursor })).items[0].id).not.toBe(a.items[0].id);
    await expect(repo.list({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });
});
