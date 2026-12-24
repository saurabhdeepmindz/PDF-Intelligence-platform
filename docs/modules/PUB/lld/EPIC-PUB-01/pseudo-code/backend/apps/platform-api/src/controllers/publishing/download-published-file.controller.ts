/**
 * @file    download-published-file.controller.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The route to download the original file of a published document. In plain words: checks the caller has the right to read documents, then hands the call to the service and sends the file; no rule lives here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/controllers/publishing/download-published-file.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-004
 * @ac       AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-15
 * @subtask  ST-PUB01-004-BE-01
 */


import type { DownloadPublishedFileService } from '@pdf/publishing';
import type { Session } from '../../guards/access.guard';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DownloadPublishedFileController {
  constructor(private readonly guard: GuardPort, private readonly files: DownloadPublishedFileService) {}

  /** GET /api/v1/published/{document_id}/file (API-REV-15), right documents:read. Answers 200 with the original PDF as a file. */
  async getPublishedFile(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      const f = await this.files.downloadFile(who, call.params, call.query);
      return { status: 200, body: {}, file: { contentType: f.contentType, name: f.name, bytes: f.bytes } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
