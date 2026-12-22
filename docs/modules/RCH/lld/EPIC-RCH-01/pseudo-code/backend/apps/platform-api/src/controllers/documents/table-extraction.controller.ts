/**
 * @file    table-extraction.controller.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The route of the tables of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/table-extraction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-001
 * @ac       AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
 * @contract API-CNT-03
 * @subtask  ST-RCH01-001-BE-01
 */


import type { TableExtractionService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { TableExtractionDto as Dto } from '../../dtos/documents/table-extraction.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class TableExtractionController {
  constructor(private readonly guard: GuardPort, private readonly service: TableExtractionService) {}

  /** GET /api/v1/documents/{document_id}/content/tables (API-CNT-03), right documents:read. */
  async getContentTables(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toTables(await this.service.getContentTables(who, call.params, call.query)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
