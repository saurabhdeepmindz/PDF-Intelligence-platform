/**
 * @file    database.int.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Database tests of the secure links. In plain words: these tests prove a link record is saved, found only inside its tenant, counted per use and cancelled once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-013-S03
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSecureLinksRepository } from './database';

describeWithDatabase('PrismaSecureLinksRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSecureLinksRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b2';
  const doc = '00000000-0000-4000-8000-0000000d0c01';

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Lnk ${Math.random()}`, shortCode: `L${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    [t1, t2] = [await make(), await make()];
    repo = new PrismaSecureLinksRepository(db);
  });
  afterAll(async () => {
    await db.secureLink.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('saves a link, finds it only in its own tenant, counts uses and cancels once', async () => {
    const at = new Date('2026-12-14T10:00:00Z');
    const rec = await repo.inTransaction((tx) => repo.save(tx, { tenantId: t1, documentId: doc, purpose: 'download', expiresAt: new Date(at.getTime() + 900_000), createdBy: actor }));
    expect(rec).toMatchObject({ tenantId: t1, documentId: doc, purpose: 'download', useCount: 0 });
    expect((await repo.find(t1, rec.id))?.id).toBe(rec.id);
    expect(await repo.find(t2, rec.id)).toBeUndefined();
    await repo.inTransaction(async (tx) => { await repo.noteUse(tx, t1, rec.id, at); await repo.noteUse(tx, t1, rec.id, at); });
    expect((await repo.find(t1, rec.id))?.useCount).toBe(2);
    expect(await repo.inTransaction((tx) => repo.cancel(tx, t2, rec.id, at))).toBe(false);
    expect(await repo.inTransaction((tx) => repo.cancel(tx, t1, rec.id, at))).toBe(true);
    expect(await repo.inTransaction((tx) => repo.cancel(tx, t1, rec.id, at))).toBe(false);
    expect((await repo.find(t1, rec.id))?.cancelledAt).toEqual(at);
  });

  it('the database refuses a link for an unknown tenant', async () => {
    await expect(repo.inTransaction((tx) => repo.save(tx, { tenantId: '00000000-0000-4000-8000-0000000009dd', documentId: doc, purpose: 'download', expiresAt: new Date(), createdBy: actor }))).rejects.toThrow();
  });
});
