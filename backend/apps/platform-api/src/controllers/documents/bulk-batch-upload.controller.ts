/**
 * @file    bulk-batch-upload.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The routes of the batch upload. In plain words: check the right, pass the files, the query or the number to the service and answer 202 or 200.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/bulk-batch-upload.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-01
 */


import type { BulkBatchUploadService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { BulkBatchUploadDto as Dto } from '../../dtos/documents/bulk-batch-upload.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { MultipartPart } from '../../http/multipart';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class BulkBatchUploadController {
  constructor(private readonly guard: GuardPort, private readonly service: BulkBatchUploadService) {}

  /** POST /api/v1/batches (API-BAT-01), right documents:create. The body is the parts of a multipart request. */
  createBatch(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:create', async (who) => {
      const parts = call.body as MultipartPart[] | undefined;
      if (!Array.isArray(parts)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: '(body)', problem: 'must be multipart/form-data' }] });
      return { status: 202, body: { data: Dto.toCreated(await this.service.createBatch(who, Dto.fromParts(parts), call.idempotencyKey)) } };
    });
  }

  /** GET /api/v1/batches (API-BAT-02), right documents:read. */
  listBatches(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listBatches(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((i) => Dto.toSummary(i)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/batches/{batch_id} (API-BAT-03), right documents:read. */
  getBatch(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toDetail(await this.service.getBatch(who, call.params)) } }));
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
