/**
 * @file    database.int.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the feedback store against PostgreSQL: saving, finding and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-items/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaFeedbackItemsRepository } from './database';
import type { FeedbackItemRow } from './contract';

describeWithDatabase('PrismaFeedbackItemsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaFeedbackItemsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actorId = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string): FeedbackItemRow => ({ id: randomUUID(), tenantId, documentId: randomUUID(), version: 2, anchorKind: 'text', sectionId: 's1', blockId: 'b1', start: 3, end: 9, quote: 'a quote', page: 1, typeKey: 'concern', body: 'Please look.', status: 'pending', visibility: 'members', authorId: 'u1', createdAt: new Date() });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Feedback ${n} ${randomUUID()}`, shortCode: `F${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaFeedbackItemsRepository(db);
  });
  afterAll(async () => { await db.$disconnect(); });

  it('saves feedback with its place and finds it again', async () => {
    const r = row(t1);
    const saved = await repo.insert(r);
    expect(saved).toMatchObject({ id: r.id, quote: 'a quote', start: 3, end: 9, version: 2 });
    expect(await repo.find(t1, r.id)).toMatchObject({ body: 'Please look.', status: 'pending' });
  });
  it('keeps the feedback of a tenant out of the reach of another and finds nothing for a bad identifier', async () => {
    const r = await repo.insert(row(t1));
    expect(await repo.find(t2, r.id)).toBeUndefined();
    expect(await repo.find(t1, 'not-an-id')).toBeUndefined();
    expect(await repo.find(t1, randomUUID())).toBeUndefined();
  });
});
