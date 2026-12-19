/**
 * @file    page-operations.controller.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The routes of page operations and of reading a request. In plain words: check the right, pass the body to the service and answer 202, or answer the state of a request.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/page-operations.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-20
 * @subtask  ST-OPS01-002-BE-01
 */


import type { DocumentOperationsService, PageOperationsService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { MergeSplitDto as Dto } from '../../dtos/documents/merge-split.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PageOperationsController {
  constructor(private readonly guard: GuardPort, private readonly service: PageOperationsService, private readonly reads: DocumentOperationsService) {}

  /** POST /api/v1/documents/{document_id}/operations/pages (API-DOC-20), right documents:update. Answers 202 with the job and the new page count. */
  changePages(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:update', async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.changePages(who, call.params?.document_id ?? '', call.body, call.idempotencyKey)) } }));
  }

  /** GET /api/v1/documents/operations/{job_id}, right documents:read. */
  getOperation(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toOperation(await this.reads.getOperation(who, call.params?.job_id ?? '')) } }));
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
