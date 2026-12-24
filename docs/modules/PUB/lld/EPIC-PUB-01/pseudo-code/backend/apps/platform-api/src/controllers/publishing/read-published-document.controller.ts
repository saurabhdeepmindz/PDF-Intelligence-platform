/**
 * @file    read-published-document.controller.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The route to read a published document. In plain words: checks the caller has the right to read documents, then hands the call to the service and shapes the answer; no rule lives here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/controllers/publishing/read-published-document.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-01
 */


import type { ReadPublishedDocumentService } from '@pdf/publishing';
import type { Session } from '../../guards/access.guard';
import { ReadPublishedDocumentDto as Dto } from '../../dtos/publishing/read-published-document.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ReadPublishedDocumentController {
  constructor(private readonly guard: GuardPort, private readonly viewer: ReadPublishedDocumentService) {}

  /** GET /api/v1/published/{document_id} (API-REV-14), right documents:read. Answers 200 with the published document. */
  getPublished(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toPublished(await this.viewer.readPublished(who, call.params, call.query)) } })); }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
