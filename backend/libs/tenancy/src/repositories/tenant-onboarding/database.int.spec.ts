/**
 * @file    database.int.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant repository against a real PostgreSQL (the throwaway test database). In plain words: these tests prove tenants are saved, found, listed in pages and rolled back correctly, and that hostile text is stored as plain text. Skipped when no test database is configured.
 *
 * @tc       TC-TEN01-004-S03 (supporting)
 * @story    US-TEN01-004
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-03
 * @contract API-TEN-01, API-TEN-02
 * @subtask  ST-TEN01-004-BE-03
 */
import { createDatabaseClient, PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from './database';

// Task 3 of sprint S03: the repository against a real PostgreSQL (the test database of docker-compose.test.yml).
describeWithDatabase('PrismaTenantOnboardingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaTenantOnboardingRepository;
  const planId = '00000000-0000-4000-8000-000000000002';
  const actor = '00000000-0000-4000-8000-0000000000aa';
  const fresh = (over: Record<string, unknown> = {}) => ({
    name: `Repo tenant ${Math.random()}`, shortCode: `R${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared' as const, region: 'in-mumbai', planId, status: 'onboarding' as const, actorId: actor, ...over,
  });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'repo-plan', name: 'Repo plan' } });
    repo = new PrismaTenantOnboardingRepository(db);
  });
  afterAll(async () => { await db.tenant.deleteMany({ where: { createdBy: actor } }); await db.$disconnect(); });

  it('saves a new tenant and finds it again', async () => {
    const saved = await repo.inTransaction((tx) => repo.save(tx, fresh()));
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(saved.createdBy).toBe(actor);
    expect(await repo.find(saved.id)).toMatchObject({ id: saved.id, status: 'onboarding' });
  });

  it('finds nothing for an unknown id', async () => {
    expect(await repo.find('00000000-0000-4000-8000-00000000ffff')).toBeUndefined();
  });

  it('changes only the fields given', async () => {
    const saved = await repo.inTransaction((tx) => repo.save(tx, fresh()));
    const changed = await repo.inTransaction((tx) => repo.save(tx, { id: saved.id, status: 'suspended', previousStatus: 'onboarding', actorId: actor }));
    expect(changed).toMatchObject({ name: saved.name, status: 'suspended', previousStatus: 'onboarding' });
    const cleared = await repo.inTransaction((tx) => repo.save(tx, { id: saved.id, status: 'onboarding', previousStatus: null, actorId: actor }));
    expect(cleared.previousStatus).toBeUndefined();
  });

  it('refuses a duplicate name, a duplicate short code and an unknown plan with named errors', async () => {
    const first = await repo.inTransaction((tx) => repo.save(tx, fresh()));
    await expect(repo.inTransaction((tx) => repo.save(tx, fresh({ name: first.name })))).rejects.toThrow('TENANT_NAME_TAKEN');
    await expect(repo.inTransaction((tx) => repo.save(tx, fresh({ shortCode: first.shortCode })))).rejects.toThrow('TENANT_SHORT_CODE_TAKEN');
    await expect(repo.inTransaction((tx) => repo.save(tx, fresh({ planId: '00000000-0000-4000-8000-0000000000ee' })))).rejects.toThrow('PLAN_NOT_FOUND');
  });

  it('refuses a change to a row that is not there', async () => {
    await expect(repo.inTransaction((tx) => repo.save(tx, { id: '00000000-0000-4000-8000-00000000fffe', status: 'active', actorId: actor }))).rejects.toThrow('TENANT_NOT_FOUND');
  });

  it('rollback test: when a later step fails, the saved row is gone', async () => {
    const draft = fresh();
    await expect(repo.inTransaction(async (tx) => { await repo.save(tx, draft); throw new Error('AUDIT_DOWN'); })).rejects.toThrow('AUDIT_DOWN');
    expect(await db.tenant.findFirst({ where: { name: draft.name } })).toBeNull();
  });

  it('remove marks the row removed and keeps it', async () => {
    const saved = await repo.inTransaction((tx) => repo.save(tx, fresh()));
    const gone = await repo.inTransaction((tx) => repo.remove(tx, saved.id, actor));
    expect(gone.status).toBe('removed');
    expect(await repo.find(saved.id)).toMatchObject({ status: 'removed' });
  });

  it('lists in a stable order and pages with a cursor', async () => {
    const tag = `Page${Math.floor(Math.random() * 1e6)}`;
    for (let i = 0; i < 5; i++) await repo.inTransaction((tx) => repo.save(tx, fresh({ name: `${tag} ${i}` })));
    const seen: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await repo.list({ limit: 2, cursor });
      expect(page.items.length).toBeLessThanOrEqual(2);
      seen.push(...page.items.map((t) => t.id));
      cursor = page.nextCursor;
    } while (cursor);
    expect(new Set(seen).size).toBe(seen.length);
    // Other test files add tenants to the same database while this one pages, so the check is: the five made here are all seen, once each.
    const mine = await db.tenant.findMany({ where: { name: { startsWith: tag } }, select: { id: true } });
    expect(mine).toHaveLength(5);
    for (const m of mine) expect(seen).toContain(m.id);
  }, 60_000); // the shared test database grows with every contract-test run, and this test pages through all of it two rows at a time

  it('onlyId limits the read to one tenant (what a tenant administrator sees)', async () => {
    const a = await repo.inTransaction((tx) => repo.save(tx, fresh()));
    await repo.inTransaction((tx) => repo.save(tx, fresh()));
    const page = await repo.list({ limit: 25, onlyId: a.id });
    expect(page.items.map((t) => t.id)).toEqual([a.id]);
    expect(page.nextCursor).toBeUndefined();
  });

  it('a hostile text in the name is stored as plain text, never run (S03)', async () => {
    const name = `x'; DROP TABLE tenants;-- ${Math.random()}`;
    const saved = await repo.inTransaction((tx) => repo.save(tx, fresh({ name })));
    expect((await repo.find(saved.id))?.name).toBe(name);
    expect(await db.tenant.count()).toBeGreaterThan(0);
  });

  it('refuses a bad cursor', async () => {
    await expect(repo.list({ limit: 2, cursor: 'not-a-real-cursor!' })).rejects.toThrow('CURSOR_INVALID');
  });
});
