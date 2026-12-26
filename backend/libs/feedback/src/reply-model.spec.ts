/**
 * @file    reply-model.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the rules of replies: the text, who may reply and the window of editing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/reply-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-05
 */


import { EDIT_WINDOW_MS, MAX_REPLY, mayEdit, mayReply, replyRequest } from './reply-model';

const fields = (r: unknown): string[] => (Array.isArray(r) ? r.map((p: { field: string }) => p.field) : []);

describe('replyRequest (AC-FBK-14)', () => {
  it('takes a text and trims it', () => { expect(replyRequest({ body: '  Thanks, we will fix it.  ' })).toEqual({ body: 'Thanks, we will fix it.' }); });
  it('takes the longest allowed text and refuses one more character', () => {
    expect(replyRequest({ body: 'x'.repeat(MAX_REPLY) })).toEqual({ body: 'x'.repeat(MAX_REPLY) });
    expect(fields(replyRequest({ body: 'x'.repeat(MAX_REPLY + 1) }))).toEqual(['body']);
  });
  it('refuses an empty text, a text of spaces, a wrong type, control characters, other fields and a body that is not an object', () => {
    for (const bad of [{ body: '' }, { body: '   ' }, { body: 5 }, { body: 'a\u0000b' }, {}]) expect(fields(replyRequest(bad))).toEqual(['body']);
    expect(fields(replyRequest({ body: 'x', feedback_id: 'y', author_id: 'z' }))).toEqual(['feedback_id', 'author_id']);
    for (const bad of [null, 'x', [], 4]) expect(fields(replyRequest(bad))).toEqual(['(body)']);
  });
});

describe('who may reply and edit', () => {
  it('lets the roles that manage feedback and the author of the feedback reply, nobody else', () => {
    expect(mayReply('A4', 'u1', { authorId: 'u2' })).toBe(true);
    expect(mayReply('A5', 'u1', { authorId: 'u2' })).toBe(true);
    expect(mayReply('A6', 'u2', { authorId: 'u2' })).toBe(true);
    expect(mayReply('A6', 'u1', { authorId: 'u2' })).toBe(false);
  });
  it('lets only the author edit and only inside the window', () => {
    const at = new Date('2026-12-26T10:00:00Z');
    const reply = { authorId: 'u1', createdAt: at };
    expect(mayEdit(reply, 'u1', new Date(at.getTime() + EDIT_WINDOW_MS))).toBe(true);
    expect(mayEdit(reply, 'u1', new Date(at.getTime() + EDIT_WINDOW_MS + 1))).toBe(false);
    expect(mayEdit(reply, 'u2', at)).toBe(false);
  });
});
