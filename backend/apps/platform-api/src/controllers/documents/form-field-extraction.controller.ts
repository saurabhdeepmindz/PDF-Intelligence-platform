/**
 * @file    form-field-extraction.controller.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The route of the form fields of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/form-field-extraction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-01
 */


import type { FormFieldExtractionService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { FormFieldExtractionDto as Dto } from '../../dtos/documents/form-field-extraction.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class FormFieldExtractionController {
  constructor(private readonly guard: GuardPort, private readonly service: FormFieldExtractionService) {}

  /** GET /api/v1/documents/{document_id}/content/fields (API-CNT-05), right documents:read. */
  async getContentFields(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toFields(await this.service.getContentFields(who, call.params, call.query)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
