/**
 * @file    schema-extraction.controller.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The route of the data extraction to a schema. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/schema-extraction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-004
 * @ac       AC-INS-14, AC-INS-15, AC-SEC-INS-01
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-01
 */


import type { SchemaExtractionService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { SchemaExtractionDto as Dto } from '../../dtos/documents/schema-extraction.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class SchemaExtractionController {
  constructor(private readonly guard: GuardPort, private readonly service: SchemaExtractionService) {}

  /** POST /api/v1/documents/{document_id}/content/extractions (API-CNT-11), right documents:read. Answers 200 with the values. */
  async createSchemaExtraction(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toExtraction(await this.service.createSchemaExtraction(who, call.params, call.body)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
