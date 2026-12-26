/**
 * @file    consent-data-protection-controls.controller.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The controller of data-subject requests. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/controllers/redaction/consent-data-protection-controls.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-01
 */


import type { DataSubjectRequestsService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ConsentDataProtectionControlsDto as Dto } from '../../dtos/redaction/consent-data-protection-controls.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ConsentDataProtectionControlsController {
  constructor(private readonly guard: GuardPort, private readonly requests: DataSubjectRequestsService) {}

  /** POST /api/v1/data-subject-requests (API-DOC-53), right documents:update. Answers 201 with the record of the request. */
  createDataSubjectRequest(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 201, body: { data: Dto.toRequest(await this.requests.create(who, call.body)) } })); }

  /** GET /api/v1/data-subject-requests (API-DOC-54), right documents:read. */
  listDataSubjectRequests(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: (await this.requests.list(who)).map(Dto.toRequest) } })); }

  /** GET /api/v1/data-subject-requests/{request_id} (API-DOC-55), right documents:read. */
  getDataSubjectRequest(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toRequest(await this.requests.read(who, call.params)) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
