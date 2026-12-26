/**
 * @file    admin-feedback-console.service.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of reading feedback: filters, pages, counts per section, the walls between tenants and the rule that an end user sees only their own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/admin-feedback-console.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-02
 */


import { randomUUID } from 'node:crypto';
import { InMemoryFeedbackItems } from '../testing/in-memory-feedback-items';
import { InMemoryFeedbackReplies } from '../testing/in-memory-feedback-replies';
import { InMemoryFeedbackStatuses } from '../testing/in-memory-feedback-statuses';
import type { FeedbackItemRow } from '../repositories/feedback-items';
import { AdminFeedbackConsoleService } from './admin-feedback-console.service';

const T1 = randomUUID();
const T2 = randomUUID();
const D1 = randomUUID();
const D2 = randomUUID();
const admin = { userId: 'u1', tenantId: T1, role: 'A4' };
const reader = { userId: 'u9', tenantId: T1, role: 'A6' };
let n = 0;
const item = (over: Partial<FeedbackItemRow>): FeedbackItemRow => ({ id: randomUUID(), tenantId: T1, documentId: D1, version: 1, anchorKind: 'section', sectionId: 's1', blockId: null, start: null, end: null, quote: null, page: null, typeKey: 'concern', body: 'b', status: 'pending', visibility: 'members', authorId: 'u5', createdAt: new Date(Date.UTC(2026, 11, 1, 0, 0, n++)), ...over });

async function build(rows: FeedbackItemRow[]) {
  const repo = new InMemoryFeedbackItems();
  for (const r of rows) await repo.insert(r);
  const audit: Array<Record<string, unknown>> = [];
  const replies = new InMemoryFeedbackReplies();
  const statuses = new InMemoryFeedbackStatuses();
  return { audit, replies, statuses, service: new AdminFeedbackConsoleService(repo, replies, statuses, { write: async (e) => { audit.push(e as unknown as Record<string, unknown>); } }) };
}
const world = () => [item({ sectionId: 's1' }), item({ sectionId: 's1' }), item({ sectionId: 's2', typeKey: 'question', status: 'reviewed', authorId: 'u9' }), item({ documentId: D2, sectionId: null, anchorKind: 'document' }), item({ tenantId: T2 })];

describe('AdminFeedbackConsoleService', () => {
  it('lists the feedback of the tenant newest first with a count for each section (AC-FBK-27)', async () => {
    const { service } = await build(world());
    const page = await service.listFeedback(admin, {});
    expect(page.items).toHaveLength(4);
    expect(page.items.map((r) => r.createdAt.getTime())).toEqual([...page.items.map((r) => r.createdAt.getTime())].sort((a, b) => b - a));
    expect(page.nextCursor).toBeNull();
    expect(page.bySection.find((s) => s.documentId === D1 && s.sectionId === 's1')?.count).toBe(2);
    expect(page.bySection.find((s) => s.documentId === D1 && s.sectionId === 's2')?.count).toBe(1);
    expect(page.bySection.find((s) => s.documentId === D2 && s.sectionId === null)?.count).toBe(1);
    expect(page.items.every((r) => r.tenantId === T1)).toBe(true);
  });
  it('filters by document, section, status, type, user and date', async () => {
    const { service } = await build(world());
    expect((await service.listFeedback(admin, { document_id: D2 })).items).toHaveLength(1);
    expect((await service.listFeedback(admin, { section_id: 's1' })).items).toHaveLength(2);
    expect((await service.listFeedback(admin, { status: 'reviewed' })).items).toHaveLength(1);
    expect((await service.listFeedback(admin, { type: 'question' })).items).toHaveLength(1);
    expect((await service.listFeedback(admin, { user: 'u9' })).items).toHaveLength(1);
    expect((await service.listFeedback(admin, { from: '2027-01-01' })).items).toHaveLength(0);
    expect((await service.listFeedback(admin, { from: '2026-12-01', to: '2026-12-01' })).items).toHaveLength(4);
  });
  it('goes through the pages with a cursor and keeps the counts for the whole filtered set', async () => {
    const { service } = await build(world());
    const first = await service.listFeedback(admin, { limit: '3' });
    expect(first.items).toHaveLength(3);
    expect(first.nextCursor).toBeTruthy();
    expect(first.bySection.reduce((s, x) => s + x.count, 0)).toBe(4);
    const second = await service.listFeedback(admin, { limit: '3', cursor: first.nextCursor });
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
    expect(new Set([...first.items, ...second.items].map((r) => r.id)).size).toBe(4);
    await expect(service.listFeedback(admin, { cursor: 'abc' })).rejects.toThrow('CURSOR_INVALID');
  });
  it('shows an end user only what they wrote, whatever they ask for', async () => {
    const { service } = await build(world());
    expect((await service.listFeedback(reader, {})).items.map((r) => r.authorId)).toEqual(['u9']);
    expect((await service.listFeedback(reader, { user: 'u5' })).items).toHaveLength(0);
  });
  it('gives one piece of feedback, and nothing of another tenant, of another author for an end user or for a bad identifier', async () => {
    const rows = world();
    const { service, audit } = await build(rows);
    expect((await service.getFeedback(admin, { feedback_id: rows[0].id })).item.id).toBe(rows[0].id);
    await expect(service.getFeedback(admin, { feedback_id: rows[4].id })).rejects.toThrow('NOT_FOUND');
    await expect(service.getFeedback(reader, { feedback_id: rows[0].id })).rejects.toThrow('NOT_FOUND');
    expect((await service.getFeedback(reader, { feedback_id: rows[2].id })).item.authorId).toBe('u9');
    for (const bad of [undefined, 5, 'x', '../etc']) await expect(service.getFeedback(admin, { feedback_id: bad })).rejects.toThrow('NOT_FOUND');
    expect(audit.filter((a) => (a.detail as { code: string }).code === 'NOT_FOUND')).toHaveLength(6);
  });
  it('gives the replies of the thread in order with the feedback', async () => {
    const rows = world();
    const { service, replies } = await build(rows);
    await replies.insert({ id: randomUUID(), tenantId: T1, feedbackId: rows[0].id, authorId: 'u1', body: 'second', createdAt: new Date(Date.UTC(2026, 11, 3)), editedAt: null });
    await replies.insert({ id: randomUUID(), tenantId: T1, feedbackId: rows[0].id, authorId: 'u1', body: 'first', createdAt: new Date(Date.UTC(2026, 11, 2)), editedAt: null });
    expect((await service.getFeedback(admin, { feedback_id: rows[0].id })).replies.map((r) => r.body)).toEqual(['first', 'second']);
    expect((await service.getFeedback(admin, { feedback_id: rows[1].id })).replies).toEqual([]);
    expect((await service.getFeedback(admin, { feedback_id: rows[1].id })).history).toEqual([]);
  });
  it('refuses a bad filter naming the field, records it, and refuses roles outside feedback', async () => {
    const { service, audit } = await build(world());
    await expect(service.listFeedback(admin, { status: 'Bad', tenant_id: T2 })).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'tenant_id' }, { field: 'status' }] });
    expect(audit).toHaveLength(1);
    await expect(service.listFeedback({ userId: 'p', tenantId: T1, role: 'A3' }, {})).rejects.toThrow('FORBIDDEN');
    await expect(service.getFeedback({ userId: 'a', tenantId: T1, role: 'A7' }, { feedback_id: randomUUID() })).rejects.toThrow('FORBIDDEN');
  });
});
