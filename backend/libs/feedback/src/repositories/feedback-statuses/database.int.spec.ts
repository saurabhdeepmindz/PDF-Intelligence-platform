/**
 * @file    database.int.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the status store against PostgreSQL: replacing the list, order, history and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-statuses/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaFeedbackItemsRepository } from '../feedback-items';
import { PrismaFeedbackStatusesRepository } from './database';

describeWithDatabase('PrismaFeedbackStatusesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaFeedbackStatusesRepository;
  let items: PrismaFeedbackItemsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actorId = '00000000-0000-4000-8000-0000000000cf';
  const s = (tenantId: string, key: string, position: number) => ({ tenantId, key, label: key.toUpperCase(), closed: false, position });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Statuses ${n} ${randomUUID()}`, shortCode: `S${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaFeedbackStatusesRepository(db);
    items = new PrismaFeedbackItemsRepository(db);
  });
  afterAll(async () => { await db.$disconnect(); });

  it('replaces the whole list in order and leaves other tenants alone', async () => {
    await repo.replaceAll(t1, [s(t1, 'b', 1), s(t1, 'a', 0)]);
    await repo.replaceAll(t2, [s(t2, 'x', 0)]);
    expect((await repo.list(t1)).map((r) => r.key)).toEqual(['a', 'b']);
    await repo.replaceAll(t1, [s(t1, 'c', 0)]);
    expect((await repo.list(t1)).map((r) => r.key)).toEqual(['c']);
    expect((await repo.list(t2)).map((r) => r.key)).toEqual(['x']);
  });
  it('keeps the history of a piece of feedback oldest first and out of the reach of another tenant', async () => {
    const f = randomUUID();
    const row = (tenantId: string, second: number) => ({ id: randomUUID(), tenantId, feedbackId: f, fromStatus: 'a', toStatus: 'b', actorId: 'u1', note: second === 2 ? 'why' : null, createdAt: new Date(Date.UTC(2026, 11, 5, 0, 0, second)) });
    const late = await repo.addHistory(row(t1, 2)); const early = await repo.addHistory(row(t1, 1));
    expect((await repo.history(t1, f)).map((h) => h.id)).toEqual([early.id, late.id]);
    expect((await repo.history(t1, f))[1].note).toBe('why');
    expect(await repo.history(t2, f)).toEqual([]);
    expect(await repo.history(t1, 'not-an-id')).toEqual([]);
  });
  it('gives the statuses in use by feedback and changes the status of feedback of the tenant only', async () => {
    const base = (tenantId: string, status: string) => ({ id: randomUUID(), tenantId, documentId: randomUUID(), version: 1, anchorKind: 'document', sectionId: null, blockId: null, start: null, end: null, quote: null, page: null, typeKey: 'concern', body: 'b', status, visibility: 'members', authorId: 'u1', createdAt: new Date() });
    const a = await items.insert(base(t1, 'pending')); await items.insert(base(t1, 'reviewed')); await items.insert(base(t2, 'other'));
    expect((await items.statusesInUse(t1)).sort()).toEqual(['pending', 'reviewed']);
    expect(await items.setStatus(t2, a.id, 'resolved')).toBeUndefined();
    expect(await items.setStatus(t1, a.id, 'resolved')).toMatchObject({ id: a.id, status: 'resolved' });
    expect((await items.find(t1, a.id))?.status).toBe('resolved');
  });
});
