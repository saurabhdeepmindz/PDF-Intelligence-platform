/**
 * @file    document-classification.controller.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The routes of the insights of a document. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/document-classification.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-SEC-INS-01
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-01
 */


import type { DocumentClassificationService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DocumentClassificationDto as Dto } from '../../dtos/documents/document-classification.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DocumentClassificationController {
  constructor(private readonly guard: GuardPort, private readonly service: DocumentClassificationService) {}

  /** GET /api/v1/documents/{document_id}/content/insights (API-CNT-09), right documents:read. */
  getContentInsights(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toInsights(await this.service.getContentInsights(who, call.params, call.query)) } }));
  }

  /** POST /api/v1/documents/{document_id}/content/insights (API-CNT-10), right documents:update. Answers 202. */
  createInsightRequest(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:update', async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.createInsightRequest(who, call.params?.document_id ?? '', call.body, call.idempotencyKey)) } }));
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
