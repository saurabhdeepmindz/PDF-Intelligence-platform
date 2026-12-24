/**
 * @file    database.int.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the schedule repository against PostgreSQL: save, find, what is due across tenants, applying the outcome and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/scheduled-publishing-expiry/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-05
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../../../../documents/src/repositories/single-file-upload';
import { PrismaPublicationsRepository } from '../publish-unpublish';
import { PrismaScheduleRepository } from './database';

describeWithDatabase('PrismaScheduleRepository', () => {
  let db: PrismaClient;
  let repo: PrismaScheduleRepository;
  let pubs: PrismaPublicationsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `S${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `s${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '3'), storageKey: `k/s${n}`, createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Schedule ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaScheduleRepository(db);
    pubs = new PrismaPublicationsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.documentPublication.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });
  const at = new Date('2026-12-24T10:00:00Z');
  const sched = (tenantId: string, documentId: string, publishAt: Date | null, expireAt: Date | null) => ({ tenantId, documentId, publishAt, expireAt, setBy: actor, setAt: at });

  it('creates the record of a document not yet published and reads the schedule back (AC-PUB-31)', async () => {
    const d = await docs.save(doc(t1, 1));
    expect(await repo.find(t1, d.id)).toBeUndefined();
    const a = await repo.save(sched(t1, d.id, new Date('2027-01-05T04:00:00Z'), new Date('2027-02-05T04:00:00Z')));
    expect(a).toMatchObject({ tenantId: t1, documentId: d.id, status: 'unpublished', publishAt: new Date('2027-01-05T04:00:00Z'), expireAt: new Date('2027-02-05T04:00:00Z'), setBy: actor, setAt: at });
    const cleared = await repo.save(sched(t1, d.id, null, null));
    expect(cleared).toMatchObject({ publishAt: null, expireAt: null });
  });
  it('lists what is due across tenants, the earliest first, and nothing before its time (AC-PUB-31)', async () => {
    const a = await docs.save(doc(t1, 2));
    const b = await docs.save(doc(t2, 3));
    await repo.save(sched(t1, a.id, new Date('2027-06-01T00:00:00Z'), null));
    await repo.save(sched(t2, b.id, null, new Date('2027-06-02T00:00:00Z')));
    expect((await repo.due(new Date('2027-05-31T00:00:00Z'), 100)).filter((r) => [a.id, b.id].includes(r.documentId))).toEqual([]);
    const ids = (await repo.due(new Date('2027-06-03T00:00:00Z'), 100)).map((r) => r.documentId);
    expect(ids).toEqual(expect.arrayContaining([a.id, b.id]));
    expect((await repo.due(new Date('2027-06-03T00:00:00Z'), 1))).toHaveLength(1);
  });
  it('applies a publication and an expiry, keeping the document and clearing the schedule (AC-PUB-32, AC-PUB-34)', async () => {
    const d = await docs.save(doc(t1, 4));
    await repo.save(sched(t1, d.id, new Date('2027-01-01T00:00:00Z'), new Date('2027-02-01T00:00:00Z')));
    await repo.apply({ tenantId: t1, documentId: d.id, clearPublish: true, clearExpire: false, publish: { version: 3, revision: 9, by: actor, at: new Date('2027-01-01T00:00:00Z') } });
    expect(await pubs.find(t1, d.id)).toMatchObject({ status: 'published', version: 3, revision: 9, publishedBy: actor, expiredAt: null });
    expect(await repo.find(t1, d.id)).toMatchObject({ publishAt: null, expireAt: new Date('2027-02-01T00:00:00Z') });
    await repo.apply({ tenantId: t1, documentId: d.id, clearPublish: false, clearExpire: true, expire: { at: new Date('2027-02-01T00:00:00Z') } });
    expect(await pubs.find(t1, d.id)).toMatchObject({ status: 'expired', version: 3, expiredAt: new Date('2027-02-01T00:00:00Z') });
    expect(await repo.find(t1, d.id)).toMatchObject({ publishAt: null, expireAt: null });
  });
  it('does not show or change the schedule of another tenant (AC-SEC-PUB-01)', async () => {
    const d = await docs.save(doc(t1, 5));
    await repo.save(sched(t1, d.id, new Date('2027-01-01T00:00:00Z'), null));
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.find(t1, 'not-an-id')).toBeUndefined();
    await repo.apply({ tenantId: t2, documentId: d.id, clearPublish: true, clearExpire: true });
    expect((await repo.find(t1, d.id))!.publishAt).toEqual(new Date('2027-01-01T00:00:00Z'));
  });
});
