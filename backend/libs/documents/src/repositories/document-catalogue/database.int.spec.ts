/**
 * @file    database.int.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the catalogue store on a real database. In plain words: every sort reads whole pages without repeats, the filters and the search work, removed documents and other tenants stay out, and a page continues from its cursor.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { SORTS } from '../../catalogue-rules';
import type { SortName } from '../../catalogue-rules';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaDocumentCatalogueRepository } from './database';

describeWithDatabase('PrismaDocumentCatalogueRepository', () => {
  let db: PrismaClient;
  let repo: PrismaDocumentCatalogueRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ce';
  const doc = (tenantId: string, n: number, over: Record<string, unknown> = {}) => ({ id: randomUUID(), tenantId, title: `T${(n * 5) % 7}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 * ((n * 3) % 5), contentHash: String(n).padStart(64, '0'), storageKey: `k/${n}`, createdBy: actor, ...over });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Catalogue ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaDocumentCatalogueRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
    for (let n = 1; n <= 7; n++) await docs.save(doc(t1, n, n === 2 ? { tags: ['invoice'], description: 'Annual Report' } : n === 3 ? { tags: ['invoice'] } : {}));
    await docs.save(doc(t2, 1, { tags: ['invoice'] }));
    const gone = await docs.save(doc(t1, 8));
    await docs.remove(t1, gone.id);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it.each(Object.keys(SORTS))('reads the documents of the tenant in pages without repeats, sorted %s', async (sort) => {
    const seen: { title: string; sizeBytes: number; createdAt: Date; id: string }[] = [];
    let cursor;
    for (let guard = 0; guard < 10; guard++) {
      const page = await repo.list(t1, { limit: 3, sort: sort as SortName, cursor });
      seen.push(...page.items);
      if (!page.nextCursor) break;
      cursor = (await import('../../catalogue-rules')).decodeCursor(page.nextCursor, sort as SortName);
    }
    expect(seen).toHaveLength(7);
    expect(new Set(seen.map((r) => r.id)).size).toBe(7);
    const { field, dir } = SORTS[sort as SortName];
    const key = (r: (typeof seen)[number]) => (field === 'createdAt' ? r.createdAt.getTime() : r[field]);
    for (let i = 1; i < seen.length; i++) expect(dir === 'asc' ? key(seen[i - 1]) <= key(seen[i]) : key(seen[i - 1]) >= key(seen[i])).toBe(true);
  });
  it('filters by tag and status, searches text and leaves out other tenants and removed documents', async () => {
    const q = { limit: 25, sort: '-created_at' as const };
    expect((await repo.list(t1, { ...q, tag: 'invoice' })).items).toHaveLength(2);
    expect((await repo.list(t1, { ...q, q: 'annual REPORT' })).items.map((r) => r.tags)).toEqual([['invoice']]);
    expect((await repo.list(t1, { ...q, q: 'd4.pdf' })).items).toHaveLength(1);
    expect((await repo.list(t1, { ...q, status: 'Quarantined' })).items).toHaveLength(0);
    expect((await repo.list(t1, { ...q, status: 'Uploaded' })).items).toHaveLength(7);
    expect((await repo.list(t1, q)).items.every((r) => r.tenantId === t1)).toBe(true);
    expect((await repo.list(t2, q)).items).toHaveLength(1);
    expect((await repo.list(t1, { ...q, q: "x'; DROP TABLE documents;--" })).items).toHaveLength(0);
  });
});
