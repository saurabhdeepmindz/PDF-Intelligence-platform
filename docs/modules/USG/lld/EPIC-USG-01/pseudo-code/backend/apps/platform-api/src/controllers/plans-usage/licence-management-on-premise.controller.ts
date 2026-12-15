/**
 * @file    licence-management-on-premise.controller.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Receives the licence calls and answers in the standard shape. In plain words: the front door of licences; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/licence-management-on-premise.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-01
 */


import type { LicenceManagementOnPremiseService } from '@pdf/plans-usage';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { LicenceManagementOnPremiseDto as Dto } from '../../dtos/plans-usage/licence-management-on-premise.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * LicenceManagementOnPremiseController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-008; workflows W29, W30; frd FR-185; contracts API-USG-09, API-USG-10
 * @story    US-USG01-008
 * @contract API-USG-09, API-USG-10
 * @ac       AC-USG-08, AC-SEC-USG-01
 */
export class LicenceManagementOnPremiseController {
  constructor(private readonly guard: GuardPort, private readonly service: LicenceManagementOnPremiseService) {}

  /** GET /api/v1/usage/licences (API-USG-09), right licence:read. */
  listLicences(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'licence:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listLicences(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((l) => Dto.toResponse(l)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** PUT /api/v1/usage/licences/{licence_id} (API-USG-10), right licence:write. */
  activateLicence(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'licence:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.activateLicence(who, call.params, call.body, call.idempotencyKey)) } }));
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
