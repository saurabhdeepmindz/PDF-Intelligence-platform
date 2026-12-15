/**
 * @file    database.int.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the statement records on a real database. In plain words: a statement is written once, never changed (the database refuses an update), corrections are added next to it, the list is paged newest month first, and the usage records are broken down by source.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaUsageMeteringRepository } from '../usage-metering';
import { PrismaUsageReportsExportRepository } from './database';

describeWithDatabase('PrismaUsageReportsExportRepository', () => {
  let db: PrismaClient;
  let repo: PrismaUsageReportsExportRepository;
  let usage: PrismaUsageMeteringRepository;
  let t1: string;
  let t2: string;
  let sid: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c6';
  const lines = [{ metric: 'documents' as const, quantity: 5 }];

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Stmt ${n} ${Math.random()}`, shortCode: `S${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one');
    t2 = await make('two');
    repo = new PrismaUsageReportsExportRepository(db);
    usage = new PrismaUsageMeteringRepository(db);
  });
  afterAll(async () => {
    await db.usageRecord.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.usageAdjustment.deleteMany({ where: { statement: { tenantId: { in: [t1, t2] } } } });
    await db.usageStatement.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('writes a statement once: a second one for the same tenant and month is skipped', async () => {
    const a = await repo.inTransaction((tx) => repo.issue(tx, { tenantId: t1, period: '2026-11', lines, actorId: actor }));
    sid = (a as NonNullable<typeof a>).id;
    expect(a).toMatchObject({ tenantId: t1, period: '2026-11', lines, adjustments: [] });
    expect(await repo.inTransaction((tx) => repo.issue(tx, { tenantId: t1, period: '2026-11', lines: [{ metric: 'pages', quantity: 9 }], actorId: actor }))).toBeUndefined();
    expect((await repo.find(sid))?.lines).toEqual(lines);
    await repo.inTransaction((tx) => repo.issue(tx, { tenantId: t2, period: '2026-11', lines, actorId: actor }));
    await repo.inTransaction((tx) => repo.issue(tx, { tenantId: t1, period: '2026-10', lines, actorId: actor }));
  });
  it('refuses to change an issued statement or an adjustment, whatever asks', async () => {
    await expect(db.usageStatement.update({ where: { id: sid }, data: { lines: [] } })).rejects.toThrow(/cannot be changed/);
    const adj = await repo.inTransaction((tx) => repo.addAdjustment(tx, { statementId: sid, lines: [{ metric: 'documents', quantity: -2 }], reason: 'Counted twice', actorId: actor }));
    await expect(db.usageAdjustment.update({ where: { id: adj.id }, data: { reason: 'changed' } })).rejects.toThrow(/cannot be changed/);
    expect((await repo.find(sid))?.adjustments).toEqual([expect.objectContaining({ id: adj.id, reason: 'Counted twice', lines: [{ metric: 'documents', quantity: -2 }] })]);
  });
  it('refuses an adjustment with no line, a short reason, and a wrong month on a statement', async () => {
    await expect(db.usageAdjustment.create({ data: { statementId: sid, lines: [], reason: 'enough' } })).rejects.toThrow();
    await expect(db.usageAdjustment.create({ data: { statementId: sid, lines: [{ metric: 'pages', quantity: 1 }], reason: 'x' } })).rejects.toThrow();
    await expect(db.usageStatement.create({ data: { tenantId: t1, period: '2026-13', lines: [] } })).rejects.toThrow();
  });
  it('lists newest month first, in pages, for one tenant or all, and refuses a wrong cursor', async () => {
    const mine = await repo.list({ tenantId: t1, limit: 1 });
    expect(mine.items.map((s) => s.period)).toEqual(['2026-11']);
    expect((await repo.list({ tenantId: t1, limit: 1, cursor: mine.nextCursor })).items.map((s) => s.period)).toEqual(['2026-10']);
    expect((await repo.list({ period: '2026-11', limit: 100 })).items.map((s) => s.tenantId)).toEqual(expect.arrayContaining([t1, t2]));
    await expect(repo.list({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });
  it('gives the statements of a month for an export, and knows whether a tenant exists', async () => {
    expect((await repo.forExport({ tenantId: t1, period: '2026-11' }))[0].adjustments).toHaveLength(1);
    expect(await repo.forExport({ tenantId: t2, period: '2026-10' })).toEqual([]);
    expect(await repo.tenantExists(t1)).toBe(true);
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
  it('breaks the use of a month down by the kind of source and lists the tenants that had use', async () => {
    const at = new Date('2026-11-10T00:00:00Z');
    await usage.add({ tenantId: t1, metric: 'documents', quantity: 3, sourceType: 'job', sourceId: 'j1', occurredAt: at });
    await usage.add({ tenantId: t1, metric: 'documents', quantity: 2, sourceType: 'document', sourceId: 'd1', occurredAt: at });
    await usage.add({ tenantId: t1, metric: 'storage_mb', quantity: 300, sourceType: 'storage_reading', sourceId: 's1', occurredAt: at });
    const range = { from: new Date('2026-11-01T00:00:00Z'), to: new Date('2026-12-01T00:00:00Z') };
    expect(await usage.breakdown({ tenantId: t1, ...range })).toEqual({ documents: { job: 3, document: 2 } });
    expect(await usage.tenantsWithRecords(range)).toContain(t1);
    expect(await usage.tenantsWithRecords({ from: new Date('2020-01-01T00:00:00Z'), to: new Date('2020-02-01T00:00:00Z') })).not.toContain(t1);
  });
});
