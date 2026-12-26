/**
 * @file    database.int.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the reply store against PostgreSQL: saving, order, editing and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-replies/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaFeedbackRepliesRepository } from './database';
import type { FeedbackReplyRow } from './contract';

describeWithDatabase('PrismaFeedbackRepliesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaFeedbackRepliesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actorId = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, feedbackId: string, second: number): FeedbackReplyRow => ({ id: randomUUID(), tenantId, feedbackId, authorId: 'u1', body: `reply ${second}`, createdAt: new Date(Date.UTC(2026, 11, 4, 0, 0, second)), editedAt: null });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Replies ${n} ${randomUUID()}`, shortCode: `R${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaFeedbackRepliesRepository(db);
  });
  afterAll(async () => { await db.$disconnect(); });

  it('saves replies and lists them oldest first for one feedback only', async () => {
    const f = randomUUID();
    const late = await repo.insert(row(t1, f, 5)); const early = await repo.insert(row(t1, f, 1));
    await repo.insert(row(t1, randomUUID(), 2));
    expect((await repo.list(t1, f)).map((r) => r.id)).toEqual([early.id, late.id]);
    expect(await repo.find(t1, f, early.id)).toMatchObject({ body: 'reply 1', editedAt: null });
  });
  it('changes the text and marks the reply as edited', async () => {
    const f = randomUUID(); const r = await repo.insert(row(t1, f, 1));
    const at = new Date(Date.UTC(2026, 11, 4, 0, 5, 0));
    expect(await repo.edit(t1, r.id, 'better', at)).toMatchObject({ body: 'better', editedAt: at });
    expect(await repo.find(t1, f, r.id)).toMatchObject({ body: 'better', editedAt: at });
  });
  it('keeps the replies of a tenant out of the reach of another and finds nothing for a bad identifier', async () => {
    const f = randomUUID(); const r = await repo.insert(row(t1, f, 1));
    expect(await repo.find(t2, f, r.id)).toBeUndefined();
    expect(await repo.list(t2, f)).toEqual([]);
    expect(await repo.edit(t2, r.id, 'x', new Date())).toBeUndefined();
    expect(await repo.find(t1, f, 'not-an-id')).toBeUndefined();
    expect(await repo.list(t1, 'not-an-id')).toEqual([]);
    expect(await repo.find(t1, f, r.id)).toMatchObject({ body: 'reply 1' });
  });
});
