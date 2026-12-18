/**
 * @file    database.int.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Database tests of the batch store. In plain words: a batch is saved and read back, only by its own tenant, with its files counted by state.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaBulkBatchUploadRepository } from './database';

describeWithDatabase('PrismaBulkBatchUploadRepository', () => {
  let db: PrismaClient;
  let repo: PrismaBulkBatchUploadRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ce';
  const doc = (tenantId: string, batchId: string, n: number) => ({ id: randomUUID(), tenantId, title: `D${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 10, contentHash: String(n).padStart(64, '0'), storageKey: `k/${n}`, createdBy: actor, batchId });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Batch ${n} ${Math.random()}`, shortCode: `B${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaBulkBatchUploadRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.batch.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('saves a batch, notes the refused files and reads it back for its own tenant only', async () => {
    const b = await repo.save({ id: randomUUID(), tenantId: t1, title: 'December', fileCount: 3, totalBytes: 30, createdBy: actor });
    await repo.setRefused(t1, b.id, [{ fileName: 'x.pdf', reason: 'is empty' }]);
    expect(await repo.find(t1, b.id)).toMatchObject({ title: 'December', fileCount: 3, refused: [{ fileName: 'x.pdf', reason: 'is empty' }] });
    expect(await repo.find(t2, b.id)).toBeUndefined();
    await repo.setRefused(t2, b.id, []);
    expect((await repo.find(t1, b.id))?.refused).toHaveLength(1);
  });
  it('lists newest first with a cursor, only the batches of the tenant', async () => {
    const ids: string[] = [];
    for (let i = 0; i < 3; i += 1) ids.push((await repo.save({ id: randomUUID(), tenantId: t2, fileCount: 1, totalBytes: 1, createdBy: actor })).id);
    const first = await repo.list(t2, { limit: 2 });
    expect(first.items.map((x) => x.id)).toEqual([ids[2], ids[1]]);
    const next = await repo.list(t2, { limit: 2, cursor: first.nextCursor });
    expect(next.items.map((x) => x.id)).toEqual([ids[0]]);
    expect(next.nextCursor).toBeUndefined();
    await expect(repo.list(t2, { limit: 2, cursor: Buffer.from('not-a-uuid').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
    expect((await repo.list(t1, { limit: 50 })).items.every((x) => x.tenantId === t1)).toBe(true);
  });
  it('counts the documents of a batch by state and does not see another tenant', async () => {
    const b = await repo.save({ id: randomUUID(), tenantId: t1, fileCount: 4, totalBytes: 4, createdBy: actor });
    const rows = [1, 2, 3, 4].map((n) => doc(t1, b.id, 100 + n + Math.floor(Math.random() * 1e6)));
    for (const r of rows) await docs.save(r);
    await db.document.update({ where: { id: rows[0].id }, data: { status: 'Completed' } });
    await db.document.update({ where: { id: rows[1].id }, data: { status: 'Failed' } });
    await db.document.update({ where: { id: rows[2].id }, data: { status: 'Processing' } });
    expect((await repo.counts(t1, [b.id]))[b.id]).toEqual({ complete: 1, failed: 1, running: 2 });
    expect((await repo.counts(t2, [b.id]))[b.id]).toEqual({ complete: 0, failed: 0, running: 0 });
    expect((await repo.files(t1, b.id)).map((f) => f.originalName)).toHaveLength(4);
    expect(await repo.files(t2, b.id)).toEqual([]);
    await docs.remove(t1, rows[3].id);
    expect((await repo.files(t1, b.id))).toHaveLength(3);
  });
});
