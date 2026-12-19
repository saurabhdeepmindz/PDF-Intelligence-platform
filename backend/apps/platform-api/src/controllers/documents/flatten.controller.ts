/**
 * @file    flatten.controller.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The route of flatten and sanitise. In plain words: check the right, pass the body to the service and answer 202.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/flatten.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-007
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-24
 * @subtask  ST-OPS01-007-BE-01
 */


import type { FlattenService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { MergeSplitDto as Dto } from '../../dtos/documents/merge-split.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class FlattenController {
  constructor(private readonly guard: GuardPort, private readonly service: FlattenService) {}

  /** POST /api/v1/documents/{document_id}/operations/flatten (API-DOC-24), right documents:update. Answers 202 with the job and the actions chosen. */
  flattenDocument(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.flattenDocument(who, call.params?.document_id ?? '', call.body, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:update' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
