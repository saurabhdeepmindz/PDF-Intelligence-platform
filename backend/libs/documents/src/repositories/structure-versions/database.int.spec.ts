/**
 * @file    database.int.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the store of built structures against the database. In plain words: numbers go up one by one, the latest and a numbered build are found, another tenant gets nothing, builds at the same time get different numbers, and a build goes with its document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import type { NewStructureVersion } from './contract';
import { PrismaStructureVersionsRepository } from './database';

describeWithDatabase('PrismaStructureVersionsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaStructureVersionsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `S${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `s${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100, contentHash: `${n}`.padStart(64, 'e'), storageKey: `k/s${n}`, createdBy: actor });
  const row = (tenantId: string, documentId: string, mark: string): NewStructureVersion => ({ tenantId, documentId, docVersion: 1, scope: { kind: 'all', fromPage: null, toPage: null, sectionId: null }, profile: null, model: 'rules', requestedBy: 'u1', operationId: randomUUID(), result: { mark } as never });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Str ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaStructureVersionsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('numbers the builds one after the other, keeps the earlier ones, and finds the latest and a numbered one', async () => {
    const d = await docs.save(doc(t1, 1));
    expect((await repo.save(row(t1, d.id, 'a'))).number).toBe(1);
    expect((await repo.save(row(t1, d.id, 'b'))).number).toBe(2);
    expect(await repo.latest(t1, d.id, 1)).toMatchObject({ number: 2, model: 'rules', requestedBy: 'u1', result: { mark: 'b' }, scope: { kind: 'all' } });
    expect(await repo.find(t1, d.id, 1, 1)).toMatchObject({ result: { mark: 'a' } });
    expect(await repo.find(t1, d.id, 1, 3)).toBeUndefined();
    expect(await repo.latest(t1, d.id, 2)).toBeUndefined();
  });
  it('gives nothing to another tenant', async () => {
    const d = await docs.save(doc(t1, 2));
    await repo.save(row(t1, d.id, 'secret'));
    expect(await repo.latest(t2, d.id, 1)).toBeUndefined();
    expect(await repo.find(t2, d.id, 1, 1)).toBeUndefined();
  });
  it('gives different numbers to builds saved at the same time', async () => {
    const d = await docs.save(doc(t1, 3));
    const saved = await Promise.all([1, 2, 3].map((i) => repo.save(row(t1, d.id, `p${i}`))));
    expect(saved.map((r) => r.number).sort()).toEqual([1, 2, 3]);
  });
  it('removes the builds with their document', async () => {
    const d = await docs.save(doc(t1, 4));
    await repo.save(row(t1, d.id, 'gone'));
    await db.document.delete({ where: { id: d.id } });
    expect(await db.structureVersion.count({ where: { documentId: d.id } })).toBe(0);
  });
});
