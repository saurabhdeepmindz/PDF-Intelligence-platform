/**
 * @file    database.int.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the store of reviews against a real database: a review is opened once per document, read back whole and never seen by another tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01
 * @contract none
 * @subtask  ST-REV01-001-BE-05
 */




import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaReviewsRepository } from './database';

describeWithDatabase('PrismaReviewsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaReviewsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `C${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '0'), storageKey: `k/${n}`, createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Review ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaReviewsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.documentReview.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  const node = { id: 's1', parentId: null, level: 1, order: 1, number: '1', title: 'Fees', text: 'Late fee.', source: { page: 1, bbox: { x: 1, y: 2, width: 3, height: 4 } }, confidence: 0.9, needsReview: false, reason: null, original: { number: '1', title: 'Fees', text: 'Late fee.' }, edited: false, removed: false };
  const summary = { nodes: 1, flagged: 0, minConfidence: 0.9, reviewRequired: false, reason: null, threshold: 0.8 };

  it('opens the review of a document once and reads it back whole (AC-REV-01)', async () => {
    const d = await docs.save(doc(t1, 1));
    const first = await repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: 2, nodes: [node], summary, openedBy: actor });
    expect(first.created).toBe(true);
    expect(first.row).toMatchObject({ id: d.id, tenantId: t1, status: 'open', revision: 1, structureVersion: 2, claimedBy: null, assignedTo: null, summary });
    expect(first.row.nodes[0]).toEqual(node);
    const second = await repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: null, nodes: [], summary, openedBy: 'someone-else' });
    expect(second.created).toBe(false);
    expect(second.row.nodes).toHaveLength(1);
    expect(second.row.openedBy).toBe(actor);
    expect((await repo.find(t1, d.id))!.nodes[0].title).toBe('Fees');
  });
  it('lets two callers open the same review at once and gives both the same one', async () => {
    const d = await docs.save(doc(t1, 2));
    const open = () => repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: null, nodes: [node], summary, openedBy: actor });
    const [a, b] = await Promise.all([open(), open()]);
    expect([a.created, b.created].filter(Boolean)).toHaveLength(1);
    expect(a.row.id).toBe(b.row.id);
  });
  it('never gives a review to another tenant, and a bad identifier is nothing', async () => {
    const d = await docs.save(doc(t1, 3));
    await repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: null, nodes: [node], summary, openedBy: actor });
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.find(t1, 'not-an-id')).toBeUndefined();
    expect(await repo.find(t1, randomUUID())).toBeUndefined();
  });
});
