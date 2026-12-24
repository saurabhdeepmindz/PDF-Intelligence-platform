/**
 * @file    scheduled-publishing-expiry.controller.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The controller of the schedule route. In plain words: takes the call, has the guard check the right, hands it to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/controllers/publishing/scheduled-publishing-expiry.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-01
 */


import type { ScheduledPublishingExpiryService } from '@pdf/publishing';
import type { Session } from '../../guards/access.guard';
import { ScheduledPublishingExpiryDto as Dto } from '../../dtos/publishing/scheduled-publishing-expiry.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ScheduledPublishingExpiryController {
  constructor(private readonly guard: GuardPort, private readonly schedule: ScheduledPublishingExpiryService) {}

  /** PUT /api/v1/reviews/{review_id}/schedule (API-REV-13), right publish:publish. Answers 200 with the schedule; a body with no times cancels it. */
  setSchedule(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toSchedule(await this.schedule.setSchedule(who, call.params, call.body)) } }));
  }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'publish:publish' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
