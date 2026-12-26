/**
 * @file    admin-feedback-console.controller.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of reading feedback. In plain words: thin; checks the right, passes the call to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/admin-feedback-console.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-01
 */


import type { AdminFeedbackConsoleService } from '@pdf/feedback';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { AdminFeedbackConsoleDto as Dto } from '../../dtos/feedback/admin-feedback-console.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * AdminFeedbackConsoleController
 * In plain words: the two read routes of feedback; the guard decides on the right and the service on the tenant.
 *
 * @owasp   A01 AC-SEC-TADM-25-01
 * @owasp   A01 AC-SEC-TADM-25-02
 */
export class AdminFeedbackConsoleController {
  constructor(private readonly guard: GuardPort, private readonly console: AdminFeedbackConsoleService) {}

  /** GET /api/v1/feedback (API-FBK-02), right feedback:read. Answers 200 with a page of feedback and the count of each section. */
  listFeedback(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: Dto.toPage(await this.console.listFeedback(who, call.query)) })); }

  /** GET /api/v1/feedback/{feedback_id} (API-FBK-03), right feedback:read. Answers 200 with the feedback. */
  getFeedback(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toOne(await this.console.getFeedback(who, call.params)) } })); }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'feedback:read' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
