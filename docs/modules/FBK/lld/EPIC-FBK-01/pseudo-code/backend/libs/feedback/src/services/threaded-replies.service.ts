/**
 * @file    threaded-replies.service.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Replies to feedback. In plain words: an administrator or the person who left the feedback replies in the thread; the thread keeps its order, shows the same place as the feedback, and a reply can be changed by its author for a short time and then shows it was edited. The author of the feedback is told of a reply by someone else.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/threaded-replies.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { refuse, UUID, WRITER_ROLES } from '../problem';
import { mayEdit, mayReply, replyRequest } from '../reply-model';
import type { FeedbackItemRow, FeedbackItemsRepository } from '../repositories/feedback-items';
import type { FeedbackRepliesRepository, FeedbackReplyRow } from '../repositories/feedback-replies';

export interface ReplyResult { item: FeedbackItemRow; reply: FeedbackReplyRow }

/**
 * ThreadedRepliesService
 * Holds the business rules of replying to feedback.
 * In plain words: replies belong to the feedback of the caller's own tenant that the caller may see; the author of the feedback is told when someone else replies (the notification module is built later, so for now the notice is recorded in the audit trail); a reply can be edited by its author inside the window and then shows it was edited.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-005; contracts API-FBK-04, API-FBK-11
 * @story    US-FBK01-005
 * @contract API-FBK-04, API-FBK-11
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18
 * @owasp   A03 AC-SEC-FBK-02
 * @owasp   A09 AC-SEC-FBK-04
 */
export class ThreadedRepliesService {
  constructor(
    private readonly items: FeedbackItemsRepository,
    private readonly replies: FeedbackRepliesRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-FBK-04 @ac AC-FBK-14, AC-FBK-16, AC-FBK-17 */
  async createFeedbackReply(caller: Caller, params: unknown, input: unknown): Promise<ReplyResult> {
    const item = await this.thread(caller, params);
    const q = replyRequest(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    const reply = await this.replies.insert({ id: randomUUID(), tenantId: caller.tenantId, feedbackId: item.id, authorId: caller.userId, body: q.body, createdAt: this.now(), editedAt: null });
    await this.audit.write({ actorId: caller.userId, action: 'feedback.reply.created', tenantId: caller.tenantId, result: 'success', targetId: reply.id, detail: { feedback_id: item.id, length: reply.body.length } });
    if (item.authorId !== caller.userId) await this.audit.write({ actorId: caller.userId, action: 'feedback.author_notified', tenantId: caller.tenantId, result: 'success', targetId: item.id, detail: { reply_id: reply.id, reason: 'reply' } });
    return { item, reply };
  }

  /** @contract API-FBK-11 @ac AC-FBK-18 */
  async editFeedbackReply(caller: Caller, params: unknown, input: unknown): Promise<ReplyResult> {
    const item = await this.thread(caller, params);
    const id = (params as { reply_id?: unknown }).reply_id;
    const found = typeof id === 'string' && UUID.test(id) ? await this.replies.find(caller.tenantId, item.id, id.toLowerCase()) : undefined;
    if (!found) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    const q = replyRequest(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    const now = this.now();
    if (!mayEdit(found, caller.userId, now)) { await this.refusal(caller, 'FORBIDDEN'); throw new Error('FORBIDDEN'); }
    const reply = await this.replies.edit(caller.tenantId, found.id, q.body, now);
    if (!reply) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    await this.audit.write({ actorId: caller.userId, action: 'feedback.reply.edited', tenantId: caller.tenantId, result: 'success', targetId: reply.id, detail: { feedback_id: item.id, length: reply.body.length } });
    return { item, reply };
  }

  /** The feedback of the caller's tenant that the caller may reply in, or a refusal. */
  private async thread(caller: Caller, params: unknown): Promise<FeedbackItemRow> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const id = (params as { feedback_id?: unknown } | null)?.feedback_id;
    const item = typeof id === 'string' && UUID.test(id) ? await this.items.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!item || !mayReply(caller.role, caller.userId, item)) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    return item;
  }

  private async refusal(caller: Caller, code: string): Promise<void> {
    await this.audit.write({ actorId: caller.userId, action: 'feedback.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
  }

  private async refused(caller: Caller, problems: Array<{ field: string; problem: string }>): Promise<never> {
    await this.refusal(caller, 'VALIDATION_FAILED');
    throw refuse(problems);
  }
}
