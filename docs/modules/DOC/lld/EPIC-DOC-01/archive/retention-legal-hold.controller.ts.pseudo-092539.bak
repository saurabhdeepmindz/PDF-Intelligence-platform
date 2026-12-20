/**
 * @file    retention-legal-hold.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The routes of the legal hold. In plain words: PUT places a hold and DELETE releases it; both are checked for the right documents:update and passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/retention-legal-hold.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-15, API-DOC-16
 * @subtask  ST-DOC01-008-BE-01
 */


import type { RetentionLegalHoldService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { RetentionLegalHoldDto as Dto } from '../../dtos/documents/retention-legal-hold.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class RetentionLegalHoldController {
  constructor(private readonly guard: GuardPort, private readonly service: RetentionLegalHoldService) {}

  /** PUT /api/v1/documents/{document_id}/legal-hold (API-DOC-15), right documents:update. */
  setLegalHold(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toHold(await this.service.placeLegalHold(who, call.params, call.body)) } }));
  }

  /** DELETE /api/v1/documents/{document_id}/legal-hold (API-DOC-16), right documents:update. */
  releaseLegalHold(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => { await this.service.releaseLegalHold(who, call.params); return { status: 204, body: undefined }; });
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
