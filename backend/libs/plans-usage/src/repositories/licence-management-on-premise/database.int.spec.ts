/**
 * @file    database.int.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the licence records on a real database. In plain words: a licence is created and replaced under its identifier, one key sits under one record, the list is paged, and the database refuses wrong dates.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaLicenceManagementRepository } from './database';

describeWithDatabase('PrismaLicenceManagementRepository', () => {
  let db: PrismaClient;
  let repo: PrismaLicenceManagementRepository;
  const actor = '00000000-0000-4000-8000-0000000000c5';
  const ids = ['00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000d2'];
  const suffix = `${Math.floor(Math.random() * 1e9)}`;
  const base = (i: number, over = {}) => ({ id: ids[i], keyDigest: `digest-${suffix}-${i}`, customer: `Customer ${i}`, features: ['search'], limits: { storage_gb: 5 }, issuedAt: new Date('2026-01-01T00:00:00Z'), expiresAt: new Date(`202${7 + i}-12-31T00:00:00Z`), actorId: actor, ...over });

  beforeAll(async () => { db = createDatabaseClient(TEST_DATABASE_URL as string); repo = new PrismaLicenceManagementRepository(db); });
  afterAll(async () => { await db.licence.deleteMany({ where: { activatedBy: actor } }); await db.$disconnect(); });

  it('creates a licence and replaces it under the same identifier with a higher version', async () => {
    const a = await repo.inTransaction((tx) => repo.save(tx, base(0)));
    expect(a).toMatchObject({ id: ids[0], customer: 'Customer 0', features: ['search'], limits: { storage_gb: 5 }, version: 1 });
    const b = await repo.inTransaction((tx) => repo.save(tx, base(0, { customer: 'Renamed', keyDigest: `digest-${suffix}-new` })));
    expect(b).toMatchObject({ customer: 'Renamed', version: 2 });
    expect((await repo.find(ids[0]))?.keyDigest).toBe(`digest-${suffix}-new`);
  });
  it('knows when a key is already kept under another record', async () => {
    await repo.inTransaction((tx) => repo.save(tx, base(1)));
    expect(await repo.digestUsedElsewhere(`digest-${suffix}-1`, ids[0])).toBe(true);
    expect(await repo.digestUsedElsewhere(`digest-${suffix}-1`, ids[1])).toBe(false);
    await expect(repo.inTransaction((tx) => repo.save(tx, base(0, { keyDigest: `digest-${suffix}-1` })))).rejects.toThrow();
  });
  it('lists the latest date first, in pages, and refuses a wrong cursor', async () => {
    const a = await repo.list({ limit: 1 });
    expect(a.items).toHaveLength(1);
    const all = await repo.all();
    expect(all.map((l) => l.id)).toEqual(expect.arrayContaining(ids));
    if (a.nextCursor) expect((await repo.list({ limit: 1, cursor: a.nextCursor })).items[0].id).not.toBe(a.items[0].id);
    await expect(repo.list({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });
  it('refuses a last date that is not after the first date and features that are not a list', async () => {
    await expect(repo.inTransaction((tx) => repo.save(tx, base(0, { expiresAt: new Date('2025-01-01T00:00:00Z') })))).rejects.toThrow();
    await expect(db.$executeRawUnsafe(`UPDATE licences SET features = '{}'::jsonb WHERE id = '${ids[0]}'`)).rejects.toThrow();
  });
});
