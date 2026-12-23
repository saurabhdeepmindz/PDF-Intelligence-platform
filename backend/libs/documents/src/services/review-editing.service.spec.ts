/**
 * @file    review-editing.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the service that lets a reviewer change a node: the change is kept with the machine output beside it, refused when the review moved on or another reviewer holds it, recorded with who and what, and never reaches another tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-002
 * @ac       AC-REV-05, AC-REV-06, AC-REV-07, AC-REV-09, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-03
 * @subtask  ST-REV01-002-BE-05
 */




import type { ReviewNode } from '../review/draft';
import { ADMIN, OTHER, TA, code } from '../testing/structure-fixture';
import { InMemoryReviews } from '../testing/in-memory-reviews';
import { ReviewEditingService } from './review-editing.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const BOX = { x: 1, y: 2, width: 3, height: 4 };
const node = (id: string, title: string): ReviewNode => ({ id, parentId: null, level: 1, order: 1, number: '1.', title, text: `Text of ${title}`, source: { page: 1, bbox: BOX }, confidence: 0.9, needsReview: false, reason: null, original: { number: '1.', title, text: `Text of ${title}` }, edited: false, removed: false });
const OTHER_REVIEWER = { ...TA, userId: '00000000-0000-4000-8000-0000000000a2' };

async function setup(status: 'open' | 'approved' = 'open') {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const mem = new InMemoryReviews();
  await mem.open({ id: DOC, tenantId: TA.tenantId, documentId: DOC, version: 1, structureVersion: null, nodes: [node('s1', 'Fees'), node('s2', 'Terms')], summary: { nodes: 2, flagged: 0, minConfidence: 0.9, reviewRequired: false, reason: null, threshold: 0.8 }, openedBy: TA.userId });
  if (status === 'approved') mem.store.set(DOC, { ...mem.store.get(DOC)!, status: 'approved' });
  let clock = new Date('2026-12-24T10:00:00Z');
  const svc = new ReviewEditingService({ find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? ({ id: DOC, tenantId: t, title: 'C', version: 1, status: 'Completed' } as never) : undefined) }, mem, audit, () => clock);
  return { svc, mem, written, tick: (min: number) => { clock = new Date(clock.getTime() + min * 60000); } };
}
const P = (node_id = 's1') => ({ review_id: DOC, node_id });

describe('ReviewEditingService (US-REV01-002)', () => {
  it('changes a node, keeps the machine output beside it and raises the revision (AC-REV-05, AC-REV-06)', async () => {
    const { svc, mem } = await setup();
    const r = await svc.editNode(TA, P(), { base_revision: 1, title: 'Late fees', text: 'The late fee is ten percent.' });
    expect(r.revision).toBe(2);
    expect(r.status).toBe('in_progress');
    expect(r.claimedBy).toBe(TA.userId);
    expect(r.nodes[0]).toMatchObject({ title: 'Late fees', text: 'The late fee is ten percent.', number: '1.', edited: true, original: { title: 'Fees', text: 'Text of Fees' } });
    expect(r.nodes[1].edited).toBe(false);
    expect(mem.events).toEqual([expect.objectContaining({ seq: 2, actorId: TA.userId, kind: 'edit_node', nodeId: 's1', before: { title: 'Fees', text: 'Text of Fees' }, after: { title: 'Late fees', text: 'The late fee is ten percent.' } })]);
  });
  it('marks a node as not edited again when it is put back to what the machine found', async () => {
    const { svc } = await setup();
    await svc.editNode(TA, P(), { base_revision: 1, title: 'Other' });
    const r = await svc.editNode(TA, P(), { base_revision: 2, title: 'Fees' });
    expect(r.nodes[0].edited).toBe(false);
  });
  it('saves nothing and records nothing when no value differs', async () => {
    const { svc, mem, written } = await setup();
    const r = await svc.editNode(TA, P(), { base_revision: 1, title: 'Fees' });
    expect(r.revision).toBe(1);
    expect(mem.events).toHaveLength(0);
    expect(written).toHaveLength(0);
  });
  it('warns and saves nothing when the review moved on since the reviewer read it (AC-REV-07)', async () => {
    const { svc, mem } = await setup();
    await svc.editNode(TA, P(), { base_revision: 1, title: 'A' });
    const e = (await svc.editNode(TA, P('s2'), { base_revision: 1, title: 'B' }).then(() => null, (x: unknown) => x)) as { message: string; hint: string };
    expect(e.message).toBe('REVIEW_CHANGED');
    expect(e.hint).toMatch(/revision 2/);
    expect(mem.store.get(DOC)!.nodes[1].title).toBe('Terms');
  });
  it('lets only one reviewer hold the item for half an hour (AC-REV-07)', async () => {
    const { svc, tick } = await setup();
    await svc.editNode(TA, P(), { base_revision: 1, title: 'A' });
    expect(await code(svc.editNode(OTHER_REVIEWER, P(), { base_revision: 2, title: 'B' }))).toBe('REVIEW_CLAIMED');
    tick(31);
    expect((await svc.editNode(OTHER_REVIEWER, P(), { base_revision: 2, title: 'B' })).claimedBy).toBe(OTHER_REVIEWER.userId);
  });
  it('refuses an approved review and an unknown or bad node (AC-REV-09)', async () => {
    expect(await code((await setup('approved')).svc.editNode(TA, P(), { base_revision: 1, title: 'A' }))).toBe('REVIEW_CLOSED');
    const { svc } = await setup();
    for (const id of ['zz', "x'; DROP", 'a'.repeat(80), undefined, 5]) expect(await code(svc.editNode(TA, { review_id: DOC, node_id: id }, { base_revision: 1, title: 'A' }))).toBe('NODE_NOT_FOUND');
  });
  it('refuses a body outside the contract with the field named and saves nothing (AC-SEC-REV-02)', async () => {
    const { svc, mem } = await setup();
    const e = (await svc.editNode(TA, P(), { base_revision: 1, title: 5 }).then(() => null, (x: unknown) => x)) as { message: string; fields: { field: string }[] };
    expect(e.message).toBe('VALIDATION_FAILED');
    expect(e.fields[0].field).toBe('title');
    expect(mem.events).toHaveLength(0);
  });
  it('never reaches the review of another tenant or an unopened one (AC-SEC-REV-01)', async () => {
    const { svc } = await setup();
    expect(await code(svc.editNode(ADMIN, P(), { base_revision: 1, title: 'A' }))).toBe('FORBIDDEN');
    expect(await code(svc.editNode(OTHER, P(), { base_revision: 1, title: 'A' }))).toBe('NOT_FOUND');
    expect(await code(svc.editNode(TA, { review_id: '22222222-2222-4222-8222-222222222222', node_id: 's1' }, { base_revision: 1, title: 'A' }))).toBe('NOT_FOUND');
  });
  it('records the change with the numbers and the names of the fields, never with the text (AC-SEC-REV-04)', async () => {
    const { svc, written } = await setup();
    await svc.editNode(TA, P(), { base_revision: 1, title: 'Secret heading', text: 'Secret text' });
    expect(written).toEqual([expect.objectContaining({ action: 'review.node_edited', result: 'success', targetId: DOC, detail: { node_id: 's1', fields: ['title', 'text'], revision: 2 } })]);
    expect(JSON.stringify(written)).not.toMatch(/Secret/);
  });
});
