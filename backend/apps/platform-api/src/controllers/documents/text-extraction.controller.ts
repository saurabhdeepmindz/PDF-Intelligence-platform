/**
 * @file    text-extraction.controller.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The route of the text of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/text-extraction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-01
 */


import type { TextExtractionService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { TextExtractionDto as Dto } from '../../dtos/documents/text-extraction.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class TextExtractionController {
  constructor(private readonly guard: GuardPort, private readonly service: TextExtractionService) {}

  /** GET /api/v1/documents/{document_id}/content/text (API-CNT-01), right documents:read. */
  getContentText(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toText(await this.service.getContentText(who, call.params, call.query)) } }));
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
