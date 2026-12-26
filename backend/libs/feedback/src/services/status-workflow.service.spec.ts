/**
 * @file    status-workflow.service.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the status of feedback: the starting list, setting a list, changing a status with its history, and the refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/status-workflow.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-02
 */


import { randomUUID } from 'node:crypto';
import { InMemoryFeedbackItems } from '../testing/in-memory-feedback-items';
import { InMemoryFeedbackStatuses } from '../testing/in-memory-feedback-statuses';
import type { FeedbackItemRow } from '../repositories/feedback-items';
import { StatusWorkflowService } from './status-workflow.service';

const T1 = randomUUID();
const T2 = randomUUID();
const admin = { userId: 'a1', tenantId: T1, role: 'A4' };
const reviewer = { userId: 'r1', tenantId: T1, role: 'A5' };
const reader = { userId: 'u5', tenantId: T1, role: 'A6' };
const item = (over: Partial<FeedbackItemRow> = {}): FeedbackItemRow => ({ id: randomUUID(), tenantId: T1, documentId: randomUUID(), version: 1, anchorKind: 'document', sectionId: null, blockId: null, start: null, end: null, quote: null, page: null, typeKey: 'concern', body: 'b', status: 'pending', visibility: 'members', authorId: 'u5', createdAt: new Date(), ...over });

async function build(rows: FeedbackItemRow[]) {
  const items = new InMemoryFeedbackItems();
  for (const r of rows) await items.insert(r);
  const statuses = new InMemoryFeedbackStatuses();
  const audit: Array<{ action: string; detail?: Record<string, unknown> }> = [];
  let clock = new Date('2026-12-26T10:00:00Z');
  const service = new StatusWorkflowService(items, statuses, { write: async (e) => { audit.push(e as never); } }, () => clock);
  return { service, items, statuses, audit, tick: (ms: number) => { clock = new Date(clock.getTime() + ms); } };
}

describe('StatusWorkflowService', () => {
  it('gives a tenant Pending, Reviewed and Resolved to start with and never mixes tenants (AC-FBK-19)', async () => {
    const { service, statuses } = await build([]);
    expect((await service.listStatuses(reader)).map((s) => s.key)).toEqual(['pending', 'reviewed', 'resolved']);
    expect(await service.initialKey(T1)).toBe('pending');
    await service.replaceStatuses(admin, { statuses: [{ key: 'open', label: 'Open' }, { key: 'closed', label: 'Closed', closed: true }] });
    expect((await service.listStatuses(reader)).map((s) => s.key)).toEqual(['open', 'closed']);
    expect(await service.initialKey(T1)).toBe('open');
    expect((await service.listStatuses({ ...reader, tenantId: T2 })).map((s) => s.key)).toEqual(['pending', 'reviewed', 'resolved']);
    expect(statuses.statuses.filter((s) => s.tenantId === T1)).toHaveLength(2);
  });
  it('lets only administrators set the list, refuses removing a status that feedback holds, and records the change (AC-FBK-20)', async () => {
    const { service, audit } = await build([item({ status: 'reviewed' })]);
    await expect(service.replaceStatuses(reviewer, { statuses: [{ key: 'open', label: 'Open' }] })).rejects.toThrow('FORBIDDEN');
    await expect(service.replaceStatuses(admin, { statuses: [{ key: 'open', label: 'Open' }] })).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'statuses' }] });
    await expect(service.replaceStatuses(admin, { statuses: [] })).rejects.toMatchObject({ fields: [{ field: 'statuses' }] });
    await service.replaceStatuses(admin, { statuses: [{ key: 'reviewed', label: 'Looked at' }, { key: 'open', label: 'Open' }] });
    expect(audit.map((a) => a.action)).toEqual(['feedback.refused', 'feedback.refused', 'feedback_status.replaced']);
  });
  it('changes the status with a note, keeps who, when and why, and tells the author (AC-FBK-19, AC-FBK-21)', async () => {
    const f = item();
    const { service, tick, audit } = await build([f]);
    const first = await service.setFeedbackStatus(admin, { feedback_id: f.id }, { status: 'reviewed', note: 'Looking' });
    expect(first.item.status).toBe('reviewed');
    tick(60_000);
    const second = await service.setFeedbackStatus(reviewer, { feedback_id: f.id }, { status: 'resolved' });
    expect(second.history.map((h) => [h.fromStatus, h.toStatus, h.actorId, h.note])).toEqual([['pending', 'reviewed', 'a1', 'Looking'], ['reviewed', 'resolved', 'r1', null]]);
    expect(second.history[1].createdAt.getTime()).toBeGreaterThan(second.history[0].createdAt.getTime());
    expect(audit.filter((a) => a.action === 'feedback.author_notified')).toHaveLength(2);
    expect(JSON.stringify(audit)).not.toContain('Looking');
  });
  it('lets only administrators and reviewers change a status (AC-FBK-21)', async () => {
    const f = item();
    const { service } = await build([f]);
    await expect(service.setFeedbackStatus(reader, { feedback_id: f.id }, { status: 'reviewed' })).rejects.toThrow('FORBIDDEN');
    await expect(service.setFeedbackStatus({ ...admin, role: 'A3' }, { feedback_id: f.id }, { status: 'reviewed' })).rejects.toThrow('FORBIDDEN');
  });
  it('refuses a status that is not in the list, the same status, a bad body and feedback that is not there or not the tenant\'s', async () => {
    const f = item(); const g = item({ tenantId: T2 });
    const { service, audit } = await build([f, g]);
    await expect(service.setFeedbackStatus(admin, { feedback_id: f.id }, { status: 'nope' })).rejects.toMatchObject({ fields: [{ field: 'status', problem: 'is not a status of this tenant' }] });
    await expect(service.setFeedbackStatus(admin, { feedback_id: f.id }, { status: 'pending' })).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    await expect(service.setFeedbackStatus(admin, { feedback_id: f.id }, { status: 'reviewed', x: 1 })).rejects.toMatchObject({ fields: [{ field: 'x' }] });
    await expect(service.setFeedbackStatus(admin, { feedback_id: g.id }, { status: 'reviewed' })).rejects.toThrow('NOT_FOUND');
    for (const bad of [undefined, 'x', randomUUID()]) await expect(service.setFeedbackStatus(admin, { feedback_id: bad }, { status: 'reviewed' })).rejects.toThrow('NOT_FOUND');
    expect(audit.filter((a) => a.action === 'feedback.refused')).toHaveLength(7);
    expect(audit.some((a) => a.action === 'feedback.status_changed')).toBe(false);
  });
});
