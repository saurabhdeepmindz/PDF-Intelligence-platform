/**
 * @file    database.int.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the upload store on a real database. In plain words: an upload and its parts are kept for their own tenant only, a part sent again replaces the first, and closing removes the part rows once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaLargeFileResumableUploadRepository } from './database';

describeWithDatabase('PrismaLargeFileResumableUploadRepository', () => {
  let db: PrismaClient;
  let repo: PrismaLargeFileResumableUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cd';
  const future = () => new Date(Date.now() + 3_600_000);
  const upload = (tenantId: string, over: object = {}) => ({ tenantId, fileName: 'a.pdf', sizeBytes: 100, partSizeBytes: 40, totalParts: 3, fields: { title: 'T' }, expiresAt: future(), createdBy: actor, ...over });
  const part = (n: number, key = `k/${n}`) => ({ partNumber: n, sizeBytes: 40, sha256: 'a'.repeat(64), storageKey: key });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Up ${n} ${Math.random()}`, shortCode: `U${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaLargeFileResumableUploadRepository(db);
  });
  afterAll(async () => {
    await db.documentUpload.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('opens an upload and reads it back for its own tenant only', async () => {
    const u = await repo.create(upload(t1, { sha256: 'b'.repeat(64) }));
    expect(u).toMatchObject({ status: 'open', totalParts: 3, sha256: 'b'.repeat(64), fields: { title: 'T' } });
    expect(await repo.find(t1, u.id)).toMatchObject({ fileName: 'a.pdf' });
    expect(await repo.find(t2, u.id)).toBeUndefined();
  });
  it('keeps parts in order, replaces a part sent again and says which key it replaced', async () => {
    const u = await repo.create(upload(t1));
    await repo.savePart(t1, u.id, part(3));
    await repo.savePart(t1, u.id, part(1));
    expect((await repo.parts(u.id)).map((p) => p.partNumber)).toEqual([1, 3]);
    expect(await repo.savePart(t1, u.id, part(1, 'k/1b'))).toEqual({ replacedKey: 'k/1' });
    expect((await repo.parts(u.id)).find((p) => p.partNumber === 1)?.storageKey).toBe('k/1b');
  });
  it('refuses a part for another tenant or a closed upload', async () => {
    const u = await repo.create(upload(t1));
    expect(await repo.savePart(t2, u.id, part(1))).toBeUndefined();
    await repo.close(t1, u.id, 'cancelled');
    expect(await repo.savePart(t1, u.id, part(1))).toBeUndefined();
  });
  it('closes an open upload once, returns its part keys and removes the part rows', async () => {
    const u = await repo.create(upload(t1));
    await repo.savePart(t1, u.id, part(1));
    await repo.savePart(t1, u.id, part(2));
    expect(await repo.close(t2, u.id, 'completed')).toBeUndefined();
    expect((await repo.close(t1, u.id, 'completed', '00000000-0000-4000-8000-0000000000dd'))?.sort()).toEqual(['k/1', 'k/2']);
    expect(await repo.close(t1, u.id, 'expired')).toBeUndefined();
    expect(await repo.parts(u.id)).toEqual([]);
    expect(await repo.find(t1, u.id)).toMatchObject({ status: 'completed', documentId: '00000000-0000-4000-8000-0000000000dd' });
  });
  it('counts the open uploads that are not out of time and lists the stale ones', async () => {
    const before = await repo.countOpen(t2, new Date());
    await repo.create(upload(t2));
    const old = await repo.create(upload(t2, { expiresAt: new Date(Date.now() - 1000) }));
    expect(await repo.countOpen(t2, new Date())).toBe(before + 1);
    expect((await repo.stale(new Date(), 500)).map((s) => s.id)).toContain(old.id);
  });
  it('is refused by the database for a part number out of range', async () => {
    const u = await repo.create(upload(t1));
    await expect(repo.savePart(t1, u.id, part(0))).rejects.toThrow();
  });
});
