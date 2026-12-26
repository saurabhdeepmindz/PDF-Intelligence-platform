/**
 * @file    admin-feedback-console.service.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Reading feedback. In plain words: lists the feedback of the tenant by document and section with a count for each section, filtered by status, type, user and date, and gives one piece of feedback; a reader who does not manage feedback sees only what they wrote.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/admin-feedback-console.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import { listQuery, mayRead, writeCursor } from '../list-model';
import { MANAGER_ROLES, refuse, UUID, WRITER_ROLES } from '../problem';
import type { FeedbackItemRow, FeedbackItemsRepository, SectionCount } from '../repositories/feedback-items';
import type { FeedbackRepliesRepository, FeedbackReplyRow } from '../repositories/feedback-replies';
import type { FeedbackStatusesRepository, StatusHistoryRow } from '../repositories/feedback-statuses';

export interface FeedbackThread { item: FeedbackItemRow; replies: FeedbackReplyRow[]; history: StatusHistoryRow[] }
export interface FeedbackPage { items: FeedbackItemRow[]; nextCursor: string | null; bySection: SectionCount[] }

/**
 * AdminFeedbackConsoleService
 * Holds the business rules of reading feedback.
 * In plain words: feedback of the caller's own tenant only, newest first, in pages; the counts per section cover the whole filtered set, not only the page; a reader who does not manage feedback sees only their own.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-008; contracts API-FBK-02, API-FBK-03
 * @story    US-FBK01-008
 * @contract API-FBK-02, API-FBK-03
 * @ac       AC-FBK-27
 * @owasp   A03 AC-SEC-TADM-25-03
 * @owasp   A04 AC-SEC-TADM-25-05
 * @owasp   A08 AC-SEC-TADM-25-06
 * @owasp   A09 AC-SEC-TADM-25-04
 */
export class AdminFeedbackConsoleService {
  constructor(private readonly items: FeedbackItemsRepository, private readonly replies: FeedbackRepliesRepository, private readonly statuses: FeedbackStatusesRepository, private readonly audit: AuditPort) {}

  /** @contract API-FBK-02 @ac AC-FBK-27 */
  async listFeedback(caller: Caller, query: unknown): Promise<FeedbackPage> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const q = listQuery(query);
    if (Array.isArray(q)) { await this.refusal(caller, 'VALIDATION_FAILED'); throw refuse(q); }
    const own = MANAGER_ROLES.has(caller.role) ? {} : { onlyAuthor: caller.userId };
    const filter = { ...q.filter, ...own };
    const rows = await this.items.list(caller.tenantId, filter, q.limit + 1, q.cursor);
    const page = rows.slice(0, q.limit);
    return { items: page, nextCursor: rows.length > q.limit ? writeCursor(page[page.length - 1]) : null, bySection: await this.items.countBySection(caller.tenantId, filter) };
  }

  /** @contract API-FBK-03 @ac AC-FBK-27 */
  async getFeedback(caller: Caller, params: unknown): Promise<FeedbackThread> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const id = (params as { feedback_id?: unknown } | null)?.feedback_id;
    const row = typeof id === 'string' && UUID.test(id) ? await this.items.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!row || !mayRead(caller.role, caller.userId, row)) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    return { item: row, replies: await this.replies.list(caller.tenantId, row.id), history: await this.statuses.history(caller.tenantId, row.id) };
  }

  private async refusal(caller: Caller, code: string): Promise<void> {
    await this.audit.write({ actorId: caller.userId, action: 'feedback.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
  }
}
