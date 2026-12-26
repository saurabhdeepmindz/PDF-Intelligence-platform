/**
 * @file    threaded-replies.controller.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of replies to feedback. In plain words: thin; checks the right, passes the call to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/threaded-replies.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-01
 */


import type { ThreadedRepliesService } from '@pdf/feedback';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ThreadedRepliesDto as Dto } from '../../dtos/feedback/threaded-replies.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * ThreadedRepliesController
 * In plain words: the two reply routes; the guard decides on the right and the service on the tenant.
 *
 * @owasp   A01 AC-SEC-FBK-01
 */
export class ThreadedRepliesController {
  constructor(private readonly guard: GuardPort, private readonly replies: ThreadedRepliesService) {}

  /** POST /api/v1/feedback/{feedback_id}/replies (API-FBK-04), right feedback:write. Answers 201 with the reply. */
  createFeedbackReply(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 201, body: { data: Dto.toReply(await this.replies.createFeedbackReply(who, call.params, call.body)) } })); }

  /** PUT /api/v1/feedback/{feedback_id}/replies/{reply_id} (API-FBK-11), right feedback:write. Answers 200 with the reply. */
  editFeedbackReply(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toReply(await this.replies.editFeedbackReply(who, call.params, call.body)) } })); }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'feedback:write' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
