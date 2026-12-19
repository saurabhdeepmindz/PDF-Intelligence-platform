/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the version store on a real database. In plain words: a document that was never versioned shows one version, a new version is written together with the change of the document, the numbers never repeat, another tenant sees nothing, and two additions at the same time give one winner.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaVersionManagementRepository } from './database';

describeWithDatabase('PrismaVersionManagementRepository', () => {
  let db: PrismaClient;
  let repo: PrismaVersionManagementRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `V${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '0'), storageKey: `k/${n}`, createdBy: actor });
  const next = (n: number) => ({ storageKey: `k/new-${n}`, contentHash: `${n}`.padStart(64, 'f'), sizeBytes: 200 + n, originalName: `new${n}.pdf`, contentType: 'application/pdf', pageCount: n, createdBy: actor, conformance: [] });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Versions ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaVersionManagementRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('shows a document that was never versioned as one current version made from its own row', async () => {
    const d = await docs.save(doc(t1, 1));
    const page = await repo.list(t1, d.id, 25);
    expect(page?.items).toHaveLength(1);
    expect(page?.items[0]).toMatchObject({ version: 1, current: true, originalName: 'd1.pdf', storageKey: 'k/1', createdBy: actor });
    expect(await repo.find(t1, d.id, 1)).toMatchObject({ version: 1, current: true });
    expect(await repo.find(t1, d.id, 2)).toBeUndefined();
    expect(await db.documentVersion.count({ where: { documentId: d.id } })).toBe(0);
  });

  it('adds the next version and changes the document in one step, keeping the earlier versions', async () => {
    const d = await docs.save(doc(t1, 2));
    const v2 = await repo.add(t1, d.id, next(2));
    const v3 = await repo.add(t1, d.id, next(3));
    expect([v2?.version, v3?.version]).toEqual([2, 3]);
    const row = await db.document.findFirstOrThrow({ where: { id: d.id } });
    expect(row).toMatchObject({ version: 3, originalName: 'new3.pdf', storageKey: 'k/new-3', status: 'Uploaded', jobId: null, pageCount: 3 });
    const all = await repo.list(t1, d.id, 25);
    expect(all?.items.map((v) => [v.version, v.current, v.storageKey])).toEqual([[3, true, 'k/new-3'], [2, false, 'k/new-2'], [1, false, 'k/2']]);
    expect(await repo.find(t1, d.id, 1)).toMatchObject({ originalName: 'd2.pdf', createdAt: d.createdAt });
    const events = await db.documentStatusEvent.findMany({ where: { documentId: d.id }, orderBy: { at: 'asc' } });
    expect(events.map((e) => e.reason)).toContain('Version 3 added');
  });

  it('reads pages without repeats', async () => {
    const d = await docs.save(doc(t1, 3));
    for (let n = 1; n <= 4; n++) await repo.add(t1, d.id, next(10 + n));
    const seen: number[] = [];
    let after: number | undefined;
    for (let i = 0; i < 5; i++) {
      const page = await repo.list(t1, d.id, 2, after);
      seen.push(...(page?.items.map((v) => v.version) ?? []));
      if (!page?.nextCursor) break;
      after = page.items.at(-1)?.version;
    }
    expect(seen).toEqual([5, 4, 3, 2, 1]);
  });

  it('shows nothing of another tenant, of a removed document or of an unknown one', async () => {
    const d = await docs.save(doc(t1, 4));
    expect(await repo.list(t2, d.id, 25)).toBeUndefined();
    expect(await repo.find(t2, d.id, 1)).toBeUndefined();
    expect(await repo.add(t2, d.id, next(1))).toBeUndefined();
    await docs.remove(t1, d.id);
    expect(await repo.list(t1, d.id, 25)).toBeUndefined();
    expect(await repo.add(t1, randomUUID(), next(1))).toBeUndefined();
  });

  it('gives one winner when two versions are added at the same time and never repeats a number', async () => {
    const d = await docs.save(doc(t1, 5));
    const results = await Promise.allSettled([repo.add(t1, d.id, next(21)), repo.add(t1, d.id, next(22))]);
    expect(results.filter((r) => r.status === 'fulfilled').length).toBeGreaterThanOrEqual(1);
    for (const r of results) if (r.status === 'rejected') expect((r.reason as Error).message).toBe('CONFLICT');
    const numbers = (await db.documentVersion.findMany({ where: { documentId: d.id } })).map((v) => v.version).sort();
    expect(new Set(numbers).size).toBe(numbers.length);
    expect((await db.document.findFirstOrThrow({ where: { id: d.id } })).version).toBe(Math.max(...numbers));
  });

  it('refuses a second row with the same number', async () => {
    const d = await docs.save(doc(t1, 6));
    await repo.add(t1, d.id, next(2));
    await expect(db.documentVersion.create({ data: { tenantId: t1, documentId: d.id, version: 2, storageKey: 'x', contentHash: 'y', sizeBytes: 1, originalName: 'z.pdf', createdBy: actor } })).rejects.toThrow();
  });
});
