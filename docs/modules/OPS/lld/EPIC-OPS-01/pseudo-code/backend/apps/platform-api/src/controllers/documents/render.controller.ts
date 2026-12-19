/**
 * @file    render.controller.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The route of page pictures. In plain words: check the right, pass the page and the query to the service and answer 200 when the pictures are ready, or 202 with the job when they are being made.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/render.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-009
 * @ac       AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-17
 * @subtask  ST-OPS01-009-BE-01
 */


import type { RenderService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { MergeSplitDto as Dto } from '../../dtos/documents/merge-split.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class RenderController {
  constructor(private readonly guard: GuardPort, private readonly service: RenderService) {}

  /** GET /api/v1/documents/{document_id}/pages/{page_number}/image (API-DOC-17), right documents:read. Answers 200 when the pictures exist and 202 with the job while they are being made. */
  getPageImage(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const r = await this.service.renderPages(who, call.params?.document_id ?? '', call.params?.page_number ?? '', call.query);
      return { status: r.state === 'completed' ? 200 : 202, body: { data: Dto.toAccepted(r) } };
    });
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
