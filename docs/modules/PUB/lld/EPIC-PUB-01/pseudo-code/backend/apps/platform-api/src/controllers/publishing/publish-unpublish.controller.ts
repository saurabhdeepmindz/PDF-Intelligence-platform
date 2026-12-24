/**
 * @file    publish-unpublish.controller.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The controller of publishing. In plain words: takes the call, has the guard check the right, hands it to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/controllers/publishing/publish-unpublish.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-01
 */


import type { PublishUnpublishService } from '@pdf/publishing';
import type { Session } from '../../guards/access.guard';
import { PublishUnpublishDto as Dto } from '../../dtos/publishing/publish-unpublish.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PublishUnpublishController {
  constructor(private readonly guard: GuardPort, private readonly publishing: PublishUnpublishService) {}

  /** POST /api/v1/reviews/{review_id}/publish (API-REV-09), right publish:publish. Answers 200 with the publication. */
  publishDocument(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toPublication(await this.publishing.publishDocument(who, call.params, call.body)) } })); }

  /** POST /api/v1/reviews/{review_id}/unpublish (API-REV-10), right publish:publish. Answers 200 with the publication. */
  unpublishDocument(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toPublication(await this.publishing.unpublishDocument(who, call.params, call.body)) } })); }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'publish:publish' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
