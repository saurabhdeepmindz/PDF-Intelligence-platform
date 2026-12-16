/**
 * @file    large-file-resumable-upload.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The routes of the resumable upload. In plain words: check the right, pass the announcement, a part or the finish to the service and answer 201, 200 or 202.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/large-file-resumable-upload.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-01
 */


import type { LargeFileResumableUploadService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { LargeFileResumableUploadDto as Dto } from '../../dtos/documents/large-file-resumable-upload.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class LargeFileResumableUploadController {
  constructor(private readonly guard: GuardPort, private readonly service: LargeFileResumableUploadService) {}

  /** POST /api/v1/documents/uploads (API-DOC-02), right documents:create. */
  startResumableUpload(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 201, body: { data: Dto.toUpload(await this.service.startResumableUpload(who, call.body, call.idempotencyKey)) } }));
  }

  /** PUT /api/v1/documents/uploads/{upload_id}/parts/{part_number} (API-DOC-03), right documents:create. The body is the bytes of the part. */
  uploadPart(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const n = call.params?.part_number;
      const params = { ...call.params, ...(n !== undefined && /^\d{1,6}$/.test(n) ? { part_number: Number(n) } : {}) };
      return { status: 200, body: { data: Dto.toPart(await this.service.uploadPart(who, params, Buffer.isBuffer(call.body) ? call.body : undefined)) } };
    });
  }

  /** POST /api/v1/documents/uploads/{upload_id}/complete (API-DOC-04), right documents:create. */
  completeResumableUpload(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.completeResumableUpload(who, call.params, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:create' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
