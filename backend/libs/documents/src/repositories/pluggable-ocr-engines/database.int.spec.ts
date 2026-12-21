/**
 * @file    database.int.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the engine store against the real database: the three engines start in place, a change is saved, a name cannot be shared, and making an engine the default leaves exactly one default which is always offline.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaPluggableOcrEnginesRepository } from './database';

describeWithDatabase('PrismaPluggableOcrEnginesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPluggableOcrEnginesRepository;
  const mine: string[] = [];
  let original: string | undefined;
  const make = async (name: string, kind = 'offline') => { const r = await db.ocrEngine.create({ data: { code: `t-${randomUUID().slice(0, 8)}`, kind, name: `${name} ${randomUUID()}`, enabled: true } }); mine.push(r.id); return r; };

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    repo = new PrismaPluggableOcrEnginesRepository(db);
    original = (await db.ocrEngine.findFirst({ where: { isDefault: true } }))?.id;
  });
  afterAll(async () => {
    if (original) await repo.makeDefault(original);
    await db.ocrEngine.deleteMany({ where: { id: { in: mine } } });
    await db.$disconnect();
  });

  it('starts with the stand-in engine as default, an open-source engine and a cloud engine that are not switched on', async () => {
    const rows = (await repo.all()).filter((r) => !mine.includes(r.id));
    expect(rows.map((r) => [r.code, r.kind, r.enabled, r.isDefault])).toEqual(expect.arrayContaining([['stand-in-bitmap-1', 'offline', true, true], ['open-source-engine', 'offline', false, false], ['cloud-engine', 'cloud', false, false]]));
  });
  it('saves a change, clears an old test on request and records a new one', async () => {
    const e = await make('Change');
    await repo.setTest(e.id, true, 'fine', new Date('2026-12-20T10:00:00Z'));
    expect((await repo.find(e.id))?.lastTest).toMatchObject({ ok: true, message: 'fine' });
    const changed = await repo.update(e.id, { settings: { endpoint: 'https://x.example.com' }, secretSealed: 'v1.x', enabled: false, clearTest: true });
    expect(changed).toMatchObject({ settings: { endpoint: 'https://x.example.com' }, secretSealed: 'v1.x', enabled: false });
    expect(changed?.lastTest).toBeUndefined();
    expect(await repo.update(randomUUID(), { clearTest: false })).toBeUndefined();
  });
  it('refuses a name that another engine has', async () => {
    const a = await make('Same'); const b = await make('Other');
    await expect(repo.update(b.id, { name: a.name, clearTest: false })).rejects.toThrow('ENGINE_NAME_TAKEN');
  });
  it('making one the default leaves exactly one default; the database refuses a second and a cloud default', async () => {
    const e = await make('Default');
    expect((await repo.makeDefault(e.id))?.isDefault).toBe(true);
    expect(await db.ocrEngine.count({ where: { isDefault: true } })).toBe(1);
    await expect(db.ocrEngine.update({ where: { id: original as string }, data: { isDefault: true } })).rejects.toThrow();
    const cloud = await make('Cloud', 'cloud');
    await expect(db.ocrEngine.update({ where: { id: cloud.id }, data: { isDefault: true } })).rejects.toThrow();
    expect(await repo.makeDefault(randomUUID())).toBeUndefined();
  });
  it('lists in pages by name with a cursor', async () => {
    const first = await repo.list(2);
    expect(first.items).toHaveLength(2);
    const second = await repo.list(2, first.nextCursor);
    expect(second.items.length).toBeGreaterThan(0);
    expect(first.items.map((x) => x.id)).not.toEqual(expect.arrayContaining(second.items.map((x) => x.id)));
  });
});
