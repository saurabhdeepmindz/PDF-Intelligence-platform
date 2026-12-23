/**
 * @file    node-operation-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the body of an operation on the tree: each operation takes only its own fields and the ones it needs.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-SEC-REV-02
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-05
 */




import { nodeOperationRequest } from './node-operation-request';

const field = (x: unknown): string | undefined => (Array.isArray(x) ? x[0].field : undefined);
const R = { base_revision: 2 };

describe('nodeOperationRequest (US-REV01-003)', () => {
  it('reads each operation with its own fields (AC-REV-10)', () => {
    expect(nodeOperationRequest({ ...R, operation: 'add', title: ' New ', parent_id: 's1', after_id: null, number: '1.3', text: 'T' })).toEqual({ baseRevision: 2, operation: 'add', title: 'New', parentId: 's1', afterId: null, number: '1.3', text: 'T' });
    expect(nodeOperationRequest({ ...R, operation: 'remove', node_id: 's1' })).toEqual({ baseRevision: 2, operation: 'remove', nodeId: 's1' });
    expect(nodeOperationRequest({ ...R, operation: 'restore', node_id: 's1' })).toMatchObject({ operation: 'restore' });
    expect(nodeOperationRequest({ ...R, operation: 'move', node_id: 's1', parent_id: null, after_id: 's2' })).toEqual({ baseRevision: 2, operation: 'move', nodeId: 's1', parentId: null, afterId: 's2' });
    expect(nodeOperationRequest({ ...R, operation: 'merge', node_id: 's1', into_id: 's2' })).toEqual({ baseRevision: 2, operation: 'merge', nodeId: 's1', intoId: 's2' });
    expect(nodeOperationRequest({ ...R, operation: 'split', node_id: 's1', at: 10, title: 'Part two' })).toEqual({ baseRevision: 2, operation: 'split', nodeId: 's1', at: 10, title: 'Part two' });
  });
  it('refuses a missing revision, an unknown operation and a body that is not an object', () => {
    expect(field(nodeOperationRequest({ operation: 'remove', node_id: 's1' }))).toBe('base_revision');
    expect(field(nodeOperationRequest({ ...R, operation: 'delete', node_id: 's1' }))).toBe('operation');
    expect(field(nodeOperationRequest({ ...R }))).toBe('operation');
    for (const b of [undefined, null, [], 'x']) expect(field(nodeOperationRequest(b))).toBe('body');
  });
  it('refuses a field the operation does not take and a missing field it needs (AC-SEC-REV-02)', () => {
    expect(field(nodeOperationRequest({ ...R, operation: 'remove', node_id: 's1', title: 'x' }))).toBe('title');
    expect(field(nodeOperationRequest({ ...R, operation: 'add', title: 'x', node_id: 's1' }))).toBe('node_id');
    expect(field(nodeOperationRequest({ ...R, operation: 'add', tenant_id: 'x', title: 'x' }))).toBe('tenant_id');
    expect(field(nodeOperationRequest({ ...R, operation: 'add' }))).toBe('title');
    expect(field(nodeOperationRequest({ ...R, operation: 'merge', node_id: 's1' }))).toBe('into_id');
    expect(field(nodeOperationRequest({ ...R, operation: 'split', node_id: 's1', title: 'x' }))).toBe('at');
    expect(field(nodeOperationRequest({ ...R, operation: 'remove' }))).toBe('node_id');
  });
  it('refuses wrong values', () => {
    for (const [op, k, v] of [['remove', 'node_id', 5], ['remove', 'node_id', "x'; DROP"], ['remove', 'node_id', 'a'.repeat(65)], ['move', 'parent_id', 5], ['move', 'after_id', ''], ['add', 'title', ''], ['add', 'title', 'x'.repeat(501)], ['add', 'title', 'a\u0000b'], ['add', 'number', 'x'.repeat(41)], ['add', 'text', 5], ['split', 'at', 0], ['split', 'at', 1.5], ['split', 'at', '5']] as const) {
      const base: Record<string, unknown> = { remove: { node_id: 's1' }, move: { node_id: 's1' }, add: { title: 't' }, split: { node_id: 's1', at: 3, title: 't' } }[op] as Record<string, unknown>;
      expect(field(nodeOperationRequest({ ...R, operation: op, ...base, [k]: v }))).toBe(k);
    }
  });
  it('reads an undo with the revision of the change and refuses anything else (US-REV01-006)', () => {
    expect(nodeOperationRequest({ base_revision: 4, operation: 'undo', seq: 3 })).toEqual({ baseRevision: 4, operation: 'undo', seq: 3 });
    for (const [body, field] of [[{ base_revision: 4, operation: 'undo' }, 'seq'], [{ base_revision: 4, operation: 'undo', seq: 1 }, 'seq'], [{ base_revision: 4, operation: 'undo', seq: '3' }, 'seq'], [{ base_revision: 4, operation: 'undo', seq: 3, node_id: 'a' }, 'node_id'], [{ base_revision: 4, operation: 'remove', node_id: 'a', seq: 3 }, 'seq']] as const) expect(nodeOperationRequest(body)).toEqual([{ field, problem: expect.any(String) }]);
  });
});
