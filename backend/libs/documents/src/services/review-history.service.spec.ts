/**
 * @file    review-history.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the change history and of the undo: every change is recorded and listed newest first, an undo is a change of its own, it cannot be repeated, and the history cannot be edited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-006
 * @ac       AC-REV-26, AC-REV-27, AC-REV-28, AC-REV-29, AC-SEC-REV-01, AC-SEC-REV-02
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-05
 */



import type { ReviewNode } from '../review/draft';
import { InMemoryReviews } from '../testing/in-memory-reviews';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { ReviewEditingService } from './review-editing.service';
import { ReviewHistoryService } from './review-history.service';
import { ReviewNodeOperationsService } from './review-node-operations.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const node = (id: string, order: number, title: string, number: string): ReviewNode => ({ id, parentId: null, level: 1, order, number, title, text: `Text of ${title}`, source: null, confidence: 0.9, needsReview: false, reason: null, original: { number, title, text: `Text of ${title}` }, edited: false, removed: false });

async function setup() {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const mem = new InMemoryReviews();
  await mem.open({ id: DOC, tenantId: TA.tenantId, documentId: DOC, version: 1, structureVersion: null, nodes: [node('a', 1, 'Fees', '1.'), node('b', 2, 'Terms', '2.')], summary: { nodes: 2, flagged: 0, minConfidence: 0.9, reviewRequired: false, reason: null, threshold: 0.8 }, openedBy: TA.userId });
  const docs = { find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? ({ id: DOC, tenantId: t, title: 'C', version: 1, status: 'Completed' } as never) : undefined) };
  return { mem, written, edit: new ReviewEditingService(docs, mem, audit), ops: new ReviewNodeOperationsService(docs, mem, audit), history: new ReviewHistoryService(docs, mem, audit) };
}
const P = { review_id: DOC };

describe('ReviewHistoryService and undo (US-REV01-006)', () => {
  it('lists every change newest first with who, what and when (AC-REV-26)', async () => {
    const { edit, ops, history } = await setup();
    await edit.editNode(TA, { ...P, node_id: 'a' }, { base_revision: 1, title: 'Charges' });
    await ops.operate(TA, P, { base_revision: 2, operation: 'remove', node_id: 'b' });
    const h = await history.history(TA, P, {});
    expect(h.items.map((i) => [i.event.seq, i.event.kind, i.event.actorId, i.undone])).toEqual([[3, 'node_operation', TA.userId, false], [2, 'edit_node', TA.userId, false]]);
    expect(h.items[1].event).toMatchObject({ nodeId: 'a', before: { title: 'Fees' }, after: { title: 'Charges' } });
    expect(h.nextCursor).toBeNull();
  });
  it('pages the history without repeating or skipping an entry (AC-REV-28)', async () => {
    const { edit, history } = await setup();
    for (let i = 0; i < 5; i += 1) await edit.editNode(TA, { ...P, node_id: 'a' }, { base_revision: i + 1, title: `T${i}` });
    const seen: number[] = []; let cursor: string | undefined;
    for (let i = 0; i < 5; i += 1) {
      const h = await history.history(TA, P, cursor ? { limit: '2', cursor } : { limit: '2' });
      seen.push(...h.items.map((x) => x.event.seq));
      if (!h.nextCursor) break;
      cursor = h.nextCursor;
    }
    expect(seen).toEqual([6, 5, 4, 3, 2]);
  });
  it('undoes a change and records the undo as a change of its own (AC-REV-27)', async () => {
    const { edit, ops, history, mem, written } = await setup();
    await edit.editNode(TA, { ...P, node_id: 'a' }, { base_revision: 1, title: 'Charges' });
    const r = await ops.operate(TA, P, { base_revision: 2, operation: 'undo', seq: 2 });
    expect(r).toMatchObject({ operation: 'undo', changed: 1 });
    expect(r.row.revision).toBe(3);
    expect(r.row.nodes[0]).toMatchObject({ title: 'Fees', edited: false });
    const h = await history.history(TA, P, {});
    expect(h.items.map((i) => [i.event.seq, i.event.kind, i.event.undoOf, i.undone])).toEqual([[3, 'undo', 2, false], [2, 'edit_node', null, true]]);
    expect(mem.events[1]).toMatchObject({ before: { operation: 'undo', seq: 2 }, after: { operation: 'undo', seq: 2 } });
    expect(written.at(-1)).toMatchObject({ action: 'review.change_undone', detail: { undo_of: 2, nodes_changed: 1, revision: 3 } });
    expect(JSON.stringify(written)).not.toContain('Charges');
  });
  it('refuses to undo twice, to undo an undo, an unknown change and a change that later changes touched (AC-REV-27)', async () => {
    const { edit, ops } = await setup();
    await edit.editNode(TA, { ...P, node_id: 'a' }, { base_revision: 1, title: 'Charges' });
    await edit.editNode(TA, { ...P, node_id: 'a' }, { base_revision: 2, title: 'Costs' });
    expect(await code(ops.operate(TA, P, { base_revision: 3, operation: 'undo', seq: 2 }))).toBe('UNDO_BLOCKED');
    await ops.operate(TA, P, { base_revision: 3, operation: 'undo', seq: 3 });
    expect(await code(ops.operate(TA, P, { base_revision: 4, operation: 'undo', seq: 3 }))).toBe('UNDO_BLOCKED');
    expect(await code(ops.operate(TA, P, { base_revision: 4, operation: 'undo', seq: 4 }))).toBe('VALIDATION_FAILED');
    expect(await code(ops.operate(TA, P, { base_revision: 4, operation: 'undo', seq: 99 }))).toBe('EVENT_NOT_FOUND');
    await ops.operate(TA, P, { base_revision: 4, operation: 'undo', seq: 2 });
  });
  it('has no way to change or delete an entry: the service only reads (AC-REV-29)', async () => {
    const { history, mem } = await setup();
    expect(Object.getOwnPropertyNames(Object.getPrototypeOf(history)).sort()).toEqual(['constructor', 'history']);
    expect(mem.events).toHaveLength(0);
  });
  it('keeps the other tenant out and refuses a role without access or a bad query (AC-SEC-REV-01, AC-SEC-REV-02)', async () => {
    const { history, written } = await setup();
    expect(await code(history.history(OTHER, P, {}))).toBe('NOT_FOUND');
    expect(await code(history.history({ ...TA, role: 'A9' }, P, {}))).toBe('FORBIDDEN');
    expect(await code(history.history(TA, P, { limit: '0' }))).toBe('VALIDATION_FAILED');
    expect(written).toEqual(expect.arrayContaining([expect.objectContaining({ detail: { code: 'VALIDATION_FAILED', operation: 'review_history' } })]));
  });
});
