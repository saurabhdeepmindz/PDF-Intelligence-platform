/**
 * @file    review-node-operations.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the service that changes the tree of a review: each operation is saved with its record, refused when the review moved on, held by another reviewer or approved, and never reaches another tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-05
 */




import type { ReviewNode } from '../review/draft';
import { ADMIN, OTHER, TA, code } from '../testing/structure-fixture';
import { InMemoryReviews } from '../testing/in-memory-reviews';
import { ReviewNodeOperationsService } from './review-node-operations.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const BOX = { x: 1, y: 2, width: 3, height: 4 };
const node = (id: string, order: number, number: string, title: string, needsReview = false): ReviewNode => ({ id, parentId: null, level: 1, order, number, title, text: `Text of ${title}`, source: { page: order, bbox: BOX }, confidence: needsReview ? 0.4 : 0.9, needsReview, reason: needsReview ? 'doubtful' : null, original: { number, title, text: `Text of ${title}` }, edited: false, removed: false });
const OTHER_REVIEWER = { ...TA, userId: '00000000-0000-4000-8000-0000000000a2' };

async function setup(status: 'open' | 'approved' = 'open') {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const mem = new InMemoryReviews();
  await mem.open({ id: DOC, tenantId: TA.tenantId, documentId: DOC, version: 1, structureVersion: null, nodes: [node('s1', 1, '1.', 'Fees'), node('s2', 2, '2.', 'Terms', true), node('s3', 3, '3.', 'Law')], summary: { nodes: 3, flagged: 1, minConfidence: 0.4, reviewRequired: true, reason: '1 of 3 sections are doubtful', threshold: 0.8 }, openedBy: TA.userId });
  if (status === 'approved') mem.store.set(DOC, { ...mem.store.get(DOC)!, status: 'approved' });
  let clock = new Date('2026-12-24T10:00:00Z');
  const svc = new ReviewNodeOperationsService({ find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? ({ id: DOC, tenantId: t, title: 'C', version: 1, status: 'Completed' } as never) : undefined) }, mem, audit, () => clock);
  return { svc, mem, written, tick: (min: number) => { clock = new Date(clock.getTime() + min * 60000); } };
}
const P = { review_id: DOC };
const titles = (r: { nodes: ReviewNode[] }) => r.nodes.map((n) => `${n.removed ? '-' : ''}${n.number ?? '_'} ${n.title}`);

describe('ReviewNodeOperationsService (US-REV01-003)', () => {
  it('removes a section, renumbers the rest, keeps it for a restore and records the change (AC-REV-10, AC-REV-12, AC-REV-13)', async () => {
    const { svc, mem } = await setup();
    const a = await svc.operate(TA, P, { base_revision: 1, operation: 'remove', node_id: 's1' });
    expect(a).toMatchObject({ operation: 'remove', changed: 3 });
    expect(a.row).toMatchObject({ revision: 2, status: 'in_progress', claimedBy: TA.userId, summary: { nodes: 2, flagged: 1 } });
    expect(titles(a.row)).toEqual(['-1. Fees', '1. Terms', '2. Law']);
    expect(mem.events).toHaveLength(1);
    expect(mem.events[0]).toMatchObject({ seq: 2, kind: 'node_operation', nodeId: 's1', actorId: TA.userId });
    expect((mem.events[0].before as { nodes: Record<string, ReviewNode> }).nodes.s1.removed).toBe(false);
    expect((mem.events[0].after as { nodes: Record<string, ReviewNode> }).nodes.s1.removed).toBe(true);
    const b = await svc.operate(TA, P, { base_revision: 2, operation: 'restore', node_id: 's1' });
    expect(titles(b.row)).toEqual(['1. Fees', '2. Terms', '3. Law']);
    expect(b.row.summary.nodes).toBe(3);
  });
  it('adds, moves, merges and splits and keeps the links to the source pages (AC-REV-10, AC-REV-11, AC-REV-14)', async () => {
    const { svc } = await setup();
    const add = await svc.operate(TA, P, { base_revision: 1, operation: 'add', title: 'Intro', parent_id: null, after_id: null });
    expect(titles(add.row)).toEqual(['_ Intro', '1. Fees', '2. Terms', '3. Law']);
    const move = await svc.operate(TA, P, { base_revision: 2, operation: 'move', node_id: 's3', after_id: 'n1' });
    expect(titles(move.row)).toEqual(['_ Intro', '1. Law', '2. Fees', '3. Terms']);
    const merge = await svc.operate(TA, P, { base_revision: 3, operation: 'merge', node_id: 's1', into_id: 's2' });
    expect(merge.row.nodes.find((n) => n.id === 's2')).toMatchObject({ text: 'Text of Terms\nText of Fees', extraSources: [{ page: 1, bbox: BOX }], source: { page: 2, bbox: BOX } });
    const split = await svc.operate(TA, P, { base_revision: 4, operation: 'split', node_id: 's3', at: 8, title: 'Law part two' });
    expect(split.row.nodes.find((n) => n.title === 'Law part two')).toMatchObject({ text: 'Law', source: { page: 3, bbox: BOX }, added: true });
  });
  it('refuses a stale revision, a held item and an approved review, and saves nothing (AC-REV-14)', async () => {
    const { svc, mem } = await setup();
    await svc.operate(TA, P, { base_revision: 1, operation: 'remove', node_id: 's1' });
    expect(await code(svc.operate(TA, P, { base_revision: 1, operation: 'remove', node_id: 's2' }))).toBe('REVIEW_CHANGED');
    expect(await code(svc.operate(OTHER_REVIEWER, P, { base_revision: 2, operation: 'remove', node_id: 's2' }))).toBe('REVIEW_CLAIMED');
    expect(mem.events).toHaveLength(1);
    expect(await code((await setup('approved')).svc.operate(TA, P, { base_revision: 1, operation: 'remove', node_id: 's1' }))).toBe('REVIEW_CLOSED');
  });
  it('refuses an operation the tree does not allow with the field named, and an unknown section', async () => {
    const { svc, mem } = await setup();
    const e = (await svc.operate(TA, P, { base_revision: 1, operation: 'merge', node_id: 's1', into_id: 's1' }).then(() => null, (x: unknown) => x)) as { message: string; fields: { field: string }[] };
    expect(e.message).toBe('VALIDATION_FAILED');
    expect(e.fields[0].field).toBe('operation');
    expect(await code(svc.operate(TA, P, { base_revision: 1, operation: 'remove', node_id: 'zz' }))).toBe('NODE_NOT_FOUND');
    expect(await code(svc.operate(TA, P, { base_revision: 1, operation: 'remove' }))).toBe('VALIDATION_FAILED');
    expect(mem.events).toHaveLength(0);
  });
  it('never reaches the review of another tenant or a platform administrator (AC-SEC-REV-01)', async () => {
    const { svc } = await setup();
    expect(await code(svc.operate(ADMIN, P, { base_revision: 1, operation: 'remove', node_id: 's1' }))).toBe('FORBIDDEN');
    expect(await code(svc.operate(OTHER, P, { base_revision: 1, operation: 'remove', node_id: 's1' }))).toBe('NOT_FOUND');
    expect(await code(svc.operate(TA, { review_id: 'x' }, { base_revision: 1, operation: 'remove', node_id: 's1' }))).toBe('NOT_FOUND');
  });
  it('records the operation with names and numbers, never with the text (AC-SEC-REV-04)', async () => {
    const { svc, written } = await setup();
    await svc.operate(TA, P, { base_revision: 1, operation: 'add', title: 'SECRETTITLE', text: 'SECRETTEXT' });
    expect(written).toEqual([expect.objectContaining({ action: 'review.nodes_changed', result: 'success', targetId: DOC, detail: { operation: 'add', node_id: 'n1', nodes_changed: 1, revision: 2 } })]);
    expect(JSON.stringify(written)).not.toMatch(/SECRET/);
  });
});
