/**
 * @file    ingest-by-reference.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The route of ingest by reference. In plain words: check the right, pass the body to the service and answer 202.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/ingest-by-reference.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-01
 */


import type { IngestByReferenceService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { SingleFileUploadDto as Dto } from '../../dtos/documents/single-file-upload.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class IngestByReferenceController {
  constructor(private readonly guard: GuardPort, private readonly service: IngestByReferenceService) {}

  /** POST /api/v1/documents/by-reference (API-DOC-05), right documents:create. Answers 202. */
  ingestByReference(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.ingestByReference(who, call.body, call.idempotencyKey)) } }));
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
