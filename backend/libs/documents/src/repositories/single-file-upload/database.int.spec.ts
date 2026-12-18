/**
 * @file    database.int.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the document store on a real database. In plain words: a document is saved and read back for its own tenant only, queued once, and the database refuses a bad status or hash.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from './database';

describeWithDatabase('PrismaSingleFileUploadRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ca';
  const doc = (tenantId: string, over: object = {}) => ({ id: randomUUID(), tenantId, title: 'Report', description: 'd', tags: ['a', 'b'], metadata: { k: 'v', n: 2 }, profile: 'standard', originalName: 'r.pdf', contentType: 'application/pdf', sizeBytes: 10, contentHash: 'a'.repeat(64), storageKey: 'k/k.pdf', createdBy: actor, ...over });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Doc ${n} ${Math.random()}`, shortCode: `D${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('saves a document and reads it back with its tags and metadata', async () => {
    const d = doc(t1);
    const saved = await repo.save(d);
    expect(saved).toMatchObject({ id: d.id, status: 'Uploaded', version: 1, tags: ['a', 'b'], metadata: { k: 'v', n: 2 }, sizeBytes: 10 });
    expect(await repo.find(t1, d.id)).toMatchObject({ title: 'Report', description: 'd' });
  });
  it('never shows a document to another tenant', async () => {
    const d = doc(t1);
    await repo.save(d);
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.exists(t2, d.id)).toBe(false);
    expect(await repo.exists(t1, d.id)).toBe(true);
    expect(await repo.markQueued(t2, d.id, randomUUID())).toBeUndefined();
    await repo.remove(t2, d.id);
    expect(await repo.exists(t1, d.id)).toBe(true);
  });
  it('queues a document once and not again', async () => {
    const d = doc(t1);
    await repo.save(d);
    const job = randomUUID();
    expect(await repo.markQueued(t1, d.id, job)).toMatchObject({ status: 'Queued', jobId: job });
    expect(await repo.markQueued(t1, d.id, randomUUID())).toBeUndefined();
  });
  it('hides a removed document', async () => {
    const d = doc(t1);
    await repo.save(d);
    await repo.remove(t1, d.id);
    expect(await repo.find(t1, d.id)).toBeUndefined();
  });
  it('is refused by the database for a bad title or content hash', async () => {
    await expect(repo.save(doc(t1, { title: '' }))).rejects.toThrow();
    await expect(repo.save(doc(t1, { contentHash: 'xyz' }))).rejects.toThrow();
  });

  it('finds the earliest identical document of the same tenant only, and counts versions of a group', async () => {
    const hash = 'd'.repeat(63) + 'e';
    const first = doc(t1, { contentHash: hash });
    await repo.save(first);
    const v2 = doc(t1, { contentHash: hash, originalId: first.id, version: 2 });
    await repo.save(v2);
    await repo.save(doc(t2, { contentHash: hash }));
    expect((await repo.findByHash(t1, hash))?.id).toBe(first.id);
    expect((await repo.findByHash(t2, hash))?.tenantId).toBe(t2);
    expect(await repo.findByHash(t1, 'f'.repeat(64))).toBeUndefined();
    expect(await repo.latestVersion(t1, first.id)).toBe(2);
    expect(await repo.find(t1, v2.id)).toMatchObject({ version: 2, originalId: first.id });
    await repo.remove(t1, v2.id);
    expect(await repo.latestVersion(t1, first.id)).toBe(1);
    await repo.remove(t1, first.id);
    expect(await repo.findByHash(t1, hash)).toBeUndefined();
  });
});
