/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the AI providers. In plain words: these tests prove a provider is saved, found, paged, renamed, tested and removed, and that the database refuses a wrong kind or a duplicate name.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-004-S03
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-02
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaMultiProviderSupportRepository } from './database';

describeWithDatabase('PrismaMultiProviderSupportRepository', () => {
  let db: PrismaClient;
  let repo: PrismaMultiProviderSupportRepository;
  const actor = '00000000-0000-4000-8000-0000000000b3';
  const tag = `ZZ${Math.floor(Math.random() * 1e8)}`;

  beforeAll(() => { db = createDatabaseClient(TEST_DATABASE_URL as string); repo = new PrismaMultiProviderSupportRepository(db); });
  afterAll(async () => { await db.aiProvider.deleteMany({ where: { createdBy: actor } }); await db.$disconnect(); });

  it('saves, finds, pages, changes, tests and removes providers; the name is unique whatever the capitals', async () => {
    const a = await repo.inTransaction((tx) => repo.create(tx, { name: `${tag} A`, kind: 'cloud', adapter: 'openai', keyRef: 'kms-1', enabled: true, actorId: actor }));
    const b = await repo.inTransaction((tx) => repo.create(tx, { name: `${tag} B`, kind: 'local', adapter: 'openai_compatible', baseUrl: 'http://models.corp.example/v1', enabled: false, actorId: actor }));
    expect((await repo.find(a.id))?.keyRef).toBe('kms-1');
    expect(await repo.inTransaction((tx) => repo.nameTaken(`${tag.toLowerCase()} a`, undefined, tx))).toBe(true);
    expect(await repo.inTransaction((tx) => repo.nameTaken(`${tag} A`, a.id, tx))).toBe(false);
    const page = await repo.list({ limit: 1000 });
    expect(page.items.map((p) => p.id)).toEqual(expect.arrayContaining([a.id, b.id]));
    const first = await repo.list({ limit: 1 });
    expect(first.nextCursor).toBeDefined();
    expect((await repo.list({ limit: 1, cursor: first.nextCursor })).items[0].id).not.toBe(first.items[0].id);
    await expect(repo.list({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
    const changed = await repo.inTransaction((tx) => repo.update(tx, a.id, { name: `${tag} A2`, enabled: false, keyRef: 'kms-2', actorId: actor }));
    expect(changed).toMatchObject({ name: `${tag} A2`, enabled: false, keyRef: 'kms-2' });
    const at = new Date('2026-12-14T10:00:00Z');
    expect(await repo.setHealth(a.id, 'ok', at)).toMatchObject({ health: 'ok', healthCheckedAt: at });
    await repo.inTransaction((tx) => repo.remove(tx, b.id));
    expect(await repo.find(b.id)).toBeUndefined();
    await expect(repo.inTransaction((tx) => repo.remove(tx, b.id))).rejects.toThrow('PROVIDER_NOT_FOUND');
    await expect(repo.inTransaction((tx) => repo.update(tx, b.id, { enabled: true, actorId: actor }))).rejects.toThrow('PROVIDER_NOT_FOUND');
    await expect(repo.setHealth(b.id, 'ok', at)).rejects.toThrow('PROVIDER_NOT_FOUND');
  });

  it('the database refuses a duplicate name, a cloud provider with the local connector and a local model without an address', async () => {
    await repo.inTransaction((tx) => repo.create(tx, { name: `${tag} C`, kind: 'cloud', adapter: 'anthropic', enabled: true, actorId: actor }));
    await expect(repo.inTransaction((tx) => repo.create(tx, { name: `${tag} C`, kind: 'cloud', adapter: 'openai', enabled: true, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.create(tx, { name: `${tag} D`, kind: 'cloud', adapter: 'openai_compatible', enabled: true, actorId: actor }))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.create(tx, { name: `${tag} E`, kind: 'local', adapter: 'openai_compatible', enabled: true, actorId: actor }))).rejects.toThrow();
  });
});
