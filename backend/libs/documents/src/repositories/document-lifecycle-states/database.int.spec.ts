/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the lifecycle store on a real database. In plain words: a new document is a Draft, a move writes the state and its record together, a move from a state the document has left is refused, deleting hides the document, a failed record undoes the move, and another tenant sees nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-09
 * @subtask  ST-DOC01-007-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaDocumentLifecycleStatesRepository } from './database';

describeWithDatabase('PrismaDocumentLifecycleStatesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaDocumentLifecycleStatesRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `L${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '1'), storageKey: `k/l${n}`, createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Lifecycle ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaDocumentLifecycleStatesRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('a new document is a Draft and a move writes the state and its record together', async () => {
    const d = await docs.save(doc(t1, 1));
    expect(await repo.find(t1, d.id)).toEqual({ state: 'Draft' });
    const e = await repo.move(t1, d.id, 'Draft', 'In Review', actor, 'please check');
    expect(e).toMatchObject({ documentId: d.id, from: 'Draft', to: 'In Review', comment: 'please check', actorId: actor });
    expect(await repo.find(t1, d.id)).toEqual({ state: 'In Review' });
    await repo.move(t1, d.id, 'In Review', 'Approved', actor);
    expect((await repo.history(t1, d.id))?.map((x) => `${x.from}>${x.to}`)).toEqual(['Draft>In Review', 'In Review>Approved']);
  });

  it('refuses a move from a state the document has left (CONFLICT) and writes nothing', async () => {
    const d = await docs.save(doc(t1, 2));
    await repo.move(t1, d.id, 'Draft', 'In Review', actor);
    await expect(repo.move(t1, d.id, 'Draft', 'Deleted', actor)).rejects.toThrow('CONFLICT');
    expect((await repo.history(t1, d.id))).toHaveLength(1);
    expect(await repo.find(t1, d.id)).toEqual({ state: 'In Review' });
  });

  it('moving to Deleted removes the document from every read and keeps its record', async () => {
    const d = await docs.save(doc(t1, 3));
    await repo.move(t1, d.id, 'Draft', 'Deleted', actor);
    expect(await repo.find(t1, d.id)).toBeUndefined();
    expect(await docs.find(t1, d.id)).toBeUndefined();
    expect(await repo.history(t1, d.id)).toBeUndefined();
    expect(await db.documentLifecycleEvent.count({ where: { documentId: d.id } })).toBe(1);
    expect((await db.document.findUnique({ where: { id: d.id } }))?.deletedAt).toBeInstanceOf(Date);
    expect(await repo.move(t1, d.id, 'Deleted', 'Draft', actor)).toBeUndefined();
  });

  it('undoes the move when its record cannot be written', async () => {
    const d = await docs.save(doc(t1, 4));
    await expect(repo.move(t1, d.id, 'Draft', 'In Review', 'not-a-uuid')).rejects.toThrow();
    expect(await repo.find(t1, d.id)).toEqual({ state: 'Draft' });
    expect(await db.documentLifecycleEvent.count({ where: { documentId: d.id } })).toBe(0);
  });

  it('shows another tenant nothing and moves nothing', async () => {
    const d = await docs.save(doc(t1, 5));
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.move(t2, d.id, 'Draft', 'Deleted', actor)).toBeUndefined();
    expect(await repo.history(t2, d.id)).toBeUndefined();
    expect(await repo.find(t1, d.id)).toEqual({ state: 'Draft' });
  });

  it('two moves at the same time give one winner', async () => {
    const d = await docs.save(doc(t1, 6));
    const r = await Promise.allSettled([repo.move(t1, d.id, 'Draft', 'In Review', actor), repo.move(t1, d.id, 'Draft', 'Deleted', actor)]);
    expect(r.filter((x) => x.status === 'fulfilled' && x.value !== undefined)).toHaveLength(1);
    expect(await db.documentLifecycleEvent.count({ where: { documentId: d.id } })).toBe(1);
  });
});
