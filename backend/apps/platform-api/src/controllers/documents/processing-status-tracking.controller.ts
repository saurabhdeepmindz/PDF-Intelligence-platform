/**
 * @file    processing-status-tracking.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The route of the status check. In plain words: checks the right and answers the status of one document of the caller tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/processing-status-tracking.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-01
 */


import type { ProcessingStatusTrackingService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ProcessingStatusTrackingDto as Dto } from '../../dtos/documents/processing-status-tracking.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ProcessingStatusTrackingController {
  constructor(private readonly guard: GuardPort, private readonly service: ProcessingStatusTrackingService) {}

  /** GET /api/v1/documents/{document_id}/status (API-DOC-11), right documents:read. */
  getDocumentStatus(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toStatus(await this.service.getDocumentStatus(who, call.params)) } }));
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
