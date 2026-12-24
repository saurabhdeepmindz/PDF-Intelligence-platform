/**
 * @file    download-export-controls.controller.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The controller of the controls routes. In plain words: takes the call, has the guard check the right, hands it to the service and shapes the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/controllers/publishing/download-export-controls.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-01
 */


import type { DownloadExportControlsService } from '@pdf/publishing';
import type { Session } from '../../guards/access.guard';
import { DownloadExportControlsDto as Dto } from '../../dtos/publishing/download-export-controls.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DownloadExportControlsController {
  constructor(private readonly guard: GuardPort, private readonly controls: DownloadExportControlsService) {}

  /** GET /api/v1/reviews/{review_id}/controls (API-REV-16), right publish:publish. Answers 200 with the controls. */
  getControls(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toControls(await this.controls.getControls(who, call.params)) } })); }

  /** PUT /api/v1/reviews/{review_id}/controls (API-REV-17), right publish:publish. Answers 200 with the controls. */
  setControls(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toControls(await this.controls.setControls(who, call.params, call.body)) } })); }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'publish:publish' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
