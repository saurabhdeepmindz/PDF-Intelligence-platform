/**
 * @file    threaded-replies.service.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of replies to feedback: replying, the notice to the author, editing inside the window, and the walls between tenants and people.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/threaded-replies.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-02
 */


import { randomUUID } from 'node:crypto';
import { InMemoryFeedbackItems } from '../testing/in-memory-feedback-items';
import { InMemoryFeedbackReplies } from '../testing/in-memory-feedback-replies';
import type { FeedbackItemRow } from '../repositories/feedback-items';
import { EDIT_WINDOW_MS } from '../reply-model';
import { ThreadedRepliesService } from './threaded-replies.service';

const T1 = randomUUID();
const T2 = randomUUID();
const admin = { userId: 'a1', tenantId: T1, role: 'A4' };
const author = { userId: 'u5', tenantId: T1, role: 'A6' };
const other = { userId: 'u6', tenantId: T1, role: 'A6' };
const item = (over: Partial<FeedbackItemRow> = {}): FeedbackItemRow => ({ id: randomUUID(), tenantId: T1, documentId: randomUUID(), version: 3, anchorKind: 'section', sectionId: 's1', blockId: null, start: null, end: null, quote: null, page: null, typeKey: 'concern', body: 'b', status: 'pending', visibility: 'members', authorId: 'u5', createdAt: new Date(), ...over });

async function build(rows: FeedbackItemRow[]) {
  const items = new InMemoryFeedbackItems();
  for (const r of rows) await items.insert(r);
  const replies = new InMemoryFeedbackReplies();
  const audit: Array<{ action: string; detail?: Record<string, unknown> }> = [];
  let clock = new Date('2026-12-26T10:00:00Z');
  const service = new ThreadedRepliesService(items, replies, { write: async (e) => { audit.push(e as never); } }, () => clock);
  return { service, replies, audit, tick: (ms: number) => { clock = new Date(clock.getTime() + ms); } };
}

describe('ThreadedRepliesService', () => {
  it('keeps a reply of an administrator with its author and time and tells the author of the feedback (AC-FBK-14, AC-FBK-17)', async () => {
    const f = item();
    const { service, audit, replies } = await build([f]);
    const r = await service.createFeedbackReply(admin, { feedback_id: f.id }, { body: ' Thanks ' });
    expect(r.reply).toMatchObject({ feedbackId: f.id, authorId: 'a1', body: 'Thanks', editedAt: null });
    expect(r.item.id).toBe(f.id);
    expect(await replies.list(T1, f.id)).toHaveLength(1);
    expect(audit.map((a) => a.action)).toEqual(['feedback.reply.created', 'feedback.author_notified']);
    expect(JSON.stringify(audit)).not.toContain('Thanks');
  });
  it('does not tell the author of a reply they wrote themselves, and lets them reply in their own thread', async () => {
    const f = item();
    const { service, audit } = await build([f]);
    await service.createFeedbackReply(author, { feedback_id: f.id }, { body: 'More detail' });
    expect(audit.map((a) => a.action)).toEqual(['feedback.reply.created']);
  });
  it('refuses a reply on feedback of another tenant, of another end user, or that does not exist, as not found (AC-FBK-14)', async () => {
    const f = item(); const g = item({ tenantId: T2 });
    const { service, audit } = await build([f, g]);
    await expect(service.createFeedbackReply(admin, { feedback_id: g.id }, { body: 'x' })).rejects.toThrow('NOT_FOUND');
    await expect(service.createFeedbackReply(other, { feedback_id: f.id }, { body: 'x' })).rejects.toThrow('NOT_FOUND');
    for (const bad of [undefined, 'x', randomUUID()]) await expect(service.createFeedbackReply(admin, { feedback_id: bad }, { body: 'x' })).rejects.toThrow('NOT_FOUND');
    await expect(service.createFeedbackReply({ ...admin, role: 'A3' }, { feedback_id: f.id }, { body: 'x' })).rejects.toThrow('FORBIDDEN');
    expect(audit.filter((a) => a.action === 'feedback.refused')).toHaveLength(5);
  });
  it('refuses a bad body naming the field and keeps nothing', async () => {
    const f = item();
    const { service, replies } = await build([f]);
    await expect(service.createFeedbackReply(admin, { feedback_id: f.id }, { body: '' })).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'body' }] });
    await expect(service.createFeedbackReply(admin, { feedback_id: f.id }, { body: 'x', author_id: 'u9' })).rejects.toMatchObject({ fields: [{ field: 'author_id' }] });
    expect(replies.rows).toHaveLength(0);
  });
  it('lets the author edit inside the window and marks the reply as edited (AC-FBK-18)', async () => {
    const f = item();
    const { service, tick, audit } = await build([f]);
    const made = (await service.createFeedbackReply(admin, { feedback_id: f.id }, { body: 'first' })).reply;
    tick(EDIT_WINDOW_MS);
    const r = await service.editFeedbackReply(admin, { feedback_id: f.id, reply_id: made.id }, { body: 'better' });
    expect(r.reply).toMatchObject({ body: 'better' });
    expect(r.reply.editedAt).toEqual(new Date('2026-12-26T10:15:00Z'));
    expect(audit.at(-1)?.action).toBe('feedback.reply.edited');
  });
  it('refuses an edit after the window, by another person, of a reply that is not there, and with a bad body', async () => {
    const f = item(); const f2 = item();
    const { service, tick } = await build([f, f2]);
    const made = (await service.createFeedbackReply(admin, { feedback_id: f.id }, { body: 'first' })).reply;
    await expect(service.editFeedbackReply({ ...admin, userId: 'a2' }, { feedback_id: f.id, reply_id: made.id }, { body: 'x' })).rejects.toThrow('FORBIDDEN');
    await expect(service.editFeedbackReply(admin, { feedback_id: f2.id, reply_id: made.id }, { body: 'x' })).rejects.toThrow('NOT_FOUND');
    for (const bad of [undefined, 'x', randomUUID()]) await expect(service.editFeedbackReply(admin, { feedback_id: f.id, reply_id: bad }, { body: 'x' })).rejects.toThrow('NOT_FOUND');
    await expect(service.editFeedbackReply(admin, { feedback_id: f.id, reply_id: made.id }, { body: ' ' })).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    tick(EDIT_WINDOW_MS + 1);
    await expect(service.editFeedbackReply(admin, { feedback_id: f.id, reply_id: made.id }, { body: 'late' })).rejects.toThrow('FORBIDDEN');
  });
});
