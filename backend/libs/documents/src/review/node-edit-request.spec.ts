/**
 * @file    node-edit-request.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the body of an edit of a node: the revision read is needed, any of number, title and text may change, and anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-002
 * @ac       AC-REV-05, AC-SEC-REV-02
 * @contract API-REV-03
 * @subtask  ST-REV01-002-BE-05
 */




import { nodeEditRequest } from './node-edit-request';

const field = (x: unknown): string | undefined => (Array.isArray(x) ? x[0].field : undefined);

describe('nodeEditRequest (US-REV01-002)', () => {
  it('reads the revision and the values to change (AC-REV-05)', () => {
    expect(nodeEditRequest({ base_revision: 3, title: ' New title ', number: '2.1', text: 'Body' })).toEqual({ baseRevision: 3, title: 'New title', number: '2.1', text: 'Body' });
    expect(nodeEditRequest({ base_revision: 1, title: null })).toEqual({ baseRevision: 1, title: null });
    expect(nodeEditRequest({ base_revision: 1, text: '' })).toEqual({ baseRevision: 1, text: '' });
  });
  it('refuses a body without a revision or with nothing to change', () => {
    expect(field(nodeEditRequest({ title: 'x' }))).toBe('base_revision');
    expect(field(nodeEditRequest({ base_revision: 1 }))).toBe('body');
    for (const r of [0, -1, 1.5, '1', null, true, 10 ** 7, [1]]) expect(field(nodeEditRequest({ base_revision: r, title: 'x' }))).toBe('base_revision');
  });
  it('refuses a field outside the contract, a wrong type, too long a value or control characters (AC-SEC-REV-02)', () => {
    expect(field(nodeEditRequest({ base_revision: 1, title: 'x', id: 'n1' }))).toBe('id');
    expect(field(nodeEditRequest({ base_revision: 1, tenant_id: 'x' }))).toBe('tenant_id');
    for (const [k, v] of [['title', 5], ['title', ''], ['title', '   '], ['title', 'x'.repeat(501)], ['title', 'a\u0000b'], ['number', 'x'.repeat(41)], ['number', ['1']], ['text', 5], ['text', 'x'.repeat(200001)], ['text', 'a\u0007b']] as const) expect(field(nodeEditRequest({ base_revision: 1, [k]: v }))).toBe(k);
  });
  it('keeps line breaks and tabs in the text', () => {
    expect(nodeEditRequest({ base_revision: 1, text: 'a\n\tb\r\nc' })).toEqual({ baseRevision: 1, text: 'a\n\tb\r\nc' });
  });
  it('refuses a body that is not an object', () => {
    for (const b of [undefined, null, [], 'x', 5]) expect(field(nodeEditRequest(b))).toBe('body');
  });
});
