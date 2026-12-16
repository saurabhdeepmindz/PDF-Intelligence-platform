/**
 * @file    database.int.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the metadata store on a real database. In plain words: a change touches one document of the tenant, null clears, and the database refuses a bad reference.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaClientSuppliedMetadataTagsRepository } from './database';

describeWithDatabase('PrismaClientSuppliedMetadataTagsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaClientSuppliedMetadataTagsRepository;
  let uploads: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cc';
  const doc = (tenantId: string) => ({ id: randomUUID(), tenantId, title: 'Report', tags: ['a'], metadata: { k: 'v' }, profile: 'standard', originalName: 'r.pdf', contentType: 'application/pdf', sizeBytes: 10, contentHash: 'a'.repeat(64), storageKey: 'k/k.pdf', createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Doc ${n} ${Math.random()}`, shortCode: `D${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaClientSuppliedMetadataTagsRepository(db);
    uploads = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('changes only the fields given and leaves the others', async () => {
    const d = doc(t1);
    await uploads.save(d);
    const row = await repo.update(t1, d.id, { title: 'New', tags: ['x', 'y'], metadata: { k: 'v', extra: 3 }, externalRef: 'PO-1', owner: 'Finance' });
    expect(row).toMatchObject({ title: 'New', tags: ['x', 'y'], metadata: { k: 'v', extra: 3 }, externalRef: 'PO-1', owner: 'Finance', sizeBytes: 10, profile: 'standard' });
    const cleared = await repo.update(t1, d.id, { owner: null });
    expect(cleared?.owner).toBeUndefined();
    expect(cleared?.externalRef).toBe('PO-1');
  });
  it('never changes a document of another tenant', async () => {
    const d = doc(t1);
    await uploads.save(d);
    expect(await repo.update(t2, d.id, { title: 'Hijack' })).toBeUndefined();
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect((await repo.find(t1, d.id))?.title).toBe('Report');
  });
  it('is refused by the database for a reference that is too long', async () => {
    const d = doc(t1);
    await uploads.save(d);
    await expect(repo.update(t1, d.id, { externalRef: 'x'.repeat(101) })).rejects.toThrow();
  });
});
