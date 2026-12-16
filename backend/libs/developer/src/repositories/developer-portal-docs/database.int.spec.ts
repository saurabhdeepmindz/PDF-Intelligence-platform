/**
 * @file    database.int.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the portal page store on a real database. In plain words: pages are read in order of name and a change touches one page only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaDeveloperPortalDocsRepository } from './database';

describeWithDatabase('PrismaDeveloperPortalDocsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaDeveloperPortalDocsRepository;
  const actor = '00000000-0000-4000-8000-0000000000c9';
  const PAGE = 'code-samples';
  let before: { title: string; body: string; appliesToVersion: string };

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    repo = new PrismaDeveloperPortalDocsRepository(db);
    before = await db.portalPage.findUniqueOrThrow({ where: { pageId: PAGE }, select: { title: true, body: true, appliesToVersion: true } });
  });
  afterAll(async () => {
    await db.portalPage.update({ where: { pageId: PAGE }, data: { ...before, updatedBy: null } });
    await db.$disconnect();
  });

  it('has the five first pages, in order of name', async () => {
    const all = await repo.list({ limit: 50 });
    expect(all.items.map((p) => p.pageId)).toEqual(expect.arrayContaining(['getting-started', 'authentication', 'api-reference', 'code-samples', 'sandbox']));
    const names = all.items.map((p) => p.pageId);
    expect(names).toEqual([...names].sort());
  });
  it('pages without repeating and refuses a cursor it did not make', async () => {
    const a = await repo.list({ limit: 2 });
    const b = await repo.list({ limit: 2, cursor: a.nextCursor });
    expect(b.items[0].pageId).not.toBe(a.items[1].pageId);
    expect(a.items).toHaveLength(2);
    await expect(repo.list({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });
  it('changes one page and leaves the others', async () => {
    const others = (await repo.list({ limit: 50 })).items.filter((p) => p.pageId !== PAGE).map((p) => p.title);
    const row = await repo.update({ pageId: PAGE, title: 'Samples changed', body: 'New body', appliesToVersion: 'v1', actorId: actor });
    expect(row).toMatchObject({ pageId: PAGE, title: 'Samples changed', updatedBy: actor });
    expect((await repo.list({ limit: 50 })).items.filter((p) => p.pageId !== PAGE).map((p) => p.title)).toEqual(others);
  });
  it('answers nothing for an unknown page, and the database refuses a bad title', async () => {
    expect(await repo.update({ pageId: 'no-such-page', title: 'Title', body: 'x', appliesToVersion: 'v1', actorId: actor })).toBeUndefined();
    await expect(repo.update({ pageId: PAGE, title: 'x', body: 'x', appliesToVersion: 'v1', actorId: actor })).rejects.toThrow();
  });
});
