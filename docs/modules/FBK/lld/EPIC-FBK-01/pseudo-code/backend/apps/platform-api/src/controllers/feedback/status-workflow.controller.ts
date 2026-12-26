/**
 * @file    status-workflow.controller.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of the status of feedback. In plain words: thin; checks the right, passes the call to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/status-workflow.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-01
 */


import type { StatusWorkflowService } from '@pdf/feedback';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { StatusWorkflowDto as Dto } from '../../dtos/feedback/status-workflow.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * StatusWorkflowController
 * In plain words: the three status routes; the guard decides on the right and the service on the tenant and the role.
 *
 * @owasp   A01 AC-SEC-FBK-01
 */
export class StatusWorkflowController {
  constructor(private readonly guard: GuardPort, private readonly workflow: StatusWorkflowService) {}

  /** GET /api/v1/feedback-statuses (API-FBK-12), right feedback:read. Answers 200 with the statuses in order. */
  listFeedbackStatuses(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:read', async (who) => ({ status: 200, body: { data: Dto.toStatuses(await this.workflow.listStatuses(who)) } })); }

  /** PUT /api/v1/feedback-statuses (API-FBK-13), right feedback:manage. Answers 200 with the new list. */
  replaceFeedbackStatuses(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:manage', async (who) => ({ status: 200, body: { data: Dto.toStatuses(await this.workflow.replaceStatuses(who, call.body)) } })); }

  /** PUT /api/v1/feedback/{feedback_id}/status (API-FBK-05), right feedback:manage. Answers 200 with the feedback and its history. */
  setFeedbackStatus(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:manage', async (who) => ({ status: 200, body: { data: Dto.toResult(await this.workflow.setFeedbackStatus(who, call.params, call.body)) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
