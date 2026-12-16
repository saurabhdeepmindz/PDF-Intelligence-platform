/**
 * @file    single-file-upload.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The route of the single file upload. In plain words: checks the right, passes the parsed upload to the service and answers 202 with the document number and the job to follow.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/single-file-upload.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-01
 */


import type { SingleFileUploadService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { SingleFileUploadDto as Dto } from '../../dtos/documents/single-file-upload.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { MultipartPart } from '../../http/multipart';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class SingleFileUploadController {
  constructor(private readonly guard: GuardPort, private readonly service: SingleFileUploadService) {}

  /** POST /api/v1/documents (API-DOC-01), right documents:create. The body is the parts of a multipart request. */
  createDocument(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:create', async (who) => {
      const parts = call.body as MultipartPart[] | undefined;
      if (!Array.isArray(parts)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: '(body)', problem: 'must be multipart/form-data' }] });
      return { status: 202, body: { data: Dto.toAccepted(await this.service.createDocument(who, Dto.fromParts(parts), call.idempotencyKey)) } };
    });
  }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
