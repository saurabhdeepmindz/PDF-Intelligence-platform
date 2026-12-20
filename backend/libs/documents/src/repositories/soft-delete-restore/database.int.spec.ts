/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the recycle-bin store on a real database. In plain words: a deleted document is found with the state it had, a restore clears the delete mark and writes its record together, a failed record undoes the restore, expired documents are found with all their files and never one on hold, and another tenant sees nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-10
 * @subtask  ST-DOC01-009-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaDocumentLifecycleStatesRepository } from '../document-lifecycle-states';
import { PrismaRetentionLegalHoldRepository } from '../retention-legal-hold';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaSoftDeleteRestoreRepository } from './database';

describeWithDatabase('PrismaSoftDeleteRestoreRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSoftDeleteRestoreRepository;
  let docs: PrismaSingleFileUploadRepository;
  let life: PrismaDocumentLifecycleStatesRepository;
  let hold: PrismaRetentionLegalHoldRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000d8';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `B${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '3'), storageKey: `k/b${n}`, createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Bin ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaSoftDeleteRestoreRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
    life = new PrismaDocumentLifecycleStatesRepository(db);
    hold = new PrismaRetentionLegalHoldRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('finds a deleted document with the state it had, and lists it in the bin', async () => {
    const d = await docs.save(doc(t1, 1));
    await life.move(t1, d.id, 'Draft', 'In Review', actor);
    await life.move(t1, d.id, 'In Review', 'Deleted', actor);
    const found = await repo.find(t1, d.id);
    expect(found).toMatchObject({ id: d.id, title: 'B1', before: 'In Review' });
    expect(found?.deletedAt).toBeInstanceOf(Date);
    expect((await repo.binned(t1, 50)).map((x) => x.id)).toContain(d.id);
    expect(await repo.find(t1, randomUUID())).toBeUndefined();
  });

  it('a restore clears the delete mark and writes its record together', async () => {
    const d = await docs.save(doc(t1, 2));
    await life.move(t1, d.id, 'Draft', 'Deleted', actor);
    const e = await repo.restore(t1, d.id, 'Draft', actor, 'oops');
    expect(e).toMatchObject({ from: 'Deleted', to: 'Draft', comment: 'oops', actorId: actor });
    expect(await docs.find(t1, d.id)).toBeDefined();
    expect(await life.find(t1, d.id)).toEqual({ state: 'Draft' });
    expect((await life.history(t1, d.id))?.map((x) => `${x.from}>${x.to}`)).toEqual(['Draft>Deleted', 'Deleted>Draft']);
    expect(await repo.restore(t1, d.id, 'Draft', actor)).toBeUndefined();
  });

  it('undoes the restore when its record cannot be written', async () => {
    const d = await docs.save(doc(t1, 3));
    await life.move(t1, d.id, 'Draft', 'Deleted', actor);
    await expect(repo.restore(t1, d.id, 'Draft', 'not-a-uuid')).rejects.toThrow();
    expect(await repo.find(t1, d.id)).toBeDefined();
    expect(await docs.find(t1, d.id)).toBeUndefined();
  });

  it('finds the expired documents with every file, and never one on hold', async () => {
    const a = await docs.save(doc(t1, 4)); const b = await docs.save(doc(t1, 5));
    await db.documentVersion.create({ data: { tenantId: t1, documentId: a.id, version: 2, storageKey: 'k/b4-v2', contentHash: 'd'.repeat(64), sizeBytes: 1, originalName: 'v2.pdf', createdBy: actor } });
    await life.move(t1, a.id, 'Draft', 'Deleted', actor);
    await life.move(t1, b.id, 'Draft', 'Deleted', actor);
    await db.document.updateMany({ where: { id: { in: [a.id, b.id] } }, data: { deletedAt: new Date('2026-01-01T00:00:00Z') } });
    await db.document.update({ where: { id: b.id }, data: { legalHoldAt: new Date() } });
    const out = await repo.expired(t1, new Date('2026-06-01T00:00:00Z'), 50);
    expect(out.map((x) => x.id)).toContain(a.id);
    expect(out.map((x) => x.id)).not.toContain(b.id);
    expect(out.find((x) => x.id === a.id)?.storageKeys.sort()).toEqual(['k/b4', 'k/b4-v2']);
    expect(await hold.purge(t1, a.id)).toBe(true);
  });

  it('shows another tenant nothing', async () => {
    const d = await docs.save(doc(t1, 6));
    await life.move(t1, d.id, 'Draft', 'Deleted', actor);
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.restore(t2, d.id, 'Draft', actor)).toBeUndefined();
    expect((await repo.binned(t2, 50)).map((x) => x.id)).not.toContain(d.id);
    expect((await repo.expired(t2, new Date('2030-01-01'), 50)).map((x) => x.id)).not.toContain(d.id);
  });
});
