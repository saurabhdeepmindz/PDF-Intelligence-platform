/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the retention store on a real database. In plain words: a hold is placed and released in one statement, a document on hold cannot be deleted or purged, due documents are found with all their files, a purge removes the versions and records with the document, and another tenant sees nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-15, API-DOC-16
 * @subtask  ST-DOC01-008-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaDocumentLifecycleStatesRepository } from '../document-lifecycle-states';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaRetentionLegalHoldRepository } from './database';

describeWithDatabase('PrismaRetentionLegalHoldRepository', () => {
  let db: PrismaClient;
  let repo: PrismaRetentionLegalHoldRepository;
  let docs: PrismaSingleFileUploadRepository;
  let life: PrismaDocumentLifecycleStatesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000d7';
  const at = new Date('2026-12-20T10:00:00Z');
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `R${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '2'), storageKey: `k/r${n}`, createdBy: actor });
  const old = (id: string, when: string) => db.document.update({ where: { id }, data: { createdAt: new Date(when) } });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Retention ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaRetentionLegalHoldRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
    life = new PrismaDocumentLifecycleStatesRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('places a hold once, keeps the first, and releases it', async () => {
    const d = await docs.save(doc(t1, 1));
    const first = await repo.place(t1, d.id, actor, 'case 7', at);
    expect(first).toMatchObject({ changed: true, row: { documentId: d.id, held: true, reason: 'case 7', by: actor, at } });
    const again = await repo.place(t1, d.id, randomUUID(), 'other', new Date());
    expect(again).toMatchObject({ changed: false, row: { held: true, reason: 'case 7', by: actor } });
    expect(await repo.release(t1, d.id)).toMatchObject({ changed: true, row: { held: false } });
    expect(await repo.release(t1, d.id)).toMatchObject({ changed: false, row: { held: false } });
  });

  it('a document on hold cannot be deleted, and can be once the hold is released', async () => {
    const d = await docs.save(doc(t1, 2));
    await repo.place(t1, d.id, actor, undefined, at);
    await expect(life.move(t1, d.id, 'Draft', 'Deleted', actor)).rejects.toThrow('LEGAL_HOLD');
    expect(await life.find(t1, d.id)).toEqual({ state: 'Draft' });
    expect(await db.documentLifecycleEvent.count({ where: { documentId: d.id } })).toBe(0);
    await repo.release(t1, d.id);
    expect(await life.move(t1, d.id, 'Draft', 'Deleted', actor)).toMatchObject({ to: 'Deleted' });
  });

  it('finds the due documents with every file they own and leaves out a held one and a recent one', async () => {
    const a = await docs.save(doc(t1, 3)); const held = await docs.save(doc(t1, 4)); const fresh = await docs.save(doc(t1, 5));
    await old(a.id, '2015-01-01T00:00:00Z'); await old(held.id, '2015-01-02T00:00:00Z');
    await db.documentVersion.create({ data: { tenantId: t1, documentId: a.id, version: 2, storageKey: 'k/r3-v2', repairedStorageKey: 'k/r3-v2-fix', contentHash: 'f'.repeat(64), sizeBytes: 1, originalName: 'v2.pdf', createdBy: actor } });
    await repo.place(t1, held.id, actor, undefined, at);
    const due = await repo.due(t1, new Date('2019-12-20T00:00:00Z'), 50);
    expect(due.map((x) => x.id)).toContain(a.id);
    expect(due.map((x) => x.id)).not.toContain(held.id);
    expect(due.map((x) => x.id)).not.toContain(fresh.id);
    expect(due.find((x) => x.id === a.id)?.storageKeys.sort()).toEqual(['k/r3', 'k/r3-v2', 'k/r3-v2-fix']);
  });

  it('a purge removes the document with its versions and records, but never one on hold', async () => {
    const d = await docs.save(doc(t1, 6)); const held = await docs.save(doc(t1, 7));
    await db.documentVersion.create({ data: { tenantId: t1, documentId: d.id, version: 2, storageKey: 'k/r6-v2', contentHash: 'e'.repeat(64), sizeBytes: 1, originalName: 'v2.pdf', createdBy: actor } });
    await life.move(t1, d.id, 'Draft', 'In Review', actor);
    await repo.place(t1, held.id, actor, undefined, at);
    expect(await repo.purge(t1, held.id)).toBe(false);
    expect(await repo.purge(t2, d.id)).toBe(false);
    expect(await repo.purge(t1, d.id)).toBe(true);
    expect(await db.document.count({ where: { id: d.id } })).toBe(0);
    expect(await db.documentVersion.count({ where: { documentId: d.id } })).toBe(0);
    expect(await db.documentLifecycleEvent.count({ where: { documentId: d.id } })).toBe(0);
    expect(await repo.purge(t1, d.id)).toBe(false);
    expect(await db.document.count({ where: { id: held.id } })).toBe(1);
  });

  it('shows another tenant nothing', async () => {
    const d = await docs.save(doc(t1, 8));
    await old(d.id, '2014-01-01T00:00:00Z');
    expect(await repo.place(t2, d.id, actor, undefined, at)).toBeUndefined();
    expect(await repo.release(t2, d.id)).toBeUndefined();
    expect((await repo.due(t2, new Date('2030-01-01'), 50)).map((x) => x.id)).not.toContain(d.id);
  });
});
