/**
 * @file    database.int.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the store of lessons against the database. In plain words: a lesson is kept once per tenant, kind of document and text shape and counted again when taught again; another tenant never sees or removes it; a tenant can remove one lesson or all.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import type { NewStructureLesson } from './contract';
import { PrismaStructureLessonsRepository } from './database';

describeWithDatabase('PrismaStructureLessonsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaStructureLessonsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, key: string, docType = '', verdict: 'heading' | 'content' = 'heading', level = 1): NewStructureLesson => ({ tenantId, docType, key, verdict, level, createdBy: 'u1' });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Les ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaStructureLessonsRepository(db);
  });
  afterAll(async () => {
    await db.structureLesson.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps one lesson per text shape and counts it again when it is taught again; the later teaching wins', async () => {
    const a = await repo.learn(row(t1, 'article #', '', 'heading', 2));
    expect(a).toMatchObject({ verdict: 'heading', level: 2, times: 1, createdBy: 'u1' });
    const b = await repo.learn(row(t1, 'article #', '', 'content', 0));
    expect(b).toMatchObject({ id: a.id, verdict: 'content', level: 0, times: 2 });
    expect(await db.structureLesson.count({ where: { tenantId: t1, key: 'article #' } })).toBe(1);
  });
  it('gives the lessons for a kind of document with the general ones, and no other kind', async () => {
    await repo.learn(row(t1, 'whereas', 'contract'));
    await repo.learn(row(t1, 'schedule #', 'tender'));
    expect((await repo.forDocType(t1, 'contract')).map((r) => r.key).sort()).toEqual(['article #', 'whereas']);
    expect((await repo.forDocType(t1, null)).map((r) => r.key)).toEqual(['article #']);
    expect((await repo.list(t1)).length).toBe(3);
  });
  it('keeps the lessons of a tenant from every other tenant (AC-STR-42)', async () => {
    const mine = await repo.learn(row(t1, 'private heading'));
    expect(await repo.list(t2)).toEqual([]);
    expect(await repo.forDocType(t2, 'contract')).toEqual([]);
    expect(await repo.remove(t2, mine.id)).toBe(false);
    expect((await repo.learn(row(t2, 'article #'))).id).not.toBe(mine.id);
    expect(await repo.removeAll(t2)).toBe(1);
    expect((await repo.list(t1)).some((r) => r.key === 'private heading')).toBe(true);
  });
  it('lets the tenant remove one lesson or all of them (AC-STR-43)', async () => {
    const x = await repo.learn(row(t1, 'to remove'));
    expect(await repo.remove(t1, x.id)).toBe(true);
    expect(await repo.remove(t1, x.id)).toBe(false);
    expect(await repo.remove(t1, 'not-an-id')).toBe(false);
    expect(await repo.removeAll(t1)).toBeGreaterThan(0);
    expect(await repo.list(t1)).toEqual([]);
  });
});
