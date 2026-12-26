/**
 * @file    status-workflow.service.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The status of feedback. In plain words: a tenant starts with Pending, Reviewed and Resolved and may set its own list; an administrator or reviewer moves a piece of feedback to a status of the list with an optional note; every change is kept with who, when and why, and the author of the feedback is told.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/status-workflow.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { ADMIN_ROLES, MANAGER_ROLES, refuse, UUID, WRITER_ROLES } from '../problem';
import type { FeedbackItemRow, FeedbackItemsRepository } from '../repositories/feedback-items';
import type { FeedbackStatusRow, FeedbackStatusesRepository, StatusHistoryRow } from '../repositories/feedback-statuses';
import { DEFAULT_STATUSES, statusChange, statusSetRequest } from '../status-model';

export interface StatusResult { item: FeedbackItemRow; history: StatusHistoryRow[] }

/**
 * StatusWorkflowService
 * Holds the business rules of the status of feedback.
 * In plain words: the statuses of a tenant in order (the first is the status of new feedback); only administrators and reviewers change the status of a piece of feedback, every change is kept with who, when and the note, and a status that feedback still holds cannot be taken out of the list.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-006; contracts API-FBK-05, API-FBK-12, API-FBK-13
 * @story    US-FBK01-006
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21
 * @owasp   A03 AC-SEC-FBK-02
 * @owasp   A09 AC-SEC-FBK-04
 */
export class StatusWorkflowService {
  constructor(
    private readonly items: FeedbackItemsRepository,
    private readonly statuses: FeedbackStatusesRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** The statuses of the tenant in order; a tenant that has set none gets the three it starts with. */
  async ensure(tenantId: string): Promise<FeedbackStatusRow[]> {
    const have = await this.statuses.list(tenantId);
    if (have.length > 0) return have;
    await this.statuses.replaceAll(tenantId, DEFAULT_STATUSES.map((s, i) => ({ tenantId, ...s, position: i })));
    return this.statuses.list(tenantId);
  }

  /** The status of new feedback: the first of the list. */
  async initialKey(tenantId: string): Promise<string> { return (await this.ensure(tenantId))[0].key; }

  /** @contract API-FBK-12 @ac AC-FBK-19, AC-FBK-20 */
  async listStatuses(caller: Caller): Promise<FeedbackStatusRow[]> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return this.ensure(caller.tenantId);
  }

  /** @contract API-FBK-13 @ac AC-FBK-20 */
  async replaceStatuses(caller: Caller, input: unknown): Promise<FeedbackStatusRow[]> {
    if (!ADMIN_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const q = statusSetRequest(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    const keep = new Set(q.statuses.map((s) => s.key));
    const held = (await this.items.statusesInUse(caller.tenantId)).filter((k) => !keep.has(k));
    if (held.length > 0) return this.refused(caller, [{ field: 'statuses', problem: `still used by feedback: ${held.slice(0, 5).join(', ')}` }]);
    await this.statuses.replaceAll(caller.tenantId, q.statuses.map((s, i) => ({ tenantId: caller.tenantId, ...s, position: i })));
    await this.audit.write({ actorId: caller.userId, action: 'feedback_status.replaced', tenantId: caller.tenantId, result: 'success', detail: { count: q.statuses.length } });
    return this.statuses.list(caller.tenantId);
  }

  /** @contract API-FBK-05 @ac AC-FBK-19, AC-FBK-20, AC-FBK-21 */
  async setFeedbackStatus(caller: Caller, params: unknown, input: unknown): Promise<StatusResult> {
    if (!MANAGER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const id = (params as { feedback_id?: unknown } | null)?.feedback_id;
    const item = typeof id === 'string' && UUID.test(id) ? await this.items.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!item) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    const q = statusChange(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    if (!(await this.ensure(caller.tenantId)).some((s) => s.key === q.status)) return this.refused(caller, [{ field: 'status', problem: 'is not a status of this tenant' }]);
    if (q.status === item.status) return this.refused(caller, [{ field: 'status', problem: 'is already the status of this feedback' }]);
    const changed = await this.items.setStatus(caller.tenantId, item.id, q.status);
    if (!changed) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    await this.statuses.addHistory({ id: randomUUID(), tenantId: caller.tenantId, feedbackId: item.id, fromStatus: item.status, toStatus: q.status, actorId: caller.userId, note: q.note, createdAt: this.now() });
    await this.audit.write({ actorId: caller.userId, action: 'feedback.status_changed', tenantId: caller.tenantId, result: 'success', targetId: item.id, detail: { from: item.status, to: q.status, note_length: q.note ? q.note.length : 0 } });
    if (item.authorId !== caller.userId) await this.audit.write({ actorId: caller.userId, action: 'feedback.author_notified', tenantId: caller.tenantId, result: 'success', targetId: item.id, detail: { reason: 'status' } });
    return { item: changed, history: await this.statuses.history(caller.tenantId, item.id) };
  }

  private async refusal(caller: Caller, code: string): Promise<void> {
    await this.audit.write({ actorId: caller.userId, action: 'feedback.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
  }

  private async refused(caller: Caller, problems: Array<{ field: string; problem: string }>): Promise<never> {
    await this.refusal(caller, 'VALIDATION_FAILED');
    throw refuse(problems);
  }
}
