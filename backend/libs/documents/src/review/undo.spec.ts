/**
 * @file    undo.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the undo of one recorded change: an edit, an addition, a removal, a move; refused when a later change touched the same sections.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-006
 * @ac       AC-REV-26, AC-REV-27
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-05
 */



import type { ReviewNode } from './draft';
import { applyOperation } from './node-operations';
import { nodeOperationRequest } from './node-operation-request';
import type { NodeOperation } from './node-operation-request';
import { undoChange } from './undo';

const node = (id: string, order: number, title: string, number: string | null = null): ReviewNode => ({ id, parentId: null, level: 1, order, number, title, text: `Text of ${title}`, source: null, confidence: 0.9, needsReview: false, reason: null, original: { number, title, text: `Text of ${title}` }, edited: false, removed: false });
const BASE = [node('a', 1, 'Fees', '1.'), node('b', 2, 'Terms', '2.'), node('c', 3, 'Law', '3.')];
const op = (o: Record<string, unknown>): NodeOperation => nodeOperationRequest({ base_revision: 1, ...o }) as NodeOperation;
/** The record the service keeps for an operation: the sections that changed, before and after. */
function recorded(before: ReviewNode[], o: Record<string, unknown>) {
  const done = applyOperation(before, op(o));
  const was = new Map(before.map((n) => [n.id, n])); const now = new Map(done.nodes.map((n) => [n.id, n]));
  return { done, ev: { kind: 'node_operation', nodeId: done.primary, before: { nodes: Object.fromEntries(done.changed.map((i) => [i, was.get(i) ?? null])) }, after: { nodes: Object.fromEntries(done.changed.map((i) => [i, now.get(i) ?? null])) } } };
}

describe('undoChange', () => {
  it('puts an edited node back to what it was and clears the edited mark', () => {
    const edited = BASE.map((n) => (n.id === 'a' ? { ...n, title: 'Charges', edited: true } : n));
    const u = undoChange(edited, { kind: 'edit_node', nodeId: 'a', before: { title: 'Fees' }, after: { title: 'Charges' } });
    expect(u.nodes[0]).toMatchObject({ title: 'Fees', edited: false });
    expect(u.changed).toEqual(['a']);
    expect(u.before).toEqual({ a: expect.objectContaining({ title: 'Charges' }) });
  });
  it('refuses to undo an edit when a later edit changed the same field', () => {
    const later = BASE.map((n) => (n.id === 'a' ? { ...n, title: 'Fees again', edited: true } : n));
    expect(() => undoChange(later, { kind: 'edit_node', nodeId: 'a', before: { title: 'Fees' }, after: { title: 'Charges' } })).toThrow('UNDO_BLOCKED');
  });
  it('takes an added section away again, and the numbers go back', () => {
    const { done, ev } = recorded(BASE, { operation: 'add', title: 'New', number: '2.', after_id: 'a' });
    expect(done.nodes.map((n) => n.title)).toEqual(['Fees', 'New', 'Terms', 'Law']);
    const u = undoChange(done.nodes, ev);
    expect(u.nodes.map((n) => [n.id, n.number, n.order])).toEqual([['a', '1.', 1], ['b', '2.', 2], ['c', '3.', 3]]);
  });
  it('brings a removed section back, and a moved section to its place', () => {
    const r = recorded(BASE, { operation: 'remove', node_id: 'b' });
    const back = undoChange(r.done.nodes, r.ev);
    expect(back.nodes.map((n) => [n.id, n.removed, n.number])).toEqual([['a', false, '1.'], ['b', false, '2.'], ['c', false, '3.']]);
    const m = recorded(BASE, { operation: 'move', node_id: 'c', after_id: null });
    expect(m.done.nodes.map((n) => n.id)).toEqual(['c', 'a', 'b']);
    expect(undoChange(m.done.nodes, m.ev).nodes.map((n) => n.id)).toEqual(['a', 'b', 'c']);
  });
  it('undoes a merge and a split', () => {
    const mg = recorded(BASE, { operation: 'merge', node_id: 'b', into_id: 'a' });
    const un = undoChange(mg.done.nodes, mg.ev);
    expect(un.nodes.find((n) => n.id === 'a')).toEqual(BASE[0]);
    expect(un.nodes.find((n) => n.id === 'b')!.removed).toBe(false);
    const sp = recorded(BASE, { operation: 'split', node_id: 'a', at: 5, title: 'Part two' });
    expect(sp.done.nodes).toHaveLength(4);
    const us = undoChange(sp.done.nodes, sp.ev);
    expect(us.nodes).toHaveLength(3);
    expect(us.nodes.find((n) => n.id === 'a')!.text).toBe('Text of Fees');
  });
  it('refuses when a later change touched the same sections, and leaves the draft as it was', () => {
    const first = recorded(BASE, { operation: 'remove', node_id: 'b' });
    const later = applyOperation(first.done.nodes, op({ operation: 'restore', node_id: 'b' }));
    expect(() => undoChange(later.nodes, first.ev)).toThrow('UNDO_BLOCKED');   // already restored: nothing left to undo
    const edited = first.done.nodes.map((n) => (n.id === 'b' ? { ...n, title: 'Changed' } : n));
    expect(() => undoChange(edited, first.ev)).toThrow('UNDO_BLOCKED');
  });
  it('refuses to undo an addition that has a later child, and a kind it cannot undo', () => {
    const added = recorded(BASE, { operation: 'add', title: 'Parent' });
    const child = applyOperation(added.done.nodes, op({ operation: 'add', title: 'Child', parent_id: added.done.primary }));
    expect(() => undoChange(child.nodes, added.ev)).toThrow('UNDO_BLOCKED');
    expect(() => undoChange(BASE, { kind: 'approve', nodeId: null, before: {}, after: {} })).toThrow('UNDO_BLOCKED');
  });
});
