/**
 * @file    review-approval.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the approval of a review: one or several levels, a different approver at each level, a return with a reason, the rounds that start again, and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-005
 * @ac       AC-REV-21, AC-REV-22, AC-REV-23, AC-REV-24, AC-REV-25, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-07, API-REV-08
 * @subtask  ST-REV01-005-BE-05
 */



import type { ReviewNode } from '../review/draft';
import { InMemoryReviews } from '../testing/in-memory-reviews';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { ReviewApprovalService } from './review-approval.service';
import { ReviewEditingService } from './review-editing.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const node: ReviewNode = { id: 's1', parentId: null, level: 1, order: 1, number: '1.', title: 'Fees', text: 'Late fee.', source: null, confidence: 0.9, needsReview: false, reason: null, original: { number: '1.', title: 'Fees', text: 'Late fee.' }, edited: false, removed: false };
const SECOND = { ...TA, userId: '00000000-0000-4000-8000-0000000000a2' };
const THIRD = { ...TA, userId: '00000000-0000-4000-8000-0000000000a3' };

async function setup(levels = 1) {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const mem = new InMemoryReviews();
  await mem.open({ id: DOC, tenantId: TA.tenantId, documentId: DOC, version: 1, structureVersion: null, nodes: [node], summary: { nodes: 1, flagged: 0, minConfidence: 0.9, reviewRequired: false, reason: null, threshold: 0.8 }, openedBy: TA.userId });
  const docs = { find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? ({ id: DOC, tenantId: t, title: 'C', version: 1, status: 'Completed' } as never) : undefined) };
  const clock = new Date('2026-12-24T10:00:00Z');
  const svc = new ReviewApprovalService(docs, mem, { of: async () => ({ approvalLevels: levels }) }, audit, () => clock);
  const editing = new ReviewEditingService(docs, mem, audit, () => clock);
  return { svc, mem, written, editing };
}
const P = { review_id: DOC };

describe('ReviewApprovalService (US-REV01-005)', () => {
  it('approves a review with one level and records who and when (AC-REV-21, AC-REV-25)', async () => {
    const { svc, mem, written } = await setup();
    const a = await svc.approve(TA, P, { base_revision: 1, comment: 'Checked against the page.' });
    expect(a.row).toMatchObject({ status: 'approved', approvalLevel: 1, revision: 2, claimedBy: null });
    expect(a.requiredLevels).toBe(1);
    expect(a.approvals).toEqual([expect.objectContaining({ level: 1, decision: 'approved', actorId: TA.userId, reason: 'Checked against the page.', revision: 2 })]);
    expect(mem.events).toEqual([expect.objectContaining({ kind: 'approve', seq: 2, before: { status: 'open', approval_level: 0 }, after: { status: 'approved', approval_level: 1 } })]);
    expect(written).toEqual([expect.objectContaining({ action: 'review.approved', detail: { level: 1, required_levels: 1, final: true, revision: 2 } })]);
    expect(JSON.stringify(written)).not.toContain('Checked against');
  });
  it('needs every level in turn, each by a different approver (AC-REV-22, AC-REV-24)', async () => {
    const { svc } = await setup(3);
    let a = await svc.approve(TA, P, { base_revision: 1 });
    expect(a.row).toMatchObject({ status: 'in_progress', approvalLevel: 1 });
    expect(await code(svc.approve(TA, P, { base_revision: 2 }))).toBe('APPROVER_REPEATED');
    a = await svc.approve(SECOND, P, { base_revision: 2 });
    expect(a.row).toMatchObject({ status: 'in_progress', approvalLevel: 2 });
    expect(await code(svc.approve(SECOND, P, { base_revision: 3 }))).toBe('APPROVER_REPEATED');
    expect(await code(svc.approve(TA, P, { base_revision: 3 }))).toBe('APPROVER_REPEATED');
    a = await svc.approve(THIRD, P, { base_revision: 3 });
    expect(a.row).toMatchObject({ status: 'approved', approvalLevel: 3 });
    expect(a.approvals.map((x) => [x.level, x.actorId])).toEqual([[1, TA.userId], [2, SECOND.userId], [3, THIRD.userId]]);
  });
  it('starts the rounds again when the draft is changed after a level was given', async () => {
    const { svc, editing } = await setup(2);
    await svc.approve(TA, P, { base_revision: 1 });
    const edited = await editing.editNode(SECOND, { ...P, node_id: 's1' }, { base_revision: 2, title: 'Charges' });
    expect(edited).toMatchObject({ approvalLevel: 0, status: 'in_progress' });
    const a = await svc.approve(SECOND, P, { base_revision: 3 });   // the editor holds the item, so the first level is given again by the same person
    expect(a.row).toMatchObject({ status: 'in_progress', approvalLevel: 1 });
    expect(a.approvals).toHaveLength(2);
  });
  it('sends a review back with a reason, and the approvals start again (AC-REV-23)', async () => {
    const { svc, written } = await setup(2);
    await svc.approve(TA, P, { base_revision: 1 });
    expect(await code(svc.sendBack(SECOND, P, { base_revision: 2 }))).toBe('VALIDATION_FAILED');
    const a = await svc.sendBack(SECOND, P, { base_revision: 2, reason: 'The fee is wrong.' });
    expect(a.row).toMatchObject({ status: 'returned', approvalLevel: 0, claimedBy: null });
    expect(a.approvals.map((x) => [x.level, x.decision, x.reason])).toEqual([[1, 'approved', null], [2, 'returned', 'The fee is wrong.']]);
    expect(written.at(-1)).toMatchObject({ action: 'review.returned', detail: { level: 2, reason_length: 17, revision: 3 } });
    expect(JSON.stringify(written)).not.toContain('fee is wrong');
    const again = await svc.approve(TA, P, { base_revision: 3 });
    expect(again.row).toMatchObject({ status: 'in_progress', approvalLevel: 1 });
    expect(await code(svc.approve(TA, P, { base_revision: 4 }))).toBe('APPROVER_REPEATED');
  });
  it('refuses an approved review, a stale revision and an item held by another reviewer, and saves nothing', async () => {
    const { svc, mem, editing } = await setup();
    await editing.editNode(SECOND, { ...P, node_id: 's1' }, { base_revision: 1, title: 'Charges' });
    expect(await code(svc.approve(TA, P, { base_revision: 2 }))).toBe('REVIEW_CLAIMED');
    expect(await code(svc.sendBack(TA, P, { base_revision: 2, reason: 'x' }))).toBe('REVIEW_CLAIMED');
    expect(await code(svc.approve(SECOND, P, { base_revision: 1 }))).toBe('REVIEW_CHANGED');
    expect(mem.events).toHaveLength(1);
    await svc.approve(SECOND, P, { base_revision: 2 });
    expect(await code(svc.approve(THIRD, P, { base_revision: 3 }))).toBe('REVIEW_CLOSED');
    expect(await code(svc.sendBack(THIRD, P, { base_revision: 3, reason: 'x' }))).toBe('REVIEW_CLOSED');
    expect(mem.decisions).toHaveLength(1);
  });
  it('keeps the other tenant out and refuses a role without access or a bad body (AC-SEC-REV-01, AC-SEC-REV-02)', async () => {
    const { svc, mem } = await setup();
    expect(await code(svc.approve(OTHER, P, { base_revision: 1 }))).toBe('NOT_FOUND');
    expect(await code(svc.approve({ ...TA, role: 'A9' }, P, { base_revision: 1 }))).toBe('FORBIDDEN');
    expect(await code(svc.approve(TA, { review_id: 'nope' }, { base_revision: 1 }))).toBe('NOT_FOUND');
    expect(await code(svc.approve(TA, P, { base_revision: 1, extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.approve(TA, P, undefined))).toBe('VALIDATION_FAILED');
    expect(mem.store.get(DOC)!.status).toBe('open');
    expect(mem.decisions).toHaveLength(0);
  });
});
