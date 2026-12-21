/**
 * @file    database.int.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the store of document type profiles against the database. In plain words: versions go up one by one and are never changed, a tenant sees only its own profiles, and profiles saved at the same time get different versions.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import type { NewStructureProfile } from './contract';
import { PrismaStructureProfilesRepository } from './database';

describeWithDatabase('PrismaStructureProfilesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaStructureProfilesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, code: string, word = 'Article'): NewStructureProfile => ({ tenantId, code, name: `Profile ${code}`, docType: 'contract', definition: { words: [{ word, level: 1 }], flagBelowPercent: null }, createdBy: 'u1' });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Prf ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaStructureProfilesRepository(db);
  });
  afterAll(async () => {
    await db.structureProfile.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps each change as the next version and never changes an earlier one (AC-STR-40)', async () => {
    expect((await repo.save(row(t1, 'bye-law', 'Chapter'))).version).toBe(1);
    expect((await repo.save(row(t1, 'bye-law', 'Article'))).version).toBe(2);
    expect(await repo.latest(t1, 'bye-law')).toMatchObject({ version: 2, definition: { words: [{ word: 'Article', level: 1 }] }, createdBy: 'u1' });
    expect(await repo.find(t1, 'bye-law', 1)).toMatchObject({ definition: { words: [{ word: 'Chapter', level: 1 }] } });
    expect(await repo.find(t1, 'bye-law', 3)).toBeUndefined();
  });
  it('gives nothing to another tenant, and the same code may be used by both (AC-STR-39)', async () => {
    await repo.save(row(t1, 'secret-type'));
    expect(await repo.latest(t2, 'secret-type')).toBeUndefined();
    expect(await repo.find(t2, 'secret-type', 1)).toBeUndefined();
    expect((await repo.save(row(t2, 'secret-type'))).version).toBe(1);
    expect((await repo.list(t2)).map((r) => r.code)).toEqual(['secret-type']);
  });
  it('lists the newest version of each profile', async () => {
    await repo.save(row(t1, 'tender'));
    await repo.save(row(t1, 'tender', 'Part'));
    const list = await repo.list(t1);
    expect(list.map((r) => [r.code, r.version])).toEqual([['bye-law', 2], ['secret-type', 1], ['tender', 2]]);
  });
  it('gives different versions to profiles saved at the same time', async () => {
    const saved = await Promise.all([1, 2, 3].map(() => repo.save(row(t1, 'parallel'))));
    expect(saved.map((r) => r.version).sort()).toEqual([1, 2, 3]);
  });
});
