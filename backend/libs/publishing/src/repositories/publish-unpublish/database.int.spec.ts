/**
 * @file    database.int.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the publication repository against PostgreSQL: one row for each document, the walls between tenants and the clean-up with the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/publish-unpublish/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-05
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../../../../documents/src/repositories/single-file-upload';
import { PrismaPublicationsRepository } from './database';

describeWithDatabase('PrismaPublicationsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaPublicationsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `P${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `p${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '1'), storageKey: `k/p${n}`, createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Publication ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaPublicationsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.documentPublication.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  const put = async (c: ReturnType<typeof change>) => (await repo.save(c, await repo.find(c.tenantId, c.documentId)))!;
  const change = (tenantId: string, documentId: string, over: Record<string, unknown> = {}) => ({ tenantId, documentId, status: 'published' as const, version: 1, revision: 3, note: null, publishedBy: actor, publishedAt: new Date('2026-12-24T10:00:00Z'), unpublishedBy: null, unpublishedAt: null, ...over });

  it('keeps one row for each document and replaces the published version (AC-PUB-05)', async () => {
    const d = await docs.save(doc(t1, 1));
    expect(await repo.find(t1, d.id)).toBeUndefined();
    const a = await put(change(t1, d.id));
    expect(a).toMatchObject({ id: d.id, documentId: d.id, tenantId: t1, status: 'published', version: 1, revision: 3 });
    const b = await put(change(t1, d.id, { version: 2, revision: 7, note: 'newer' }));
    expect(b).toMatchObject({ id: d.id, version: 2, revision: 7, note: 'newer' });
    expect(await db.documentPublication.count({ where: { documentId: d.id } })).toBe(1);
    expect(b.createdAt).toEqual(a.createdAt);
  });
  it('keeps who published and who took it off (AC-PUB-04)', async () => {
    const d = await docs.save(doc(t1, 2));
    await put(change(t1, d.id));
    const off = await put(change(t1, d.id, { status: 'unpublished', unpublishedBy: 'someone', unpublishedAt: new Date('2026-12-25T10:00:00Z') }));
    expect(off).toMatchObject({ status: 'unpublished', publishedBy: actor, unpublishedBy: 'someone' });
    expect((await repo.find(t1, d.id))!.unpublishedAt).toEqual(new Date('2026-12-25T10:00:00Z'));
  });
  it('does not show the publication to another tenant or for a bad identifier (AC-SEC-PUB-01)', async () => {
    const d = await docs.save(doc(t1, 3));
    await put(change(t1, d.id));
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.find(t1, 'not-an-id')).toBeUndefined();
  });
  it('saves only when nobody changed the publication since it was read, so two publishers cannot both win (AC-PUB-05)', async () => {
    const d = await docs.save(doc(t1, 5));
    const none = await repo.find(t1, d.id);
    expect(await repo.save(change(t1, d.id), none)).toMatchObject({ status: 'published', version: 1 });
    expect(await repo.save(change(t1, d.id, { version: 2 }), none)).toBeUndefined();   // created by someone else meanwhile
    const read = (await repo.find(t1, d.id))!;
    expect(await repo.save(change(t1, d.id, { version: 2, revision: 4 }), read)).toMatchObject({ version: 2, revision: 4 });
    expect(await repo.save(change(t1, d.id, { version: 3, revision: 5 }), read)).toBeUndefined();   // changed by someone else meanwhile
    expect((await repo.find(t1, d.id))!.version).toBe(2);
    const results = await Promise.all([1, 2, 3, 4].map((n) => repo.save(change(t1, d.id, { version: 10 + n, revision: 1 }), read)));
    expect(results.filter(Boolean).length).toBeLessThanOrEqual(1);
  });
  it('goes away with its document', async () => {
    const d = await docs.save(doc(t1, 4));
    await put(change(t1, d.id));
    await db.document.delete({ where: { id: d.id } });
    expect(await repo.find(t1, d.id)).toBeUndefined();
  });
});
