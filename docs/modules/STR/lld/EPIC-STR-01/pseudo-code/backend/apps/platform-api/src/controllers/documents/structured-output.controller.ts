/**
 * @file    structured-output.controller.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The route of the structured output of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/structured-output.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-03
 */


import type { StructureRegenerationService, StructuredOutputService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { StructuredOutputDto as Dto } from '../../dtos/documents/structured-output.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class StructuredOutputController {
  constructor(private readonly guard: GuardPort, private readonly service: StructuredOutputService, private readonly regeneration: StructureRegenerationService) {}

  /** GET /api/v1/documents/{document_id}/content/structure (API-CNT-06), right documents:read. */
  getContentStructure(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toStructure(await this.service.getContentStructure(who, call.params, call.query)) } }));
  }

  /** POST /api/v1/documents/{document_id}/content/structure/regenerate (API-CNT-07), right documents:update. Answers 202 with the job. */
  regenerateStructure(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:update', async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.regeneration.regenerate(who, call.params?.document_id ?? '', call.body, call.idempotencyKey)) } }));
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
