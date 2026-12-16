/**
 * @file    client-supplied-metadata-tags.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The route of the document change. In plain words: checks the right and passes the change to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/client-supplied-metadata-tags.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-01
 */


import type { ClientSuppliedMetadataTagsService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ClientSuppliedMetadataTagsDto as Dto } from '../../dtos/documents/client-supplied-metadata-tags.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ClientSuppliedMetadataTagsController {
  constructor(private readonly guard: GuardPort, private readonly service: ClientSuppliedMetadataTagsService) {}

  /** PATCH /api/v1/documents/{document_id} (API-DOC-08), right documents:update. */
  updateDocumentMetadata(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:update', async (who) => ({ status: 200, body: { data: Dto.toView(await this.service.updateDocumentMetadata(who, call.params, call.body, call.idempotencyKey)) } }));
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
