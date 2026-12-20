/**
 * @file    layout-analysis.controller.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The route of the layout of a document. In plain words: the right documents:read is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/layout-analysis.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-01
 */


import type { LayoutAnalysisService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { LayoutAnalysisDto as Dto } from '../../dtos/documents/layout-analysis.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class LayoutAnalysisController {
  constructor(private readonly guard: GuardPort, private readonly service: LayoutAnalysisService) {}

  /** GET /api/v1/documents/{document_id}/content/layout (API-CNT-02), right documents:read. */
  getContentLayout(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toLayout(await this.service.getContentLayout(who, call.params, call.query)) } }));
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
