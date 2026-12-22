/**
 * @file    database.int.spec.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Tests of the store of collections against the database. In plain words: a name is used once for a tenant in any letter case, a tenant sees only its own collections, a collection holds references and deleting it removes the list and nothing else.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19
 * @contract none
 * @subtask  ST-SRC01-004-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaCollectionsRepository } from './database';

describeWithDatabase('PrismaCollectionsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaCollectionsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const D1 = '11111111-1111-4111-8111-111111111111';
  const D2 = '22222222-2222-4222-8222-222222222222';
  const make = (tenantId: string, name: string) => repo.create(tenantId, { name, description: null, createdBy: 'u1' });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const t = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Col ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await t('one'); t2 = await t('two');
    repo = new PrismaCollectionsRepository(db);
  });
  afterAll(async () => {
    await db.searchCollection.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps a name once for a tenant in any letter case, and lets another tenant use it (AC-SRC-15)', async () => {
    await make(t1, 'Contracts');
    await expect(make(t1, 'CONTRACTS')).rejects.toThrow('COLLECTION_NAME_TAKEN');
    expect((await make(t2, 'contracts')).tenantId).toBe(t2);
    expect(await repo.count(t1)).toBe(1);
  });
  it('lists by name in pages and gives each collection its number of documents (AC-SRC-15)', async () => {
    const a = await make(t2, 'alpha');
    await make(t2, 'beta');
    await repo.addDocument(t2, a.id, D1, 'u1');
    const first = await repo.list(t2, 2);
    expect(first.map((c) => c.name)).toEqual(['alpha', 'beta']);
    expect(first[0].documentCount).toBe(1);
    expect((await repo.list(t2, 5, { name: 'alpha', id: a.id })).map((c) => c.name)).toEqual(['beta', 'contracts']);
  });
  it('changes the name or the description and refuses a name in use (AC-SRC-15)', async () => {
    const c = await make(t1, 'to-change');
    expect(await repo.update(t1, c.id, { name: 'Changed', description: 'text' })).toMatchObject({ name: 'Changed', description: 'text' });
    await expect(repo.update(t1, c.id, { name: 'contracts' })).rejects.toThrow('COLLECTION_NAME_TAKEN');
    expect(await repo.update(t2, c.id, { name: 'hijack' })).toBeUndefined();
    expect((await repo.find(t1, c.id))!.name).toBe('Changed');
  });
  it('gives nothing of a collection to another tenant (AC-SRC-18)', async () => {
    const c = await make(t1, 'private');
    expect(await repo.find(t2, c.id)).toBeUndefined();
    expect(await repo.addDocument(t2, c.id, D1, 'u')).toBeUndefined();
    expect(await repo.removeDocument(t2, c.id, D1)).toBeUndefined();
    expect(await repo.remove(t2, c.id)).toBe(false);
    expect(await repo.documentsOf(t2, [c.id])).toEqual({ found: [], documentIds: [] });
    expect(await repo.members(t2, c.id, 10)).toEqual([]);
  });
  it('adds a document once, takes it out, and gives the documents of several collections (AC-SRC-16, AC-SRC-18)', async () => {
    const a = await make(t1, 'set-a');
    const b = await make(t1, 'set-b');
    expect((await repo.addDocument(t1, a.id, D1, 'u1'))!.added).toBe(true);
    expect((await repo.addDocument(t1, a.id, D1, 'u2'))).toMatchObject({ added: false, member: { addedBy: 'u1' } });
    await repo.addDocument(t1, b.id, D1, 'u1');
    await repo.addDocument(t1, b.id, D2, 'u1');
    const got = await repo.documentsOf(t1, [a.id, b.id]);
    expect(got.found.sort()).toEqual([a.id, b.id].sort());
    expect(got.documentIds.sort()).toEqual([D1, D2]);
    expect((await repo.members(t1, b.id, 10)).map((m) => m.documentId)).toEqual([D1, D2]);
    expect(await repo.removeDocument(t1, a.id, D1)).toBe(true);
    expect(await repo.removeDocument(t1, a.id, D1)).toBe(false);
    expect((await repo.find(t1, b.id))!.documentCount).toBe(2);
  });
  it('deleting a collection removes its list of documents and nothing else (AC-SRC-19)', async () => {
    const c = await make(t1, 'to-delete');
    await repo.addDocument(t1, c.id, D2, 'u1');
    expect(await repo.remove(t1, c.id)).toBe(true);
    expect(await repo.find(t1, c.id)).toBeUndefined();
    expect(await db.searchCollectionDocument.count({ where: { collectionId: c.id } })).toBe(0);
    expect(await repo.remove(t1, c.id)).toBe(false);
  });
});
