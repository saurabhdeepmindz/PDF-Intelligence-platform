/**
 * @file    image-extraction.controller.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The route of the pictures of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/image-extraction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-01
 */


import type { ImageExtractionService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { ImageExtractionDto as Dto } from '../../dtos/documents/image-extraction.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ImageExtractionController {
  constructor(private readonly guard: GuardPort, private readonly service: ImageExtractionService) {}

  /** GET /api/v1/documents/{document_id}/content/images (API-CNT-04), right documents:read. */
  async getContentImages(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toImages(await this.service.getContentImages(who, call.params, call.query)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
