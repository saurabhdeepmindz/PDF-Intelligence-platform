/**
 * @file    pdfa.controller.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The route of PDF/A conversion. In plain words: check the right, pass the body to the service and answer 202.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/pdfa.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-008
 * @ac       AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-37
 * @subtask  ST-OPS01-007-BE-01
 */


import type { PdfaService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { MergeSplitDto as Dto } from '../../dtos/documents/merge-split.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PdfaController {
  constructor(private readonly guard: GuardPort, private readonly service: PdfaService) {}

  /** POST /api/v1/documents/{document_id}/operations/pdfa (API-DOC-37), right documents:update. Answers 202 with the job and the level chosen. */
  convertToPdfa(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 202, body: { data: Dto.toAccepted(await this.service.convertToPdfa(who, call.params?.document_id ?? '', call.body, call.idempotencyKey)) } }));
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
