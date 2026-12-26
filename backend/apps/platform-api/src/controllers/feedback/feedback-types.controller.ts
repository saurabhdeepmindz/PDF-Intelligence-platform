/**
 * @file    feedback-types.controller.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of feedback types. In plain words: thin; checks the right, passes the call to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/feedback-types.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-01
 */


import type { FeedbackTypesService } from '@pdf/feedback';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { FeedbackTypesDto as Dto } from '../../dtos/feedback/feedback-types.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class FeedbackTypesController {
  constructor(private readonly guard: GuardPort, private readonly types: FeedbackTypesService) {}

  /** POST /api/v1/feedback-types (API-FBK-08), right feedback:manage. Answers 201 with the new type. */
  createFeedbackType(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:manage', async (who) => ({ status: 201, body: { data: Dto.toType(await this.types.create(who, call.body)) } })); }

  /** GET /api/v1/feedback-types (API-FBK-09), right feedback:read. Answers 200 with every type of the tenant. */
  listFeedbackTypes(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:read', async (who) => ({ status: 200, body: { data: (await this.types.list(who, call.query)).map(Dto.toType) } })); }

  /** PUT /api/v1/feedback-types/{type_id} (API-FBK-10), right feedback:manage. Answers 200 with the changed type. */
  updateFeedbackType(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'feedback:manage', async (who) => ({ status: 200, body: { data: Dto.toType(await this.types.update(who, call.params, call.body)) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
