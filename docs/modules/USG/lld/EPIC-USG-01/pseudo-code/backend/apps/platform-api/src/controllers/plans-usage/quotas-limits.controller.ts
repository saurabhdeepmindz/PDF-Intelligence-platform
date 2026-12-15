/**
 * @file    quotas-limits.controller.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Receives the quota calls and answers in the standard shape. In plain words: the front door of quotas; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/quotas-limits.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-01
 */


import type { QuotasLimitsService } from '@pdf/plans-usage';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { QuotasLimitsDto as Dto } from '../../dtos/plans-usage/quotas-limits.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * QuotasLimitsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-005; workflows W29, W30; frd FR-182; contracts API-USG-04, API-USG-05
 * @story    US-USG01-005
 * @contract API-USG-04, API-USG-05
 * @ac       AC-USG-03, AC-SEC-USG-01
 */
export class QuotasLimitsController {
  constructor(private readonly guard: GuardPort, private readonly service: QuotasLimitsService) {}

  /** GET /api/v1/usage/tenants/{tenant_id}/quota (API-USG-04), right quota:read. */
  getTenantQuota(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'quota:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getTenantQuota(who, call.params)) } }));
  }

  /** PUT /api/v1/usage/tenants/{tenant_id}/quota (API-USG-05), right quota:write. */
  setTenantQuota(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'quota:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.setTenantQuota(who, call.params, call.body, call.idempotencyKey)) } }));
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
