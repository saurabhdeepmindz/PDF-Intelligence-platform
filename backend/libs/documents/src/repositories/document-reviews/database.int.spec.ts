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

  it('lists the reviews of a tenant oldest first by status and lowest confidence, one page at a time, and counts them (AC-REV-16, AC-REV-17, AC-REV-19)', async () => {
    const ids: string[] = [];
    for (const [n, min] of [[30, 0.3], [31, 0.9], [32, 0.5]] as const) {
      const d = await docs.save(doc(t1, n));
      await repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: null, nodes: [node], summary: { ...summary, minConfidence: min }, openedBy: actor });
      ids.push(d.id);
    }
    await db.documentReview.updateMany({ where: { id: ids[1] }, data: { status: 'approved' } });
    const mine = (rows: { id: string }[]) => rows.map((r) => r.id).filter((i) => ids.includes(i));
    expect(mine(await repo.queue(t1, { limit: 100 }))).toEqual(ids);
    expect(mine(await repo.queue(t1, { limit: 100, status: 'approved' }))).toEqual([ids[1]]);
    expect(mine(await repo.queue(t1, { limit: 100, maxConfidence: 0.5 }))).toEqual([ids[0], ids[2]]);
    const page = await repo.queue(t1, { limit: 100 });
    const at = page.findIndex((r) => r.id === ids[0]);
    const next = await repo.queue(t1, { limit: 1, after: { at: page[at].createdAt, id: page[at].id } });
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe(page[at + 1].id);
    expect('nodes' in page[0]).toBe(false);
    const counts = await repo.counts(t1);
    expect(counts.approved).toBeGreaterThanOrEqual(1);
    expect(await repo.queue(t2, { limit: 100 })).toEqual([]);
    expect(await repo.counts(t2)).toEqual({ open: 0, in_progress: 0, returned: 0, approved: 0 });
  });

  const change = (tenantId: string, id: string, expectedRevision: number, title: string) => ({ tenantId, reviewId: id, expectedRevision, nodes: [{ ...node, title, edited: true }], summary, status: 'in_progress' as const, claimedBy: actor, claimedAt: new Date(), event: { actorId: actor, kind: 'edit_node' as const, nodeId: 's1', before: { title: 'Fees' }, after: { title } } });
  const openFor = async (n: number) => { const d = await docs.save(doc(t1, n)); await repo.open({ id: d.id, tenantId: t1, documentId: d.id, version: 1, structureVersion: null, nodes: [node], summary, openedBy: actor }); return d.id; };

  it('saves a change and its event together and raises the revision (AC-REV-05)', async () => {
    const id = await openFor(10);
    const saved = await repo.change(change(t1, id, 1, 'Late fees'));
    expect(saved).toMatchObject({ revision: 2, status: 'in_progress', claimedBy: actor });
    expect(saved!.nodes[0].title).toBe('Late fees');
    const events = await db.reviewEvent.findMany({ where: { reviewId: id } });
    expect(events).toEqual([expect.objectContaining({ seq: 2, tenantId: t1, actorId: actor, kind: 'edit_node', nodeId: 's1', before: { title: 'Fees' }, after: { title: 'Late fees' }, undoOf: null })]);
  });
  it('writes nothing when the review was changed meanwhile (AC-REV-07)', async () => {
    const id = await openFor(11);
    expect(await repo.change(change(t1, id, 1, 'First'))).toBeDefined();
    expect(await repo.change(change(t1, id, 1, 'Second'))).toBeUndefined();
    expect((await repo.find(t1, id))!.nodes[0].title).toBe('First');
    expect(await db.reviewEvent.count({ where: { reviewId: id } })).toBe(1);
  });
  it('lets only one of two changes at the same revision win', async () => {
    const id = await openFor(12);
    const [a, b] = await Promise.all([repo.change(change(t1, id, 1, 'A')), repo.change(change(t1, id, 1, 'B'))]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect((await repo.find(t1, id))!.revision).toBe(2);
    expect(await db.reviewEvent.count({ where: { reviewId: id } })).toBe(1);
  });
  it('leaves the review as it was when the event cannot be written (rollback)', async () => {
    const id = await openFor(13);
    await db.reviewEvent.create({ data: { tenantId: t1, reviewId: id, seq: 2, actorId: actor, kind: 'edit_node', before: {}, after: {} } });   // the place of the next event is taken
    await expect(repo.change(change(t1, id, 1, 'Lost'))).rejects.toBeDefined();
    const kept = (await repo.find(t1, id))!;
    expect(kept.revision).toBe(1);
    expect(kept.nodes[0].title).toBe('Fees');
  });
  it('never changes the review of another tenant', async () => {
    const id = await openFor(14);
    expect(await repo.change(change(t2, id, 1, 'Mine'))).toBeUndefined();
    expect((await repo.find(t1, id))!.revision).toBe(1);
  });
  it('saves an approval with the change and reads the decisions back in order; nothing is kept when the revision is stale (AC-REV-21, AC-REV-25)', async () => {
    const id = await openFor(40);
    const base = change(t1, id, 1, 'x');
    expect(await repo.change({ ...base, expectedRevision: 5, approvalLevel: 1, approval: { level: 1, decision: 'approved', actorId: actor, reason: null } })).toBeUndefined();
    expect(await repo.approvals(t1, id)).toEqual([]);
    const one = await repo.change({ ...base, status: 'in_progress', approvalLevel: 1, approval: { level: 1, decision: 'approved', actorId: actor, reason: 'ok' }, event: { actorId: actor, kind: 'approve', nodeId: null, before: {}, after: {} } });
    expect(one).toMatchObject({ approvalLevel: 1, revision: 2 });
    const two = await repo.change({ ...base, expectedRevision: 2, status: 'returned', approvalLevel: 0, approval: { level: 2, decision: 'returned', actorId: 'b', reason: 'wrong' }, event: { actorId: 'b', kind: 'return', nodeId: null, before: {}, after: {} } });
    expect(two).toMatchObject({ approvalLevel: 0, revision: 3 });
    const kept = await repo.change({ ...base, expectedRevision: 3 });
    expect(kept!.approvalLevel).toBe(0);
    expect((await repo.approvals(t1, id)).map((a) => [a.level, a.decision, a.actorId, a.reason, a.revision])).toEqual([[1, 'approved', actor, 'ok', 2], [2, 'returned', 'b', 'wrong', 3]]);
    expect(await repo.approvals(t2, id)).toEqual([]);
    expect(await repo.approvals(t1, 'bad')).toEqual([]);
  });
  it('gives the changes newest first, one page at a time, one change by its revision, and the revisions that were undone (AC-REV-26, AC-REV-28)', async () => {
    const id = await openFor(50);
    await repo.change(change(t1, id, 1, 'a'));
    await repo.change(change(t1, id, 2, 'b'));
    await repo.change({ ...change(t1, id, 3, 'c'), event: { actorId: actor, kind: 'undo', nodeId: 's1', before: {}, after: {}, undoOf: 2 } });
    expect((await repo.history(t1, id, { limit: 10 })).map((e) => [e.seq, e.kind, e.undoOf])).toEqual([[4, 'undo', 2], [3, 'edit_node', null], [2, 'edit_node', null]]);
    expect((await repo.history(t1, id, { limit: 1, before: 4 })).map((e) => e.seq)).toEqual([3]);
    expect((await repo.eventAt(t1, id, 3))!.after).toEqual({ title: 'b' });
    expect(await repo.eventAt(t1, id, 99)).toBeUndefined();
    expect(await repo.undone(t1, id)).toEqual([2]);
    expect(await repo.history(t2, id, { limit: 10 })).toEqual([]);
    expect(await repo.eventAt(t2, id, 3)).toBeUndefined();
    expect(await repo.undone(t2, id)).toEqual([]);
    expect(await repo.history(t1, 'bad', { limit: 10 })).toEqual([]);
  });
  it('keeps the machine value from the first correction on and the latest corrected value, with who verified it, in the same step as the change (AC-REV-35, AC-REV-36)', async () => {
    const id = await openFor(60);
    const fix = (value: string, by: string) => ({ extractionId: 'f1', kind: 'field' as const, original: { label: 'name', value: 'Asha' }, current: { label: 'name', value }, verifiedBy: by });
    expect(await repo.change({ ...change(t1, id, 9, 'x'), correction: fix('stale', actor) })).toBeUndefined();
    expect(await repo.corrections(t1, id)).toEqual([]);
    await repo.change({ ...change(t1, id, 1, 'x'), correction: fix('Asha R', actor) });
    await repo.change({ ...change(t1, id, 2, 'y'), correction: { ...fix('Asha Rao', 'b'), original: { label: 'name', value: 'other' } } });
    const [k] = await repo.corrections(t1, id);
    expect(k).toMatchObject({ extractionId: 'f1', kind: 'field', current: { value: 'Asha Rao' }, original: { value: 'Asha' }, verifiedBy: 'b' });
    expect(await repo.corrections(t1, id)).toHaveLength(1);
    expect(await repo.corrections(t2, id)).toEqual([]);
    expect(await repo.corrections(t1, 'bad')).toEqual([]);
  });
});
