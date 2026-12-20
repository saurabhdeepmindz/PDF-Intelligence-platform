/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the storage-backend store on a real database. In plain words: the five kinds are there from the start with the local disk in use, a change is saved and a test recorded, a name cannot repeat, and choosing a storage leaves exactly one in use.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaPluggableStorageBackendsRepository } from './database';

describeWithDatabase('PrismaPluggableStorageBackendsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPluggableStorageBackendsRepository;
  let mine: string[] = [];
  let originalActive: string | undefined;
  const make = async (name: string) => { const r = await db.storageBackend.create({ data: { kind: 'nfs', name: `${name} ${randomUUID()}`, enabled: true } }); mine.push(r.id); return r; };

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    repo = new PrismaPluggableStorageBackendsRepository(db);
    originalActive = (await repo.findActive())?.id;
  });
  afterAll(async () => {
    if (originalActive) await repo.activate(originalActive);
    await db.storageBackend.deleteMany({ where: { id: { in: mine } } });
    await db.$disconnect();
  });

  it('starts with the five kinds and the local disk in use', async () => {
    const all = await db.storageBackend.findMany({ where: { id: { notIn: mine } }, select: { kind: true } });
    expect(all.map((x) => x.kind)).toEqual(expect.arrayContaining(['local', 'nfs', 's3', 'azure', 'gcs']));
    expect(originalActive).toBeDefined();
  });

  it('saves a change, clears an old test on request and records a new one', async () => {
    const b = await make('Change');
    await repo.setTest(b.id, true, 'fine', new Date('2026-12-20T10:00:00Z'));
    expect((await repo.find(b.id))?.lastTest).toMatchObject({ ok: true, message: 'fine' });
    const changed = await repo.update(b.id, { settings: { path: '/mnt/docs' }, secretSealed: 'v1.x', enabled: false, clearTest: true });
    expect(changed).toMatchObject({ settings: { path: '/mnt/docs' }, secretSealed: 'v1.x', enabled: false });
    expect(changed?.lastTest).toBeUndefined();
    expect(await repo.update(randomUUID(), { clearTest: false })).toBeUndefined();
  });

  it('refuses a name that another backend has', async () => {
    const a = await make('Same'); const b = await make('Other');
    await expect(repo.update(b.id, { name: a.name, clearTest: false })).rejects.toThrow('BACKEND_NAME_TAKEN');
  });

  it('choosing one leaves exactly one in use, and the database refuses a second one in use', async () => {
    const b = await make('Choose');
    expect((await repo.activate(b.id))?.active).toBe(true);
    expect((await repo.findActive())?.id).toBe(b.id);
    expect(await db.storageBackend.count({ where: { active: true } })).toBe(1);
    await expect(db.storageBackend.update({ where: { id: originalActive as string }, data: { active: true } })).rejects.toThrow();
    expect(await repo.activate(randomUUID())).toBeUndefined();
    await repo.activate(originalActive as string);
    expect(await db.storageBackend.count({ where: { active: true } })).toBe(1);
  });

  it('lists in pages ordered by name', async () => {
    const first = await repo.list(2);
    expect(first.items).toHaveLength(2);
    expect(first.nextCursor).toBeDefined();
    const second = await repo.list(2, first.nextCursor);
    expect(second.items[0].name >= first.items[1].name).toBe(true);
    expect(second.items.map((x) => x.id)).not.toContain(first.items[0].id);
  });
});
