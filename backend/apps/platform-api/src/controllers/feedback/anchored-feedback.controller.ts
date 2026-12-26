/**
 * @file    anchored-feedback.controller.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of leaving feedback. In plain words: thin; checks the right, passes the call to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-01
 */


import type { AnchoredFeedbackService } from '@pdf/feedback';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { AnchoredFeedbackDto as Dto } from '../../dtos/feedback/anchored-feedback.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class AnchoredFeedbackController {
  constructor(private readonly guard: GuardPort, private readonly feedback: AnchoredFeedbackService) {}

  /** POST /api/v1/feedback (API-FBK-01), right feedback:write. Answers 201 with the feedback. */
  createFeedback(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:write', async (who) => ({ status: 201, body: { data: Dto.toItem(await this.feedback.createFeedback(who, call.body)) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
