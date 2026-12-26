/**
 * @file    database.int.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the feedback types store against PostgreSQL: seeding twice, the unique key, the walls between tenants and the change of a type.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-types/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaFeedbackTypesRepository } from './database';
import type { FeedbackTypeRow } from './contract';

describeWithDatabase('PrismaFeedbackTypesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaFeedbackTypesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actorId = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, key: string, sort = 0): FeedbackTypeRow => ({ id: randomUUID(), tenantId, key, label: key, labels: { hi: key }, retired: false, sort, createdBy: null, createdAt: new Date(), updatedAt: new Date() });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Types ${n} ${randomUUID()}`, shortCode: `F${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaFeedbackTypesRepository(db);
  });
  afterAll(async () => { await db.$disconnect(); });

  it('seeds twice without a duplicate and lists in order', async () => {
    await Promise.all([repo.seed([row(t1, 'b_type', 2), row(t1, 'a_type', 1)]), repo.seed([row(t1, 'b_type', 2), row(t1, 'a_type', 1)])]);
    expect((await repo.list(t1)).map((r) => r.key)).toEqual(['a_type', 'b_type']);
  });
  it('refuses a key twice for one tenant, allows it for another', async () => {
    expect(await repo.insert(row(t1, 'c_type', 3))).toBe(true);
    expect(await repo.insert(row(t1, 'c_type', 4))).toBe(false);
    expect(await repo.insert(row(t2, 'c_type', 3))).toBe(true);
  });
  it('keeps the types of a tenant out of the reach of another', async () => {
    const mine = (await repo.list(t1))[0];
    expect(await repo.find(t2, mine.id)).toBeUndefined();
    expect(await repo.find(t1, mine.id)).toMatchObject({ key: mine.key, labels: { hi: mine.key } });
    expect(await repo.find(t1, 'not-an-id')).toBeUndefined();
    expect(await repo.findByKey(t2, 'a_type')).toBeUndefined();
    expect((await repo.list(t2)).map((r) => r.key)).toEqual(['c_type']);
  });
  it('changes the name, the translations and retired', async () => {
    const mine = (await repo.findByKey(t1, 'a_type')) as FeedbackTypeRow;
    const done = await repo.update({ ...mine, label: 'Alpha', labels: { fr: 'Alpha' }, retired: true, updatedAt: new Date() });
    expect(done).toMatchObject({ label: 'Alpha', labels: { fr: 'Alpha' }, retired: true });
  });
});
